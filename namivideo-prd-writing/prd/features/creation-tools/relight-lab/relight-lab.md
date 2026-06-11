# 打光实验室

## TL;DR

打光实验室是「纳米P视频」创作工具下的图生图打光工具：用户上传一张原图，选择光线方向、软硬、亮度、颜色和清晰度后点击生成；系统本地生成不可见 guide 图，与原图一起提交给图片生成公共链路，输出仅改变光影、不改变主体内容的结果图。后台 `namivideo_relight_lab` 管理方向、软硬、强度、默认色、guide 参数、模型、Prompt、生成参数、成本和使用指南；权益卡点 `relight_lab` 负责鉴权、积分消耗和收银台传参。

---

## 一、用户任务流程

```mermaid
flowchart TD
    A[用户进入打光实验室] --> B[上传一张原图]
    B --> C[本地预览并读取原图宽高]
    C --> D[选择方向、软硬、亮度、颜色和清晰度]
    D --> E[点击立即生成]
    E --> F[登录、权益、积分和配置自检]
    F --> G[本地生成 guide 图并压缩原图]
    G --> H[上传原图和 guide 图]
    H --> I[提交图片生成任务]
    I --> J[轮询任务状态]
    J --> K{任务终态}
    K -->|success| L[默认展示第一张结果]
    K -->|failed / cancel / timeout| M[回退原图并保留参数，允许再次生成]
```

1. 用户从创作工具聚合页或导航入口进入打光实验室；未登录用户可查看页面和调整参数，点击生成时统一触发登录、权益和积分拦截。
2. 初始态展示上传入口和后台配置的默认参数：右光、硬光、亮度 50、白色、默认清晰度 2k；guide 图不可见。
3. 用户选择本地图片后，系统只做本地校验、预览、读取宽高和计算最接近比例，不立即上传服务端。
4. 用户调整光线方向、软硬、亮度、颜色和清晰度；拖拽光位球时，松手后吸附到最近的后台方向枚举。
5. 用户点击「立即生成」后，系统按顺序做登录、权益、积分、并发和关键配置自检；任一步失败即停止，不上传、不提交。
6. 自检通过后，系统本地绘制一张黑底线稿 guide 图，压缩原图，再并行上传原图和 guide 图。
7. 上传成功后，系统将两张图、展开后的 Prompt、清晰度、生成数量和打光参数提交到图片生成公共链路，并按任务 ID 查询状态。
8. 任务成功后主图区默认切换到第一张结果，用户可切换原图 / 结果、全屏预览或下载；任务失败时回退原图，保留当前方向、软硬、亮度、颜色和清晰度，可直接再次生成。

---

## 二、范围

**本期包含**：单图上传、本地预览、6 个默认方向、拖拽光位吸附、3 档默认软硬、亮度调节、HEX 颜色、清晰度选择、guide 图本地生成、原图 / guide 图上传、图片生成任务提交与轮询、原图 / 结果切换、全屏预览、当前会话历史、失败重试、删除原图、删除任务、使用指南入口、CMS 发布校验、权益卡点、积分消耗、收银台联调和数据埋点。

**本期不做**：局部蒙版打光、多光源组合、自定义自由 Prompt、结果二次编辑器、视频打光、批量打光、跨会话历史持久化、guide 图对用户可见、收藏、分享、社区模板。

---

## 三、核心能力与规则

### 3.1 原图输入

| 触发 | 行为 | 约束 | 异常 |
|---|---|---|---|
| 进入页面或删除原图 | 展示上传入口和空态素材 | 空态素材读取 `empty_state_material`；素材缺失时使用 C 端默认空态 | 云控失败走默认配置，不阻断上传 |
| 选择本地图片 | 生成本地预览、读取自然宽高、计算最接近比例 | 支持 JPG / PNG / WEBP；选择阶段不上传服务端 | 格式不符提示「仅支持 JPG / PNG / WEBP 格式」；解码失败提示「图片读取失败，请换一张再试」 |
| 点击删除原图 | 释放本地预览地址，清空原图、当前任务和结果 | 不重置方向、软硬、亮度、颜色和清晰度默认值；不清空会话历史 | 删除动作不发服务端请求 |

原图压缩只发生在点击生成且自检通过之后；桌面整理材料记录的目标口径为最大体积 720KB、最长边 1600 像素、输出 JPEG，最终阈值来源见 §九 C13。

### 3.2 打光参数

| 参数 | 用户行为 | 提交 / 生成规则 |
|---|---|---|
| 方向 | 点击方向按钮或拖拽光位球 | 提交 `directions[].value`；Prompt 使用对应 `preset_prompt`；guide 图用对应 `point` 放置光源 |
| 软硬 | 单选柔光 / 中等 / 硬光或后台新增档位 | 提交 `softnesses[].value`；Prompt 使用对应 `preset_prompt`；guide 图用当前档位控制光束范围与边缘 |
| 亮度 | 调整 `light_intensity` 范围内的整数 | 提交 `light_intensity`；Prompt 写入同一数值；guide 图用同一数值控制光束明显程度 |
| 颜色 | 选择或输入 HEX | 提交 6 位 HEX；Prompt 与 guide 图同步使用；非法输入保留上一次有效值 |
| 重置 | 点击重置 | 恢复后台默认方向、软硬、亮度、颜色；清空原图与当前任务；历史记录保留 |

方向和软硬必须且仅能有一个默认项；后台配置异常时，C 端按归一化规则选择列表第一项作为兜底默认。

### 3.3 生成参数与提交前自检

| 项 | 规则 |
|---|---|
| 清晰度 | C 端只暴露清晰度选择；候选集来自 `generation.params.resolutions`，默认值来自 `generation.params.defaults.resolution` |
| 比例 | C 端不暴露比例选择；提交固定 `ratio=adaptive`，真实比例写入 `kwargs.real_ratio` |
| 生成张数 | C 端不暴露数量选择；提交 `generation.params.defaults.count`，必须命中 `generation.params.counts` |
| 积分预估 | 按当前会员等级和清晰度读取 `generation.cost`；读取不到价格时不得提交 |

提交前自检顺序固定：已上传原图 → 已登录 → 会员等级满足 → 积分足够 → 无进行中任务 → 关键配置齐全。任一步失败即停在该步，不生成 guide 图、不上传、不提交。

### 3.4 结果展示与会话历史

| 状态 | 用户看到 | 可执行动作 |
|---|---|---|
| 未上传 | 空态素材和上传入口 | 上传原图、调整默认参数 |
| 已上传未生成 | 原图和原图尺寸 | 调整参数、删除原图、立即生成 |
| 生成中 | 原图上叠生成中提示 | 等待；不可重复提交；可关闭页面 |
| 成功 | 默认展示第一张结果，底部可切换原图 / 结果 | 下载、全屏预览、重新编辑、删除历史任务 |
| 失败 | 回退原图，展示业务化错误 | 保留参数再次生成、修改参数后再生成、删除任务 |

历史记录只在当前会话内有效，按任务创建时间倒序展示；刷新页面或关闭标签后清空，不跨会话持久化。多结果只预留缩略图位置，本期默认展示第一张结果。

---

## 四、状态机

```mermaid
stateDiagram-v2
    [*] --> 待提交
    待提交 --> 上传中 : 点击立即生成且自检通过
    上传中 --> 生成中 : 原图和 guide 图上传成功且生成任务创建成功
    上传中 --> 失败 : 上传失败 / 提交失败
    生成中 --> 成功 : 轮询返回 success 且包含结果 URL
    生成中 --> 失败 : 轮询返回 failed / cancel / 超时
    成功 --> 上传中 : 修改参数后重新生成
    失败 --> 上传中 : 点击再次生成
    成功 --> 已删除 : 删除历史任务
    失败 --> 已删除 : 删除历史任务
```

| 状态 | 含义 | 用户可见 | 可触发动作 |
|---|---|---|---|
| 待提交 | 已上传原图未提交，或删除 / 重置后回到初始任务态 | 原图或空态 | 上传、调参、生成、删除原图 |
| 上传中 | 点击生成后到生成任务创建成功前 | 按钮 Loading，主图仍为原图 | 关闭页面 |
| 生成中 | 已创建生成任务并查询任务状态 | 生成中提示 | 等待、关闭页面 |
| 成功 | 轮询返回 `success` | 结果图和原图 / 结果切换 | 下载、全屏、重新编辑、删除任务 |
| 失败 | 上传、提交、轮询、模型或超时失败 | 原图、错误文案、再次生成入口 | 再次生成、改参数再生成、删除任务 |
| 已删除 | 用户删除历史任务 | 卡片消失 | 不可恢复 |

---

## 五、实现契约

### 5.1 CMS 配置契约

云控 key：`namivideo_relight_lab`。配置后台「智能打光配置」读写此 key；发布内容整体为一个 JSON 对象。

| 字段 | 作用 | 发布 / 运行约束 |
|---|---|---|
| `empty_state_material` | 空态素材 | 支持图片 / 视频；素材缺失时 C 端走默认空态 |
| `directions[]` | 光源方向 | 至少 1 项；每项含 `value` / `label` / `point` / `preset_prompt` / `isDefault`；`point.x/y` 必须在 0-1；必须且仅有 1 个默认项 |
| `softnesses[]` | 光线软硬 | 至少 1 项；每项含 `value` / `label` / `preset_prompt` / `isDefault`；必须且仅有 1 个默认项 |
| `light_intensity` | 亮度范围 | `min < max`；`step > 0`；`default` 落在范围内 |
| `color` | 默认颜色 | 6 位 HEX；当前只管理默认色，不管理预设色板 |
| `guide` | guide 图绘制与导出 | 管理输出格式、质量、体积上限、背景和线稿参数 |
| `generation.model_id` | 模型 ID | 必填；可从公共模型列表同步 |
| `generation.prompt_template` | Prompt 模板 | 必填且包含 `{{RELIGHT_PARAMS}}` |
| `generation.params` | 比例、清晰度、生成数量与默认值 | 各候选集非空；默认值必须命中候选集 |
| `generation.cost` | 会员等级 × 清晰度的单张积分价格 | 不允许负数；当前默认三档会员同价 |
| `usage_guide_*` | 使用指南入口 | URL 为空时隐藏入口 |

不在 `namivideo_relight_lab` 中配置的字段：`enable`、`page_title`、`page_subtitle`、`route`、`upload_compress`、`generation.model_name`、`generation.model_mode`、`generation.submit`、`generation.polling`。这些字段如需使用，必须来自公共图片生成层、业务固定值或后续配置后台扩展。

默认值口径：方向默认右光，软硬默认硬光，亮度默认 50，颜色默认白色，清晰度默认 `2k`，生成数量默认 1，guide 默认输出 JPEG，体积上限 122880 字节。

### 5.2 资源与上传契约

| 资源 | 生成 / 上传时机 | 规则 |
|---|---|---|
| 用户原图 | 点击生成且自检通过后 | 选择文件阶段不上传；上传前按公共链路压缩；作为第一参考输入 |
| guide 图 | 点击生成且自检通过后本地绘制 | 不展示给用户；作为第二参考输入 |

guide 图绘制规则：

1. 按 `guide.background` 绘制背景，按 `guide.line_color` 绘制边框、地面线、主体占位线稿和灯具线稿。
2. 光源位置来自当前方向的 `point`；拖拽光位球必须先吸附为方向枚举，再绘制。
3. 光束从灯具位置指向固定主体目标点；不读取原图内容做局部识别。
4. 软硬控制光束范围和边缘，亮度控制光束明显程度，颜色使用当前 HEX。
5. 按 `guide.output_mime` / `guide.quality` / `guide.max_bytes` 导出；压缩后仍超过上限时，停止提交并提示「打光参考图生成失败，请稍后再试」。

guide 图不得进入主图区、缩略图、全屏预览、下载、历史记录和埋点素材字段。

### 5.3 生成链路业务契约

生成链路复用「纳米P视频」图片生成公共能力，不单独建设打光专用生成服务。具体接口路径、请求体字段、响应结构和 SDK 方法名由研发接口规范维护，本 PRD 只规定业务输入、顺序、状态和结果规则。

| 业务输入 | 来源 | 规则 |
|---|---|---|
| 第一参考输入 | 用户原图 | 必须是用户上传并压缩后的原图；顺序不可与 guide 图对调 |
| 第二参考输入 | guide 图 | 必须是 §5.2 本地绘制并上传后的 guide 图；对用户不可见 |
| Prompt | §5.4 展开结果 | 必须已完成动态参数替换；用户不可编辑自由 Prompt |
| 清晰度 | 用户当前选择 | 候选集和默认值来自 `generation.params.resolutions` |
| 生成数量 | CMS 默认值 | C 端不暴露数量选择；读取 `generation.params.defaults.count` |
| 打光参数 | 用户当前方向、软硬、亮度、颜色 | 同时进入 Prompt、guide 图和生成任务上下文 |
| 真实比例 | 原图自然宽高计算 | 用户不选择比例；系统按原图尺寸计算并随任务提交 |

业务硬约束：

- 第一参考输入必须是用户原图，第二参考输入必须是 guide 图；顺序错误时前端拦截，不创建任务。
- 生成模式必须使用支持双参考输入的图生图能力；具体技术字段以研发接口规范为准。
- 打光实验室最终结果必须来自模型任务成功结果，不得用前端本地滤镜、guide 图叠加或假效果冒充。
- 任务创建成功后进入查询状态；成功时展示首个结果，失败、取消或超时时回退原图并保留参数。
- 若后续支持多结果，默认仍展示第一张结果，其余结果只扩展缩略图选择，不改变主流程。

### 5.4 Prompt 契约

Prompt 由 `generation.prompt_template` 唯一生成。C 端把当前方向 `preset_prompt`、软硬 `preset_prompt`、亮度值和 HEX 颜色展开为 `{{RELIGHT_PARAMS}}` 参数块。

模型输入定义：

| 输入 | 含义 | 约束 |
|---|---|---|
| Image 1 | 用户原图 | 必须保留主体、构图、材质、文字、Logo 和对象细节 |
| Image 2 | guide 图 | 仅表达光线方向、阴影位置、高光位置、亮度、软硬和颜色 |
| Prompt | 打光编辑约束 | 只允许改光影，不允许改主体内容 |

模型不得复制 guide 图中的黑底、线稿、边框、灯具、主体占位、箭头或光束示意元素；若结果出现 guide 伪影，按模型结果异常归因，不允许把 guide 图作为用户可见预览来规避。

输出规则：只输出最终编辑后的图片，不输出多图拼接、过程图、guide 图或文字说明。

### 5.5 权益与计费契约

本工具在会员中台注册一个权益卡点 ID，用于 SDK 鉴权入参和中台侧数据统计。

| 权益项名称 | 权益卡点 ID | 权益卡点名称 | 使用规则类型 | 说明 |
|---|---|---|---|---|
| 创作工具-打光实验室 | `relight_lab` | 打光实验室 | 积分商品付费 | 所有会员等级共用此卡点 ID；前端提交鉴权时传给 SDK；单次积分数从 `namivideo_relight_lab.generation.cost` 读取 |

收银台拉起传参：

| 场景 | position | feature | flat |
|---|---|---|---|
| 点击「立即生成」触发会员 / 余额拦截 | `gen_submit` | `relight_lab` | `""` |
| 点击顶栏积分 / 会员胶囊 | `nav_capsule` | `relight_lab` | `""` |
| 点击积分明细面板 CTA | `nav_panel_cta` | `relight_lab` | `""` |
| 失败态点击「再次生成」遇积分不足 | `gen_submit` | `relight_lab` | `retry` |

消耗与鉴权规则：

- 点击生成后，先按 `relight_lab` 做权益 SDK 鉴权，再按当前清晰度读取积分价格。
- 当前实现层面三档清晰度共用 `relight_lab` 卡点，会员等级门槛恒为通过；后续若要区分门槛，只改云控成本或中台权益配置，不改主流程。
- 登录、权益或积分拦截成功返回后，自动恢复用户原提交动作；失败态重试遇余额不足时，收银台 `flat=retry`。

---

## 六、异常与边界

| 类别 | 触发 | 文案 / 处理 |
|---|---|---|
| 输入格式 | 文件扩展名或 MIME 不在白名单 | Toast「仅支持 JPG / PNG / WEBP 格式」；不进入已选态 |
| 输入大小 | 文件超过单文件大小上限 | Toast「图片大小超出限制，请换一张再试」；不进入已选态 |
| 图片解码 | 文件可读但解码失败或读不到宽高 | Toast「图片读取失败，请换一张再试」；保留原状态 |
| 本地权限 | 浏览器拒绝读取本地图片 | Toast「浏览器拒绝访问图片，请检查权限或换一张」 |
| 未登录 | 未登录点击生成 | 弹登录；登录成功后恢复提交动作 |
| 登录过期 | 登录态过期 | Toast「登录已过期，请重新登录」并拉起登录 |
| 权益不足 | 会员等级不满足 | 收银台「当前清晰度需要更高等级会员」 |
| 积分不足 | 积分余额不足 | 收银台「当前积分不足，前往充值」 |
| 并发 | 已有进行中任务 | Toast「上一张正在生成，请稍后再试」 |
| 配置缺失 | 模型 ID 或 Prompt 模板缺失且兜底失败 | Toast「服务繁忙，请稍后再试」；不提交 |
| guide 生成 | canvas 不支持、导出失败、压缩后仍超限 | Toast「打光参考图生成失败，请稍后再试」；不上传、不提交 |
| 上传 / 提交 | 原图、guide 图上传失败或生成任务创建失败 | Toast「提交失败，请稍后重试」；保留原图和参数 |
| 轮询终态 | `failed` / `cancel` / 超时 | 主图回退原图，展示业务化错误，允许再次生成 |
| 模型结果 | 结果出现 guide 伪影或内容被改动 | 归为模型结果异常；不允许以前端假效果替代 |

---

## 七、验收标准

**配置加载**

1. 云控正常时，默认方向、软硬、亮度、颜色、清晰度、生成数量、成本和使用指南与 `namivideo_relight_lab` 一致。
2. 云控缺失或部分字段异常时，C 端按默认配置归一化；模型 ID 或 Prompt 模板最终仍缺失时不得提交。
3. 配置后台发布时，方向、软硬、强度、默认色、guide、模型 ID、Prompt 模板、生成参数和成本矩阵校验失败不得发布。

**上传与参数**

4. 选择 JPG / PNG / WEBP 可进入已选态；非法格式、超大文件、解码失败按 §六文案处理。
5. 选择文件后不触发资源上传；点击生成且自检通过后才上传原图和 guide 图。
6. 方向按钮和拖拽光位球最终都映射为 `directions[].value`；Prompt 展开使用对应 `preset_prompt`。
7. 软硬、亮度、颜色和清晰度提交值均命中后台配置或有效用户输入；非法 HEX 保留上一次有效值。

**guide 与 Prompt**

8. guide 图按 §5.2 规则绘制和导出，且在主图区、缩略图、全屏、下载、历史记录中不可见。
9. Prompt 替换后不再包含 `{{RELIGHT_PARAMS}}`；`prompt` 与 `origin_prompt` 完全一致，并包含禁止复制 guide 伪影的约束。

**提交与任务**

10. 生成链路满足 §5.3 业务输入、双参考输入顺序、真实比例计算、生成数量和打光参数上下文要求。
11. 打光实验室不得建设独立打光专用生成服务；具体接口由研发接口规范维护。
12. 生成任务创建成功后进入状态查询；成功展示首个结果，失败、取消或超时进入失败态。

**结果与恢复**

13. 成功后默认展示第一张结果，原图 / 结果切换不消耗积分、不重新提交。
14. 失败后回退原图，保留方向、软硬、亮度、颜色和清晰度，可直接再次生成。
15. 删除原图、删除任务和重置均不发服务端请求；删除原图清空当前任务，历史记录按当前会话规则处理。

**权益与埋点**

16. 点击生成触发 `relight_lab` 权益鉴权和积分预估；余额不足或会员不足按 §5.5 收银台传参。
17. 数据埋点 §八清单在对应交互、提交、任务终态、失败、下载、预览和历史操作后命中。

---

## 八、数据埋点

本章节字段含义、上报方式、去重 / 防抖规则按内联完整副本 + HTML 注释来源锚点方式呈现；本次对齐 `_global-tracking-conventions.md` v1.1。

### 8.0 本 PRD 内联的字段与规则

1. **上报通道**：点击类事件使用 `webqdas_c_htm`；页面曝光、上传成功 / 失败、任务提交、任务成功 / 失败使用 `webqdas_p_htm`。<!-- src: _global-tracking-conventions.md §1 v1.1 -->
2. **业务必填字段**：`key=namivideo_relight_lab`；`action` 使用 `show` / `click` / `submit` / `success` / `fail`；`attr=relight_lab_page`。<!-- src: _global-tracking-conventions.md §2.1 v1.1 -->
3. **尽力采集字段**：`user_id` / `mid` / `m2` 取不到传空字符串，不阻断上报。<!-- src: _global-tracking-conventions.md §2.2 v1.1 -->
4. **本 PRD 使用到的扩展字段**：`ext` 区分页面、上传、参数、提交、结果、历史和指南；`ext2` 承载当前参数值、任务状态或失败阶段；`type` 承载具体操作类型；`task_id`、`work_id`、`duration`、`error_code`、`error_msg` 按任务与失败场景填充。<!-- src: _global-tracking-conventions.md §2.3 v1.1 -->
5. **去重与防抖规则**：页面曝光同会话同 `attr` 只报一次；点击类不去重；参数调整按最终生效值上报；任务提交和任务终态每次任务都上报；快速连续点击按通用防抖处理。<!-- src: _global-tracking-conventions.md §6.1/§6.2 v1.1 -->
6. **异常上报策略**：埋点网络失败静默丢弃，不影响业务；`key` / `action` / `attr` 缺失则该条不上报；`user_id` / `mid` / `m2` 缺失传空字符串。<!-- src: _global-tracking-conventions.md §6.3 v1.1 -->

### 8.1 埋点清单

| 埋点名称 | key | action | attr | ext | type | 触发时机 | 必填扩展字段 | 备注 |
|---|---|---|---|---|---|---|---|---|
| 页面曝光 | namivideo_relight_lab | show | relight_lab_page | rl_page | - | 进入页面首屏可见 | - | 同会话去重 |
| 原图上传点击 | namivideo_relight_lab | click | relight_lab_page | rl_upload | click_upload_original | 点击原图上传入口 | - | - |
| 原图读取成功 | namivideo_relight_lab | success | relight_lab_page | rl_upload | upload_original | 本地文件校验、解码和预览成功 | ext2（文件 MIME） | 选择阶段不上传服务端 |
| 原图读取失败 | namivideo_relight_lab | fail | relight_lab_page | rl_upload | upload_original | 本地文件校验或解码失败 | error_code、error_msg | error_msg 用稳定英文 key |
| 原图删除 | namivideo_relight_lab | click | relight_lab_page | rl_upload | click_delete_original | 点击删除原图 | - | 不发服务端请求 |
| 方向快捷选择 | namivideo_relight_lab | click | relight_lab_page | rl_direction | change_direction | 点击方向按钮 | ext2（direction value） | 不上报中文标签 |
| 方向拖拽吸附 | namivideo_relight_lab | click | relight_lab_page | rl_direction | drag_direction | 拖拽光位球并松手吸附 | ext2（direction value） | 只报最终吸附值 |
| 软硬切换 | namivideo_relight_lab | click | relight_lab_page | rl_softness | change_softness | 选中软硬档位 | ext2（softness value） | 不上报 `preset_prompt` |
| 亮度调整 | namivideo_relight_lab | click | relight_lab_page | rl_brightness | change_brightness | 亮度值最终生效 | ext2（整数值） | 拖动中不连续上报 |
| 颜色调整 | namivideo_relight_lab | click | relight_lab_page | rl_color | change_color | 颜色值最终生效 | ext2（HEX） | 非法输入不生效不上报 |
| 参数重置 | namivideo_relight_lab | click | relight_lab_page | rl_params | click_reset | 点击重置 | - | 历史记录保留 |
| 参数面板开合 | namivideo_relight_lab | click | relight_lab_page | rl_params | toggle_params | 展开或收起生成参数面板 | ext2（open / close） | - |
| 清晰度切换 | namivideo_relight_lab | click | relight_lab_page | rl_params | change_resolution | 选中清晰度 | ext2（resolution value） | 用配置 value |
| 立即生成点击 | namivideo_relight_lab | click | relight_lab_page | rl_submit | click_submit | 点击立即生成 | ext2（resolution value） | 置灰态点击不上报 |
| 任务提交 | namivideo_relight_lab | submit | relight_lab_page | rl_submit | submit_task | 登录、权益、积分、并发和配置自检均通过后创建任务 | task_id、ext2（resolution value） | 鉴权入参 `feature=relight_lab` |
| 提交失败 | namivideo_relight_lab | fail | relight_lab_page | rl_submit | submit_task | 上传原图、上传 guide 图或创建任务失败 | error_code、error_msg、ext2（失败阶段） | 保留原图和参数 |
| 任务成功 | namivideo_relight_lab | success | relight_lab_page | rl_result | task_success | 任务返回成功 | task_id、work_id、duration、ext2（resolution value） | 默认展示第一张结果 |
| 任务失败 | namivideo_relight_lab | fail | relight_lab_page | rl_result | task_fail | 任务失败、取消或超时 | task_id、error_code、error_msg、ext2（失败子原因） | 回退原图并保留参数 |
| 再次生成点击 | namivideo_relight_lab | click | relight_lab_page | rl_submit | click_retry | 失败态点击再次生成 | task_id、ext2（retry） | 若余额不足，收银台 `flat=retry` |
| 重新编辑点击 | namivideo_relight_lab | click | relight_lab_page | rl_submit | click_reedit | 成功态点击重新编辑 | task_id、ext2（reedit） | 不自动提交 |
| 历史任务删除 | namivideo_relight_lab | click | relight_lab_page | rl_history | click_delete_task | 删除历史任务 | task_id、ext2（success / fail） | 不可恢复 |
| 结果下载 | namivideo_relight_lab | click | relight_lab_page | rl_result | download_work | 点击下载结果 | task_id、work_id、ext2（resolution value） | - |
| 全屏预览打开 | namivideo_relight_lab | click | relight_lab_page | rl_result | click_preview | 打开全屏预览 | task_id、ext2（origin / result） | - |
| 历史卡片点击 | namivideo_relight_lab | click | relight_lab_page | rl_history | click_history_item | 点击当前会话历史卡片 | task_id、position、ext2（任务状态） | 当前会话内有效 |
| 使用指南点击 | namivideo_relight_lab | click | relight_lab_page | rl_guide | click_usage_guide | 点击使用指南入口 | - | URL 为空时入口隐藏不上报 |
| 原图 / 结果切换 | namivideo_relight_lab | click | relight_lab_page | rl_result | switch_image_view | 切换原图或结果视图 | task_id、ext2（origin / result） | 不消耗积分 |

### 8.2 埋点详情

#### 任务提交
**触发时机**：点击立即生成后，登录、权益、积分、并发、关键配置、原图压缩、guide 图生成、原图上传和 guide 图上传均成功，生成任务创建成功时上报。
**字段取值**：key=`namivideo_relight_lab`、action=`submit`、attr=`relight_lab_page`、ext=`rl_submit`、type=`submit_task`、task_id、ext2=`resolution:{当前清晰度}`、user_id、mid、m2。
**特殊说明**：本事件不在点击立即生成时提前上报；自检或上传失败走「提交失败」事件，避免把未创建任务的动作计为提交。

#### 任务成功 / 任务失败
**触发时机**：状态查询返回成功、失败、取消或超过本 PRD 约定超时阈值时上报。
**字段取值**：成功时 key=`namivideo_relight_lab`、action=`success`、attr=`relight_lab_page`、ext=`rl_result`、type=`task_success`、task_id、work_id、duration、ext2=`resolution:{当前清晰度}`、user_id、mid、m2；失败时 action=`fail`、type=`task_fail`，必填 task_id、error_code、error_msg、ext2=`reason:{失败子原因}`。
**特殊说明**：任务失败后用户再次生成会产生新的任务提交事件；旧任务与新任务通过失败态重试点击事件中的 task_id 串联。

#### 参数调整
**触发时机**：方向、软硬、亮度、颜色或清晰度的用户选择最终生效时上报；拖拽和连续调整只报最终值。
**字段取值**：key=`namivideo_relight_lab`、action=`click`、attr=`relight_lab_page`、ext 按参数域取 `rl_direction` / `rl_softness` / `rl_brightness` / `rl_color` / `rl_params`，type 取 `change_direction` / `drag_direction` / `change_softness` / `change_brightness` / `change_color` / `change_resolution`，ext2 填配置 `value` 或最终生效值，user_id、mid、m2。
**特殊说明**：方向、软硬和清晰度不上报中文标签、坐标对象或 `preset_prompt`；非法颜色输入不改变有效值，因此不上报。

#### 结果操作
**触发时机**：用户下载结果、打开全屏预览、切换原图 / 结果、点击历史卡片、删除历史任务时上报。
**字段取值**：key=`namivideo_relight_lab`、action=`click`、attr=`relight_lab_page`、ext=`rl_result` 或 `rl_history`，type 按清单取值，task_id 必填；涉及结果文件时 work_id 必填；ext2 按操作填 `origin` / `result` / `success` / `fail` / 当前清晰度。
**特殊说明**：guide 图不可见、不可下载、不可预览，因此任何结果操作事件都不得携带 guide 图 URL 或 guide 素材标识。

### 8.3 本 PRD 新增枚举

| 字段 | 合规取值 | 违例取值 |
|---|---|---|
| key | `namivideo_relight_lab` | `namivideo_打光实验室` / `relight` |
| attr | `relight_lab_page` | `打光实验室页` / `webqdas_p_htm` |
| ext | `rl_page` / `rl_upload` / `rl_direction` / `rl_softness` / `rl_brightness` / `rl_color` / `rl_params` / `rl_submit` / `rl_result` / `rl_history` / `rl_guide` | `页面` / `上传` / `result_panel` |
| type | `click_upload_original` / `upload_original` / `change_direction` / `drag_direction` / `change_softness` / `change_brightness` / `change_color` / `click_submit` / `submit_task` / `task_success` / `task_fail` / `click_retry` / `click_reedit` / `download_work` / `click_preview` / `switch_image_view` | `page_view` / `param_update` / `点击生成` |
| ext2 参数值 | `resolution:2k` / `right` / `hard` / `origin` / `result` / `reason:timeout` | `右光` / `硬光` / 坐标对象 / Prompt 文本 |

---

## 九、冲突与待确认项

| 编号 | 项 | 现状 | 待确认 |
|---|---|---|---|
| C1 | 埋点 key / ext / type 注册 | 新增页面、上传、调参、提交、任务、结果、历史和指南事件 | 回流至埋点规范 |
| C2 | 异常 key 新增 | `relight_lab_material_decode_fail`、`relight_lab_submit_no_image` | 回流至异常规范 |
| C3 | 定价矩阵 | 当前默认 `1k:4` / `2k:8` / `4k:16`，三个会员档同价 | 待运营和计费团队确认最终价格 |
| C4 | 轮询超时 | 当前 5 分钟无终态置失败 | 待服务端确认最长任务时长 |
| C5 | 内容审核命中 | 当前使用通用错误 | 待审核团队确认是否需要分级文案 |
| C6 | 历史记录上限 | 当前只限当前会话且不设条数上限 | 待评估是否需要会话内上限 |
| C7 | 颜色色板配置 | 当前后台只管理默认色 `color` | 待确认是否需要运营可配色板 |
| C8 | 拖拽吸附阈值 | 当前一律取最近方向锚点 | 待确认是否需要圆外拖拽提示 |
| C9 | 使用指南链接 | 后台支持 `usage_guide_*` | 待运营提供正式链接 |
| C10 | 中台权益卡点注册 | 本 PRD 定义 `relight_lab` 卡点 | 待运营按中台模板注册 |
| C11 | 收银台 `feature` 枚举 | 本 PRD 新增 `feature=relight_lab` | 待回流至会员中台枚举 |
| C12 | 生成链路接口规范 | 具体接口路径、请求字段、响应字段和 SDK 方法名不在本 PRD 维护 | 待研发接口规范确认并作为开发跳转材料 |
| C13 | 原图压缩口径 | 桌面整理材料要求最大体积 720KB、最长边 1600 像素、输出 JPEG | 待与公共上传链路确认最终阈值 |
| C14 | 方向 / 软硬新增项 ID 稳定性 | 后台新增项可能生成不可编辑 ID | 若进入长期接口或埋点契约，需评估是否增加稳定 key |
| C15 | 整理材料建议 CMS 字段差异 | 整理材料建议 CMS 管理启用开关、页面标题、副标题、路由、模型名称、生成模式、scene、kwargs、上传压缩；当前后台未实现 | 待产品决定是否扩展配置后台；未扩展前按本 PRD 契约执行 |

---

## 十、变更历史

| 日期 | 版本 | 变更内容 | 作者 |
|---|---|---|---|
| 2026-06-09 | v0.1 | 首次起稿；定义双图输入、`ratio=adaptive` + `kwargs.real_ratio`、权益卡点和埋点清单 | 李默 |
| 2026-06-10 | v0.3 | 对齐 CMS `feature-add-smart-lighting_20260609` 实现，移除未实现的配置字段，保留公共层字段差异为待确认 | 李默 |
| 2026-06-10 | v0.4 | 对照桌面整理材料补回点击生成才上传、guide 图绘制、Prompt 禁止复制伪影、公共生成链路、任务创建和状态查询业务规则 | 李默 |
| 2026-06-10 | v0.5 | 按 PRD 主干与实施契约分层写法试点重构：新增「用户任务流程」第一章，压缩重复业务规则库和自检表，集中整理 CMS / 资源上传 / 生成链路业务 / Prompt / 权益与计费契约，AC 改为按风险分组 | 李默 |
| 2026-06-10 | v0.6 | 收窄生成链路边界：删除接口路径、请求体 JSON、响应字段示例和 SDK 方法名，保留双参考输入顺序、Prompt 拼接、任务状态、成功 / 失败结果规则；接口 schema 改由研发接口规范维护 | 李默 |
| 2026-06-10 | v0.7 | 修正数据埋点章节：按埋点规范 v1.1 改为 X.0 / X.1 / X.2 / X.3 结构，恢复 `key/action/attr/ext/type` 标准语义，移除 `expose/change` 等非标准 action，并补齐新增枚举表 | 李默 |
