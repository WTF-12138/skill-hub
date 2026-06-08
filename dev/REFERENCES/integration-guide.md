# 创作工具 tool_type 通用接入方案

> 基于 **服装上身**（`clothing_tryon`）与 **图片翻译**（`image_translate`）重构后的架构整理。  
> 目标：后续新增工具时，**每个 tool_type 独立 domain + 独立 Panel**，公共能力下沉 `common/`，UI 骨架复用。  
> **流程**：§5 与用户确认需求 → §6 接入实现 → §11 自检 → §15 Review（含 §15.7–§15.9）。  
> 主路由见 `../SKILL.md`；确认话术见 `../ASSETS/requirements-template.md`；自检 / Review 见 `../ASSETS/self-check.md`、`../ASSETS/review-checklist.md`。

---

## 1. 架构总览

```mermaid
flowchart TB
  subgraph route [路由层]
    ToolEditorPage
    ToolEditorPanel
  end

  subgraph ui [UI 层 - 按 tool_type 独立]
    Panel["*EditorPanel.tsx"]
    Shell[ToolEditorPanelShell]
    Hook[useCreationToolEditorBase]
    Components["editor/components/*"]
  end

  subgraph common [domain/common - 跨工具共享]
    toolType
    cloudConfig["cloudConfig/ 注册 + 解析"]
    hydrateToolEditor
    regenerateCreationToolFromTask
    estimateCost
  end

  subgraph toolDomain [domain/yourTool - 工具专属]
    adaptConfig
    buildSubmitParams
    hydrateEditor
    expandPrompt
  end

  subgraph stores [Stores]
    toolCloudConfigStore
    toolEditorStore
    videoGenerationStore
  end

  ToolEditorPage --> ToolEditorPanel
  ToolEditorPanel --> Panel
  Panel --> Hook
  Panel --> Shell
  Panel --> Components
  Hook --> toolCloudConfigStore
  toolCloudConfigStore --> cloudConfig
  cloudConfig --> adaptConfig
  Panel --> buildSubmitParams
  buildSubmitParams --> videoGenerationStore
  toolEditorStore --> hydrateToolEditor
  hydrateToolEditor --> hydrateEditor
  regenerateCreationToolFromTask --> buildSubmitParams
```

### 分层职责

| 层级 | 目录 | 职责 | 是否按工具拆分 |
|------|------|------|----------------|
| 路由 / 分发 | `ui/editor/ToolEditorPanel.tsx` | 按 `tool_type` 挂载 Panel | 在 `TOOL_EDITOR_REGISTRY` 注册一行 |
| UI 骨架 | `hooks/`、`ui/editor/components/ToolEditorPanelShell.tsx` | 云控加载、Header/Footer、使用指南 | 共用 |
| UI 业务 | `ui/editor/*EditorPanel.tsx`、`editor/components/` | 上传、选项区、生成按钮 | **每个工具独立** |
| 公共 Domain | `domain/common/` | 类型解析、云控注册、回填/重试分发、积分预估 | 共用，新增工具时补分支 |
| 工具 Domain | `domain/yourTool/` | 云控 adapt、提交参数、回填、Prompt 展开 | **每个工具独立** |
| 结果区 | `ui/result/ToolEditorResultPanel.tsx` | 任务列表 + 空状态 | 共用，无需按工具改 |

---

## 2. 设计原则

1. **tool_type 是唯一标识**：路由、云控、提交 `scene`、任务列表筛选均与 `tool_type` 对齐。
2. **云控外层结构统一**：CMS 响应均为 `{ id, key, value, ... }`，差异仅在 `value`。
3. **公共字段走 common 解析**：`usage_guide_*`、`empty_state_material`、`generation.cost` 等不重复实现。
4. **编辑逻辑不混写**：禁止在单个 Panel 里 `if (toolType)` 分支两套业务；应拆成独立 Panel + 独立 domain。
5. **UI 组件可复用、业务不可复用**：`UploadArea`、`ToolEditorFooter` 可复用；提交/回填/预估逻辑放 domain。
6. **完整链路一次接齐**：编辑区 → 云控 → 提交 → 结果区 → 重新编辑 / 再次生成 / 失败重试。

---

## 3. 目录结构（标准模板）

```
src/features/creation-tools/
├── domain/
│   ├── common/
│   │   ├── toolType.ts                    # normalize / resolveToolType / resolveToolScene
│   │   ├── creationToolsDomain.ts         # 聚合页导航
│   │   ├── toolRegistry.ts                # ★ 工具注册表（云控/hydrate/submit）
│   │   ├── hydrateToolEditor.ts           # 薄导出
│   │   ├── regenerateCreationToolFromTask.ts
│   │   ├── estimateCost.ts                # 积分预估（各工具共用）
│   │   └── cloudConfig/
│   │       ├── index.ts                   # usageGuide / emptyState 等公共解析
│   │       ├── sharedTypes.ts             # ToolEditorCloudConfigBase
│   │       ├── usageGuide.ts
│   │       ├── emptyState.ts
│   │       └── unwrap.ts
│   └── yourTool/                          # 新工具专属（命名与业务语义一致）
│       ├── types.ts
│       ├── config.ts                      # adaptYourToolConfig
│       ├── buildSubmitParams.ts
│       ├── hydrateEditor.ts
│       ├── expandPromptTemplate.ts        # 如有 Prompt 占位符
│       └── index.ts
├── hooks/
│   └── useCreationToolEditorBase.ts
├── stores/
│   ├── toolCloudConfigStore.ts
│   └── toolEditorStore.ts
└── ui/
    ├── editor/
    │   ├── ToolEditorPanel.tsx            # 分发壳 + UI 注册表
    │   ├── YourToolEditorPanel.tsx
    │   └── components/                    # 该工具专属 UI（可选）
    └── result/
        ├── ToolEditorResultPanel.tsx      # 一般不改
        └── ToolEditorEmptyStateMedia.tsx
```

---

## 4. 端到端数据流

### 4.1 首次生成

```
用户操作 Panel
  → build*SubmitParams(cloudConfig, materials, ...)
  → videoGenerationStore.submitImageTask(params, { listRefreshParams: { scene } })
  → 右侧 GenerateResult 按 scene 刷新任务列表
```

### 4.2 重新编辑

```
结果区「重新编辑」
  → toolEditorStore.applyTaskToEditor(task)
  → hydrateToolEditor(task, toolType, config)   // common 分发
  → hydrateYourToolEditor(task, config)         // 工具专属
  → pendingReedit 写入 store，reeditTick++
  → Panel useEffect 消费 patch，回填表单
```

### 4.3 再次生成 / 失败重试

```
结果区「再次生成」
  → regenerateCreationToolFromTask(task, scene)  // common 分发
  → build*SubmitParams(...) 重新组装
  → 失败/取消任务带 original_task_id
```

---

## 5. 开发前需求确认（与用户/产品对齐）

> **适用时机**：引用本文档、**开始写代码之前**，开发者 / Agent 须与用户（或产品、设计）逐项确认下列信息。  
> **门禁**：四项均明确且用户确认后，方可进入 **§6 接入步骤**；缺任一项时应先追问，不得用占位值硬编码。

### 5.1 必确认项

| # | 确认项 | 用途 | 须用户提供 |
|---|--------|------|------------|
| 1 | **工具 key（`tool_type`）** | 路由 `/tools/:toolType`、提交 `scene`、任务列表筛选、`CREATION_TOOL_TYPES` 注册 | 唯一字符串，建议 `snake_case`，一经上线不宜修改 |
| 2 | **工具名称** | 聚合页卡片标题、编辑区 Header、`kwargs.tool_title`（任务列表展示） | 中文或英文展示名，如「服装上身」「图片翻译」 |
| 3 | **云控 CMS key 与 `value` 格式** | `toolRegistry.cmsKey`、`adaptYourToolConfig` 解析、`generation` / 工具专属字段 | CMS key（如 `namivideo_your_tool`）+ 完整或草案 JSON（见 §5.4、§7） |
| 4 | **编辑区 UI 交互设计稿（Figma）** | `YourToolEditorPanel` 布局、专属组件、Footer 行为（是否显示配置齿轮等） | Figma 文件链接，**须精确到编辑区左侧面板节点**（含 `node-id`） |

### 5.2 与用户确认话术模板（可直接复制）

```markdown
接入新创作工具前，请确认以下信息：

1. **工具 key（tool_type）**：
   - 示例：`image_translate`
   - 将用于路由、任务 scene、代码常量，确认后尽量避免变更

2. **工具名称（展示用）**：
   - 示例：「图片翻译」
   - 用于聚合页、编辑区标题、生成任务列表标题

3. **云控配置**：
   - CMS key：如 `namivideo_xxx`
   - value JSON（或 CMS 后台截图 / 文档链接）
   - 请说明工具专属字段（如语言列表、模特库、上传数量上限等）

4. **编辑区 UI 设计稿**：
   - Figma 链接（请定位到编辑区左侧面板 Frame）
   - 示例：https://www.figma.com/design/{fileKey}/{fileName}?node-id=xxx

确认无误后我将按 namivideo-creation-tools skill 开始接入。
```

### 5.3 工具 key 与名称 — 对齐规则

| 概念 | 代码位置 | 命名约定 |
|------|----------|----------|
| `tool_type` 字符串 | `CREATION_TOOL_TYPES.xxx = 'your_tool_type'` | **snake_case**，与 `scene`、URL 段一致 |
| TS 常量名 | `CREATION_TOOL_TYPES` 的 key | **camelCase**，如 `imageTranslate` |
| domain 目录 | `domain/yourTool/` | 与业务语义一致，如 `imageTransform/` |
| CMS key | `namivideo_{语义}` | 与后端 / CMS 约定一致，注册在 `toolRegistry.cmsKey` |
| 工具展示名 | 聚合页 CMS、`tool.toolName`、提交 `kwargs.tool_title` | 用户可读名称，**不等于** `tool_type` |

### 5.4 云控格式 — 确认要点

与用户确认云控时，至少覆盖：

1. **CMS 外层 key**：如 `namivideo_clothing_tryon`（与 `tool_type` 一一对应，命名规则见上表）。
2. **公共字段**（§7.1）：`usage_guide_*`、`empty_state_material`、`generation.model_id` / `prompt_template` / `cost`。
3. **工具专属字段**（`generation.params` 或 value 顶层）：如语言列表、模特配置、上传上限、默认清晰度/比例策略等。
4. **必填字段**：云控未配置或字段为空时，**不做 `fallbacks` 硬编码兜底**——没有数据就是没有，对应 UI 展示空态或不可用（见 §15.8）。

**建议让用户提供**（任选其一）：

- CMS 后台已配置的 JSON 导出；或
- 按 §7.1 公共结构 + 工具专属字段填写的草案；或
- 参考已有工具的对照说明（§10 差异表）。

```jsonc
// 云控确认草案模板（交给用户 / 产品填写）
{
  "cms_key": "namivideo_your_tool",
  "tool_type": "your_tool_type",
  "tool_name": "工具展示名",
  "value": {
    "usage_guide_url": "",
    "usage_guide_title": "",
    "usage_guide_description": "",
    "empty_state_material": { /* 见 §7.1 */ },
    "generation": {
      "model_id": "",
      "prompt_template": "",
      "cost": { /* 见 §7.1 */ },
      "params": { /* ★ 工具专属，需产品 / 后端定义 */ }
    }
    // ★ 其他顶层工具专属字段（如 languages、mannequins）
  }
}
```

### 5.5 编辑区 Figma — 确认要点

| 设计范围 | 须在设计稿中体现 | 实现映射 |
|----------|------------------|----------|
| 整体布局 | Header、可滚动内容区、Footer | `ToolEditorPanelShell` |
| 素材上传 | 数量、文案、占位图、校验提示 | `ToolEditorUploadPanel` + `UploadArea` |
| 工具专属交互 | 语言网格、模特选择、配置项等 | `ui/editor/components/*` |
| 生成区 | 「立即生成」、预估积分、是否显示配置齿轮 | `ToolEditorFooter`（`showConfig`） |
| 使用指南 | 入口位置、弹窗内容（若与云控一致可标注） | `UsageGuideModal` |

**Figma 链接要求**：

- 使用 `figma.com/design/...` 格式，并带 `node-id` 定位到编辑区 Panel。
- 若仅有聚合页/结果区稿、**缺少编辑区稿**，应暂停开发并索要补充设计。
- 开发完成后对照设计稿做 UI Review（可并入 §15）。

### 5.6 确认完成检查（进入 §6 前）

- [ ] 用户已确认 **tool_type**（字符串）与 **工具名称**（展示名）
- [ ] 用户已提供 **CMS key** 及 **value 结构**（含工具专属字段说明或 JSON 草案）
- [ ] 用户已提供 **编辑区 Figma 链接**（含 node-id）
- [ ] 已明确 ratio / 生成张数 / kwargs 等业务策略（可参考 §10 对照表与 §9 UI 手册）
- [ ] 以上结论已记录在 PR / 需求单 / Issue 中，便于 §15 Review 回溯

---

## 6. 接入步骤清单

> **前置条件**：已完成 **§5 开发前需求确认**（tool_type、工具名称、云控格式、Figma 链接）。

以新工具 `your_tool_type`、云控 key `namivideo_your_tool` 为例。

### Step 1 — 注册 tool_type

**文件**：`services/types.ts`

```ts
export const CREATION_TOOL_TYPES = {
  clothingTryon: 'clothing_tryon',
  imageTranslate: 'image_translate',
  yourTool: 'your_tool_type', // 新增
} as const;
```

### Step 2 — 注册到 toolRegistry（★ P0 收敛点）

**文件**：`domain/common/toolRegistry.ts`

在 `CREATION_TOOL_REGISTRY` 追加一条记录，包含 4 个能力：

```ts
[CREATION_TOOL_TYPES.yourTool]: {
  cmsKey: 'namivideo_your_tool',
  adaptConfig: adaptYourToolConfig,
  hydrateEditor: (task, config) => hydrateYourToolEditor(task, config as YourToolConfig),
  buildSubmitParams: ({ scene, toolTitle, config, patch }) =>
    buildYourToolSubmitParams({ ... }),
},
```

同时扩展联合类型：`ToolCloudConfig`、`ToolCloudConfigByType`、`ToolEditorPatch`。

> 无需再改 `cloudConfig/index.ts`、`hydrateToolEditor.ts` 的分支逻辑。

### Step 3 — 工具 Domain 模块

**新建** `domain/yourTool/`，至少实现：

| 文件 | 必须实现 | 说明 |
|------|----------|------|
| `types.ts` | `YourToolConfig extends ToolEditorCloudConfigBase` | 含工具专属字段 |
| `config.ts` | `YOUR_TOOL_CMS_KEY`、`adaptYourToolConfig` | 解析云控 value；**无数据不兜底**（见 §15.8） |
| `buildSubmitParams.ts` | `buildYourToolSubmitParams` | 返回 `ImageGenerateParams` |
| `hydrateEditor.ts` | `hydrateYourToolEditor`、`YourToolEditorPatch` | 任务 → 编辑区 patch |
| `index.ts` | barrel 导出 | — |

**`ToolEditorCloudConfigBase` 已含公共字段**（各工具 adapt 时必须赋值）：

```ts
{
  usageGuide: normalizeUsageGuide(value),
  emptyState: normalizeEmptyStateMaterial(value?.empty_state_material),
  // ...工具专属字段
}
```

### Step 4 — common 分发（已由 toolRegistry 表驱动，一般无需改文件）

| 文件 | 说明 |
|------|------|
| `domain/common/toolRegistry.ts` | Step 2 已注册则自动生效 |
| `domain/common/hydrateToolEditor.ts` | 薄导出，无需修改 |
| `domain/common/regenerateCreationToolFromTask.ts` | 表驱动，无需修改 |

### Step 5 — UI 编辑区

1. 新建 `ui/editor/YourToolEditorPanel.tsx`
2. 复用骨架：

```tsx
const { cloudConfig, configLoading, usageGuide, showUsageGuide, ... } =
  useCreationToolEditorBase<YourToolConfig>(CREATION_TOOL_TYPES.yourTool);

return (
  <ToolEditorPanelShell
    title={tool.toolName}
    footer={<ToolEditorFooter ... />}
    ...
  >
    {/* 工具专属编辑内容 */}
  </ToolEditorPanelShell>
);
```

3. **注册** `ui/editor/ToolEditorPanel.tsx` 内 `TOOL_EDITOR_REGISTRY`：

```ts
[CREATION_TOOL_TYPES.yourTool]: YourToolEditorPanel,
```

4. 工具专属 UI 放 `ui/editor/components/`（如 `TargetLanguageGrid`）

### Step 6 — 结果区

**一般无需改动**。`ToolEditorResultPanel` 已统一：

- 按 `toolScene` 筛选任务列表
- 读取 `config.emptyState` → `ToolEditorEmptyStateMedia`

只需在云控 `value.empty_state_material` 配置素材即可。

### Step 7 — 类型扩展（如有工具专属 kwargs）

**文件**：`features/video-generation/types/generationApi.ts`

```ts
export type GenerationRequestKwargs = {
  tool_title?: string;
  lang_codes?: string;  // 图片翻译示例
  your_field?: string;  // 新工具按需扩展
};
```

### Step 8 — 聚合页 CMS（可选）

在创作工具聚合页 CMS 配置卡片：`tool_type`、`link_target`（如 `/tools/your_tool_type`）。

> **路由无需改动**：编辑页已通配 `/tools/:tool_type`，新增工具只需注册 `CREATION_TOOL_TYPES` + `TOOL_EDITOR_REGISTRY`，**禁止**修改 `router/index.tsx`。

---

## 7. 云控 value 契约

### 7.1 公共字段（建议所有工具具备）

```jsonc
{
  "usage_guide_url": "",
  "usage_guide_title": "",
  "usage_guide_description": "",
  "empty_state_material": {
    "title": "",             // 任务列表空状态标题，未配置时默认「生成你的第一张图片」
    "image_urls": [],
    "media_type": "video",   // "image" | "video"
    "video_url": ""
  },
  "generation": {
    "model_id": "nami-xxx",
    "prompt_template": "...",
    "cost": {
      "5": { "1k": 1.0, "2k": 1.0, "4k": 2.0 },
      "6": { ... },
      "7": { ... }
    },
    "params": { /* 工具专属 */ }
  }
}
```

### 7.2 解析工具（common 已有，直接调用）

| 原始字段 | 解析函数 | 产物 |
|----------|----------|------|
| `usage_guide_*` | `normalizeUsageGuide` | `usageGuide` |
| `empty_state_material` | `normalizeEmptyStateMaterial` | `emptyState` |
| CMS 外层 | `unwrapCmsValue` | `value` 对象 |
| `generation.cost` | `estimateCreationToolCost` | 积分预估 |

---

## 8. 提交参数约定

### 8.1 通用字段

| 字段 | 值 | 说明 |
|------|-----|------|
| `type` | `TaskType.Image` | 固定生图 |
| `scene` | `tool_type` 字符串 | 任务列表筛选 |
| `model` | 云控 `generation.model_id` | — |
| `prompt` / `origin_prompt` | 展开前后 Prompt | 占位符在 `expandPromptTemplate` 处理 |
| `reference_images` | 素材 URL 数组 | 经 `isReferenceMaterialReadyForApi` 过滤 |
| `generate_count` | 生成张数 | 服装上身=配置 count；图片翻译=选中语言数 |
| `kwargs.tool_title` | 工具展示名 | 任务列表标题 |
| `parameters.resolution` | 清晰度 | 图片翻译固定云控默认，用户不可选 |
| `parameters.ratio` | 宽高比 | 按工具策略取值（见下） |
| `parameters.width/height` | 像素尺寸 | 通常由云控 `resolution_ratio_map` 解析 |

### 8.2 ratio 策略（参考两个已接入工具）

| 工具 | ratio 来源 |
|------|------------|
| 服装上身 | 用户配置项；自适应时 `kwargs.real_ratio` 取模特图比例 |
| 图片翻译 | `getImageAspectRatioColonString` 取首张素材图比例；像素尺寸表无精确 key 时最近匹配 |

---

## 9. UI 组件复用手册

### 9.1 必选骨架

| 组件 / Hook | 用途 |
|-------------|------|
| `useCreationToolEditorBase` | 云控加载、使用指南状态 |
| `ToolEditorPanelShell` | Header + Scroll + Footer + UsageGuideModal |
| `ToolEditorFooter` | 立即生成 + 预估消耗；`showConfig={false}` 隐藏配置齿轮 |
| `ToolEditorUploadPanel` + `UploadArea` | 素材上传 |
| `useReferenceMaterialsUpload` | 上传校验与状态管理 |

### 9.2 可选区块

| 组件 | 适用场景 | 关键 props |
|------|----------|------------|
| `ToolEditorTemplateEntry` | 带标题的功能区块 | `title`、`subTitle`（同行展示）、`onMoreClick?` |
| `ConfigModal` | 用户可选清晰度/比例/数量 | 服装上身 |
| 自定义 `editor/components/*` | 工具专属交互 | 如 `TargetLanguageGrid`、`MannequinGrid` |

### 9.3 重新编辑消费模板

```tsx
useEffect(() => {
  if (!cloudConfig || toolEditorStore.reeditTick === 0) return;
  const patch = toolEditorStore.pendingReedit;
  if (!patch || !('yourPatchField' in patch)) return; // 用 in 区分 patch 类型
  // setState(patch...)
  toolEditorStore.clearPendingReedit();
}, [cloudConfig, toolEditorStore.reeditTick]);
```

### 9.4 积分预估

```tsx
import { estimateCreationToolCost } from '../../domain/common/estimateCost';

const footerCost = estimateCreationToolCost(
  cloudConfig,        // 需含 modelId + costMatrix
  resolution,
  count,              // 生成张数
  imageGenerationStore.modelList,
);
```

---

## 10. 两个参考工具差异对照

| 维度 | 服装上身 `clothing_tryon` | 图片翻译 `image_translate` |
|------|---------------------------|----------------------------|
| 云控 key | `namivideo_clothing_tryon` | `namivideo_image_translate` |
| domain 目录 | `clothingTryOn/` | `imageTransform/` |
| 上传数量 | 云控 `max_clothing_count` | 固定 1 张 |
| 编辑区特色 | 模特选择 + 配置 Modal | 目标语言多选网格 |
| Footer | 显示配置齿轮 | `showConfig={false}` |
| 语言区 | Modal + 查看更多 | 全量内联，无 Modal |
| `generate_count` | `imageConfig.count` | `selectedLangCodes.length` |
| 专属 kwargs | `real_ratio`（自适应比例） | `lang_codes` |
| ratio | 用户可选 / 自适应 | 素材图比例 |
| 结果区空状态 | 云控 `empty_state_material` | 同左（统一复用） |

---

## 11. 新增工具自检表

> 速查版见 `../ASSETS/self-check.md`。

### Domain / 类型

- [ ] `CREATION_TOOL_TYPES` 已注册
- [ ] `CREATION_TOOL_REGISTRY` 已注册（含 cmsKey / adapt / hydrate / buildSubmit）
- [ ] `adaptYourToolConfig` 含 `usageGuide` + `emptyState`
- [ ] `buildYourToolSubmitParams` 字段完整（scene、kwargs、parameters）
- [ ] `hydrateYourToolEditor` 可从任务还原编辑态
- [ ] `ToolEditorPatch` 联合类型已扩展
- [ ] 工具专属 kwargs 已扩展到 `GenerationRequestKwargs`

### UI

- [ ] `YourToolEditorPanel` 使用 Shell + Base Hook
- [ ] `TOOL_EDITOR_REGISTRY` 已注册
- [ ] 重新编辑 `useEffect` 可消费 patch
- [ ] 生成按钮禁用条件正确（上传中 / 必填项缺失）
- [ ] 积分预估正常（云控 cost 或 model_list 回退）

### 链路

- [ ] 编辑页云控加载（无数据则空态 / 禁用，不走 fallbacks 兜底）
- [ ] 首次生成 → 结果区出现任务
- [ ] 结果区空状态（视频/多图轮播）
- [ ] 重新编辑 → 编辑区回填
- [ ] 再次生成 / 失败重试
- [ ] `pnpm tsc --noEmit` 无新增错误

> 自测通过后，继续完成 **§15 开发完成 Review 清单**（模块边界、架构约束、跨模块影响）。

---

## 12. 常见注意点

1. **不要在 `ToolEditorResultPanel` 按工具写空状态分支**，统一走 `emptyState`。
2. **不要在 Panel 里重复拉云控**，用 `useCreationToolEditorBase`。
3. **`scene` 必须与 `tool_type` 一致**，否则任务列表筛选不到。
4. **patch 类型用 `in` 运算符区分**，避免联合类型误用。
5. **云控数值限制由云控配置驱动**（如 `max_language_count`），不要写死魔法数。
6. **Prompt 占位符展开放 domain**，不要散落在 UI。
7. **工具专属组件放 `editor/components/`**，通用组件放 `ui/components/`。
8. **云控无数据不 fallback**：没有配置就没有，展示空态或禁用，禁止硬编码兜底数据。
9. **新增工具不改路由**：`/tools/:tool_type` 已通配，禁止改 `router/index.tsx`。
10. **不擅自改已有工具**：各工具独立；若必须改已有 Panel / domain / common，**须先与用户确认**。
11. **会员 / 登录 / 积分**：与 `ClothingTryOnEditorPanel`、`ImageTranslateEditorPanel` 同一套逻辑。

---

## 13. 最小接入示例（伪代码）

```ts
// domain/yourTool/buildSubmitParams.ts
export async function buildYourToolSubmitParams(input: {
  scene: string;
  toolTitle: string;
  cloudConfig: YourToolConfig;
  referenceMaterials: ReferenceMaterial[];
}): Promise<ImageGenerateParams> {
  return {
    type: TaskType.Image,
    model: cloudConfig.modelId,
    scene: input.scene,
    prompt: '...',
    reference_images: [...],
    generate_count: 1,
    parameters: { resolution: '2k', ratio: '1:1', width: 2048, height: 2048 },
    kwargs: { tool_title: input.toolTitle },
  };
}
```

```tsx
// ui/editor/YourToolEditorPanel.tsx
const YourToolEditorPanel = observer(({ tool }) => {
  const { cloudConfig, configLoading, ...shellProps } =
    useCreationToolEditorBase<YourToolConfig>(CREATION_TOOL_TYPES.yourTool);

  const handleGenerate = async () => {
    const params = await buildYourToolSubmitParams({ ... });
    await videoGenerationStore.submitImageTask(params, undefined, {
      listRefreshParams: { type: TaskType.Image, scene: toolScene },
    });
  };

  return (
    <ToolEditorPanelShell {...shellProps} title={tool.toolName} footer={...}>
      <ToolEditorUploadPanel title="上传素材">
        <UploadArea ... />
      </ToolEditorUploadPanel>
    </ToolEditorPanelShell>
  );
});
```

---

## 14. 相关文件索引

| 能力 | 入口文件 |
|------|----------|
| tool_type 解析 | `domain/common/toolType.ts` |
| 云控加载 | `stores/toolCloudConfigStore.ts` |
| 工具注册表 | `domain/common/toolRegistry.ts` |
| 云控解析导出 | `domain/common/cloudConfig/index.ts` |
| 编辑区分发 | `ui/editor/ToolEditorPanel.tsx` |
| 回填 / 再次生成 | `toolRegistry` 表驱动 |
| 积分预估 | `domain/common/estimateCost.ts` |
| 空状态解析 | `domain/common/cloudConfig/emptyState.ts` |
| 结果区 | `ui/result/ToolEditorResultPanel.tsx` |
| 服装上身参考 | `domain/clothingTryOn/`、`ClothingTryOnEditorPanel.tsx` |
| 图片翻译参考 | `domain/imageTransform/`、`ImageTranslateEditorPanel.tsx` |

---

## 15. 开发完成 Review 清单

> **适用时机**：功能自测通过后、提 PR 前，由开发者或 Reviewer 逐项核对。  
> **目标**：确认新增代码收敛在 `creation-tools` 模块内、符合本文档约束，且对共享 Store / 类型的改动不会误伤其他业务。  
> 速查版见 `../ASSETS/review-checklist.md`。

### 15.1 Review 流程

```
开发自测（§11 自检表）
  → 需求回溯（§15.2，对照 §5 确认项）
  → 模块边界 Review（§15.3）
  → 架构约束 Review（§15.4）
  → 跨模块影响 Review（§15.5）
  → 提交参数 Review（§15.7）
  → 云控缺失行为 Review（§15.8）
  → 会员 / 登录 / 积分 Review（§15.9）
  → pnpm tsc --noEmit + 手工链路回归
```

---

### 15.2 需求回溯 Review — 是否与 §5 确认一致

- [ ] 实现的 `tool_type`、CMS key 与用户确认一致
- [ ] 工具展示名与 `kwargs.tool_title`、Header 标题一致
- [ ] `adaptYourToolConfig` 解析字段与用户提供的云控 JSON 结构一致
- [ ] 编辑区 UI 与 Figma 设计稿一致（布局、文案、交互状态）
- [ ] PR / Issue 中可找到 §5 确认记录（tool_type、名称、云控、Figma 链接）

---

### 15.3 模块边界 Review — 新增内容是否在 `creation-tools/` 下

**原则**：工具专属逻辑应全部落在 `src/features/creation-tools/` 内；模块外改动应限于「白名单」且 diff 最小。

#### 15.3.1 应在模块内新增的文件

| 类别 | 预期路径 | Review 要点 |
|------|----------|-------------|
| 工具 Domain | `domain/yourTool/*` | 含 types / config / buildSubmitParams / hydrateEditor / index |
| 编辑 Panel | `ui/editor/YourToolEditorPanel.tsx` | 独立 Panel，无 `if (toolType)` 混写 |
| 工具专属 UI | `ui/editor/components/*` | 仅该工具使用的交互组件 |
| 类型注册 | `services/types.ts` | `CREATION_TOOL_TYPES` 追加一项 |
| 注册表 | `domain/common/toolRegistry.ts` | `CREATION_TOOL_REGISTRY` 追加一条 |

#### 15.3.2 模块外允许的改动（白名单）

| 文件 | 允许改动 | 不允许 |
|------|----------|--------|
| `features/video-generation/types/generationApi.ts` | `GenerationRequestKwargs` 追加可选字段 | 修改现有字段语义、改 `ImageGenerateParams` 结构 |
| `router/index.tsx` | **不改**（路由已通配 `/tools/:toolType`，新增工具无需动路由） | 任何路由改动 |
| CMS 后台 | 聚合页卡片、`namivideo_your_tool` 云控 | — |

#### 15.3.3 应拒绝的越界改动（常见反例）

- [ ] 在 `video-generation/ui/GenerateResult/` 为新工具写 `if (scene === 'your_tool')` 分支（参考：服装上身历史逻辑，新工具应走通用展示）
- [ ] 在 `image-generation/`、`home/` 等模块散落工具业务逻辑
- [ ] 把工具专属组件放到 `ui/components/`（通用组件目录）
- [ ] 在 `ToolEditorResultPanel` 按工具写空状态 / 列表分支
- [ ] 在 Panel 内重复实现云控拉取、usageGuide、emptyState 解析
- [ ] 修改 `router/index.tsx` 或新增工具专属路由
- [ ] 未经用户确认修改已有工具 Panel / domain 文件

#### 15.3.4 快速边界检查命令

```bash
# 查看本次 diff 涉及 creation-tools 外的文件
git diff --name-only main...HEAD | grep -v 'src/features/creation-tools/'

# 预期：仅 generationApi.ts（kwargs 扩展）或为空；若出现 router、GenerateResult、home、已有工具 Panel/domain 等需重点审查
```

---

### 15.4 架构约束 Review — 是否按本文档约定实现

对照 §2 设计原则、§6 接入步骤、§11 自检表逐项核对：

#### Domain / 注册

- [ ] `tool_type` 是唯一标识：路由、云控 key、`scene`、任务筛选一致
- [ ] 已在 `CREATION_TOOL_REGISTRY` 注册完整四件套：`cmsKey` / `adaptConfig` / `hydrateEditor` / `buildSubmitParamsList`
- [ ] **未**在 `hydrateToolEditor.ts`、`regenerateCreationToolFromTask.ts`、`cloudConfig/index.ts` 新增 `if/else` 分支（应表驱动）
- [ ] `adaptYourToolConfig` 赋值了 `usageGuide` + `emptyState`（公共字段走 common 解析）
- [ ] `ToolCloudConfig`、`ToolEditorPatch` 联合类型已扩展
- [ ] Prompt 占位符、ratio 策略、kwargs 组装在 domain，不在 UI 散落

#### UI / 链路

- [ ] Panel 使用 `useCreationToolEditorBase` + `ToolEditorPanelShell`，未重复拉云控
- [ ] `TOOL_EDITOR_REGISTRY` 已注册，与 `CREATION_TOOL_TYPES` 键一致
- [ ] 重新编辑 `useEffect` 用 `'field' in patch` 区分 patch 类型
- [ ] 生成按钮禁用条件覆盖：上传中、必填缺失、云控未就绪
- [ ] 完整链路：首次生成 → 结果区 → 重新编辑 → 再次生成 / 失败重试

---

### 15.5 跨模块影响 Review — 共享 Store / 类型 / 全局方法

**原则**：优先扩展联合类型与注册表，避免修改 singleton Store 的对外行为；任何模块外 diff 需说明「谁在用、为何安全」。

#### 15.5.0 已有工具隔离 — 禁止擅自改动

各 `tool_type` 为 **独立 Panel + 独立 domain**，接入新工具时 **理论上不应修改** 已有工具文件（如 `ClothingTryOnEditorPanel.tsx`、`domain/clothingTryOn/`、`domain/imageTransform/` 等）。

Review 检查：

- [ ] diff **未**修改已有工具的 Panel、domain、专属 components
- [ ] 对 `domain/common/`、`toolRegistry.ts`、联合类型的改动仅为 **追加** 新工具条目，未改已有工具注册逻辑
- [ ] 若因 bug / 重构 **必须** 改动已有工具或 common 共享逻辑：**须先与用户确认**，确认后方可改；**不得未经确认直接修改**
- [ ] PR 描述中说明：是否触及已有工具；若触及，附用户确认记录

#### 15.5.1 共享 Store（MobX 单例）

| Store | 路径 | 新工具通常操作 | 风险点 |
|-------|------|----------------|--------|
| `toolEditorStore` | `stores/toolEditorStore.ts` | **只读** `pendingReedit` / `reeditTick`；Panel 消费 patch 后 `clearPendingReedit` | 修改 `applyTaskToEditor` 签名或全局状态字段会影响所有工具回填 |
| `toolCloudConfigStore` | `stores/toolCloudConfigStore.ts` | 通过 registry 自动加载，**一般不改 Store** | 改缓存 key 策略会导致其他工具云控失效 |
| `videoGenerationStore` | `features/video-generation/stores/` | 调用 `submitImageTask`，传 `listRefreshParams.scene` | 改 `submitImageTask` 默认行为会影响生图/生视频全链路 |

Review 检查：

- [ ] **未**修改上述 Store 的类定义、默认状态、公共方法签名（除非是有意的全模块重构并单独 PR）
- [ ] 新工具提交时 `scene` 与 `tool_type` 一致，`listRefreshParams` 正确
- [ ] 未向 Store 写入工具专属全局字段（状态应留在 Panel 本地或工具 domain）

#### 15.5.2 联合类型扩展（影响面随类型传播）

| 类型 | 扩展方式 | 误改后果 |
|------|----------|----------|
| `ToolEditorPatch` | 追加 `YourToolEditorPatch` | 其他工具 Panel 可能误消费错误 patch |
| `ToolCloudConfig` | 追加 `YourToolConfig` | `adaptConfig` 返回类型变宽，调用方需断言 |
| `GenerationRequestKwargs` | 追加可选字段 | 字段名冲突或改已有字段会影响任务列表 / 重新编辑 |
| `CREATION_TOOL_TYPES` | 追加常量 | 漏注册 registry 会导致运行时 `getToolRegistryEntry` 抛错 |

Review 检查：

- [ ] 新增 patch 字段命名与现有工具无冲突，Panel 用 `in` 运算符隔离
- [ ] kwargs 新字段为**可选**，且不覆盖 `tool_title`、`real_ratio` 等已有语义
- [ ] `CREATION_TOOL_TYPES` 与 `CREATION_TOOL_REGISTRY`、`TOOL_EDITOR_REGISTRY` 三者键集合一致

#### 15.5.3 模块外引用 creation-tools 的现有消费方

改动以下文件时，需回归对应模块：

| 消费方 | 引用内容 | 回归建议 |
|--------|----------|----------|
| `video-generation/ui/GenerateResult/` | `CREATION_TOOL_TYPES`、`toolEditorStore`、`regenerateCreationToolFromTask` | 仅当 diff 触及相关文件时需回归；新工具接入默认不应改此模块 |
| `router/index.tsx` | `CreationToolsPage`、`ToolEditorPage` | 新增工具 **不应** 出现 router diff |
| `features/creation-tools/index.ts` | 模块 barrel 导出 | 外部 import 路径不变 |

Review 检查：

- [ ] 未删除或重命名对外 export（`index.ts`）
- [ ] 若改了 `regenerateCreationToolFromTask` / `hydrateToolEditor` 对外签名，已搜索全仓库调用方
- [ ] 未在模块外新增对 `domain/yourTool/` 的直接 import（应通过 registry 或 common 分发）

#### 15.5.4 全局 / 共享工具函数

- [ ] 未修改 `domain/common/toolType.ts` 中 `normalizeToolType` / `resolveToolScene` 的既有映射（除非新增 alias）
- [ ] 未修改 `estimateCreationToolCost` 计费逻辑（除非云控 cost 结构变更且影响所有工具）
- [ ] 未修改 `unwrapCmsValue`、`normalizeUsageGuide`、`normalizeEmptyStateMaterial` 行为

---

### 15.7 提交参数与 API 契约 Review

对照 §8 提交约定，Reviewer 核对与后端 / 任务系统契约（不仅看字段是否存在）：

- [ ] `scene` === 确认的 `tool_type`，`listRefreshParams.scene` 一致
- [ ] `reference_images` 经 `isReferenceMaterialReadyForApi` 过滤，上传中素材不会提交
- [ ] `prompt` / `origin_prompt` 分工正确；Prompt 占位符在 domain 展开，不在 UI 拼接
- [ ] `kwargs` 可 **回填**：`hydrateEditor` 能从 `task.kwargs` / 子任务字段还原编辑态
- [ ] 失败 / 取消任务 **重试** 时，单任务提交带 `original_task_id`（`regenerateCreationToolFromTask` 路径）
- [ ] 需多份提交时（如多语言）使用 `submitImageTasks` + `paramsList`；单份用 `submitImageTask`
- [ ] `generate_count` 与产品策略一致（张数 / 语言数 / 云控 count）

---

### 15.8 云控缺失行为 Review — 无数据不兜底

**策略**：云控未配置、拉取失败或字段为空时，**不使用 `fallbacks.ts` 硬编码兜底**。没有数据就是没有——对应区域展示空态、禁用生成或保持 loading，**不得**伪造默认语言列表、模特、cost 等。

Review 检查：

- [ ] 新工具 **未新增** `fallbacks.ts`，`adaptYourToolConfig` 未写入硬编码业务数据
- [ ] 云控列表为空时：选项区为空态 / 不可选，而非展示假数据
- [ ] 云控必填项缺失时：生成按钮禁用或给出明确提示，不 silent 提交错误参数
- [ ] 数量上限来自云控配置（如 `max_language_count`），非 Panel 魔法数
- [ ] 云控列表项 `status !== 'active'` 被正确过滤
- [ ] CMS key 已在目标环境配置；本地 mock（如 `transformData.js`）未误提交

---

### 15.9 会员 / 登录 / 积分 Review — 与已有 Panel 一致

新工具 `handleGenerate` 须与 **服装上身**、**图片翻译** 保持同一套逻辑（参考 `ClothingTryOnEditorPanel.tsx`、`ImageTranslateEditorPanel.tsx`）：

| 环节 | 预期行为 | 参考实现 |
|------|----------|----------|
| 登录校验 | 未登录点击生成 → `openPvideoMembershipCheckstand()` | `userStore.isUser` 判断 |
| 防重复提交 | 提交中忽略再次点击 | `videoGenerationStore.isImageSubmitting` |
| 积分预估 | Footer 展示 `estimateCreationToolCost(...)` | 云控 `cost`；缺失时可拉 `imageGenerationStore.modelList` 回退 |
| 生成禁用 | 上传中 / 必填缺失 / 云控未就绪时不可点 | `canGenerate` + Footer `disabled` |

Review 检查：

- [ ] `handleGenerate` 含 `userStore.isUser` → `openPvideoMembershipCheckstand()` 分支
- [ ] 含 `videoGenerationStore.isImageSubmitting` 早退
- [ ] Footer `cost` 使用 `estimateCreationToolCost`，张数 / 语言数等乘数与工具策略一致
- [ ] 云控 cost 为空时，有 `imageGenerationStore.fetchImageConfig` 回退逻辑（与已有 Panel 相同模式）
- [ ] **未**自造一套会员 / 积分 / 登录流程

---

### 15.10 Review 结论模板（PR 描述可复用）

```markdown
## 创作工具接入 Review

**tool_type**: `your_tool_type`
**工具名称**: （§5 确认值）
**CMS key**: `namivideo_your_tool`
**Figma**: （§5 确认链接）

### 需求回溯（§5）
- [ ] tool_type / 名称 / 云控 / Figma 与确认一致

### 模块边界
- [ ] 新增代码均在 `creation-tools/`（模块外：无 / 仅 generationApi kwargs）
- [ ] 无 router / GenerateResult / home 等越界改动
- [ ] 未修改已有工具 Panel / domain（若修改须附用户确认）

### 架构约束
- [ ] registry + 独立 Panel + domain 四件套
- [ ] §11 自检表已通过

### 提交参数 / 云控 / 会员（§15.7–§15.9）
- [ ] scene / kwargs / 回填 / 重试契约正确
- [ ] 云控无数据不 fallback，空态或禁用行为正确
- [ ] 登录 / 积分 / 防重复与已有 Panel 一致

### 跨模块影响
- [ ] Store / common 仅追加扩展，未擅自改已有工具
- [ ] 若触及已有工具或 common 行为变更，已获用户确认

### 验证
- [ ] `pnpm tsc --noEmit`
- [ ] 手工链路（见 §11 链路项）
- [ ] UI 与 Figma 设计稿对照
```
