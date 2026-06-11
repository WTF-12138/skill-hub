# 图片翻译 PRD

**TL;DR**：纳米P视频「图片翻译」工具是创作工具聚合页下的子工具，面向电商创作者提供商品图片文字翻译能力——上传 1 张商品图、多选目标语言（支持 11 种语言，云控可扩展），一键生成本地化版本图片。每种语言独立生成一张翻译结果，子任务独立流转。语言列表、积分定价、提示词模板全部云控下发（云控 key `namivideo_image_translate`），三级降级保障可用性。

---

## 1. 核心场景

电商创作者从创作工具聚合页点击「图片翻译」卡片进入本页，左栏停在初始态——上传区为虚线空框（占位文案「上传 需要翻译的图片」），目标语言区默认选中「中文（简体）」，右栏展示引导 Hero（标题「一键翻译商品主图、A+页面，轻松实现商品本地化」+ 原图→处理后对比示例）。

创作者上传 1 张商品图后，在目标语言网格中勾选一种或多种目标语言（支持多选）；点击参数设置图标可选择清晰度（1K / 2K / 4K，默认 2K）；确认积分预估后点「立即生成」，前端按语言并发提交 N 个独立子任务，通过登录/会员/积分/并发判定链后提交，右栏切换到结果区，顶部出现生成中卡片。本工具 UI 不展示比例选择控件，前端按源图宽高比自动匹配 `real_ratio`，请求体 `parameters.ratio` 固定 `"adaptive"`、`kwargs.real_ratio` 始终携带（接口契约同服装上身 §6.5），由服务端解析像素分辨率。

任务成功后创作者在结果区查看各语言对应的翻译结果图，点击进入全屏预览（左「原图」右「翻译图」+ 按语言分页切换），可下载带品牌水印的成品图；任务失败时可选「重新生成」（原参数直接重试）或「重新编辑」（回填左栏修改后再提交）。

---

## 2. 范围

### 本期包含

- 左栏操作面板：图片上传（单张）、目标语言多选网格、生成参数面板、立即生成与积分预估
- 右栏结果区：引导态 Hero、任务卡片列表（生成中/成功/失败三态）、历史记录侧边栏、全屏结果预览
- 任务状态机（待提交 → 生成中 → 成功/失败 → 已删除）
- 云控数据模型、三级降级策略、字段级降级
- 提交判定链（登录 → 会员 → 积分 → 并发）
- 积分预扣与退还（按语言粒度）
- 使用指南入口

### 本期不含

- 批量上传（多张源图同时翻译）
- 源语言自动检测
- 翻译结果人工校对/编辑
- 翻译记忆库/术语管理

---

## 3. 核心功能详情

### [一级] 左栏操作面板

- **场景描述**：用户在此完成图片上传、目标语言选择、提交生成的完整创作流程。
- **准入条件**：从创作工具聚合页点击「图片翻译」卡片进入，或通过直接 URL 访问。
- **核心业务逻辑**：左栏承载两大输入（源图 + 目标语言）和一个提交动作；源图为必填，目标语言有默认选中（中文简体）。

#### [二级] 图片上传区

**行为逻辑**

- 空态显示虚线方框，框内文案「上传 需要翻译的图片」；点击与拖拽两种入口同时可用。
- 上传后，展示缩略图预览卡片；支持替换（点击重新上传）和删除（点击卡片上的关闭按钮移除）。
- 每次任务仅支持 1 张源图——删除后回到空态，可重新上传。

**约束规则**

- 单张文件类型、大小上限、长边像素上限沿用全局统一图片上传约束，本工具不单独配置。
- 源图为生成必填项：未上传时「立即生成」按钮置灰不可点击。

**异常处理**


| 触发场景     | 形式             | 文案                       | 操作   | 来源                                                       |
| -------- | -------------- | ------------------------ | ---- | -------------------------------------------------------- |
| 上传文件格式不符 | Toast          | `请上传 JPG、PNG、WEBP 格式的文件` | 无    | `_global-exception-conventions.md` §2.4｜v0.7             |
| 上传文件大小超限 | Toast          | `文件大小需小于 {N}M`           | 无    | `_global-exception-conventions.md` §2.4｜v0.7             |
| 上传过程网络中断 | Inline 占位 + 重试 | `加载失败，请点击重试`             | 「重试」 | `_global-exception-conventions.md` §2.1｜v0.7             |
| 上传图片解码失败 | Toast          | `图片解析失败，请重新上传`           | 无    | 本 PRD 新增 `image_translate_material_decode_fail`，待回流 §2.4 |


**关联影响**

- 源图有无驱动「立即生成」按钮可用性重算（见 §4 R1）。
- 源图上传/替换联动积分预估刷新。

---

#### [二级] 目标语言选择区

**行为逻辑**

- 标题行「选择目标语言（支持多选）」。
- 2 列 N 行网格布局，每个单元格为一种语言选项。
- 语言列表、展示顺序由云控 `languages` 数组下发，按 `sort_weight` 降序排列；`status != active` 的不展示。
- 默认选中状态由各语言的 `default_selected` 字段控制（设计稿默认选中「中文（简体）」）。
- 多选行为：点击未选中语言 → 选中（加入选择集）；点击已选中语言 → 取消选中（从选择集移除）。
- 至少保留 1 种语言处于选中态：取消选中最后一种语言时阻止操作并 Toast 提示。

**约束规则**

- 语言列表、展示名、排序权重、默认选中状态全部由云控下发，前端不硬编码语言名称或排序。
- 最小选中数量：1（取消最后一种时阻止）。
- 最大选中数量：由云控 `generation.params.max_language_count` 控制；达上限后继续选中时 Toast 提示。
- 选中状态在会话内保持；页面刷新后重置为云控默认选中项。

**异常处理**


| 触发场景            | 形式   | 文案                            | 操作  | 来源                                           |
| --------------- | ---- | ----------------------------- | --- | -------------------------------------------- |
| 语言列表云控拉取失败      | 静默降级 | 使用本地缓存兜底；缓存为空时使用硬编码默认语言列表     | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |
| 取消选中最后一种语言      | Toast | `请至少选择一种目标语言`                 | 无   | 本 PRD 新增 `image_translate_min_language`       |
| 选中语言数量达到上限后继续选中 | Toast | `最多选择 {N} 种目标语言`              | 无   | 本 PRD 新增 `image_translate_max_language`       |


**关联影响**

- 语言选中数量变化驱动积分预估刷新（积分 = 单张积分 × 选中语言数，单张积分查 member_type × resolution 定价矩阵）。
- 语言选中数量变化驱动「立即生成」按钮可用性重算（见 §4 R1）。
- 埋点 `语言选中` / `语言取消`（§11）。

---

#### [二级] 生成参数面板

**行为逻辑**

- 由「立即生成」按钮右侧的设置图标触发打开，浮层形态；点击外部区域或关闭按钮收起。
- **选择清晰度**：读取云控 `generation.params.resolutions`，展示清晰度档位选项（1K / 2K / 4K）；单选，默认 2K。
- 清晰度变化即时更新底部积分预估值。
- 面板打开期间，用户仍可操作左栏其他区域（非模态）。

**比例自动匹配（不暴露给用户）**

- 本工具 UI 不展示比例选择控件，接口层 `parameters.ratio` 固定为 `"adaptive"`，始终携带 `kwargs.real_ratio`（前端按用户原图匹配出的最贴近标准比例）。接口契约同服装上身 §6.5。
- 前端在源图上传成功后 `<img onload>` 读取 `naturalWidth / naturalHeight` 计算源图宽高比 `r_src`。
- 从云控 `generation.params.ratios`（排除 `adaptive`）逐项解析为浮点 `r_i`，取 `|r_src - r_i|` 最小者作为 `real_ratio`；并列时取数组中索引更小者。
- 匹配结果仅用于填充请求体 `kwargs.real_ratio`，前端不向用户展示比例信息，也不计算像素分辨率。
- 服务端根据 `parameters.ratio="adaptive"` + `parameters.resolution=<用户选清晰度>` + `kwargs.real_ratio=<匹配比例>` 解析出实际像素分辨率。
- 源图替换时重新匹配。

**约束规则**

- 清晰度选项、默认值从本工具云控 `namivideo_image_translate.generation.params.resolutions` 读取，运营调整后实时生效，无需前端发版。
- 标准比例列表从本工具云控 `generation.params.ratios` 读取（与服装上身同名同结构，本工具仅用于前端匹配，不暴露 UI）。
- 兜底默认值：若云控拉取失败，使用硬编码默认参数（见 §6.4）。

**异常处理**


| 触发场景       | 形式   | 文案                      | 操作  | 来源                                           |
| ---------- | ---- | ----------------------- | --- | -------------------------------------------- |
| 参数配置云控拉取失败 | 静默降级 | 使用本地缓存兜底；缓存为空时使用硬编码默认参数 | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |


**关联影响**

- 清晰度变化联动积分预估刷新（积分 = 单张积分 × 选中语言数，单张积分查 member_type × resolution 定价矩阵）。
- 埋点 `参数面板打开` / `参数变更`（§11）。

---

#### [二级] 立即生成与积分预估

**行为逻辑**

- 底部常驻「立即生成」按钮 + 右侧参数设置图标。
- 按钮下方展示「预估消耗 [积分图标]{N}」；预估值 = 单张积分（查 member_type × resolution 定价矩阵）× 选中语言数，由接口返回，本地不计算。
- 点击按钮按以下顺序串行判定：**登录态** → **会员档位**（仅当命中会员限制时）→ **积分余额** → **任务并发上限** → **提交**。任一前置失败立即拦截，不继续后续判定。
- 提交成功后右栏从引导态切换到结果区（首次提交）或在结果区顶部插入新任务卡片（非首次），左栏草稿保留不清空。

**约束规则**

- 按钮亮态条件：源图已上传 AND 至少 1 种目标语言处于选中态。
- 防抖 300ms：连续点击仅生效第一次。
- 预估积分接口失败时按钮保持可点击，提交时由服务端返回真值并按余额判定处理。
- 同一用户并发任务上限沿用全局统一配置。

**异常处理**


| 触发场景      | 形式    | 文案                 | 操作          | 来源                                                     |
| --------- | ----- | ------------------ | ----------- | ------------------------------------------------------ |
| 未登录点击提交   | Modal | `请先登录后使用`          | 「立即登录」「取消」  | `_global-exception-conventions.md` §2.2｜v0.7           |
| 登录态过期     | Modal | `登录已过期，请重新登录`      | 「重新登录」「取消」  | `_global-exception-conventions.md` §2.2｜v0.7           |
| 命中会员限制    | Modal | `该功能为会员专享，开通后即可使用` | 「开通会员」「再看看」 | `_global-exception-conventions.md` §2.3｜v0.7           |
| 积分余额不足    | Modal | `积分余额不足，请充值后继续`    | 「立即充值」「取消」  | `_global-exception-conventions.md` §2.6｜v0.7           |
| 提交时未上传源图  | Toast | `请先上传需要翻译的图片`      | 无           | 本 PRD 新增 `image_translate_submit_no_image`，待回流 §2.4    |
| 提交时未选中语言  | Toast | `请至少选择一种目标语言`      | 无           | 本 PRD 新增 `image_translate_submit_no_language`，待回流 §2.4 |
| 任务并发上限    | Toast | `任务进行中，请稍候`        | 无           | `_global-exception-conventions.md` §2.5｜v0.7           |
| 提交请求失败    | Toast | `网络异常，请稍后重试`       | 无           | `_global-exception-conventions.md` §2.1｜v0.7           |
| 上游模型服务不可用 | Toast | `服务繁忙，请稍后重试`       | 无           | `_global-exception-conventions.md` §2.7｜v0.7           |


**关联影响**

- 登录/会员/积分拦截成功返回后自动恢复用户原提交动作（与图片生成 §3.6 同口径）。
- 积分胶囊数据契约：订阅会员 CTA 为「充值」，非订阅会员 CTA 为「升级」。

**权益卡点定义**

本工具在会员中台注册一个权益卡点，用于 SDK 鉴权入参和中台侧数据统计。

| 权益项名称 | 权益卡点 ID | 权益卡点名称 | 使用规则类型 | 说明 |
|---|---|---|---|---|
| 创作工具-图片翻译 | `image_translate` | 图片翻译 | 积分商品付费 | 所有会员等级（基础/标准/高级）共用此卡点 ID；前端提交鉴权时传给 SDK；积分数从本工具云控 `generation.cost` 读取 |

**收银台拉起传参**

拉起收银台 iframe 时透传 `position` / `feature` / `flat` 三字段（定义见 membership-v2 §5.5），遵循「`feature` 跟着用户当前所在业务页走，不跟按钮语义走」原则。

| 场景 | position | feature | flat |
|---|---|---|---|
| 图片翻译页点「立即生成」触发会员/余额拦截 | `gen_submit` | `image_translate` | `""` |
| 图片翻译页点顶栏胶囊 | `nav_capsule` | `image_translate` | `""` |
| 图片翻译页点积分明细面板 CTA | `nav_panel_cta` | `image_translate` | `""` |
| 图片翻译页重新生成时积分不足 | `gen_submit` | `image_translate` | `retry` |

---

#### [二级] 接口传参规则

本工具不向用户暴露提示词输入框，由系统预设提示词模板驱动翻译模型。

**行为逻辑**

- 前端提交时将源图作为参考图传入，选中的目标语言代码列表作为参数传入。
- 提示词模板由云控 `generation.prompt_template` 下发；模板中包含变量占位符 `{{TARGET_LANGUAGES}}`（系统提交时展开为用户选中的目标语言列表）。
- 用户无法感知或编辑提示词内容；前端不展示提示词。

**约束规则**

- `{{TARGET_LANGUAGES}}` 为唯一的变量占位符，系统按选中语言的 `label` 展开，逗号分隔。
- 模板缺失时降级到硬编码兜底模板（§6.4），功能不中断。
- 运营调整模板后通过云控下发即时生效，无需前端发版。

---

#### [二级] 使用指南入口


| 触发            | 行为                                           | 约束              | 异常  |
| ------------- | -------------------------------------------- | --------------- | --- |
| 点击标题行「使用指南」图标 | 打开使用指南页面（URL 由云控 `usage_guide_url` 下发），新窗口跳转 | URL 为空或缺失时隐藏该入口 | 无   |


---

### [一级] 右栏结果区

- **场景描述**：用户在此查看生成任务进度、浏览各语言翻译结果、进入全屏预览、管理历史任务。
- **准入条件**：页面加载即渲染（初始为引导态或结果态，取决于是否有已提交任务）。
- **核心业务逻辑**：承接任务三态（生成中/成功/失败）展示、全屏预览、历史快速导航。

#### [二级] 引导态（Hero）

**行为逻辑**

- 当前会话无已提交任务时展示引导态：标题「一键翻译商品主图、A+页面，轻松实现商品本地化」+ 原图→处理后对比示例图（中文商品图 → 英文翻译后商品图）。
- 用户提交第一个生成任务后，引导态永久切换为结果区（当前会话内不回退）。

**约束规则**

- 引导态到结果区的切换时机：任务通过所有前置判定并成功提交时，不是上传源图时。
- 引导区的示例图/文案由设计稿直接定义，不走云控。

---

#### [二级] 任务卡片列表

**行为逻辑**

- 每次提交成功在列表顶部插入新任务卡片；新任务排在最上方。
- 卡片头信息行：「原图:」+ 源图缩略图 + 目标语言标签列表（如「EN」「RU」「TH」）+ 生成时间戳 + 「...」操作菜单。
- 生成中态：卡片内按所选语言数量展示并列加载占位；每种语言独立展示进度。
- 成功态：按语言并列展示翻译结果缩略图，每张标注对应语言；点击任一结果图进入全屏预览。
- 失败态：卡片展示失败摘要 + 两个 CTA：「重新生成」「重新编辑」。
- 「...」菜单：「删除」（弹出二次确认 Modal）。
- 服务端推送或前端轮询任一感知到完成，卡片从生成中切换到成功态或失败态。

**约束规则**

- 同一 task_id 下每种语言为一个独立子任务，可单独成功、单独失败，不互相影响。
- 用户在生成中态可关闭页面/切走，回来后任务卡片状态以最新接口为准。
- 「重新生成」：以原任务的源图 + 语言选择直接发起新任务；新任务回写 `superseded_by = 旧 task_id`，旧卡片在列表中被新卡片替换。
- 「重新编辑」：以原任务源图 + 语言选择回填左栏草稿，不自动提交；若当前草稿非空，先二次确认再覆盖。
- 删除二次确认文案：`删除后无法恢复，是否继续？`，主按钮「删除」次按钮「取消」；删除后任务卡片立即移除。

**异常处理**


| 触发场景             | 形式          | 文案                                     | 操作         | 来源                                           |
| ---------------- | ----------- | -------------------------------------- | ---------- | -------------------------------------------- |
| 任务处理超时（沿用全局超时阈值） | Inline 卡片占位 | `任务处理超时，请刷新后查看结果`                      | 「刷新」       | `_global-exception-conventions.md` §2.8｜v0.7 |
| 轮询接口失败           | 静默纠偏        | 切下一周期；连续 N 次失败后展示 Inline 文案            | 「刷新」       | `_global-exception-conventions.md` §2.8｜v0.7 |
| 内容审核未通过          | Inline 失败摘要 | `内容未通过审核，请调整后重试`                       | 「重新编辑」     | `_global-exception-conventions.md` §2.7｜v0.7 |
| 重新生成时积分不足        | Modal       | `积分余额不足，请充值后继续`                        | 「立即充值」「取消」 | `_global-exception-conventions.md` §2.6｜v0.7 |
| 删除请求失败           | Toast       | `网络异常，请稍后重试`                           | 无          | `_global-exception-conventions.md` §2.1｜v0.7 |
| 结果图加载失败          | 静默降级        | 卡片缩略图回退到灰色占位，全屏预览内 Inline `加载失败，请点击重试` | 「重试」       | `_global-exception-conventions.md` §2.1 / §2.3｜v0.7 |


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
- 左侧展示「原图」（上传的源图），右侧展示「翻译图」（对应语言的翻译结果图）。
- 底部居中分页器「< 1/N >」：同一任务多种语言的结果可左右切换，N = 该任务成功的语言数。
- 右侧纵向缩略图条：展示同一任务的所有语言结果图，当前查看图高亮标识，可直接点击跳转。
- 关闭按钮位于右上角，关闭后返回任务卡片列表，保留滚动位置。

**约束规则**

- 分页器 N = 该任务中成功子任务（语言）的数量；失败的语言不出现在预览中。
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
| R1  | 源图为必填，语言至少选一     | 上传 1 张源图 + 至少选中 1 种目标语言才可提交                                                                                                                                    |
| R2  | 语言多选             | 支持同时选中多种目标语言；最小 1 种（取消最后一种阻止），最大由云控 `max_language_count` 控制                                                                                                    |
| R3  | 默认语言云控           | 默认选中项由各语言 `default_selected` 字段控制；设计稿默认选中「中文（简体）」                                                                                                               |
| R4  | 每语言独立子任务         | 每种选中语言生成一个独立子任务，可单独成功、单独失败，不互相影响                                                                                                                               |
| R5  | 积分 = 单张积分 × 语言数  | 单张积分从本工具云控 `generation.cost` 读取（member_type × resolution 二维定价矩阵），总积分 = 单张积分 × 选中语言数；运营可按工具独立调价                                                                  |
| R6  | 积分预扣与退还          | 服务端在任务受理后按总积分预扣；子任务（语言）失败按比例退还；用户主动删除生成中任务全额退还；超时全额退还；审核未通过全额退还；退还到账后积分胶囊自动刷新，不弹 Toast                                                                      |
| R7  | 提交判定链            | 登录态 → 会员（如命中会员限制）→ 积分余额 → 并发上限 → 提交；前序失败即拦截不继续                                                                                                                 |
| R8  | 草稿保持             | 左栏草稿（源图 + 选中语言）在会话内保持；刷新页面后草稿丢失（本期不做持久化）                                                                                                                       |
| R9  | 下载带品牌水印          | 下载产物带品牌水印，不可去除；下载行为不消耗积分                                                                                                                                       |
| R10 | superseded_by 去重 | 失败任务被「重新生成」后，旧卡片被新卡片替换；历史链路通过 superseded_by 追溯                                                                                                                 |
| R11 | 权益卡点与收银台传参       | 本工具权益卡点 ID = `image_translate`，对应中台权益项「创作工具-图片翻译」，所有会员等级均为「积分商品付费」规则；拉起收银台时 `feature=image_translate`、`position` 按实际触发位置取值（`gen_submit` / `nav_capsule` / `nav_panel_cta`）；积分数从本工具云控 `generation.cost` 读取 |
| R12 | 比例自动匹配 = 前端匹配最贴近比例 | 本工具 UI 不展示比例选择，接口层 `parameters.ratio` 固定为 `"adaptive"`、始终携带 `kwargs.real_ratio`（与服装上身 §6.5 同构）。前端按用户上传源图 `naturalWidth / naturalHeight` 计算 `r_src`，从云控 `generation.params.ratios`（排除 `adaptive`）取 `|r_src - r_i|` 最小项作为 `real_ratio`；并列时取数组中索引更小者。比例信息不向用户展示，服务端据 `ratio` + `resolution` + `real_ratio` 解析像素分辨率（接口契约见 §6.5） |


---

## 5. 全局通用逻辑（仅列偏差项）


| 通用逻辑                     | 本页偏差                                          |
| ------------------------ | --------------------------------------------- |
| 云控配置拉取失败时区块隐藏（§2.7｜v0.7） | 本页不隐藏——降级到硬编码兜底数据。原因：此页是创作工具核心入口，隐藏 = 用户无法使用工具 |
| 引导态到结果区切换不可逆             | 首次提交任务后右栏永久切换到结果区，当前会话内不回退到引导态                |


其余通用逻辑（顶导行为、登录态差异、Toast 形式/时长、防抖 300ms 等）均沿用全局规范，不复述。

---

## 6. 云控数据模型与降级策略

### 6.1 云控 key 与数据结构

**顶层云控 key**：`namivideo_image_translate`

```json
{
  "languages": [
    {"lang_code": "zh_cn", "label": "中文（简体）", "default_selected": true, "sort_weight": 100, "status": "active"},
    {"lang_code": "en", "label": "英语", "default_selected": false, "sort_weight": 90, "status": "active"},
    {"lang_code": "ru", "label": "俄语", "default_selected": false, "sort_weight": 80, "status": "active"},
    {"lang_code": "vi", "label": "越南语", "default_selected": false, "sort_weight": 70, "status": "active"},
    {"lang_code": "th", "label": "泰语", "default_selected": false, "sort_weight": 60, "status": "active"},
    {"lang_code": "ms", "label": "马来语", "default_selected": false, "sort_weight": 50, "status": "active"},
    {"lang_code": "es", "label": "西班牙语", "default_selected": false, "sort_weight": 40, "status": "active"},
    {"lang_code": "id", "label": "印尼语", "default_selected": false, "sort_weight": 30, "status": "active"},
    {"lang_code": "ko", "label": "韩语", "default_selected": false, "sort_weight": 20, "status": "active"},
    {"lang_code": "zh_tw", "label": "中文（繁体）", "default_selected": false, "sort_weight": 15, "status": "active"},
    {"lang_code": "ja", "label": "日语", "default_selected": false, "sort_weight": 10, "status": "active"}
  ],
  "generation": {
    "model_id": "nami-image-translate-1",
    "prompt_template": "将图片中的所有文字内容精确翻译为 {{TARGET_LANGUAGES}}，保持原始设计布局、字体风格、颜色方案和图片元素完全不变。\n要求：\n1. 准确翻译所有可见文字，包括标题、正文、标签、按钮文案、水印文字\n2. 翻译后的文字自然融入原始设计，字体大小与排版随目标语言自适应调整\n3. 保留原图的所有非文字元素：商品图片、背景、装饰、图标、Logo\n4. 译文符合目标语言的本地化表达习惯，非逐字直译\n5. 输出图片分辨率、色彩、清晰度与原图一致\n禁止出现：文字残留、文字重叠、背景破损、设计元素丢失、翻译遗漏、模糊、伪影、排版错位",
    "params": {
      "max_language_count": 11,
      "resolutions": [
        {"value": "1k", "label": "1K"},
        {"value": "2k", "label": "2K", "default": true},
        {"value": "4k", "label": "4K"}
      ],
      "ratios": [
        {"value": "adaptive", "label": "自适应"},
        {"value": "16:9", "label": "16:9"},
        {"value": "9:16", "label": "9:16"},
        {"value": "1:1", "label": "1:1"},
        {"value": "3:4", "label": "3:4"},
        {"value": "4:3", "label": "4:3"},
        {"value": "3:2", "label": "3:2"},
        {"value": "2:3", "label": "2:3"},
        {"value": "5:4", "label": "5:4"},
        {"value": "4:5", "label": "4:5"},
        {"value": "21:9", "label": "21:9"},
        {"value": "9:21", "label": "9:21"},
        {"value": "1:2", "label": "1:2"},
        {"value": "2:1", "label": "2:1"}
      ]
    },
    "cost": {
      "basic":    {"1k": 4, "2k": 8, "4k": 16},
      "standard": {"1k": 4, "2k": 8, "4k": 16},
      "advanced": {"1k": 4, "2k": 8, "4k": 16}
    }
  },
  "usage_guide_url": "https://help.example.com/image-translate"
}
```

> 以上 `languages` 列表为设计稿 11 种语言的初始配置；运营可通过云控新增/删除/调序语言。`generation.model_id` 引用全局 `image_model_list` 中的模型标识，用于标记接口调用通道。`generation.prompt_template` 包含 `{{TARGET_LANGUAGES}}` 变量占位符，系统提交时展开为用户选中的目标语言列表（逗号分隔）。`generation.params.resolutions` 定义清晰度选项集（与服装上身同构）。`generation.params.ratios` 列出系统支持的标准比例（含 `adaptive`），与服装上身同名同结构；本工具 UI 不展示比例选择，前端按用户原图宽高比从中匹配 `real_ratio`（提交契约见 §6.5），不向用户展示该列表。`generation.cost` 按 member_type × resolution 二维定价，值 = 单种语言单张图的积分数；总积分 = 单张积分 × 选中语言数。

### 6.2 字段说明


| 字段                                 | 类型       | 必填  | 说明                                                                      |
| ---------------------------------- | -------- | --- | ----------------------------------------------------------------------- |
| `languages[].lang_code`            | string   | 是   | 语言唯一标识，英文 snake_case（如 `zh_cn`、`en`、`ja`）                               |
| `languages[].label`                | string   | 是   | 语言展示名                                                                   |
| `languages[].default_selected`     | boolean  | 否   | 默认选中标记；缺省 = false                                                       |
| `languages[].sort_weight`          | int      | 是   | 排序权重，降序展示                                                               |
| `languages[].status`               | enum     | 是   | `active` / `inactive`；`inactive` 不展示                                     |
| `generation.model_id`              | string   | 是   | 引用 `image_model_list` 中的模型标识；仅标记接口调用通道                                  |
| `generation.prompt_template`       | string   | 是   | 预设提示词模板；包含 `{{TARGET_LANGUAGES}}` 变量占位符（系统提交时展开为用户选中的目标语言列表，逗号分隔）       |
| `generation.params.max_language_count` | int  | 是   | 单次最大可选语言数                                                               |
| `generation.params.resolutions[]`  | object[] | 是   | 清晰度选项列表；每项含 `value`（接口入参）、`label`（展示名）、`default`（可选布尔，标记默认选中）           |
| `generation.params.ratios[]`       | object[] | 是   | 标准比例列表（含 `adaptive`），与服装上身同名同结构；每项含 `value`（接口入参 / 匹配键）、`label`（展示名，本工具仅日志/埋点用）。本工具 UI 不展示该列表，前端按用户原图宽高比从中（排除 `adaptive`）匹配 `real_ratio` |
| `generation.cost`                  | object   | 是   | 积分定价矩阵；一级 key = member_type（`basic`/`standard`/`advanced`），二级 key = resolution value；值 = 单种语言单张积分数 |
| `usage_guide_url`                  | string   | 否   | 使用指南 URL；缺失时隐藏入口                                                        |


### 6.3 三级降级策略


| 层级       | 条件             | 行为                    |
| -------- | -------------- | --------------------- |
| L1 云控成功  | 接口正常返回         | 渲染云控数据 + 写入本地缓存       |
| L2 缓存兜底  | 云控拉取失败 + 本地有缓存 | 渲染缓存数据，后台静默重试云控；用户无感知 |
| L3 硬编码兜底 | 云控拉取失败 + 无本地缓存 | 渲染硬编码种子数据             |


**硬编码兜底要点**：语言列表取设计稿中的 11 种语言；翻译模型兜底 `nami-image-translate-1`；max_language_count 兜底 11；默认选中 `zh_cn`；清晰度兜底 1K / 2K / 4K（默认 2K）；比例列表兜底为 `["adaptive","16:9","9:16","1:1","3:4","4:3"]`（用于前端匹配 `real_ratio`，UI 不展示）；定价兜底为 1K=4/2K=8/4K=16 积分/语言；提示词模板兜底为 §6.1 JSON 中的完整示例文案。

### 6.4 字段级降级


| 缺失字段                                                 | 降级行为                                                |
| ---------------------------------------------------- | --------------------------------------------------- |
| `languages[].label`                                  | 该语言选项隐藏                                             |
| `languages` 数组为空                                     | 降级到硬编码 11 种语言列表                                     |
| `generation.model_id` 对应的模型在 `image_model_list` 中不存在 | 降级到 `image_model_list` 第一个模型并上报告警                   |
| `generation.prompt_template` 缺失                      | 降级到硬编码兜底模板（§6.1 JSON 示例中的完整模板）并上报告警；功能不中断           |
| `generation.params.max_language_count` 缺失             | 降级到 11                                               |
| `generation.params.resolutions` 选项为空                  | 降级到硬编码 `["1k","2k","4k"]`，默认 2K                      |
| `generation.params.ratios` 选项为空（排除 `adaptive` 后）       | 降级到硬编码 `["16:9","9:16","1:1","3:4","4:3"]` 并上报告警；用于前端匹配 `real_ratio` |
| `generation.cost` 缺失                                 | 积分预估展示「--」；提交时由服务端实时返回真值并按余额判定处理                    |
| `usage_guide_url` 为空                                 | 使用指南入口隐藏                                            |


### 6.5 提交接口契约

**接口**：`POST /api/visual/image/generate`（与图片生成工具、服装上身共用同一通道）

**子任务拆分原则**：本工具每种目标语言独立提交一次（独立的 `task_id`），同一批多语言任务在前端共享一次提交动作；每个请求体仅 `prompt` 中的 `{{TARGET_LANGUAGES}}` 不同，`real_ratio` / `resolution` / `ratio` 三者相同（同一张源图）。

**请求体顶层字段**：

| 字段 | 类型 | 必填 | 取值规则 |
| --- | --- | --- | --- |
| `type` | string | 是 | 固定 `"image"` |
| `model` | string | 是 | 取 `generation.model_id`（兜底见 §6.4） |
| `prompt` | string | 是 | `generation.prompt_template` 经前端展开 `{{TARGET_LANGUAGES}}` 后的最终字符串；多语言提交时按语言分别展开为该子任务的单一目标语言 |
| `origin_prompt` | string | 是 | 同 `prompt`（本工具用户不可编辑模板，二者一致） |
| `mode` | string | 是 | `"image_edit"`（图生图；待 C9 与后端最终确认枚举值） |
| `generate_count` | int | 是 | 固定 `1`（每语言子任务产出 1 张） |
| `kwargs` | object | 是 | 见下表 |
| `parameters` | object | 是 | 见下表 |

**`kwargs` 子字段**：

| 字段 | 类型 | 必填 | 取值规则 |
| --- | --- | --- | --- |
| `tab_type` | string | 是 | 固定 `"image-edit"` |
| `is_show_prompt` | bool | 是 | 固定 `true` |
| `real_ratio` | string | 是 | **始终携带**（本工具 `parameters.ratio` 恒为 `"adaptive"`）；值为前端按用户上传源图 `naturalWidth / naturalHeight` 从 `generation.params.ratios`（排除 `adaptive`）匹配出的最贴近比例（如 `"9:16"`） |

**`parameters` 子字段**：

| 字段 | 类型 | 必填 | 取值规则 |
| --- | --- | --- | --- |
| `resolution` | string | 是 | 取用户参数面板「清晰度」选中值（`"1k"` / `"2k"` / `"4k"`） |
| `ratio` | string | 是 | **固定** `"adaptive"`（本工具 UI 不展示比例选择） |

**「最贴近比例」匹配算法**：

1. 取用户上传源图 `<img>` 节点 `naturalWidth / naturalHeight` 计算浮点 `r_src`；
2. 遍历 `generation.params.ratios` 排除 `adaptive` 后剩余项，把 `"W:H"` 解析为浮点 `r_i`；
3. 选 `|r_src - r_i|` 最小者；并列时取数组中索引更小者；
4. 源图替换 / 重新上传时重新匹配。

**自适应链路示例**（用户上传 1 张 9:16 竖图源图、参数选 2K、勾选 3 种语言：英语 / 日语 / 韩语）：

- `r_src = 0.5625`（前端按源图 `naturalWidth / naturalHeight` 计算）；候选 `{16:9=1.78, 9:16=0.5625, 3:4=0.75, 4:3=1.33, 1:1=1.0, ...}`；匹配 `9:16`；
- 前端按语言拆 3 个独立请求并发提交，第 1 个（英语）请求体关键字段：

```json
{
  "type": "image",
  "model": "nami-image-translate-1",
  "prompt": "将图片中的所有文字内容精确翻译为 英语，保持原始设计布局……",
  "origin_prompt": "<同 prompt>",
  "mode": "image_edit",
  "generate_count": 1,
  "kwargs": {"tab_type": "image-edit", "is_show_prompt": true, "real_ratio": "9:16"},
  "parameters": {"resolution": "2k", "ratio": "adaptive"}
}
```

- 第 2 / 3 个（日语 / 韩语）请求体除 `prompt` 中 `{{TARGET_LANGUAGES}}` 展开值不同外，其余字段完全相同。

**自适应路径异常处理**：

| 触发场景 | 行为 |
| --- | --- |
| 源图 `<img onload>` 未完成时用户即点提交 | 阻塞 100ms 等待 `onload`；仍失败则降级 `real_ratio="1:1"`（无原图比例信息时取方图） |
| `generation.params.ratios` 排除 `adaptive` 后为空 | 降级 `real_ratio="1:1"` 并上报告警 |
| 多语言并发提交中某子任务请求失败（接口级 4xx/5xx） | 仅该语言子任务失败，其他语言子任务不回滚；按 R6 退还该语言对应积分 |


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



| 状态  | 用户可见    | 可执行操作                   | 自动流转条件           |
| --- | ------- | ----------------------- | ---------------- |
| 待提交 | 是（左栏草稿） | 上传/替换/删除源图、选择/取消语言、提交 | —                |
| 生成中 | 是（右栏卡片） | 删除                      | 接口返回成功 / 失败 / 超时 |
| 成功  | 是（右栏卡片） | 下载 / 删除 / 全屏预览          | —                |
| 失败  | 是（右栏卡片） | 重新生成 / 重新编辑 / 删除        | —                |
| 已删除 | 否       | —                       | —                |


---

## 8. 异常与边界 Checklist

本表汇总跨节异常并补全十类边界；具体文案以 §3 内联表为权威，本表仅作回归索引。


| 类别   | 场景                               | 处理形式                | 锚点 / 本 PRD 新起 key                                                                          |
| ---- | -------------------------------- | ------------------- | ------------------------------------------------------------------------------------------ |
| 网络   | 上传中断 / 提交失败 / 列表拉取失败 / 下载失败      | Inline 重试 / Toast   | §2.1｜v0.7                                                                                  |
| 数据   | 结果图加载失败 / 语言列表为空                  | 空态 / 静默降级           | §2.3｜v0.7                                                                                  |
| 权限   | 未登录 / 登录过期 / 会员限制                | Modal               | §2.2 / §2.3｜v0.7                                                                           |
| 输入   | 文件格式 / 文件大小 / 无源图提交 / 无语言提交 / 图片解码失败 | Toast          | §2.4｜v0.7 + 本 PRD `image_translate_submit_no_image` `image_translate_submit_no_language` `image_translate_material_decode_fail` |
| 并发   | 防抖期内重复点击 / 任务并发上限                | 静默忽略 / Toast        | §2.5｜v0.7                                                                                  |
| 时序   | 任务超时 / 轮询失败                      | Inline 刷新 / 静默纠偏    | §2.8｜v0.7                                                                                  |
| 第三方  | 上游模型不可用 / 内容审核 / 语言配置拉取失败 / 参数配置拉取失败 | Toast / Modal / 静默降级 | §2.7｜v0.7                                                                                 |
| 计费   | 预估失败 / 余额不足 / 退还到账               | Modal / 静默刷新        | §2.6｜v0.7                                                                                  |
| 兼容   | 浏览器不支持图片解码格式                     | Inline              | §2.9｜v0.7                                                                                  |
| 状态保持 | 切走页面回来 / 刷新页面                    | 草稿保留 / 任务以接口为准；刷新丢失草稿 | 待回流 §2.10                                                                                |


---

## 9. 验收标准

1. **云控渲染**：修改云控配置（新增/隐藏语言、调整排序、变更积分定价），刷新页面后变更生效，前端无需发版。
2. **三级降级**：断开云控接口 → 页面展示缓存数据；清除缓存后断开接口 → 页面展示硬编码兜底数据；三种模式下工具功能完整。
3. **图片上传**：上传 1 张源图，缩略图正确展示；支持替换和删除；删除后回到空态。
4. **语言多选**：点击选中/取消选中正常；至少保留 1 种（取消最后一种阻止并 Toast）；达上限后继续选中 Toast 提示。
5. **默认选中**：页面加载后默认选中云控标记的语言（设计稿为中文简体），刷新后重置为默认。
6. **积分预估**：清晰度或语言选中数量变化后积分预估即时更新；预估值 = 单张积分（查 member_type × resolution 定价矩阵）× 选中语言数。
7. **提交判定链**：未登录 → 登录 Modal；会员限制 → 开通会员 Modal；积分不足 → 充值 Modal；并发上限 → Toast；各环节成功返回后自动恢复提交。
8. **任务三态**：提交后右栏出现生成中卡片 → 成功后展示各语言结果图 → 失败后展示「重新生成」+「重新编辑」双 CTA。
9. **子任务独立**：多语言任务中，部分语言成功部分失败时，成功的语言可正常预览下载，失败的语言可单独重试。
10. **全屏预览**：左「原图」右「翻译图」正确展示；分页器按语言切换；缩略图高亮同步；关闭后保留滚动位。
11. **字段降级**：`label` 缺失 → 语言选项隐藏；`resolutions` 为空 → 硬编码 1K/2K/4K；`params.ratios` 排除 `adaptive` 后为空 → 硬编码 `["16:9","9:16","1:1","3:4","4:3"]` 用于匹配；`usage_guide_url` 为空 → 入口隐藏。
12. **清晰度选择**：参数面板中切换清晰度（1K / 2K / 4K）后积分预估即时更新；提交时 `parameters.resolution` 与所选清晰度一致。
13. **比例自动匹配**：上传不同宽高比的源图（如 16:9 横图、9:16 竖图、1:1 方图），请求体 `parameters.ratio` 始终为 `"adaptive"`、`kwargs.real_ratio` 命中与源图宽高比最贴近的标准比例（参与匹配的候选来自 `params.ratios` 排除 `adaptive` 后的集合）。
14. **多语言接口契约**：勾选 N 种语言后点击「立即生成」前端按语言并发提交 N 个独立请求；N 个请求的 `real_ratio` / `resolution` / `ratio="adaptive"` 三字段值完全相同，仅 `prompt` 中 `{{TARGET_LANGUAGES}}` 展开值不同；任一子任务失败不回滚其他子任务，并按 R6 退还该语言对应积分。
14. **埋点覆盖**：§11 清单中所有事件均正常上报，字段值合规。

---

## 10. 冲突与待确认项


| 编号  | 事项                                                                                                                                              | 状态  |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| C1  | 新增埋点 key `namivideo_image_translate` 需注册到 `_global-tracking-conventions.md` §3.1                                                                | 待执行 |
| C2  | 新增 ext 值（`it_upload` / `it_lang_grid` / `it_params` / `it_submit` / `it_result` / `it_history` / `it_guide`）需回流 `_global-tracking-conventions.md` §3.3 | 待回流 |
| C3  | 语言代码规范（BCP-47 还是自定义 snake_case）需与后端 API 设计对齐                                                                                                    | 待对齐 |
| C4  | 积分定价模型：按 member_type × resolution 二维定价，值 = 单种语言单张积分；总积分 = 单张积分 × 选中语言数。示例值待运营确认                                                              | 待确认 |
| C5  | 翻译输出分辨率：用户选择清晰度（1K / 2K / 4K），比例由前端按源图宽高比自动匹配 `real_ratio`；提交时 `parameters.ratio="adaptive"` + `parameters.resolution=<清晰度>` + `kwargs.real_ratio=<匹配比例>`，由服务端解析像素分辨率（接口契约同服装上身 §6.5） | 已确认 |
| C6  | 中文简体作为默认选中语言是否适用所有用户区域？是否需根据用户 locale 动态调整                                                                                                      | 待确认 |
| C7  | 任务历史保留期需与资产库 / 图片生成 PRD 对齐                                                                                                                      | 待对齐 |
| C8  | 结果图是否带品牌水印（沿用图片生成先例：是）需最终确认                                                                                                                     | 待确认 |
| C9  | 内容审核是否按语言分别执行？单语言审核未通过是否影响其他语言                                                                                                                  | 待确认 |
| C10 | 权益卡点 `image_translate` 需注册到会员中台后台（权益规则导入模板），基础/标准/高级三个等级均配置为「积分商品付费」                                                                            | 待执行 |
| C11 | `feature` 枚举 `image_translate` 需回流到 membership-v2 §5.5.2                                                                                        | 待回流 |
| C12 | 参数面板含清晰度选择（1K / 2K / 4K），比例由前端自动匹配源图，不暴露给用户                                                                                                       | 已确认 |
| C13 | ~~`resolution_ratio_map` 中的比例列表是否需要与图片生成工具对齐~~                                                                                                              | 已关闭（v0.3 撤掉映射表，改为对齐服装上身 §6.5 接口契约：`parameters.ratio="adaptive"` 固定 + `kwargs.real_ratio` 始终携带，由服务端解析像素分辨率） |
| C14 | `generation.params.ratios` 的标准比例集（v0.3 兜底 14 种）是否需要与服装上身 `ratios`（6 种：`adaptive`/`16:9`/`9:16`/`3:4`/`4:3`/`1:1`）完全对齐？建议对齐图片生成工具的全集以提升源图比例匹配精度，待运营与后端确认 | 待确认 |


---

## 11. 数据埋点

本章节字段含义、上报方式、去重/防抖规则按"内联摘取 + 来源锚点"方式呈现；规范本体见 `_global-tracking-conventions.md`（本次内联对齐 v1.0）。

### 11.0 本 PRD 内联的字段与规则

1. **上报通道**（来源：`_global-tracking-conventions.md` §1｜v1.0）：本 PRD 用 `webqdas_c_htm`（action=click）与 `webqdas_p_htm`（action=show / submit / success / fail）两条通道。
2. **业务必填字段**（来源：`_global-tracking-conventions.md` §2.1｜v1.0）：`key=namivideo_image_translate`；`action` 取值 `show / click / submit / success / fail`；`attr=image_translate_page`。
3. **尽力采集字段**（来源：`_global-tracking-conventions.md` §2.2｜v1.0）：`user_id` / `mid` / `m2` 取不到传空字符串，不阻断上报。
4. **本 PRD 使用到的扩展字段**（来源：`_global-tracking-conventions.md` §2.3｜v1.0）：
   - `ext` 取值：`it_upload` / `it_lang_grid` / `it_params` / `it_submit` / `it_result` / `it_history` / `it_guide`。
   - `ext2` 用于细分（如 lang_code、参数维度+值如 `resolution:2k`）。
   - `type` 取 `{动作}_{对象}` 全小写下划线。
   - `task_id` / `work_id` / `lang_code` / `position` / `duration` / `error_code` / `error_msg` 按规范取值。
5. **去重与防抖规则**（来源：`_global-tracking-conventions.md` §6.1 / §6.2｜v1.0）：曝光类同会话同元素去重；点击类不去重。
6. **异常上报策略**（来源：`_global-tracking-conventions.md` §6.3｜v1.0）：网络失败静默不重试；业务必填缺失不上报并开发环境 warning；尽力采集缺失传空字符串。

### 11.1 埋点清单


| 埋点名称    | key                       | action  | attr                 | ext           | type                 | 触发时机            | 必填扩展字段                           | 备注                                                |
| ------- | ------------------------- | ------- | -------------------- | ------------- | -------------------- | --------------- | -------------------------------- | ------------------------------------------------- |
| 页面曝光    | namivideo_image_translate | show    | image_translate_page | -             | -                    | 首屏渲染可见          | -                                | 同会话去重                                             |
| 图片上传点击  | namivideo_image_translate | click   | image_translate_page | it_upload     | click_upload_image   | 点击上传区           | -                                | -                                                 |
| 图片上传成功  | namivideo_image_translate | success | image_translate_page | it_upload     | upload_image         | 上传完成            | -                                | -                                                 |
| 图片上传失败  | namivideo_image_translate | fail    | image_translate_page | it_upload     | upload_image         | 上传失败            | error_code、error_msg             | -                                                 |
| 图片删除    | namivideo_image_translate | click   | image_translate_page | it_upload     | click_delete_image   | 点击缩略图关闭按钮       | -                                | -                                                 |
| 语言选中    | namivideo_image_translate | click   | image_translate_page | it_lang_grid  | select_language      | 点击选中某语言         | ext2（lang_code）、position         | -                                                 |
| 语言取消    | namivideo_image_translate | click   | image_translate_page | it_lang_grid  | deselect_language    | 点击取消选中某语言       | ext2（lang_code）、position         | 取消最后一种时阻止，不上报                                     |
| 使用指南点击  | namivideo_image_translate | click   | image_translate_page | it_guide      | click_usage_guide    | 点击「使用指南」        | -                                | -                                                 |
| 参数面板打开  | namivideo_image_translate | click   | image_translate_page | it_params     | click_params         | 点击设置图标          | -                                | -                                                 |
| 参数变更    | namivideo_image_translate | click   | image_translate_page | it_params     | change_param         | 选中新参数值          | ext2（`{维度}:{值}`）                 | -                                                 |
| 立即生成点击  | namivideo_image_translate | click   | image_translate_page | it_submit     | click_submit         | 点击按钮            | ext2（selected_lang_count）        | 置灰态点击不上报；触发收银台时 ext2 末三段复现 `position/feature/flat` |
| 任务提交    | namivideo_image_translate | submit  | image_translate_page | it_submit     | submit_task          | 通过所有前置判定        | task_id、ext2（`lang_codes:<逗号分隔>;resolution:<val>;real_ratio:<ratio>`，每语言独立提交时按子任务粒度上报，`real_ratio` 取前端匹配值） | 鉴权入参 `feature=image_translate`                     |
| 任务成功    | namivideo_image_translate | success | image_translate_page | it_result     | task_success         | 服务端返成功          | task_id、work_id、lang_code、duration | 按语言粒度上报                                           |
| 任务失败    | namivideo_image_translate | fail    | image_translate_page | it_result     | task_fail            | 服务端返失败/超时/审核    | task_id、lang_code、error_code、error_msg | error_msg 用稳定 key                                 |
| 重新生成    | namivideo_image_translate | click   | image_translate_page | it_result     | click_retry          | 失败卡片点击          | task_id（旧）、ext2（新 task_id）       | superseded_by 链路                                  |
| 重新编辑    | namivideo_image_translate | click   | image_translate_page | it_result     | click_reedit         | 失败卡片点击          | task_id                          | 不自动提交                                             |
| 任务删除确认  | namivideo_image_translate | click   | image_translate_page | it_result     | confirm_delete       | 二次确认主按钮         | task_id                          | -                                                 |
| 结果下载    | namivideo_image_translate | click   | image_translate_page | it_result     | download_work        | 点击下载            | task_id、work_id、lang_code        | -                                                 |
| 结果预览打开  | namivideo_image_translate | click   | image_translate_page | it_result     | click_preview        | 点击结果图           | task_id、work_id、lang_code        | -                                                 |
| 历史缩略图点击 | namivideo_image_translate | click   | image_translate_page | it_history    | click_history_item   | 点击侧边栏缩略图        | task_id、position                 | -                                                 |


### 11.2 埋点详情

#### 任务成功 / 任务失败

**触发时机**：服务端推送或前端轮询任一感知到子任务终态时；多语言子任务各自独立上报，按 task_id + lang_code 区分。

**字段取值**：key=`namivideo_image_translate`、action=`success` 或 `fail`、attr=`image_translate_page`、ext=`it_result`、type=`task_success` / `task_fail`、task_id、work_id（成功必填）、lang_code（本次完成/失败的语言代码）、duration（提交到完成秒数）、error_code / error_msg（失败必填，error_msg 用稳定英文 key）、user_id、mid、m2。

**特殊说明**：前端兜底超时上报的 `timeout` 与服务端真值返回的 `timeout` 通过 error_code 区分。

#### 语言选中 / 语言取消

**触发时机**：用户在目标语言网格中点击语言选项时。选中和取消选中各自独立上报。

**字段取值**：key=`namivideo_image_translate`、action=`click`、attr=`image_translate_page`、ext=`it_lang_grid`、type=`select_language` / `deselect_language`、ext2=`{lang_code}`（如 `en`、`ja`）、position（语言在网格中的位置序号，从 1 开始）、user_id、mid、m2。

**特殊说明**：取消最后一种语言时被阻止，不上报 `deselect_language` 事件。

### 11.3 本 PRD 新增枚举


| 字段            | 合规取值                                                                                                                             | 违例取值           |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| lang_code     | `zh_cn` / `en` / `ru` / `vi` / `th` / `ms` / `es` / `id` / `ko` / `zh_tw` / `ja`                                               | `中文（简体）` / `英语` |
| ext           | `it_upload` / `it_lang_grid` / `it_params` / `it_submit` / `it_result` / `it_history` / `it_guide`                               | 中文等            |
| type          | `click_upload_image` / `upload_image` / `click_delete_image` / `select_language` / `deselect_language` / `click_usage_guide` / `click_params` / `change_param` / `click_submit` / `submit_task` / `task_success` / `task_fail` / `click_retry` / `click_reedit` / `confirm_delete` / `download_work` / `click_preview` / `click_history_item` | 中文等 |
| error_msg     | `timeout` / `censored` / `model_unavailable` / `upload_decode_fail` / `quota_exhausted` / `translation_failed`                   | 中文             |
| resolution（ext2 参数维度） | `1k` / `2k` / `4k`                                                                                                    | `1K` / `高清` / `超清` |
| real_ratio（ext2 参数维度，仅 `submit_task` 携带） | 来自 `generation.params.ratios` 排除 `adaptive` 后的全集（如 `16:9` / `9:16` / `1:1` / `3:4` / `4:3` / `3:2` / `2:3` / `5:4` / `4:5` / `21:9` / `9:21` / `1:2` / `2:1`） | `9:16` / `竖屏` |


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


| 日期         | 版本   | 变更内容                                                                                                                | 作者  |
| ---------- | ---- | ------------------------------------------------------------------------------------------------------------------- | --- |
| 2026-06-02 | v0.1 | 初版：覆盖图片上传（单张）、目标语言多选网格（11 种语言）、立即生成与积分预估、任务三态流转（按语言拆子任务）、全屏结果预览（按语言分页）、历史记录；云控数据模型与三级降级；按异常 v0.7 / 埋点 v1.0 内联规范 | 李默  |
| 2026-06-02 | v0.2 | 参数面板新增清晰度选择（1K/2K/4K，默认 2K）+ 比例自动匹配逻辑（前端读源图宽高比，匹配映射表最接近比例，不暴露给用户）；积分定价从 `per_language` 一维改为 `member_type × resolution` 二维矩阵；新增 `resolution_ratio_map` 映射表；R5 公式更新、新增 R12 比例匹配规则；§10 C5/C12 关闭，新增 C13 映射表对齐项；§11 埋点新增 resolution 维度与枚举 | 李默  |
| 2026-06-04 | v0.3 | 撤掉 `resolution_ratio_map`（前端不再查像素表），改为对齐服装上身 §6.5 接口契约：`parameters.ratio` 固定 `"adaptive"`、`kwargs.real_ratio` 始终携带（前端按用户原图匹配）、`parameters.resolution` 透传用户选清晰度，服务端解析像素分辨率；§6.1 新增 `generation.params.ratios` 数组（与服装上身同名同结构，UI 不展示）；新增 §6.5 提交接口契约整节（含子任务拆分原则、匹配算法、自适应链路示例、异常处理）；§3 比例自动匹配子节重写；§4 R12 重写；§9 新增 AC14 多语言接口契约、AC11/AC13 同步更新；§10 C13 关闭、新增 C14（标准比例集对齐范围）；§11 任务提交 ext2 新增 `real_ratio` 段 + §11.3 枚举新增 real_ratio 行 | 李默  |
