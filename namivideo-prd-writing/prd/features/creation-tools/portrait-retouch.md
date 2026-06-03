# 人像商业精修 PRD

**TL;DR**：纳米P视频「人像商业精修」工具是创作工具聚合页下的子工具，面向电商创作者和自媒体从业者提供 AI 人像精修能力——上传 1 张人像照片，选择「配方」（预设修图模板）或切换「自定义」逐项调整多个精修维度（云控动态配置，初始包含妆容/发型/服装/身材/背景/风格等），一键生成商业级精修结果。配方和自定义选项的本质均为预设提示词片段，最终走同一套拼接规则（固定开头 + 按各分类 `sort_order` 升序逐行组装已选模块）；两种模式以当前激活 tab 为准互斥提交。配方数据、自定义分类与选项、参数选项、积分定价全部云控下发（云控 key `namivideo_portrait_retouch`），三级降级保障可用性。

---

## 1. 核心场景

电商创作者从创作工具聚合页点击「人像商业精修」卡片进入本页，左栏停在初始态——上传区为虚线空框（占位文案「上传 一张人像图片」），下方默认激活「配方」tab，配方区展示 2 行 × 4 列推荐配方缩略图 + 「查看更多 >」入口；右栏展示引导 Hero（标题「告别花钱修图，一键实现人像商业级精修」+ 流程示例）。

创作者上传 1 张人像照片后，在配方 tab 选中一款配方（如「清新少女」）；或切换到自定义 tab，按需逐项调整各精修维度（维度由云控动态配置，初始包含妆容/发型/服装/身材/背景/风格等，每个分类单选，可不选 = 不修改该维度）；点击参数设置图标调整比例/分辨率/生成数量；确认积分预估后点「立即生成」，通过登录/会员/积分/并发判定链后提交任务，右栏切换到结果区，顶部出现生成中卡片。

任务成功后创作者在结果区查看精修结果图，点击进入全屏预览（左「原图」右「精修图」+ 分页切换），可下载带品牌水印的成品图；任务失败时可选「重新生成」（原参数直接重试）或「重新编辑」（回填左栏修改后再提交）。

---

## 2. 范围

### 本期包含

- 左栏操作面板：人像上传（单张）、配方/自定义 Tab 切换器、配方网格与浮层、自定义分类列表（云控动态配置，初始含妆容/发型/服装/身材/背景/风格等）与选项选择面板、生成参数面板（比例/分辨率/数量）、立即生成与积分预估
- 右栏结果区：引导态 Hero、任务卡片列表（生成中/成功/失败三态）、历史记录侧边栏、全屏结果预览
- Tab 切换与配方→自定义参数继承逻辑
- 任务状态机（待提交 → 生成中 → 成功/失败 → 已删除）
- 云控数据模型（配方 + 自定义分类含 prompt 字段）、三级降级策略、字段级降级
- 提交判定链（登录 → 会员 → 积分 → 并发）
- 积分预扣与退还
- 使用指南入口

### 本期不含

- 批量人像上传（多张同时精修）
- 手动精修工具（橡皮擦/画笔/局部调节）
- 生成前实时预览
- 用户自建配方保存/命名

---

## 3. 核心功能详情

### [一级] 左栏操作面板

- **场景描述**：用户在此完成人像上传、配方选择或自定义参数调整、提交生成的完整创作流程。
- **准入条件**：从创作工具聚合页点击「人像商业精修」卡片进入，或通过直接 URL 访问。
- **核心业务逻辑**：左栏承载一个素材输入（人像照片）+ 两种互斥配置路径（配方 / 自定义）+ 生成参数 + 一个提交动作；人像为必填，配置以当前激活 tab 为准。

#### [二级] 人像上传区

**行为逻辑**

- 空态显示虚线方框，框内文案「上传 一张人像图片」；点击与拖拽两种入口同时可用。
- 上传后，展示缩略图预览卡片；支持替换（点击重新上传）和删除（点击卡片上的关闭按钮移除）。
- 每次任务仅支持 1 张人像——删除后回到空态，可重新上传。

**约束规则**

- 单张文件类型、大小上限、长边像素上限沿用全局统一图片上传约束，本工具不单独配置。
- 人像为生成必填项：未上传时「立即生成」按钮置灰不可点击。

**异常处理**


| 触发场景     | 形式             | 文案                       | 操作   | 来源                                                       |
| -------- | -------------- | ------------------------ | ---- | -------------------------------------------------------- |
| 上传文件格式不符 | Toast          | `请上传 JPG、PNG、WEBP 格式的文件` | 无    | `_global-exception-conventions.md` §2.4｜v0.7             |
| 上传文件大小超限 | Toast          | `文件大小需小于 {N}M`           | 无    | `_global-exception-conventions.md` §2.4｜v0.7             |
| 上传过程网络中断 | Inline 占位 + 重试 | `加载失败，请点击重试`             | 「重试」 | `_global-exception-conventions.md` §2.1｜v0.7             |
| 上传图片解码失败 | Toast          | `人像图片解析失败，请重新上传`         | 无    | 本 PRD 新增 `portrait_retouch_material_decode_fail`，待回流 §2.4 |


**关联影响**

- 人像有无驱动「立即生成」按钮可用性重算（见 §4 R1）。
- 人像上传/替换联动积分预估刷新（比例自动匹配依赖人像宽高比）。

---

#### [二级] Tab 切换器（配方 / 自定义）

**行为逻辑**

- 上传区下方展示两个并排 Tab：「配方」和「自定义」。
- 默认激活「配方」Tab；点击切换激活态，内容区随之切换。
- 从配方 Tab 切换到自定义 Tab 时：若当前有配方处于选中态，将该配方的 `params` 映射预填到自定义各分类的选中项（配方→自定义继承）。
- 从自定义 Tab 切换到配方 Tab 时：不做逆向匹配，展示配方列表当前选中态。

**约束规则**

- Tab 切换无网络请求，纯前端状态切换。
- 配方→自定义继承仅在切换动作发生时执行一次；若配方未选中任何条目，切换时不覆盖自定义已有选择。
- Tab 激活态在会话内保持；页面刷新后重置为「配方」。

**异常处理**

无额外异常。

**关联影响**

- 当前激活 Tab 决定提交时使用的配置源（见 §4 R2）。
- 埋点 `Tab 切换`（§11）。

---

#### [二级] 配方 Tab 内容

**行为逻辑**

- 标题行「配方」+ 右侧「查看更多 >」入口。
- 外层网格 2 行 × 4 列 = 8 个槽位，始终可见。
- 配方列表、展示顺序由云控 `recipes` 数组下发，按 `sort_weight` 降序排列；`status != active` 的不展示。
- 外层网格取排序后前 8 条展示。
- 单选行为：点击一个配方后该配方被选中（高亮），点击另一个切换选中；再次点击已选中的配方取消选中。
- 默认无预选中配方（用户需主动选择）。

**约束规则**

- 同一时刻至多一个配方被选中。
- 外层网格的缩略图与配方名从云控 `recipes[].thumbnail_url` / `recipes[].recipe_name` 读取。
- 云控下发的配方中 `status != active` 的不展示。

**异常处理**


| 触发场景       | 形式   | 文案                     | 操作  | 来源                                           |
| ---------- | ---- | ---------------------- | --- | -------------------------------------------- |
| 配方列表云控拉取失败 | 静默降级 | 使用本地缓存兜底；缓存为空时使用硬编码默认配方 | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |
| 配方缩略图加载失败  | 静默降级 | 展示灰色占位图，不出文案           | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |


**关联影响**

- 配方选中/取消联动积分预估刷新。
- 选中配方后切换到自定义 Tab 触发继承逻辑（见 Tab 切换器）。
- 埋点 `配方外层选择`（§11）。

---

#### [二级] 配方浮层

**行为逻辑**

- 从「查看更多 >」入口打开，标题「配方」+ 关闭按钮。
- 4 列可滚动网格，展示所有 `status=active` 的配方。
- 单选模式：点击配方后该配方被选中，浮层关闭，外层网格同步高亮。
- 若选中的配方不在外层前 8 条中，外层网格将其插入位置 1，原 1-7 位依次右移，位置 8 被挤出。

**约束规则**

- 浮层不提供筛选功能（区别于服装上身模特浮层）；仅为展示全量配方的扩展视图。
- 浮层内排序与外层一致（`sort_weight` 降序）。
- 选中即关闭，不需要确认按钮。

**异常处理**


| 触发场景        | 形式        | 文案     | 操作  | 来源                                           |
| ----------- | --------- | ------ | --- | -------------------------------------------- |
| 配方列表为空（全部下架） | Inline 空态 | `暂无内容` | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |


**关联影响**

- 埋点 `浮层打开` / `浮层配方选择`（§11）。

---

#### [二级] 自定义 Tab 内容

**行为逻辑**

- 切换到自定义 Tab 后展示可展开的分类列表。
- 每个分类项为一行：左侧图标 + 分类名称 + 描述文案 + 右侧箭头。
- 分类已选中某个选项时，在描述文案位置展示已选选项名称（如「已选"自然清透"」）。
- 点击分类项打开该分类的参数选择面板。
- 分类列表、排序、图标由云控 `custom_categories` 下发，按 `sort_weight` 降序排列；`status != active` 的不展示。

**约束规则**

- 各分类相互独立：分类 A 的选择不影响分类 B 的可选项。
- 每个分类可不选（不选 = 不修改该维度）；用户可以只调整部分维度。
- 提交时按各分类的 `sort_order` 升序遍历已选分类（顺序由云控配置，运营可调整），每个已选分类拼接 `prompt_prefix` + 选中选项的 `prompt_fragment`，未选分类跳过（见 §3「预设提示词与参数组装」）。
- 自定义参数在会话内保持；页面刷新后重置为未选状态。

**异常处理**


| 触发场景       | 形式   | 文案                        | 操作  | 来源                                           |
| ---------- | ---- | ------------------------- | --- | -------------------------------------------- |
| 分类列表云控拉取失败 | 静默降级 | 使用本地缓存兜底；缓存为空时使用硬编码默认分类列表 | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |


**关联影响**

- 任一分类选项变更联动积分预估刷新。
- 自定义参数任一修改后→配方选中态自动清除（见 §4 R4）。
- 埋点 `分类点击`（§11）。

---

#### [二级] 自定义参数选择面板

**行为逻辑**

- 点击分类项后打开该分类的选项选择面板：标题展示分类名（如「选择妆容」）+ 关闭按钮。
- 3 列可滚动网格，每个选项卡片展示效果预览缩略图 + 选项名称。
- 单选模式：点击选项后该选项被选中（高亮），再次点击同一选项取消选中。
- 选项列表由云控 `custom_categories[].options` 下发，按 `sort_weight` 降序排列；`status != active` 的不展示。
- 选择/取消即时生效，无需确认按钮。

**约束规则**

- 同一分类内同时至多一个选项被选中。
- 面板打开期间，用户可通过关闭按钮或外部点击收起面板。
- 选项缩略图从 `options[].thumbnail_url` 读取。

**异常处理**


| 触发场景            | 形式        | 文案     | 操作  | 来源                                           |
| --------------- | --------- | ------ | --- | -------------------------------------------- |
| 选项列表为空（该分类无有效选项） | Inline 空态 | `暂无内容` | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |
| 选项缩略图加载失败       | 静默降级      | 展示灰色占位图 | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |


**关联影响**

- 选项变更触发自定义参数修改事件→配方选中态清除（§4 R4）。
- 埋点 `选项选择`（§11）。

---

#### [二级] 生成参数面板

**行为逻辑**

- 由「立即生成」按钮右侧的设置图标触发打开，浮层形态；点击外部区域或关闭按钮收起。
- 参数选项集、默认值由本工具云控 `generation.params` 独立配置（见 §6.1）：
  - **选择比例**：读取 `generation.params.ratios`。其中「自适应」= 跟随人像照片的原始宽高比，由后端根据源图尺寸自动决定。
  - **选择分辨率**：读取 `generation.params.resolutions`。
  - **选择生成数量**：读取 `generation.params.counts`。
- 积分定价从本工具云控 `generation.cost` 读取（member_type × resolution 交叉定价矩阵），运营可按工具独立调价。
- 每组参数同一时刻只能选中一个值（单选），选中态以设计稿为准。
- 参数变化即时更新底部积分预估值。

**约束规则**

- 参数维度、选项、默认值、定价矩阵均从本工具云控 `namivideo_portrait_retouch.generation` 读取，运营调整后实时生效，无需前端发版。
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
- 点击按钮按以下顺序串行判定：**登录态** → **会员档位**（仅当配置命中会员限制时）→ **积分余额** → **任务并发上限** → **提交**。任一前置失败立即拦截，不继续后续判定。
- 提交成功后右栏从引导态切换到结果区（首次提交）或在结果区顶部插入新任务卡片（非首次），左栏草稿保留不清空。

**约束规则**

- 按钮亮态条件：人像已上传 AND（配方 tab 激活时有配方选中 OR 自定义 tab 激活时至少一个分类有选项选中）。
- 防抖 300ms：连续点击仅生效第一次。
- 预估积分接口失败时按钮保持可点击，提交时由服务端返回真值并按余额判定处理。
- 同一用户并发任务上限沿用全局统一配置。

**异常处理**


| 触发场景       | 形式    | 文案                 | 操作          | 来源                                                    |
| ---------- | ----- | ------------------ | ----------- | ----------------------------------------------------- |
| 未登录点击提交    | Modal | `请先登录后使用`          | 「立即登录」「取消」  | `_global-exception-conventions.md` §2.2｜v0.7          |
| 登录态过期      | Modal | `登录已过期，请重新登录`      | 「重新登录」「取消」  | `_global-exception-conventions.md` §2.2｜v0.7          |
| 命中会员限制     | Modal | `该功能为会员专享，开通后即可使用` | 「开通会员」「再看看」 | `_global-exception-conventions.md` §2.3｜v0.7          |
| 积分余额不足     | Modal | `积分余额不足，请充值后继续`    | 「立即充值」「取消」  | `_global-exception-conventions.md` §2.6｜v0.7          |
| 提交时未上传人像   | Toast | `请先上传人像图片`         | 无           | 本 PRD 新增 `portrait_retouch_submit_no_portrait`，待回流 §2.4 |
| 提交时无有效配置   | Toast | `请选择配方或自定义精修参数`    | 无           | 本 PRD 新增 `portrait_retouch_submit_no_config`，待回流 §2.4  |
| 任务并发上限     | Toast | `任务进行中，请稍候`        | 无           | `_global-exception-conventions.md` §2.5｜v0.7          |
| 提交请求失败     | Toast | `网络异常，请稍后重试`       | 无           | `_global-exception-conventions.md` §2.1｜v0.7          |
| 上游模型服务不可用  | Toast | `服务繁忙，请稍后重试`       | 无           | `_global-exception-conventions.md` §2.7｜v0.7          |


**关联影响**

- 登录/会员/积分拦截成功返回后自动恢复用户原提交动作（与图片生成 §3.6 同口径）。
- 积分胶囊数据契约：订阅会员 CTA 为「充值」，非订阅会员 CTA 为「升级」。

**权益卡点定义**

本工具在会员中台注册一个权益卡点，用于 SDK 鉴权入参和中台侧数据统计。

| 权益项名称 | 权益卡点 ID | 权益卡点名称 | 使用规则类型 | 说明 |
|---|---|---|---|---|
| 创作工具-人像商业精修 | `portrait_retouch` | 人像商业精修 | 积分商品付费 | 所有会员等级（基础/标准/高级）共用此卡点 ID；前端提交鉴权时传给 SDK；积分数从本工具云控 `generation.cost` 读取 |

**收银台拉起传参**

拉起收银台 iframe 时透传 `position` / `feature` / `flat` 三字段（定义见 membership-v2 §5.5），遵循「`feature` 跟着用户当前所在业务页走，不跟按钮语义走」原则。

| 场景 | position | feature | flat |
|---|---|---|---|
| 人像精修页点「立即生成」触发会员/余额拦截 | `gen_submit` | `portrait_retouch` | `""` |
| 人像精修页点顶栏胶囊 | `nav_capsule` | `portrait_retouch` | `""` |
| 人像精修页点积分明细面板 CTA | `nav_panel_cta` | `portrait_retouch` | `""` |
| 人像精修页重新生成时积分不足 | `gen_submit` | `portrait_retouch` | `retry` |

---

#### [二级] 预设提示词与参数组装

本工具不向用户暴露提示词输入框，由系统预设提示词模板驱动生图模型。配方与自定义两种模式最终走同一套拼接规则——配方仅在内部把 `params` 映射展开为各模块选中项，自定义直接采用用户当次选择，两者展开后的处理路径完全一致。

**统一拼接规则**

1. 确定各模块选中项：配方模式从选中配方的 `params` 映射读取；自定义模式从用户当前选择读取；两者结构对齐为 `{ category_id: option_id | null }`。
2. 按 `custom_categories[].sort_order` 升序遍历所有分类（顺序由云控配置，运营可调整，前端不硬编码）。
3. 当前分类选中项非 null 时：拼接该分类的 `prompt_prefix` + 选中选项的 `prompt_fragment` + 中文句号「。」作为一行；选中项为 null 时跳过不出现。
4. 各行以换行符 `\n` 连接，作为 `{{RETOUCH_PARAMS}}` 的展开值。
5. 最终 prompt = 云控 `generation.prompt_template` 中 `{{RETOUCH_PARAMS}}` 占位符替换为上述展开值。

**示例**

用户选了 makeup=「韩式水光妆」+ background=「城市夜景」时，最终 prompt 为：

```
帮我修改上传的图片，保持其他所有内容不变，只修改以下部分：
妆容：将妆容修改成韩式水光妆效果，通透水润的底妆，自然光泽感。
背景：将图片的环境修改成城市夜景，霓虹灯光，都市氛围。
```

**行为逻辑**

- 前端提交时将用户上传的人像照片作为参考图列表第 1 张固定传入。
- 提示词模板由云控 `generation.prompt_template` 下发；模板中固定开头「帮我修改上传的图片，保持其他所有内容不变，只修改以下部分：」用于强约束 AI 只动用户选中的维度，其它内容保持不变。
- 用户无法感知或编辑提示词内容；前端不展示提示词。

**约束规则**

- 拼接顺序按各分类 `sort_order` 升序排列（顺序由云控配置，运营可调整），不随 `sort_weight`（展示排序）变化。
- `{{RETOUCH_PARAMS}}` 为模板中唯一的变量占位符，系统按上述统一规则展开。
- 配方与自定义两种模式产生相同的 `{{RETOUCH_PARAMS}}` 展开结构，提交体除 `mode` 字段外其余一致。
- 模板缺失或 `prompt_prefix` 缺失时降级到硬编码兜底（§6.4），功能不中断。
- 运营调整模板、`prompt_prefix`、`prompt_fragment` 后通过云控下发即时生效，无需前端发版。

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

- 当前会话无已提交任务时展示引导态：标题「告别花钱修图，一键实现人像商业级精修」+ 流程示例图（上传人像 → 选择配方/自定义 → 生成精修图）。
- 用户提交第一个生成任务后，引导态永久切换为结果区（当前会话内不回退）。

**约束规则**

- 引导态到结果区的切换时机：任务通过所有前置判定并成功提交时，不是上传人像时。
- 引导区的示例图/文案由设计稿直接定义，不走云控。

---

#### [二级] 任务卡片列表

**行为逻辑**

- 每次提交成功在列表顶部插入新任务卡片；新任务排在最上方。
- 卡片头信息行：「原图:」+ 人像缩略图 + 配方/自定义摘要（配方模式展示配方名；自定义模式展示已选分类数）+ 生成时间戳 + 「...」操作菜单。
- 生成中态：卡片内展示加载指示器 + 渐变背景占位；按生成数量并列展示占位。
- 成功态：卡片内并列展示结果图缩略图，点击任一结果图进入全屏预览。
- 失败态：卡片展示失败摘要 + 两个 CTA：「重新生成」「重新编辑」。
- 「...」菜单：「删除」（弹出二次确认 Modal）。
- 服务端推送或前端轮询任一感知到完成，卡片从生成中切换到成功态或失败态。

**约束规则**

- 同一 task_id 多张子任务（对应生成数量）独立流转：可单独成功、单独失败，不互相影响。
- 用户在生成中态可关闭页面/切走，回来后任务卡片状态以最新接口为准。
- 「重新生成」：以原任务的人像 + 配方/自定义配置 + 参数直接发起新任务；新任务回写 `superseded_by = 旧 task_id`，旧卡片在列表中被新卡片替换。
- 「重新编辑」：以原任务人像 + 配方/自定义配置 + 参数回填左栏草稿，不自动提交；若当前草稿非空，先二次确认再覆盖。
- 删除二次确认文案：`删除后无法恢复，是否继续？`，主按钮「删除」次按钮「取消」；删除后任务卡片立即移除。

**异常处理**


| 触发场景             | 形式          | 文案                                     | 操作         | 来源                                                        |
| ---------------- | ----------- | -------------------------------------- | ---------- | --------------------------------------------------------- |
| 任务处理超时（沿用全局超时阈值） | Inline 卡片占位 | `任务处理超时，请刷新后查看结果`                      | 「刷新」       | `_global-exception-conventions.md` §2.8｜v0.7              |
| 轮询接口失败           | 静默纠偏        | 切下一周期；连续 N 次失败后展示 Inline 文案            | 「刷新」       | `_global-exception-conventions.md` §2.8｜v0.7              |
| 内容审核未通过          | Inline 失败摘要 | `内容未通过审核，请调整后重试`                       | 「重新编辑」     | `_global-exception-conventions.md` §2.7｜v0.7              |
| 重新生成时积分不足        | Modal       | `积分余额不足，请充值后继续`                        | 「立即充值」「取消」 | `_global-exception-conventions.md` §2.6｜v0.7              |
| 重新编辑时原素材已过期      | Toast       | `人像素材已过期，请重新上传`                        | 无          | 本 PRD 新增 `portrait_retouch_reedit_material_expired`，待回流 §2.3 |
| 删除请求失败           | Toast       | `网络异常，请稍后重试`                           | 无          | `_global-exception-conventions.md` §2.1｜v0.7              |
| 结果图加载失败          | 静默降级        | 卡片缩略图回退到灰色占位，全屏预览内 Inline `加载失败，请点击重试` | 「重试」       | `_global-exception-conventions.md` §2.1 / §2.3｜v0.7       |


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
- 左侧展示「原图」（用户上传的人像照片），右侧展示「精修图」（生成的精修结果图）。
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
| R1  | 人像为必填            | 至少上传 1 张人像才可提交；配方/自定义有配置才满足提交条件                                                                                                                                |
| R2  | 以当前 Tab 为准提交     | 配方 Tab 激活 → 将选中配方的 `params` 映射展开为各模块选中项，按统一拼接规则组装 prompt；自定义 Tab 激活 → 将用户当前选择按同一拼接规则组装 prompt。两种模式最终产生相同结构的提交体 |
| R3  | 配方→自定义继承         | 选中配方后切换到自定义 Tab 时，配方的 `params` 映射中非 null 的字段预填到对应分类的选中项（option_id 匹配）；null 字段不影响该分类现有选择                                                                         |
| R4  | 自定义修改→配方高亮清除     | 自定义 Tab 下任一分类的选项发生变更（选中/取消/切换），配方 Tab 中已选中的配方高亮自动清除；切回配方 Tab 时无配方处于选中态                                                                                          |
| R5  | 配方单选             | 同一时刻至多选中一个配方；再次点击已选中配方可取消选中                                                                                                                                    |
| R6  | 自定义分类内单选、跨分类独立   | 每个分类内至多选中一个选项，不选 = 不修改该维度；分类间互不影响                                                                                                                              |
| R7  | 积分预扣与退还          | 积分定价从本工具云控 `generation.cost` 读取（按 member_type × resolution 交叉定价），运营可按工具独立调价。服务端在任务受理后预扣积分；子任务失败按比例退还；用户主动删除生成中任务全额退还；超时全额退还；审核未通过全额退还；退还到账后积分胶囊自动刷新，不弹 Toast |
| R8  | 提交判定链            | 登录态 → 会员（如命中会员限制）→ 积分余额 → 并发上限 → 提交；前序失败即拦截不继续                                                                                                                 |
| R9  | 草稿保持             | 左栏草稿（人像 + Tab 激活态 + 配方选中 + 自定义选择 + 参数）在会话内保持；刷新页面后草稿丢失（本期不做持久化）                                                                                               |
| R10 | 下载带品牌水印          | 下载产物带品牌水印，不可去除；下载行为不消耗积分                                                                                                                                       |
| R11 | superseded_by 去重 | 失败任务被「重新生成」后，旧卡片被新卡片替换；历史链路通过 superseded_by 追溯                                                                                                                 |
| R12 | 权益卡点与收银台传参       | 本工具权益卡点 ID = `portrait_retouch`，对应中台权益项「创作工具-人像商业精修」，所有会员等级均为「积分商品付费」规则；拉起收银台时 `feature=portrait_retouch`、`position` 按实际触发位置取值（`gen_submit` / `nav_capsule` / `nav_panel_cta`）；积分数从本工具云控 `generation.cost` 读取 |


---

## 5. 全局通用逻辑（仅列偏差项）


| 通用逻辑                     | 本页偏差                                           |
| ------------------------ | ---------------------------------------------- |
| 云控配置拉取失败时区块隐藏（§2.7｜v0.7） | 本页不隐藏——降级到硬编码兜底数据。原因：此页是创作工具核心入口，隐藏 = 用户无法使用工具 |
| 引导态到结果区切换不可逆             | 首次提交任务后右栏永久切换到结果区，当前会话内不回退到引导态                 |
| 单一配置路径                   | 本工具提供双配置路径（配方 / 自定义），以 Tab 激活态决定提交配置源，其他工具均为单路径  |


其余通用逻辑（顶导行为、登录态差异、Toast 形式/时长、防抖 300ms 等）均沿用全局规范，不复述。

---

## 6. 云控数据模型与降级策略

### 6.1 云控 key 与数据结构

**顶层云控 key**：`namivideo_portrait_retouch`

```json
{
  "recipes": [
    {
      "recipe_id": "recipe_fresh_girl",
      "recipe_name": "清新少女",
      "thumbnail_url": "https://cdn.example.com/recipes/fresh-girl.jpg",
      "sort_weight": 100,
      "status": "active",
      "params": {
        "makeup": "natural_light_makeup",
        "hairstyle": "black_long_straight",
        "clothing": "white_tshirt",
        "body_type": null,
        "background": "sakura_forest",
        "style": "japanese_fresh"
      }
    }
  ],
  "custom_categories": [
    {
      "category_id": "makeup",
      "label": "选择妆容",
      "description": "选择你喜欢的妆容效果",
      "icon_url": "https://cdn.example.com/icons/makeup.svg",
      "prompt_prefix": "妆容：将妆容修改成",
      "sort_weight": 100,
      "sort_order": 1,
      "status": "active",
      "options": [
        {
          "option_id": "natural_light_makeup",
          "label": "自然清透",
          "thumbnail_url": "https://cdn.example.com/options/makeup/natural.jpg",
          "prompt_fragment": "自然清透底妆效果，通透水润，保持原有肤色基调",
          "sort_weight": 100,
          "status": "active"
        }
      ]
    },
    {
      "category_id": "hairstyle",
      "label": "选择发型",
      "description": "选择你喜欢的发型效果",
      "icon_url": "https://cdn.example.com/icons/hairstyle.svg",
      "prompt_prefix": "头发：把头发换成",
      "sort_weight": 90,
      "sort_order": 2,
      "status": "active",
      "options": []
    },
    {
      "category_id": "clothing",
      "label": "选择服装",
      "description": "选择你喜欢的服装模板",
      "icon_url": "https://cdn.example.com/icons/clothing.svg",
      "prompt_prefix": "服装：把衣服换成",
      "sort_weight": 80,
      "sort_order": 3,
      "status": "active",
      "options": []
    },
    {
      "category_id": "body_type",
      "label": "选择身材",
      "description": "选择你喜欢的身材效果",
      "icon_url": "https://cdn.example.com/icons/body.svg",
      "prompt_prefix": "身材：把身材调成",
      "sort_weight": 70,
      "sort_order": 4,
      "status": "active",
      "options": []
    },
    {
      "category_id": "background",
      "label": "选择背景",
      "description": "选择你喜欢的背景效果",
      "icon_url": "https://cdn.example.com/icons/background.svg",
      "prompt_prefix": "背景：将图片的环境修改成",
      "sort_weight": 60,
      "sort_order": 5,
      "status": "active",
      "options": []
    },
    {
      "category_id": "style",
      "label": "选择风格",
      "description": "选择你喜欢的整体风格",
      "icon_url": "https://cdn.example.com/icons/style.svg",
      "prompt_prefix": "风格：将图片的风格调整为",
      "sort_weight": 50,
      "sort_order": 6,
      "status": "active",
      "options": []
    }
  ],
  "generation": {
    "model_id": "nami-portrait-retouch-1",
    "prompt_template": "帮我修改上传的图片，保持其他所有内容不变，只修改以下部分：\n{{RETOUCH_PARAMS}}",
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
      }
    },
    "cost": {
      "basic": {"2k": 2, "4k": 4},
      "standard": {"2k": 2, "4k": 4},
      "advanced": {"2k": 2, "4k": 4}
    }
  },
  "usage_guide_url": "https://help.example.com/portrait-retouch"
}
```

> 以上 `recipes` 仅展示一条示例，`custom_categories[].options` 仅展示一条示例；实际内容以运营配置为准。`recipes[].params` 为配方的模块组合映射——key 为 category_id，value 为对应的 option_id（null 表示不修改该维度）；提交时按统一拼接规则展开为 prompt（见 §3「预设提示词与参数组装」），配方无需独立的 prompt 字段。`custom_categories[].prompt_prefix` 为拼接时每行的固定前缀句式，`sort_order` 为拼接时的顺序号（由运营按上线策略配置，不同于 `sort_weight` 展示排序）。`custom_categories[].options[].prompt_fragment` 为填入前缀横线处的效果描述文案。
>
> **分类动态扩展**：`custom_categories` 数组的长度、各分类的 `category_id` / `label` / `prompt_prefix` / `sort_order` / `options` 完全由运营在云控配置，前端按数组动态渲染——不硬编码分类数量、维度名或拼接顺序。当前示例中的 6 个分类（妆容/发型/服装/身材/背景/风格）为首版上线内容，运营可在不发版的情况下增删分类、调整顺序、改写前缀；新增分类只需在云控提供合法字段，前端自动展示并参与拼接，无需任何前端适配。`recipes[].params` 中引用的 category_id / option_id 必须与 `custom_categories` 中实际存在的值对齐，对齐失败的字段按 §6.4 字段级降级处理。

### 6.2 字段说明


| 字段                                          | 类型       | 必填  | 说明                                                                                  |
| ------------------------------------------- | -------- | --- | ----------------------------------------------------------------------------------- |
| `recipes[].recipe_id`                       | string   | 是   | 配方唯一标识，英文 snake_case                                                                |
| `recipes[].recipe_name`                     | string   | 是   | 配方展示名                                                                               |
| `recipes[].thumbnail_url`                   | string   | 是   | 配方缩略图 URL                                                                           |
| `recipes[].sort_weight`                     | int      | 是   | 排序权重，降序；外层网格取前 8 条展示                                                                |
| `recipes[].status`                          | enum     | 是   | `active` / `inactive`；`inactive` 不展示                                                |
| `recipes[].params`                          | object   | 是   | 配方的模块组合映射；key = category_id（动态，与 `custom_categories` 中实际存在的分类对齐），value = option_id 或 `null`（不修改该维度）；同时承担继承预填与提交拼接两个职责 |
| `custom_categories[].category_id`           | string   | 是   | 分类唯一标识，英文 snake_case                                                                |
| `custom_categories[].label`                 | string   | 是   | 分类展示名                                                                               |
| `custom_categories[].description`           | string   | 是   | 分类描述文案                                                                              |
| `custom_categories[].icon_url`              | string   | 是   | 分类图标 URL                                                                            |
| `custom_categories[].prompt_prefix`         | string   | 是   | 拼接时该分类的固定前缀句式（如"妆容：将妆容修改成"），选项的 `prompt_fragment` 紧随其后                              |
| `custom_categories[].sort_weight`           | int      | 是   | 前端展示排序权重，降序                                                                         |
| `custom_categories[].sort_order`            | int      | 是   | Prompt 拼接时的顺序号，升序排列；运营可配置，前端不硬编码；不同于 `sort_weight`（展示排序）                              |
| `custom_categories[].status`                | enum     | 是   | `active` / `inactive`；`inactive` 不展示                                                |
| `custom_categories[].options[]`             | object[] | 是   | 分类下的选项列表                                                                            |
| `custom_categories[].options[].option_id`   | string   | 是   | 选项唯一标识，英文 snake_case；配方的 `params` 中引用此值                                             |
| `custom_categories[].options[].label`       | string   | 是   | 选项展示名                                                                               |
| `custom_categories[].options[].thumbnail_url` | string | 是   | 选项效果预览缩略图                                                                           |
| `custom_categories[].options[].prompt_fragment` | string | 是  | 选项对应的提示词片段；拼接时紧跟 `prompt_prefix` 后方，运营配置效果描述文案                                       |
| `custom_categories[].options[].sort_weight` | int      | 是   | 选项排序权重，降序                                                                           |
| `custom_categories[].options[].status`      | enum     | 是   | `active` / `inactive`；`inactive` 不展示                                                |
| `generation.model_id`                       | string   | 是   | 引用 `image_model_list` 中的模型标识；仅标记接口调用通道，不决定前端展示的参数列表                                  |
| `generation.prompt_template`                | string   | 是   | 预设提示词模板；固定开头"帮我修改上传的图片，保持其他所有内容不变，只修改以下部分："+ `{{RETOUCH_PARAMS}}`（变量占位符，按 §3 统一拼接规则展开） |
| `generation.params.ratios[]`                | object[] | 是   | 比例选项列表；每项含 `value`（接口入参）、`label`（展示名）、`default`（可选布尔，标记默认选中）                        |
| `generation.params.resolutions[]`           | object[] | 是   | 分辨率选项列表；结构同 ratios                                                                  |
| `generation.params.counts[]`                | object[] | 是   | 生成数量选项列表；`value` 为整数                                                                |
| `generation.params.defaults`                | object   | 是   | 三维默认值快捷引用（`ratio` / `resolution` / `count`），与各选项中 `default:true` 对应                 |
| `generation.cost`                           | object   | 是   | 积分定价矩阵；一级 key = member_type（`basic`/`standard`/`advanced`），二级 key = resolution value；值 = 单张积分数 |
| `usage_guide_url`                           | string   | 否   | 使用指南 URL；缺失时隐藏入口                                                                    |


### 6.3 三级降级策略


| 层级       | 条件             | 行为                    |
| -------- | -------------- | --------------------- |
| L1 云控成功  | 接口正常返回         | 渲染云控数据 + 写入本地缓存       |
| L2 缓存兜底  | 云控拉取失败 + 本地有缓存 | 渲染缓存数据，后台静默重试云控；用户无感知 |
| L3 硬编码兜底 | 云控拉取失败 + 无本地缓存 | 渲染硬编码种子数据             |


**硬编码兜底要点**：配方列表取设计稿中的前 8 个默认配方；自定义分类兜底取上线时的云控快照（初始含妆容/发型/服装/身材/背景/风格共 6 个分类，每个分类 6 个默认选项）；`prompt_prefix` 兜底见 §6.1 各分类示例；生成模型兜底 `nami-portrait-retouch-1`；`prompt_template` 兜底为「帮我修改上传的图片，保持其他所有内容不变，只修改以下部分：\n{{RETOUCH_PARAMS}}」；参数兜底为比例=自适应、分辨率=2K、数量=4；定价兜底为 2K=2积分/张、4K=4积分/张。

### 6.4 字段级降级


| 缺失字段                                                 | 降级行为                                                |
| ---------------------------------------------------- | --------------------------------------------------- |
| `recipes` 数组为空                                       | 配方 Tab 展示空态「暂无内容」；自定义 Tab 正常可用                     |
| `recipes[].recipe_name`                              | 该配方槽位展示缩略图，名称位置留空                                   |
| `recipes[].thumbnail_url`                            | 灰色占位图（`_global-exception-conventions.md` §2.3｜v0.7） |
| `recipes[].params` 引用的 option_id 在 options 中不存在      | 继承时忽略该字段，对应分类保持未选；拼接时跳过该分类                   |
| `custom_categories` 数组为空                             | 自定义 Tab 展示空态「暂无内容」；配方 Tab 正常可用                     |
| `custom_categories[].prompt_prefix` 缺失              | 该分类在 prompt 拼接时降级为 `{label}：`（如「选择妆容：」）并上报告警       |
| `custom_categories[].sort_order` 缺失                 | 按 `sort_weight` 降序作为拼接顺序兜底并上报告警                      |
| `custom_categories[].options` 为空                     | 该分类项展示但置灰不可点击                                       |
| `custom_categories[].options[].prompt_fragment` 缺失   | 该选项置灰不可选                                            |
| `generation.model_id` 对应的模型在 `image_model_list` 中不存在 | 降级到 `image_model_list` 第一个模型并上报告警                   |
| `generation.prompt_template` 缺失                      | 降级到硬编码兜底模板（§6.1 JSON 示例中的完整模板）并上报告警；功能不中断           |
| `generation.params` 整体缺失                             | 使用硬编码默认参数（比例=自适应、分辨率=2K、数量=4）                      |
| `generation.params.ratios` 选项为空                      | 降级到硬编码 `["adaptive","16:9","9:16","1:1"]`            |
| `generation.cost` 缺失                                 | 积分预估展示「--」；提交时由服务端实时返回真值并按余额判定处理                    |
| `usage_guide_url` 为空                                 | 使用指南入口隐藏                                            |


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
  生成中 --> 已删除: 删除二次确认通过（积分按 §4 R7 退还）
```



| 状态  | 用户可见    | 可执行操作                               | 自动流转条件           |
| --- | ------- | ----------------------------------- | ---------------- |
| 待提交 | 是（左栏草稿） | 上传/删除人像、切换 Tab、选配方/自定义、调整参数、提交      | —                |
| 生成中 | 是（右栏卡片） | 删除                                  | 接口返回成功 / 失败 / 超时 |
| 成功  | 是（右栏卡片） | 下载 / 删除 / 全屏预览                      | —                |
| 失败  | 是（右栏卡片） | 重新生成 / 重新编辑 / 删除                    | —                |
| 已删除 | 否       | —                                   | —                |


---

## 8. 异常与边界 Checklist

本表汇总跨节异常并补全十类边界；具体文案以 §3 内联表为权威，本表仅作回归索引。


| 类别   | 场景                                        | 处理形式                  | 锚点 / 本 PRD 新起 key                                                                        |
| ---- | ----------------------------------------- | --------------------- | ---------------------------------------------------------------------------------------- |
| 网络   | 上传中断 / 提交失败 / 列表拉取失败 / 下载失败               | Inline 重试 / Toast     | §2.1｜v0.7                                                                                |
| 数据   | 配方为空 / 选项为空 / 结果图加载失败 / 重新编辑素材过期          | 空态 / 静默降级 / Toast     | §2.3｜v0.7 + 本 PRD `portrait_retouch_reedit_material_expired`                             |
| 权限   | 未登录 / 登录过期 / 会员限制                         | Modal                 | §2.2 / §2.3｜v0.7                                                                         |
| 输入   | 文件格式 / 文件大小 / 无人像提交 / 无配置提交 / 图片解码失败     | Toast                 | §2.4｜v0.7 + 本 PRD `portrait_retouch_submit_no_portrait` `portrait_retouch_submit_no_config` `portrait_retouch_material_decode_fail` |
| 并发   | 防抖期内重复点击 / 任务并发上限                         | 静默忽略 / Toast          | §2.5｜v0.7                                                                                |
| 时序   | 任务超时 / 轮询失败                               | Inline 刷新 / 静默纠偏      | §2.8｜v0.7                                                                                |
| 第三方  | 上游模型不可用 / 内容审核 / 配方配置拉取失败 / 分类配置拉取失败     | Toast / Modal / 静默降级  | §2.7｜v0.7                                                                                |
| 计费   | 预估失败 / 余额不足 / 退还到账                        | Modal / 静默刷新          | §2.6｜v0.7                                                                                |
| 兼容   | 浏览器不支持图片解码格式                              | Inline                | §2.9｜v0.7                                                                                |
| 状态保持 | 切走页面回来 / 刷新页面                             | 草稿保留 / 任务以接口为准；刷新丢失草稿 | 待回流 §2.10                                                                                |


---

## 9. 验收标准

1. **云控渲染**：修改云控配置（新增/隐藏配方、调整自定义分类选项、变更参数选项），刷新页面后变更生效，前端无需发版。
2. **三级降级**：断开云控接口 → 页面展示缓存数据；清除缓存后断开接口 → 页面展示硬编码兜底数据；三种模式下工具功能完整。
3. **人像上传**：上传 1 张人像，缩略图正确展示；替换/删除后状态正确；格式/大小不合规时 Toast 提示。
4. **配方选择**：外层网格单选切换正常；「查看更多」浮层打开后全量展示；浮层选中后外层同步更新。
5. **自定义选择**：分类列表按云控排序展示；点击分类打开选项面板；选项单选正常；不选代表不修改；已选分类在列表中展示选中标识。
6. **配方→自定义继承**：选中配方后切到自定义 Tab，对应分类自动预填配方映射值；自定义修改后切回配方 Tab，配方高亮已清除。
7. **Tab 提交逻辑**：配方 Tab 激活 + 有选中配方 → 提交成功；自定义 Tab 激活 + 至少一个分类有选项 → 提交成功；当前 Tab 无有效配置 → 拦截 Toast。
8. **提交判定链**：未登录 → 登录 Modal；会员限制 → 开通会员 Modal；积分不足 → 充值 Modal；并发上限 → Toast；各环节成功返回后自动恢复提交。
9. **任务三态**：提交后右栏出现生成中卡片 → 成功后展示结果图 → 失败后展示「重新生成」+「重新编辑」双 CTA。
10. **全屏预览**：左「原图」右「精修图」正确展示；分页器切换多结果正常；缩略图高亮同步；关闭后保留滚动位。
11. **埋点覆盖**：§11 清单中所有事件均正常上报，字段值合规。
12. **Prompt 拼接顺序固定**：同样的配方/自定义选择，多次提交生成的 prompt 完全一致；拼接行顺序始终与各分类 `sort_order` 升序一致，不随展示排序变化；运营修改 `sort_order` 后刷新即生效。
13. **分类动态扩展**：运营在云控新增一个分类（含 category_id / label / prompt_prefix / sort_order / options），刷新页面后自定义 Tab 自动展示新分类项，配方中引用新分类的 option_id 可正常继承和拼接；前端无需发版。

---

## 10. 冲突与待确认项


| 编号  | 事项                                                                                                                                                                         | 状态  |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| C1  | 新增埋点 key `namivideo_portrait_retouch` 需注册到 `_global-tracking-conventions.md` §3.1                                                                                          | 待执行 |
| C2  | 新增 ext 值（`pr_upload` / `pr_recipe_grid` / `pr_recipe_overlay` / `pr_custom_list` / `pr_custom_panel` / `pr_params` / `pr_submit` / `pr_result` / `pr_history` / `pr_guide`）需回流 `_global-tracking-conventions.md` §3.3 | 待回流 |
| C3  | 各分类 `prompt_prefix` 和选项 `prompt_fragment` 的文案质量需与算法侧对齐                                                                                                                       | 待对齐 |
| C4  | 配方 `params` 映射结构需与后端 API 设计对齐                                                                                                                                               | 待对齐 |
| C5  | 自定义分类维度的选项内容需运营侧提供（初始含妆容/发型/服装/身材/背景/风格，后续可动态扩展）                                                                                                                        | 待提供 |
| C6  | 「选择身材」维度涉及身体形态修改，需评估用户感受与合规性                                                                                                                                               | 待评估 |
| C7  | 「选择背景」维度是否仅限预设背景，还是支持用户上传自定义背景——本期按预设处理                                                                                                                                     | 待确认 |
| C8  | 任务历史保留期需与资产库 / 图片生成 PRD 对齐                                                                                                                                                   | 待对齐 |
| C9  | 权益卡点 `portrait_retouch` 需注册到会员中台后台（权益规则导入模板），基础/标准/高级三个等级均配置为「积分商品付费」                                                                                                        | 待执行 |
| C10 | `feature` 枚举 `portrait_retouch` 需回流到 membership-v2 §5.5.2                                                                                                                     | 待回流 |


---

## 11. 数据埋点

本章节字段含义、上报方式、去重/防抖规则按"内联摘取 + 来源锚点"方式呈现；规范本体见 `_global-tracking-conventions.md`（本次内联对齐 v1.0）。

### 11.0 本 PRD 内联的字段与规则

1. **上报通道**（来源：`_global-tracking-conventions.md` §1｜v1.0）：本 PRD 用 `webqdas_c_htm`（action=click）与 `webqdas_p_htm`（action=show / submit / success / fail）两条通道。
2. **业务必填字段**（来源：`_global-tracking-conventions.md` §2.1｜v1.0）：`key=namivideo_portrait_retouch`；`action` 取值 `show / click / submit / success / fail`；`attr=portrait_retouch_page`。
3. **尽力采集字段**（来源：`_global-tracking-conventions.md` §2.2｜v1.0）：`user_id` / `mid` / `m2` 取不到传空字符串，不阻断上报。
4. **本 PRD 使用到的扩展字段**（来源：`_global-tracking-conventions.md` §2.3｜v1.0）：
  - `ext` 取值：`pr_upload` / `pr_recipe_grid` / `pr_recipe_overlay` / `pr_custom_list` / `pr_custom_panel` / `pr_params` / `pr_submit` / `pr_result` / `pr_history` / `pr_guide`。
  - `ext2` 用于细分（如 tab 名、分类 ID+选项 ID、参数维度+新值）。
  - `type` 取 `{动作}_{对象}` 全小写下划线。
  - `task_id` / `work_id` / `recipe_id` / `category_id` / `option_id` / `position` / `duration` / `error_code` / `error_msg` 按规范取值。
5. **去重与防抖规则**（来源：`_global-tracking-conventions.md` §6.1 / §6.2｜v1.0）：曝光类同会话同元素去重；点击类不去重；行为类不去重。
6. **异常上报策略**（来源：`_global-tracking-conventions.md` §6.3｜v1.0）：网络失败静默不重试；业务必填缺失不上报并开发环境 warning；尽力采集缺失传空字符串。

### 11.1 埋点清单


| 埋点名称     | key                       | action  | attr                 | ext               | type                  | 触发时机         | 必填扩展字段                                   | 备注                                                |
| -------- | ------------------------- | ------- | -------------------- | ----------------- | --------------------- | ------------ | ---------------------------------------- | ------------------------------------------------- |
| 页面曝光     | namivideo_portrait_retouch | show    | portrait_retouch_page | -                 | -                     | 首屏渲染可见       | -                                        | 同会话去重                                             |
| 人像上传点击   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_upload         | click_upload_portrait | 点击上传区        | -                                        | -                                                 |
| 人像上传成功   | namivideo_portrait_retouch | success | portrait_retouch_page | pr_upload         | upload_portrait       | 上传完成         | -                                        | -                                                 |
| 人像上传失败   | namivideo_portrait_retouch | fail    | portrait_retouch_page | pr_upload         | upload_portrait       | 上传失败         | error_code、error_msg                     | -                                                 |
| 人像删除     | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_upload         | click_delete_portrait | 点击关闭按钮       | -                                        | -                                                 |
| Tab 切换   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_custom_list    | switch_tab            | 切换 Tab       | ext2（`recipe` / `custom`）                | -                                                 |
| 配方外层选择   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_recipe_grid    | select_recipe         | 点击外层网格配方     | recipe_id、position                       | -                                                 |
| 查看更多点击   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_recipe_grid    | click_view_more       | 点击「查看更多 >」   | -                                        | -                                                 |
| 浮层配方选择   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_recipe_overlay | select_recipe         | 浮层内点击配方      | recipe_id、position                       | -                                                 |
| 分类点击     | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_custom_list    | click_category        | 点击自定义分类项     | ext2（category_id）                        | -                                                 |
| 选项选择     | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_custom_panel   | select_option         | 点击选项         | ext2（`{category_id}:{option_id}`）        | -                                                 |
| 选项取消     | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_custom_panel   | deselect_option       | 再次点击取消选中     | ext2（`{category_id}:{option_id}`）        | -                                                 |
| 使用指南点击   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_guide          | click_usage_guide     | 点击「使用指南」     | -                                        | -                                                 |
| 参数面板打开   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_params         | click_params          | 点击设置图标       | -                                        | -                                                 |
| 参数变更     | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_params         | change_param          | 选中新参数值       | ext2（`{维度}:{值}`，如 `ratio:16:9`）          | -                                                 |
| 立即生成点击   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_submit         | click_submit          | 点击按钮         | recipe_id（配方模式）、ext2（count + tab 标识）    | 置灰态点击不上报；触发收银台时 ext2 末三段复现 `position/feature/flat` |
| 任务提交     | namivideo_portrait_retouch | submit  | portrait_retouch_page | pr_submit         | submit_task           | 通过所有前置判定     | task_id、recipe_id（配方模式）/ category 快照（自定义） | 鉴权入参 `feature=portrait_retouch`                    |
| 任务成功     | namivideo_portrait_retouch | success | portrait_retouch_page | pr_result         | task_success          | 服务端返成功       | task_id、work_id、duration                 | 子任务粒度上报                                           |
| 任务失败     | namivideo_portrait_retouch | fail    | portrait_retouch_page | pr_result         | task_fail             | 服务端返失败/超时/审核 | task_id、error_code、error_msg             | error_msg 用稳定 key                                 |
| 重新生成     | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_result         | click_retry           | 失败卡片点击       | task_id（旧）、ext2（新 task_id）               | superseded_by 链路                                  |
| 重新编辑     | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_result         | click_reedit          | 失败卡片点击       | task_id                                  | 不自动提交                                             |
| 任务删除确认   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_result         | confirm_delete        | 二次确认主按钮      | task_id                                  | -                                                 |
| 结果下载     | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_result         | download_work         | 点击下载         | task_id、work_id                          | -                                                 |
| 结果预览打开   | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_result         | click_preview         | 点击结果图        | task_id、work_id                          | -                                                 |
| 历史缩略图点击  | namivideo_portrait_retouch | click   | portrait_retouch_page | pr_history        | click_history_item    | 点击侧边栏缩略图     | task_id、position                         | -                                                 |


### 11.2 埋点详情

#### 任务成功 / 任务失败

**触发时机**：服务端推送或前端轮询任一感知到子任务终态时；多张子任务各自独立上报，按 task_id + sub_index 区分。

**字段取值**：key=`namivideo_portrait_retouch`、action=`success` 或 `fail`、attr=`portrait_retouch_page`、ext=`pr_result`、type=`task_success` / `task_fail`、task_id、work_id（成功必填）、duration（提交到完成秒数）、error_code / error_msg（失败必填，error_msg 用稳定英文 key）、user_id、mid、m2。

**特殊说明**：前端兜底超时上报的 `timeout` 与服务端真值返回的 `timeout` 通过 error_code 区分。

#### 重新生成

**触发时机**：用户在失败卡片点击「重新生成」并通过所有前置判定后。

**字段取值**：key=`namivideo_portrait_retouch`、action=`click`、attr=`portrait_retouch_page`、ext=`pr_result`、type=`click_retry`、task_id（旧）、ext2（新 task_id）、user_id、mid、m2。

**特殊说明**：旧任务被新任务原位替换，列表去重以 superseded_by 为依据；下游报表按 ext2 串联重生链路。

#### Tab 切换

**触发时机**：用户点击非当前激活的 Tab 时。

**字段取值**：key=`namivideo_portrait_retouch`、action=`click`、attr=`portrait_retouch_page`、ext=`pr_custom_list`、type=`switch_tab`、ext2=`recipe` 或 `custom`（切换到的目标 Tab 标识）、user_id、mid、m2。

**特殊说明**：已在目标 Tab 时重复点击不上报。

#### 选项选择 / 选项取消

**触发时机**：用户在自定义参数选择面板中点击选项时。

**字段取值**：key=`namivideo_portrait_retouch`、action=`click`、attr=`portrait_retouch_page`、ext=`pr_custom_panel`、type=`select_option` 或 `deselect_option`、ext2=`{category_id}:{option_id}`、user_id、mid、m2。

**特殊说明**：ext2 格式为 `{分类英文key}:{选项英文key}`，如 `makeup:natural_light`。

### 11.3 本 PRD 新增枚举


| 字段                | 合规取值                                                                                                                                                                                                                                                                                                                        | 违例取值              |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| recipe_id         | 云控下发的英文 snake_case ID                                                                                                                                                                                                                                                                                                       | 中文配方名             |
| category_id       | 云控下发的英文 snake_case ID（初始包含 `makeup` / `hairstyle` / `clothing` / `body_type` / `background` / `style`，运营新增分类时自动扩展）                                                                                                                                                                                                  | `妆容` / `发型` / 中文  |
| option_id         | 云控下发的英文 snake_case ID                                                                                                                                                                                                                                                                                                       | 中文选项名             |
| ext               | `pr_upload` / `pr_recipe_grid` / `pr_recipe_overlay` / `pr_custom_list` / `pr_custom_panel` / `pr_params` / `pr_submit` / `pr_result` / `pr_history` / `pr_guide`                                                                                                                                                           | 中文等               |
| type              | `click_upload_portrait` / `upload_portrait` / `click_delete_portrait` / `switch_tab` / `select_recipe` / `click_view_more` / `click_category` / `select_option` / `deselect_option` / `click_usage_guide` / `click_params` / `change_param` / `click_submit` / `submit_task` / `task_success` / `task_fail` / `click_retry` / `click_reedit` / `confirm_delete` / `download_work` / `click_preview` / `click_history_item` | 中文等               |
| error_msg         | `timeout` / `censored` / `model_unavailable` / `upload_decode_fail` / `quota_exhausted`                                                                                                                                                                                                                                     | 中文                |
| tab 标识（ext2）      | `recipe` / `custom`                                                                                                                                                                                                                                                                                                         | `配方` / `自定义`      |
| 参数维度（ext2 前缀）     | `ratio` / `resolution` / `count`                                                                                                                                                                                                                                                                                            | `比例` / `分辨率` / `数量` |
| 比例取值（ext2 后缀）     | `adaptive` / `16:9` / `9:16` / `3:4` / `4:3` / `1:1`                                                                                                                                                                                                                                                                       | `自适应` / `横屏`      |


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
| 6   | 埋点章节四小节齐全：11.0（6 子段）/ 11.1（清单表）/ 11.2（散文详情）/ 11.3（新增枚举）   | PASS |
| 7   | 去 ADR 化：PRD 正文、元信息表、附录、变更历史均不含 ADR 编号或链接                  | PASS |


---

## 13. 变更历史


| 日期         | 版本   | 变更内容                                                                                                                                    | 作者  |
| ---------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------- | --- |
| 2026-06-02 | v0.1 | 初版：覆盖人像上传、配方/自定义双 Tab 配置路径（含配方→自定义继承与修改后高亮清除）、配方网格+浮层、自定义分类列表+选项面板、生成参数面板（比例/分辨率/数量）、预设提示词组装（prompt_text / prompt_fragment）、任务三态流转、全屏结果预览、历史记录；云控数据模型与三级降级；按异常 v0.7 / 埋点 v1.0 内联规范 | 李默  |
