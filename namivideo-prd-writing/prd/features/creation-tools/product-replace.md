# 商品替换 PRD

| 字段 | 值 |
|---|---|
| 文档名称 | 商品替换 PRD |
| 作者 | 李默（Codex 协作整理） |
| 创建日期 | 2026-06-10 |
| 最后更新 | 2026-06-11 |
| 状态 | 草稿 |
| 关联设计稿 | Figma「产品过程稿」节点 `10298:1648` |
| 关联材料 | `C:\Users\LiMo\Desktop\爆款视频复刻文档`；`C:\Users\LiMo\OneDrive\Cursor\nami-video-cms\docs\product-replace-cms-design.md` |

<!-- snapshot: _global-exception-conventions.md v0.8, _global-tracking-conventions.md v1.1; 升级回流见 prd/_prd-writing-guide.md §6.1 -->

**TL;DR**：纳米P视频「商品替换」工具面向电商创作者，把爆款参考视频中的商品替换成用户上传的商品图，保留参考视频的动作、镜头、场景、节奏和音轨。用户从创作工具进入后上传同一商品的参考图，上传或选择 1 条爆款参考视频，点击「立即生成」后进入视频编辑生成链路。后台只配置本工具运行内容：空状态素材、模板分类、模板视频池、生成配置和使用指南；上传格式大小、并发上限、工具入口基础信息走全局能力。

## 1. 用户任务流程

1. 用户从创作工具聚合页或侧边工具导航进入「商品替换」，初始态显示商品图上传区、爆款视频选择区、使用指南入口、参数设置入口、预估消耗和「立即生成」。
2. 用户按后台配置的数量上限上传商品图；多张图被视为同一商品的多角度、包装、细节参考，不拆成多个商品任务。
3. 用户在「选择复刻的爆款视频」中选择系统模板视频，或点击「上传」提供自己的参考视频；参考视频同一时刻只允许 1 条生效。
4. 用户可打开模板浮层查看更多爆款视频，按模板类型筛选后选中一个模板；已选模板与自上传视频互斥，后一次选择覆盖前一次参考视频来源。
5. 用户可打开参数设置，调整模型支持的比例、时长、分辨率和生成数量；预估消耗随模型参数和生成数量刷新。
6. 用户点击「立即生成」，系统按**登录态 → 权益/积分 → 并发上限 → 输入完整性 → 提交**的顺序校验，任一失败即阻断并保留当前草稿。
7. 提交成功后，结果区从引导态切换为任务区；生成中展示任务卡，成功后可播放、全屏查看、下载，失败后可「重新生成」或「重新编辑」。
8. 用户离开页面后再返回，当前会话内保留未提交草稿；已提交任务从任务列表恢复，未完结任务继续轮询。

## 2. 范围与非范围

### 2.1 本期包含

- 商品图上传：上传数量上限由 `generation.params.max_product_count` 控制，删除、替换、顺序重排、上传失败重试。
- 爆款参考视频：支持上传 1 条本地视频，或选择云控模板视频；模板视频支持按类型筛选和查看更多。
- 视频裁剪标记：自上传视频超过当前生成配置的时长上限时触发裁剪选择，前端只记录区间，实际处理由生成链路承接。
- 参数设置：模型来自全局视频模型清单，比例、时长、分辨率、生成数量和商品图上限由生成配置承接。
- 一键生成：自动使用云控 Prompt 模板提交视频编辑任务，不向用户暴露 Prompt 输入。
- 结果区：引导态、任务卡、历史缩略图、全屏播放器、下载、删除、重新生成、重新编辑。
- 云控配置：空状态素材、模板分类、模板视频池、预设提示词模板、模型、参数、商品图上传上限、定价和使用指南。
- 权益计费：新注册权益卡点 `product_replace`，按「积分商品付费」接入会员中台。
- 数据埋点：覆盖曝光、上传、模板选择、参数、提交、任务终态、结果操作和收银台归因透传。

### 2.2 本期不做

- 换人、换人+换商品、换装：从原「爆款视频复刻」四合一能力中拆出，后续作为独立工具另写 PRD。
- 用户自定义 Prompt：上线形态不展示输入框，Prompt 由云控模板维护。
- 多商品同时替换：本期一次任务只替换参考视频中的一个主要商品；多张商品图只补充同一商品参考。
- 音轨编辑：音频策略固定为保留参考视频原音轨，不提供配乐、配音、降噪、静音控制。
- 模板视频运营后台的素材审核流程：本 PRD只定义前端消费与发布校验，模板素材入库审核归 CMS 后台规范。
- 工具入口基础信息后台配置：工具名、聚合页入口、路由启停不在商品替换后台单独维护。
- 上传格式、单文件大小和并发上限：由全局上传限制、全局任务限制或权益侧控制，不在本工具后台配置。
- 云控不可达兜底模板：不在本工具后台配置，前端按本地默认值和缓存降级。
- 任务列表后端化的跨设备同步：本期仅要求当前账号在本页面可恢复服务端可查的生成任务，local 草稿跨设备不保证。

## 3. 核心能力与规则

### 3.1 入口与初始态

| 触发 | 行为 | 约束 | 异常 |
|---|---|---|---|
| 从创作工具卡片进入 | 打开「商品替换」工具页，侧边导航定位到商拍视频分类下的商品替换 | `tool_id=product_replace`；聚合页跳转携带来源参数用于归因 | 目标路由不可用时卡片点击无响应，聚合页按自身异常处理 |
| 首次进入页面 | 展示商品图上传区、爆款视频模板首屏、引导态结果区、参数设置入口和「立即生成」 | 不要求登录即可浏览；点击生成时再触发登录拦截 | 云控拉取失败时使用缓存；缓存为空时使用前端本地默认值 |
| 点击使用指南 | 打开当前工具的使用说明 | 指南内容由 CMS 配置；指南不影响当前草稿 | 指南配置缺失时入口隐藏 |

### 3.2 商品图上传

**行为逻辑**

- 商品图上传区支持点击选择与拖拽上传；上传成功后展示缩略图，继续上传追加到末尾。
- 同一任务商品图数量上限由生成配置下发；达到上限后继续上传被阻断。
- 删除某张商品图后，剩余商品图按当前展示顺序重排；若删除到 0 张，提交按钮回到不可提交状态。
- 上传中的商品图在草稿内占位；用户离开当前工具再返回时，上传成功的素材保留，上传中的素材按失败态处理。

**约束规则**

- 商品图格式与单文件大小走全局上传限制，本工具后台不单独配置。
- 商品图数量上限从 `namivideo_product_replace.generation.params.max_product_count` 读取，默认值为 5，取值必须为大于等于 1 的整数。
- 多张商品图必须代表同一商品；服务端按商品主体一致性使用，不把多张图当作多个待替换商品。
- 商品图 URL 过期后进入重新编辑时自动移除，保留其余仍可用素材。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|
| 上传文件格式不符 | Toast | `请上传 JPG、JPEG、PNG、WEBP 格式的文件` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 上传文件大小超限 | Toast | `文件大小需小于 {N}M` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 商品图数量超限 | Toast | `最多支持 {N} 张商品图` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 上传过程网络中断 | Inline 占位 | `加载失败，请点击重试` | 「重试」 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |
| 图片解码失败 | Toast | `商品图解析失败，请重新上传` | 无 |
| 重新编辑时素材过期 | Toast | `部分商品素材已过期，已自动移除 {N} 张` | 无 |

### 3.3 爆款参考视频选择

**行为逻辑**

- 参考视频区首位为「上传」入口，其后展示云控模板视频；用户可直接选模板，也可上传自有参考视频。
- 选中模板后，系统以模板视频作为原视频；选中自上传视频后，系统以用户视频作为原视频。
- 自上传视频与模板视频互斥；后一次选择覆盖前一次参考视频来源，覆盖前不弹二次确认。
- 点击「查看更多」打开模板浮层，浮层内按模板类型筛选，选中后关闭浮层并回填到参考视频区。
- 模板视频卡片显示模板名称；模板名称只用于用户识别，提交时使用稳定模板 ID。

**约束规则**

- 参考视频为必填项；若用户未选择模板也未上传视频，点击生成时阻断。
- 自上传视频格式与单文件大小走全局上传限制；可用于生成的片段时长受 `generation.params.durations` 连续区间约束。
- 模板视频由 CMS 提供公开视频 URL、封面、模板 ID、模板分类、排序权重和上下线状态；模板 ID 由后台自动生成，不允许运营手填。
- 模板分类用于前端分组展示，不进入 Prompt；Prompt 只感知参考视频本身和商品图。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|
| 上传视频格式不符 | Toast | `请上传 MP4、MOV、WEBM 格式的文件` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 上传视频大小超限 | Toast | `文件大小需小于 {N}M` | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 上传视频时长超限 | Modal | `请选择要用于生成的片段` | 「确认」「取消」 |
| 模板列表为空 | Inline 空态 | `暂无内容` | 无 <!-- src: _global-exception-conventions.md §2.3 v0.8 --> |
| 模板封面加载失败 | 静默降级 | 展示灰色占位图，不出文案 | 无 <!-- src: _global-exception-conventions.md §2.3 v0.8 --> |
| 模板视频已下线 | Toast | `内容不存在或已下架` | 无 <!-- src: _global-exception-conventions.md §2.3 v0.8 --> |

### 3.4 参数设置与立即生成

**行为逻辑**

- 参数设置入口打开后，用户可选择当前模型支持且未被锁定的比例、时长、分辨率和生成数量。
- 参数选项、默认值和会员限制由全局 `video_model_list` 与本工具生成配置共同决定；本工具只过滤可用于视频编辑和商品替换的模型。
- 商品替换任务始终存在参考视频；当模型声明视频输入后锁定比例或时长时，前端对应参数不可编辑，并使用模型同步值。
- 时长在后台以最小时长、最大时长、默认时长维护，保存后展开为连续整数选项，前端按连续滑块或等价连续控件消费。
- 预估消耗显示本次提交的预计积分数；预估失败不阻断提交，最终以生成前鉴权和计费回执为准。
- 点击「立即生成」后，系统串行执行登录、权益/积分、并发、输入完整性和素材就绪判定。
- 生成数量为 N 时，系统按同一输入快照创建 N 个独立任务；任务独立计费、独立失败、独立进入历史。

**约束规则**

- 提交按钮可执行条件：商品图数量大于 0、参考视频已选择、没有上传中的素材、已选模型可用。
- 快速连续点击生成时，仅第一下生效；后续点击在防抖窗口内静默忽略。
- 同一用户进行中的商品替换任务数达到全局或权益侧上限时，本次提交被阻断。
- 生成成功或失败都不清空左侧草稿；用户可继续修改后再次生成。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|
| 未登录点击提交 | Modal | `请先登录后使用` | 「立即登录」「取消」 <!-- src: _global-exception-conventions.md §2.2 v0.8 --> |
| 登录态过期 | Modal | `登录已过期，请重新登录` | 「重新登录」「取消」 <!-- src: _global-exception-conventions.md §2.2 v0.8 --> |
| 命中会员限制 | Modal | `该功能为会员专享，开通后即可使用` | 「开通会员」「再看看」 <!-- src: _global-exception-conventions.md §2.2 v0.8 --> |
| 积分余额不足 | Modal | `积分余额不足，请充值后继续` | 「立即充值」「取消」 <!-- src: _global-exception-conventions.md §2.6 v0.8 --> |
| 未上传商品图 | Toast | `请先上传商品图` | 无 |
| 未选择参考视频 | Toast | `请先选择爆款视频` | 无 |
| 存在上传中素材 | Toast | `素材上传中，请稍候` | 无 |
| 任务并发上限 | Toast | `任务进行中，请稍候` | 无 <!-- src: _global-exception-conventions.md §2.5 v0.8 --> |
| 提交请求失败 | Toast | `网络异常，请稍后重试` | 无 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |
| 上游模型服务不可用 | Toast | `服务繁忙，请稍后重试` | 无 <!-- src: _global-exception-conventions.md §2.7 v0.8 --> |

### 3.5 结果区、历史记录与全屏播放器

**行为逻辑**

- 初始结果区展示工具引导文案和示例效果；首次任务提交成功后切换为任务区，当前会话内不自动回到引导态。
- 生成中任务展示进度状态；成功任务展示视频首帧、时长、播放、下载和删除；失败任务展示失败摘要与「重新生成」「重新编辑」。
- 「重新生成」使用旧任务的商品图、参考视频、参数和模型快照创建新任务；新任务原位替换旧失败卡片。
- 「重新编辑」把旧任务输入快照回填到草稿，不自动提交；当前草稿非空时先二次确认再覆盖。
- 历史缩略图点击后定位到对应任务；全屏播放器关闭后回到任务区并保留当前位置。

**约束规则**

- 下载视频带品牌水印，不提供去水印开关；下载行为不额外消耗积分。
- 删除任务只删除当前列表展示记录；已生成资产的素材库同步状态不因删除卡片而反向删除。
- 任务成功后同步进入素材库的视频分类，业务分类为 `product_replace`。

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
  待提交 --> 素材上传中: 上传商品图或参考视频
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
| 待提交 | 是 | 上传、选择模板、改参数、生成 | 输入完整并提交 |
| 素材上传中 | 是 | 等待、取消本次素材、继续编辑其他项 | 上传成功或失败 |
| 上传失败 | 是 | 重试、删除失败素材 | 重试成功或删除 |
| 生成中 | 是 | 查看进度、删除任务 | 成功、失败、取消 |
| 成功 | 是 | 播放、全屏、下载、删除 | 删除任务卡 |
| 失败 | 是 | 重新生成、重新编辑、删除 | 重新生成、回填草稿、删除 |
| 已取消 | 是 | 删除任务卡 | 删除任务卡 |
| 已删除 | 否 | 无 | 终态 |

## 5. 实现契约

### 5.1 CMS 配置契约

**顶层云控 key**：`namivideo_product_replace`。

| 配置块 | 字段 | 业务含义 | 发布校验 |
|---|---|---|---|
| 空状态素材 | `empty_state_material` | 引导态素材标题、素材类型、图片资源、视频资源 | 资源非空时必须为合法公开 URL；素材类型只允许图片或视频 |
| 模板分类 | `template_categories[]` | 爆款视频模板的分组展示、启停和排序 | 至少 1 个分类；`category_id` 由后台自动生成且不能重复；停用分类不展示 |
| 模板视频池 | `templates[]` | 用户可选的参考视频模板，含模板名、分类、封面、视频、排序和上下线 | 在线模板必须引用存在的分类，必须有合法封面 URL 和视频 URL |
| 生成配置 | `generation.model_id` / `generation.prompt_template` / `generation.params` / `generation.cost_policy` | 模型、预设提示词模板、参数选项、商品图上传上限、定价 | 模型来自全局 `video_model_list`；Prompt 必须包含语义占位符；参数默认值必须在启用项中；定价必须覆盖启用分辨率 |
| 使用指南 | `usage_guide_title` / `usage_guide_description` / `usage_guide_url` | 使用指南入口内容 | 标题和描述可为空；URL 为空时前端隐藏入口，非空时必须为合法公开 URL |

**旧材料迁移规则**：桌面材料中的 `baokuan_model_list`、`baokuan_module_config`、`baokuan_runtime_config` 只作为原四合一功能的实现参考；纳米P视频正式工具使用 `namivideo_product_replace` 管理，避免「爆款复刻」与单工具配置互相污染。

**后台边界**

| 不在本后台配置 | PRD 口径 |
|---|---|
| 上传文件格式、单文件大小 | 走全局上传限制；本工具只配置商品图数量上限 |
| 并发上限 | 走全局任务限制或权益侧控制 |
| 工具入口基础信息 | 由创作工具聚合页和导航配置管理 |
| 历史版本、降级配置模块 | 使用配置中心通用发布与冲突能力；前端本地兜底不由后台维护 |

**模板分类规则**

- 新增分类时只填写展示名称与状态，`category_id` 由后台自动生成，不允许手动编辑。
- 模板分类支持拖拽排序，发布后 `sort_weight` 按当前顺序重排。
- 删除分类前必须校验是否仍被模板引用；被引用时阻断删除并提示先迁移模板。
- 前端仅展示 `active` 分类；分类下无在线模板时，该分类在前端隐藏。

**模板视频池规则**

- 后台不提供搜索和筛选；前端按 `active` 分类组织模板池。
- 新增模板必填模板名称、分类、封面 URL、视频 URL 和上线状态，`template_id` 由后台自动生成。
- 在线模板的分类被停用时，前端不展示该模板；模板仍保留在后台以便运营迁移。

**模型与参数规则**

- 模型从全局 `video_model_list` 读取，不在商品替换后台新建模型。
- 后台切换模型时，若已有编辑内容，需提示本次切换会覆盖参数与定价；运营可选择覆盖并切换，或只切换模型 ID 并尽量保留已编辑参数。
- 比例、分辨率、生成数量为多选加默认值；默认值必须存在于启用项中。
- 时长只允许配置连续整数区间，后台维护最小时长、最大时长、默认时长，保存后展开为连续选项。
- 商品图数量上限写入 `generation.params.max_product_count`，默认值 5，必须为大于等于 1 的整数。

### 5.2 资源与上传契约

| 资源 | 上传时机 | 业务规则 | 失败保留 |
|---|---|---|---|
| 商品图 | 用户选择或拖拽后立即上传 | 数量上限由 `generation.params.max_product_count` 控制，同一商品参考；上传成功后可参与生成 | 单张失败不影响其他已成功图片 |
| 自上传参考视频 | 用户选择视频后立即上传；超长时先裁剪标记再上传或上传后附带区间 | 同一任务只保留 1 条参考视频 | 失败后保留商品图和模板选择入口 |
| 模板参考视频 | 用户选中模板时不上传 | 使用 CMS 公共视频资源；提交时记录模板 ID 与视频资源 | 模板失效时要求重新选择 |
| 结果视频 | 任务成功后由生成链路回写 | 进入结果区并同步素材库视频分类 | 回写失败时任务仍展示成功结果，素材库同步异步重试 |

### 5.3 生成链路业务契约

- 本工具复用视频编辑公共生成链路，不建设商品替换专用生成服务。
- 业务输入包含商品图 URL 集合、参考视频来源、裁剪区间、Prompt 模板展开结果、模型、比例、时长、分辨率、生成数量和权益上下文。
- 商品图顺序按用户当前草稿顺序传入；参考视频在模型语义中始终是原视频，商品图在模型语义中始终是待替换商品。
- 参考视频来源为模板时，提交快照记录模板 ID；来源为自上传时，提交快照记录视频素材与裁剪区间。
- 生成任务必须保留参考视频中的动作、运镜、构图、人物、场景、字幕、贴纸、BGM、环境声和对白，只替换视频中的主要商品或道具。
- 任务失败不清空输入；失败卡的「重新生成」与首次提交走同一判定链。
- 任务成功后，结果视频进入素材库的视频分类 `product_replace`，供后续下载和资产管理使用。

### 5.4 Prompt 契约

**语义占位符**

| 占位符 | 对应输入 | 约束 |
|---|---|---|
| `{{SOURCE_VIDEO}}` | 用户上传或模板选中的爆款参考视频 | 必须存在且只对应 1 条视频；提交时展开为 `@视频1` |
| `{{PRODUCT_IMAGES}}` | 用户上传的商品图集合 | 至少 1 张，上限由 `generation.params.max_product_count` 控制；提交时按上传顺序展开为 `@图片1、…、@图片N` |

**默认 Prompt 模板**

```text
你正在执行一项基于原视频的商品定向替换任务。

输入素材：
- 原视频：{{SOURCE_VIDEO}}
- 新商品参考图：{{PRODUCT_IMAGES}}

任务目标：
以原视频为绝对主参考，只将原视频中的主要商品或道具替换为新商品参考图中的商品。
原视频的时长、镜头顺序、构图、机位、运镜、景别、人物动作、人物身份、场景、背景、光照、色彩、字幕、贴纸、BGM、环境声、对白和原音轨必须保持不变。

执行规则：
1. 自动识别原视频中承担展示、带货或互动动作的主要商品。
2. 如果画面中出现多个商品，优先替换出镜时间最长、占画面比重最大、被人物手持或被口播介绍的商品。
3. 新商品的外观、颜色、包装、Logo、材质和关键细节以 {{PRODUCT_IMAGES}} 为准。
4. 替换后商品必须贴合原视频中的手部遮挡、接触关系、透视、光影和运动轨迹。
5. 禁止替换人物、服装、背景、字幕、贴纸和音频。
```

**Prompt 规则**

- 用户不输入 Prompt；前端不得展示 Prompt 编辑区。
- 后台只保留一个预设提示词模板字段 `generation.prompt_template`，不拆正向 Prompt、禁止项或负向规则。
- CMS Prompt 缺失时使用默认模板；缺少任一语义占位符时发布失败。
- `{{SOURCE_VIDEO}}` 与 `{{PRODUCT_IMAGES}}` 在模板中必须各出现一次，重复出现或缺失均阻断发布。
- 前端提交时先组装素材列表：商品图按上传顺序作为图片参考，原视频作为唯一视频参考；再将 `{{SOURCE_VIDEO}}` 展开为 `@视频1`，将 `{{PRODUCT_IMAGES}}` 展开为 `@图片1、…、@图片N`。
- 生效的 Prompt 模板和展开后的最终 Prompt 均写入任务快照；重新生成复用同一模板版本和同一素材映射。

### 5.5 权益与计费契约

本工具/模块在会员中台注册一个权益卡点 ID，用于 SDK 鉴权入参和中台侧数据统计。

| 权益项名称 | 权益卡点 ID | 权益卡点名称 | 使用规则类型 | 说明 |
|---|---|---|---|---|
| 创作工具-商品替换 | `product_replace` | 商品替换 | 积分商品付费 | 所有会员等级共用此卡点 ID；提交鉴权时传给 SDK；积分数从 `video_model_list.cost` 兼容读取并写入 `namivideo_product_replace.generation.cost_policy`，按参考视频时长档位、会员等级、分辨率和生成数量计算 |

| 场景 | position | feature | flat |
|---|---|---|---|
| 立即生成拦截 | `gen_submit` | `product_replace` | `""` |
| 顶栏胶囊 | `nav_capsule` | `product_replace` | `""` |
| 积分明细面板 CTA | `nav_panel_cta` | `product_replace` | `""` |
| 重生积分不足重试 | `gen_submit` | `product_replace` | `retry` |

feature 取值跟用户当前业务页走，不跟按钮语义走；position / feature / flat 三字段由收银台拉起链路透传，并在支付结果埋点中复用。<!-- src: membership-v2.md §5.5 v2.0.3 -->

**计费规则**

- 提交前按当前模型、参数、生成数量和会员态计算预估积分；预估结果只用于展示和余额预判。
- 商品替换无论使用模板视频还是自上传视频，都必然存在参考视频；定价只消费全局视频模型清单中支持视频输入、存在视频时长档位、存在会员等级、存在分辨率的定价行。
- 定价支持按秒与按次两种来源：存在 `price_per_second` 时按参考视频时长计费；存在 `price_per_task` 时按任务计费；同一定价行只能使用其中一种。
- 后台按参考视频时长档位、会员等级、启用分辨率生成定价矩阵；每个组合都必须有非负定价。
- 生成链路采用预冻结-核销模式；任务失败、审核未过、用户删除生成中任务时，未产生的成本按中台规则退回。
- 生成数量为 N 时，按 N 个任务分别冻结、核销和退还；一个任务失败不影响其他任务。
- 余额不足时按会员体系的会员二态规则分流：会员进入充值，非会员进入开通会员。

### 5.6 数据契约

| 数据 | 来源 | 消费方 | 规则 |
|---|---|---|---|
| 模板视频列表 | `namivideo_product_replace.templates[]` | 参考视频选择区、查看更多浮层 | 仅展示 `online` 模板；按排序权重展示 |
| 模板分类列表 | `namivideo_product_replace.template_categories[]` | 参考视频选择区、查看更多浮层 | 仅展示 `active` 分类；分类下无在线模板时隐藏 |
| 空状态素材 | `namivideo_product_replace.empty_state_material` | 右侧引导态 | 支持图片或视频素材；资源为空时使用前端默认引导态 |
| 商品图素材 | 资源上传服务 | 生成链路、任务快照、重新编辑 | 素材过期后从快照移除并提示 |
| 任务列表 | 视频生成公共任务能力 | 结果区、历史缩略图 | 按创建时间倒序；重新生成任务原位替换失败任务 |
| 成功作品 | 生成链路回写 | 结果区、素材库 | 同步素材库分类 `product_replace` |
| 支付归因 | 会员中台 | 收银台、埋点 | feature 固定为 `product_replace` |

## 6. 异常与边界 checklist

| 类别 | 触发场景 | 形式 | 文案 | 操作 |
|---|---|---|---|---|
| 网络 | 上传中断 / 提交失败 / 下载失败 | Inline 或 Toast | `加载失败，请点击重试` / `网络异常，请稍后重试` | 「重试」或无 <!-- src: _global-exception-conventions.md §2.1 v0.8 --> |
| 权限 | 未登录 / 登录态过期 / 会员限制 | Modal | `请先登录后使用` / `登录已过期，请重新登录` / `该功能为会员专享，开通后即可使用` | 登录或开通 <!-- src: _global-exception-conventions.md §2.2 v0.8 --> |
| 数据 | 模板为空 / 封面失败 / 内容下架 / 结果视频失败 | 空态 / 静默降级 / Toast / Inline | `暂无内容` / `内容不存在或已下架` / `加载失败，请点击重试` | 重试或返回 <!-- src: _global-exception-conventions.md §2.3 v0.8 --> |
| 输入 | 格式不符 / 大小超限 / 商品图缺失 / 参考视频缺失 / 数量超限 | Toast | `请上传 {允许格式} 格式的文件` / `文件大小需小于 {N}M` / 本 PRD 本地文案 | 无 <!-- src: _global-exception-conventions.md §2.4 v0.8 --> |
| 并发 | 重复点击 / 进行中任务达到上限 | 静默忽略 / Toast | `任务进行中，请稍候` | 无 <!-- src: _global-exception-conventions.md §2.5 v0.8 --> |
| 计费 | 积分余额不足 / 支付失败 / 订单异常 | Modal 或 Toast | `积分余额不足，请充值后继续` / `支付失败，请稍后重试` / `订单状态异常，请联系客服` | 充值或联系客服 <!-- src: _global-exception-conventions.md §2.6 v0.8 --> |
| 第三方与服务端 | 模型不可用 / 限流 / 审核未过 / 云控失败 | Toast / Inline / 静默降级 | `服务繁忙，请稍后重试` / `当前使用人数较多，请稍后重试` / `内容未通过审核，请调整后重试` | 重新编辑或无 <!-- src: _global-exception-conventions.md §2.7 v0.8 --> |
| 时序 | 回调晚到 / 轮询超时 / 快速切换模板 | 静默纠偏 / Inline | `任务处理超时，请刷新后查看结果` | 「刷新」 <!-- src: _global-exception-conventions.md §2.8 v0.8 --> |
| 兼容 | 浏览器不支持视频预览或解码能力 | Inline | `当前浏览器暂不支持此功能，建议使用最新版 Chrome / Edge` | 无 <!-- src: _global-exception-conventions.md §2.9 v0.8 --> |

## 7. 验收标准 AC

### 7.1 配置加载与模板池

- [ ] 云控返回正常时，空状态素材、使用指南、模板分类、模板视频、默认模型、参数、商品图上传上限、定价和 Prompt 均按云控生效。
- [ ] 商品替换后台不出现工具入口基础信息、上传文件格式、单文件大小、并发上限、历史版本和降级配置模块；这些能力按全局口径消费。
- [ ] CMS 下线某模板后刷新页面，该模板不再展示；已选中的下线模板点击生成时提示 `内容不存在或已下架`。
- [ ] 停用模板分类后，前端不展示该分类及其在线模板；后台仍保留模板记录供运营迁移。

### 7.2 上传与输入校验

- [ ] 将 `generation.params.max_product_count` 配为 3 后，上传第 4 张商品图被阻断并提示数量上限；改回 5 后可上传 5 张。
- [ ] 上传非图片文件到商品图区时，系统提示格式要求且不生成缩略图。
- [ ] 上传超长参考视频时触发裁剪选择；确认后任务快照记录裁剪区间，取消后不替换现有参考视频。
- [ ] 未上传商品图或未选择参考视频点击生成时，系统分别提示缺失项，不发起生成任务。

### 7.3 参数、权益与提交

- [ ] 参数设置只展示当前模型支持的比例、连续时长、分辨率和生成数量；模型声明锁定比例或时长时，对应参数不可编辑。
- [ ] 定价矩阵同时支持按秒定价和按次定价；启用分辨率、会员等级、参考视频时长档位任一组合缺价时，CMS 发布被阻断。
- [ ] 未登录点击生成弹登录；登录成功后恢复原提交动作。
- [ ] 余额不足时会员进入充值链路，非会员进入开通会员链路；收银台传参 feature 固定为 `product_replace`。
- [ ] 达到进行中任务上限时，点击生成提示 `任务进行中，请稍候`，草稿不清空。

### 7.4 生成结果与恢复

- [ ] 提交成功后结果区出现生成中任务卡；成功后可播放、全屏、下载、删除。
- [ ] 失败任务点击「重新生成」后创建新任务并原位替换旧失败卡；新任务保留旧任务快照。
- [ ] 失败任务点击「重新编辑」后回填商品图、参考视频、参数和模型；当前草稿非空时先确认覆盖。
- [ ] 成功视频下载带品牌水印；下载失败提示网络异常，不额外扣积分。

### 7.5 Prompt 与内容保留

- [ ] 生成请求使用 `generation.prompt_template`；模板缺少 `{{SOURCE_VIDEO}}` 或 `{{PRODUCT_IMAGES}}`、任一占位符重复出现时 CMS 发布校验失败。
- [ ] 用户上传 3 张商品图并选择 1 条参考视频提交时，最终 Prompt 中 `{{SOURCE_VIDEO}}` 被替换为 `@视频1`，`{{PRODUCT_IMAGES}}` 被替换为 `@图片1、@图片2、@图片3`，不得残留语义占位符。
- [ ] 成品视频只替换主要商品；人物、动作、场景、镜头、字幕、贴纸和音轨不因本工具主动修改。
- [ ] 多张商品图作为同一商品参考输入；不会生成多个待替换商品，也不会拆成多条商品任务。

### 7.6 埋点

- [ ] 页面曝光、商品图上传、参考视频上传/模板选择、参数变更、立即生成、任务提交、任务成功、任务失败、结果操作均按 §8 上报。
- [ ] 枚举字段全部使用英文稳定 key；模板名称、模板类型展示文案不直接写入枚举字段。
- [ ] 触发收银台的点击事件在扩展字段中复现 `position/feature/flat`，与本次收银台拉起参数一致。

## 8. 数据埋点

本章节字段含义、上报方式、去重 / 防抖规则按内联副本与 HTML 注释来源锚点呈现；规范本体对齐 `_global-tracking-conventions.md` v1.1。

### 8.0 本 PRD 内联的字段与规则

1. **上报通道**：本 PRD 使用 `webqdas_c_htm` 上报点击类事件，使用 `webqdas_p_htm` 上报曝光、提交、成功和失败事件。<!-- src: _global-tracking-conventions.md §1 v1.1 -->
2. **业务必填字段**：`key=namivideo_product_replace`；`action` 取 `show / click / submit / success / fail`；`attr=product_replace_page`。缺失任一业务必填字段时，该条埋点不上报。<!-- src: _global-tracking-conventions.md §2.1 v1.1 -->
3. **尽力采集字段**：`user_id` / `mid` / `m2` 取不到时传空字符串 `""`，不阻断上报。<!-- src: _global-tracking-conventions.md §2.2 v1.1 -->
4. **本 PRD 使用到的扩展字段**：`ext` 取 `pr_upload_product` / `pr_reference_video` / `pr_template` / `pr_guide` / `pr_params` / `pr_submit` / `pr_result` / `pr_history`；`type` 取 `{动作}_{对象}`；`template_id`、`template_category`、`task_id`、`work_id`、`model_id`、`position`、`duration`、`error_code`、`error_msg` 按场景上报；`ext2` 承载复合枚举。<!-- src: _global-tracking-conventions.md §2.3 v1.1 -->
5. **去重与防抖规则**：页面曝光同会话去重；模板卡曝光以 `template_id` 同会话去重；点击类不去重但 300ms 内重复点击只取第一次；任务提交、成功和失败每次真实行为都上报。<!-- src: _global-tracking-conventions.md §6.1/§6.2 v1.1 -->
6. **异常上报策略**：埋点网络失败静默不重试，不影响业务；业务必填字段缺失不上报并在开发环境输出 warning；尽力采集字段缺失传空字符串；未登录时 `user_id=""`。<!-- src: _global-tracking-conventions.md §6.3 v1.1 -->

### 8.1 埋点清单

| 埋点名称 | key | action | attr | ext | type | 触发时机 | 必填扩展字段 | 备注 |
|---|---|---|---|---|---|---|---|---|
| 页面曝光 | namivideo_product_replace | show | product_replace_page | - | - | 首屏内容渲染可见 | - | 同会话去重 |
| 商品图上传点击 | namivideo_product_replace | click | product_replace_page | pr_upload_product | click_upload_product | 点击或拖拽商品图上传区 | - | 防抖 |
| 商品图上传结果 | namivideo_product_replace | success / fail | product_replace_page | pr_upload_product | upload_product | 单张商品图上传完成或失败 | position；失败时 error_code、error_msg | 多图逐张上报 |
| 商品图删除 | namivideo_product_replace | click | product_replace_page | pr_upload_product | click_delete_product | 点击已上传商品图删除 | position | 删除后位置重排 |
| 参考视频上传结果 | namivideo_product_replace | success / fail | product_replace_page | pr_reference_video | upload_reference_video | 自上传参考视频完成或失败 | 失败时 error_code、error_msg | 模板选择不触发 |
| 模板卡曝光 | namivideo_product_replace | show | product_replace_page | pr_template | - | 模板卡进入可视区域 | template_id、template_category、position | 同会话同模板去重 |
| 模板选择 | namivideo_product_replace | click | product_replace_page | pr_template | select_template | 点击模板卡 | template_id、template_category、position | 覆盖自上传视频 |
| 查看更多模板 | namivideo_product_replace | click | product_replace_page | pr_template | click_view_more | 点击「查看更多」 | - | 打开模板浮层 |
| 使用指南点击 | namivideo_product_replace | click | product_replace_page | pr_guide | click_usage_guide | 点击使用指南 | - | - |
| 参数面板打开 | namivideo_product_replace | click | product_replace_page | pr_params | click_params | 点击参数设置入口 | - | - |
| 参数变更 | namivideo_product_replace | click | product_replace_page | pr_params | change_param | 选中新参数值 | ext2（`{dimension}:{value}`）、model_id | 300ms 防抖 |
| 立即生成点击 | namivideo_product_replace | click | product_replace_page | pr_submit | click_submit | 点击「立即生成」 | model_id、ext2（`source:{source};count:{count}`） | 置灰态不上报；触发收银台时透传 `position/feature/flat` |
| 任务提交 | namivideo_product_replace | submit | product_replace_page | pr_submit | submit_task | 通过所有前置判定并创建任务 | task_id、model_id、ext2（`source:{source};product_count:{N};count:{count}`） | `source` 取 `upload` 或 `template` |
| 任务成功 | namivideo_product_replace | success | product_replace_page | pr_result | task_success | 任务终态成功 | task_id、work_id、duration | 按子任务上报 |
| 任务失败 | namivideo_product_replace | fail | product_replace_page | pr_result | task_fail | 任务终态失败、超时或审核未过 | task_id、error_code、error_msg | error_msg 用稳定英文 key |
| 重新生成 | namivideo_product_replace | click | product_replace_page | pr_result | click_retry | 失败卡点击「重新生成」 | task_id、ext2（新 task_id） | 通过判定后上报 |
| 重新编辑 | namivideo_product_replace | click | product_replace_page | pr_result | click_reedit | 失败卡点击「重新编辑」 | task_id | 不自动提交 |
| 结果下载 | namivideo_product_replace | click | product_replace_page | pr_result | download_work | 点击下载 | task_id、work_id | 下载失败另走失败扩展 |
| 全屏播放打开 | namivideo_product_replace | click | product_replace_page | pr_result | click_fullscreen | 点击成功任务视频 | task_id、work_id | - |
| 历史缩略图点击 | namivideo_product_replace | click | product_replace_page | pr_history | click_history_item | 点击历史缩略图 | task_id、position | - |

### 8.2 埋点详情

#### 页面曝光

**触发时机**：页面首屏内容渲染可见时上报，同一会话只上报一次。
**字段取值**：key=`namivideo_product_replace`、action=`show`、attr=`product_replace_page`、user_id、mid、m2。
**特殊说明**：云控失败走兜底配置时仍上报页面曝光，不额外挂载降级字段。

#### 商品图上传点击

**触发时机**：用户点击商品图上传区或拖拽文件进入上传区时上报；300ms 内重复触发只取第一次。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_upload_product`、type=`click_upload_product`、user_id、mid、m2。
**特殊说明**：拖拽多个文件只上报一次点击意图，上传结果按单张文件分别上报。

#### 商品图上传结果

**触发时机**：单张商品图上传完成或失败时上报。
**字段取值**：key=`namivideo_product_replace`、action=`success` 或 `fail`、attr=`product_replace_page`、ext=`pr_upload_product`、type=`upload_product`、position、error_code、error_msg、user_id、mid、m2。
**特殊说明**：成功时不传 error_code / error_msg；失败时 error_msg 使用 `format_invalid` / `size_exceeded` / `network_failed` / `decode_failed`。

#### 商品图删除

**触发时机**：用户点击已上传商品图的删除入口时立即上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_upload_product`、type=`click_delete_product`、position、user_id、mid、m2。
**特殊说明**：position 取删除前的位置。

#### 参考视频上传结果

**触发时机**：用户上传自有参考视频完成或失败时上报。
**字段取值**：key=`namivideo_product_replace`、action=`success` 或 `fail`、attr=`product_replace_page`、ext=`pr_reference_video`、type=`upload_reference_video`、error_code、error_msg、user_id、mid、m2。
**特殊说明**：裁剪确认不是独立事件，裁剪结果在任务提交 ext2 中体现。

#### 模板卡曝光

**触发时机**：模板卡进入可视区域时上报；同一会话同一 template_id 去重。
**字段取值**：key=`namivideo_product_replace`、action=`show`、attr=`product_replace_page`、ext=`pr_template`、template_id、template_category、position、user_id、mid、m2。
**特殊说明**：template_category 必须是稳定英文 key，不能使用展示名称。

#### 模板选择

**触发时机**：用户点击某个模板卡并使其成为当前参考视频时上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_template`、type=`select_template`、template_id、template_category、position、user_id、mid、m2。
**特殊说明**：点击当前已选模板不重复上报，除非先切到其他参考视频来源再选回。

#### 查看更多模板

**触发时机**：用户点击「查看更多」打开模板浮层时上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_template`、type=`click_view_more`、user_id、mid、m2。
**特殊说明**：浮层内筛选变更后续若需要分析，可在下个版本补 `filter_template` 事件。

#### 使用指南点击

**触发时机**：用户点击使用指南入口时立即上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_guide`、type=`click_usage_guide`、user_id、mid、m2。
**特殊说明**：指南缺失导致入口隐藏时不上报。

#### 参数面板打开

**触发时机**：用户点击参数设置入口并打开参数面板时上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_params`、type=`click_params`、model_id、user_id、mid、m2。
**特殊说明**：重复点击已打开面板不重复上报。

#### 参数变更

**触发时机**：用户在参数面板内选中一个新参数值时上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_params`、type=`change_param`、model_id、ext2=`{dimension}:{value}`、user_id、mid、m2。
**特殊说明**：dimension 取 `ratio` / `duration` / `resolution` / `count`；value 使用稳定参数值。

#### 立即生成点击

**触发时机**：用户点击「立即生成」时立即上报；按钮不可执行时不上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_submit`、type=`click_submit`、model_id、ext2=`source:{source};count:{count}`、user_id、mid、m2。
**特殊说明**：若本次点击触发会员或余额拦截，ext2 追加 `position:gen_submit;feature:product_replace;flat:{flat}`。

#### 任务提交

**触发时机**：通过所有前置判定并成功创建任务时上报。
**字段取值**：key=`namivideo_product_replace`、action=`submit`、attr=`product_replace_page`、ext=`pr_submit`、type=`submit_task`、task_id、model_id、ext2=`source:{source};product_count:{N};count:{count}`、user_id、mid、m2。
**特殊说明**：生成数量大于 1 时，按每个子任务独立上报。

#### 任务成功

**触发时机**：服务端推送或前端轮询感知任务成功时上报。
**字段取值**：key=`namivideo_product_replace`、action=`success`、attr=`product_replace_page`、ext=`pr_result`、type=`task_success`、task_id、work_id、duration、user_id、mid、m2。
**特殊说明**：duration 为提交到成功的耗时，单位秒。

#### 任务失败

**触发时机**：服务端推送或前端轮询感知任务失败、审核未过或处理超时时上报。
**字段取值**：key=`namivideo_product_replace`、action=`fail`、attr=`product_replace_page`、ext=`pr_result`、type=`task_fail`、task_id、error_code、error_msg、duration、user_id、mid、m2。
**特殊说明**：error_msg 使用 `timeout` / `censored` / `model_unavailable` / `quota_exhausted` / `unknown`。

#### 重新生成

**触发时机**：用户在失败卡点击「重新生成」并通过前置判定后上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_result`、type=`click_retry`、task_id（旧任务）、ext2（新 task_id）、user_id、mid、m2。
**特殊说明**：余额不足未通过判定时不上报重新生成，改由立即生成点击和收银台链路归因。

#### 重新编辑

**触发时机**：用户在失败卡点击「重新编辑」并回填草稿时上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_result`、type=`click_reedit`、task_id、user_id、mid、m2。
**特殊说明**：若当前草稿非空且用户取消覆盖，不上报。

#### 结果下载

**触发时机**：用户点击成功任务的下载入口时上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_result`、type=`download_work`、task_id、work_id、user_id、mid、m2。
**特殊说明**：下载失败不新增点击事件，失败原因进入错误日志和 Toast。

#### 全屏播放打开

**触发时机**：用户点击成功任务视频首帧或播放入口打开全屏播放器时上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_result`、type=`click_fullscreen`、task_id、work_id、user_id、mid、m2。
**特殊说明**：播放器内播放、暂停、关闭本期不拆埋点。

#### 历史缩略图点击

**触发时机**：用户点击历史缩略图定位到任务卡时上报。
**字段取值**：key=`namivideo_product_replace`、action=`click`、attr=`product_replace_page`、ext=`pr_history`、type=`click_history_item`、task_id、position、user_id、mid、m2。
**特殊说明**：position 取历史缩略图当前展示位置。

### 8.3 本 PRD 新增枚举

| 字段 | 合规取值 | 违例取值 |
|---|---|---|
| `ext` | `pr_upload_product` / `pr_reference_video` / `pr_template` / `pr_guide` / `pr_params` / `pr_submit` / `pr_result` / `pr_history` | 中文、无 `pr_` 前缀 |
| `type` | `click_upload_product` / `upload_product` / `click_delete_product` / `upload_reference_video` / `select_template` / `click_view_more` / `click_usage_guide` / `click_params` / `change_param` / `click_submit` / `submit_task` / `task_success` / `task_fail` / `click_retry` / `click_reedit` / `download_work` / `click_fullscreen` / `click_history_item` | 中文、驼峰、短横线 |
| `source` | `upload` / `template` | `上传` / `模板` |
| `template_category` | `douyin_hot` / `commute_workplace` / `sweet_cool_girl` / `soft_art` / `light_luxury` / `american_casual` | `抖音爆款` / `通勤职场` 等展示文案 |
| `dimension` | `ratio` / `duration` / `resolution` / `count` | `比例` / `时长` / `分辨率` / `数量` |
| `error_msg` | `format_invalid` / `size_exceeded` / `network_failed` / `decode_failed` / `timeout` / `censored` / `model_unavailable` / `quota_exhausted` / `unknown` | 中文错误描述 |
| 收银台 `feature` | `product_replace` | `商品替换` / `account_topup` |

## 9. 冲突与待确认项

| 编号 | 事项 | 状态 |
|---|---|---|
| C1 | Figma 节点外层命名仍为「商品一键成片-默认」，画面可见工具名为「商品替换」；需设计侧把节点名改为「商品替换-默认」，避免评审误读 | 待设计确认 |
| C2 | 模板视频首批分类名称和模板素材需由运营提供；`category_id`、`template_id` 由后台自动生成，不再要求运营手填 | 待运营配置 |
| C3 | 权益卡点 `product_replace` 需注册到会员中台后台（权益规则导入模板），所有会员等级配置为「积分商品付费」 | 待运营/商业化执行 |
| C4 | `feature=product_replace` 需回流到会员体系 feature 枚举；上线前可按新工具枚举先行透传 | 待回流 |
| C5 | 新增埋点 key `namivideo_product_replace` 需注册到全局埋点一级模块清单 | 待回流 |
| C6 | `pr_*` ext 与新增 type 值需回流到全局埋点示例池 | 待回流 |
| C7 | 全局上传限制中商品图和参考视频的格式、单文件大小是否已覆盖商品替换入口；本工具后台不再提供覆盖项 | 待前后端确认 |
| C8 | 商品替换结果的内容审核失败是否提供申诉入口；本期只提供重新编辑 | 待评估 |
| C9 | 全局 `video_model_list` 中各视频输入模型的 `price_per_second` / `price_per_task` 数据是否完整；缺价会阻断商品替换配置发布 | 待商业化确认 |

## 10. 附录

### 10.1 材料读取范围

| 材料 | 用途 |
|---|---|
| `00-目录说明.md` | 确认原能力为四合一「爆款视频复刻」，本 PRD 拆出商品替换 |
| `01-产品需求/PRD文档.md` | 提取换道具输入、裁剪、模型、任务和结果区规则 |
| `02-Prompt/prompt-skill.md` | 提取占位符、只替换目标、保留原视频要素的 Prompt 原则 |
| `03-实现方案/功能实现说明.md` | 提取固定槽位、上传、裁剪、提交、轮询和结果恢复逻辑 |
| `03-实现方案/开发过程文档.md` | 排除旧独立后端方案和已隐藏 Prompt / 配置入口 |
| `04-CMS与服务端/服务端需求文档.md` | 提取 CMS 配置、发布校验、运行参数和服务端职责边界 |
| Figma `10298:1648` | 确认当前工具名、商品图上传、爆款视频选择、查看更多、参数设置、预估消耗和初始结果区文案 |
| `nami-video-cms/docs/product-replace-cms-design.md` | 对齐后台真实配置边界：四模块结构、商品图上限字段、单 Prompt、连续时长、视频输入定价 |

### 10.2 开发跳转清单

| 依赖 | 说明 |
|---|---|
| 创作工具聚合页 | 增加或启用 `product_replace` 工具卡，分类归属商拍视频 |
| 会员中台 | 注册权益卡点 `product_replace`，补 feature 枚举 |
| CMS 后台 | 新增 `namivideo_product_replace` 配置项和模板视频池编辑能力 |
| 视频生成公共链路 | 支持视频编辑模型、商品替换 Prompt、任务轮询和结果回写 |
| 素材库 | 接收成功作品分类 `product_replace` |
| 数据平台 | 注册 key `namivideo_product_replace`、新增 ext/type 枚举 |

## 11. 变更历史

| 日期 | 版本 | 变更内容 | 作者 |
|---|---|---|---|
| 2026-06-10 | v0.1 | 初版：基于 Figma 商品替换画面与「爆款视频复刻」实现材料拆分单工具 PRD，定义商品图 + 爆款参考视频输入、模板选择、Prompt、生成链路、权益计费、异常、验收和埋点 | 李默（Codex 协作整理） |
| 2026-06-11 | v0.2 | 对齐商品替换后台设计：移除本工具后台对基础信息、上传格式大小、并发上限、降级模板的配置要求；商品图上限改为 `generation.params.max_product_count`；Prompt 收敛为 `generation.prompt_template`；定价补充按秒/按次两类来源 | 李默（Codex 协作整理） |
| 2026-06-11 | v0.3 | Prompt 模板占位符语义化：原视频改为 `{{SOURCE_VIDEO}}`，商品参考图集改为 `{{PRODUCT_IMAGES}}`；前端提交时展开为 `@视频1` 与 `@图片1、…、@图片N`，并补充发布校验与验收标准 | 李默（Codex 协作整理） |
