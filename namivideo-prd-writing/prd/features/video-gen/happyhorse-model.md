# HappyHorse 模型接入 PRD

> 本 PRD 采用精简前置块，作者与变更记录见 §12 变更历史；内联的全局异常文案与埋点字段定义按"内联完整内容 + 来源锚点"方式呈现，锚点用于版本对齐，规范本体见 `_global-exception-conventions.md`（本次对齐 v0.7）、`_global-tracking-conventions.md`（本次对齐 v1.0）。本 PRD 是 `video-gen.md` v0.2.0 的子模块文档，跨模块通用规则（登录拦截、会员判定顺序、积分预扣退还、任务列表交互、灵感中心承接）按 `video-gen.md` §5 默认实现，本 PRD 仅写偏离项。

**TL;DR**：创作者希望用一个模型同时完成"无素材文字生成视频 / 多图参考生视频 / 已有视频改编"三类需求，不想分辨技术分类。HappyHorse 作为新模型项接入纳米P视频「参考生视频」tab，系统按用户上传素材自动匹配三类能力；视频编辑场景按次计费，文字生成与多图参考按秒计费，三档会员档位差异化定价；首尾帧、特效玩法两个 tab 不展示 HappyHorse，避免给用户制造尾帧可控的错误预期。成功指标：HappyHorse 任务首周渗透率 ≥ 15%、首次提交成功率 ≥ 90%、视频编辑场景占比 ≥ 25%。

---

## 1. 核心场景与范围

### 1.1 核心场景

创作者用 HappyHorse 单一模型完成三类创作意图，全部承载在「参考生视频」tab：

- **纯文字创作**：仅输入提示词不上传任何素材，期望系统直接按提示词生成全新视频；适合「想要一段橙色机器人在天台滑板的镜头」这类零素材场景。
- **多图参考创作**：上传 1 到 9 张图片 + 提示词，期望系统在视频中体现各图的人物、服饰、场景、风格；适合「用 A 图人物穿 B 图衣服在 C 图街景走动」这类组合场景。
- **已有视频改编**：上传 1 个视频 + 0 到 5 张参考图 + 提示词，期望系统在原视频基础上做风格化、元素替换、画面增强；适合「把视频中人物外套换成蓝色夹克」这类编辑场景。

### 1.2 范围与非范围

**本期包含**：HappyHorse 模型在「参考生视频」tab 的展示与选择；HappyHorse 选中后创作输入区参数动态联动（音频入口禁用、视频上传后比例与时长禁用）；三类创作意图的提交路由；三类场景对应的积分预估与扣费；HappyHorse 特有的素材校验与拦截提示；任务结果区的成功 / 失败 / 重生 / 重编全流程沿用 video-gen 默认。

**本期不做**：HappyHorse 在「首尾帧」「特效玩法」tab 的展示（产品决策不接入）；HappyHorse 的首帧动起来能力（官方有此能力但本期不接入，避免与"多图参考"心智冲突）；HappyHorse 视频编辑的「保留原声 / 替换原声」用户开关（默认走系统智能判断，开关待确认见 §10）；移动端适配；后台运营配置 HappyHorse 默认参数的能力。

---

## 2. 模型展示与选择规则

### 2.1 模型项展示位置

| 触发 | 行为 | 约束 | 异常 |
|---|---|---|---|
| 进入「参考生视频」tab，展开模型选择浮层 | HappyHorse 作为新模型项出现在浮层列表中，与 Seedance 2.0 / Seedance 2.0 Fast 等模型并列 | 模型项顺序由云控下发；HappyHorse 默认非首选 | 模型列表拉取失败按本地缓存兜底（见 §7） |
| 进入「首尾帧」tab，展开模型选择浮层 | HappyHorse **不展示**在浮层中 | 即使云控配置异常导致 HappyHorse 出现，前端兜底过滤 | - |
| 进入「特效玩法」tab，展开模型选择浮层 | HappyHorse **不展示**在浮层中（除非未来运营配置 HappyHorse 适配的玩法模板） | 同上，前端按 tab 兜底过滤 | - |

### 2.2 模型项展示内容

- 模型名：`HappyHorse`
- 模型简介：`支持文字生成、图片参考和视频编辑`
- 适用素材类型徽章：图片、视频（不展示音频徽章）

### 2.3 能力声明

| 能力维度 | HappyHorse 声明 | 与其他模型差异 |
|---|---|---|
| 文字生成视频 | 支持 | 与 Seedance 一致 |
| 多图参考生视频 | 支持 | 与 Seedance 一致 |
| 已有视频改编 | 支持 | Seedance 不支持视频编辑场景 |
| 音频参考 | 不支持 | Seedance 支持音频参考 |
| 首尾帧控制 | 不支持 | 由「首尾帧」tab 承载，HappyHorse 不参与 |
| 多视频参考 | 不支持 | 视频改编场景仅允许 1 个输入视频 |

---

## 3. 创作输入与参数交互

### 3.1 素材区动态规则

**行为逻辑**

- HappyHorse 选中后，参考素材区的音频入口**置为禁用态**（不可点击、不可拖拽），HappyHorse 状态下不能再上传任何音频；图片入口与视频入口正常展示。
- 图片素材数量上限：1 到 9 张；视频素材数量上限：1 个；图片 + 视频可共存（视频编辑场景，参考图作为编辑参考使用）。

**约束规则**

- HappyHorse 与其他模型互切时的素材兼容处理**全部沿用 `video-gen.md` §3.4 通用通道**：进入 HappyHorse 时若已存在音频（类型不支持）、视频 > 1 个 / 图片 > 9 张 / 视频改编参考图 > 5 张（数量超上限），**素材保留不动**，统一 Toast 预警告知用户在新模型下有 {N} 个不兼容素材，建议提交前调整。
- 切换不替用户做删除决策（用户可能切回原模型继续使用），提交流程会二次校验素材兼容性，仍存在不兼容素材时阻断提交并 Toast 要求手动移除。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 | 来源 |
|---|---|---|---|---|
| 上传单张图片大小超 20MB | Toast | `文件大小需小于 20MB` | 无 | `_global-exception-conventions.md` §2.4｜v0.7 |
| 上传图片非支持格式（仅支持 JPEG / JPG / PNG / WEBP） | Toast | `请上传 JPEG、JPG、PNG、WEBP 格式的文件` | 无 | `_global-exception-conventions.md` §2.4｜v0.7 |
| 上传视频文件大小超 100MB | Toast | `文件大小需小于 100MB` | 无 | `_global-exception-conventions.md` §2.4｜v0.7 |
| 上传视频非支持格式（仅支持 MP4 / MOV） | Toast | `请上传 MP4、MOV 格式的文件` | 无 | `_global-exception-conventions.md` §2.4｜v0.7 |
| 上传视频时长超 60 秒 | Toast | `参考视频时长需在 3 到 60 秒之间` | 无 | 本 PRD 新增 `happyhorse_video_duration_invalid`，待回流 `_global-exception-conventions.md` §2.4 |
| 上传视频帧率过低（低于 8 帧每秒） | Toast | `参考视频帧率过低，请重新上传` | 无 | 本 PRD 新增 `happyhorse_video_fps_too_low`，待回流 `_global-exception-conventions.md` §2.4 |

### 3.2 提示词输入

- 提示词必填：HappyHorse 提交时若提示词为空，Toast `请输入提示词` 拦截（详见 §7 `happyhorse_prompt_required`）；与 Seedance 的"素材或提示词非空即可提交"不同，HappyHorse 文字生成场景必须有提示词。
- 多图参考场景：用户可在提示词中用图序占位符指代具体参考图（如「图1 中的人物穿图2 中的衣服」），缺失时系统自动补全图序占位符，普通用户无需学习此写法。
- 字数上限沿用 video-gen.md §4.4 默认（5000 字）。

### 3.3 参数胶囊联动

**行为逻辑**

- HappyHorse 选中后，参数胶囊默认展示：比例 `16:9` / 时长 `5 秒` / 分辨率 `1080P` / 数量 `1`；默认值由云控下发，兜底如左。
- 比例可选范围：`16:9 / 9:16 / 1:1 / 4:3 / 3:4 / 4:5 / 5:4 / 9:21 / 21:9` 共 9 种。
- 时长可选范围：3 到 15 秒整数。
- 分辨率可选范围：`720P / 1080P`。
- 数量可选范围：1 到 4 个。

**约束规则**

- **视频上传后比例联动**：用户上传任意视频素材后（即进入视频编辑场景），比例胶囊行为变化——
  - 比例选项中临时新增「自适应」选项并自动选中；
  - 整个比例胶囊置为不可操作状态；
  - hover 比例胶囊时展示提示文案 `按原视频比例生成`
  - 删除已上传的视频后，「自适应」选项消失，比例胶囊恢复正常可选状态，默认回退到 `16:9`。
- **视频上传后时长联动**：用户上传任意视频素材后——
  - 时长胶囊整体置为不可操作状态；
  - 胶囊显示文案=输入视频时长**四舍五入到可选范围 [3, 15] 内最接近的整数秒**（如输入 7.3s → 胶囊显示 `7 秒`；输入 4.5s → 胶囊显示 `5 秒`，遵循 0.5 进位规则；输入 18s → 截取前 15s → 胶囊显示 `15 秒`；输入 <3s 由上传校验拦截，见 §3.1 异常表，不可能进入本场景）；
  - 实际生成输出时长与胶囊显示数值一致（系统按胶囊文案数值生成，避免"UI 显示 7 秒、实际生成 7.3 秒"的认知不一致）；
  - hover 时长胶囊时展示提示文案 `按原视频时长生成`；
  - 删除已上传的视频后，时长胶囊恢复正常可选状态，默认回退到 `5 秒`。
- **云控承载**：「视频上传后比例/时长胶囊禁用」由两个独立云控字段控制——`lock_ratio_on_video_input` 控制比例胶囊禁用、`lock_duration_on_video_input` 控制时长胶囊禁用。HappyHorse 两字段均为 `true`。该规则与 `support_mode` 解耦——支持 `video_to_video` 不等于必须锁定参数（如 Vidu Q2 同样支持视频编辑但允许用户重选输出比例/时长）。未配置时前端按 false 兜底。
- 参数胶囊整体顺序、UI 形态沿用 video-gen.md §3.3。

**异常处理**

| 触发场景 | 形式 | 文案 | 操作 | 来源 |
|---|---|---|---|---|
| hover 已禁用的比例胶囊 | Hover Tooltip | `按原视频比例生成` | 无 | 本 PRD 新增 `happyhorse_param_locked_by_video_ratio`，待回流 `_global-exception-conventions.md` §2.7 |
| hover 已禁用的时长胶囊 | Hover Tooltip | `按原视频时长生成` | 无 | 本 PRD 新增 `happyhorse_param_locked_by_video_duration`，待回流 `_global-exception-conventions.md` §2.7 |

---

## 4. 业务规则库

### 4.1 创作意图路由（系统自动判定）

用户提交时，系统按已上传素材组合自动判定本次提交的创作意图，前端无需暴露技术分类给用户，后端按下表选择对应能力执行：

| 用户输入组合 | 创作意图 | 调用能力 | 输出说明 |
|---|---|---|---|
| 仅提示词，无任何素材 | 文字生成视频 | HappyHorse 文字生成能力 | 按提示词 + 比例 + 时长 + 分辨率生成 |
| 1 到 9 张图片，无视频、无音频 | 多图参考生视频 | HappyHorse 多图参考能力 | 按提示词 + 比例 + 时长 + 分辨率生成，参考图作为视觉风格依据；不承诺首帧严格等于任一参考图 |
| 1 个视频 + 0 到 5 张图片 | 已有视频改编 | HappyHorse 视频编辑能力 | 输出比例与时长由原视频决定，用户的比例与时长选择被忽略；参考图作为编辑参考使用（如服饰、风格替换依据） |

### 4.2 计费规则

**计费触发时机**：服务端任务受理后预扣，失败按 video-gen.md §5.2 默认规则全额或按子任务比例退还；扣费触发顺序与退还规则与其他模型一致。

**计费维度**：

| 创作意图 | 计费方式 | 价格档位 | 数量倍乘 |
|---|---|---|---|
| 文字生成视频 | 按秒计费 | 按分辨率分两档（720P / 1080P）；按会员档位分三档差异化定价 | 提交数量 ≥ 2 时按数量乘倍 |
| 多图参考生视频 | 按秒计费 | 同上 | 同上 |
| 已有视频改编 | 按次计费（每次提交固定积分） | 按分辨率分两档（720P / 1080P）；按会员档位分三档差异化定价 | 提交数量 ≥ 2 时按数量乘倍 |

**与 Seedance 的差异**：Seedance 全部场景按秒计费（含视频参考场景）；HappyHorse 仅视频编辑场景按次计费，文字生成与多图参考仍按秒计费。预估积分由接口返回，前端不计算（沿用 video-gen.md §3.6）；视频编辑场景的"按次"与文字生成场景的"按秒"差异由后端按当前提交的创作意图自动识别，前端无需感知。

**具体价格枚举**：见 §11 云控参数示例。正文不重复具体数字，云控附录为权威。

### 4.3 数量与并发规则

- 单次提交数量上限：4（沿用 video-gen.md §4.4 默认）。
- 同用户同时进行中的 HappyHorse 任务不单独限流，与其他模型任务合并计入 video-gen.md §4.4 兜底的并发上限 4。
- 数量 ≥ 2 时后端拆为多个独立子任务，子任务独立流转、独立成功 / 失败、独立扣费 / 退费（沿用 video-gen.md §4.2）。

### 4.4 提交可用性

| 创作意图 | 提交按钮亮态条件（同时满足） |
|---|---|
| 文字生成视频 | 提示词非空（HappyHorse 文字生成强制要求提示词） |
| 多图参考生视频 | 提示词非空 且 至少 1 张参考图 |
| 已有视频改编 | 提示词非空 且 1 个视频（参考图可为空） |

任一条件不满足时按钮置灰，与 video-gen.md §3.7 的「Seedance 素材或提示词非空即可提交」规则不同——HappyHorse 全场景强制提示词非空。

---

## 5. 全局通用逻辑差异声明

HappyHorse 与 `video-gen.md` v0.2.0 的差异项仅在以下四处，其余（登录拦截、会员判定顺序、积分预扣退还、任务列表三态、删除二次确认、灵感中心承接、模型列表云控兜底、数据加载与刷新、防抖与幂等）均沿用 video-gen.md §5 默认：

1. **提交可用性**：HappyHorse 全场景强制提示词非空（见 §4.4），区别于 Seedance「素材或提示词非空即可」。
2. **参数禁用**：视频上传后比例与时长胶囊禁用（见 §3.3），区别于其他模型「素材状态不影响参数胶囊可用性」。
3. **计费维度**：视频编辑场景按次计费（见 §4.2），区别于其他模型「全场景按秒计费」。
4. **视频上传后参数锁定**：模型配置 `lock_ratio_on_video_input` / `lock_duration_on_video_input` 任一为 `true` 时，前端按"视频上传 → 对应参数胶囊禁用 → 自适应输入"派生联动；HappyHorse 两字段均 `true`。本规则与 `support_mode` 解耦——支持 `video_to_video` 不等于必须锁定参数（如 Vidu Q2 同样支持视频编辑但允许用户重选输出比例/时长），可被未来需要锁定参数的视频编辑模型按字段开关复用。

会员档位差异化定价沿用 video-gen.md §5.3 的「会员判定顺序：登录 → 会员（仅当模型 / 参数 / 数量命中会员专享）→ 积分余额 → 并发上限」；HappyHorse 全档位用户可用，不命中"会员专享"分支，仅在价格档位上按会员等级差异化扣减。

---

## 6. 状态机

HappyHorse 任务复用 video-gen.md §5.4 的统一任务状态机，无新增状态节点；下图仅标注 HappyHorse 三类创作意图在「生成中」节点的内部分支，便于产品理解。

```mermaid
stateDiagram-v2
  [*] --> 待提交
  待提交 --> 提交校验中: 点击立即生成
  提交校验中 --> 待提交: 校验失败（多视频拦截 / 提示词空）
  提交校验中 --> 已受理: 通过校验 + 预扣积分
  已受理 --> 生成中_文字生成: 路由判定 = 仅提示词
  已受理 --> 生成中_多图参考: 路由判定 = 含图片无视频
  已受理 --> 生成中_视频编辑: 路由判定 = 含视频
  生成中_文字生成 --> 成功: 服务端返成功
  生成中_多图参考 --> 成功: 服务端返成功
  生成中_视频编辑 --> 成功: 服务端返成功
  生成中_文字生成 --> 失败: 失败 / 超时 / 审核未通过
  生成中_多图参考 --> 失败: 同上
  生成中_视频编辑 --> 失败: 同上
  失败 --> 生成中_文字生成: 重新生成（沿用原意图）
  失败 --> 待提交: 重新编辑（回填左栏）
  成功 --> 已删除: 删除二次确认通过（沿用 video-gen.md §5.2 退还规则）
```

| 状态 | 用户可见 | 可执行操作 | 自动流转条件 |
|---|---|---|---|
| 待提交 | 是（左栏草稿） | 修改素材 / 提示词 / 参数；点击立即生成 | - |
| 提交校验中 | 是（按钮 Loading 态） | 无 | 校验通过 → 已受理；校验失败 → 待提交 + 异常提示 |
| 已受理 | 是（任务列表生成中卡片） | 删除（删除则按 video-gen.md §5.2 全额退还） | 路由判定后进入对应"生成中"子状态 |
| 生成中（三个子状态） | 是 | 删除 | 服务端返成功 / 失败 / 超时 |
| 成功 | 是 | 播放 / 下载 / 删除 / 一键同款 | - |
| 失败 | 是 | 重新生成 / 重新编辑 / 删除 | - |
| 已删除 | 否 | - | - |

**校验拦截不进入"已受理"**：提示词为空拦截发生在「提交校验中」节点，不预扣积分；用户感知不到任务列表卡片，仅看到 Toast 提示。音频/超额视频/超额图片等不兼容素材在模型切换时保留不动，提交时由素材兼容性校验统一拦截（见 §3.1 / `video-gen.md` §3.4），与提示词为空拦截互不干涉。

---

## 7. 异常 checklist

| 触发场景 | 形式 | 文案 | 操作 | 来源 |
|---|---|---|---|---|
| 从其他模型切到 HappyHorse 时素材类型 / 数量在新模型下不兼容（含音频 / 视频>1 / 图片>9 / 视频改编参考图>5） | Toast | `已切换模型，{N} 个素材在新模型下不支持，提交前请调整` | 无 | `video-gen.md` §3.4 通用通道，沿用 `video_gen_material_type_unsupported_on_model_switch` / `video_gen_material_count_exceed_on_model_switch`；锚点 `_global-exception-conventions.md` §2.7｜v0.7 |
| 提交时素材仍不兼容（含音频未删 / 视频>1 / 图片>9 / 视频改编参考图>5） | Toast + 阻断提交 | `请先移除 {N} 个不支持的素材` | 无 | `video-gen.md` §3.4 通用通道，沿用 `video_gen_submit_blocked_by_material_incompatible`；锚点 `_global-exception-conventions.md` §2.7｜v0.7 |
| 提交时提示词为空（HappyHorse 强制要求） | Toast | `请输入提示词` | 无 | 本 PRD 新增 `happyhorse_prompt_required`，待回流 `_global-exception-conventions.md` §2.4 |
| 提交时输入视频超过 15 秒 | Toast（提交成功后展示） | `将使用视频前 15 秒生成结果。` | 无 | 本 PRD 新增 `happyhorse_video_truncate_notice`，待回流 `_global-exception-conventions.md` §2.4 |
| hover 已禁用的比例胶囊 | Hover Tooltip | `按原视频比例生成` | 无 | 本 PRD 新增 `happyhorse_param_locked_by_video_ratio`，待回流 `_global-exception-conventions.md` §2.7 |
| hover 已禁用的时长胶囊 | Hover Tooltip | `按原视频时长生成` | 无 | 本 PRD 新增 `happyhorse_param_locked_by_video_duration`，待回流 `_global-exception-conventions.md` §2.7 |
| 视频文件大小 / 时长 / 帧率超限 | Toast | 详见 §3.1 异常表 | 无 | §3.1 同源 |
| 图片文件大小 / 格式超限 | Toast | 详见 §3.1 异常表 | 无 | §3.1 同源 |
| 未登录点击提交 | Modal | `请先登录后使用` | 「立即登录」「取消」 | `_global-exception-conventions.md` §2.2｜v0.7 |
| 登录态过期 | Modal | `登录已过期，请重新登录` | 「重新登录」「取消」 | `_global-exception-conventions.md` §2.2｜v0.7 |
| 积分余额不足 | Modal | `积分余额不足，请充值后继续` | 「立即充值」「取消」 | `_global-exception-conventions.md` §2.6｜v0.7 |
| 任务并发上限 | Toast | `任务进行中，请稍候` | 无 | `_global-exception-conventions.md` §2.5｜v0.7 |
| 提交请求失败 | Toast | `网络异常，请稍后重试` | 无 | `_global-exception-conventions.md` §2.1｜v0.7 |
| HappyHorse 上游服务不可用 | Toast | `服务繁忙，请稍后重试` | 无 | `_global-exception-conventions.md` §2.7｜v0.7 |
| HappyHorse 限流 | Toast | `当前使用人数较多，请稍后重试` | 无 | `_global-exception-conventions.md` §2.7｜v0.7 |
| 内容审核未通过 | Inline 失败摘要 | `内容未通过审核，请调整后重试` | 「重新编辑」 | `_global-exception-conventions.md` §2.7｜v0.7 |
| 模型列表拉取失败导致 HappyHorse 不展示 | 静默降级 | 按本地缓存兜底；缓存为空时仅展示默认模型 | 无 | `_global-exception-conventions.md` §2.7｜v0.7 |
| 任务处理超时（沿用 video-gen.md §4.2） | Inline 卡片占位 | `任务处理超时，请刷新后查看结果` | 「刷新」 | `_global-exception-conventions.md` §2.8｜v0.7 |
| 生成结果链接过期失效 | 静默降级 | 卡片缩略图回退到灰色占位，全屏播放器内 Inline `加载失败，请点击重试` | 「重试」 | `_global-exception-conventions.md` §2.1 / §2.3｜v0.7 |

**模型切换素材兼容承载**：上述两行 Toast 复用 `video-gen.md` §3.4 通用通道，**切换瞬间不删除任何素材**；进入 HappyHorse 后素材区仍展示全部历史素材含不兼容项，由提交流程二次校验拦截；用户手动删除不兼容素材后即可正常提交。

---

## 8. 验收标准

每条规则自解可验证，按「主体 / 触发 / 判定 / 反馈」展开：

1. **模型展示限定**：进入「参考生视频」tab 展开模型浮层，HappyHorse 作为模型项可见；切换到「首尾帧」「特效玩法」tab 展开模型浮层，HappyHorse 不可见。
2. **模型描述文案**：HappyHorse 模型项简介展示 `支持文字生成、图片参考和视频编辑`，徽章仅展示图片与视频，不展示音频。
3. **文字生成路由**：HappyHorse 选中后不上传任何素材、仅输入提示词点击提交，任务受理成功，按 §11 云控示例对应分辨率的秒价 × 时长 × 数量预扣积分。
4. **多图参考路由**：HappyHorse 选中后上传 1 到 9 张图片 + 提示词点击提交，任务受理成功；提示词若不含图序占位符，系统自动在提交链路补全占位符，用户无感。
5. **视频改编路由**：HappyHorse 选中后上传 1 个视频 + 0 到 5 张参考图 + 提示词点击提交，任务受理成功；按 §11 云控示例对应分辨率的次价 × 数量预扣积分。
6. **音频入口禁用**：HappyHorse 选中后参考素材区音频入口置为禁用态（不可点击、不可拖拽）；HappyHorse 状态下用户无法上传任何音频，不存在"提交时拦截音频"的场景。
7. **模型切换音频不兼容预警**：从其他模型（含已上传音频）切到 HappyHorse 时，音频素材**保留不动**，Toast 展示 `已切换模型，{N} 个素材在新模型下不支持，提交前请调整`（沿用 `video_gen_material_type_unsupported_on_model_switch`）；用户未删除音频前点击提交，提交阻断且 Toast 展示 `请先移除 {N} 个不支持的素材`（沿用 `video_gen_submit_blocked_by_material_incompatible`）；手动删除音频后提交链路正常进入扣费。
8. **比例与时长禁用**：HappyHorse 选中后上传任意视频素材——比例胶囊选项中出现「自适应」并自动选中、整个胶囊置灰；时长胶囊置灰、胶囊显示文案为输入视频时长四舍五入到 [3, 15] 整数秒（如输入 7.3s 显示 `7 秒`、输入 18s 截取后显示 `15 秒`），实际生成时长与显示一致；hover 任一胶囊出现对应提示文案；删除视频素材后比例胶囊回退到 `16:9`、时长胶囊回退到 `5 秒`，均恢复正常可选。
9. **模型切换素材超额不兼容预警**：从其他模型切到 HappyHorse 时若视频>1 / 图片>9 / 视频改编参考图>5，**所有素材保留不动**，Toast 展示 `已切换模型，{N} 个素材在新模型下不支持，提交前请调整`（沿用 `video_gen_material_count_exceed_on_model_switch`）；用户未调整至兼容数量前点击提交，提交阻断且 Toast 展示 `请先移除 {N} 个不支持的素材`；用户可手动删除任意超额素材至兼容（顺序由用户决定，不再按上传顺序自动裁剪）。
10. **提示词强制**：HappyHorse 选中后提示词为空点击提交，Toast 展示 `请输入提示词`，任务不受理，积分不扣减。
11. **会员价差异化**：同一参数组合下，三档会员用户分别提交 HappyHorse 任务，预估积分按 §11 云控示例三档价格差异化展示与扣减。
12. **退还路径**：HappyHorse 任务失败 / 超时 / 审核未通过 / 用户取消，已预扣积分按 video-gen.md §5.2 默认规则全额或按子任务比例退还，积分胶囊余额自动刷新不弹 Toast。

---

## 9. 数据埋点

> 本章节字段含义、上报方式、去重 / 防抖规则按"内联摘取 + 来源锚点"方式呈现；规范本体见 `_global-tracking-conventions.md`（本次内联对齐 v1.0）。HappyHorse 复用 video-gen.md §9 现有埋点体系，仅在事件清单中按"模型维度"区分（通过 `model_id` 字段），新增枚举集中在 X.3 登记。

### 9.0 本 PRD 内联的字段与规则

1. **上报通道**（来源：`_global-tracking-conventions.md` §1｜v1.0）：本 PRD 用 `webqdas_c_htm`（action=click）与 `webqdas_p_htm`（action=show / hover / submit / success / fail）两条通道。
2. **业务必填字段**（来源：`_global-tracking-conventions.md` §2.1｜v1.0）：`key=namivideo_video_gen`（HappyHorse 复用视频生成域 key，不新起一级模块 key）；`action` 取值 `show / click / hover / submit / success / fail`；`attr=video_gen_reference`（HappyHorse 仅在「参考生视频」tab 出现，attr 固定）。
3. **尽力采集字段**（来源：`_global-tracking-conventions.md` §2.2｜v1.0）：`user_id` / `mid` / `m2` 取不到传空字符串，不阻断上报。
4. **本 PRD 使用到的扩展字段**（来源：`_global-tracking-conventions.md` §2.3｜v1.0）：
   - `ext` 取值复用 video-gen.md §9：`video_gen_model_select` / `video_gen_material` / `video_gen_params` / `video_gen_submit` / `video_gen_result`。
   - `ext2` 用于细分（如视频路由分类、视频参考图数量分桶）。
   - `type` 取 `{动作}_{对象}` 全小写下划线，详见 §9.1。
   - `task_id` / `work_id` / `model_id` / `error_code` / `error_msg` 按规范取值；`model_id` 取稳定英文 key `happyhorse_v1`（见 §9.3）。
5. **去重与防抖规则**（来源：`_global-tracking-conventions.md` §6.1 / §6.2｜v1.0）：曝光类同会话同元素去重；hover 阈值 2 秒同会话去重；点击类不去重；行为类不去重；模型切换 300 毫秒防抖。
6. **异常上报策略**（来源：`_global-tracking-conventions.md` §6.3｜v1.0）：网络失败静默不重试；业务必填缺失不上报并开发环境 warning；尽力采集缺失传空字符串。

### 9.1 埋点清单

| 埋点名称 | key | action | attr | ext | type | 触发时机 | 必填扩展字段 | 备注 |
|---|---|---|---|---|---|---|---|---|
| HappyHorse 模型选中 | namivideo_video_gen | click | video_gen_reference | video_gen_model_select | switch_model | 用户在模型浮层选中 HappyHorse | model_id（新值=`happyhorse_v1`）、ext2（旧 model_id） | 复用 video-gen.md `switch_model`，靠 model_id 区分 |
| 视频上传后比例禁用展示 | namivideo_video_gen | show | video_gen_reference | video_gen_params | param_disable_by_video | 用户上传视频后比例胶囊变为禁用态首次曝光 | model_id=`happyhorse_v1`、ext2（参数维度=`ratio`） | 同会话同事件去重 |
| 视频上传后时长禁用展示 | namivideo_video_gen | show | video_gen_reference | video_gen_params | param_disable_by_video | 用户上传视频后时长胶囊变为禁用态首次曝光 | model_id=`happyhorse_v1`、ext2（参数维度=`duration`） | 同会话同事件去重 |
| 禁用胶囊 hover | namivideo_video_gen | hover | video_gen_reference | video_gen_params | hover_disabled_param | hover 满 2 秒 | model_id=`happyhorse_v1`、ext2（参数维度=`ratio` / `duration`） | 同会话同事件去重 |
| 提示词空拦截 Toast 展示 | namivideo_video_gen | submit | video_gen_reference | video_gen_submit | block_by_empty_prompt | 用户点击提交，校验时提示词为空 | model_id=`happyhorse_v1`、error_msg=`happyhorse_prompt_required` | 任务不受理、不扣费 |
| HappyHorse 任务提交 | namivideo_video_gen | submit | video_gen_reference | video_gen_submit | submit_task | 校验通过 + 预扣积分成功 | task_id、model_id=`happyhorse_v1`、ext2（路由分类=`text_to_video` / `multi_image_ref` / `video_edit`） | - |
| HappyHorse 任务成功 | namivideo_video_gen | success | video_gen_reference | video_gen_result | task_success | 服务端返成功 | task_id、work_id、model_id=`happyhorse_v1`、ext2（路由分类）、duration | 子任务粒度上报 |
| HappyHorse 任务失败 | namivideo_video_gen | fail | video_gen_reference | video_gen_result | task_fail | 服务端返失败 / 超时 / 审核未通过 | task_id、model_id=`happyhorse_v1`、ext2（路由分类）、error_code、error_msg | error_msg 取稳定 key |

**跨模型素材不兼容埋点**：模型切换瞬间预警音频 / 超额视频 / 超额图片 / 超额视频参考图统一沿用 `video-gen.md` §9.1 `material_incompatible_warn_on_model_switch` 事件，ext2 取 `type_unsupported` / `count_overflow` 区分原因；提交阻断埋点沿用 `submit_blocked_by_material_incompatible`，ext2 同上。本 PRD 不重复列出。

### 9.2 埋点详情

> 仅展开"路由分类如何取值"与"提示词为空拦截 submit action 选择"两处复杂事件；其余事件按 §9.1 清单字段直读即可。

#### HappyHorse 任务提交 / 成功 / 失败
**触发时机**：提交事件在校验通过 + 预扣积分成功后上报；成功 / 失败事件在服务端返终态时上报，多张子任务各自独立上报，按 task_id + sub_index 区分。
**字段取值**：key=`namivideo_video_gen`、action=`submit` / `success` / `fail`、attr=`video_gen_reference`、ext=`video_gen_submit` 或 `video_gen_result`、type 见 §9.1、task_id、model_id=`happyhorse_v1`、ext2=路由分类（取值 `text_to_video` / `multi_image_ref` / `video_edit`，按提交时素材组合判定，与后端路由判定一致，task_id 创建时绑定不变）、duration（成功事件必填，提交到完成秒数）、error_code / error_msg（失败事件必填，error_msg 用稳定英文 key 如 `timeout` / `censored` / `model_unavailable` / `quota_exhausted`）、user_id、mid、m2。
**特殊说明**：路由分类按提交时素材组合一次性绑定 task_id，即使用户回到左栏修改素材也不影响已提交任务的归类；下游报表按 ext2 路由分类 × model_id 透视分析视频编辑场景占比与成功率。

#### 提示词为空拦截事件
**触发时机**：用户点击「立即生成」后、提交校验阶段命中提示词为空规则时；任务不受理，不扣费，不进入任务列表。
**字段取值**：key=`namivideo_video_gen`、action=`submit`（拦截也是用户主动触发的提交意图，归 submit 而非 fail）、attr=`video_gen_reference`、ext=`video_gen_submit`、type=`block_by_empty_prompt`、model_id=`happyhorse_v1`、error_msg=`happyhorse_prompt_required`、user_id、mid、m2。
**特殊说明**：action 选 `submit` 不选 `fail` 的原因——`fail` 仅用于服务端返失败终态的任务，拦截未进入服务端，按"提交意图被本地拦截"语义归类。音频 / 超额视频 / 超额图片 / 视频参考图超限场景在模型切换时保留不动，提交时若仍不兼容由 `video-gen.md` §3.4 通用通道统一拦截并上报 `submit_blocked_by_material_incompatible` 事件（见 §3.1），与本事件（提示词为空）互不重叠。

### 9.3 本 PRD 新增枚举

| 字段 | ✅ 合规取值 | ❌ 违例取值 |
|---|---|---|
| model_id（HappyHorse 模型） | `happyhorse_v1` | `HappyHorse` / `happy_horse` / `快马 v1` |
| ext2（路由分类） | `text_to_video` / `multi_image_ref` / `video_edit` | `文字生成` / `多图参考` / `视频编辑` / `t2v` / `r2v` |
| ext2（参数禁用维度） | `ratio` / `duration` | `比例` / `时长` |
| error_msg（HappyHorse 业务规则类） | `happyhorse_prompt_required` / `happyhorse_video_duration_invalid` / `happyhorse_video_fps_too_low` / `happyhorse_video_truncate_notice` | `提示词为空` / `视频时长非法` / `帧率过低` |
| error_msg（HappyHorse 服务类） | `happyhorse_unavailable` / `happyhorse_quota_exhausted` | `服务繁忙` / `配额用尽` |

---

## 10. 冲突与待确认项

- **C1 视频编辑「保留原声 / 替换原声」开关**：本期视频编辑不暴露音轨控制开关，默认走系统智能判断（如有人声则保留，无人声按场景生成背景音）；后续若用户反馈强烈，需评估在参数胶囊增加一个「音轨」胶囊。
- **C2 视频编辑按次计费的财务口径确认**：与财务团队对齐 HappyHorse 视频编辑按次扣减的核销路径，确认是否需要在订单流水中区分"按秒"与"按次"两类积分消耗。
- **C3 数量 ≥ 2 时后端是否拆为多个独立子任务**：本期建议后端拆单（与 Seedance 一致），便于失败重试与独立计费；待与后端确认拆单实现成本。
- **C4 多图参考的图序占位符自动补全策略**：用户提示词未含 `图1 / 图2` 占位符时，系统按"前置叠加全部图序占位符"或"末尾追加全部图序占位符"哪种策略效果更好，需要小流量灰度对比。
- **C5 视频改编参考图为 0 张时的提示词写法约束**：纯视频改编（无参考图）场景，是否需要在提示词中限定动作 / 风格描述的写法范式（如「把视频中的 X 改成 Y」），待与算法团队对齐最佳实践。
- **C6 本 PRD 新增的 6 个异常 key 回流到全局异常规范的章节归属**：见 §11 待回流清单，需异常规范下次升级时统一接纳。
- **C9 `lock_ratio_on_video_input` / `lock_duration_on_video_input` 字段命名与后端对齐**：本 PRD 暂定上述命名承载"视频上传后比例/时长胶囊禁用"行为，需与后端 `video_model_list` 接口契约对齐；未配置时前端按 false 兜底（即素材状态不影响参数胶囊）。同时对齐 `support_mode` 中"视频编辑"语义值（暂定 `video_to_video`，避免 `video_edit` / `v2v` 并存）。
- **C8 数量胶囊在视频编辑场景是否需要限制**：本期视频编辑场景仍允许数量 1 到 4 个，但视频编辑成本远高于文字生成，是否需要单独限制视频编辑场景最大数量为 2，待数据观察后评估。
- **C10 时长胶囊四舍五入与算法实际生成时长的语义对齐**：本 PRD 暂定胶囊显示文案=实际生成时长（系统按四舍五入后的整数秒生成，不按原视频小数时长生成），目的是避免"UI 显示 7 秒、实际生成 7.3 秒"的认知不一致。需与算法团队对齐：HappyHorse 算法能否严格按整数秒生成？若算法只能按小数秒生成，则需评估是否回退为"UI 显示整数、实际保留小数"的弱一致方案。

---

## 11. 附录

### 11.1 云控参数示例

HappyHorse 模型在云控的接入结构（key `video_model_list` 数组中新增一项）：

```json
{
  "model": "happyhorse-1.0",
  "name": "HappyHorse",
  "description": "支持文字生成、图片参考和视频编辑",
  "support_mode": ["reference_to_video", "text_to_video", "video_to_video"],
  "lock_ratio_on_video_input": true,
  "lock_duration_on_video_input": true,
  "duration": [3, 15],
  "counts": [1, 2, 3, 4],
  "default_config": {
    "counts": 1,
    "duration": 5,
    "ratios": "16:9",
    "resolutions": "1080p"
  },
  "default_cost": 1.8,
  "prompt_count": 5000,
  "resolutions": [
    { "720p": "720P" },
    { "1080p": "1080P" }
  ],
  "ratios": [
    { "16:9": "16:9" },
    { "9:16": "9:16" },
    { "1:1": "1:1" },
    { "4:3": "4:3" },
    { "3:4": "3:4" },
    { "4:5": "4:5" },
    { "5:4": "5:4" },
    { "9:21": "9:21" },
    { "21:9": "21:9" }
  ],
  "reference_image": { "max_count": 9 },
  "reference_video": { "max_count": 1, "max_dur_total": 60, "min_dur_single": 3 },
  "reference_audio": { "max_count": 0 },
  "cost": [
    { "input_video": false, "input_duration_range": "none", "member_type": "5", "resolution": "720p",  "price_per_second": 0.9 },
    { "input_video": false, "input_duration_range": "none", "member_type": "6", "resolution": "720p",  "price_per_second": 0.9 },
    { "input_video": false, "input_duration_range": "none", "member_type": "7", "resolution": "720p",  "price_per_second": 0.9 },
    { "input_video": false, "input_duration_range": "none", "member_type": "5", "resolution": "1080p", "price_per_second": 1.8 },
    { "input_video": false, "input_duration_range": "none", "member_type": "6", "resolution": "1080p", "price_per_second": 1.8 },
    { "input_video": false, "input_duration_range": "none", "member_type": "7", "resolution": "1080p", "price_per_second": 1.8 },
    { "input_video": true,  "input_duration_range": "le_4s", "member_type": "5", "resolution": "720p",  "price_per_task": 4.5 },
    { "input_video": true,  "input_duration_range": "le_4s", "member_type": "6", "resolution": "720p",  "price_per_task": 4.5 },
    { "input_video": true,  "input_duration_range": "le_4s", "member_type": "7", "resolution": "720p",  "price_per_task": 4.5 },
    { "input_video": true,  "input_duration_range": "le_4s", "member_type": "5", "resolution": "1080p", "price_per_task": 8 },
    { "input_video": true,  "input_duration_range": "le_4s", "member_type": "6", "resolution": "1080p", "price_per_task": 8 },
    { "input_video": true,  "input_duration_range": "le_4s", "member_type": "7", "resolution": "1080p", "price_per_task": 8 },
    { "input_video": true,  "input_duration_range": "gt_4s", "member_type": "5", "resolution": "720p",  "price_per_task": 4.5 },
    { "input_video": true,  "input_duration_range": "gt_4s", "member_type": "6", "resolution": "720p",  "price_per_task": 4.5 },
    { "input_video": true,  "input_duration_range": "gt_4s", "member_type": "7", "resolution": "720p",  "price_per_task": 4.5 },
    { "input_video": true,  "input_duration_range": "gt_4s", "member_type": "5", "resolution": "1080p", "price_per_task": 8 },
    { "input_video": true,  "input_duration_range": "gt_4s", "member_type": "6", "resolution": "1080p", "price_per_task": 8 },
    { "input_video": true,  "input_duration_range": "gt_4s", "member_type": "7", "resolution": "1080p", "price_per_task": 8 }
  ]
}
```

**云控字段说明**：
- `support_mode` 表达模型能力声明，前端按此字段过滤模型在哪些 tab 展示。HappyHorse 不含 `frame_to_video`，故不会在「首尾帧」tab 出现。
- `lock_ratio_on_video_input` / `lock_duration_on_video_input` 控制"视频上传后比例 / 时长胶囊禁用"行为：true 时前端在用户上传视频后禁用对应胶囊并固定为输入值。HappyHorse 两字段均 `true`；其他支持 `video_to_video` 的模型（如 Vidu Q2）按产品决策配置 true / false 组合。该字段与 `support_mode` 解耦——支持 `video_to_video` 不等于必须锁定参数。未配置时前端按 false 兜底（即视为不锁定）。
- `cost` 数组共 18 条枚举，覆盖（2 种 input_video × 3 种 input_duration_range × 3 档 member_type × 2 种 resolution）扣除不可能组合（input_video=false 时 input_duration_range 固定 `none`）的全部组合。
- 每条 cost 中 `price_per_second` 与 `price_per_task` 互斥，必须且只能存在一个；前端按匹配到的 cost 行存在哪个价格字段决定按秒还是按次计费，不写全局规则。
- `input_duration_range` 的 `le_4s` / `gt_4s` 与现有 Seedance 桶位一致，HappyHorse 视频编辑两桶填同价是为复用既有价格匹配函数；后续如需按输入视频时长差异化定价，仅需修改两桶数值。
- 三档 `member_type` 暂时同价；接入会员档位差异化定价时替换为对应档位的折扣后价格，枚举行不省略。

### 11.2 开发跳转清单

| 跳转目标 | 跳转时机 | 不内联的原因 |
|---|---|---|
| `prd/features/video-gen/video-gen.md` §3 / §4 / §5 / §9 | HappyHorse 沿用视频生成域的左栏创作区、任务结果区、全局通用逻辑、埋点体系 | HappyHorse 是视频生成域子模块，避免重复表述既有规则 |
| `prd/features/video-gen/video-gen.md` §3.4 模型切换素材兼容通用通道 | HappyHorse 与其他模型互切时的素材兼容性预警与提交校验逻辑 | 全模型共享的素材兼容总口径，HappyHorse 不复述 |
| `prd/features/video-gen/video-gen.md` §5.2 积分预扣退还总口径 | HappyHorse 任意失败 / 取消场景的退还路径 | 全模型共享的扣费总口径 |
| `prd/features/video-gen/video-gen.md` §4.6 灵感中心承接 | HappyHorse 任务成功后的「一键同款」交互 | 灵感中心独立 PRD 承接 |
| 后端 HappyHorse 路由设计文档 | 提交链路素材组合 → 三类能力路由的具体实现 | 后端实现细节不进 PRD |
| Figma 设计稿（待补充节点 ID） | HappyHorse 模型项视觉、徽章、自适应选项 UI 形态 | 视觉以设计稿为准，PRD 不固化 |
| 财务团队按次计费核销文档（待 C2 闭合） | HappyHorse 视频编辑按次扣减的财务流水 | 财务侧独立文档 |

### 11.3 待回流到全局规范条目

- `happyhorse_prompt_required`（HappyHorse 提示词强制）→ 拟回流 `_global-exception-conventions.md` §2.4 输入类。
- `happyhorse_video_truncate_notice`（输入视频超 15 秒截取）→ 拟回流 §2.4 输入类。
- `happyhorse_video_duration_invalid`（视频时长不在 3 到 60 秒区间）→ 拟回流 §2.4 输入类。
- `happyhorse_video_fps_too_low`（视频帧率低于 8 帧每秒）→ 拟回流 §2.4 输入类。
- `happyhorse_param_locked_by_video_ratio`（视频上传后比例禁用）→ 拟回流 `_global-exception-conventions.md` §2.7 第三方与服务端类（参数兼容降级语义）。
- `happyhorse_param_locked_by_video_duration`（视频上传后时长禁用）→ 拟回流 §2.7。
- `param_disable_by_video`（视频上传后参数禁用展示埋点 type）→ 拟回流 `_global-tracking-conventions.md` §3.4 type 示例池。
- `hover_disabled_param`（禁用胶囊 hover 埋点 type）→ 拟回流 §3.4 type 示例池。
- `block_by_empty_prompt`（HappyHorse 提示词为空拦截 type）→ 拟回流 §3.4 type 示例池。
- `ext2` 路由分类枚举（`text_to_video` / `multi_image_ref` / `video_edit`）→ 拟回流 `_global-tracking-conventions.md` §3.5 枚举取值示例池。
- 跨模型素材兼容通用通道命名（`video_gen_material_type_unsupported_on_model_switch` / `video_gen_material_count_exceed_on_model_switch` / `video_gen_submit_blocked_by_material_incompatible`）→ 由 `video-gen.md` §10.3 统一回流，本 PRD 沿用不主张。

---

## 12. 变更历史

| 日期 | 版本 | 变更内容 | 作者 |
|---|---|---|---|
| 2026-06-09 | v0.1.0 | 首版接入：HappyHorse 作为新模型项进入「参考生视频」tab；按用户上传素材自动路由到文字生成 / 多图参考 / 视频改编三类能力；视频改编场景按次计费，其余按秒计费；视频上传后比例与时长胶囊禁用；新增 9 个异常 key 与 9 个埋点枚举待回流全局规范 | 李默 |
| 2026-06-09 | v0.2.0 | 评审反馈四处修订：①hover tooltip 压缩为「按原视频比例生成 / 按原视频时长生成」并重命名为 `happyhorse_param_locked_by_video_*`；②音频统一为选中即禁用入口、切模型时被动剔除；③跨模型素材兼容（音频/多视频/参考图超限）全部收敛到 video-gen.md §3.4 通用通道，删除 3 个 happyhorse 自创拦截 key；④"视频上传后参数锁定"由新增 `lock_ratio_on_video_input` / `lock_duration_on_video_input` 两个独立云控字段承载，与 `support_mode` 解耦，JSON 同步补齐 `video_to_video` 能力声明；时长胶囊禁用态显示文案补齐为"输入视频时长四舍五入到 [3, 15] 整数秒"，实际生成时长与显示一致 | 李默 |
| 2026-06-09 | v0.3.0 | 跟随 `video-gen.md` v0.3.0 通用通道策略翻转——模型切换不再被动剔除素材，改为保留 + Toast 预警 + 提交时校验阻断：①§3.1 素材兼容处理改写为"切换时保留 + Toast 预警 + 提交二次校验"；②§7 异常表合并原 drop / overflow 两行为一行预警 + 新增提交阻断行；③§7「模型切换素材剔除的承载」段改名为「模型切换素材兼容承载」并改写；④§8 验收第 7 / 9 项改写以反映保留语义与提交阻断行为（删除顺序由用户决定，不再按上传顺序自动裁剪）；⑤§9.1 埋点备注事件名 `material_auto_remove_on_model_switch` → `material_incompatible_warn_on_model_switch`，新增提交阻断事件 `submit_blocked_by_material_incompatible`；⑥§11.3 新增通用通道命名沿用引用行 | 李默 |
