# 模特替换 PRD

| 字段 | 值 |
|---|---|
| 文档名称 | 模特替换 PRD |
| 作者 | 李默（Codex 协作整理） |
| 创建日期 | 2026-06-11 |
| 最后更新 | 2026-06-11 |
| 状态 | 草稿 |
| 关联设计稿 | Figma「产品过程稿」节点 `10319:1889` |
| 关联材料 | `prd/features/creation-tools/product-replace.md`；`prd/features/creation-tools/creation-tools.md` |

<!-- snapshot: _global-exception-conventions.md v0.8, _global-tracking-conventions.md v1.1; 升级回流见 prd/_prd-writing-guide.md §6.1 -->

**TL;DR**：纳米P视频「模特替换」工具面向电商创作者，把用户上传的爆款参考视频中的主要出镜人物替换为指定模特，保留参考视频的商品、道具、场景、镜头、字幕、贴纸、节奏和音轨。用户上传要复刻的爆款视频后，从系统模特库选择 1 个模特或上传 1 张自有模特图，点击「立即生成」进入视频编辑生成链路。后台只配置本工具运行内容：空状态素材、模特筛选、模特库、生成配置和使用指南；上传格式大小、并发上限、工具入口基础信息走全局能力。

## 1. 用户任务流程

1. 用户从创作工具聚合页或侧边工具导航进入「模特替换」，初始态显示参考视频上传区、模特选择区、使用指南入口、参数设置入口、预估消耗和「立即生成」。
2. 用户上传 1 条要复刻的爆款视频；系统校验视频格式、大小、时长和人物可识别性，超出当前时长上限时引导用户选择可用于生成的片段。
3. 用户在模特选择区选择系统模特，或通过上传入口提供 1 张自有模特图；上传成功后自上传图默认选中，并作为候选项留在当前页面，用户切换系统模特只改变当前选中态。
4. 用户可打开模特库浮层查看更多系统模特，并按模特、服装、姿势等筛选项缩小选择范围；筛选只影响浏览，不改变已选模特。
5. 用户可打开参数设置，调整当前生成模型支持的比例、分辨率和生成数量；未上传参考视频时预估消耗按 5 秒临时计算，上传或裁剪后按有效视频时长刷新。
6. 用户点击「立即生成」，系统按**登录态 → 权益/积分 → 并发上限 → 输入完整性 → 素材可用性 → 提交**的顺序校验，任一失败即阻断并保留当前草稿。
7. 提交成功后，结果区从引导态切换为任务区；生成中展示任务卡，成功后可播放、全屏查看、下载，失败后可「重新生成」或「重新编辑」。
8. 用户离开页面后再返回，当前页面未刷新时保留未提交草稿；刷新页面后清除自上传模特候选项，已提交任务从任务列表恢复，未完结任务继续轮询。

## 2. 范围与非范围

### 2.1 本期包含

- 爆款参考视频上传：支持上传 1 条本地视频、时长校验、裁剪片段标记、上传失败重试。
- 模特选择：支持选择 1 个系统模特，或上传 1 张自有模特图；当前选中模特始终唯一，自上传图在页面刷新前保留为可再次选中的候选项。
- 模特库浏览：支持按模特、服装、姿势等后台配置筛选项查看系统模特；支持查看更多浮层。
- 一键生成：自动使用云控 Prompt 模板提交视频编辑任务，不向用户暴露 Prompt 输入。
- 参数设置：生成模型来自全局视频模型清单，比例、分辨率、生成数量和参考视频时长上限由生成配置承接；不向用户开放时长选择。
- 结果区：引导态、任务卡、历史缩略图、全屏播放器、下载、删除、重新生成、重新编辑。
- 云控配置：空状态素材、模特筛选项、模特库、预设提示词模板、模型、参数、自上传模特规则、定价和使用指南。
- 权益计费：新注册权益卡点 `mannequin_replace`，按「积分商品付费」接入会员中台。
- 数据埋点：覆盖曝光、参考视频上传、模特上传、系统模特选择、参数、提交、任务终态、结果操作和收银台归因透传。

### 2.2 本期不做

- 系统爆款视频模板池：本期参考视频由用户上传，不提供系统参考视频选择。
- 多人物精确指定替换：本期只替换参考视频中的主要出镜人物，不提供手动框选人物或多人物逐个映射。
- 多模特合成：一次任务只使用 1 个模特参考，不支持多模特拼接、多人同框生成。
- 模特训练或长期身份库：自上传模特图仅用于当前任务和重新编辑快照，不保存为用户个人模特模型。
- 用户自定义 Prompt：上线形态不展示 Prompt 输入框，Prompt 由云控模板维护。
- 音轨编辑：音频策略固定为保留参考视频原音轨，不提供配乐、配音、降噪、静音控制。
- 模特库素材审核流程：本 PRD 只定义前端消费与发布校验，素材入库审核归 CMS 后台规范。
- 工具入口基础信息后台配置：工具名、聚合页入口、路由启停不在模特替换后台单独维护。
- 上传格式、单文件大小和并发上限：由全局上传限制、全局任务限制或权益侧控制，不在本工具后台配置。
- 任务列表后端化的跨设备草稿同步：本期仅要求当前账号可恢复服务端可查的生成任务，未提交草稿跨设备不保证。

## 3. 核心能力与规则

### 3.1 入口与初始态

| 触发 | 行为 | 约束 | 异常 |
|---|---|---|---|
| 从创作工具卡片进入 | 打开「模特替换」工具页，侧边导航定位到商拍视频分类下的模特替换 | `tool_id=mannequin_replace`；聚合页跳转携带来源参数用于归因 | 目标路由不可用时卡片点击无响应，聚合页按自身异常处理 |
| 首次进入页面 | 展示参考视频上传区、模特库首屏、引导态结果区、参数设置入口和「立即生成」 | 系统模特库存在可用模特时，默认选中排序第一的系统模特；不要求登录即可浏览；点击生成时再触发登录拦截 | 云控拉取失败时使用缓存；缓存为空时使用前端本地默认值 |
| 点击使用指南 | 打开当前工具的使用说明 | 指南内容由 CMS 配置；指南不影响当前草稿 | 指南配置缺失时入口隐藏 |

### 3.2 爆款参考视频上传

**行为逻辑**

- 空态参考视频上传区支持点击选择与拖拽上传；上传成功后上传入口消失，改为展示视频封面和时长。
- 同一任务只允许 1 条参考视频生效；用户悬停视频封面时出现「替换」入口，点击后选择新视频，替换成功后覆盖旧视频，替换失败时保留旧视频。
- 上传中的参考视频在草稿内占位；用户离开当前工具再返回时，上传成功的视频保留，上传中的视频按失败态处理。
- 自上传视频超过当前生成配置的时长上限时，系统引导用户选择可用于生成的片段；取消裁剪不覆盖当前已生效视频。

**约束规则**

- 参考视频为必填项；若用户未上传视频，点击生成时阻断。
- 参考视频格式与单文件大小走全局上传限制，本工具后台不单独配置。
- 参考视频时长上限从 `namivideo_mannequin_replace.generation.params.max_reference_duration` 读取，默认值为 15 秒，取值不得超过当前生成模型支持的视频输入上限。
- 参考视频必须包含至少 1 个可识别人物；未识别到人物时不进入生成链路。
- 参考视频存在多个可识别人物时，生成链路只替换主要出镜人物；主要人物按出镜时长、画面占比、清晰度和动作中心综合判定。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|
| 上传视频格式不符 | Toast | `请上传 MP4、MOV、WEBM 格式的文件` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 上传视频大小超限 | Toast | `文件大小需小于 {N}M` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 上传视频时长超限 | Modal | `请选择要用于生成的片段` | 「确认」「取消」 |
| 上传过程网络中断 | Inline 占位 | `加载失败，请点击重试` | 「重试」 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |
| 视频解码失败 | Toast | `参考视频解析失败，请重新上传` | 无 |
| 未识别到人物 | Toast | `未识别到清晰人物，请重新上传` | 无 |
| 多人物无法判定主体 | Toast | `请上传主体更明确的视频` | 无 |

### 3.3 模特选择与自上传

**行为逻辑**

- 模特选择区首位为自上传入口，其后展示系统模特；用户可直接选系统模特，也可上传自有模特图。
- 系统模特库存在可用模特时，页面默认选中排序第一的系统模特；默认选中不触发点击反馈和点击埋点。
- 选中系统模特后，系统以模特库素材作为当前人物参考；上传自有模特图成功后，系统默认选中自上传图作为当前人物参考。
- 自上传模特图上传成功后常驻展示「替换」入口；用户选择系统模特时，只切换当前选中态，不清除自上传图。
- 页面刷新前，用户可在系统模特和自上传图之间切换；页面刷新后，当前草稿中的自上传图清除。
- 点击「查看更多」打开模特库浮层，浮层内可按模特、服装、姿势等筛选项过滤，选中后关闭浮层并回填到模特选择区。
- 系统模特卡显示运营配置的模特名称或风格标签；展示名称只用于用户识别，提交时使用稳定模特资产 ID。

**约束规则**

- 模特参考为必填项；系统模特库存在可用模特时由默认选中项满足必填；系统模特库为空且用户未上传自有模特图时，点击生成被阻断。
- 自上传模特图只允许 1 张；点击自上传图的「替换」入口选择新图片，替换成功后更新自上传候选项并默认选中，替换失败时保留旧图。
- 自上传模特图格式与单文件大小走全局上传限制；图片必须包含 1 个清晰主要人物。
- 模特参考用于替换人物身份、脸部特征、发型、体型、服装和可见配饰；参考视频中的动作、表情节奏、镜头运动和遮挡关系以原视频为准。
- 用户自上传模特图默认视为已获得创作授权；命中内容审核或肖像风险策略时阻断生成。
- 自上传模特图 URL 过期后进入重新编辑时自动移除，保留参考视频和参数快照。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|
| 上传图片格式不符 | Toast | `请上传 JPG、JPEG、PNG、WEBP 格式的文件` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 上传图片大小超限 | Toast | `文件大小需小于 {N}M` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 图片解码失败 | Toast | `模特图解析失败，请重新上传` | 无 |
| 未识别到人物 | Toast | `未识别到清晰人物，请重新上传` | 无 |
| 上传多人物图片 | Toast | `请上传单人模特图片` | 无 |
| 模特库为空 | Inline 空态 | `暂无内容` | 无 <!-- src: _global-exception-conventions.md §2.3 v0.8 --> |
| 模特封面加载失败 | 静默降级 | 展示灰色占位图，不出文案 | 无 <!-- src: _global-exception-conventions.md §2.3 v0.8 --> |
| 系统模特已下线 | Toast | `内容不存在或已下架` | 无 <!-- src: _global-exception-conventions.md §2.3 v0.8 --> |
| 重新编辑时素材过期 | Toast | `模特素材已过期，请重新选择` | 无 |

### 3.4 参数设置与立即生成

**行为逻辑**

- 参数设置入口打开后，用户可选择当前生成模型支持且未被锁定的比例、分辨率和生成数量；不展示时长选择。
- 参数选项、默认值和会员限制由全局 `video_model_list` 与本工具生成配置共同决定；本工具只过滤可用于视频编辑和人物替换的模型。
- 模特替换任务的成片时长等于参考视频有效时长；未上传参考视频时，预估消耗按 5 秒临时计算。
- 参考视频上传成功后，预估消耗按视频实际时长刷新；超长视频完成裁剪后，预估消耗按裁剪片段时长刷新；替换参考视频后重新计算。
- 当生成模型声明视频输入后锁定比例时，前端对应参数不可编辑，并使用模型同步值。
- 预估消耗显示本次提交的预计积分数；预估失败不阻断提交，最终以生成前鉴权和计费回执为准。
- 点击「立即生成」后，系统串行执行登录、权益/积分、并发、输入完整性和素材就绪判定。
- 生成数量为 N 时，系统按同一输入快照创建 N 个独立任务；任务独立计费、独立失败、独立进入历史。

**约束规则**

- 提交按钮可执行条件：参考视频已上传、模特参考已选择、没有上传中的素材、已选生成模型可用。
- 快速连续点击生成时，仅第一下生效；后续点击在防抖窗口内静默忽略。
- 同一用户进行中的模特替换任务数达到全局或权益侧上限时，本次提交被阻断。
- 生成成功或失败都不清空左侧草稿；用户可继续修改后再次生成。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|
| 未登录点击提交 | Modal | `请先登录后使用` | 「立即登录」「取消」 <!-- src: _global-exception-conventions.md §2.2 v0.8 --> |
| 登录态过期 | Modal | `登录已过期，请重新登录` | 「重新登录」「取消」 <!-- src: _global-exception-conventions.md §2.2 v0.8 --> |
| 命中会员限制 | Modal | `该功能为会员专享，开通后即可使用` | 「开通会员」「再看看」 <!-- src: _global-exception-conventions.md §2.2 v0.8 --> |
| 积分余额不足 | Modal | `积分余额不足，请充值后继续` | 「立即充值」「取消」 <!-- src: _global-exception-conventions.md §2.6 v0.8 --> |
| 未上传参考视频 | Toast | `请先上传爆款视频` | 无 |
| 系统模特库为空且未上传自有模特图 | Toast | `请先选择模特` | 无 |
| 存在上传中素材 | Toast | `素材上传中，请稍候` | 无 |
| 任务并发上限 | Toast | `任务进行中，请稍候` | 无 <!-- src: _global-exception-conventions.md §2.5 v0.8 --> |
| 提交请求失败 | Toast | `网络异常，请稍后重试` | 无 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |
| 上游模型服务不可用 | Toast | `服务繁忙，请稍后重试` | 无 <!-- src: _global-exception-conventions.md §2.7 v0.8 --> |

### 3.5 结果区、历史记录与全屏播放器

**行为逻辑**

- 初始结果区展示工具引导文案和示例效果；首次任务提交成功后切换为任务区，当前会话内不自动回到引导态。
- 生成中任务展示进度状态；成功任务展示视频首帧、时长、播放、下载和删除；失败任务展示失败摘要与「重新生成」「重新编辑」。
- 「重新生成」使用旧任务的参考视频、模特参考、参数和生成模型快照创建新任务；新任务原位替换旧失败卡片。
- 「重新编辑」把旧任务输入快照回填到草稿，不自动提交；当前草稿非空时先二次确认再覆盖。
- 历史缩略图点击后定位到对应任务；全屏播放器关闭后回到任务区并保留当前位置。

**约束规则**

- 下载视频带品牌水印，不提供去水印开关；下载行为不额外消耗积分。
- 删除任务只删除当前列表展示记录；已生成资产的素材库同步状态不因删除卡片而反向删除。
- 任务成功后同步进入素材库的视频分类，业务分类为 `mannequin_replace`。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|
| 内容审核未通过 | Inline | `内容未通过审核，请调整后重试` | 「重新编辑」 <!-- src: _global-exception-conventions.md §2.7 v0.8 --> |
| 结果视频加载失败 | Inline | `加载失败，请点击重试` | 「重试」 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |
| 下载失败 | Toast | `网络异常，请稍后重试` | 无 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |
| 任务轮询超时 | Inline | `任务处理超时，请刷新后查看结果` | 「刷新」 <!-- src: _global-exception-conventions.md §2.8 v0.8 --> |
| 删除确认后服务异常 | Toast | `网络异常，请稍后重试` | 无 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |

## 4. 状态机

```mermaid
stateDiagram-v2
  [*] --> 待提交
  待提交 --> 素材上传中: 上传参考视频或模特图
  素材上传中 --> 待提交: 上传成功
  素材上传中 --> 上传失败: 上传失败
  上传失败 --> 素材上传中: 重试上传
  待提交 --> 生成中: 立即生成且校验通过
  生成中 --> 成功: 任务完成
  生成中 --> 失败: 生成失败或审核未过
  生成中 --> 已取消: 用户删除生成中任务
  失败 --> 生成中: 重新生成
  失败 --> 待提交: 重新编辑
  成功 --> 已删除: 删除任务卡
  已取消 --> 已删除: 删除任务卡
```

| 状态 | 用户可见 | 可执行操作 | 退出条件 |
|---|---|---|---|
| 待提交 | 是 | 上传参考视频、选择模特、改参数、生成 | 输入完整并提交 |
| 素材上传中 | 是 | 等待、取消本次素材、继续编辑其他项 | 上传成功或失败 |
| 上传失败 | 是 | 重试、删除失败素材 | 重试成功或删除 |
| 生成中 | 是 | 查看进度、删除任务 | 成功、失败、取消 |
| 成功 | 是 | 播放、全屏、下载、删除 | 删除任务卡 |
| 失败 | 是 | 重新生成、重新编辑、删除 | 重新生成、回填草稿、删除 |
| 已取消 | 是 | 删除任务卡 | 删除任务卡 |
| 已删除 | 否 | 无 | 终态 |

## 5. 实现契约

### 5.1 CMS 配置契约

**顶层云控 key**：`namivideo_mannequin_replace`。

**英文命名约定**：模特实体、工具标识、权益卡点和埋点一级 key 统一使用 `mannequin` 语义：工具/权益标识为 `mannequin_replace`，埋点与云控 key 为 `namivideo_mannequin_replace`，页面 attr 为 `mannequin_replace_page`；生成模型仍使用 `generation.model_id`，与「服装上身」的 `mannequins.featured[].mannequin_id` 共同区分“模特”和“模型”。

| 配置块 | 字段 | 业务含义 | 发布校验 |
|---|---|---|---|
| 空状态素材 | `empty_state_material` | 引导态素材标题、素材类型、图片资源、视频资源 | 资源非空时必须为合法公开 URL；素材类型只允许图片或视频 |
| 模特筛选项 | `filters` | 模特库浮层的筛选维度、选项、启停和排序 | 至少包含 1 个启用筛选组；`filter_group_id` 与 `filter_option_id` 由后台自动生成且不能重复 |
| 模特库 | `mannequins.featured[]` | 用户可选的系统模特，含名称、封面、参考图、筛选标签、排序和上下线 | 在线模特必须有合法封面 URL、参考图 URL 和授权状态；至少绑定 1 个启用筛选选项 |
| 生成配置 | `generation.model_id` / `generation.prompt_template` / `generation.params` / `generation.cost_policy` | 生成模型、预设提示词模板、参数选项、参考视频时长上限、未上传时预估口径、定价 | 生成模型来自全局 `video_model_list`；Prompt 必须包含语义占位符；参数默认值必须在启用项中；定价必须覆盖启用分辨率 |
| 自上传规则 | `upload_validation` | 自上传模特图的人物数量、清晰度、审核和授权提示 | 图片审核策略必须启用；清晰度阈值缺失时使用前端默认值 |
| 使用指南 | `usage_guide_title` / `usage_guide_description` / `usage_guide_url` | 使用指南入口内容 | 标题和描述可为空；URL 为空时前端隐藏入口，非空时必须为合法公开 URL |

**后台边界**

| 不在本后台配置 | PRD 口径 |
|---|---|
| 上传文件格式、单文件大小 | 走全局上传限制；本工具只配置参考视频时长上限与模特图识别规则 |
| 并发上限 | 走全局任务限制或权益侧控制 |
| 工具入口基础信息 | 由创作工具聚合页和导航配置管理 |
| 历史版本、降级配置模块 | 使用配置中心通用发布与冲突能力；前端本地兜底不由后台维护 |
| 模特素材入库审核流程 | 归 CMS 素材审核规范维护，本 PRD 只消费审核状态 |

**模特筛选规则**

- 筛选组用于模特库浏览，默认按 `mannequin_profile`、`outfit_style`、`pose_style` 三类组织；运营可停用某一筛选组。
- 新增筛选组选展示名称与状态，`filter_group_id` 由后台自动生成，不允许手动编辑。
- 筛选选项支持拖拽排序，发布后 `sort_weight` 按当前顺序重排。
- 删除筛选选项前必须校验是否仍被系统模特引用；被引用时阻断删除并提示先迁移模特资产。
- 前端仅展示 `active` 筛选组和筛选选项；筛选后无在线模特时展示空态。

**模特库规则**

- 新增系统模特必填模特名称、封面 URL、参考图 URL、授权状态、上线状态和至少 1 个筛选标签，`mannequin_id` 由后台自动生成。
- 模特名称可以运营修改；`mannequin_id` 一经生成不得修改。
- 在线模特的筛选标签被停用时，该模特仍可展示在「全部」结果中，但不再出现在被停用筛选项下。
- 模特库不承载用户自上传素材；用户上传模特图只进入资源上传服务和任务快照。

**模型与参数规则**

- 生成模型从全局 `video_model_list` 读取，不在模特替换后台新建模型。
- 后台切换生成模型时，若已有编辑内容，需提示本次切换会覆盖参数与定价；运营可选择覆盖并切换，或只切换模型 ID 并尽量保留已编辑参数。
- 比例、分辨率、生成数量为多选加默认值；默认值必须存在于启用项中。
- 时长不作为用户可选参数配置；后台只维护参考视频时长上限，成片时长跟随参考视频有效时长。
- 参考视频时长上限写入 `generation.params.max_reference_duration`，默认值 15，必须为大于等于 1 的整数。
- 未上传参考视频时的预估消耗固定按 5 秒计算，不在 CMS 单独配置。

### 5.2 资源与上传契约

| 资源 | 上传时机 | 业务规则 | 失败保留 |
|---|---|---|---|
| 参考视频 | 用户选择或拖拽后立即上传；超长时先裁剪标记再上传或上传后附带区间 | 同一任务只保留 1 条参考视频；必须含可识别人物 | 失败后保留已选模特和参数 |
| 自上传模特图 | 用户选择或拖拽后立即上传；已上传后从「替换」入口重新选择 | 同一任务只保留 1 张自上传候选图；上传成功后默认选中；选择系统模特不清除该候选图；页面刷新后清除当前草稿中的自上传候选图 | 失败后保留参考视频、系统模特选择入口和旧自上传图 |
| 系统模特 | 用户选中模特库资产时不上传 | 使用 CMS 公共图片资源；提交时记录模特资产 ID 与参考图 | 模特资产失效时要求重新选择 |
| 结果视频 | 任务成功后由生成链路回写 | 进入结果区并同步素材库视频分类 | 回写失败时任务仍展示成功结果，素材库同步异步重试 |

### 5.3 生成链路业务契约

- 本工具复用视频编辑公共生成链路，不建设模特替换专用生成服务。
- 业务输入包含参考视频、模特参考来源、裁剪区间、Prompt 模板展开结果、生成模型、比例、分辨率、生成数量、参考视频有效时长和权益上下文。
- 参考视频在模型语义中始终是原视频，模特参考在模型语义中始终是待替换人物。
- 模特来源为系统模特时，提交快照记录 `mannequin_id`；来源为自上传时，提交快照记录图片素材与审核结果。
- 参考视频只允许 1 条；模特参考只允许 1 个；素材顺序固定为原视频在前、模特参考图在后。
- 生成任务必须保留参考视频中的商品、道具、场景、背景、镜头、运镜、景别、字幕、贴纸、BGM、环境声和对白，只替换主要出镜人物。
- 任务失败不清空输入；失败卡的「重新生成」与首次提交走同一判定链。
- 任务成功后，结果视频进入素材库的视频分类 `mannequin_replace`，供后续下载和资产管理使用。

### 5.4 Prompt 契约

**语义占位符**

| 占位符 | 对应输入 | 约束 |
|---|---|---|
| `{{SOURCE_VIDEO}}` | 用户上传的爆款参考视频 | 必须存在且只对应 1 条视频；提交时展开为 `@视频1` |
| `{{MANNEQUIN_REF}}` | 用户选择的系统模特或自上传模特图 | 必须存在且只对应 1 个模特参考；提交时展开为 `@图片1` |

**默认 Prompt 模板**

```text
你正在执行一项"基于原视频的人物定向替换"任务。

输入素材：
- 原视频：{{SOURCE_VIDEO}}
- 新人物参考图：{{MANNEQUIN_REF}}

替换模式：视频换人
目标人物：自动识别原视频中的主要人物
音频策略：完全保留原视频原音轨

任务目标：
以原视频为绝对主参考，只将原视频中的主要人物替换为新人物参考图中的人物。
原视频的时长、镜头顺序、构图、机位、运镜、景别、动作节奏、场景、背景、
光照、色彩、字幕、贴纸、BGM、环境声、对白和原音轨必须保持不变。

执行规则：
1. 自动识别原视频中的主要人物，并将该人物作为替换目标。
2. 如果画面中有多个人物，优先替换占画面比重最大、出镜时间最长、
   正在口播或正在完成主要动作的人物。
3. 如果替换模式为"整人替换"，将原视频中的主要人物整体替换为新人物
   参考图中的人物，包括脸部、发型、肤色、年龄感、气质、体态和整体特征。
```

**Prompt 规则**

- 用户不输入 Prompt；前端不得展示 Prompt 编辑区。
- 后台只保留一个预设提示词模板字段 `generation.prompt_template`，不拆正向 Prompt、禁止项或负向规则。
- CMS Prompt 缺失时使用默认模板；缺少任一语义占位符时发布失败。
- `{{SOURCE_VIDEO}}` 与 `{{MANNEQUIN_REF}}` 在模板中必须各出现一次，重复出现或缺失均阻断发布。
- 前端提交时先组装素材列表：原视频作为唯一视频参考，模特参考图作为唯一图片参考；再将 `{{SOURCE_VIDEO}}` 展开为 `@视频1`，将 `{{MANNEQUIN_REF}}` 展开为 `@图片1`。
- 生效的 Prompt 模板和展开后的最终 Prompt 均写入任务快照；重新生成复用同一模板版本和同一素材映射。

### 5.5 权益与计费契约

本工具/模块在会员中台注册一个权益卡点 ID，用于 SDK 鉴权入参和中台侧数据统计。

| 权益项名称 | 权益卡点 ID | 权益卡点名称 | 使用规则类型 | 说明 |
|---|---|---|---|---|
| 创作工具-模特替换 | `mannequin_replace` | 模特替换 | 积分商品付费 | 所有会员等级共用此卡点 ID；提交鉴权时传给 SDK；积分数从 `video_model_list.cost` 兼容读取并写入 `namivideo_mannequin_replace.generation.cost_policy`，按参考视频时长档位、会员等级、分辨率和生成数量计算 |

| 场景 | position | feature | flat |
|---|---|---|---|
| 立即生成拦截 | `gen_submit` | `mannequin_replace` | `""` |
| 顶栏胶囊 | `nav_capsule` | `mannequin_replace` | `""` |
| 积分明细面板 CTA | `nav_panel_cta` | `mannequin_replace` | `""` |
| 重生积分不足重试 | `gen_submit` | `mannequin_replace` | `retry` |

feature 取值跟用户当前业务页走，不跟按钮语义走；position / feature / flat 三字段由收银台拉起链路透传，并在支付结果埋点中复用。<!-- src: membership-v2.md §5.5 v2.0.3 -->

**计费规则**

- 提交前按当前生成模型、参数、生成数量、会员态和参考视频时长计算预估积分；预估结果只用于展示和余额预判。
- 未上传参考视频时，预估消耗按 5 秒临时计算；参考视频上传、裁剪或替换后，以有效视频时长重新计算。
- 模特替换必然存在参考视频；定价只消费全局视频模型清单中支持视频输入、存在视频时长档位、存在会员等级、存在分辨率的定价行。
- 定价支持按秒与按次两种计费方式：存在 `price_per_second` 时按参考视频时长计费；存在 `price_per_task` 时按任务计费；同一定价行只能使用其中一种。
- 后台按参考视频时长档位、会员等级、启用分辨率生成定价矩阵；每个组合都必须有非负定价。
- 生成链路采用预冻结-核销模式；任务失败、审核未过、用户删除生成中任务时，未产生的成本按中台规则退回。
- 生成数量为 N 时，按 N 个任务分别冻结、核销和退还；一个任务失败不影响其他任务。
- 余额不足时按会员体系的会员二态规则分流：会员进入充值，非会员进入开通会员。

### 5.6 数据契约

| 数据 | 来源 | 消费方 | 规则 |
|---|---|---|---|
| 模特筛选项 | `namivideo_mannequin_replace.filters` | 模特库首屏、查看更多浮层 | 仅展示 `active` 筛选组和选项；筛选后无在线模特时展示空态 |
| 系统模特列表 | `namivideo_mannequin_replace.mannequins.featured[]` | 模特选择区、查看更多浮层、生成链路 | 仅展示 `online` 且授权状态有效的模特；按排序权重展示 |
| 空状态素材 | `namivideo_mannequin_replace.empty_state_material` | 右侧引导态 | 支持图片或视频素材；资源为空时使用前端默认引导态 |
| 参考视频素材 | 资源上传服务 | 生成链路、任务快照、重新编辑 | 素材过期后从快照移除并提示 |
| 自上传模特图 | 资源上传服务 | 生成链路、任务快照、重新编辑 | 当前页面未刷新时作为候选项保留；页面刷新后从草稿清除；任务快照中的素材过期后移除并提示 |
| 任务列表 | 视频生成公共任务能力 | 结果区、历史缩略图 | 按创建时间倒序；重新生成任务原位替换失败任务 |
| 成功作品 | 生成链路回写 | 结果区、素材库 | 同步素材库分类 `mannequin_replace` |
| 支付归因 | 会员中台 | 收银台、埋点 | feature 固定为 `mannequin_replace` |

## 6. 异常与边界 checklist

| 类别 | 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|---|
| 网络 | 上传中断 / 提交失败 / 下载失败 | Inline 或 Toast | `加载失败，请点击重试` / `网络异常，请稍后重试` | 「重试」或无 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |
| 权限 | 未登录 / 登录态过期 / 会员限制 | Modal | `请先登录后使用` / `登录已过期，请重新登录` / `该功能为会员专享，开通后即可使用` | 登录或开通 <!-- src: _global-exception-conventions.md §2.2 v0.8 --> |
| 数据 | 模特库为空 / 封面失败 / 内容下架 / 结果视频失败 | 空态 / 静默降级 / Toast / Inline | `暂无内容` / `内容不存在或已下架` / `加载失败，请点击重试` | 重试或返回 <!-- src: _global-exception-conventions.md §2.3 v0.8 --> |
| 输入 | 格式不符 / 大小超限 / 参考视频缺失 / 模特缺失 / 人物不可识别 | Toast | `请上传 {允许格式} 格式的文件` / `文件大小需小于 {N}M` / 本 PRD 本地文案 | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 并发 | 重复点击 / 进行中任务达到上限 | 静默忽略 / Toast | `任务进行中，请稍候` | 无 <!-- src: _global-exception-conventions.md §2.5 v0.8 --> |
| 计费 | 积分余额不足 / 支付失败 / 订单异常 | Modal 或 Toast | `积分余额不足，请充值后继续` / `支付失败，请稍后重试` / `订单状态异常，请联系客服` | 充值或联系客服 <!-- src: _global-exception-conventions.md §2.6 v0.8 --> |
| 第三方与服务端 | 模型不可用 / 限流 / 审核未过 / 云控失败 | Toast / Inline / 静默降级 | `服务繁忙，请稍后重试` / `当前使用人数较多，请稍后重试` / `内容未通过审核，请调整后重试` | 重新编辑或无 <!-- src: _global-exception-conventions.md §2.7 v0.8 --> |
| 时序 | 回调晚到 / 轮询超时 / 快速切换模特 | 静默纠偏 / Inline | `任务处理超时，请刷新后查看结果` | 「刷新」 <!-- src: _global-exception-conventions.md §2.8 v0.8 --> |
| 兼容 | 浏览器不支持视频预览或解码能力 | Inline | `当前浏览器暂不支持此功能，建议使用最新版 Chrome / Edge` | 无 <!-- src: _global-exception-conventions.md §2.9 v0.8 --> |

## 7. 验收标准 AC

### 7.1 配置加载与模特库

- [ ] 云控返回正常时，空状态素材、使用指南、模特筛选项、系统模特、默认生成模型、参数、参考视频时长上限、定价和 Prompt 均按云控生效。
- [ ] 模特替换后台不出现工具入口基础信息、上传文件格式、单文件大小、并发上限、历史版本和降级配置模块；这些能力按全局口径消费。
- [ ] 系统模特库存在可用模特时，进入页面默认选中排序第一的系统模特；默认选中不触发「系统模特选择」点击埋点。
- [ ] CMS 下线某系统模特后刷新页面，该模特不再展示；已选中的下线模特点击生成时提示 `内容不存在或已下架`。
- [ ] 停用筛选项后，前端不再展示该筛选项；已绑定该筛选项的系统模特仍可在「全部」结果中展示。

### 7.2 上传与输入校验

- [ ] 将 `generation.params.max_reference_duration` 配为 15 后，上传超过该上限的视频触发片段选择；确认后任务快照记录裁剪区间，取消后不替换现有参考视频。
- [ ] 上传非视频文件到参考视频区时，系统提示格式要求且不生成视频封面。
- [ ] 参考视频上传成功后，上传入口不再展示；用户悬停视频封面点击「替换」可重新选择视频，替换失败时旧视频仍保持生效。
- [ ] 上传非图片文件到自上传模特入口时，系统提示格式要求且不生成模特预览。
- [ ] 自上传模特图成功后默认选中，并常驻展示「替换」入口；切换到系统模特后，自上传图仍保留在模特选择区，刷新页面后才从当前草稿清除。
- [ ] 点击自上传图「替换」入口重新上传时，替换成功后新图默认选中；替换失败时旧图仍保留且当前选中态不变。
- [ ] 上传无清晰人物的参考视频或模特图时，系统提示重新上传，不发起生成任务。
- [ ] 未上传参考视频点击生成时提示缺失项；系统模特库为空且用户未上传自有模特图时，点击生成提示 `请先选择模特`，不发起生成任务。

### 7.3 参数、权益与提交

- [ ] 参数设置只展示当前生成模型支持的比例、分辨率和生成数量；页面不展示时长选择。
- [ ] 未上传参考视频时，预估消耗按 5 秒临时计算；上传视频、裁剪片段或替换视频后，预估消耗按有效视频时长刷新。
- [ ] 定价矩阵同时支持按秒定价和按次定价；启用分辨率、会员等级、参考视频时长档位任一组合缺价时，CMS 发布被阻断。
- [ ] 未登录点击生成弹登录；登录成功后恢复原提交动作。
- [ ] 余额不足时会员进入充值链路，非会员进入开通会员链路；收银台传参 feature 固定为 `mannequin_replace`。
- [ ] 达到进行中任务上限时，点击生成提示 `任务进行中，请稍候`，草稿不清空。

### 7.4 生成结果与恢复

- [ ] 提交成功后结果区出现生成中任务卡；成功后可播放、全屏、下载、删除。
- [ ] 失败任务点击「重新生成」后创建新任务并原位替换旧失败卡；新任务保留旧任务快照。
- [ ] 失败任务点击「重新编辑」后回填参考视频、模特参考、参数和生成模型；当前草稿非空时先确认覆盖。
- [ ] 成功视频下载带品牌水印；下载失败提示网络异常，不额外扣积分。

### 7.5 Prompt 与内容保留

- [ ] 生成请求使用 `generation.prompt_template`；模板缺少 `{{SOURCE_VIDEO}}` 或 `{{MANNEQUIN_REF}}`、任一占位符重复出现时 CMS 发布校验失败。
- [ ] 用户上传 1 条参考视频并选择 1 个模特提交时，最终 Prompt 中 `{{SOURCE_VIDEO}}` 被替换为 `@视频1`，`{{MANNEQUIN_REF}}` 被替换为 `@图片1`，不得残留语义占位符。
- [ ] 成品视频只替换主要出镜人物；商品、道具、场景、镜头、字幕、贴纸和音轨不因本工具主动修改。
- [ ] 参考视频存在多个人物时，只替换主要出镜人物；无法判定主体时提示用户上传主体更明确的视频。

### 7.6 埋点

- [ ] 页面曝光、参考视频上传与替换、模特上传、系统模特曝光/选择、参数变更、立即生成、任务提交、任务成功、任务失败、结果操作均按 §8 上报。
- [ ] 枚举字段全部使用英文稳定 key；模特名称、筛选项展示文案不直接写入枚举字段。
- [ ] 触发收银台的点击事件在扩展字段中复现 `position/feature/flat`，与本次收银台拉起参数一致。

## 8. 数据埋点

本章节字段含义、上报方式、去重 / 防抖规则按内联副本与 HTML 注释来源锚点呈现；规范本体对齐 `_global-tracking-conventions.md` v1.1。

### 8.0 本 PRD 内联的字段与规则

1. **上报通道**：本 PRD 使用 `webqdas_c_htm` 上报点击类事件，使用 `webqdas_p_htm` 上报曝光、提交、成功和失败事件。<!-- src: _global-tracking-conventions.md §1 v1.1 -->
2. **业务必填字段**：`key=namivideo_mannequin_replace`；`action` 取 `show / click / submit / success / fail`；`attr=mannequin_replace_page`。缺失任一业务必填字段时，该条埋点不上报。<!-- src: _global-tracking-conventions.md §2.1 v1.1 -->
3. **尽力采集字段**：`user_id` / `mid` / `m2` 取不到时传空字符串 `""`，不阻断上报。<!-- src: _global-tracking-conventions.md §2.2 v1.1 -->
4. **本 PRD 使用到的扩展字段**：`ext` 取 `mr_reference_video` / `mr_upload_mannequin` / `mr_mannequin` / `mr_guide` / `mr_params` / `mr_submit` / `mr_result` / `mr_history`；`type` 取 `{动作}_{对象}`；`mannequin_id`、`filter_group`、`filter_option`、`task_id`、`work_id`、`model_id`、`position`、`duration`、`error_code`、`error_msg` 按场景上报；`ext2` 承载复合枚举。<!-- src: _global-tracking-conventions.md §2.3 v1.1 -->
5. **去重与防抖规则**：页面曝光同会话去重；系统模特卡曝光以 `mannequin_id` 同会话去重；点击类不去重但 300ms 内重复点击只取第一次；任务提交、成功和失败每次真实行为都上报。<!-- src: _global-tracking-conventions.md §6.1/§6.2 v1.1 -->
6. **异常上报策略**：埋点网络失败静默不重试，不影响业务；业务必填字段缺失不上报并在开发环境输出 warning；尽力采集字段缺失传空字符串；未登录时 `user_id=""`。<!-- src: _global-tracking-conventions.md §6.3 v1.1 -->

### 8.1 埋点清单

| 埋点名称 | key | action | attr | ext | type | 触发时机 | 必填扩展字段 | 备注 |
|---|---|---|---|---|---|---|---|---|
| 页面曝光 | namivideo_mannequin_replace | show | mannequin_replace_page | - | - | 首屏内容渲染可见 | - | 同会话去重 |
| 参考视频上传点击 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_reference_video | click_upload_reference_video | 点击或拖拽参考视频上传区 | - | 防抖 |
| 参考视频替换点击 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_reference_video | click_replace_reference_video | 点击已上传参考视频封面的「替换」 | - | 防抖 |
| 参考视频上传结果 | namivideo_mannequin_replace | success / fail | mannequin_replace_page | mr_reference_video | upload_reference_video | 参考视频上传完成或失败 | 失败时 error_code、error_msg | 裁剪确认不单独上报 |
| 自上传模特点击 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_upload_mannequin | click_upload_mannequin | 点击或拖拽自上传模特入口 | - | 防抖 |
| 自上传模特替换点击 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_upload_mannequin | click_replace_mannequin | 点击已上传模特图的「替换」 | - | 防抖 |
| 自上传模特结果 | namivideo_mannequin_replace | success / fail | mannequin_replace_page | mr_upload_mannequin | upload_mannequin | 自上传模特图完成或失败 | 失败时 error_code、error_msg | 成功后默认选中自上传图 |
| 系统模特卡曝光 | namivideo_mannequin_replace | show | mannequin_replace_page | mr_mannequin | - | 模特卡进入可视区域 | mannequin_id、filter_group、filter_option、position | 同会话同模特去重 |
| 系统模特选择 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_mannequin | select_mannequin | 点击系统模特卡 | mannequin_id、filter_group、filter_option、position | 只切换当前选中态 |
| 查看更多模特 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_mannequin | click_view_more | 点击「查看更多」 | - | 打开模特库浮层 |
| 模特筛选变更 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_mannequin | change_filter | 选择筛选项 | filter_group、filter_option | 300ms 防抖 |
| 使用指南点击 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_guide | click_usage_guide | 点击使用指南 | - | - |
| 参数面板打开 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_params | click_params | 点击参数设置入口 | model_id | - |
| 参数变更 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_params | change_param | 选中新参数值 | ext2（`{dimension}:{value}`）、model_id | 300ms 防抖；不包含时长 |
| 立即生成点击 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_submit | click_submit | 点击「立即生成」 | model_id、ext2（`mannequin_source:{source};count:{count}`） | 置灰态不上报；触发收银台时透传 `position/feature/flat` |
| 任务提交 | namivideo_mannequin_replace | submit | mannequin_replace_page | mr_submit | submit_task | 通过所有前置判定并创建任务 | task_id、model_id、ext2（`mannequin_source:{source};effective_duration:{seconds};count:{count}`） | `source` 取 `upload` 或 `system` |
| 任务成功 | namivideo_mannequin_replace | success | mannequin_replace_page | mr_result | task_success | 任务终态成功 | task_id、work_id、duration | 按子任务上报 |
| 任务失败 | namivideo_mannequin_replace | fail | mannequin_replace_page | mr_result | task_fail | 任务终态失败、超时或审核未过 | task_id、error_code、error_msg | error_msg 用稳定英文 key |
| 重新生成 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_result | click_retry | 失败卡点击「重新生成」 | task_id、ext2（新 task_id） | 通过判定后上报 |
| 重新编辑 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_result | click_reedit | 失败卡点击「重新编辑」 | task_id | 不自动提交 |
| 结果下载 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_result | download_work | 点击下载 | task_id、work_id | 下载失败另走失败扩展 |
| 全屏播放打开 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_result | click_fullscreen | 点击成功任务视频 | task_id、work_id | - |
| 历史缩略图点击 | namivideo_mannequin_replace | click | mannequin_replace_page | mr_history | click_history_item | 点击历史缩略图 | task_id、position | - |

### 8.2 埋点详情

#### 页面曝光

**触发时机**：页面首屏内容渲染可见时上报，同一会话只上报一次。
**字段取值**：key=`namivideo_mannequin_replace`、action=`show`、attr=`mannequin_replace_page`、user_id、mid、m2。
**特殊说明**：云控失败走兜底配置时仍上报页面曝光，不额外挂载降级字段。

#### 参考视频上传点击

**触发时机**：用户在未上传参考视频时点击参考视频上传区，或拖拽文件进入上传区时上报；300ms 内重复触发只取第一次。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_reference_video`、type=`click_upload_reference_video`、user_id、mid、m2。
**特殊说明**：拖拽多个文件只上报一次点击意图，上传结果按最终接受的文件上报。

#### 参考视频替换点击

**触发时机**：用户已上传参考视频后，悬停视频封面并点击「替换」时上报；300ms 内重复触发只取第一次。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_reference_video`、type=`click_replace_reference_video`、user_id、mid、m2。
**特殊说明**：替换点击只表达重新选择意图，替换结果继续复用「参考视频上传结果」事件。

#### 参考视频上传结果

**触发时机**：参考视频上传完成或失败时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`success` 或 `fail`、attr=`mannequin_replace_page`、ext=`mr_reference_video`、type=`upload_reference_video`、error_code、error_msg、user_id、mid、m2。
**特殊说明**：成功时不传 error_code / error_msg；失败时 error_msg 使用 `format_invalid` / `size_exceeded` / `network_failed` / `decode_failed` / `person_not_found` / `ambiguous_subject`。

#### 自上传模特点击

**触发时机**：用户在未上传自有模特图时点击自上传入口，或拖拽文件进入入口时上报；300ms 内重复触发只取第一次。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_upload_mannequin`、type=`click_upload_mannequin`、user_id、mid、m2。
**特殊说明**：拖拽多个文件只上报一次点击意图，上传结果按最终接受的文件上报。

#### 自上传模特替换点击

**触发时机**：用户已上传自有模特图后，点击自上传图的「替换」入口时上报；300ms 内重复触发只取第一次。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_upload_mannequin`、type=`click_replace_mannequin`、user_id、mid、m2。
**特殊说明**：替换点击只表达重新选择意图，替换结果继续复用「自上传模特结果」事件。

#### 自上传模特结果

**触发时机**：自上传模特图上传完成或失败时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`success` 或 `fail`、attr=`mannequin_replace_page`、ext=`mr_upload_mannequin`、type=`upload_mannequin`、error_code、error_msg、user_id、mid、m2。
**特殊说明**：成功时默认选中自上传图，不传 error_code / error_msg；失败时 error_msg 使用 `format_invalid` / `size_exceeded` / `network_failed` / `decode_failed` / `person_not_found` / `multi_person` / `censored`，且不清除旧自上传图。

#### 系统模特卡曝光

**触发时机**：系统模特卡进入可视区域时上报；同一会话同一 `mannequin_id` 去重。
**字段取值**：key=`namivideo_mannequin_replace`、action=`show`、attr=`mannequin_replace_page`、ext=`mr_mannequin`、mannequin_id、filter_group、filter_option、position、user_id、mid、m2。
**特殊说明**：filter_group 与 filter_option 必须是稳定英文 key，不能使用展示名称。

#### 系统模特选择

**触发时机**：用户点击某个系统模特卡并使其成为当前模特参考时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_mannequin`、type=`select_mannequin`、mannequin_id、filter_group、filter_option、position、user_id、mid、m2。
**特殊说明**：默认选中排序第一的系统模特不上报本事件；点击当前已选系统模特不重复上报；切换系统模特只改变当前选中态，不清除已上传的自有模特图。

#### 查看更多模特

**触发时机**：用户点击「查看更多」打开模特库浮层时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_mannequin`、type=`click_view_more`、user_id、mid、m2。
**特殊说明**：浮层内卡片曝光与选择继续使用系统模特卡事件。

#### 模特筛选变更

**触发时机**：用户在模特库浮层内选择筛选项时上报；300ms 内连续切换只取最后一次。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_mannequin`、type=`change_filter`、filter_group、filter_option、user_id、mid、m2。
**特殊说明**：点击已选筛选项不重复上报。

#### 使用指南点击

**触发时机**：用户点击使用指南入口时立即上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_guide`、type=`click_usage_guide`、user_id、mid、m2。
**特殊说明**：指南缺失导致入口隐藏时不上报。

#### 参数面板打开

**触发时机**：用户点击参数设置入口并打开参数面板时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_params`、type=`click_params`、model_id、user_id、mid、m2。
**特殊说明**：重复点击已打开面板不重复上报。

#### 参数变更

**触发时机**：用户在参数面板内选中一个新参数值时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_params`、type=`change_param`、model_id、ext2=`{dimension}:{value}`、user_id、mid、m2。
**特殊说明**：dimension 取 `ratio` / `resolution` / `count`；value 使用稳定参数值；时长不作为用户可选参数上报。

#### 立即生成点击

**触发时机**：用户点击「立即生成」时立即上报；按钮不可执行时不上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_submit`、type=`click_submit`、model_id、ext2=`mannequin_source:{source};count:{count}`、user_id、mid、m2。
**特殊说明**：若本次点击触发会员或余额拦截，ext2 追加 `position:gen_submit;feature:mannequin_replace;flat:{flat}`。

#### 任务提交

**触发时机**：通过所有前置判定并成功创建任务时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`submit`、attr=`mannequin_replace_page`、ext=`mr_submit`、type=`submit_task`、task_id、model_id、ext2=`mannequin_source:{source};effective_duration:{seconds};count:{count}`、user_id、mid、m2。
**特殊说明**：生成数量大于 1 时，按每个子任务独立上报。

#### 任务成功

**触发时机**：服务端推送或前端轮询感知任务成功时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`success`、attr=`mannequin_replace_page`、ext=`mr_result`、type=`task_success`、task_id、work_id、duration、user_id、mid、m2。
**特殊说明**：duration 为提交到成功的耗时，单位秒。

#### 任务失败

**触发时机**：服务端推送或前端轮询感知任务失败、审核未过或处理超时时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`fail`、attr=`mannequin_replace_page`、ext=`mr_result`、type=`task_fail`、task_id、error_code、error_msg、duration、user_id、mid、m2。
**特殊说明**：error_msg 使用 `timeout` / `censored` / `model_unavailable` / `quota_exhausted` / `person_not_found` / `ambiguous_subject` / `unknown`。

#### 重新生成

**触发时机**：用户在失败卡点击「重新生成」并通过前置判定后上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_result`、type=`click_retry`、task_id（旧任务）、ext2（新 task_id）、user_id、mid、m2。
**特殊说明**：余额不足未通过判定时不上报重新生成，改由立即生成点击和收银台链路归因。

#### 重新编辑

**触发时机**：用户在失败卡点击「重新编辑」并回填草稿时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_result`、type=`click_reedit`、task_id、user_id、mid、m2。
**特殊说明**：若当前草稿非空且用户取消覆盖，不上报。

#### 结果下载

**触发时机**：用户点击成功任务的下载入口时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_result`、type=`download_work`、task_id、work_id、user_id、mid、m2。
**特殊说明**：下载失败不新增点击事件，失败原因进入错误日志和 Toast。

#### 全屏播放打开

**触发时机**：用户点击成功任务视频首帧或播放入口打开全屏播放器时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_result`、type=`click_fullscreen`、task_id、work_id、user_id、mid、m2。
**特殊说明**：播放器内播放、暂停、关闭本期不拆埋点。

#### 历史缩略图点击

**触发时机**：用户点击历史缩略图定位到任务卡时上报。
**字段取值**：key=`namivideo_mannequin_replace`、action=`click`、attr=`mannequin_replace_page`、ext=`mr_history`、type=`click_history_item`、task_id、position、user_id、mid、m2。
**特殊说明**：position 取历史缩略图当前展示位置。

### 8.3 本 PRD 新增枚举

| 字段 | 合规取值 | 违例取值 |
|---|---|---|
| `ext` | `mr_reference_video` / `mr_upload_mannequin` / `mr_mannequin` / `mr_guide` / `mr_params` / `mr_submit` / `mr_result` / `mr_history` | 中文、无 `mr_` 前缀 |
| `type` | `click_upload_reference_video` / `click_replace_reference_video` / `upload_reference_video` / `click_upload_mannequin` / `click_replace_mannequin` / `upload_mannequin` / `select_mannequin` / `click_view_more` / `change_filter` / `click_usage_guide` / `click_params` / `change_param` / `click_submit` / `submit_task` / `task_success` / `task_fail` / `click_retry` / `click_reedit` / `download_work` / `click_fullscreen` / `click_history_item` | 中文、驼峰、短横线 |
| `source` | `upload` / `system` | `上传` / `系统模特` |
| `filter_group` | `mannequin_profile` / `outfit_style` / `pose_style` | `模特` / `服装` / `姿势` |
| `filter_option` | `all` / `douyin_hot` / `commute_workplace` / `sweet_girl` / `warm_art` / `light_luxury` / `american_casual` | `全部` / `抖音爆款` / `通勤职场` 等展示文案 |
| `dimension` | `ratio` / `resolution` / `count` | `比例` / `时长` / `分辨率` / `数量` |
| `error_msg` | `format_invalid` / `size_exceeded` / `network_failed` / `decode_failed` / `person_not_found` / `multi_person` / `ambiguous_subject` / `censored` / `timeout` / `model_unavailable` / `quota_exhausted` / `unknown` | 中文错误描述 |
| 收银台 `feature` | `mannequin_replace` | `模特替换` / `account_topup` |

## 9. 冲突与待确认项

| 编号 | 事项 | 状态 |
|---|---|---|
| C1 | Figma 主结果区文案仍写「上传商品图和参考视频，一键复刻爆款视频」；本 PRD 按「上传爆款参考视频 + 选择模特」定口径，需设计侧改稿避免评审误读 | 待设计确认 |
| C2 | Figma 隐藏层出现「提示词」输入区；本 PRD 明确不向用户暴露 Prompt 输入，若后续要开放需另起版本评审 | 待产品确认 |
| C3 | 系统模特首批筛选组、筛选项和模特素材需由运营提供；`filter_group_id`、`filter_option_id`、`mannequin_id` 由后台自动生成，不要求运营手填 | 待运营配置 |
| C4 | 权益卡点 `mannequin_replace` 需注册到会员中台后台（权益规则导入模板），所有会员等级配置为「积分商品付费」 | 待运营/商业化执行 |
| C5 | `feature=mannequin_replace` 需回流到会员体系 feature 枚举；上线前可按新工具枚举先行透传 | 待回流 |
| C6 | 新增埋点 key `namivideo_mannequin_replace` 需注册到全局埋点一级模块清单 | 待回流 |
| C7 | `mr_*` ext、`mannequin_id` 扩展字段与新增 type 值需回流到全局埋点规范 | 待回流 |
| C8 | 全局上传限制中参考视频和模特图的格式、单文件大小是否已覆盖模特替换入口；本工具后台不再提供覆盖项 | 待前后端确认 |
| C9 | 内容审核失败是否提供申诉入口；本期只提供重新编辑 | 待评估 |
| C10 | 全局 `video_model_list` 中各视频输入模型的 `price_per_second` / `price_per_task` 数据是否完整；缺价会阻断模特替换配置发布 | 待商业化确认 |

## 10. 附录

### 10.1 材料读取范围

| 材料 | 用途 |
|---|---|
| Figma `10319:1889` | 确认当前工具名、参考视频上传、模特选择、查看更多、参数设置、预估消耗和初始结果区状态 |
| `prd/features/creation-tools/product-replace.md` | 复用爆款视频复刻类工具的上传、参数、生成链路、Prompt、权益、异常、验收和埋点结构 |
| `prd/features/creation-tools/creation-tools.md` | 确认创作工具聚合页使用 `mannequin_replace` 工具标识，分类归属商拍视频 |
| `prd/_prd-writing-guide.md` | 对齐用户任务流程、实现契约、异常、验收和埋点章节结构 |
| `prd/_global-exception-conventions.md` | 内联异常文案与反馈形式 |
| `prd/_global-tracking-conventions.md` | 内联埋点字段、上报通道、去重防抖和异常上报策略 |

### 10.2 开发跳转清单

| 依赖 | 说明 |
|---|---|
| 创作工具聚合页 | 启用 `mannequin_replace` 工具卡，分类归属商拍视频 |
| 会员中台 | 注册权益卡点 `mannequin_replace`，补 feature 枚举 |
| CMS 后台 | 新增 `namivideo_mannequin_replace` 配置项、模特筛选项和模特库编辑能力 |
| 视频生成公共链路 | 支持视频编辑模型、人物替换 Prompt、任务轮询和结果回写 |
| 内容审核 | 覆盖参考视频、自上传模特图、系统模特资产和生成结果 |
| 素材库 | 接收成功作品分类 `mannequin_replace` |
| 数据平台 | 注册 key `namivideo_mannequin_replace`、新增扩展字段与 ext/type 枚举 |

## 11. 变更历史

| 日期 | 版本 | 变更内容 | 作者 |
|---|---|---|---|
| 2026-06-11 | v0.1 | 初版：基于 Figma 模特替换画面和商品替换 PRD，定义参考视频上传 + 系统/自上传模特输入、模特库、Prompt、生成链路、权益计费、异常、验收和埋点 | 李默（Codex 协作整理） |
| 2026-06-11 | v0.2 | 调整参考视频上传交互：上传成功后隐藏上传入口并展示视频封面；仅允许从封面「替换」入口重新选择视频，替换失败保留旧视频；同步补充验收与埋点 | 李默（Codex 协作整理） |
| 2026-06-11 | v0.3 | 调整模特来源选择：自上传图上传成功后默认选中并在页面刷新前保留；切换系统模特只改变选中态，不清除自上传图；补充替换入口、验收和埋点 | 李默（Codex 协作整理） |
| 2026-06-11 | v0.4 | 补充系统模特默认选中规则：模特库存在可用模特时默认选中排序第一项；只有模特库为空且未上传自有模特图时才阻断生成；默认选中不触发点击埋点 | 李默（Codex 协作整理） |
| 2026-06-11 | v0.5 | 移除用户时长选择：成片时长跟随参考视频有效时长；未上传参考视频时按 5 秒临时预估，上传、裁剪或替换视频后按有效时长刷新预估消耗；同步调整 CMS、计费、验收和埋点 | 李默（Codex 协作整理） |
| 2026-06-11 | v0.6 | 统一模特实体英文命名为 `mannequin`：CMS、Prompt 占位符和埋点字段改用 `mannequin_id` / `{{MANNEQUIN_REF}}`，避免与生成模型 `model_id` 混淆 | 李默（Codex 协作整理） |
| 2026-06-11 | v0.7 | 工具标识、权益卡点、云控 key、埋点 key/attr 和 PRD 文件名统一迁移到 `mannequin_replace` 体系 | 李默（Codex 协作整理） |
