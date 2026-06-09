# Phase 3: 前端开发

> 目标：把 Phase 2 的数据流图、Phase 1 的 PRD，落地成一个可运行的前端模块。
>
> 出口判定：本地能从首页点入工具 → 完成一次端到端生成 → 在"我的作品"里看到。

---

## 进入信号

- Phase 1/2 产出齐全（PRD、数据流、kwargs 表、服务端需求文档）
- 用户口头确认"开始写"

---

## 关键岔路：用 `creation-tools` 框架还是独立模块？

这是 Phase 3 第一个决策，决定后面所有文件的位置和写法。

### 用 `creation-tools` 框架（**新工具的默认路径**，铁律 1）

> 详细规范见 `namivideo-creation-tools` skill 的 `integration-guide.md`。本节给出**决策要点**和**8 步流程**速查。

**适用场景：**
- 工具是"单一动作"型（选预设 → 配参数 → 生图）
- 不需要工具内多 Tab / 多步骤
- UI 模式可以匹配框架的「左侧 sidebar + 右侧 result」

**已有例子：** AI 局部编辑、图片翻译（image_translate）

**优点：**
- 只写 domain 逻辑（5~10 个文件），UI / sidebar / 任务列表 / 结果展示框架全包
- 自带骨架屏、空状态、错误状态
- 任务列表与其他 tools 共享分页
- 路由统一为 `/tools/:tool_type`，**禁止改 `router/index.tsx`**

**目录结构（强制约定）：**

```
src/features/creation-tools/
├── domain/
│   ├── common/                       # ← 框架自带，新工具几乎不改
│   │   ├── toolType.ts               # CREATION_TOOL_TYPES 注册（Step 1 改这里）
│   │   ├── toolRegistry.ts           # CREATION_TOOL_REGISTRY 注册（Step 2 改这里）★
│   │   ├── hydrateToolEditor.ts      # 表驱动，无需改
│   │   ├── regenerateCreationToolFromTask.ts  # 表驱动，无需改
│   │   ├── estimateCost.ts           # 通用积分预估
│   │   └── cloudConfig/              # 公共字段解析（usageGuide / emptyState）
│   └── yourTool/                     # ← 新工具的全部业务逻辑（Step 3 新增整个目录）★
│       ├── types.ts                  # YourToolConfig extends ToolEditorCloudConfigBase
│       ├── config.ts                 # adaptYourToolConfig
│       ├── buildSubmitParams.ts      # buildYourToolSubmitParams
│       ├── hydrateEditor.ts          # hydrateYourToolEditor + YourToolEditorPatch
│       └── index.ts
└── ui/
    └── editor/
        ├── ToolEditorPanel.tsx       # TOOL_EDITOR_REGISTRY 注册（Step 5 改这里）
        ├── YourToolEditorPanel.tsx   # ← 新增（Step 5）★
        └── components/               # 新增工具下沉 UI（如 LanguageGrid、MannequinGrid）
```

**8 步接入流程（按顺序做）：**

| Step | 文件 / 操作 | 关键点 |
|------|------------|--------|
| 1 | `services/types.ts` → `CREATION_TOOL_TYPES` 加一行（**snake_case** value） | `yourTool: 'your_tool_type'`；这个字符串 = scene = route 段 |
| 2 | `domain/common/toolRegistry.ts` → `CREATION_TOOL_REGISTRY` 加一条 | 四件套：`cmsKey` / `adaptConfig` / `hydrateEditor` / `buildSubmitParams` |
| 3 | 新建 `domain/yourTool/` 全套文件 | types / config / buildSubmitParams / hydrateEditor / index |
| 4 | `domain/common/` **无需改任何分支逻辑** | 表驱动，登记在 registry 后自动生效；若你忍不住想加 `if (toolType)` 是反模式 |
| 5 | 新建 `ui/editor/YourToolEditorPanel.tsx` + 注册 `TOOL_EDITOR_REGISTRY` | 用 `useCreationToolEditorBase` + `ToolEditorPanelShell` |
| 6 | 结果区 `ToolEditorResultPanel` **无需改** | 它按 `toolScene` 筛任务，按 `config.emptyState` 渲染空态 |
| 7 | `features/video-generation/types/generationApi.ts` 的 `GenerationRequestKwargs` 追加可选字段 | 如 `lang_codes?: string`；只**追加**不修改 |
| 8 | 后台 CMS 工具菜单卡片配置 `tool_type` + `link_target: /tools/<tool_type>` | 前端**绝对不改** `router/index.tsx` |

**4 件套示例（Step 2 注册）：**

```typescript
[CREATION_TOOL_TYPES.yourTool]: {
  cmsKey: 'namivideo_your_tool',
  adaptConfig: adaptYourToolConfig,
  hydrateEditor: (task, config) => hydrateYourToolEditor(task, config as YourToolConfig),
  buildSubmitParams: ({ scene, toolTitle, config, patch }) =>
    buildYourToolSubmitParams({ /* ... */ }),
},
```

**框架自带的核心 Hook / 组件（**必复用**）：**

| API | 路径 | 作用 |
|-----|------|------|
| `useCreationToolEditorBase` | `hooks/` | 云控加载、使用指南状态（**所有 Panel 必用，禁止重复实现**） |
| `ToolEditorPanelShell` | `ui/editor/components/` | Header + Scroll + Footer + UsageGuideModal |
| `ToolEditorFooter` | 同上 | 立即生成 + 预估消耗（`showConfig` 控制是否显示齿轮） |
| `ToolEditorUploadPanel` + `UploadArea` | 同上 | 素材上传交互 |
| `useReferenceMaterialsUpload` | `hooks/` | 上传校验 + 状态管理 |
| `estimateCreationToolCost` | `domain/common/estimateCost.ts` | 积分预估 |
| `unwrapCmsValue` / `normalizeUsageGuide` / `normalizeEmptyStateMaterial` | `domain/common/cloudConfig/` | 云控字段标准解析 |

**patch 类型隔离（**重要细节**）：**

重新编辑时所有工具 patch 合并成一个 `ToolEditorPatch` 联合类型，每个 Panel 的 `useEffect` 必须用 `in` 运算符区分自己的 patch，否则会误消费别的工具的 patch：

```typescript
useEffect(() => {
  if (!cloudConfig || toolEditorStore.reeditTick === 0) return;
  const patch = toolEditorStore.pendingReedit;
  if (!patch || !('yourPatchField' in patch)) return;  // ← 用 in 区分
  // 应用 patch
  toolEditorStore.clearPendingReedit();
}, [cloudConfig, toolEditorStore.reeditTick]);
```

**禁止动作（reviewer 会卡）：**

- ❌ 修改 `router/index.tsx`（路由已统一）
- ❌ 修改 `domain/common/` 里的分支逻辑（应走 registry 表驱动）
- ❌ 修改其他工具的 Panel / domain
- ❌ 在 `ToolEditorResultPanel` 加 `if (scene === 'your_tool')` 分支
- ❌ 写 `fallbacks.ts` 给云控兜底（铁律 5）

---

> 完整的 reviewer 清单（§15.2~§15.9）已经在 `namivideo-creation-tools` skill 里写好了，PR 时直接对照那份。

### 独立模块（旧式，仅当框架满足不了时用）

**适用场景：**
- 有特殊交互（如 smart-cover 的 6 平台预览模态）
- 多步流程（如 product-video 的「分析图片 → 推荐类型 → 生成 prompt → 提交」）
- 表单复杂到要拆 N 个子组件
- 工具本身要承载一个独立页面（带自己的 Tab）

**已有例子：** image-edit、smart-cover、product-video、image-translate

**目录结构（参考 smart-cover）：**

```
src/features/<tool>/
├── index.ts                       # barrel export
├── constants/<tool>Constants.ts   # 平台 / 选项 / 静态数据
├── prompts/<tool>PromptSkill.ts   # System Prompt 常量（如需大模型）
├── services/
│   └── claudeApi.ts / xxxService.ts   # 大模型调用 + 业务 API
├── domain/
│   ├── buildUserMessage.ts        # 构建大模型 user message（如需）
│   └── buildXxxPrompt.ts          # 拼生图 prompt
├── stores/
│   └── xxxStore.ts                # MobX store
├── ui/
│   ├── index.tsx + index.scss     # 页面容器（左右双栏）
│   ├── XxxEditor/                 # 左侧编辑器
│   ├── XxxResult/                 # 右侧结果区
│   └── PlatformPreview/ ...       # 特殊子组件
└── docs/                          # Phase 1/2 的产出文档放这
    ├── PRD文档.md
    ├── prompt-skill.md
    ├── 调研数据.md
    ├── 服务端需求文档.md
    └── 开发过程文档.md
```

---

## 必复用的模块（速查）

不论走哪条路径，下面这些**几乎所有工具都要复用**。重写它们 = 反模式。

### 通用基础（独立模块 + 框架工具都用）

| 模块 | 路径 | 用途 |
|------|------|------|
| `taskGenerationService.submitImageTask` | `src/shared/services/...` | 提交图片任务 |
| `videoGenerationService.loadTaskList` / `removeTask` | `src/features/video-generation/services/` | 拉任务列表 + 删除 |
| `videoGenerationStore.submitImageTask` | `src/features/video-generation/stores/` | 框架工具的提交入口（带 `listRefreshParams`） |
| `taskPollingManager` | `src/shared/...` | 任务轮询单例 |
| `referenceMediaApi.uploadReferenceMedia` | `src/shared/api/` | 上传图片到 CDN |
| `userStore` + `openPvideoMembershipCheckstand` | `src/shared/stores/` | 登录校验 + 会员弹窗 |
| `mediaUploadRules` | `src/shared/constants/` | 上传格式 / 大小限制 |
| `useScrollLoadMore` | `src/shared/hooks/` | 我的作品分页 |

### 独立模块专属

| 模块 | 路径 | 用途 |
|------|------|------|
| `GenerateFooter` | `src/shared/ui/` | 底部生成按钮 + 费用（独立页面）|
| `video-generation/ui/index.scss` | 同上 | 左右双栏布局基础样式 |

### creation-tools 框架专属（铁律 1 路径）

| 模块 | 路径 | 用途 |
|------|------|------|
| `CREATION_TOOL_TYPES` | `creation-tools/services/types.ts` | tool_type 常量注册 |
| `CREATION_TOOL_REGISTRY` | `creation-tools/domain/common/toolRegistry.ts` | 工具注册表（4 件套） |
| `TOOL_EDITOR_REGISTRY` | `creation-tools/ui/editor/ToolEditorPanel.tsx` | Panel UI 注册表 |
| `useCreationToolEditorBase` | `creation-tools/hooks/` | 云控加载 + 状态（**必用**） |
| `ToolEditorPanelShell` | `creation-tools/ui/editor/components/` | Header + Scroll + Footer 骨架 |
| `ToolEditorFooter` | 同上 | 生成按钮 + 预估（框架版） |
| `ToolEditorUploadPanel` + `UploadArea` | 同上 | 素材上传 |
| `useReferenceMaterialsUpload` | `creation-tools/hooks/` | 上传校验 |
| `estimateCreationToolCost` | `creation-tools/domain/common/estimateCost.ts` | 积分预估 |
| `unwrapCmsValue` / `normalizeUsageGuide` / `normalizeEmptyStateMaterial` | `creation-tools/domain/common/cloudConfig/` | 云控字段标准解析 |
| `toolEditorStore` (pendingReedit / reeditTick) | `creation-tools/stores/` | 重新编辑消费（只读） |
| `ToolEditorResultPanel` | `creation-tools/ui/result/` | 结果区（按 scene 筛任务） |

---

## MobX Store 标准模式

所有工具的 store 都遵循同一个骨架。**用 `makeAutoObservable`，不要用 decorators**（与项目一致）。

```typescript
import { makeAutoObservable, runInAction } from 'mobx';
import { taskPollingManager, TaskType, TaskStatus } from '...';
import { message } from 'antd';
import userStore from '...';

class XxxStore {
  // === 编辑区状态 ===
  // 工具特有的输入参数
  platform: string = '<default>';
  ratio: string = '1:1';
  userInput: UserInput = { /* ... */ };
  sourceImageUrl: string = '';

  // === 任务状态 ===
  isGenerating: boolean = false;
  generateError: string = '';
  pendingTaskId: string | null = null;
  generateStage: 'prep' | 'gen' | 'long' = 'prep';

  // === 我的作品 ===
  works: TaskItem[] = [];
  worksNpt: string = '';
  worksHasMore: boolean = false;
  worksLoading: boolean = false;

  constructor() {
    makeAutoObservable(this);
    // 注册轮询监听
    taskPollingManager.addListener(this.onTaskUpdate);
  }

  onTaskUpdate = (submitId: string, status: TaskStatus, result: any) => {
    if (submitId !== this.pendingTaskId) return;
    runInAction(() => {
      if (status === TaskStatus.Success) {
        // 落库 + 刷余额
        this.isGenerating = false;
        this.pendingTaskId = null;
        userStore.refreshUserInfo?.();
      } else if (status === TaskStatus.Failed || status === TaskStatus.Cancel) {
        this.generateError = result?.error_message || '生成失败';
        this.isGenerating = false;
        this.pendingTaskId = null;
        message.error(result?.error_message || '生成失败');
      }
    });
  };

  async submit() { /* 见数据流图 */ }
  async regenerate(task: TaskItem) { /* 不重调大模型，直接生图 */ }
  reEdit(task: TaskItem) { /* 把 kwargs / reference_images 回填到编辑区 */ }
  async fetchWorks() { /* 首次加载 */ }
  async loadMoreWorks() { /* 滚动加载 */ }
}

export const xxxStore = new XxxStore();
```

**反复用错的细节：**
- ❌ 把 `userStore.refreshUserInfo()` 写在 `submit()` 里（任务还没成功就刷新没意义）
- ✅ 在 `onTaskUpdate` 的 success 分支调用
- ❌ 三阶段进度提示放 setTimeout 不 clear（用户取消时计时器还在跑）
- ✅ 用 `this.stageTimer1 / stageTimer2` 存 timer id，cleanup 时 clear

---

## 生成中三阶段进度提示

工具型产品的核心体验。**所有工具都该有**。

```typescript
this.generateStage = 'prep';  // "大模型思考中..." 或 "正在分析内容..."

this.stageTimer1 = window.setTimeout(() => {
  this.generateStage = 'gen';   // "生成中请稍等..." 或 "正在生成封面..."
}, 2000);

this.stageTimer2 = window.setTimeout(() => {
  this.generateStage = 'long';  // "高质量生成中，预计还需 10 秒..."
}, 20000);
```

cleanup（成功 / 失败 / 取消都要）：

```typescript
clearTimeout(this.stageTimer1);
clearTimeout(this.stageTimer2);
this.generateStage = 'prep';
```

---

## 路由与入口（CMS）

### 框架工具（铁律 1 路径，**禁止改 router**）

`/tools/:tool_type` 已经在主路由表里通配，**绝对不能**改 `src/router/index.tsx`。新工具只需：

1. 在 `CREATION_TOOL_TYPES` 注册 snake_case tool_type
2. 在 `TOOL_EDITOR_REGISTRY` 注册对应 Panel
3. CMS 后台配置工具菜单卡片：`tool_type` + `link_target: /tools/<tool_type>`

从 CMS 入口跳工具页是后台配置驱动的，前端**不需要**改 `useApplyHomeItem` 添加分支。

### 独立模块（历史路径，新工具不学）

如果确认必须独立模块（如有特殊交互），才走这套：

#### 1. 注册路由

`src/router/index.tsx`：

```tsx
import { XxxPage } from '@/features/<tool>';
{ path: '<tool>', element: <XxxPage /> },
```

#### 2. CMS 工具箱入口

在 `nano_pvideo_web_hometools` CMS 配置里加一个 type：

```json
{
  "type": "<tool>",
  "title": "工具显示名",
  "image": "封面图 URL"
}
```

#### 3. 适配 useApplyHomeItem

`src/features/home/hooks/useApplyHomeItem.ts`：

```typescript
if (item.target_path || item.type === '<tool>') return navigate(`/<tool>`);
```

**真实坑：** product-video 早期忘了加 `item.type === 'product-video'` 分支，从 CMS 首页点入就跳到了视频生成页（commit `939c4b2` 提到的 fix）。

---

## 环境变量与代理（两步工具必做）

如果你的工具走两步流程，需要前端直调 Claude API：

### vite.config.ts

```typescript
proxy: {
  '/claude-api': {
    target: 'https://api.360.cn',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/claude-api/, ''),
  },
},
```

### env/.env.dev

```
VITE_CLAUDE_API_KEY=fk2620172636.<...>
VITE_CLAUDE_BASE_URL=https://api.360.cn
VITE_CLAUDE_MODEL=anthropic/claude-sonnet-4-6
```

`.env.local` 走 .gitignore，不要把 key 提交到仓库。

### services/claudeApi.ts 骨架

```typescript
const isDev = import.meta.env.DEV;
const baseUrl = isDev ? '/claude-api' : import.meta.env.VITE_CLAUDE_BASE_URL;

export async function callOptimizePrompt(systemPrompt: string, userMessage: Message[]): Promise<string> {
  const res = await fetch(`${baseUrl}/v1/messages`, {
    method: 'POST',
    headers: { /* api key, anthropic-version, content-type */ },
    body: JSON.stringify({
      model: import.meta.env.VITE_CLAUDE_MODEL,
      max_tokens: 2048,
      system: [
        // 关键：开启 prompt caching，多次调用同一 system prompt 节省成本
        { type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } },
      ],
      messages: userMessage,
    }),
  });
  const data = await res.json();
  return data.content[0].text;
}
```

---

## 表单组件拆分（独立模块用）

复杂表单不要写在一个文件里。**smart-cover 的左侧编辑器拆成 5 个区**：

1. **平台选择**：6 个按钮 grid
2. **生成模式切换**：Tab
3. **内容输入**：根据平台动态切换电商 / 自媒体表单
4. **比例选择**：水平按钮组
5. **生成按钮**：固定在底部不滚动（用 `GenerateFooter`）

**拆分原则：**
- 每个区一个子组件 + 一个 scss
- 子组件通过 `observer` + `xxxStore` 读写状态，不要用 props 往下传
- 共享样式放在 `index.scss`，组件特有样式放各自目录

---

## 共用样式约定（暗色主题）

所有工具页面统一深色 UI。不要自己挑色。

| 用途 | 值 |
|------|-----|
| 主背景 | `#141414` |
| 卡片背景 | `rgba(255,255,255,0.04)` |
| 一级文字 | `rgba(255,255,255,0.9)` |
| 二级文字 | `#86909c` |
| 三级文字 | `rgba(255,255,255,0.45)` |
| 主色（生成按钮） | `linear-gradient(96deg, #64ff48 0%, #c8fc39 100%)` |
| 主色文字 | `#000`（黑字配亮绿）|
| 边框（一级） | `rgba(255,255,255,0.1)` |
| 边框（二级） | `rgba(255,255,255,0.06)` |
| 圆角 | 8px / 12px |

**reuse：** 直接在 `index.scss` `@import` 共享变量；或参考 `video-generation/ui/index.scss` 的左右面板骨架。

---

## 退出信号

- ✅ 本地启动：首页能点入工具，跑完一次生成
- ✅ 任务出现在工具自己的"我的作品"页，**不**出现在"图片生成"主页
- ✅ 重新生成 / 重新编辑 按钮符合 Phase 2 决策 C
- ✅ 路由 + CMS 入口接好
- ✅ 三阶段进度提示有效，cleanup 干净
- ✅ 上传图片走 CDN，不是 blob URL

进入 Phase 4（或 Phase 5）前，先用 `verify` skill 做一次端到端冒烟。

---

## 反例（看到这些立刻停下）

- ❌ 自己造一个 `axios.post('/api/generate')`，不用 `taskGenerationService.submitImageTask`
- ❌ 用 `useState` 管理跨组件状态，不用 MobX store
- ❌ UI 用 Ant Design 默认浅色主题，没适配暗色背景
- ❌ 不放 `scene` 字段就提交（铁律 2）
- ❌ `submitImageTask` 之后 `await` 然后直接渲染结果（异步任务模式必败）
