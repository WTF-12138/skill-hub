# 跨工具核心规律对照表

> 综合 5 个已交付工具（image-edit、product-video、image-translate、smart-cover、AI 局部编辑）+ 1 个统一框架（creation-tools）抽出的横向对比与共性规律。
>
> 用法：开发新工具前先翻这页，找 3 件事——① 最像我的是哪个工具？② 它有什么坑我会撞？③ 我能复用哪些它的代码？

---

## 1. 5 个工具横向对比

| 维度 | image-edit (5/25) | product-video (5/27) | image-translate (5/29) | smart-cover (6/2) | AI 局部编辑 (6/3) |
|------|-------------------|---------------------|----------------------|-------------------|-------------------|
| **路由** | `/image-edit`（独立） | `/product-video`（独立） | `/tools/image_translate`（框架） | `/smart-cover`（独立） | `/tools/<tool_type>`（框架） |
| **scene 标识** | `tools-beautyhome`（旧约定） | `tools-productvideo`（旧约定） | `image_translate`（= tool_type） | `tools-smartcover`（旧约定） | `<tool_type>`（= tool_type） |
| **两步调用** | 否 | **是**（图片分析 + 视频类型 + prompt） | 否 | **是**（大模型优化 prompt） | 否 |
| **用 Claude API** | 否 | **是** | 否 | **是** | 否 |
| **接入 creation-tools 框架** | 否 | 否 | 否 | 否 | **是** |
| **独立 docs/ 文档** | 3 份 | 3 份（含 DEV_LOG） | 无 | **5 份完整** | 无 |
| **复杂度（文件数粗略）** | 高（独立模块全栈） | 高 | 中 | 高 | **低** |
| **典型用户操作步数** | 上传 → 选预设 → 生成 | 上传 → 选类型 → 生成 | 上传 → 选语言 → 生成 | 选平台 → 填表 → 生成 | 上传 → 涂抹 → 生成 |
| **特色亮点** | 预设拼接 prompt + Before/After 对比 | 流式 prompt 生成 | 简单直接 | 6 平台预览模态 + 调研驱动 prompt | 局部蒙版 + 接入框架 |

**关键观察：**
- **独立模块（前 4 个）** 和 **接入框架（最后 1 个）** 的代码量差 5 倍以上
- **两步工具（product-video / smart-cover）** 都要面对 Claude API 直调的安全/CORS 问题
- **smart-cover 是唯一 5 份文档齐全的**，新工具应该照搬这个标准
- **image-translate** 是历史上少数从独立模块迁移到框架的工具，可参考其 domain/ 拆分

---

## 2. 演进时间线（方法论是怎么进化的）

```
5/19    image-edit-test 独立原型
        ├── 问题：与主项目技术栈不兼容（Zustand vs MobX, sync vs async）
        └── 教训：原型先验证模型能力 → 主项目重写架构

5/25    image-edit 集成主项目
        ├── 踩坑：模型名错误、blob URL、tab_type 冲突、同步误用
        ├── 修复：scene 字段隔离、taskPollingManager 接入
        └── 沉淀：3 份 docs，"dev-experience.md" 记录全过程

5/27    product-video（一键广告片）
        ├── 新增：Claude API 直调 + vite proxy 模式
        ├── 沉淀：DEV_LOG.md 按 Phase 记录
        └── 后续优化：5 步流程砍到 3 步（用户反馈）

5/29    image-translate
        └── 最简模式：复用前面所有套路

6/2     smart-cover（**方法论范本**）
        ├── 引入：deep-research 工作流调研 prompt 规范
        ├── 新增：5 份文档齐全（调研/PRD/Skill/服务端/开发过程）
        ├── 决策：6 平台 + 7 比例 + 多模态 prompt
        └── 价值：从此可以照搬范本，不必从头摸索

6/2     creation-tools 统一框架（**复用范本**）
        └── 把 sidebar / result / skeleton / 任务列表抽成通用组件

6/3     AI 局部编辑（**框架时代**）
        ├── 只写 domain 逻辑（5~10 文件）
        ├── UI / 任务管理 / 分页全免费
        └── 速度比独立模块快 5x+
```

**结论：新工具开发顺序选择：**
1. **能用 creation-tools 框架就用** —— 看 [phase-3-implementation.md](phase-3-implementation.md) 的判断标准
2. **复制 smart-cover 的 5 份文档结构** —— 不要从空白开始

---

## 3. 文件结构对比

### 独立模块（早期标准）

```
src/features/<tool>/
├── index.ts                       barrel export
├── constants/                     静态数据
├── prompts/                       System Prompt 常量（如需）
├── services/                      API 调用层
├── domain/                        业务逻辑（拼 prompt、构建 message）
├── stores/                        MobX store
├── ui/                            页面 + 子组件
│   ├── index.tsx + index.scss
│   ├── <Tool>Editor/
│   ├── <Tool>Result/
│   └── ...特色子组件
└── docs/                          5 份文档
```

完整文件数：20~40+。**参考 smart-cover**。

### 接入框架（推荐）

```
src/features/<tool>/
├── index.ts
├── domain/
│   ├── types.ts
│   ├── presets.ts                 静态预设
│   ├── promptTemplate.ts          单步 prompt 模板
│   └── build<Tool>SubmitParams.ts 给框架的提交参数
├── stores/<tool>Store.ts
├── services/<tool>Service.ts       薄壳
└── ui/
    ├── index.tsx                  只挂载 store 到框架 hook
    └── index.scss
```

完整文件数：5~10。**参考 image_translate**（在 `creation-tools/domain/imageTransform/`），以及 `namivideo-creation-tools` skill 的 integration-guide.md。

---

## 4. 复用模块速查（必看）

下面这些是所有工具的公共基础。**不要重写它们**。

### 4.1 任务提交 / 列表 / 删除

| 模块 | 路径 | 用途 |
|------|------|------|
| `taskGenerationService.submitImageTask` | `src/shared/services/...` | 提交图片任务 |
| `taskGenerationService.submitVideoTask` | 同上 | 提交视频任务 |
| `videoGenerationService.loadTaskList` | `src/features/video-generation/services/videoGenerationService.ts` | 拉任务列表（带 scene 过滤） |
| `videoGenerationService.removeTask` | 同上 | 删除任务 |
| `taskPollingManager` | `src/shared/...` | 任务轮询单例 |

### 4.2 上传 / 媒体

| 模块 | 路径 | 用途 |
|------|------|------|
| `referenceMediaApi.uploadReferenceMedia` | `src/shared/api/...` | 上传图片到 CDN |
| `mediaUploadRules` | `src/shared/constants/...` | 上传格式 / 大小限制 |
| `uploadToS3` | `src/shared/api/upload` | S3 三步上传 |

### 4.3 UI 组件

| 模块 | 路径 | 用途 |
|------|------|------|
| `GenerateFooter` | `src/shared/ui/...` | 底部生成按钮 + 费用提示 |
| `useScrollLoadMore` | `src/shared/hooks/...` | 我的作品滚动加载 |
| `video-generation/ui/index.scss` | 同上 | 左右双栏布局基础样式 |

### 4.4 用户 / 会员

| 模块 | 路径 | 用途 |
|------|------|------|
| `userStore` | `src/shared/stores/userStore.ts` | 当前用户信息 + 余额 |
| `userStore.refreshUserInfo()` | 同上 | 任务成功后刷余额 |
| `openPvideoMembershipCheckstand` | `src/shared/...` | 余额不足弹会员充值 |

### 4.5 框架（用 creation-tools 时）

> 接入流程见 `namivideo-creation-tools` skill 的 `integration-guide.md`。本表是 API 索引。

#### 注册表（**必须**在这里登记新工具）

| 模块 | 路径 | 用途 |
|------|------|------|
| `CREATION_TOOL_TYPES` | `services/types.ts` | tool_type 常量注册（**Step 1**） |
| `CREATION_TOOL_REGISTRY` | `domain/common/toolRegistry.ts` | 4 件套注册（**Step 2**：cmsKey / adaptConfig / hydrateEditor / buildSubmitParams） |
| `TOOL_EDITOR_REGISTRY` | `ui/editor/ToolEditorPanel.tsx` | Panel UI 注册 |

#### 框架自带 Hook（**必用**）

| Hook | 路径 | 作用 |
|------|------|------|
| `useCreationToolEditorBase` | `hooks/` | 云控加载 + 使用指南状态（所有 Panel 必用） |
| `useReferenceMaterialsUpload` | `hooks/` | 上传校验 + 状态管理 |

#### 框架自带组件

| 组件 | 路径 | 作用 |
|------|------|------|
| `ToolEditorPanelShell` | `ui/editor/components/` | Header + Scroll + Footer + UsageGuideModal 骨架 |
| `ToolEditorFooter` | 同上 | 生成按钮 + 预估消耗（`showConfig` 控齿轮） |
| `ToolEditorUploadPanel` + `UploadArea` | 同上 | 素材上传 |
| `ToolEditorResultPanel` | `ui/result/` | 结果区（按 toolScene 筛任务，**禁止**改） |
| `ToolEditorEmptyStateMedia` | 同上 | 空态展示 |
| `UsageGuideModal` | `ui/editor/components/` | 使用指南弹窗 |

#### Domain 通用工具

| 模块 | 路径 | 用途 |
|------|------|------|
| `estimateCreationToolCost` | `domain/common/estimateCost.ts` | 积分预估 |
| `hydrateToolEditor` | `domain/common/` | 重新编辑回填（表驱动，**无需改**） |
| `regenerateCreationToolFromTask` | `domain/common/` | 失败重试 / 再次生成（表驱动，**无需改**） |
| `unwrapCmsValue` | `domain/common/cloudConfig/unwrap.ts` | CMS 外层 `{id, key, value}` 解包 |
| `normalizeUsageGuide` | `domain/common/cloudConfig/usageGuide.ts` | usage_guide_* 字段标准化 |
| `normalizeEmptyStateMaterial` | `domain/common/cloudConfig/emptyState.ts` | empty_state_material 字段标准化 |
| `ToolEditorCloudConfigBase` | `domain/common/cloudConfig/sharedTypes.ts` | 所有工具 Config 类型基类 |

#### Store（**只读**：不要写自己的工具状态进去）

| Store | 路径 | 读取方式 |
|-------|------|---------|
| `toolEditorStore` | `stores/toolEditorStore.ts` | 读 `pendingReedit` + `reeditTick`，patch 消费完调 `clearPendingReedit()` |
| `toolCloudConfigStore` | `stores/toolCloudConfigStore.ts` | 通过 `useCreationToolEditorBase` 间接用，**不要**直接改 |

---

## 5. 路由 / CMS 入口对照

### 框架工具（推荐路径）

路由统一为 `/tools/:tool_type`，**禁止改 `router/index.tsx`**。前端只在框架内注册：

| 步骤 | 文件 | 改动 |
|------|------|------|
| 1. tool_type 注册 | `creation-tools/services/types.ts` | `CREATION_TOOL_TYPES` 加一行 snake_case 值 |
| 2. registry 注册 | `creation-tools/domain/common/toolRegistry.ts` | 加 4 件套（cmsKey/adaptConfig/hydrateEditor/buildSubmitParams） |
| 3. Panel 注册 | `creation-tools/ui/editor/ToolEditorPanel.tsx` | `TOOL_EDITOR_REGISTRY` 加一行 |
| 4. CMS 入口 | 后台工具菜单卡片配置 | 配 `tool_type` + `link_target: /tools/<tool_type>` |

### 独立模块（历史路径）

| 步骤 | 文件 | 改动 |
|------|------|------|
| 1. 路由注册 | `src/router/index.tsx` | 加 `{ path: '<tool>', element: <XxxPage /> }` |
| 2. CMS 入口 | 后台 `nano_pvideo_web_hometools` 配置 | 加 `{ type: '<tool>', title, image, ... }` |
| 3. 跳转 hook | `src/features/home/hooks/useApplyHomeItem.ts` | 加 `if (item.type === '<tool>') return navigate('/<tool>')` |
| 4. 头部 Header（如需） | `src/shared/ui/Header/index.tsx` | 加 tab 入口（少见，通常不需要） |

---

## 6. 共性陷阱清单（**新工具必避**）

下面这些每条都是真实踩过的坑，按"在哪个 Phase 容易踩"分组。

### Phase 1（需求收敛）

- ❌ 用户没说完，Claude 假设需求开始建模块
- ❌ 直接搬外部 PRD 而不评审与现有体系冲突
- ❌ 砍方案不记录原因，下次又被问

### Phase 2（数据契约）

- ❌ 用 `kwargs.tab_type` 做隔离 → 撞 `ImageEditorTab` 枚举
- ❌ 没和后端约定"`task/list` 默认过滤 scene 不为空" → 任务还是漏到主页
- ❌ kwargs 没存 `optimized_prompt` → 重新生成只能重调大模型

### Phase 3（前端开发）

- ❌ `await submitImageTask()` 当同步用 → 转几秒消失
- ❌ 用 blob URL 传给 AI 模型 → `reference URL is invalid`
- ❌ 用 PRD 上的模型名 → `unknown model: xxx`
- ❌ 用 `resolution: 'auto'` → API 拒绝（只接受 `1k/2k/4k`）
- ❌ 自己造 `useState` 跨组件状态，不用 MobX store
- ❌ **走框架路径却改 `router/index.tsx`** → reviewer 必驳，路由已统一为 `/tools/:tool_type`
- ❌ **写 `fallbacks.ts` 给云控兜底**（铁律 5）→ 云控失败时用户看到错数据
- ❌ 在 `domain/common/` 里加 `if (toolType === 'xxx')` 分支 → 应该走 registry 表驱动
- ❌ 重新编辑 `useEffect` 不用 `'field' in patch` 区分 → 误消费别工具的 patch
- ❌ 修改其他已有工具的 Panel / domain → 跨工具污染（reviewer 必驳）

### Phase 4（Prompt）

- ❌ System Prompt 嵌在 .ts 字符串里 → 调试每次都改硬编码
- ❌ 让模型自由输出 → 解析失败
- ❌ 只有一级 JSON 解析 → 偶尔报"返回格式异常"
- ❌ 没开 `cache_control` → 成本暴涨
- ❌ 失败了自动重试 → 用户体验更差 + 多扣费

### Phase 5（测试）

- ❌ 没测重新生成 → 上线后用户点击没反应
- ❌ 没测任务隔离 → 任务出现在主页
- ❌ 用 localhost 测登录 → cookie 域名不对登不上
- ❌ 不看 Network 直接改前端 → 改半天发现是后端问题

### Phase 6（迭代）

- ❌ 用户说"丑" → Claude 重构整页（应该问哪丑）
- ❌ 默认值空 → 用户进来要先做 3 个选择
- ❌ 调试 console.log 上线 → 性能 + 安全风险
- ❌ 不写开发过程文档 → 新人接不上

---

## 7. 已知共性遗留（所有工具都有）

| 遗留 | 影响范围 | 计划处理 |
|------|----------|----------|
| 大模型调用在前端，API Key 暴露 | smart-cover / product-video | 待后端开发 `/api/visual/<tool>/optimize-prompt` 后迁移 |
| Prompt Skill 持续调试 | 所有两步工具 | 持续迭代，A/B 测试 |
| 资产库（asset-library）不展示 scene 任务 | 所有 tools | 待后端配合，把 tools 的 scene 任务加入资产库 |
| 调试 console.log 未清理 | 部分工具 | 上线前批量清理 |
| Windows 浏览器视频播放兼容 | 视频类工具 | 持续修复 |

---

## 8. 工具开发"找参考"路径

**先按"框架 vs 独立"分流**——铁律 1 要求新工具默认走框架。

### 走 creation-tools 框架（默认）

按工具形态找最接近的范本：

| 你的工具是这种情况 | 看这个 |
|-------------------|--------|
| 上传素材 + 选选项 + 生图（单步） | **image_translate**（最简范本） |
| 有特殊网格选项（如语言、风格预设） | **image_translate**（语言网格） |
| 局部蒙版 / 涂抹类 | **AI 局部编辑** |
| 需要 ConfigModal / 多张生成 / 复杂参数 | 参考 `namivideo-creation-tools` skill 的 integration-guide.md（§10 给了完整对比表） |

> 接入步骤一律走 `namivideo-creation-tools` skill 的 §6（8 步）。

### 走独立模块（**仅当框架满足不了时**）

| 你的工具是这种情况 | 看这个 |
|-------------------|--------|
| 两步流程，AI 优化 prompt | **smart-cover**（完整方法论范本）|
| 两步流程，AI 自动推荐分类 | **product-video** |
| 复杂自定义 UI（如平台预览模态、Before/After 对比） | **smart-cover** / **image-edit** |
| 需要工具内多 Tab（如"创作"/"我的作品"） | **image-edit** |

> 选独立模块前，先问自己："这个特殊性真的不能在框架里实现吗？"——能放框架就放框架。

---

## 9. 一句话总结

> **方法论的核心：默认走框架，云控字段不兜底，每个砍掉的方案都写进文档。**

新工具默认走 creation-tools 框架（铁律 1），同时遵循 `namivideo-creation-tools` skill 的接入规范。独立模块仅在框架满足不了时才选，且要照搬 smart-cover 的 5 份文档结构。任何决策都要写清"为什么这样选 / 为什么砍掉了那样"——这是给未来的自己和接手的人最大的礼物。
