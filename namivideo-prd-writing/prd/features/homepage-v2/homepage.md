# 首页 PRD

**TL;DR**：纳米P视频首页是 Web 流量入口与创作转化枢纽。自上而下五区块：顶部导航 / Banner 运营位 / 创意工具箱 / 灵感中心（6 Tab × 两种内容形态 + 滚动吸顶）/ 骨架屏兜底。未登录可浏览全部内容；触发"点击生成类"动作时拦截到登录。已登录额外承载算力胶囊、头像下拉菜单（含 AI 生成水印设置合规弹窗）。埋点统一 `key=namivideo_home`。本期覆盖设计稿最新 6 视图。

> **写作约束**：本 PRD 遵循 `_prd-writing-guide.md` §10.1「去 UI 化」红线。字号、色值、圆角、间距、阴影、透明度、位置坐标等视觉属性**不出现在本文**；研发请以 Figma 设计稿为视觉真源。PRD 只约束业务行为、交互逻辑、状态流转、异常降级、埋点。

---

## 1. 核心场景

1. **新用户首访**：进入首页 → 浏览 Banner / 工具箱 / 灵感中心 → 点击生成类入口 → 登录弹窗拦截 → 登录成功回流继续。
2. **回访已登录用户**：顶导查算力 → 灵感中心浏览 → 点「一键同款」→ 带作品参数跳转生成页；或点工具箱卡片直达创作工具。
3. **合规路径**：已登录 → 头像菜单 → 水印设置 → 阅读法规告知 → 打开「去除水印」→ 保存 → 弹窗关闭，后续生成任务按最新水印策略执行。
4. **回流路径**：跨页返回首页时顶导刷新（登录态/算力），Banner/工具箱/灵感中心保持最近视图状态。

---

## 2. 范围与非范围

### 本期包含
- 顶部导航栏（含未登录/已登录差异；主导航 5 项；资产库入口；算力胶囊；头像下拉菜单）
- 头像下拉菜单（6 项入口 + 平台协议二级菜单 + 退出登录二次确认）
- Banner 运营位（多张横向并列 + 自动轮播 + hover 暂停 + 手动切换 + 指示器）
- 创意工具箱（固定张数卡片 + hover 态 + 查看更多 + 云控候选池）
- 灵感中心：6 Tab + 形态 A 瀑布流 + 形态 B 分组横滑 + 滚动吸顶 + 内容卡片 + 一键同款
- 骨架屏加载态
- AI 生成水印设置弹窗（触发、法规文案、开关、保存、状态记忆）
- 未登录/已登录整体差异声明

### 本期不做
- 注册登录流程（另 PRD）
- 头像菜单各目标页（个人中心 / 我的订单 / 客服中心 / 平台协议详情）的内部交互
- 积分消耗明细面板（归 [`membership.md`](../membership/membership.md) §3.5）
- 视频生成 / 图片生成详情页（各自有 PRD）
- 灵感中心独立页（首页「查看更多」与 Tab 只承接跳转）
- 资产库页面
- Banner 后台配置与投放流程
- 多设备同步策略（水印设置、登录态）

---

## 3. 核心功能详情

### [一级] 顶部导航栏

- **场景描述**：所有已进入首页的用户均会看到顶导；它决定登录态感知与全局跳转。
- **准入条件**：首页加载即渲染；不依赖其他接口。
- **核心业务逻辑**：左侧 Logo + 主导航 5 项（当前页高亮）；右侧按登录态条件渲染；始终置顶。

#### [二级] 主导航（Logo + 5 项菜单）

**行为逻辑**

- Logo 点击跳回首页；已在首页则无动作。
- 主导航项序固定：`首页 / 视频生成 / 图片生成 / 灵感中心 / 创作工具`。
- 当前所在页（本 PRD 对应「首页」）视觉高亮，其余项为次级色；视觉规则以设计稿为准。
- 主导航项点击：当前页无动作；他页通过前端路由切换到对应产品功能页。
- 主导航在所有登录态下均可点击；若目标页要求已登录，由目标页自行处理拦截。

**约束规则**

- 主导航项数量与排序本期不变；新增需走变更评审。
- 跳转使用前端路由 SPA 切换，不整屏白屏。
- Hover 不改变文字色，仅鼠标指针形态变化（可点击语义）。

**关联影响**

- 埋点 `click_nav`（§10）。

#### [二级] 右侧 · 未登录态

**行为逻辑**

- 固定双按钮：`资产库` + `注册/登陆`。
- 点击「资产库」：未登录弹起登录 Modal（通用异常 §2.2｜v0.6），登录成功后跳资产库页。
- 点击「注册/登陆」：弹起登录 Modal；登录成功后顶导右侧即时刷新为已登录态。

**约束规则**

- 未登录态不展示算力胶囊与头像。
- 两个按钮命中区互不重叠。

#### [二级] 右侧 · 已登录态

**行为逻辑**

- 固定三元素横排：`资产库` + `算力胶囊` + `头像`。
- **资产库**：点击直接跳资产库页。
- **算力胶囊**：单容器内含「算力图标 + 数值 + 分隔线 + 文案」四要素；数值区与文案区为两个独立命中区，点击各自触发。
- **数值区点击**：打开「积分消耗明细面板」，面板内 CTA 按会员态分支（权威定义见 [`membership.md`](../membership/membership.md) §3.5，本 PRD 不重复定义）。
- **文案区点击**：拉起会员升级收银台（非订阅会员态）或积分充值收银台（订阅会员态），分支由鉴权返回，权威定义见 [`membership.md`](../membership/membership.md) §3.5。
- **头像**：点击展开下拉菜单（见 §3.1.4）。

**约束规则**

- 设计稿呈现的胶囊文案为「升级」单态；运行时文案按会员态分支切换。本 PRD 仅约束「数值 + 文案」的结构分离与命中区分离规则，具体分支文案映射归 `membership.md`。
- 数值位接口失败时以通用空值占位展示，胶囊仍可点；加载中用占位态。
- 数值区与文案区命中区禁止重叠。
- 头像资源缺失时使用默认占位（静默降级，§2.3｜v0.6）。

**异常处理**

- 通用异常（网络 / 登录态 / 并发幂等）沿用 `_global-exception-conventions.md` v0.6。
- 算力接口失败（本 PRD 特有）：异常 key `homepage_power_load_failed`，数值位占位，胶囊仍可点进入明细面板；余额失败兜底归 `membership.md`。

**关联影响**

- 算力 / 升级胶囊的收银台分流逻辑权威定义在 [`membership.md`](../membership/membership.md) §3.5。
- 埋点 `click_power_capsule` / `click_upgrade_capsule`（§10）。

#### [二级] 头像下拉菜单

**行为逻辑**

- 触发：已登录态头像点击展开菜单；再次点击头像 / 点击菜单外 / 按 Esc 收起。
- 菜单顶部展示用户身份条：头像 + 昵称 + 脱敏手机号；昵称与手机号由后端下发；未绑定手机号时隐藏手机号行。
- 菜单项序与动作：
  1. `个人中心` → 跳用户中心页（本期不约束内部）
  2. `我的订单` → 跳订单列表页
  3. `水印设置` → 打开水印设置弹窗（§3.6），菜单自动关闭
  4. `平台协议` → hover 展开右侧二级菜单（见下）；本项文字自身点击无动作
  5. `客服中心` → 跳外链（新 tab）
  6. `退出登录` → 弹二次确认 Modal（标题：确认退出登录？；按钮：确认 + 取消），确认后清 token、回落未登录态、顶导右侧刷新
- **二级菜单（平台协议）**：hover 主菜单「平台协议」持续达到阈值后，右侧展开二级菜单，含 `用户协议 / 隐私协议` 两项；鼠标移出主菜单或二级菜单达到收起阈值后收起。点击任一项跳对应外链页（新 tab）。

**约束规则**

- 仅已登录态可触发头像菜单；未登录被绕过触发按异常 `homepage_avatar_menu_unauth` 静默降级关闭。
- 二级菜单仅 hover 触发，不支持点击触发；二级菜单展开期间主菜单保持展开。
- 退出登录二次确认 Modal 不受菜单收起影响，独立存在。
- 键盘可达性：Tab 键焦点按项序移动，Enter 触发，Esc 收起。
- **hover 展开阈值 ≈200ms**（避免误触）；**收起阈值 ≈200ms**（避免抖动）。

**异常处理**

- 通用异常沿用 v0.6。
- 身份条接口失败：昵称位显示加载失败占位，头像位显示默认占位，菜单项仍可用（静默降级，§2.3｜v0.6）。
- 退出登录接口失败：Toast（§2.7｜v0.6），Modal 保持打开供重试。

**关联影响**

- 「水印设置」点击触发 §3.6 弹窗。
- 埋点 `click_avatar` / `click_avatar_menu_item`（§10）。

---

### [一级] Banner 运营位

- **场景描述**：紧贴顶导下方的第一屏视觉中心，承载运营活动、新功能与新模型上线信息。
- **准入条件**：首页加载完成 + Banner 列表接口返回。
- **核心业务逻辑**：多张 Banner 横向并列；按固定节奏自动向左轮播；hover 暂停；提供手动切换箭头与指示器；点击跳转由后端字段驱动。

#### [二级] Banner 轮播

**行为逻辑**

- 布局：多张 Banner 横向并列；首屏可见若干张（剩余通过左滑或自动轮播展示）。
- 自动轮播：**按固定节奏向左平移 1 张**（节奏默认 5s，待确认见 §9 Q1）；到末张后无缝回到首张；hover 任意 Banner 时暂停，移出恢复计时。
- 手动切换箭头：点击向左平移 1 张。
- 指示器：底部展示位次指示器；点击对应位跳转该张。
- 卡片点击：跳转由后端字段 `link_type + link_target + banner_id` 决定——`external` 新开 tab 跳目标 URL；`internal` 前端路由跳站内路径。

**约束规则**

- 张数 ≤ 1：禁用轮播、手动切换箭头、指示器；整行居中展示单张。
- 张数与指示器位数由后端下发，一致。
- 自动轮播方向单向向左，不支持回滚。
- 跳转参数由后端下发；前端不本地硬编码。
- 本期 Banner 张数上限见 §9 Q10 待确认。

**异常处理**

- 通用异常沿用 v0.6。
- 单张素材加载失败：静默降级占位，不出文案，不影响其他卡片与跳转（§2.3｜v0.6）。
- 列表接口失败（非骨架态）：整行隐藏；本 PRD 特有异常 key `homepage_banner_load_failed`。

**关联影响**

- 埋点 `show_banner` / `click_banner` / `swipe_banner`（§10）。
- 首张 `show_banner` 曝光作为「首页曝光」信号的一部分。

---

### [一级] 创意工具箱

- **场景描述**：Banner 下方的功能直达区，承载高频创作工具的快捷入口。
- **准入条件**：首页加载完成 + 工具箱云控配置返回。
- **核心业务逻辑**：标题栏 + 固定张数卡片横排；卡片点击直达对应工具页；hover 视觉反馈。

#### [二级] 工具箱卡片

**行为逻辑**

- 标题栏：左侧区块标题「创意工具箱」+ 右侧「查看更多」入口；点击「查看更多」跳灵感中心独立页或创作工具集合页（目标待确认见 §9 Q9）。
- 卡片展示字段：图标 + 主标 + 副标（副标单行截断，不折行）。
- 默认卡片顺序与文案（本期云控兜底，云控可覆盖）：
  1. `视频爆款解析` — 拆解视频脚本结构，节奏和爆点
  2. `分镜脚本制作` — 生成视频脚本，结构与表达重点
  3. `视频复刻` — 黄金3秒，混剪生成多个版本
  4. `爆款混剪` — 黄金3秒，混剪生成多个版本
  5. `重新打光` — 重新掌握照片的氛围和光线
- 候选池至少还含 `口播带货视频`；云控可覆盖顺序、替换、隐藏。
- 卡片点击：未登录弹起登录 Modal（§2.2｜v0.6），登录后回流；已登录前端路由跳对应工具页，携带来源标识 `ref=homepage_toolbox` 与 `tool_key`。
- Hover 整卡触发视觉反馈（视觉规则以设计稿为准）；hover 达到阈值（默认 2s）上报埋点。

**约束规则**

- 展示数量固定（本期 5 张）；候选池不足时末位空白不补位。
- 图标资源由云控下发；本地不硬编码图源。
- 副标单行截断。
- 主标 / 副标 / 图标字段缺失降级：主标缺失 → 整卡隐藏；副标缺失 → 仅展示主标；图标缺失 → 占位空白。

**异常处理**

- 通用异常沿用 v0.6。
- 云控配置拉取失败：使用本地默认兜底（§2.7｜v0.6）；本 PRD 特有 key `homepage_toolbox_config_failed`。
- 单卡图标加载失败：静默降级（§2.3｜v0.6）。

**关联影响**

- 埋点 `show_toolbox` / `hover_toolbox_card` / `click_toolbox_card`（§10）。
- 点击跳转目标页的参数协议需与目标 PRD 对齐（见 §9 Q6）。

---

### [一级] 灵感中心

- **场景描述**：首页纵向最大区块，按 Tab 分类展示优质作品，驱动「一键同款」转化。
- **准入条件**：首页加载完成 + 灵感中心接口返回 Tab 列表。
- **核心业务逻辑**：6 个 Tab 固定枚举；`发现` Tab 使用形态 B（分组横滑），其余 5 个 Tab 使用形态 A（瀑布流）；页面下滚时 Tab 条吸顶到顶导下方。

#### [二级] Tab 栏与形态映射

**行为逻辑**

- Tab 枚举与排列顺序固定：`发现` / `Seedance 2.0` / `影视特效` / `广告` / `电商` / `Vlog`；默认激活 `发现`。
- Tab 点击切换到目标 Tab；新 Tab 内容区滚动位置归零；整页滚动位置保持不变（不回弹到顶）。
- Tab 切换防抖（见 §6.2｜v0.7）：连续切换仅上报最后一次结果，请求仅发起最后一次。
- Tab ↔ 形态映射（硬编码）：
  - `发现` → 形态 B（分组横滑）
  - `Seedance 2.0` / `影视特效` / `广告` / `电商` / `Vlog` → 形态 A（瀑布流）
- 当前 Tab 滚动位置在切走后**不保留**（暂定，见 §9 Q7）；切回 Tab 重新从顶开始加载。

**约束规则**

- Tab 枚举顺序本期不变；新增 Tab 走变更评审。
- 服务端未下发内容形态时按本映射兜底；服务端下发与映射冲突时以映射为准。
- Tab 切换期间禁止二次切换（loading 状态锁定）。

**异常处理**

- Tab 列表接口失败：Tab 栏降级为默认 6 项 + 激活 `发现`；特有 key `homepage_inspiration_tab_failed`。

**关联影响**

- 埋点 `switch_inspiration_tab`（§10）。
- 切 Tab 触发 §3.4.4 滚动吸顶态重评估。

#### [二级] 形态 A · 瀑布流

**行为逻辑**

- 多列纵向瀑布流，列宽等宽、卡片高度按素材原比例分布；具体列数与高度分布以设计稿为准。
- 滚动触底自动加载下一页；加载中展示底部 Loading 指示；触底加载失败底部 Toast「加载失败，请稍后重试」，保留已加载内容。
- 卡片单元详见 §3.4.4 内容卡片。

**约束规则**

- 分页由后端游标字段 `cursor` 驱动；前端不计算 offset。
- 每页卡片数由后端下发，前端不硬编码。
- 触底加载防抖（避免快速滚动触发多次分页请求）。

**异常处理**

- 通用异常沿用 v0.6。
- 首次加载失败：Inline 占位「加载失败，请点击重试」（§2.1｜v0.6），特有 key `homepage_inspiration_load_failed`。
- 空态：该 Tab 无内容时 Inline 空态（§2.3｜v0.6）。

#### [二级] 形态 B · 分组横滑

**行为逻辑**

- 整个内容区由 N 个分组纵向堆叠组成，每组独立横滑。
- 单分组结构：左侧固定区（分组名 + 分组描述 + 左右翻页箭头）+ 右侧横滑区（作品卡片横向排列）。
- 默认分组名（后端下发，可按登录态差异）：
  - 未登录：`商品广告` / `达人种草` / `营销海报` / `社媒爆款`
  - 已登录：`商品视频` / `爆款复刻` / `营销海报` / `社媒爆款`
- 分组描述统一默认文案：`口播视频/商品展示视频/社媒卡点视频都能做！`（后端可覆盖）。
- 点击左右箭头：右侧卡片横向平移一页（步长 = 可视区宽度）。
- 首屏左箭头禁用态；单分组末屏右箭头禁用态。
- Hover 分组内卡片触发交互，详见 §3.4.4。

**约束规则**

- 分组数量与单组卡片数由后端一次性返回（本期不分页）；后续若需分页见 §9。
- 两端箭头禁用态仅提供视觉反馈；中间位两个箭头均启用。
- 单分组卡片数 ≥ 1 才展示，否则整组隐藏。

**异常处理**

- 通用异常沿用 v0.6。
- 单分组数据为空：整组静默隐藏（§2.3｜v0.6）。
- 整 Tab 接口失败：按 §3.4.2 首次加载失败处理。

#### [二级] 内容卡片（瀑布流 + 分组横滑共用）

**行为逻辑**

- 默认态：仅展示封面（视频首帧图或静态图），不展示标题与按钮。
- Hover 态：
  - 视频素材自动静音循环预览；静态图无预览行为。
  - 底部浮现蒙层，内含作品标题 + 「一键同款」按钮（按钮宽度占满卡片）。
  - 鼠标移出：预览暂停回到封面；蒙层隐藏。
- 「一键同款」点击：
  - 未登录：弹登录 Modal（§2.2｜v0.6），登录后回流继续。
  - 已登录：前端路由跳对应生成页，带参数 `work_id + tab_key + source=inspiration`。
- 卡片其他区（封面 / 标题区）点击：跳作品落地页（作品详情页或特效玩法预览页，目标页由后端字段 `landing_type` 决定）。
- 投放渠道深链入场（独立路由 `/material-preview?id=xxx`）的预览页面呈现（含顶栏、无左右切换、关闭跳转首页）见 [`preview-deeplink.md`](../preview-deeplink/preview-deeplink.md) §3.2；首页本身的顶栏与卡片行为不变。

**约束规则**

- Hover 与 Click 为两个独立命中区；Hover 态存在时 Click 按点击位置分流到「一键同款」按钮或其他区。
- 视频预览仅 hover 时触发，不提前预加载，避免带宽浪费。
- 一键同款跳转参数协议为 `work_id / tab_key / source`；协议字段名与生成页 PRD 对齐（见 §9 Q6）。

**异常处理**

- 通用异常沿用 v0.6。
- 封面加载失败：静默降级占位，按钮与跳转行为不变（§2.3｜v0.6）。
- 视频预览加载失败：静默降级为静态封面。

**关联影响**

- 埋点 `show_inspiration_card` / `hover_inspiration_card` / `click_inspiration_card` / `click_inspiration_same_work`（§10）。

#### [二级] 滚动吸顶

**行为逻辑**

- 页面纵向滚动使灵感中心 Tab 条触达顶导下沿时吸顶（Tab 条固定定位于顶导下方）；反向滚动使 Tab 条恢复文档流位置时解吸顶。
- 吸顶态与非吸顶态 Tab 的交互能力完全一致（切 Tab 行为不变）。
- Tab 切换不影响吸顶态。

**约束规则**

- 吸顶触发线 = 顶导下沿。
- 吸顶态保留 Tab 栏所有交互能力。
- 窗口尺寸变化时重计算吸顶触发点。

**关联影响**

- 埋点 `sticky_inspiration_tab`（§10）。

---

### [一级] 骨架屏加载态

- **场景描述**：首屏数据未回前，给用户确定的视觉反馈，避免白屏等待。
- **准入条件**：首页首次加载或整页刷新 + 任一模块接口未返回。
- **核心业务逻辑**：顶导与灵感中心 Tab 条使用本地缓存或静态 UI 立即渲染（不入骨架）；Banner / 工具箱 / 灵感中心内容区各自独立骨架，独立淡出。

#### [二级] 骨架占位结构

**行为逻辑**

- **Banner 骨架**：按实际张数展示同尺寸占位块 + 指示器占位。
- **工具箱骨架**：标题区「创意工具箱」+「查看更多」文案正常渲染；下方卡片区展示等数量占位块。
- **灵感中心骨架**：Tab 栏正常渲染（默认激活 `发现`）；内容区按形态 B 占位（左侧说明卡占位 + 右侧作品卡占位）。
- **淡出**：数据回落后各模块独立淡出，替换为真实内容（具体动效规则以设计稿为准）。

**约束规则**

- 骨架期间模块内交互禁用（顶导仍可用）。
- 骨架持续达到超时阈值（默认 5s）仍未等到数据：降级为 Inline「加载失败，请点击重试」（§2.1｜v0.6）；重试按钮点击后该模块重新进入骨架态。

**异常处理**

- 通用异常沿用 v0.6。
- 超时降级：特有 key `homepage_skeleton_timeout`。

**关联影响**

- 埋点 `show_skeleton` / `show_skeleton_timeout`（§10）。

---

### [一级] AI 生成水印设置弹窗

- **场景描述**：合规要求用户主动选择是否在 AI 生成内容上附加「AI生成」显式水印；纳米P视频品牌水印永不可去除。
- **准入条件**：已登录态 + 头像菜单「水印设置」点击；或首次进入首页的合规提醒（本期由菜单入口触发，合规首开提醒归后续版本）。
- **核心业务逻辑**：居中弹窗展示法规告知 + 一个主开关「去除水印」+ 保存按钮；保存后跨会话记忆；默认关。

#### [二级] 弹窗行为

**行为逻辑**

- 触发：头像菜单「水印设置」点击打开弹窗，同时关闭头像菜单。
- 弹窗内容区块：
  - 标题区：文案「AI生成水印设置」+ 关闭入口
  - 正文区：法规告知文 + 主开关「去除水印」+ 开关下方说明文
  - 底部区：主按钮「保存设置」
- 法规告知文由合规团队维护，本 PRD 不约束正文；随法律法规同步更新，规范位置见附录开发跳转清单。
- 开关下方说明文：`打开开关并点击保存设置，代表您已确认充分了解上述情况并同意后续可以在"头像菜单 > 水印设置"里面修改水印设置`。
- 开关默认态：关（保留双水印策略）。
- 关闭方式：
  - 右上关闭入口 / 按 Esc / 点击弹窗外部蒙层 → 若开关变更未保存，弹二次确认 Modal「未保存的更改将丢失，是否继续？」按钮「放弃 + 取消」；否则直接关闭。
  - 保存成功后自动关闭。
- 保存动作：POST 用户水印设置接口 → 成功 Toast「设置已保存」+ 关闭 + 刷新本地缓存；失败 Toast（§2.7｜v0.6），弹窗保留供重试。
- 状态记忆：保存成功后写入用户服务端 profile + 本地缓存；下次打开弹窗开关显示最近保存态。

**约束规则**

- 默认关（保持品牌水印 + AI 生成水印双水印状态）。
- 纳米P视频品牌水印永不可去除（合规硬约束）。
- 保存按钮始终可点；开关未变更时点击保存等效于再次确认当前态。
- 弹窗期间主页面交互禁用（蒙层捕获点击）。

**异常处理**

- 通用异常沿用 v0.6。
- 保存接口失败：Toast（§2.7｜v0.6），弹窗保留；特有 key `homepage_watermark_save_failed`。
- 配置接口（读取最近保存态）失败：开关默认关（静默降级，§2.3｜v0.6）。

**关联影响**

- 保存后的水印策略由后续生成任务（视频生成 / 图片生成 PRD）在生成完成时回写到作品元信息。
- 埋点 `show_watermark_modal` / `toggle_watermark_switch` / `save_watermark` / `close_watermark_modal`（§10）。

---

### [一级] 未登录 / 已登录差异与登录态切换

- **场景描述**：首页同时服务未登录与已登录用户；登录态切换需即时反馈。
- **准入条件**：任意时刻用户首次登录 / token 过期 / 主动退出。
- **核心业务逻辑**：顶导右侧按登录态条件渲染；其余模块两种态下结构一致但具体内容可能不同。

#### [二级] 差异对照表

| 模块 | 未登录 | 已登录 |
|---|---|---|
| 顶导右侧 | 资产库 + 注册/登陆 | 资产库 + 算力胶囊 + 头像 |
| 头像下拉菜单 | 不存在 | 存在（§3.1.4） |
| Banner 内容池 | 后端下发内容池 A | 后端下发内容池 B（可能相同也可能按会员态差异） |
| 创意工具箱卡片点击 | 拦登录 | 直达工具页 |
| 灵感中心「发现」分组名 | 商品广告 / 达人种草 / 营销海报 / 社媒爆款 | 商品视频 / 爆款复刻 / 营销海报 / 社媒爆款 |
| 一键同款点击 | 拦登录 | 带参跳生成页 |
| 水印设置入口 | 不可触（无头像菜单） | 头像菜单内可触 |

#### [二级] 登录态切换

**行为逻辑**

- 登录成功：顶导右侧重渲染未登录 → 已登录；Banner / 工具箱 / 灵感中心**不刷新**（本期首页内容个性化未实施）。
- 主动退出登录：二次确认 Modal → 确认后清 token → 顶导右侧重渲染已登录 → 未登录；其他模块不刷新。
- Token 过期：不主动弹 Modal；用户下次触发需登录操作（点击需登录的按钮）时弹登录 Modal「登录已过期，请重新登录」（§2.2｜v0.6）。
- 跨页返回首页：顶导触发一次算力 / 会员态刷新（对齐 [`membership.md`](../membership/membership.md) §3.5）；其他模块不刷新。

**约束规则**

- Banner / 工具箱 / 灵感中心刷新策略：首次进入 + 手动 F5 刷新时重新拉取；登录态变化不触发刷新。
- 登录态切换期间其他模块交互保持可用。
- 顶导右侧重渲染应"即时"完成，用户主观上感觉不到卡顿。

**异常处理**

- 登录弹窗拉起失败：Toast（§2.7｜v0.6），回到原态。
- Token 清除失败：前端强制本地清缓存并重渲染为未登录态（服务端幂等由后端保证）。

---

## 4. 业务规则库

| 规则 | 描述 |
|---|---|
| Banner 自动轮播 | 固定节奏向左单向轮播（默认 5s）；hover 暂停；张数 ≤ 1 禁用 |
| 灵感中心 Tab ↔ 形态 | `发现` → 形态 B 分组横滑；其余 5 个 → 形态 A 瀑布流；服务端冲突以本映射为准 |
| Tab 吸顶触发线 | 灵感中心 Tab 条触达顶导下沿时吸顶 |
| Tab 切换策略 | 防抖；切走不保留内容区滚动位置；整页滚动位置保留；新 Tab 从顶加载 |
| 工具箱候选池 | 云控维护 + 本地默认兜底；图标由云控下发，禁止硬编码 |
| 一键同款跳转参数 | `work_id + tab_key + source=inspiration`；未登录先拦登录 |
| 算力胶囊命中分离 | 数值区 → 明细面板；文案区 → 会员/充值收银台分支（引用 `membership.md` §3.5）|
| 品牌水印永不可去除 | 合规硬约束；法规告知文由合规团队维护，随法规同步 |
| 水印设置默认值 | 关（保留 AI 生成水印）；保存后跨会话记忆 |
| 登录态切换刷新范围 | 仅刷新顶导右侧；Banner / 工具箱 / 灵感中心保持；跨页返回额外刷算力会员态 |
| 骨架屏超时降级 | 超时阈值后降级 Inline 占位「加载失败，请点击重试」 |
| 头像菜单二级展开/收起阈值 | 避免误触与抖动，以 hover 持续时长触发 |

---

## 5. 全局通用逻辑

本 PRD 全局通用逻辑沿用默认（见 `_prd-writing-guide.md` §6），以下偏离项单独声明：

- **Banner 自动轮播**：偏离默认"不自动轮播"，本期启用固定节奏自动轮播（见 §4 + §9 Q1）。
- **Tab 切换防抖**：与默认点击防抖一致，但埋点仅上报最后一次切换结果（非第一次）。

---

## 6. 状态机

### 6.1 登录态

```
[未登录] --点击需登录操作--> [登录弹窗]
[登录弹窗] --登录成功--> [已登录]
[登录弹窗] --用户关闭--> [未登录]
[已登录] --退出登录二次确认--> [未登录]
[已登录] --token 过期且用户触发需登录操作--> [登录弹窗]
```

### 6.2 灵感中心 Tab × 吸顶

```mermaid
stateDiagram-v2
  [*] --> Discover
  Discover --> Masonry: 切换到瀑布流 Tab 任意一个
  Masonry --> Discover: 切回发现
  Masonry --> Masonry: 切换其他瀑布流 Tab
  [*] --> NotSticky
  NotSticky --> Sticky: 下滚至 Tab 条触达顶导下沿
  Sticky --> NotSticky: 上滚使 Tab 条恢复文档流位置
  Sticky --> Sticky: Tab 切换（吸顶态保留）
```

每状态可见性：所有状态对用户可见；Sticky 态下 Tab 条固定于顶导下方。
可执行操作：Tab 切换（任何状态）；切换后内容区滚动位置归零。
自动流转：滚动驱动吸顶 / 解吸顶。

### 6.3 骨架屏

```
[加载中（骨架展示）] --数据回落--> [已加载（淡出）]
[加载中] --超时阈值--> [加载失败（Inline 占位）]
[加载失败] --点击重试--> [加载中]
```

### 6.4 水印设置弹窗

```mermaid
stateDiagram-v2
  [*] --> Closed
  Closed --> Open: 头像菜单点击水印设置
  Open --> Toggled: 开关切换
  Open --> Saving: 点击保存（未变更）
  Toggled --> Saving: 点击保存
  Saving --> Saved: 接口成功
  Saving --> SaveFailed: 接口失败
  Saved --> Closed: Toast 后自动关闭
  SaveFailed --> Open: 保留供重试
  Open --> UnsavedConfirm: Esc / 蒙层 / 关闭入口且有未保存变更
  Toggled --> UnsavedConfirm: Esc / 蒙层 / 关闭入口
  UnsavedConfirm --> Closed: 放弃
  UnsavedConfirm --> Open: 取消
  Open --> Closed: Esc / 蒙层 / 关闭入口且无未保存变更
```

---

## 7. 异常与边界 checklist

**通用异常**（命中 `_global-exception-conventions.md` v0.6 的标准场景）：网络 / 权限 / 数据 / 输入 / 并发幂等 / 计费 / 第三方 / 兼容八类沿用规范；文案由规范统一维护，本 PRD 不复述。

**本 PRD 特有异常**：

| 异常 key | 场景 | 形式 | 规范锚点 |
|---|---|---|---|
| `homepage_power_load_failed` | 算力接口失败 | 数值位占位，胶囊仍可点进入明细面板 | §2.3｜v0.6 |
| `homepage_banner_load_failed` | Banner 列表接口失败 | 非骨架态整行隐藏 | §2.7｜v0.6 |
| `homepage_toolbox_config_failed` | 工具箱云控失败 | 本地默认兜底 | §2.7｜v0.6 |
| `homepage_inspiration_tab_failed` | 灵感中心 Tab 列表接口失败 | Tab 栏降级为默认 6 项 | §2.7｜v0.6 |
| `homepage_inspiration_load_failed` | 灵感中心内容首屏失败 | Inline 占位「加载失败，请点击重试」 | §2.1｜v0.6 |
| `homepage_skeleton_timeout` | 骨架屏超时 | 降级为 Inline 占位「加载失败，请点击重试」 | §2.1｜v0.6 |
| `homepage_watermark_save_failed` | 水印设置保存接口失败 | Toast，弹窗保留供重试 | §2.7｜v0.6 |
| `homepage_avatar_menu_unauth` | 未登录被绕过触发头像菜单 | 静默降级关闭 | §2.2｜v0.6 |

**本 PRD 特有防抖 / 降级规则**：

| 规则 | 说明 |
|---|---|
| Banner 张数 ≤ 1 | 禁用轮播 / 切换箭头 / 指示器 |
| Tab 切换防抖 | 连续切换仅上报最后一次，请求仅发起最后一次 |
| 瀑布流触底加载防抖 | 避免快速滚动触发多次分页请求 |
| 头像菜单二级菜单 hover 展开/收起阈值 | 避免误触与抖动 |
| 骨架屏超时阈值 | 超时后降级为 Inline 占位 |
| 顶导登录态切换重渲染 | 用户主观上感觉不到卡顿 |

---

## 8. 验收标准（AC）

**顶部导航**
- [ ] 首屏渲染：未登录态右侧为「资产库 + 注册/登陆」；已登录态右侧为「资产库 + 算力胶囊 + 头像」
- [ ] 当前页「首页」文字高亮；其他主导航项为次级态
- [ ] 算力胶囊数值区与文案区为两个独立命中区，点击各自触发
- [ ] 算力接口失败数值位占位，胶囊仍可点
- [ ] 登录成功后顶导右侧即时刷新为已登录态

**头像下拉菜单**
- [ ] 头像点击展开菜单
- [ ] 菜单项顺序：个人中心 / 我的订单 / 水印设置 / 平台协议 / 客服中心 / 退出登录
- [ ] hover「平台协议」达到展开阈值弹出二级菜单（用户协议 / 隐私协议）
- [ ] Esc / 点击菜单外 / 再次点击头像收起菜单
- [ ] 点击退出登录弹二次确认 Modal；确认后回落未登录态

**Banner**
- [ ] 首屏按后端下发张数横向并列展示
- [ ] 按固定节奏自动向左轮播；hover Banner 暂停
- [ ] 末张轮播后无缝回到首张
- [ ] 手动切换箭头点击向左平移 1 张
- [ ] 指示器当前位可视区分于其余位；点击指示器跳转对应张
- [ ] 张数 ≤ 1 时禁用轮播 / 切换箭头 / 指示器

**创意工具箱**
- [ ] 卡片按默认顺序与文案渲染
- [ ] 卡片 hover 触发视觉反馈
- [ ] 未登录点卡片弹登录 Modal；已登录跳对应工具页带 `ref + tool_key`
- [ ] 云控失败时本地默认兜底

**灵感中心**
- [ ] 默认激活「发现」Tab
- [ ] 「发现」使用形态 B（分组横滑）；其余 5 个 Tab 使用形态 A（瀑布流）
- [ ] 页面下滚至 Tab 条触达顶导下沿时吸顶；上滚恢复
- [ ] 分组横滑首屏左箭头禁用态；末屏右箭头禁用态
- [ ] 卡片 hover 展示蒙层 + 作品标题 + 「一键同款」按钮
- [ ] 未登录点「一键同款」弹登录；已登录跳生成页带 `work_id + tab_key + source=inspiration`
- [ ] 瀑布流触底自动加载下一页；加载失败底部 Toast

**骨架屏**
- [ ] Banner / 工具箱 / 灵感中心三区块独立骨架
- [ ] 数据回落后独立淡出
- [ ] 骨架期间模块内交互禁用，顶导可用
- [ ] 超时降级 Inline「加载失败，请点击重试」，重试按钮点击后重新骨架

**AI 水印设置弹窗**
- [ ] 头像菜单「水印设置」点击打开弹窗
- [ ] 默认开关 = 关；保存后跨会话记忆
- [ ] 开关变更后 Esc / 点击弹窗外部 / 关闭入口弹二次确认 Modal
- [ ] 保存成功 Toast「设置已保存」后自动关闭
- [ ] 保存失败 Toast，弹窗保留

**登录态切换**
- [ ] 登录成功仅刷顶导右侧；Banner / 工具箱 / 灵感中心不刷新
- [ ] Token 过期不主动弹；触发需登录操作时再弹登录 Modal
- [ ] 跨页返回首页触发一次算力刷新（对齐 `membership.md`）

**埋点**
- [ ] 所有埋点 key = `namivideo_home`；attr = `namivideo_home`
- [ ] 曝光类事件（show_*）同会话去重一次
- [ ] 点击类事件（click_*）每次点击都上报
- [ ] hover_* 事件阈值达标（≥2s）
- [ ] Tab 切换防抖，仅上报最后一次结果

---

## 9. 冲突与待确认

| 编号 | 问题 | 状态 |
|---|---|---|
| Q1 | Banner 自动轮播节奏（默认 5s）是否合理；与旧版「不自动轮播」决策冲突 | **待确认**，暂定 5s |
| Q2 | 工具箱候选池（含 `口播带货视频` 等）由谁维护（运营 or 产品） | 待确认 |
| Q3 | 灵感中心分组名在未登录/已登录下不同，是否后端按登录态下发 | 待确认，建议后端下发 |
| Q4 | Seedance 2.0 / 影视特效 / 广告 / 电商 / Vlog 五个 Tab 是否对应具体模型 ID；一键同款的默认模型绑定 | 待确认，与 video-gen PRD 对齐 |
| Q5 | 头像菜单 4 个目标页（个人中心 / 我的订单 / 客服中心 / 平台协议详情）是否各有独立 PRD | 待确认 |
| Q6 | 一键同款跳转协议字段（`work_id / tab_key / source`）与生成页 PRD 是否对齐 | 待确认 |
| Q7 | Tab 切换是否保留各 Tab 滚动位置 | **暂定不保留**；用户若反馈频繁，走改版 |
| Q8 | 水印设置读/写接口是否已定义（路径、鉴权、响应结构） | 待后端对齐 |
| Q9 | 「查看更多」跳转目标是「灵感中心独立页」还是「创作工具集合页」 | 待确认 |
| Q10 | Banner 张数上限（本期支持区间）| 待确认 |
| Q11 | 品牌水印「纳米P视频」位置与呈现规则 | 归生成页 PRD，本 PRD 不约束 |
| Q12 | 骨架屏超时后的重试策略（同会话重试 N 次后永久降级空态？） | 待定，暂定无限重试 |

## 10. 数据埋点

> 本章节的字段含义、上报方式、去重/防抖规则已按「内联摘取 + 来源锚点」方式呈现；规范本体见 [`_global-tracking-conventions.md`](../../_global-tracking-conventions.md)（本次内联对齐 v0.7）。

### 10.0 本 PRD 内联的字段与规则

**上报通道**（来源：`_global-tracking-conventions.md` §1｜v0.7）：
- `webqdas_c_htm`：用于点击类事件（action=click），用户主动触发的交互行为。
- `webqdas_p_htm`：用于曝光类事件（action=show）、悬停类事件（action=hover）、行为类事件（action=submit/success/fail）。

**业务必填字段**（缺失则不上报，前端校验；来源：§2.1｜v0.7）：
- `key`：一级业务模块标识，本 PRD 取值固定为 `namivideo_home`。
- `action`：事件类型，本 PRD 使用 `show` / `click` / `hover` 三种。
- `attr`：二级页面标识，本 PRD 取值固定为 `namivideo_home`。

**尽力采集字段**（取不到传空字符串 `""`，不阻断上报；来源：§2.2｜v0.7）：
- `user_id`：用户 ID，未登录传 `""`。
- `mid`：设备标识 mid，取不到传 `""`。
- `m2`：设备标识 m2，取不到传 `""`。

**本 PRD 使用到的扩展字段**（来源：§2.3｜v0.7）：
- `ext`：三级组件/区块标识，本 PRD 取值 `nav` / `banner` / `toolbox` / `inspiration_center` / `avatar_menu` / `skeleton` / `watermark_modal`。
- `ext2`：四级细分标识，本 PRD 用于传导航项标识、菜单项标识、翻屏方向、分组标识、关闭类型、会员态、水印开关值等。
- `type`：具体操作类型，格式 `{动作}_{对象}`，全小写下划线（来源：§3.4｜v0.7）。
- `position`：列表项 / 轮播图位次，int，从 1 开始（来源：§2.3｜v0.7）。本 PRD 5 类位次口径见下方「position 口径表」。
- `work_id`：作品 ID，作品相关埋点必填（来源：§2.3｜v0.7）。
- `tab_name`：Tab 名称，Tab 切换及其下属内容埋点必填（来源：§2.3｜v0.7）。

**去重与防抖规则**（来源：§6.1 / §6.2｜v0.7）：
- 曝光类（show）：同一元素（通过 `work_id` / `position` / 分组标识等唯一标识）在同一会话内仅上报一次。
- 悬停类（hover）：同一元素在同一会话内仅上报一次；鼠标移出元素即计时清零，重新进入需重新累积至阈值（本 PRD 采用默认 **2 秒**）才上报；仅对内容型元素（内容卡片、工具卡片）启用，不对 Banner / 导航 / Tab 等交互型元素上报。
- 点击类（click）：每次点击都上报，不去重；**快速连续点击 300ms 内仅上报第一次**；**Tab 切换 300ms 防抖，仅上报最后一次切换结果**。

**异常上报策略**（来源：§6.3｜v0.7）：
- 埋点上报网络失败不影响业务流程，静默失败，不重试。
- 业务必填字段缺失：该条埋点不上报，前端校验并在开发环境输出 warning。
- 尽力采集字段缺失：传空字符串，照常上报。

**position 口径表**（本 PRD 用到 position 的所有事件按下表取值，覆盖 5 个场景）：

| 场景 | 涉及事件 | position 含义 | 取值范围 | 取值说明 |
|---|---|---|---|---|
| Banner | Banner 曝光 / Banner 点击 / Banner 翻屏 | 该 Banner 在后端运营配置中的位次 | 1 ~ N（N=后端下发 Banner 总数） | 与配置位次一致；前端横向滚动后新进入可视区域的 Banner 用其配置位次上报，不重新编号 |
| 工具箱 | 工具项点击 / 工具卡悬停 | 卡片在工具箱横排中的位次（从左到右） | 1 ~ 5 | 本期固定 5 张 |
| 灵感中心 - 形态 A 瀑布流 | 内容卡片曝光 / 点击 / 一键同款 / 卡片悬停 | 作品在当前 Tab 瀑布流**全局序列**中的位次 | 1, 2, 3, ...（无上限，分页后累加） | 第 2 页的第 1 张接续第 1 页末尾继续编号；按后端返回顺序，前端不重排 |
| 灵感中心 - 形态 B 分组横滑 | 内容卡片曝光 / 点击 / 一键同款 / 卡片悬停 | 作品在**所属分组内**的位次 | 1 ~ M（M=该分组卡片数） | 跨分组各自独立从 1 起；分组标识由 ext2 区分 |
| 瀑布流分页 | 瀑布流分页 | 当前加载的页码 | 2, 3, ...（从 2 起，因首屏不算分页） | 触底加载第 2 页时上报 `page_no=2`，按 ext2 传递（非 position 列）|

补充约束：
- 跨场景 position 不复用同一空间——分析时必须先按 `ext` 分组再看 position（如 `ext=banner` 的 position=1 与 `ext=toolbox` 的 position=1 不可对齐）。
- 形态 A 与形态 B 的内容卡片 position 口径不同，分析时必须用 `ext2`（form：`masonry` / `group_slide`）配合 `tab_name` 与 ext2（分组标识）三段定位。
- position=0 视为非法，前端不应上报；缺失或异常时按规范 §6.3 不上报本条。

### 10.1 埋点清单

| 埋点名称 | key | action | attr | ext | type | 触发时机 | 必填扩展字段 | 备注 |
|---|---|---|---|---|---|---|---|---|
| 首页曝光 | namivideo_home | show | namivideo_home | - | - | 首屏内容渲染可见 | - | 同一会话去重 |
| 主导航点击 | namivideo_home | click | namivideo_home | nav | click_nav | 用户点击主导航项 | ext2（导航标识） | 当前页「首页」自身点击也上报 |
| 资产库点击 | namivideo_home | click | namivideo_home | nav | click_assets | 用户点击「资产库」 | - | 未登录态点击也上报；登录拦截 Modal 埋点归全局登录组件 |
| 注册/登录点击 | namivideo_home | click | namivideo_home | nav | click_login | 未登录用户点击「注册/登陆」 | - | - |
| 算力胶囊点击 | namivideo_home | click | namivideo_home | nav | click_balance | 已登录点击算力胶囊数值区 | ext2（会员态：`member` / `non_member`） | 与升级/充值胶囊命中区互斥；面板曝光与 CTA 点击归全局会员组件 |
| 升级/充值胶囊点击 | namivideo_home | click | namivideo_home | nav | click_upgrade 或 click_topup | 已登录点击文案区 | - | 非订阅会员（含会员态未知兜底）报 click_upgrade；订阅会员报 click_topup |
| 头像点击 | namivideo_home | click | namivideo_home | nav | click_avatar | 用户点击头像（展开） | - | 仅展开上报，收起不上报 |
| 头像菜单项点击 | namivideo_home | click | namivideo_home | avatar_menu | click_menu_item | 用户点击下拉菜单项 | ext2（菜单项标识） | 「平台协议」一级展开不上报；只点子项上报 |
| Banner 曝光 | namivideo_home | show | namivideo_home | banner | - | Banner 卡片进入可视 | position | 同会话同 position 去重 |
| Banner 点击 | namivideo_home | click | namivideo_home | banner | click_banner | 用户点击 Banner | position、ext2（`link_type`） | `link_type=external/internal` |
| Banner 翻屏 | namivideo_home | click | namivideo_home | banner | switch_banner | 自动轮播 / 手动切换 | ext2（`{trigger}\|{direction}`） | trigger=`auto`/`manual_arrow`/`manual_indicator`；direction=`prev`/`next` |
| 工具箱曝光 | namivideo_home | show | namivideo_home | toolbox | - | 工具箱区块进入可视 | - | - |
| 工具项点击 | namivideo_home | click | namivideo_home | toolbox | click_tool | 用户点击工具卡 | ext2（工具标识）、position | ext2 取值见 §10.3 |
| 工具箱查看更多 | namivideo_home | click | namivideo_home | toolbox | click_more | 点击「查看更多」 | - | - |
| 工具卡悬停 | namivideo_home | hover | namivideo_home | toolbox | - | 卡片悬停 ≥ 2s | ext2（工具标识）、position | 同会话同卡去重 |
| 灵感中心曝光 | namivideo_home | show | namivideo_home | inspiration_center | - | 区块进入可视 | - | - |
| Tab 切换 | namivideo_home | click | namivideo_home | inspiration_center | switch_tab | 用户切换分类 Tab | tab_name | 防抖 300ms，仅报最后一次 |
| Tab 吸顶 | namivideo_home | show | namivideo_home | inspiration_center | - | Tab 条首次吸顶到顶导下方 | ext2=`sticky_tab`、tab_name | 同会话仅上报一次 |
| 子分组曝光 | namivideo_home | show | namivideo_home | inspiration_center | - | 子分组进入可视（仅形态 B） | tab_name、ext2（分组标识） | 同会话同分组去重；瀑布流形态不报 |
| 子分组横滑翻页 | namivideo_home | click | namivideo_home | inspiration_center | swipe_group | 点子分组左/右箭头 | tab_name、ext2（`{分组}\|{prev/next}`） | - |
| 内容卡片曝光 | namivideo_home | show | namivideo_home | inspiration_center | - | 卡片可视面积 ≥ 50% | tab_name、work_id、position | 同会话同 work_id 去重（跨 Tab 跨分组） |
| 内容卡片点击 | namivideo_home | click | namivideo_home | inspiration_center | click_card | 点击卡片非「一键同款」区 | tab_name、work_id、position | - |
| 一键同款点击 | namivideo_home | click | namivideo_home | inspiration_center | click_same_work | 点击悬停浮现的「一键同款」 | tab_name、work_id、position、ext2（auth_state） | 未登录跳登录后不重报 |
| 卡片悬停 | namivideo_home | hover | namivideo_home | inspiration_center | - | 鼠标在卡片悬停 ≥ 2s | tab_name、work_id、position | 同会话同 work_id 去重；仅内容卡片 |
| 瀑布流分页 | namivideo_home | click | namivideo_home | inspiration_center | scroll_paginate | 滚动触底加载下一页 | tab_name、ext2（page_no） | 由滚动触发走 click 通道；page_no 从 2 起 |
| 骨架屏展示 | namivideo_home | show | namivideo_home | skeleton | - | 骨架屏渲染开始 | ext2（`banner` / `toolbox` / `inspiration`） | 模块独立上报 |
| 骨架屏超时 | namivideo_home | show | namivideo_home | skeleton | - | 骨架持续超时阈值降级 | ext2（同上） | 不去重；用于监控降级率 |
| 水印弹窗曝光 | namivideo_home | show | namivideo_home | watermark_modal | - | 弹窗打开 | - | 每次打开都上报 |
| 水印开关切换 | namivideo_home | click | namivideo_home | watermark_modal | toggle_watermark | 切换开关 | ext2（`true` / `false`，新值） | - |
| 水印保存 | namivideo_home | click | namivideo_home | watermark_modal | save_watermark | 点击保存 | ext2（`{remove_watermark}\|{result}`） | result=`success`/`fail`；fail 时附 error_code |
| 水印弹窗关闭 | namivideo_home | click | namivideo_home | watermark_modal | close_watermark | 弹窗关闭 | ext2（关闭类型） | 关闭类型见 §10.3 |

### 10.2 埋点详情

#### 首页曝光
**触发时机**：页面加载完成，首屏内容渲染可见。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、user_id、mid、m2。
**特殊说明**：同一会话仅上报一次。

#### 主导航点击
**触发时机**：用户点击主导航项时立即上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`nav`、type=`click_nav`、ext2（导航标识：`home` / `video_gen` / `image_gen` / `inspiration` / `creation_tool`）、user_id、mid、m2。
**特殊说明**：当前页自身的「首页」点击也上报。

#### 资产库点击
**触发时机**：用户点击「资产库」入口时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`nav`、type=`click_assets`、user_id、mid、m2。
**特殊说明**：未登录用户点击同样上报；登录拦截 Modal 的曝光与按钮点击由全局登录组件上报，本 PRD 不重复定义。

#### 注册/登录点击
**触发时机**：未登录用户点击「注册/登陆」按钮时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`nav`、type=`click_login`、user_id=`""`、mid、m2。
**特殊说明**：无。

#### 算力胶囊点击
**触发时机**：已登录用户点击算力胶囊数值区时上报（点击始终打开「积分消耗明细面板」）。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`nav`、type=`click_balance`、ext2（`member` / `non_member`；会员态未知时传 `non_member` 与保守兜底一致）、user_id、mid、m2。
**特殊说明**：
- 与升级/充值胶囊命中区互斥，仅命中数值区时上报。
- 「积分消耗明细面板」的曝光、底部 CTA 点击等埋点由全局会员组件统一上报。

#### 升级/充值胶囊点击
**触发时机**：已登录用户点击算力胶囊文案区（「升级」/「充值」）时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`nav`、type=按会员态分支——非订阅会员（含会员态未知兜底）上报 `click_upgrade`、订阅会员上报 `click_topup`、user_id、mid、m2。
**特殊说明**：
- 与算力胶囊数值区互斥，仅命中文案区时上报。
- type 按胶囊当前展示文案分支：文案 `升级` 报 `click_upgrade`，文案 `充值` 报 `click_topup`。
- 会员订阅 / 积分充值收银台内部埋点归各收银台 PRD。

#### 头像点击
**触发时机**：用户点击头像展开下拉菜单时上报（仅展开动作上报，收起不上报）。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`nav`、type=`click_avatar`、user_id、mid、m2。
**特殊说明**：无。

#### 头像菜单项点击
**触发时机**：用户点击下拉菜单中的具体项时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`avatar_menu`、type=`click_menu_item`、ext2（菜单项标识：`user_center` / `orders` / `watermark` / `agreement_user` / `agreement_privacy` / `customer` / `logout`）、user_id、mid、m2。
**特殊说明**：
- 「平台协议」一级项点击仅展开二级菜单，不上报本事件；只有点击「用户协议」「隐私协议」具体子项时才上报，ext2 分别取 `agreement_user` / `agreement_privacy`。
- 「水印设置」项点击本事件先于 §3.7 弹窗曝光事件上报。
- 「退出登录」二次确认 Modal 的曝光、确认按钮点击、退出接口成功 / 失败埋点由全局用户设置组件统一上报，本 PRD 不重复定义。
- 「个人中心」「用户协议」「隐私协议」目标页的曝光与后续行为埋点由各自 PRD 定义。

#### Banner 曝光
**触发时机**：Banner 卡片进入可视区域；以「条」为单位，每张 Banner 单独上报。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`banner`、position（口径见 §10.0 position 口径表）、user_id、mid、m2。
**特殊说明**：同一会话内同 position 仅上报一次；横向滚动后新进入可视区域的 Banner 触发新位次曝光。

#### Banner 点击
**触发时机**：用户点击 Banner 卡片时立即上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`banner`、type=`click_banner`、position、ext2（`link_type`：`external` / `internal`）、user_id、mid、m2。
**特殊说明**：跳转目标由后端字段决定，前端透传 `link_type` 区分外链 / 站内。

#### Banner 翻屏
**触发时机**：Banner 切换到下一张时上报，含自动轮播、手动点击右下箭头、点击指示器三种触发源。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`banner`、type=`switch_banner`、ext2（格式 `{trigger}|{direction}`：trigger=`auto` 自动轮播 / `manual_arrow` 箭头 / `manual_indicator` 指示器；direction=`prev` / `next`）、user_id、mid、m2。
**特殊说明**：自动轮播也走 click 通道上报（与 v1 翻屏类事件一致）；hover 暂停期间不触发自动翻屏事件。

#### 工具箱曝光
**触发时机**：工具箱区块进入可视区域。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`toolbox`、user_id、mid、m2。
**特殊说明**：无。

#### 工具项点击
**触发时机**：用户点击工具卡时立即上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`toolbox`、type=`click_tool`、ext2（工具标识：`video_hit_analysis` / `storyboard` / `video_remake` / `hit_remix` / `relight` / `oral_promo`，由云控下发）、position（口径见 §10.0 position 口径表）、user_id、mid、m2。
**特殊说明**：未登录拦登录 Modal 的曝光与按钮点击归全局登录组件，本 PRD 不重复定义。

#### 工具箱查看更多
**触发时机**：用户点击「查看更多」入口时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`toolbox`、type=`click_more`、user_id、mid、m2。
**特殊说明**：无。

#### 工具卡悬停
**触发时机**：鼠标在工具卡上连续悬停 ≥ 2 秒时上报；移出即计时清零，重新进入需重新累积。
**字段取值**：key=`namivideo_home`、action=`hover`、attr=`namivideo_home`、ext=`toolbox`、ext2（工具标识，与工具项点击一致）、position、user_id、mid、m2。
**特殊说明**：同一会话同卡片仅上报一次。

#### 灵感中心曝光
**触发时机**：灵感中心区块进入可视区域。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`inspiration_center`、user_id、mid、m2。
**特殊说明**：无。

#### Tab 切换
**触发时机**：用户点击分类 Tab 时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`inspiration_center`、type=`switch_tab`、tab_name（`discover` / `seedance_2_0` / `effects` / `ad` / `ecom` / `vlog`）、user_id、mid、m2。
**特殊说明**：防抖 300ms，快速连续切换仅上报最后一次。

#### Tab 吸顶
**触发时机**：页面纵向滚动使灵感中心 Tab 条首次吸顶到顶导下方时上报。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`inspiration_center`、ext2=`sticky_tab`、tab_name（当前激活 Tab）、user_id、mid、m2。
**特殊说明**：同一会话仅上报一次；滚动反复进出吸顶态不重报。

#### 子分组曝光
**触发时机**：分组横滑形态（形态 B，仅 `discover` Tab）下，子分组进入可视区域时上报。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`inspiration_center`、tab_name、ext2（分组标识，由云控下发）、user_id、mid、m2。
**特殊说明**：同一会话同分组仅上报一次；瀑布流形态（形态 A）不上报本埋点。

#### 子分组横滑翻页
**触发时机**：用户点击子分组左/右箭头翻页时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`inspiration_center`、type=`swipe_group`、tab_name、ext2（格式 `{分组标识}|{direction}`，direction=`prev` / `next`）、user_id、mid、m2。
**特殊说明**：禁用态箭头点击不上报。

#### 内容卡片曝光
**触发时机**：卡片可视面积 ≥ 50% 时上报。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`inspiration_center`、tab_name、work_id、position（口径见 §10.0 position 口径表——瀑布流走全局序列，分组横滑走分组内位次）、user_id、mid、m2。
**特殊说明**：同一会话同 work_id 仅上报一次（跨 Tab 跨分组同 work_id 也只上报一次，避免重复）。

#### 内容卡片点击
**触发时机**：用户点击卡片（非「一键同款」按钮区域）时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`inspiration_center`、type=`click_card`、tab_name、work_id、position、user_id、mid、m2。
**特殊说明**：跳转后落地页埋点由各落地页 PRD 定义。

#### 一键同款点击
**触发时机**：用户点击悬停浮现的「一键同款」按钮时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`inspiration_center`、type=`click_same_work`、tab_name、work_id、position、ext2（auth_state：`login` / `unauth`）、user_id、mid、m2。
**特殊说明**：
- 未登录态点击：本事件上报 `unauth`，随后跳登录 Modal；登录回流后不自动重报，需用户主动再次点击「一键同款」才触发第二次。
- 已登录跳生成页后的曝光与生成行为埋点归生成页 PRD。

#### 卡片悬停
**触发时机**：鼠标在内容卡片上连续悬停 ≥ 2 秒时上报；移出即计时清零，重新进入需重新累积。
**字段取值**：key=`namivideo_home`、action=`hover`、attr=`namivideo_home`、ext=`inspiration_center`、tab_name、work_id、position、user_id、mid、m2。
**特殊说明**：同一会话同 work_id 仅上报一次；仅对内容卡片上报，不对 Banner / 子分组左侧固定区上报（工具卡的 hover 事件独立，参见「工具卡悬停」）。

#### 瀑布流分页
**触发时机**：用户滚动至触底，前端发起下一页加载请求时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`inspiration_center`、type=`scroll_paginate`、tab_name、ext2（page_no，从 2 起）、user_id、mid、m2。
**特殊说明**：本事件由滚动触发但走 click 通道（与 v1 翻屏类事件一致）；触底加载失败后的重试点击单独再触发一次本事件。

#### 骨架屏展示
**触发时机**：模块进入骨架展示态（首屏未回数据）时上报；Banner / 工具箱 / 灵感中心三模块独立上报。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`skeleton`、ext2（`banner` / `toolbox` / `inspiration`）、user_id、mid、m2。
**特殊说明**：同会话内同 ext2 去重一次。

#### 骨架屏超时
**触发时机**：骨架持续达到超时阈值仍未等到数据，模块降级为 Inline 占位时上报。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`skeleton`、ext2（同上）、user_id、mid、m2。
**特殊说明**：不去重，用于监控降级触发率；与「骨架屏展示」同 ext2 但属不同事件。

#### 水印弹窗曝光
**触发时机**：水印设置弹窗渲染完成可见时上报。
**字段取值**：key=`namivideo_home`、action=`show`、attr=`namivideo_home`、ext=`watermark_modal`、user_id、mid、m2。
**特殊说明**：本事件不去重，每次打开弹窗都上报。

#### 水印开关切换
**触发时机**：用户切换「去除水印」开关时上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`watermark_modal`、type=`toggle_watermark`、ext2（`true` 表示切到开 / `false` 表示切到关，传切换后的新值）、user_id、mid、m2。
**特殊说明**：每次切换都上报，不去重。

#### 水印保存
**触发时机**：用户点击「保存设置」按钮，保存接口返回后上报。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`watermark_modal`、type=`save_watermark`、ext2（格式 `{remove_watermark}|{result}`：remove_watermark=`true`/`false` 当前开关值；result=`success`/`fail`）、user_id、mid、m2；result=`fail` 时附加 `error_code`、`error_msg`。
**特殊说明**：开关未变更时点击保存等效再次确认当前态，仍上报本事件。

#### 水印弹窗关闭
**触发时机**：弹窗关闭时上报，含主动关闭与保存成功后自动关闭。
**字段取值**：key=`namivideo_home`、action=`click`、attr=`namivideo_home`、ext=`watermark_modal`、type=`close_watermark`、ext2（关闭类型：`close_btn` / `mask` / `esc` / `save_success` / `unsaved_discard`）、user_id、mid、m2。
**特殊说明**：未保存二次确认 Modal 的「放弃」/「取消」按钮点击不单独上报；用户确认放弃后触发本事件，ext2=`unsaved_discard`。

### 10.3 本 PRD 新增枚举（正反对照）

| 字段 | ✅ 合规取值 | ❌ 违例取值 |
|---|---|---|
| 主导航 ext2 | `home` / `video_gen` / `image_gen` / `inspiration` / `creation_tool` | `首页` / `视频生成` |
| `tab_name` | `discover` / `seedance_2_0` / `effects` / `ad` / `ecom` / `vlog` | `发现` / `Seedance 2.0` |
| 工具卡 ext2 | `video_hit_analysis` / `storyboard` / `video_remake` / `hit_remix` / `relight` / `oral_promo` | `视频爆款解析` / `爆款混剪` |
| 菜单项 ext2 | `user_center` / `orders` / `watermark` / `agreement_user` / `agreement_privacy` / `customer` / `logout` | `个人中心` / `退出登录` |
| 算力胶囊 ext2（会员态） | `member` / `non_member` | `会员` / `非会员` |
| Banner `link_type` | `external` / `internal` | `外链` / `站内` |
| Banner 翻屏 trigger | `auto` / `manual_arrow` / `manual_indicator` | `自动` / `点箭头` |
| 翻页 direction | `prev` / `next` | `前` / `后` / `left` / `right` |
| 骨架屏 ext2（module） | `banner` / `toolbox` / `inspiration` | `轮播图` / `工具箱` |
| 水印弹窗 `close_type` | `close_btn` / `mask` / `esc` / `save_success` / `unsaved_discard` | `点关闭` / `点蒙层` |
| 一键同款 `auth_state` | `login` / `unauth` | `已登录` / `未登录` |
| 水印开关切换 ext2 | `true` / `false`（字符串） | `开` / `关` |
| 水印保存 result | `success` / `fail` | `成功` / `失败` |
---
## 11. 附录

### 术语表

| 术语 | 含义 |
|---|---|
| 顶导 / 顶部导航栏 | 首页顶部固定导航容器 |
| Banner 运营位 | 顶导下方的横向滚动图卡片区 |
| 算力胶囊 | 已登录顶导右侧展示算力数值与文案的单胶囊容器 |
| 创意工具箱 | Banner 下方的功能直达卡片区 |
| 灵感中心 | 首页最大纵向区块，6 Tab × 两种内容形态 |
| 形态 A 瀑布流 | 灵感中心多列等宽不等高卡片纵向瀑布流 |
| 形态 B 分组横滑 | 灵感中心 N 个分组纵向堆叠，每组左固定说明 + 右横滑 |
| 内容卡片 | 灵感中心单个作品卡片（两种形态共用） |
| 一键同款 | 卡片 hover 出的按钮，点击跳生成页带作品参数 |
| 吸顶 | Tab 条滚动至顶导下方时固定定位 |
| 骨架屏 | 首屏数据未回前的占位布局 |
| 品牌水印 | 「纳米P视频」商标水印，永不可去除 |
| 去除水印 | AI 生成合规水印的用户开关（品牌水印不受影响） |

### 开发跳转清单

| 跳转目标 | 跳转时机 | 不内联的原因 |
|---|---|---|
| [`_global-exception-conventions.md` v0.6](../../_global-exception-conventions.md) | 异常处理具体文案 | 规范单点真源，禁止复述 |
| [`_global-tracking-conventions.md` v0.7](../../_global-tracking-conventions.md) | 埋点字段通用定义、上报通道、去重规则 | 规范单点真源 |
| [`membership.md`](../membership/membership.md) §3.5 | 算力胶囊 / 升级胶囊的会员态分支逻辑；积分消耗明细面板 | 权威定义在 membership，本 PRD 只承载入口 |
| Figma 设计稿（6 张） | 视觉实现：字号 / 色值 / 间距 / 圆角 / 尺寸 / 位置 / 动效参数 | PRD 遵循 §10.1「去 UI 化」红线，视觉属性不入 PRD |
| `video-gen.md` / `image-gen.md`（各生成页 PRD） | 一键同款跳转后的参数消费 | 归生成页 PRD 约束 |

---

## 12. 变更历史

| 日期 | 版本 | 变更内容 | 作者 |
|---|---|---|---|
| 2026-05-09 | v0.6 | 清理正文 ADR 引用——ADR 属输入过程记录，不应干扰 PRD 最终阅读：删 §11 附录「关联 ADR」「建议新写 ADR」两段；§3.1/§3.4 业务规则里「新增需走 ADR」改为「新增需走变更评审」；§3.3/§8/§10 工具卡悬停备注里的「ADR 0002」引用删去（hover 阈值 2s 已是自明约束）；§3.1 算力胶囊异常处理里的「参见 ADR 0005 §5」删去；§10.3 标题「遵 ADR 0008」删去；§9 Q1 删「建议起新 ADR 追溯」；变更历史表删「关联 ADR」列 | 李默 |
| 2026-05-09 | v0.5 | §10.0 新增「position 口径表」覆盖 5 个场景（Banner / 工具箱 / 形态 A 瀑布流 / 形态 B 分组横滑 / 瀑布流分页），明确各场景的 position 含义、取值范围、是否跨页累加；§10.2 中 Banner 曝光 / 工具项点击 / 内容卡片曝光 三处的 position 散注释统一指向口径表 | 李默 |
| 2026-05-08 | v0.4 | §10 数据埋点结构按 v1 风格重写——9 列大表 + §10.0 字段内联段（6 子段） + §10.2 散文详情（31 事件） + §10.3 正反对照枚举（13 组）；`tab_key` 字段名改为 `tab_name`；新增「Tab 吸顶 / 工具卡悬停」事件；ext 命名 `top_nav` → `nav`。其余章节不变 | 李默 |
| 2026-05-08 | v0.3 | 全文去 UI 化——清洗 v0.2 中所有视觉属性（字号 / 色值 / 透明度 / 圆角 / 尺寸 / 间距 / 阴影 / 位置坐标），替换为业务语言（高亮/次级/视觉反馈/视觉规则以设计稿为准）。业务逻辑、埋点清单、枚举、状态流转、AC 覆盖范围均不变 | 李默 |
| 2026-05-08 | v0.2 | 整体重写，覆盖 v0.1 delta 版。以 6 张 Figma 最新设计稿为唯一输入从零起草独立完整 PRD。复杂模块改用四段式；§6 状态机扩至 4 组；§7 特有异常 8 个；§8 AC 覆盖 8 模块；§10 埋点 28 个事件 + 10 组枚举 | 李默 |
| 2026-05-07 | v0.1 | 初稿（delta 风格，已废弃） | 李默 |
