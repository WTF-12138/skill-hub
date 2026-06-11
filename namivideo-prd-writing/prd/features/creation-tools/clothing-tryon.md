# 服装上身 PRD

**TL;DR**：纳米P视频「服装上身」工具是创作工具聚合页下的子工具，面向电商创作者提供 AI 模特换装能力——上传 1-N 张服装图、选择 AI 模特（含随机女/男模特 + 精选模特库三维筛选）、调整比例/分辨率/数量参数，一键生成商拍上身效果图。模特数据、筛选维度、参数选项、上传限制全部云控下发（云控 key `namivideo_clothing_tryon`），三级降级保障可用性。

---

## 1. 核心场景

电商创作者从创作工具聚合页点击「服装上身」卡片进入本页，左栏停在初始态——上传区为虚线空框（占位文案「上传 单件或多件衣服」），模特选择区默认选中「随机女模特」，右栏展示流程引导图（上传服装图 → 选择模特 → 生成商拍图）+ 工具效果示例。

熟练创作者上传 1-N 张服装图后，从外层模特网格选一位或点「查看更多」在浮层按性别/年龄/身材三维筛选后选定精选模特；点击参数设置图标调整比例（自适应即跟随模特图比例 / 16:9 / 9:16 等）、分辨率（2K / 4K）、生成数量（1-4 张）；确认积分预估后点「立即生成」，通过登录/会员/积分/并发判定链后提交任务，右栏切换到结果区，顶部出现生成中卡片。

任务成功后创作者在结果区查看并列的上身效果图，点击进入全屏预览（左「原图」右「生成图」+ 分页切换），可下载带品牌水印的成品图；任务失败时可选「重新生成」（原参数直接重试）或「重新编辑」（回填左栏修改后再提交）。

---

## 2. 范围

### 本期包含

- 左栏操作面板：服装上传（多张）、模特选择（外层网格 + 浮层三维筛选）、生成参数面板（比例/分辨率/数量）、立即生成与积分预估
- 右栏结果区：引导态 Hero、任务卡片列表（生成中/成功/失败三态）、历史记录侧边栏、全屏结果预览
- 任务状态机（待提交 → 生成中 → 成功/失败 → 已删除）
- 云控数据模型、三级降级策略、字段级降级
- 提交判定链（登录 → 会员 → 积分 → 并发）
- 积分预扣与退还
- 使用指南入口

---

## 3. 核心功能详情

### [一级] 左栏操作面板

- **场景描述**：用户在此完成服装上传、模特选择、参数调整、提交生成的完整创作流程。
- **准入条件**：从创作工具聚合页点击「服装上身」卡片进入，或通过直接 URL 访问。
- **核心业务逻辑**：左栏承载三大输入（服装图 + 模特 + 参数）和一个提交动作；服装图为必填，模特有默认选中（随机女模特），参数有云控默认值。

#### [二级] 服装上传区

**行为逻辑**

- 空态显示虚线方框，框内文案「上传 单件或多件衣服」；点击与拖拽两种入口同时可用。
- 上传后，每张服装图呈现为缩略图卡片（「图片 1」「图片 2」…），末尾一个 + 占位继续追加。
- 每张缩略图支持删除（点击卡片上的关闭按钮移除该张），删除后序号自动重排。
- 多张服装图作为同一次生成任务的输入素材集——生成结果图中模特穿着所有上传服装的组合效果。

**约束规则**

- 上传上限从本工具云控 `generation.params.max_clothing_count` 读取；达上限后 + 占位隐藏，Toast 提示。
- 单张文件类型、大小上限、长边像素上限沿用全局统一图片上传约束，本工具不单独配置。
- 服装图为生成必填项：至少上传 1 张才可提交（区别于图片生成工具中提示词可替代素材）。

**异常处理**


| 触发场景     | 形式             | 文案                       | 操作   | 来源                                                      |
| -------- | -------------- | ------------------------ | ---- | ------------------------------------------------------- |
| 上传文件格式不符 | Toast          | `请上传 JPG、PNG、WEBP 格式的文件` | 无    | `_global-exception-conventions.md` §2.4｜v0.7            |
| 上传文件大小超限 | Toast          | `文件大小需小于 {N}M`           | 无    | `_global-exception-conventions.md` §2.4｜v0.7            |
| 服装图数量超限  | Toast          | `最多上传 {N} 张服装图`          | 无    | `_global-exception-conventions.md` §2.4｜v0.7            |
| 上传过程网络中断 | Inline 占位 + 重试 | `加载失败，请点击重试`             | 「重试」 | `_global-exception-conventions.md` §2.1｜v0.7            |
| 上传图片解码失败 | Toast          | `服装图片解析失败，请重新上传`         | 无    | 本 PRD 新增 `clothing_tryon_material_decode_fail`，待回流 §2.4 |


**关联影响**

- 服装图数量变化驱动「立即生成」按钮可用性重算（见 §4）。
- 服装图集变化联动积分预估刷新。

---

#### [二级] 模特选择区（外置网格）

**行为逻辑**

- 标题行「选择模特」+ 右侧「查看更多 >」入口，点击打开模特选择浮层。
- 外层网格 2 行 × 5 列 = 10 个槽位，始终可见。
- 位置 1：随机女模特占位——展示女性剪影图标 + 标识；生成时系统从云控配置的女性模特池中随机抽取一条。
- 位置 2：随机男模特占位——展示男性剪影图标 + 标识；生成时系统从云控配置的男性模特池中随机抽取一条。
- 位置 3-10：云控下发的推荐模特列表，按 `sort_weight` 降序取前 8 条展示。
- 默认选中位置 1（随机女模特），选中态以设计稿为准。
- 点击任意槽位切换选中，同一时刻仅一个模特被选中。

**约束规则**

- 位置 1-2 为系统保留的随机槽位，不可被替换或移除。
- 从浮层选中未在外层 3-10 位展示的模特时：选中模特插入位置 3，原 3-9 位依次右移一格，位置 10 被挤出；挤出的模特仍可在浮层中找到。
- 从浮层选中已在外层 3-10 位展示的模特时：该模特移到位置 3，原位置与位置 3 之间的模特左移补位（不产生重复）。
- 外层网格选中状态在会话内保持；页面刷新后重置为位置 1（随机女模特）。

**异常处理**


| 触发场景       | 形式   | 文案                        | 操作  | 来源                                           |
| ---------- | ---- | ------------------------- | --- | -------------------------------------------- |
| 模特列表云控拉取失败 | 静默降级 | 使用本地缓存兜底；缓存为空时使用硬编码默认模特列表 | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |
| 模特缩略图加载失败  | 静默降级 | 展示灰色占位图，不出文案              | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |


**关联影响**

- 模特选择变化联动积分预估刷新（「自适应」比例依赖模特图宽高比）。
- 埋点 `模特外层选择`（§11）。

---

#### [二级] 模特选择浮层

**行为逻辑**

- 从「查看更多 >」入口打开，标题「精选模特」+ 关闭按钮。
- 顶部 3 个下拉筛选器并排：性别（默认「全部性别」）、年龄（默认「全部年龄」）、身材（默认「全部身材」）；筛选维度和每个维度的选项列表均由云控下发。
- 筛选器联动：选择任一筛选条件后立即过滤模特列表，三个条件取交集。
- 模特展示为 3 列可滚动网格；首项为随机模特占位（与外层位置 1 同一图标）。
- 单选模式：点击模特后该模特被选中，浮层关闭，外层网格按 §3「模特选择区」的替换规则更新。
- 筛选为纯前端操作：模特数据一次性全量拉取，筛选不触发额外接口。

**约束规则**

- 筛选器维度与选项全部由云控 `filters` 下发，前端不硬编码维度名或选项值。
- 筛选条件切换防抖 300ms，仅执行最后一次。
- 云控下发的模特中 `status != active` 的不展示。

**异常处理**


| 触发场景          | 形式        | 文案                           | 操作  | 来源                                           |
| ------------- | --------- | ---------------------------- | --- | -------------------------------------------- |
| 筛选结果为空（无匹配模特） | Inline 空态 | `暂无内容`                       | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |
| 筛选器选项云控拉取失败   | 静默降级      | 使用本地缓存兜底；缓存为空时隐藏筛选器，直接展示全量模特 | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |


**关联影响**

- 埋点 `浮层打开` / `筛选变更` / `浮层模特选择`（§11）。

---

#### [二级] 生成参数面板

**行为逻辑**

- 由「立即生成」按钮右侧的设置图标触发打开，浮层形态；点击外部区域或关闭按钮收起。
- 参数选项集、默认值由本工具云控 `generation.params` 独立配置（见 §6.1）；`image_model_list` 中的模型定义仅标记接口能力边界和调用通道，不直接决定前端展示的参数列表：
  - **选择比例**：读取 `generation.params.ratios`。其中「自适应」由前端按所选模特图宽高比从 `ratios`（排除 `adaptive`）中匹配数值差异最小的比例，提交时 `parameters.ratio="adaptive"` + `kwargs.real_ratio=<匹配值>`，服务端识别 `real_ratio` 后据此生成；用户选具体比例时 `parameters.ratio=<该值>`、`kwargs` 不带 `real_ratio`。详细契约见 §6.5。
  - **选择分辨率**：读取 `generation.params.resolutions`。
  - **选择生成数量**：读取 `generation.params.counts`。
- 积分定价从本工具云控 `generation.cost` 读取（member_type × resolution 交叉定价矩阵），运营可按工具独立调价。
- 每组参数同一时刻只能选中一个值（单选），选中态以设计稿为准。
- 参数变化即时更新底部积分预估值。

**约束规则**

- 参数维度、选项、默认值、定价矩阵均从本工具云控 `namivideo_clothing_tryon.generation` 读取，运营调整后实时生效，无需前端发版。
- 兜底默认值：若云控拉取失败，使用硬编码默认参数（见 §6.4）。
- 面板打开期间，用户仍可操作左栏其他区域（非模态）。

**异常处理**


| 触发场景       | 形式   | 文案                      | 操作  | 来源                                           |
| ---------- | ---- | ----------------------- | --- | -------------------------------------------- |
| 参数配置云控拉取失败 | 静默降级 | 使用本地缓存兜底；缓存为空时使用硬编码默认参数 | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |


**关联影响**

- 参数变化联动积分预估刷新。
- 埋点 `参数面板打开` / `参数变更`（§11）。

---

#### [二级] 立即生成与积分预估

**行为逻辑**

- 底部常驻「立即生成」按钮 + 右侧参数设置图标。
- 按钮下方展示「预估消耗 [积分图标]{N}」；预估值由接口返回，本地不计算。
- 点击按钮按以下顺序串行判定：**登录态** → **会员档位**（仅当参数/模特命中会员限制时）→ **积分余额** → **任务并发上限** → **提交**。任一前置失败立即拦截，不继续后续判定。
- 提交成功后右栏从引导态切换到结果区（首次提交）或在结果区顶部插入新任务卡片（非首次），左栏草稿保留不清空。

**约束规则**

- 按钮亮态条件：至少 1 张服装图已上传（模特默认选中位置 1，无需用户额外操作）。
- 防抖 300ms：连续点击仅生效第一次。
- 预估积分接口失败时按钮保持可点击，提交时由服务端返回真值并按余额判定处理。
- 同一用户并发任务上限沿用全局统一配置。

**异常处理**


| 触发场景      | 形式    | 文案                 | 操作          | 来源                                                    |
| --------- | ----- | ------------------ | ----------- | ----------------------------------------------------- |
| 未登录点击提交   | Modal | `请先登录后使用`          | 「立即登录」「取消」  | `_global-exception-conventions.md` §2.2｜v0.7          |
| 登录态过期     | Modal | `登录已过期，请重新登录`      | 「重新登录」「取消」  | `_global-exception-conventions.md` §2.2｜v0.7          |
| 命中会员限制    | Modal | `该功能为会员专享，开通后即可使用` | 「开通会员」「再看看」 | `_global-exception-conventions.md` §2.3｜v0.7          |
| 积分余额不足    | Modal | `积分余额不足，请充值后继续`    | 「立即充值」「取消」  | `_global-exception-conventions.md` §2.6｜v0.7          |
| 提交时未上传服装图 | Toast | `请先上传服装图片`         | 无           | 本 PRD 新增 `clothing_tryon_submit_no_clothing`，待回流 §2.4 |
| 任务并发上限    | Toast | `任务进行中，请稍候`        | 无           | `_global-exception-conventions.md` §2.5｜v0.7          |
| 提交请求失败    | Toast | `网络异常，请稍后重试`       | 无           | `_global-exception-conventions.md` §2.1｜v0.7          |
| 上游模型服务不可用 | Toast | `服务繁忙，请稍后重试`       | 无           | `_global-exception-conventions.md` §2.7｜v0.7          |


**关联影响**

- 登录/会员/积分拦截成功返回后自动恢复用户原提交动作（与图片生成 §3.6 同口径）。
- 积分胶囊数据契约：订阅会员 CTA 为「充值」，非订阅会员 CTA 为「升级」。

**权益卡点定义**

本工具在会员中台注册一个权益卡点，用于 SDK 鉴权入参和中台侧数据统计。

| 权益项名称 | 权益卡点 ID | 权益卡点名称 | 使用规则类型 | 说明 |
|---|---|---|---|---|
| 创作工具-服装上身 | `clothing_tryon` | 服装上身 | 积分商品付费 | 所有会员等级（基础/标准/高级）共用此卡点 ID；前端提交鉴权时传给 SDK；积分数从本工具云控 `generation.cost` 读取 |

**收银台拉起传参**

拉起收银台 iframe 时透传 `position` / `feature` / `flat` 三字段（定义见 membership-v2 §5.5），遵循「`feature` 跟着用户当前所在业务页走，不跟按钮语义走」原则。

| 场景 | position | feature | flat |
|---|---|---|---|
| 服装上身页点「立即生成」触发会员/余额拦截 | `gen_submit` | `clothing_tryon` | `""` |
| 服装上身页点顶栏胶囊 | `nav_capsule` | `clothing_tryon` | `""` |
| 服装上身页点积分明细面板 CTA | `nav_panel_cta` | `clothing_tryon` | `""` |
| 服装上身页重新生成时积分不足 | `gen_submit` | `clothing_tryon` | `retry` |

---

#### [二级] 预设提示词与图片组装

本工具不向用户暴露提示词输入框，由系统预设提示词模板驱动生图模型。

**参考图传参规则**


| 参考图位置             | 内容                | 说明                                                                                       |
| ---------------- | ----------------- | ---------------------------------------------------------------------------------------- |
| 第 1 张 ~ 第 N 张    | 用户上传的服装图（N=上传数量） | 按上传顺序排列，与左栏 UI 编号「图片 1 / 图片 2 / …」完全一致；对应模板中 `{{CLOTHING_IMAGES}}` 占位符                  |
| 第 N+1 张（末位）      | 所选模特全身照           | 系统自动追加在参考图列表末位；随机模特 → 从对应性别池中随机抽取；对应模板中 `{{MODEL_REF}}` 占位符                              |


**行为逻辑**

- 前端提交时将用户上传的服装图按上传顺序排在参考图列表前 N 位，模特全身照固定追加为第 N+1 张（末位）——保证 UI 编号与 API 参考图位置一致，避免用户困惑。
- 提示词模板由云控 `generation.prompt_template` 下发（完整模板见 §6.1）；模板中包含两个变量占位符——`{{CLOTHING_IMAGES}}`（服装图引用集，展开为 `@图片1、…、@图片N`）和 `{{MODEL_REF}}`（模特图引用，展开为 `@图片{N+1}`，N=用户上传服装图数量）。
- 占位符展开示例（用户上传 3 张服装图）：`{{CLOTHING_IMAGES}}` → `@图片1、@图片2、@图片3`；`{{MODEL_REF}}` → `@图片4`。
- 不区分正向/负向提示词，统一为一个完整模板（含禁止约束）。
- 用户无法感知或编辑提示词内容；前端不展示提示词。

**约束规则**

- 用户上传的服装图占据参考图列表前 N 位（UI 编号与 API 位置一致）；模特图固定追加在末位（位置 N+1），系统自动填入，用户无感知。
- 两个占位符均为变量，由前端在提交时按当前服装图数量动态展开为 `@图片N` 形式；运营在模板中只写语义占位符，不关心位置数字。
- 模板缺失时降级到硬编码兜底模板（§6.4），功能不中断。
- 运营调整模板后通过云控下发即时生效，无需前端发版。

---

#### [二级] 使用指南入口


| 触发            | 行为                                           | 约束              | 异常  |
| ------------- | -------------------------------------------- | --------------- | --- |
| 点击标题行「使用指南」图标 | 打开使用指南页面（URL 由云控 `usage_guide_url` 下发），新窗口跳转 | URL 为空或缺失时隐藏该入口 | 无   |


---

### [一级] 右栏结果区

- **场景描述**：用户在此查看生成任务进度、浏览结果图、进入全屏预览、管理历史任务。
- **准入条件**：页面加载即渲染（初始为引导态或结果态，取决于是否有已提交任务）。
- **核心业务逻辑**：承接任务三态（生成中/成功/失败）展示、全屏预览、历史快速导航。

#### [二级] 引导态（Hero 流程图）

**行为逻辑**

- 当前会话无已提交任务时展示引导态：标题「服装上身」+ 副标题「只需一张服装图，就能得到模特上身商拍图」+ 流程三步示例图（上传服装图 → 选择模特 → 生成商拍图）。
- 示例图右上角展示效果标签（如「转化率高了95%同行」），由设计稿定义。
- 用户提交第一个生成任务后，引导态永久切换为结果区（当前会话内不回退）。

**约束规则**

- 引导态到结果区的切换时机：任务通过所有前置判定并成功提交时，不是上传服装图时。
- 引导区的示例图/文案由设计稿直接定义，不走云控（与 Hero 区不同）。

---

#### [二级] 任务卡片列表

**行为逻辑**

- 每次提交成功在列表顶部插入新任务卡片；新任务排在最上方。
- 卡片头信息行：「原图:」+ 服装缩略图集（按上传顺序展示）+ 模特缩略图 + 生成时间戳 + 「...」操作菜单。
- 生成中态：卡片内展示加载指示器 + 渐变背景占位；按生成数量并列展示占位。
- 成功态：卡片内并列展示结果图缩略图，点击任一结果图进入全屏预览。
- 失败态：卡片展示失败摘要 + 两个 CTA：「重新生成」「重新编辑」。
- 「...」菜单：「删除」（弹出二次确认 Modal）。
- 服务端推送或前端轮询任一感知到完成，卡片从生成中切换到成功态或失败态。

**约束规则**

- 同一 task_id 多张子任务（对应生成数量）独立流转：可单独成功、单独失败，不互相影响。
- 用户在生成中态可关闭页面/切走，回来后任务卡片状态以最新接口为准。
- 「重新生成」：以原任务的服装图集 + 模特 + 参数直接发起新任务；新任务回写 `superseded_by = 旧 task_id`，旧卡片在列表中被新卡片替换。
- 「重新编辑」：以原任务服装图集 + 模特 + 参数回填左栏草稿，不自动提交；若当前草稿非空，先二次确认再覆盖。
- 删除二次确认文案：`删除后无法恢复，是否继续？`，主按钮「删除」次按钮「取消」；删除后任务卡片立即移除。

**异常处理**


| 触发场景             | 形式          | 文案                                     | 操作         | 来源                                                         |
| ---------------- | ----------- | -------------------------------------- | ---------- | ---------------------------------------------------------- |
| 任务处理超时（沿用全局超时阈值） | Inline 卡片占位 | `任务处理超时，请刷新后查看结果`                      | 「刷新」       | `_global-exception-conventions.md` §2.8｜v0.7               |
| 轮询接口失败           | 静默纠偏        | 切下一周期；连续 N 次失败后展示 Inline 文案            | 「刷新」       | `_global-exception-conventions.md` §2.8｜v0.7               |
| 内容审核未通过          | Inline 失败摘要 | `内容未通过审核，请调整后重试`                       | 「重新编辑」     | `_global-exception-conventions.md` §2.7｜v0.7               |
| 重新生成时积分不足        | Modal       | `积分余额不足，请充值后继续`                        | 「立即充值」「取消」 | `_global-exception-conventions.md` §2.6｜v0.7               |
| 重新编辑时原素材已过期      | Toast       | `部分服装素材已过期，已自动移除 {N} 张`                | 无          | 本 PRD 新增 `clothing_tryon_reedit_material_expired`，待回流 §2.3 |
| 删除请求失败           | Toast       | `网络异常，请稍后重试`                           | 无          | `_global-exception-conventions.md` §2.1｜v0.7               |
| 结果图加载失败          | 静默降级        | 卡片缩略图回退到灰色占位，全屏预览内 Inline `加载失败，请点击重试` | 「重试」       | `_global-exception-conventions.md` §2.1 / §2.3｜v0.7        |


---

#### [二级] 历史记录侧边栏

**行为逻辑**

- 右栏右侧纵向缩略图条，展示当前工具的历史任务结果缩略图（含生成中的加载占位）。
- 标题「历史记录」，缩略图按任务提交时间倒序排列。
- 点击某条缩略图，主结果区滚动到对应任务卡片。
- 当前查看的任务在侧边栏中高亮标识。

**约束规则**

- 历史记录数据来源与任务卡片列表同一接口，不额外请求。
- 生成中的任务在侧边栏展示加载占位图。

---

#### [二级] 全屏结果预览

**行为逻辑**

- 点击成功任务的某张结果图进入全屏预览浮层（覆盖全页内容区，顶栏保留）。
- 左侧展示「原图」（模特原始照片），右侧展示「生成图」（模特穿上服装的结果图）。
- 底部居中分页器「< 1/N >」：同一任务多张结果图可左右切换。
- 右侧纵向缩略图条：展示同一任务的所有结果图，当前查看图高亮标识，可直接点击跳转。
- 关闭按钮位于右上角，关闭后返回任务卡片列表，保留滚动位置。

**约束规则**

- 分页器 N = 该任务的成功子任务数量；失败子任务不出现在预览中。
- 全屏预览关闭后释放资源，不在后台保持。

**异常处理**


| 触发场景    | 形式     | 文案           | 操作   | 来源                                           |
| ------- | ------ | ------------ | ---- | -------------------------------------------- |
| 预览图加载失败 | Inline | `加载失败，请点击重试` | 「重试」 | `_global-exception-conventions.md` §2.1｜v0.7 |
| 下载失败    | Toast  | `网络异常，请稍后重试` | 无    | `_global-exception-conventions.md` §2.1｜v0.7 |


---

## 4. 业务规则库


| 编号  | 规则               | 说明                                                                                                                                                             |
| --- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | 服装图为必填           | 至少上传 1 张服装图才可提交；模特有默认选中，参数有默认值，二者非必须手动操作                                                                                                                       |
| R2  | 模特单选             | 同一时刻仅选中一个模特（含随机占位），不支持多模特组合                                                                                                                                    |
| R3  | 随机槽位不可替换         | 外层网格位置 1（随机女）/ 2（随机男）为系统保留，从浮层选模特时不影响这两个位置                                                                                                                     |
| R4  | 浮层选中 → 插入位置 3    | 选中未在外层展示的模特时插入位置 3，原 3-9 右移，位置 10 挤出；已在外层的模特移到位置 3，其余左移补位                                                                                                      |
| R5  | 自适应 = 前端匹配最贴近比例 | 用户选「自适应」时，前端按所选模特图原始宽高比从 `generation.params.ratios`（排除 `adaptive`）取数值差异最小项作为实际比例；提交时 `parameters.ratio="adaptive"` + `kwargs.real_ratio=<匹配值>`，服务端识别 `real_ratio` 后据此生成；非自适应直接传 `parameters.ratio=<用户选值>`、`kwargs` 不带 `real_ratio`（接口契约见 §6.5） |
| R6  | 积分预扣与退还          | 积分定价从本工具云控 `generation.cost` 读取（按 member_type × resolution 交叉定价），运营可按工具独立调价。服务端在任务受理后预扣积分；子任务失败按比例退还；用户主动删除生成中任务全额退还；超时全额退还；审核未通过全额退还；退还到账后积分胶囊自动刷新，不弹 Toast |
| R7  | 提交判定链            | 登录态 → 会员（如命中会员限制）→ 积分余额 → 并发上限 → 提交；前序失败即拦截不继续                                                                                                                 |
| R8  | 草稿保持             | 左栏草稿（服装图集 + 选中模特 + 参数）在会话内保持；刷新页面后草稿丢失（本期不做持久化）                                                                                                                |
| R9  | 下载带品牌水印          | 下载产物带品牌水印，不可去除；下载行为不消耗积分                                                                                                                                       |
| R10 | superseded_by 去重 | 失败任务被「重新生成」后，旧卡片被新卡片替换；历史链路通过 superseded_by 追溯                                                                                                                 |
| R11 | 图片槽位映射           | 用户上传的服装图占据参考图列表前 N 位（与 UI 编号「图片 1 / 图片 2 / …」一致），对应模板中 `{{CLOTHING_IMAGES}}` 占位符按上传顺序展开为 `@图片1、…、@图片N`；模特全身照固定追加在末位（第 N+1 张），对应模板中 `{{MODEL_REF}}` 占位符展开为 `@图片{N+1}`；两个占位符均由前端在提交时动态展开，用户无法感知或编辑                                       |
| R12 | 权益卡点与收银台传参       | 本工具权益卡点 ID = `clothing_tryon`，对应中台权益项「创作工具-服装上身」，所有会员等级均为「积分商品付费」规则；拉起收银台时 `feature=clothing_tryon`、`position` 按实际触发位置取值（`gen_submit` / `nav_capsule` / `nav_panel_cta`）；积分数从本工具云控 `generation.cost` 读取 |


---

## 5. 全局通用逻辑（仅列偏差项）


| 通用逻辑                     | 本页偏差                                           |
| ------------------------ | ---------------------------------------------- |
| 云控配置拉取失败时区块隐藏（§2.7｜v0.7） | 本页不隐藏——降级到硬编码兜底数据。原因：此页是创作工具核心入口，隐藏 = 用户无法使用工具 |
| 引导态到结果区切换不可逆             | 首次提交任务后右栏永久切换到结果区，当前会话内不回退到引导态                 |


其余通用逻辑（顶导行为、登录态差异、Toast 形式/时长、防抖 300ms 等）均沿用全局规范，不复述。

---

## 6. 云控数据模型与降级策略

### 6.1 云控 key 与数据结构

**顶层云控 key**：`namivideo_clothing_tryon`

```json
{
  "mannequins": {
    "random_female": {
      "label": "随机女模特",
      "pool": ["mq_001", "mq_003", "mq_005"]
    },
    "random_male": {
      "label": "随机男模特",
      "pool": ["mq_002", "mq_004"]
    },
    "featured": [
      {
        "mannequin_id": "mq_001",
        "mannequin_name": "模特名称",
        "gender": "female",
        "age_group": "young_adult",
        "body_type": "slim",
        "thumbnail_url": "https://cdn.example.com/models/001.jpg",
        "sort_weight": 100,
        "status": "active"
      }
    ]
  },
  "filters": {
    "gender": {
      "label": "全部性别",
      "options": [
        {"value": "all", "label": "全部性别"},
        {"value": "female", "label": "女"},
        {"value": "male", "label": "男"}
      ]
    },
    "age": {
      "label": "全部年龄",
      "options": [
        {"value": "all", "label": "全部年龄"},
        {"value": "teen", "label": "青少年"},
        {"value": "young_adult", "label": "青年"},
        {"value": "middle_aged", "label": "中年"}
      ]
    },
    "body_type": {
      "label": "全部身材",
      "options": [
        {"value": "all", "label": "全部身材"},
        {"value": "slim", "label": "纤细"},
        {"value": "standard", "label": "标准"},
        {"value": "plus", "label": "丰满"}
      ]
    }
  },
  "generation": {
    "model_id": "nami-image-2",
    "prompt_template": "严格保持 {{MODEL_REF}} 模特的面部、发型、姿势、肢体动作、肤色、配饰以及背景环境绝对不变，仅将 {{MODEL_REF}} 模特身上的服装全部替换为 {{CLOTHING_IMAGES}} 中的服装。\n要求：\n1. 服装完全贴合模特身体曲线，根据模特当前姿势生成自然真实的身体褶皱\n2. 完整保留服装图中的所有细节：精确的颜色、面料纹理、图案、纽扣、拉链、缝线等\n3. 服装的光照方向、明暗对比、色温与模特原图完全一致，阴影自然真实\n4. 无任何拼接痕迹，整体画面风格、分辨率、色调与原图保持统一\n禁止出现：面部变形、姿势改变、肢体扭曲、背景变化、服装漂浮、拼接痕迹、褶皱不自然、细节丢失、模糊、噪点、失真、比例失调",
    "params": {
      "ratios": [
        {"value": "adaptive", "label": "自适应", "default": true},
        {"value": "16:9", "label": "16:9"},
        {"value": "9:16", "label": "9:16"},
        {"value": "3:4", "label": "3:4"},
        {"value": "4:3", "label": "4:3"},
        {"value": "1:1", "label": "1:1"}
      ],
      "resolutions": [
        {"value": "2k", "label": "2K", "default": true},
        {"value": "4k", "label": "4K"}
      ],
      "counts": [
        {"value": 1, "label": "1 张"},
        {"value": 2, "label": "2 张"},
        {"value": 4, "label": "4 张", "default": true}
      ],
      "defaults": {
        "ratio": "adaptive",
        "resolution": "2k",
        "count": 4
      },
      "max_clothing_count": 5
    },
    "cost": {
      "basic": {"2k": 2, "4k": 4},
      "standard": {"2k": 2, "4k": 4},
      "advanced": {"2k": 2, "4k": 4}
    }
  },
  "usage_guide_url": "https://help.example.com/clothing-tryon"
}
```

> 以上 `mannequins.featured` 仅展示一条示例，`filters` 选项为示例值；实际内容以运营配置为准。`generation.model_id` 引用全局 `image_model_list` 中已有的生图模型标识，用于标记接口调用通道；`generation.params` 定义本工具独立的参数选项集和默认值，`generation.cost` 定义本工具独立的积分定价矩阵——运营调参/调价通过本工具云控即可生效，无需修改 `image_model_list`。`generation.prompt_template` 为预设提示词模板，包含两个变量占位符：`{{CLOTHING_IMAGES}}`（用户上传的服装图集，展开为 `@图片1、…、@图片N`，与 UI 编号一致）和 `{{MODEL_REF}}`（所选模特图，展开为 `@图片{N+1}`，N = 用户上传服装图数量）；前端在提交时按上传顺序动态展开两个占位符，运营在模板中只关心语义引用，不关心位置数字；不区分正向/负向，统一为一个完整模板；运营可在线调优无需前端发版。

### 6.2 字段说明


| 字段                                     | 类型       | 必填  | 说明                                                                                                           |
| -------------------------------------- | -------- | --- | ------------------------------------------------------------------------------------------------------------ |
| `mannequins.random_female.label`       | string   | 是   | 随机女模特展示名                                                                                                     |
| `mannequins.random_female.pool`        | string[] | 是   | 女性随机池，值为 `featured` 中对应性别模特的 `mannequin_id` 子集；生成时随机抽取一条                                                     |
| `mannequins.random_male.label`         | string   | 是   | 随机男模特展示名                                                                                                     |
| `mannequins.random_male.pool`          | string[] | 是   | 男性随机池，值为 `featured` 中对应性别模特的 `mannequin_id` 子集                                                               |
| `mannequins.featured[].mannequin_id`   | string   | 是   | 模特唯一标识，英文 snake_case                                                                                         |
| `mannequins.featured[].mannequin_name` | string   | 是   | 模特展示名                                                                                                        |
| `mannequins.featured[].gender`         | enum     | 是   | `female` / `male`                                                                                            |
| `mannequins.featured[].age_group`      | string   | 是   | 年龄分组标识，关联 `filters.age` 选项值                                                                                  |
| `mannequins.featured[].body_type`      | string   | 是   | 身材分组标识，关联 `filters.body_type` 选项值                                                                            |
| `mannequins.featured[].thumbnail_url`  | string   | 是   | 模特缩略图 URL                                                                                                    |
| `mannequins.featured[].sort_weight`    | int      | 是   | 排序权重，降序；外层网格位置 3-10 取前 8 条展示                                                                                 |
| `mannequins.featured[].status`         | enum     | 是   | `active` / `inactive`；`inactive` 不展示                                                                         |
| `filters.{维度}.label`                   | string   | 是   | 筛选器默认展示文案                                                                                                    |
| `filters.{维度}.options[]`               | object   | 是   | 筛选选项，含 `value`（英文 key）+ `label`（展示名）                                                                         |
| `generation.model_id`                  | string   | 是   | 引用 `image_model_list` 中的模型标识（如 `nami-image-2`）；仅标记接口调用通道，不决定前端展示的参数列表                                        |
| `generation.prompt_template`           | string   | 是   | 预设提示词模板（不区分正向/负向，统一为一个完整模板）；包含两个变量占位符——`{{CLOTHING_IMAGES}}`（服装图集，展开为 `@图片1、…、@图片N`）和 `{{MODEL_REF}}`（模特图，展开为 `@图片{N+1}`，N=用户上传服装图数量） |
| `generation.params.ratios[]`           | object[] | 是   | 比例选项列表；每项含 `value`（接口入参）、`label`（展示名）、`default`（可选布尔，标记默认选中）                                                 |
| `generation.params.resolutions[]`      | object[] | 是   | 分辨率选项列表；结构同 ratios                                                                                           |
| `generation.params.counts[]`           | object[] | 是   | 生成数量选项列表；`value` 为整数                                                                                         |
| `generation.params.defaults`           | object   | 是   | 三维默认值快捷引用（`ratio` / `resolution` / `count`），与各选项中 `default:true` 对应                                          |
| `generation.params.max_clothing_count` | int      | 是   | 单次服装图上传上限                                                                                                    |
| `generation.cost`                      | object   | 是   | 积分定价矩阵；一级 key = member_type（`basic`/`standard`/`advanced`），二级 key = resolution value；值 = 单张积分数               |
| `usage_guide_url`                      | string   | 否   | 使用指南 URL；缺失时隐藏入口                                                                                             |


### 6.3 三级降级策略


| 层级       | 条件             | 行为                    |
| -------- | -------------- | --------------------- |
| L1 云控成功  | 接口正常返回         | 渲染云控数据 + 写入本地缓存       |
| L2 缓存兜底  | 云控拉取失败 + 本地有缓存 | 渲染缓存数据，后台静默重试云控；用户无感知 |
| L3 硬编码兜底 | 云控拉取失败 + 无本地缓存 | 渲染硬编码种子数据             |


**硬编码兜底要点**：模特列表取设计稿中的 8 个默认模特；生成模型兜底 `nami-image-2`；参数兜底为比例=自适应、分辨率=2K、数量=4、max_clothing_count=5；定价兜底为 2K=2积分/张、4K=4积分/张；提示词模板兜底为 §6.1 JSON 中的完整示例文案；筛选器使用默认三个维度。

### 6.4 字段级降级


| 缺失字段                                                 | 降级行为                                                |
| ---------------------------------------------------- | --------------------------------------------------- |
| `mannequins.featured[].mannequin_name`               | 该模特槽位隐藏                                             |
| `mannequins.featured[].thumbnail_url`                | 灰色占位图（`_global-exception-conventions.md` §2.3｜v0.7） |
| `mannequins.random_female.pool` 为空                   | 随机女模特槽位置灰不可选，Toast `当前暂无可用模特`                       |
| `generation.model_id` 对应的模型在 `image_model_list` 中不存在 | 降级到 `image_model_list` 第一个模型并上报告警                   |
| `generation.prompt_template` 缺失                      | 降级到硬编码兜底模板（§6.1 JSON 示例中的完整模板）并上报告警；功能不中断           |
| `generation.params` 整体缺失                             | 使用硬编码默认参数（比例=自适应、分辨率=2K、数量=4、max_clothing_count=5）  |
| `generation.params.ratios` 选项为空                      | 降级到硬编码 `["adaptive","16:9","9:16","1:1"]`            |
| `generation.cost` 缺失                                 | 积分预估展示「--」；提交时由服务端实时返回真值并按余额判定处理                    |
| `usage_guide_url` 为空                                 | 使用指南入口隐藏                                            |
| `filters` 缺失                                         | 浮层不展示筛选器，直接展示全量模特                                   |


### 6.5 提交接口契约

**接口**：`POST /api/visual/image/generate`（与图片生成工具共用同一通道）

**请求体顶层字段**：

| 字段 | 类型 | 必填 | 取值规则 |
| --- | --- | --- | --- |
| `type` | string | 是 | 固定 `"image"` |
| `model` | string | 是 | 取 `generation.model_id`（兜底见 §6.4） |
| `prompt` | string | 是 | `generation.prompt_template` 经前端展开 `{{CLOTHING_IMAGES}}` + `{{MODEL_REF}}` 后的最终字符串 |
| `origin_prompt` | string | 是 | 同 `prompt`（本工具用户不可编辑模板，二者一致） |
| `mode` | string | 是 | `"image_edit"`（图生图；待 C12 与后端最终确认枚举值） |
| `generate_count` | int | 是 | 取用户参数面板「生成数量」选中值 |
| `kwargs` | object | 是 | 见下表 |
| `parameters` | object | 是 | 见下表 |

**`kwargs` 子字段**：

| 字段 | 类型 | 必填 | 取值规则 |
| --- | --- | --- | --- |
| `tab_type` | string | 是 | 固定 `"image-edit"` |
| `is_show_prompt` | bool | 是 | 固定 `true` |
| `real_ratio` | string | 否 | 仅当 `parameters.ratio="adaptive"` 时携带；值为前端按模特图宽高比从 `generation.params.ratios`（排除 `adaptive`）匹配出的最贴近比例（如 `"9:16"`）；非自适应时不传此字段 |

**`parameters` 子字段**：

| 字段 | 类型 | 必填 | 取值规则 |
| --- | --- | --- | --- |
| `resolution` | string | 是 | 取用户参数面板「分辨率」选中值（如 `"2k"` / `"4k"`） |
| `ratio` | string | 是 | 透传用户原始选择：自适应 → `"adaptive"`；具体比例 → 该比例值（如 `"16:9"`） |

**「最贴近比例」匹配算法**：

1. 取所选模特图原始 `width / height` 计算浮点 `r_model`；
2. 遍历 `generation.params.ratios` 排除 `adaptive` 后剩余项，把 `"W:H"` 解析为浮点 `r_i`；
3. 选 `|r_model - r_i|` 最小者；并列时取数组中索引更小者；
4. 模特缩略图 `onload` 即可获取尺寸，无需额外接口。

**自适应链路示例**（用户上传 3 张服装图、选随机女模特实际抽到 `m_yf_03` 原图宽高比 0.5625、参数选自适应 + 2K + 4 张）：

- `r_model = 0.5625`（前端按所选模特图 `naturalWidth / naturalHeight` 计算）；候选 `{16:9=1.78, 9:16=0.5625, 3:4=0.75, 4:3=1.33, 1:1=1.0}`；匹配 `9:16`；
- 请求体关键字段：

```json
{
  "type": "image",
  "model": "nami-image-2",
  "prompt": "严格保持 @图片4 模特的面部……仅将 @图片4 模特身上的服装全部替换为 @图片1、@图片2、@图片3 中的服装。……",
  "origin_prompt": "<同 prompt>",
  "mode": "image_edit",
  "generate_count": 4,
  "kwargs": {"tab_type": "image-edit", "is_show_prompt": true, "real_ratio": "9:16"},
  "parameters": {"resolution": "2k", "ratio": "adaptive"}
}
```

**自适应路径异常处理**：

| 触发场景 | 行为 |
| --- | --- |
| 模特缩略图未加载完用户即点提交 | 阻塞 100ms 等待 `onload`；仍失败则降级 `real_ratio="9:16"`（人像默认竖比） |
| `generation.params.ratios` 排除 `adaptive` 后为空 | 降级 `real_ratio="9:16"` |
| 随机模特：池中本次抽中模特图尚未加载 | 提交前先解析本次抽中的具体模特图尺寸再匹配 |


---

## 7. 任务状态机

```mermaid
stateDiagram-v2
  [*] --> 待提交
  待提交 --> 生成中: 提交成功（通过判定链）
  生成中 --> 成功: 接口返回成功
  生成中 --> 失败: 接口返回失败 / 超时 / 审核未通过
  失败 --> 生成中: 重新生成（新任务，superseded_by 指向旧任务）
  失败 --> 待提交: 重新编辑（回填左栏草稿）
  成功 --> 已删除: 删除二次确认通过
  失败 --> 已删除: 删除二次确认通过
  生成中 --> 已删除: 删除二次确认通过（积分按 §4 R6 退还）
```




| 状态  | 用户可见    | 可执行操作                 | 自动流转条件           |
| --- | ------- | --------------------- | ---------------- |
| 待提交 | 是（左栏草稿） | 上传/删除服装图、选择模特、调整参数、提交 | —                |
| 生成中 | 是（右栏卡片） | 删除                    | 接口返回成功 / 失败 / 超时 |
| 成功  | 是（右栏卡片） | 下载 / 删除 / 全屏预览        | —                |
| 失败  | 是（右栏卡片） | 重新生成 / 重新编辑 / 删除      | —                |
| 已删除 | 否       | —                     | —                |


---

## 8. 异常与边界 Checklist

本表汇总跨节异常并补全十类边界；具体文案以 §3 内联表为权威，本表仅作回归索引。


| 类别   | 场景                                   | 处理形式                  | 锚点 / 本 PRD 新起 key                                                                           |
| ---- | ------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------- |
| 网络   | 上传中断 / 提交失败 / 列表拉取失败 / 下载失败          | Inline 重试 / Toast     | §2.1｜v0.7                                                                                   |
| 数据   | 筛选无结果 / 结果图加载失败 / 重新编辑素材过期 / 模特缩略图失败 | 空态 / 静默降级 / Toast     | §2.3｜v0.7 + 本 PRD `clothing_tryon_reedit_material_expired`                                  |
| 权限   | 未登录 / 登录过期 / 会员限制                    | Modal                 | §2.2 / §2.3｜v0.7                                                                            |
| 输入   | 文件格式 / 文件大小 / 数量超限 / 无服装提交 / 图片解码失败  | Toast                 | §2.4｜v0.7 + 本 PRD `clothing_tryon_submit_no_clothing` `clothing_tryon_material_decode_fail` |
| 并发   | 防抖期内重复点击 / 任务并发上限                    | 静默忽略 / Toast          | §2.5｜v0.7                                                                                   |
| 时序   | 任务超时 / 轮询失败                          | Inline 刷新 / 静默纠偏      | §2.8｜v0.7                                                                                   |
| 第三方  | 上游模型不可用 / 内容审核 / 模特配置拉取失败 / 参数配置拉取失败 | Toast / Modal / 静默降级  | §2.7｜v0.7                                                                                   |
| 计费   | 预估失败 / 余额不足 / 退还到账                   | Modal / 静默刷新          | §2.6｜v0.7                                                                                   |
| 兼容   | 浏览器不支持图片解码格式                         | Inline                | §2.9｜v0.7                                                                                   |
| 状态保持 | 切走页面回来 / 刷新页面                        | 草稿保留 / 任务以接口为准；刷新丢失草稿 | 待回流 §2.10                                                                                   |


---

## 9. 验收标准

1. **云控渲染**：修改云控配置（新增/隐藏模特、调整参数选项、变更上传限制），刷新页面后变更生效，前端无需发版。
2. **三级降级**：断开云控接口 → 页面展示缓存数据；清除缓存后断开接口 → 页面展示硬编码兜底数据；三种模式下工具功能完整。
3. **服装上传**：上传 1-N 张服装图，缩略图卡片正确展示序号；达上限后 + 占位隐藏并 Toast 提示；删除后序号重排。
4. **模特选择**：外层网格选中切换正常；浮层打开后三维筛选联动过滤；选中浮层模特后外层按插入规则更新（插入位置 3，右移挤出）。
5. **随机模特**：选中随机女/男模特后提交，结果图中的模特每次不同（来自对应性别模特池随机抽取）。
6. **参数面板**：修改比例/分辨率/数量后积分预估即时更新；「自适应」提交请求体 `parameters.ratio="adaptive"` + `kwargs.real_ratio=<按模特宽高比从 ratios 匹配出的值>`；非自适应请求体 `parameters.ratio=<用户选值>` 且不带 `real_ratio`；结果图比例与实际生效比例（自适应=`real_ratio`、非自适应=`parameters.ratio`）一致。
7. **提交判定链**：未登录 → 登录 Modal；会员限制 → 开通会员 Modal；积分不足 → 充值 Modal；并发上限 → Toast；各环节成功返回后自动恢复提交。
8. **任务三态**：提交后右栏出现生成中卡片 → 成功后展示结果图 → 失败后展示「重新生成」+「重新编辑」双 CTA。
9. **全屏预览**：左「原图」右「生成图」正确展示；分页器切换多结果正常；缩略图高亮同步；关闭后保留滚动位。
10. **字段降级**：`mannequin_name` 缺失 → 槽位隐藏；`thumbnail_url` 缺失 → 灰色占位；`usage_guide_url` 为空 → 入口隐藏。
11. **埋点覆盖**：§11 清单中所有事件均正常上报，字段值合规。

---

## 10. 冲突与待确认项


| 编号  | 事项                                                                                                                                                                           | 状态  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| C1  | 新增埋点 key `namivideo_clothing_tryon` 需注册到 `_global-tracking-conventions.md` §3.1                                                                                              | 待执行 |
| C2  | 新增 ext 值（`ct_upload` / `ct_model_grid` / `ct_model_overlay` / `ct_params` / `ct_submit` / `ct_result` / `ct_history` / `ct_guide`）需回流 `_global-tracking-conventions.md` §3.3 | 待回流 |
| C3  | 模特数据结构（模特池、筛选维度）需与后端 API 设计对齐                                                                                                                                                | 待对齐 |
| C4  | 外层网格模特插入逻辑（选中→插入位置3→右移→挤出）需设计团队确认交互细节                                                                                                                                        | 待确认 |
| C5  | 任务历史保留期需与资产库 / 图片生成 PRD 对齐                                                                                                                                                   | 待对齐 |
| C6  | 结果图是否带品牌水印（沿用图片生成先例：是）需最终确认                                                                                                                                                  | 待确认 |
| C7  | 「预估消耗」展示的积分图标含义需与产品侧对齐（设计稿展示了闪电图标 + 版权图标）                                                                                                                                    | 待确认 |
| C8  | 服装上传后多张服装是组合穿搭还是分别生成——本 PRD 按组合穿搭写，需与算法侧确认                                                                                                                                   | 待确认 |
| C9  | 内容审核失败的可申诉路径：当前仅走「重新编辑」，未提供申诉入口                                                                                                                                              | 待评估 |
| C10 | 权益卡点 `clothing_tryon` 需注册到会员中台后台（权益规则导入模板），基础/标准/高级三个等级均配置为「积分商品付费」                                                                                                            | 待执行 |
| C11 | `feature` 枚举 `clothing_tryon` 需回流到 membership-v2 §5.5.2                                                                                                                         | 待回流 |
| C12 | 接口 `mode` 字段取值待与后端最终确认：服装上身按 `"image_edit"` 写入（参考已联调 curl 中图片编辑场景），需确认是否与生图模型实际枚举对齐                                                                                                    | 待确认 |


---

## 11. 数据埋点

本章节字段含义、上报方式、去重/防抖规则按"内联摘取 + 来源锚点"方式呈现；规范本体见 `_global-tracking-conventions.md`（本次内联对齐 v1.0）。

### 11.0 本 PRD 内联的字段与规则

1. **上报通道**（来源：`_global-tracking-conventions.md` §1｜v1.0）：本 PRD 用 `webqdas_c_htm`（action=click）与 `webqdas_p_htm`（action=show / submit / success / fail）两条通道。
2. **业务必填字段**（来源：`_global-tracking-conventions.md` §2.1｜v1.0）：`key=namivideo_clothing_tryon`；`action` 取值 `show / click / submit / success / fail`；`attr=clothing_tryon_page`。
3. **尽力采集字段**（来源：`_global-tracking-conventions.md` §2.2｜v1.0）：`user_id` / `mid` / `m2` 取不到传空字符串，不阻断上报。
4. **本 PRD 使用到的扩展字段**（来源：`_global-tracking-conventions.md` §2.3｜v1.0）：
  - `ext` 取值：`ct_upload` / `ct_model_grid` / `ct_model_overlay` / `ct_params` / `ct_submit` / `ct_result` / `ct_history` / `ct_guide`。
  - `ext2` 用于细分（如筛选维度+值、参数维度+新值、素材索引）。
  - `type` 取 `{动作}_{对象}` 全小写下划线。
  - `task_id` / `work_id` / `mannequin_id` / `position` / `duration` / `error_code` / `error_msg` 按规范取值。
5. **去重与防抖规则**（来源：`_global-tracking-conventions.md` §6.1 / §6.2｜v1.0）：曝光类同会话同元素去重；点击类不去重；行为类不去重；筛选器切换 300ms 防抖。
6. **异常上报策略**（来源：`_global-tracking-conventions.md` §6.3｜v1.0）：网络失败静默不重试；业务必填缺失不上报并开发环境 warning；尽力采集缺失传空字符串。

### 11.1 埋点清单


| 埋点名称    | key                      | action  | attr                | ext              | type                  | 触发时机         | 必填扩展字段                             | 备注                                                    |
| ------- | ------------------------ | ------- | ------------------- | ---------------- | --------------------- | ------------ | ---------------------------------- | ----------------------------------------------------- |
| 页面曝光    | namivideo_clothing_tryon | show    | clothing_tryon_page | -                | -                     | 首屏渲染可见       | -                                  | 同会话去重                                                 |
| 服装上传点击  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_upload        | click_upload_clothing | 点击上传区 / + 按钮 | -                                  | -                                                     |
| 服装上传成功  | namivideo_clothing_tryon | success | clothing_tryon_page | ct_upload        | upload_clothing       | 上传完成         | position（第几张）                      | -                                                     |
| 服装上传失败  | namivideo_clothing_tryon | fail    | clothing_tryon_page | ct_upload        | upload_clothing       | 上传失败         | error_code、error_msg               | -                                                     |
| 服装删除    | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_upload        | click_delete_clothing | 点击缩略图关闭按钮    | position                           | -                                                     |
| 模特外层选择  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_model_grid    | click_model           | 点击外层网格模特     | mannequin_id、position              | mannequin_id 为 `random_female` / `random_male` 或具体 ID |
| 查看更多点击  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_model_grid    | click_view_more       | 点击「查看更多 >」   | -                                  | -                                                     |
| 浮层筛选变更  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_model_overlay | filter_model          | 选择筛选器选项      | ext2（`{维度}:{值}`，如 `gender:female`） | 300ms 防抖                                              |
| 浮层模特选择  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_model_overlay | select_model          | 浮层内点击模特      | mannequin_id                       | -                                                     |
| 使用指南点击  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_guide         | click_usage_guide     | 点击「使用指南」     | -                                  | -                                                     |
| 参数面板打开  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_params        | click_params          | 点击设置图标       | -                                  | -                                                     |
| 参数变更    | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_params        | change_param          | 选中新参数值       | ext2（`{维度}:{值}`，如 `ratio:16:9`）    | -                                                     |
| 立即生成点击  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_submit        | click_submit          | 点击按钮         | mannequin_id、ext2（count）           | 置灰态点击不上报；触发收银台时 ext2 末三段复现 `position/feature/flat`     |
| 任务提交    | namivideo_clothing_tryon | submit  | clothing_tryon_page | ct_submit        | submit_task           | 通过所有前置判定     | task_id、mannequin_id、ext2（`ratio:<用户原始选值>`；若选「自适应」追加 `;real_ratio:<匹配值>`）               | 鉴权入参 `feature=clothing_tryon`                          |
| 任务成功    | namivideo_clothing_tryon | success | clothing_tryon_page | ct_result        | task_success          | 服务端返成功       | task_id、work_id、duration           | 子任务粒度上报                                               |
| 任务失败    | namivideo_clothing_tryon | fail    | clothing_tryon_page | ct_result        | task_fail             | 服务端返失败/超时/审核 | task_id、error_code、error_msg       | error_msg 用稳定 key                                     |
| 重新生成    | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_result        | click_retry           | 失败卡片点击       | task_id（旧）、ext2（新 task_id）         | superseded_by 链路                                      |
| 重新编辑    | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_result        | click_reedit          | 失败卡片点击       | task_id                            | 不自动提交                                                 |
| 任务删除确认  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_result        | confirm_delete        | 二次确认主按钮      | task_id                            | -                                                     |
| 结果下载    | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_result        | download_work         | 点击下载         | task_id、work_id                    | -                                                     |
| 结果预览打开  | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_result        | click_preview         | 点击结果图        | task_id、work_id                    | -                                                     |
| 历史缩略图点击 | namivideo_clothing_tryon | click   | clothing_tryon_page | ct_history       | click_history_item    | 点击侧边栏缩略图     | task_id、position                   | -                                                     |


### 11.2 埋点详情

#### 任务成功 / 任务失败

**触发时机**：服务端推送或前端轮询任一感知到子任务终态时；多张子任务各自独立上报，按 task_id + sub_index 区分。

**字段取值**：key=`namivideo_clothing_tryon`、action=`success` 或 `fail`、attr=`clothing_tryon_page`、ext=`ct_result`、type=`task_success` / `task_fail`、task_id、work_id（成功必填）、duration（提交到完成秒数）、error_code / error_msg（失败必填，error_msg 用稳定英文 key）、user_id、mid、m2。

**特殊说明**：前端兜底超时上报的 `timeout` 与服务端真值返回的 `timeout` 通过 error_code 区分。

#### 重新生成

**触发时机**：用户在失败卡片点击「重新生成」并通过所有前置判定后。

**字段取值**：key=`namivideo_clothing_tryon`、action=`click`、attr=`clothing_tryon_page`、ext=`ct_result`、type=`click_retry`、task_id（旧）、ext2（新 task_id）、user_id、mid、m2。

**特殊说明**：旧任务被新任务原位替换，列表去重以 superseded_by 为依据；下游报表按 ext2 串联重生链路。

#### 浮层筛选变更

**触发时机**：用户在模特选择浮层切换筛选器选项时。300ms 防抖，仅上报最后一次。

**字段取值**：key=`namivideo_clothing_tryon`、action=`click`、attr=`clothing_tryon_page`、ext=`ct_model_overlay`、type=`filter_model`、ext2=`{维度}:{值}`（如 `gender:female`、`age:young_adult`、`body_type:slim`）、user_id、mid、m2。

**特殊说明**：ext2 格式为 `{筛选维度英文key}:{选中值英文key}`，多维度筛选时每次变更上报当次变更的单维度。

### 11.3 本 PRD 新增枚举


| 字段                 | 合规取值                                                                                                                                                                                                                                                                                                                                                                               | 违例取值                |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| mannequin_id（随机模特） | `random_female` / `random_male`                                                                                                                                                                                                                                                                                                                                                    | `随机女模特` / `随机男模特`   |
| mannequin_id（精选模特） | 云控下发的英文 snake_case ID                                                                                                                                                                                                                                                                                                                                                              | 中文模特名               |
| ext                | `ct_upload` / `ct_model_grid` / `ct_model_overlay` / `ct_params` / `ct_submit` / `ct_result` / `ct_history` / `ct_guide`                                                                                                                                                                                                                                                           | 中文等                 |
| type               | `click_upload_clothing` / `upload_clothing` / `click_delete_clothing` / `click_model` / `click_view_more` / `filter_model` / `select_model` / `click_usage_guide` / `click_params` / `change_param` / `click_submit` / `submit_task` / `task_success` / `task_fail` / `click_retry` / `click_reedit` / `confirm_delete` / `download_work` / `click_preview` / `click_history_item` | 中文等                 |
| error_msg          | `timeout` / `censored` / `model_unavailable` / `upload_decode_fail` / `quota_exhausted`                                                                                                                                                                                                                                                                                            | 中文                  |
| 筛选维度（ext2 前缀）      | `gender` / `age` / `body_type`                                                                                                                                                                                                                                                                                                                                                     | `性别` / `年龄` / `身材`  |
| 参数维度（ext2 前缀）      | `ratio` / `resolution` / `count` / `real_ratio`                                                                                                                                                                                                                                                                                                                                    | `比例` / `分辨率` / `数量` |
| 比例取值（ext2 后缀）      | `adaptive` / `16:9` / `9:16` / `3:4` / `4:3` / `1:1`（与 §6.1 `generation.params.ratios` 严格对齐）                                                                                                                                                                                                                                                                                       | `自适应` / `横屏`        |


> 以上新增 ext / type 值待回流到 `_global-tracking-conventions.md` §3.3 / §3.4（见 §10 C2）。

---

## 12. 自检清单


| 序号  | 检查项                                                       | 状态   |
| --- | --------------------------------------------------------- | ---- |
| 1   | 产品名统一使用「纳米P视频」；技术标识使用 `namivideo`                         | PASS |
| 2   | 无密钥 / token / 内部链接 token / 接口签名等禁止内联内容                    | PASS |
| 3   | 密度达标：每行承载判断/数据/约束/状态之一；20 行窗口内占位行 ≤ 1；无套话黑名单词             | PASS |
| 4   | 规范版本号对齐：所有内联锚点版本号与规范文件底部一致（异常 v0.7、埋点 v1.0）               | PASS |
| 5   | AC 可测：每条验收标准自解可验证（含触发/判定/反馈）                              | PASS |
| 6   | 埋点章节四小节齐全：11.0（6 子段）/ 11.1（9 列清单）/ 11.2（散文详情）/ 11.3（新增枚举） | PASS |
| 7   | 去 ADR 化：PRD 正文、元信息表、附录、变更历史均不含 ADR 编号或链接                  | PASS |


---

## 13. 变更历史


| 日期         | 版本   | 变更内容                                                                                                                                    | 作者  |
| ---------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------- | --- |
| 2026-05-31 | v0.1 | 初版：覆盖服装上传、模特选择（外层网格 + 浮层三维筛选）、生成参数面板、任务三态流转、全屏结果预览、历史记录；模特外层替换规则（浮层选中→插入位置3→右移挤出）；云控数据模型与三级降级；按异常 v0.7 / 埋点 v1.0 内联规范                   | 李默  |
| 2026-05-31 | v0.2 | 新增 §3 预设提示词与图片组装子节（图片槽位映射规则：@图片1=模特图、@图片2-N=服装图）；§4 新增 R11 图片槽位映射固定；§6.1 云控 generation 新增 prompt_template；§6.4 降级表新增 prompt_template 兜底 | 李默  |
| 2026-05-31 | v0.3 | 占位符语义化重构：模特图改为接口固定位（参考图列表第 1 张），不再用 `@图片1` 占位；服装图占位符从 `@图片2-N` 改为 `{{CLOTHING_IMAGES}}`，系统按上传顺序展开；R11 规则同步更新                            | 李默  |
| 2026-05-31 | v0.4 | 新增权益卡点与收银台传参：§3 立即生成关联影响追加权益卡点 ID `clothing_tryon` 定义及收银台 `position/feature/flat` 传参表；§4 新增 R12；§10 新增 C10（中台注册）、C11（feature 枚举回流）；§11 埋点补注收银台归因透传 | 李默  |
| 2026-06-01 | v0.5 | 参数独立云控：比例/分辨率/数量/上传上限/积分定价从 `image_model_list` 继承改为本工具云控 `generation.params` + `generation.cost` 独立配置；§6.1 JSON 扩展 params/cost 结构；§6.2 字段表新增 7 行；§6.4 降级表新增 params/cost 兜底；§4 R6/R12 定价数据源同步修正；prompt_template 补回 `@图片1` 固定标记 | 李默  |
| 2026-06-04 | v0.6 | 参考图传参规则反转：模特图从参考图列表第 1 张挪到末位（第 N+1 张），用户上传的服装图占据前 N 位，UI 编号「图片 1 / 图片 2 / …」与 API 位置完全一致，消除编号错位的用户认知断层；模板中新增 `{{MODEL_REF}}` 占位符（动态展开为 `@图片{N+1}`），取代原 `@图片1` 硬编码；§3 参考图传参规则表 / 行为逻辑 / 约束规则、§4 R11、§6.1 prompt_template 与注释段、§6.2 字段表 prompt_template 行同步重写 | 李默  |
| 2026-06-04 | v0.7 | 自适应实现机制细化 + 提交接口契约入文：新增 §6.5「提交接口契约」（请求体顶层 / kwargs / parameters 三张子字段表 + 最贴近比例匹配算法 + 自适应链路完整示例 + 异常降级）；§3 生成参数面板比例行为段改写为「前端匹配 + real_ratio override」；§4 R5 重写为前端匹配链路；§9 验收 #6 扩写真值校验点；§11.1 任务提交补 ext2 真值字段（含 `real_ratio`），§11.3 比例取值枚举收敛到 6 项与 §6.1 对齐 + 参数维度追加 `real_ratio`；§10 新增 C12（mode 字段待后端确认） | 李默  |
