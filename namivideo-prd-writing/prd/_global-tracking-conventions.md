# 全局数据埋点规范

> 本文件定义纳米P视频 Web 产品的数据埋点规范，包括埋点字段结构、命名约定、触发时机、上报方式。所有功能 PRD 在描述埋点需求时，**必须遵循本文件的规范**。
>
> 修改本文件前，先在 `decisions/adr/` 新增一条决策记录，再改本文。

---

## 0. 设计原则

1. **行为完整性**：用户行为链路必须闭环，从曝光（show）→ 点击（click）→ 行为结果（submit/success/fail）全程可追踪。
2. **字段标准化**：同类事件使用统一字段名和取值枚举，不同模块不得各自定义。
3. **最小必要**：仅采集业务分析必需的字段，不过度采集。
4. **可回溯**：每条埋点必须包含用户标识（user_id）、设备标识（mid/m2）、时间戳，确保可关联分析。
5. **前端优先**：埋点由前端触发上报，服务端仅在前端无法感知的场景（如异步任务完成）补充埋点。
6. **取值稳定性**：枚举型字段（如 `tab_name` / `material_type` / `model_id` / `video_resolution` 等）的上报值必须是稳定的英文 key 或数字/符号组合，**禁止直接灌入界面显示文案**（尤其禁止中文）。原因：界面文案可能改版、可能多语言，把显示名当 key 用会破坏跨版本报表聚合。自由文本型字段（如 `search_keyword`）不在此列，但各 PRD 需显式声明字段属性。具体命名规则见 §3.5。

---

## 1. 埋点上报方式

| 上报方式 | 适用场景 | 说明 |
|---|---|---|
| **webqdas_c_htm** | 点击类事件（action=click） | 用户主动触发的交互行为 |
| **webqdas_p_htm** | 曝光类事件（action=show）、悬停类事件（action=hover）、行为类事件（action=submit/success/fail） | 页面/组件展示、深度悬停、任务提交、结果反馈 |

**调用时机**：
- **曝光（show）**：元素进入可视区域即上报，同一元素同一会话仅上报一次（去重）。
- **点击（click）**：用户点击时立即上报。
- **悬停（hover）**：鼠标在元素上连续停留达到阈值（默认 2 秒，业务可覆盖）时上报，同一元素同一会话仅上报一次（去重）；仅用于内容型元素的兴趣分析，不用于按钮/Tab/导航等交互型元素。
- **行为（submit/success/fail）**：任务提交时上报 submit，任务完成时上报 success/fail。

---

## 2. 标准字段定义

字段分为三类：**业务必填**（缺失则埋点不上报）、**尽力采集**（取不到传空字符串，不阻断上报）、**扩展字段**（按场景选填）。

### 2.1 业务必填字段（缺失则不上报，由前端校验）

| 字段名 | 类型 | 说明 | 示例 |
|---|---|---|---|
| **key** | string | 一级业务模块标识，全局唯一 | `namivideo_home`（首页）、`namivideo_video_gen`（视频生成） |
| **action** | string | 事件类型 | `show`（曝光）、`click`（点击）、`hover`（悬停，默认阈值 2s）、`submit`（提交）、`success`（成功）、`fail`（失败） |
| **attr** | string | 二级页面/功能标识 | `namivideo_home`（首页）、`video_gen_page`（视频生成页） |

### 2.2 尽力采集字段（取不到传空字符串 `""`，不阻断上报）

| 字段名 | 类型 | 说明 | 缺失时取值 |
|---|---|---|---|
| **user_id** | string | 用户 ID | 未登录传 `""` |
| **mid** | string | 设备标识 mid | 取不到传 `""` |
| **m2** | string | 设备标识 m2 | 取不到传 `""` |

> 原因：`mid`/`m2` 在部分浏览器/首次访问/隐私模式下可能取不到，若与必填字段一视同仁会导致这部分用户埋点整段丢失，违背「最小必要」与「前端优先」原则。

### 2.3 扩展字段（按场景选填）

| 字段名 | 类型 | 说明 | 适用场景 |
|---|---|---|---|
| **ext** | string | 三级组件/区块标识 | 区分同页面内不同区块，如 `banner`、`toolbox`、`inspiration_center` |
| **ext2** | string | 四级细分标识 | 进一步细分，如 Banner 的位次 `banner_1`、`banner_2` |
| **type** | string | 具体操作类型 | 点击事件的细分类型，如 `click_banner`、`click_tool`、`click_card` |
| **task_id** | string | 任务 ID | 生成任务相关埋点必填 |
| **work_id** | string | 作品 ID | 作品相关埋点必填 |
| **model_id** | string | 模型 ID | 模型选择相关埋点必填 |
| **template_id** | string | 模板 ID | 特效玩法模板相关埋点必填 |
| **tab_name** | string | Tab 名称 | Tab 切换埋点必填 |
| **position** | int | 位次/排序 | 列表项、轮播图位次，从 1 开始 |
| **duration** | int | 时长（秒） | 视频播放时长、页面停留时长 |
| **error_code** | string | 错误码 | 失败类埋点（action=fail）必填 |
| **error_msg** | string | 错误信息 | 失败类埋点选填，用于辅助分析 |

---

## 3. 命名约定

### 3.1 key（一级模块）命名规则

格式：`namivideo_{模块英文名}`

| 模块 | key 值 |
|---|---|
| 首页 | `namivideo_home` |
| 视频生成 | `namivideo_video_gen` |
| 图片生成 | `namivideo_image_gen` |
| 灵感中心（独立页） | `namivideo_inspiration` |
| 资产库 | `namivideo_assets` |
| 用户中心 | `namivideo_user` |
| 会员中心 | `namivideo_vip` |

### 3.2 attr（二级页面）命名规则

格式：与 key 保持一致，或细化到具体页面 / 模式

示例：
- 首页：`namivideo_home`
- 视频生成 · 参考生视频模式：`video_gen_reference`
- 视频生成 · 首尾帧模式：`video_gen_first_last`
- 视频生成 · 特效玩法模式：`video_gen_effect`
- 视频生成结果页（独立路由）：`video_gen_result`

**模式拆 attr 与动态归属约束**（对视频生成域适用）：

- 同一一级模块（同 `key`）下若存在多个互斥的功能模式（如视频生成的三种生成模式），优先按模式拆 attr，而非用扩展字段（`tab_name`）区分。
- 跨模式共用的事件（任务列表、播放器、下载、删除等），attr 取**用户触发事件时当前所在模式**对应的值。例如用户在特效玩法 Tab 点击某任务下载，attr=`video_gen_effect`；切到参考生视频 Tab 点同一任务下载，attr=`video_gen_reference`。
- `tab_name` 字段在 attr 拆分后仍保留，仅作为 Tab 切换事件本身的目标标识（"切到了哪个模式"）使用，不在其它事件上重复挂载。

### 3.3 ext（三级组件）命名规则

格式：`{组件英文名}`，全小写下划线分隔

示例：
- Banner 区块：`banner`
- 创意工具箱：`toolbox`
- 灵感中心：`inspiration_center`
- 内容卡片：`content_card`
- 视频生成模式切换 Tab：`video_gen_mode_switcher`
- 视频生成素材上传区：`video_gen_material`
- 视频生成提示词输入区：`video_gen_prompt`
- 视频生成参数面板：`video_gen_params`
- 视频生成模型选择下拉：`video_gen_model_select`
- 视频生成「立即生成」按钮：`video_gen_submit`
- 视频生成任务列表：`video_gen_task_list`
- 视频生成任务结果 / 全屏播放器：`video_gen_result`

**命名约束**：
- 同一功能模块内，ext 值建议用统一前缀（如 `video_gen_*`）便于查询聚类；
- 跨功能复用的 ext（如 `inspiration_center` 同时用于首页与视频生成）保持同名，不冠功能前缀。

### 3.4 type（操作类型）命名规则

格式：`{动作}_{对象}`，全小写下划线分隔

**通用示例**（跨功能复用）：
- 点击 Banner：`click_banner`
- 点击工具项：`click_tool`
- 点击内容卡片：`click_card`
- 点击「一键同款」：`click_same_work`
- 切换 Tab：`switch_tab`
- 下载作品：`download_work`
- 点赞作品：`like_work`
- 取消点赞：`unlike_work`

**创作类功能示例**（视频 / 图片等生成场景可共用）：
- 视图切换（列表 / 卡片）：`switch_view`
- 确认删除（Modal 主按钮）：`confirm_delete`
- 失败任务重试：`click_retry`（如涉及原任务被新任务替换，配合扩展字段 `new_task_id` 标识替换链）
- 我的任务「重新编辑」（回填编辑区，不自动提交）：`click_reedit`
- 「@ 引用素材」快捷按钮点击：`click_at_btn`
- 在 @ 下拉面板中选中素材插入引用标签：`click_at_ref`
- @ 快捷按钮因无素材触发 Toast 拦截：`at_toast_blocked`
- 素材「×」删除：`click_delete_material`
- 素材替换入口点击：`click_replace_material`
- 模型切换导致的素材被动移除（类型不支持 / 超上限）：`material_auto_remove_on_model_switch`

**命名约束**：
- `click_` 前缀表示用户主动点击；
- 系统被动行为（如 `material_auto_remove_on_model_switch`）用 `{对象}_{动作}` 或显式描述系统动作，避免套 `click_` 前缀。

### 3.5 扩展字段枚举取值命名规则

§2.3 扩展字段表中**枚举型字段**（取值是有限可枚举集合）的具体取值，必须遵循以下规则——本节是对 §0 设计原则第 6 条「取值稳定性」的落地细则：

**命名风格**：全小写英文 + 下划线分隔（snake_case），与 §3.3 / §3.4 保持一致。允许包含数字与符号（如 `1080P`、`16:9`、`p_video_max`）。

**禁止取值**：
- ❌ 直接使用界面显示文案（如「参考生视频」「P视频Max版」「卡片」）
- ❌ 中文（除非该字段已在功能 PRD 中显式声明为「自由文本型字段」，如 `search_keyword`）
- ❌ 含空格、未转义特殊字符的字符串

**正反对照**：

| 字段 | ✅ 合规 | ❌ 违例 |
|---|---|---|
| `tab_name`（生成模式） | `reference_to_video` / `first_last_frame` / `effect` | `参考生视频` / `首尾帧` / `特效玩法` |
| `tab_name`（视图模式） | `card` / `list` | `卡片` / `列表` |
| `model_id` | `p_video_max` / `kling_2_5_turbo` | `P视频Max版` / `可灵2.5 Turbo` |
| `material_type` | `image` / `video` / `audio` | `图片` / `视频` / `音频` |
| `video_resolution` | `720P` / `1080P` / `4K` | `高清` / `超清` |
| `error_msg`（标识用途） | `timeout` / `censored` / `quota_exhausted` | `超时` / `内容违规` / `配额用尽` |

**自由文本字段例外**：
- 用户输入采集类字段（如 `search_keyword`、`prompt_snippet`）不受此规则约束
- 但功能 PRD 必须在埋点章节显式标注「该字段为自由文本，不做枚举约束」

**后端返回值需要映射的场景**：
- 若后端原始字段返回中文（如早期模型服务返回中文模型名），前端必须做映射转英文 key 后再上报
- 映射表由前端维护或由后端补一份 `id → key` 的接口

**违例处理**：
- 前端 SDK 不做语言强校验（避免影响业务流程）
- 各功能 PRD 在埋点章节定义枚举字段时，**必须显式列出取值枚举表**，不允许仅写「取值由后端返回」
- Code Review 阶段发现枚举字段传中文的，按规范违例处理

---

## 4. 标准埋点场景

### 4.1 页面/区块曝光

**触发时机**：页面加载完成 / 区块进入可视区域

**字段示例**：
```json
{
  "key": "namivideo_home",
  "action": "show",
  "attr": "namivideo_home",
  "user_id": "123456",
  "mid": "device_mid",
  "m2": "device_m2"
}
```

### 4.2 组件曝光（列表项/卡片）

**触发时机**：组件进入可视区域，同一会话去重

**字段示例**（灵感中心内容卡片曝光）：
```json
{
  "key": "namivideo_home",
  "action": "show",
  "attr": "namivideo_home",
  "ext": "inspiration_center",
  "ext2": "content_card",
  "work_id": "work_123",
  "position": 3,
  "user_id": "123456",
  "mid": "device_mid",
  "m2": "device_m2"
}
```

### 4.3 点击事件

**触发时机**：用户点击时立即上报

**字段示例**（点击 Banner）：
```json
{
  "key": "namivideo_home",
  "action": "click",
  "attr": "namivideo_home",
  "ext": "banner",
  "type": "click_banner",
  "position": 1,
  "user_id": "123456",
  "mid": "device_mid",
  "m2": "device_m2"
}
```

### 4.4 任务提交

**触发时机**：用户点击提交按钮，请求发送前

**字段示例**（提交视频生成任务）：
```json
{
  "key": "namivideo_video_gen",
  "action": "submit",
  "attr": "video_gen_page",
  "model_id": "model_001",
  "user_id": "123456",
  "mid": "device_mid",
  "m2": "device_m2"
}
```

### 4.5 任务成功/失败

**触发时机**：任务完成时（前端轮询感知 / 服务端推送）

**成功示例**：
```json
{
  "key": "namivideo_video_gen",
  "action": "success",
  "attr": "video_gen_page",
  "task_id": "task_123",
  "work_id": "work_456",
  "duration": 45,
  "user_id": "123456",
  "mid": "device_mid",
  "m2": "device_m2"
}
```

**失败示例**：
```json
{
  "key": "namivideo_video_gen",
  "action": "fail",
  "attr": "video_gen_page",
  "task_id": "task_123",
  "error_code": "E1001",
  "error_msg": "模型服务超时",
  "user_id": "123456",
  "mid": "device_mid",
  "m2": "device_m2"
}
```

---

## 5. 在功能 PRD 中的埋点描述规范

每个功能 PRD 必须包含独立的「数据埋点」章节。**核心原则**：埋点章节是前端 → 数据平台的接口契约，需要"自足完整"——开发拿到 PRD 即可实施，无需跨文件查字段定义。本节定义强制四小节模板。

### 5.0 章节结构（强制四小节，固定顺序）

```markdown
## X. 数据埋点

> 引言段：本章节字段含义、上报方式、去重/防抖规则按"内联完整副本 + HTML 注释来源锚点"方式呈现；规范本体见 _global-tracking-conventions.md（本次内联对齐 v{当前版本}）。

### X.0 本 PRD 内联的字段与规则
### X.1 埋点清单
### X.2 埋点详情
### X.3 本 PRD 新增枚举（仅当有新增 ext / type / 枚举字段取值时出现）
```

四小节顺序与编号固定，X.3 当本 PRD 无新增枚举时整节省略。

### 5.1 X.0 本 PRD 内联的字段与规则（强制 6 子段）

固定 6 子段，每段带 HTML 注释来源锚点。锚点格式：`<!-- src: _global-tracking-conventions.md §X.Y v{版本} -->`。锚点放在对应段落末尾，渲染态不可见；不得新增可见"来源"列。

1. **上报通道**：列出本 PRD 用到的通道（`webqdas_c_htm` / `webqdas_p_htm`）与对应 action 类型。<!-- src: _global-tracking-conventions.md §1 v{版本} -->
2. **业务必填字段**：列出本 PRD 的 `key` 取值、`action` 枚举（show / click / hover 等本 PRD 用到的）、`attr` 取值。<!-- src: _global-tracking-conventions.md §2.1 v{版本} -->
3. **尽力采集字段**：`user_id` / `mid` / `m2`，缺失时取空字符串。<!-- src: _global-tracking-conventions.md §2.2 v{版本} -->
4. **本 PRD 使用到的扩展字段**：列出本 PRD 用到的 `ext` 全部取值、`ext2` 用途、`type` 命名格式、`position` / `work_id` / `tab_name` 等其他扩展字段。<!-- src: _global-tracking-conventions.md §2.3 v{版本} -->
5. **去重与防抖规则**：列出本 PRD 涉及的具体场景（如 hover 阈值、Tab 防抖时长、曝光去重维度等）。<!-- src: _global-tracking-conventions.md §6.1/§6.2 v{版本} -->
6. **异常上报策略**：网络失败 / 必填缺失 / 尽力采集缺失三类的处理。<!-- src: _global-tracking-conventions.md §6.3 v{版本} -->

**本节是接口对齐副本**——跨 PRD 重复 §1/§2/§6 子集是协议规范化的必要副作用，不视为冗余。

### 5.2 X.1 埋点清单（强制 9 列大表）

```markdown
| 埋点名称 | key | action | attr | ext | type | 触发时机 | 必填扩展字段 | 备注 |
|---|---|---|---|---|---|---|---|---|
| 首页曝光 | namivideo_home | show | namivideo_home | - | - | 首屏渲染可见 | - | 同会话去重 |
| 主导航点击 | namivideo_home | click | namivideo_home | nav | click_nav | 点主导航项 | ext2（导航标识） | - |
```

列说明：
- **埋点名称**：业务术语命名，可中文（如「首页曝光」「Banner 翻屏」），便于评审与跨角色沟通
- **key / action / attr**：每行都填实际值，不省略——便于 SQL 查询、报表配置时直接复制
- **ext / type**：无则填 `-`
- **触发时机**：一句话精确描述，含可视面积阈值、悬停时长等条件
- **必填扩展字段**：本事件特有的扩展字段（含分支条件如 `ext2（会员态：member / non_member）`）
- **备注**：去重规则、互斥关系、特殊说明的极简提示

### 5.3 X.2 埋点详情（强制三段散文，每个事件展开）

清单中**每个事件**按以下三段展开（v1 风格）：

```markdown
#### {埋点名称}
**触发时机**：精确触发条件（含可视面积阈值、悬停时长、防抖等）。
**字段取值**：key=`{值}`、action=`{值}`、attr=`{值}`、ext=`{值}`、type=`{值}`、{扩展字段含枚举取值}、user_id、mid、m2。
**特殊说明**：会员态分支 / 与其他事件互斥关系 / 跳转后埋点归谁 / 去重边界等；无特殊说明时写「无」。
```

「特殊说明」段无内容时仍保留段落标题写「无」（与 v1 一致），用于显式声明作者已穷举过特殊情况，避免遗漏。

### 5.4 X.3 本 PRD 新增枚举（条件强制）

当本 PRD 新增任一 ext / type / 扩展字段取值时，本节必填，正反对照表格式（遵 ADR 0008）：

```markdown
| 字段 | ✅ 合规取值 | ❌ 违例取值 |
|---|---|---|
| 主导航 ext2 | `home` / `video_gen` / ... | `首页` / `视频生成` |
```

新增 ext / type 同步遵循 §7.2 回流流程——回流到 §3.3 / §3.4 示例池后，下一篇 PRD 直接用规范定义即可。

无新增枚举时整节省略，不写「无」。

### 5.5 引用关系

埋点字段值、异常文案均按 `_prd-writing-guide.md` §0.6「文档闭环性原则」在 PRD 内联完整副本；规范文件作为单一权威源，并通过 `.codex/hooks/run-hook.js` / `.claude/hooks/run-hook.js` 防漂移。PowerShell / Bash 脚本仅作为手动验证包装。埋点字段值跨 PRD 重复是协议规范化的必要副作用，不视为冗余。

---

## 6. 埋点实施约束

### 6.1 去重规则

- **曝光类埋点（show）**：同一元素（通过 work_id/task_id/position 等唯一标识）在同一会话内仅上报一次。
- **悬停类埋点（hover）**：同一元素在同一会话内仅上报一次；鼠标移出元素即计时清零，重新进入需重新累积至阈值才上报。
- **点击类埋点（click）**：每次点击都上报，不去重。
- **行为类埋点（submit/success/fail）**：每次任务提交/完成都上报，不去重。

### 6.2 防抖规则

- **快速连续点击**：300ms 内的重复点击仅上报第一次。
- **Tab 切换**：300ms 防抖，仅上报最后一次切换结果。

### 6.3 异常场景

- **网络失败**：埋点上报失败不影响业务流程，静默失败，不重试。
- **业务必填字段缺失**（§2.1）：该条埋点不上报，前端校验并在开发环境输出 warning。
- **尽力采集字段缺失**（§2.2）：传空字符串，照常上报。
- **未登录**：user_id 传空字符串 `""`，不影响埋点上报。

---

## 7. 埋点变更流程

新增埋点元素时，按影响范围决定处理路径，参考异常规范 §4 的三级模式：

### 7.1 新增 key（一级模块）

- 必须在 §3.1 的枚举表中注册，格式遵循 `namivideo_{模块英文名}`。
- 新增 key **必须先写 ADR**（置于 `decisions/adr/`），经确认后再改本规范。
- 原因：key 是跨业务统计的顶层维度，随意新增会导致数据分散、报表重复建设。

### 7.2 新增 ext / type 值（三级组件 / 操作类型）

- 无需 ADR，但**必须回流到本规范 §3.3 / §3.4 的示例列表**，并在回流 commit 中说明引用的功能 PRD 路径。
- 新增命名需复用既有动词/对象，避免 `click_btn` 与 `tap_button` 并存。

### 7.3 新增扩展字段

- 本规范 §2.3 未列出的扩展字段：先在功能 PRD 内详写（含字段名、类型、取值、是否必填），并在文档末尾「冲突与待确认项」中标注「待回流到全局埋点规范」。
- 该字段被 2 个及以上功能复用时，由下一次修改本规范的人回流到 §2.3 扩展字段表。
- 若字段涉及用户隐私（如地理位置、IDFA），需**先起 ADR** 评估合规性。

### 7.4 新增 action 枚举

- action 是埋点数据分析的核心维度，新增 action 值（如 `hover`、`close`、`drag`）**必须先写 ADR**，经评估后再改本规范 §2.1 与 §1 上报方式表。
- 评估要点：该行为是否无法用现有 action + type 组合表达；是否有足够的业务分析价值；后端是否能配合。
- 已接纳的新增 action 需同步更新 §6.1 去重规则。

### 7.5 废弃埋点

- 废弃某条埋点时，在功能 PRD 中显式标注「已废弃，停止上报日期 YYYY-MM-DD」，不直接从文档中删除，保留可追溯。
- 废弃 key 须起 ADR。

---

## 8. 变更历史

| 日期 | 版本 | 变更内容 | 关联 ADR | 作者 |
|---|---|---|---|---|
| 2026-04-30 | v0.1 | 初版规范，基于纳米AI埋点合集演进 | - | 李默 |
| 2026-04-30 | v0.2 | 字段名 arrt 更正为 attr；必填字段拆分为「业务必填 / 尽力采集」；新增 §7 埋点变更流程 | [0001](../decisions/adr/archived/0001-规范文档首轮优化.md) | 李默 |
| 2026-05-01 | v0.3 | §2.1 action 枚举新增 `hover`；§1 上报方式表、§6.1 去重规则、§7.4 新增 action 枚举流程同步更新 | [0002](../decisions/adr/0002-埋点新增hover-action.md) | 李默 |
| 2026-05-01 | v0.4 | §5 新增 §5.0「内联摘取与来源锚点」：字段含义、上报方式、去重规则需按「内联摘取 + 来源锚点」方式内联到 PRD；锚点格式 `（来源：_global-tracking-conventions.md §X.Y｜v{版本}）` | [0004](../decisions/adr/0004-prd引用改为内联摘取与来源锚点.md) | 李默 |
| 2026-05-06 | v0.5 | §0 新增第 6 条「取值稳定性」设计原则：枚举型字段的上报值必须是稳定的英文 key 或数字/符号组合，禁止灌界面显示文案（含中文）；§3 新增 §3.5「扩展字段枚举取值命名规则」，含正反对照表与自由文本字段例外规则；约束源头来自 video-gen.md 自检发现的中文 Tab 名 / 模型显示名 / 中文错误文案的潜在隐患 | [0008](../decisions/adr/0008-埋点枚举字段取值用稳定英文key.md) | 李默 |
| 2026-05-06 | v0.6 | §3.3 / §3.4 示例池扩充：从 video-gen.md §10.2 / §10.3 回流视频生成的 ext（`video_gen_*` 共 8 个）与 type（`switch_view` / `confirm_delete` / `click_retry` / `click_reedit` / `click_at_btn` / `click_at_ref` / `at_toast_blocked` / `click_delete_material` / `click_replace_material` / `material_auto_remove_on_model_switch` 共 10 个）；§3.3 新增「同模块统一前缀、跨模块复用保持同名」命名约束；§3.4 拆分「通用示例 / 创作类功能示例」两组，新增「`click_` 前缀仅用于用户主动点击，系统被动行为不套 `click_`」约束 | -（示例扩充与命名约束补强，不涉及口径变更） | 李默 |
| 2026-05-07 | v0.7 | **§5 全面改写**：PRD 只维护事件清单（5.2 新模板 6 列）与本 PRD 新增枚举，字段通用定义 / 上报方式 / 去重规则禁止进 PRD；5.0 改为引用规则；5.3 由强制详情改为可选（仅复杂事件使用）。配合 ADR 0009 的"引用优于复述"原则，避免每个 PRD 重复搬运字段定义 | [0009](../decisions/adr/0009-prd以信息密度为第一约束.md) | 李默 |
| 2026-05-09 | v0.8 | **§5 全段重写，回归 v0.4 风的字段内联与详情完整模板**——固定四小节结构（X.0 字段内联段强制 6 子段 / X.1 9 列大表 / X.2 散文详情每事件三段 / X.3 新增枚举条件强制）。**部分推翻 ADR 0009 §5 子结论**：埋点章节因接口契约性质，"自足完整"优先于"信息密度"；ADR 0009 的密度规则与引用优先仍适用于异常文案 / 兄弟 PRD 决策 / ADR 推演过程三处。其他 PRD 已有埋点章节按现行版本保留，下次业务迭代时同步升级到新模板 | [0010](../decisions/adr/0010-埋点PRD章节回归字段内联与详情完整模板.md) | 李默 |
| 2026-05-12 | v0.9 | §5 引言去掉 ADR 括注；§5.1 X.0 子段后注改为"本节是接口对齐副本"；§5.5 标题与正文与新「文档独立可读原则」对齐（删除"ADR 0009 边界"措辞）。模板（X.0/X.1/X.2/X.3 四小节）未动——与 ADR 0012 方向一致 | [0012](../decisions/adr/0012-prd回归独立可读原则.md) | 李默 |
| 2026-05-12 | v1.0 | **§3.2 attr 拆分模式与动态归属规则**：视频生成域旧 `video_gen_page` 一个 attr 三模式共用的设计，改为按模式拆三个 attr（`video_gen_reference` / `video_gen_first_last` / `video_gen_effect`）；新增「跨模式共用事件按用户当前所在模式动态挂 attr」规则；`tab_name` 降级为仅 Tab 切换事件使用。配合 `video-gen.md` 与 `video-gen-effects.md` 同步改造，三份文档同时上线，未上线无历史数据兼容成本 | - | 李默 |
| 2026-06-10 | v1.1 | **统一 HTML 注释来源锚点与跨平台 hook 表述**：§5.0 / §5.1 模板由可见 `（来源：...）` 改为 `<!-- src: ... -->`；§5.5 改为文档闭环性原则，并把防漂移工具改成 `.codex` / `.claude` 双入口 | [0018](../decisions/adr/0018-规范源与跨平台hook一致性修正.md) | 李默 |
