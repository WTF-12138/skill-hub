# 创作工具聚合页 PRD

**TL;DR**：纳米P视频「创作工具」聚合页是顶导五大入口之一，集中展示所有 AI 创作工具并分流到各工具详情页。页面由 Hero 区 + Tab 分类导航 + 工具卡片网格三层组成，全量数据由云控下发（云控 key `namivideo_creation_tools`），三级降级保障页面永远有内容。工具卡片封面图必填、视频选填——首屏始终先稳定渲染静态封面图，配置了视频的卡片在视频加载完成（`canplaythrough`）后切换为循环静音播放，弱网 / 无障碍 / 加载超时场景全程保持显示封面图。埋点统一 `key=namivideo_creation_tools`。

---

## 1. 核心场景

1. **浏览与分流**：用户通过顶导「创作工具」入口 / 首页工具箱「查看更多」进入本页 → 浏览工具卡片（视频封面自动播放展示效果）→ 点击卡片跳转到对应工具详情页开始创作。
2. **分类筛选**：用户点击 Tab（商拍视频 / 商品出图 / 修图美化 / 创意工具）按类别过滤工具，或切回「全部」查看完整列表。
3. **运营调控**：运营通过云控后台调整 Hero 文案、新增/下架/排序工具、替换封面素材，前端无需发版。

---

## 2. 范围与非范围

### 本期包含

- Hero 区（标题 + 副标题 + 装饰插图，云控可覆盖）
- Tab 分类导航（全部 + 4 个业务分类，分类列表云控下发）
- 工具卡片网格
- 工具卡片封面媒体（静态图必填基底 + 视频选填增强；视频加载完成后切换为循环静音播放）
- 云控数据模型、三级降级策略、字段级降级
- 骨架屏加载态

---

## 3. 核心功能详情

### [一级] Hero 区

- **场景描述**：页面顶部品牌展示区域，传达产品核心价值主张。
- **准入条件**：页面加载即渲染。
- **核心业务逻辑**：展示主标题、副标题、装饰性插图。所有字段由云控下发，支持运营覆盖。

**行为逻辑**

- 云控字段 `hero.visible = false` 时整区隐藏，下方内容上移填充。
- 主标题、副标题均为纯文本，不支持富文本。
- 装饰插图为静态图片，CDN 加载。

**约束规则**

- 主标题单行展示，超长截断加省略号。
- 副标题最多两行，超出截断。

**异常处理**


| 触发场景           | 形式   | 文案                                                                                      | 操作  | 来源                                           |
| -------------- | ---- | --------------------------------------------------------------------------------------- | --- | -------------------------------------------- |
| 云控 Hero 配置拉取失败 | 静默降级 | 使用本地缓存兜底；缓存为空时使用硬编码默认值（主标题「出片这件事，不该这么难」/ 副标题「从生图、修片到出广告，每个难搞的步骤都有 AI 替你扛。传素材选场景，成品直出。」） | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |
| 插图加载失败         | 静默降级 | 展示灰色占位图，不出文案                                                                            | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |


---

### [一级] Tab 分类导航

- **场景描述**：位于 Hero 区下方，帮助用户按工具类别快速筛选。
- **准入条件**：页面加载即渲染。

**行为逻辑**

- Tab 列表组成：「全部」（硬编码，始终第一位）+ 云控下发的业务分类 Tab。
- 云控下发的分类 Tab 按 `sort_weight` 降序排列。
- 默认激活「全部」Tab，展示所有 `status=online` 的工具。
- 点击分类 Tab → 内容区过滤为该分类下的工具；滚动位置重置到内容区顶部。
- Tab 切换防抖 300ms，连续切换仅执行最后一次。
- 当前激活 Tab 下方展示选中指示条；视觉规则以设计稿为准。

**约束规则**

- 「全部」不进云控配置，不可被隐藏或排序调整。
- 云控下发的分类 Tab 中 `status=hidden` 的不展示。
- Tab 顺序完全由云控 `sort_weight` 控制，前端不硬编码顺序。
- 所有 Tab 均不要求登录即可浏览。

**异常处理**


| 触发场景          | 形式   | 文案                                                 | 操作  | 来源                                           |
| ------------- | ---- | -------------------------------------------------- | --- | -------------------------------------------- |
| 分类 Tab 云控拉取失败 | 静默降级 | 使用本地缓存兜底；缓存为空时使用硬编码默认分类（商拍视频 / 商品出图 / 修图美化 / 创意工具） | 无   | `_global-exception-conventions.md` §2.7｜v0.7 |


**关联影响**

- 埋点 `Tab 切换`（§10）。

---

### [一级] 工具分类区块

- **场景描述**：页面主体内容区，按分类分组展示工具卡片网格。
- **准入条件**：Tab 栏渲染完成 + 工具列表数据就绪。

**行为逻辑**

- 「全部」Tab 下，工具按分类分组展示，每组有分类标题行（分类名 + 分类描述）。
- 分类标题行左侧展示分类指示条 + 分类名，右侧展示分类描述（括号内文案）。
- 每组下方为 6 列网格，工具卡片按 `sort_weight` 降序排列。
- 切换到具体分类 Tab 后，仅展示该分类的工具，不展示分类标题行（因为只有一个分类）。

**约束规则**

- 分类组顺序与 Tab 排列顺序一致（`sort_weight` 降序）。
- 网格每行最多 6 张卡片，末行不足 6 张时左对齐，不补空卡。
- 分类描述由云控 `tabs[].tab_description` 字段下发。

**异常处理**


| 触发场景                 | 形式        | 文案   | 操作  | 来源                                           |
| -------------------- | --------- | ---- | --- | -------------------------------------------- |
| 某分类下无 `online` 工具    | Inline 空态 | 暂无内容 | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |
| 全部工具列表为空（所有分类均无在线工具） | Inline 空态 | 暂无内容 | 无   | `_global-exception-conventions.md` §2.3｜v0.7 |


---

#### [二级] 工具卡片

**行为逻辑**

- 每张卡片由封面媒体区（上）+ 信息区（下）组成。
- 信息区含：工具名称（单行，超长截断加省略号）+ 工具描述（最多两行，超出截断）。
- 卡片整体可点击，点击跳转到工具详情页。
- 跳转方式由 `link_type` 决定：`internal`（前端路由 SPA 跳转）/ `external`（新窗口打开外链）。
- 跳转携带来源参数 `ref=creation_tools` + `tool_id`。

**约束规则**

- 工具名称为必填字段，缺失时整卡隐藏（见 §6 字段级降级）。
- 工具描述缺失时信息区仅展示名称，不展示空行。
- 卡片不要求登录即可浏览和点击；若目标页需要登录，由目标页自行拦截。

**异常处理**


| 触发场景               | 形式   | 文案         | 操作  | 来源                                     |
| ------------------ | ---- | ---------- | --- | -------------------------------------- |
| 跳转目标页路由无效 / 目标页不存在 | 静默降级 | 卡片可见但点击无响应 | 无   | 本 PRD 新增 `creation_tools_link_invalid` |


**关联影响**

- 埋点 `工具卡片曝光` / `工具卡片点击`（§10）。

---

##### [三级] 封面媒体

封面图（`cover_image_url`）是稳定基底，所有卡片必填；视频（`cover_video_url`）是选填增强层，加载完成才上场。`cover_video_url` 是否为空直接决定卡片是否进入视频加载逻辑，无独立类型字段。

**图片基底**


| 触发条件         | 行为                                                         | 约束                                |
| ------------ | ---------------------------------------------------------- | --------------------------------- |
| 所有卡片初始渲染     | 加载 `cover_image_url` 展示静态封面，作为视频加载完成前/降级时的稳定显示             | 图片格式不限（JPG/PNG/WebP 均可）；封面图必填     |
| 图片加载失败       | 展示灰色占位图，不出文案（`_global-exception-conventions.md` §2.3｜v0.7） | 视频不再尝试加载；卡片其他功能（名称、描述、点击跳转）不受影响 |


**视频增强（`cover_video_url` 非空时）**

视频采用「图为基底 + 加载完成才切换」策略：首屏稳定显示封面图，视频在后台静默加载，触发 `canplaythrough` 后切换为视频循环静音播放。加载未完成期间不显示加载态、不闪烁、不抢首帧。

**行为逻辑**

- **初始态**：渲染 `cover_image_url`，视频不加载。
- **进入视口**（可见面积 ≥ 50%）：触发视频 `preload="auto"` 后台静默加载，封面图保持显示。
- **加载完成**（`canplaythrough` 事件触发）：从封面图平滑切换为视频，播放参数：静音 + 循环 + 内联播放（不弹出全屏）。
- **加载未完成**：持续显示封面图，不显示 spinner / 进度条 / 任何加载态。
- **离开视口**（可见面积 < 50%）：暂停视频并回退显示封面图。
- **再次进入视口**：若视频已加载则恢复播放，未加载则继续等待 `canplaythrough`。

**约束规则**

- 同屏最大视频并发播放数 ≤ 6（匹配一行卡片数量），超出的卡片保持封面图态，按视口可见度轮换播放权。
- 视频时长上限 15 秒——足以展示工具效果预览（如前后对比、动态效果），同时控制文件体积。
- 视频文件大小上限 5MB——确保 4G 网络下首屏体验。
- 视频格式：MP4 容器 + H.264 Baseline Profile——浏览器兼容性最大公约数（Chrome/Edge/Safari/Firefox 均原生支持）。
- `cover_image_url` 是必填基底，`cover_video_url` 是选填增强；后者为空 = 该卡片永远是静态图，不进入任何视频加载逻辑。

**降级规则**


| 触发场景                                        | 降级行为                          | 说明                                                 |
| ------------------------------------------- | ----------------------------- | -------------------------------------------------- |
| 视频加载失败                                      | 保持显示封面图                       | 不出 Toast / 不出文案；本次会话该卡片不再尝试视频                      |
| 弱网（`effectiveType` ∈ {`2g`,`slow-2g`} 或 `saveData=true`）| 不触发视频加载，保持显示封面图       | 节省带宽，符合用户网络偏好                                      |
| 视频加载超时（`canplaythrough` 未在 5 秒内触发）          | 取消本次加载，保持显示封面图；下次进入视口再试       | 不再抢首帧，可比纯播放策略放宽超时阈值                                |
| 用户系统偏好 `prefers-reduced-motion: reduce`     | 不加载视频，全程显示封面图                 | 无障碍合规                                              |
| 浏览器不支持视频内联播放                                | 不加载视频，保持显示封面图                 | 静默降级（`_global-exception-conventions.md` §2.9｜v0.7） |


---

### [一级] 骨架屏加载态

- **场景描述**：首屏云控数据未返回前，给用户确定的视觉反馈。
- **准入条件**：页面首次加载或整页刷新 + 云控接口未返回。

**行为逻辑**

- 顶部导航栏立即渲染（不入骨架）。
- Hero 区：标题 / 副标题使用本地缓存或硬编码默认值立即渲染。
- Tab 栏：使用本地缓存或硬编码默认分类立即渲染。
- 工具卡片区：展示与预期卡片数量一致的占位块。
- 云控数据到达后，各区块独立淡出骨架替换为真实内容。

**约束规则**

- 骨架期间卡片区域交互禁用（Tab 可用）。
- 骨架持续超过 5 秒仍未等到工具列表数据：降级到硬编码兜底数据直接渲染，不展示错误态。

**异常处理**


| 触发场景                 | 形式   | 文案          | 操作  | 来源                                         |
| -------------------- | ---- | ----------- | --- | ------------------------------------------ |
| 骨架超时（5s）且无缓存且硬编码兜底可用 | 静默降级 | 使用硬编码兜底数据渲染 | 无   | 本 PRD 特有 `creation_tools_skeleton_timeout` |


---

## 4. 业务规则库


| 编号  | 规则                  | 说明                                                   |
| --- | ------------------- | ---------------------------------------------------- |
| R1  | 工具展示数量无硬性上限         | 展示所有 `status=online` 的工具，不做分页                        |
| R2  | 筛选为纯前端操作            | 工具总量有限，一次全量拉取；Tab 切换不触发额外接口                          |
| R3  | 「全部」Tab 硬编码         | 不进入云控配置，始终存在且排第一                                     |
| R4  | 封面图必填，视频选填          | `cover_image_url` 是所有卡片的稳定基底；`cover_video_url` 是否为空决定该卡片是否启用视频增强 |
| R5  | 视频时长 ≤ 15s，文件 ≤ 5MB | 运营上传时由后台校验，前端不做二次校验                                  |
| R6  | 本页不拦截登录             | 所有内容无需登录即可浏览和点击；登录拦截由各工具详情页自行处理                      |
| R7  | 跳转携带来源参数            | 所有工具卡片跳转携带 `ref=creation_tools` + `tool_id`，供目标页归因分析 |


---

## 5. 全局通用逻辑（仅列偏差项）


| 通用逻辑                     | 本页偏差                                       |
| ------------------------ | ------------------------------------------ |
| 云控配置拉取失败时区块隐藏（§2.7｜v0.7） | 本页不隐藏——降级到硬编码兜底数据。原因：此页是顶导主入口，隐藏 = 用户点进空白页 |


其余通用逻辑（顶导行为、登录态差异、Toast 形式/时长等）均沿用全局规范，不复述。

---

## 6. 云控数据模型与降级策略

### 6.1 云控 key 与数据结构

**顶层云控 key**：`namivideo_creation_tools`

```json
{
  "hero": {
    "title": "出片这件事，不该这么难",
    "subtitle": "从生图、修片到出广告，每个难搞的步骤都有 AI 替你扛。传素材选场景，成品直出。",
    "illustration_url": "https://cdn.example.com/hero-illustration.png",
    "visible": true
  },
  "tabs": [
    {
      "tab_id": "shooting_video",
      "tab_name": "商拍视频",
      "tab_description": "从商品素材到可投放的视频广告",
      "sort_weight": 400,
      "status": "active"
    },
    {
      "tab_id": "product_image",
      "tab_name": "商品出图",
      "tab_description": "一张原图出多张高品质展示图",
      "sort_weight": 300,
      "status": "active"
    },
    {
      "tab_id": "retouching",
      "tab_name": "修图美化",
      "tab_description": "拍完不满意？光线、构图、皮肤一步修好",
      "sort_weight": 200,
      "status": "active"
    },
    {
      "tab_id": "creative_tools",
      "tab_name": "创意工具",
      "tab_description": "风格换新、出海多语言、批量出片流水线",
      "sort_weight": 100,
      "status": "active"
    }
  ],
  "tools": [
    {
      "tool_id": "product_one_click",
      "tool_name": "商品一键成片",
      "tool_description": "一张商品图出多版广告视频，可直接投放",
      "category_id": "shooting_video",
      "cover_image_url": "https://cdn.example.com/covers/product-one-click.jpg",
      "cover_video_url": "https://cdn.example.com/covers/product-one-click.mp4",
      "link_type": "internal",
      "link_target": "/tools/product-one-click",
      "sort_weight": 400,
      "status": "online"
    }
  ]
}
```

> 以上 `tools` 数组仅展示一条示例。完整种子数据包含 Figma 稿中的 14 个工具（见 §6.3 硬编码兜底清单）。

### 6.2 字段说明


| 字段                         | 类型      | 必填   | 说明                                     |
| -------------------------- | ------- | ---- | -------------------------------------- |
| `hero.title`               | string  | 是    | Hero 区主标题                              |
| `hero.subtitle`            | string  | 是    | Hero 区副标题                              |
| `hero.illustration_url`    | string  | 否    | 装饰插图 URL；缺失时不展示插图                      |
| `hero.visible`             | boolean | 是    | `false` 时整个 Hero 区隐藏                   |
| `tabs[].tab_id`            | string  | 是    | 分类唯一标识，英文 snake_case                   |
| `tabs[].tab_name`          | string  | 是    | 分类展示名                                  |
| `tabs[].tab_description`   | string  | 否    | 分类描述文案（展示在分类标题行右侧）                     |
| `tabs[].sort_weight`       | int     | 是    | Tab 排序权重，降序                            |
| `tabs[].status`            | enum    | 是    | `active` / `hidden`                    |
| `tools[].tool_id`          | string  | 是    | 工具唯一标识，英文 snake_case，稳定不变（用于埋点和跳转参数）   |
| `tools[].tool_name`        | string  | 是    | 工具展示名                                  |
| `tools[].tool_description` | string  | 否    | 工具描述，建议 ≤ 30 字                         |
| `tools[].category_id`      | string  | 是    | 所属分类，关联 `tabs[].tab_id`                |
| `tools[].cover_image_url`  | string  | 是    | 静态封面图 URL，所有卡片初始渲染基底；缺失即整卡隐藏           |
| `tools[].cover_video_url`  | string  | 否    | 视频封面 URL；非空 → 视口可见后加载、`canplaythrough` 后切换为循环静音视频；为空 → 永远静态图 |
| `tools[].link_type`        | enum    | 是    | `internal`（SPA 路由）/ `external`（新窗口外链）  |
| `tools[].link_target`      | string  | 是    | 跳转目标路径或 URL                            |
| `tools[].sort_weight`      | int     | 是    | 展示排序权重，降序                              |
| `tools[].status`           | enum    | 是    | `online` / `offline`；`offline` 不展示     |


### 6.3 三级降级策略


| 层级       | 条件             | 行为                    |
| -------- | -------------- | --------------------- |
| L1 云控成功  | 接口正常返回         | 渲染云控数据 + 写入本地缓存       |
| L2 缓存兜底  | 云控拉取失败 + 本地有缓存 | 渲染缓存数据，后台静默重试云控；用户无感知 |
| L3 硬编码兜底 | 云控拉取失败 + 无本地缓存 | 渲染硬编码种子数据             |


**硬编码兜底清单**（即 Figma 稿中的 14 个工具）：


| tool_id              | tool_name | category_id      |
| -------------------- | --------- | ---------------- |
| `product_one_click`  | 商品一键成片    | `shooting_video` |
| `product_replace`    | 商品替换      | `shooting_video` |
| `mannequin_replace`      | 模特替换      | `shooting_video` |
| `style_transfer`     | 风格迁移      | `shooting_video` |
| `product_retouch`    | 商品精修      | `product_image`  |
| `multi_angle_shoot`  | 多角度商拍     | `product_image`  |
| `clothing_tryon`     | 服装上身      | `product_image`  |
| `smart_lighting`     | 智能打光      | `retouching`     |
| `commercial_retouch` | 商业精修      | `retouching`     |
| `touch_edit`         | TouchEdit | `retouching`     |
| `composition_fix`    | 构图矫正      | `retouching`     |
| `style_mashup`       | 风格混搭      | `creative_tools` |
| `image_translate`    | 图片翻译      | `creative_tools` |
| `dynamic_canvas`     | 灵动画布      | `creative_tools` |


硬编码兜底模式下：Hero 使用默认文案，所有工具仅配 `cover_image_url` 静态封面（不带视频增强），`link_target` 使用预设内部路由。

### 6.4 字段级降级


| 缺失字段                                    | 降级行为                                                |
| --------------------------------------- | --------------------------------------------------- |
| `tool_name`                             | 整卡隐藏                                                |
| `tool_description`                      | 仅展示名称，描述区不渲染                                        |
| `cover_image_url`                       | 校验失败，整卡隐藏（封面图为必填基底，无图无法承载任何展示）                       |
| `cover_video_url`                       | 不视为异常，卡片为纯静态图模式                                     |
| `link_target` 为空或路由无效                   | 卡片可见但点击无响应                                          |
| `category_id` 未匹配到任何 `tab_id`           | 该工具仅在「全部」Tab 下展示，不归入任何分类组                           |
| `tabs[].tab_name` 缺失                    | 该 Tab 隐藏                                            |


---

## 7. 异常与边界 Checklist


| 类别   | 触发场景              | 形式                     | 文案                     | 操作  | 来源                                                               |
| ---- | ----------------- | ---------------------- | ---------------------- | --- | ---------------------------------------------------------------- |
| 网络   | 云控接口请求失败          | 静默降级                   | 使用本地缓存兜底；缓存为空时使用硬编码默认值 | 无   | `_global-exception-conventions.md` §2.7｜v0.7（本页偏差：不隐藏区块，降级到兜底数据） |
| 网络   | 弱网（>3s 未返回）       | Loading 态保持 + 局部 Toast | 网络较慢，请稍候               | 无   | `_global-exception-conventions.md` §2.1｜v0.7                     |
| 数据   | 某分类下无在线工具         | Inline 空态              | 暂无内容                   | 无   | `_global-exception-conventions.md` §2.3｜v0.7                     |
| 数据   | 图片封面加载失败          | 静默降级                   | 展示灰色占位图，不出文案           | 无   | `_global-exception-conventions.md` §2.3｜v0.7                     |
| 数据   | 视频封面加载失败          | 静默降级                   | 保持显示静态封面图              | 无   | 本 PRD 新增 `creation_tools_video_cover_failed`                     |
| 数据   | 视频加载超时（`canplaythrough` >5s） | 静默降级           | 取消本次加载，下次进入视口再试        | 无   | 本 PRD 新增 `creation_tools_video_load_timeout`                     |
| 数据   | 弱网（`effectiveType` 为 2g/slow-2g 或 `saveData=true`）| 静默降级 | 跳过视频加载，保持显示静态封面图 | 无   | 本 PRD 新增 `creation_tools_video_weak_network`                     |
| 数据   | 工具名称字段缺失          | 静默降级                   | 整卡隐藏                   | 无   | 本 PRD 新增 `creation_tools_card_missing_name`                      |
| 数据   | 文本/描述超长           | 静默截断                   | 末尾加省略号，无文案             | 无   | `_global-exception-conventions.md` §2.3｜v0.7                     |
| 权限   | 不涉及               | —                      | 本页无需登录                 | —   | —                                                                |
| 输入   | 不涉及               | —                      | 本页无用户输入                | —   | —                                                                |
| 并发   | Tab 快速连续切换        | 静默忽略                   | 300ms 防抖，仅执行最后一次       | 无   | `_global-exception-conventions.md` §2.5｜v0.7                     |
| 时序   | Tab 切换请求乱序        | 静默纠偏                   | 仅采信最后一次请求结果            | 无   | `_global-exception-conventions.md` §2.8｜v0.7                     |
| 第三方  | CDN 图片/视频资源不可用    | 静默降级                   | 图片：灰色占位图；视频：保持显示静态封面图  | 无   | `_global-exception-conventions.md` §2.3｜v0.7                     |
| 计费   | 不涉及               | —                      | 本页无计费场景                | —   | —                                                                |
| 兼容   | 浏览器不支持视频内联播放      | 静默降级                   | 跳过视频加载，保持显示静态封面图      | 无   | `_global-exception-conventions.md` §2.9｜v0.7                     |
| 状态持久 | 用户切回已加载页面         | 保持                     | Tab 选中态 + 滚动位置保留       | —   | —                                                                |


---

## 8. 验收标准

1. **云控渲染**：修改云控配置（新增/隐藏/排序调整工具），刷新页面后变更生效，前端无需发版。
2. **三级降级**：断开云控接口 → 页面展示缓存数据；清除缓存后断开接口 → 页面展示硬编码兜底数据；三种模式下页面功能完整。
3. **封面图基底**：所有卡片首屏先稳定渲染 `cover_image_url`；配了 `cover_video_url` 的卡片在视频 `canplaythrough` 触发前持续显示封面图，无加载态/闪烁/黑屏。
4. **视频增强播放**：配置了 `cover_video_url` 的卡片，视频加载完成后切换为循环静音播放；滚出视口暂停并回退显示封面图；同屏播放数 ≤ 6。
5. **视频降级**：模拟视频加载超时（`canplaythrough` >5s）→ 取消本次加载，保持显示封面图；设置 `effectiveType=2g` 或 `saveData=true` → 跳过视频加载；设置 `prefers-reduced-motion: reduce` → 全程显示封面图。
6. **Tab 筛选**：点击各分类 Tab 后仅展示对应分类工具；「全部」展示所有在线工具，按分类分组。
7. **字段降级**：`tool_name` 或 `cover_image_url` 缺失 → 整卡隐藏；`cover_video_url` 缺失 → 卡片正常显示静态封面，不视为异常；`link_target` 为空 → 点击无响应。
8. **埋点覆盖**：页面曝光、Tab 切换、工具卡片曝光、工具卡片点击 4 个事件均正常上报，字段值合规。

---

## 9. 冲突与待确认项


| 编号  | 事项                                                                                     | 状态  |
| --- | -------------------------------------------------------------------------------------- | --- |
| Q1  | 首页工具箱「查看更多」跳转目标确认为本页（对应 homepage-v2 §9 Q9）                                             | 待确认 |
| Q2  | 各工具详情页路由路径（`link_target` 具体取值）需与各工具 PRD 对齐                                             | 待对齐 |
| Q3  | 新增埋点 key `namivideo_creation_tools` 需写 ADR 后回流到 `_global-tracking-conventions.md` §3.1 | 待执行 |
| Q4  | 新增 ext 值（`tab_bar` / `tool_card`）需回流到 `_global-tracking-conventions.md` §3.3           | 待回流 |
| Q5  | 分类描述字段 `tab_description` 需在云控后台管理界面同步支持                                                | 待确认 |


---

## 10. 数据埋点

> 本章节字段含义、上报方式、去重/防抖规则按"内联摘取 + 来源锚点"方式呈现；规范本体见 `_global-tracking-conventions.md`（本次内联对齐 v1.0）。

### 10.0 本 PRD 内联的字段与规则

**1. 上报通道**（来源：`_global-tracking-conventions.md` §1｜v1.0）


| 上报方式            | 适用事件              |
| --------------- | ----------------- |
| `webqdas_c_htm` | 点击类（action=click） |
| `webqdas_p_htm` | 曝光类（action=show）  |


**2. 业务必填字段**（来源：`_global-tracking-conventions.md` §2.1｜v1.0）


| 字段       | 本 PRD 取值                   |
| -------- | -------------------------- |
| `key`    | `namivideo_creation_tools` |
| `action` | `show` / `click`           |
| `attr`   | `namivideo_creation_tools` |


**3. 尽力采集字段**（来源：`_global-tracking-conventions.md` §2.2｜v1.0）

`user_id` / `mid` / `m2`——取不到时传空字符串 `""`，不阻断上报。

**4. 本 PRD 使用到的扩展字段**（来源：`_global-tracking-conventions.md` §2.3｜v1.0）


| 字段         | 用途                               |
| ---------- | -------------------------------- |
| `ext`      | 三级区块标识：`tab_bar` / `tool_card`   |
| `type`     | 操作类型：`switch_tab` / `click_tool` |
| `tab_name` | 当前激活 Tab 标识（英文 key）              |
| `tool_id`  | 工具唯一标识                           |
| `position` | 工具卡片在当前视图中的位次，从 1 开始             |


**5. 去重与防抖规则**（来源：`_global-tracking-conventions.md` §6.1/§6.2｜v1.0）

- 曝光类（show）：同一元素同一会话仅上报一次。工具卡片曝光以 `tool_id` 为去重维度。
- 点击类（click）：每次点击均上报，不去重。
- Tab 切换防抖 300ms，仅上报最后一次切换结果。

**6. 异常上报策略**（来源：`_global-tracking-conventions.md` §6.3｜v1.0）

- 网络失败：埋点上报静默失败，不重试，不影响业务流程。
- 必填字段缺失：该条埋点不上报，开发环境输出 warning。
- 尽力采集字段缺失：传空字符串，照常上报。

### 10.1 埋点清单


| 埋点名称   | key                      | action | attr                     | ext       | type       | 触发时机         | 必填扩展字段                      | 备注              |
| ------ | ------------------------ | ------ | ------------------------ | --------- | ---------- | ------------ | --------------------------- | --------------- |
| 页面曝光   | namivideo_creation_tools | show   | namivideo_creation_tools | -         | -          | 首屏内容渲染可见     | -                           | 同会话去重           |
| Tab 切换 | namivideo_creation_tools | click  | namivideo_creation_tools | tab_bar   | switch_tab | 用户点击分类 Tab   | tab_name                    | 300ms 防抖，报最后一次  |
| 工具卡片曝光 | namivideo_creation_tools | show   | namivideo_creation_tools | tool_card | -          | 卡片可见面积 ≥ 50% | tool_id, position, tab_name | 同会话同 tool_id 去重 |
| 工具卡片点击 | namivideo_creation_tools | click  | namivideo_creation_tools | tool_card | click_tool | 用户点击工具卡片     | tool_id, position, tab_name | -               |


### 10.2 埋点详情

#### 页面曝光

**触发时机**：页面首屏内容渲染可见时上报。同一会话内仅上报一次。

**字段取值**：key=`namivideo_creation_tools`、action=`show`、attr=`namivideo_creation_tools`、user_id、mid、m2。

**特殊说明**：无。

#### Tab 切换

**触发时机**：用户点击分类 Tab 时上报。300ms 防抖，连续快速切换仅上报最后一次结果。

**字段取值**：key=`namivideo_creation_tools`、action=`click`、attr=`namivideo_creation_tools`、ext=`tab_bar`、type=`switch_tab`、tab_name=`{目标 Tab 的 tab_id}`、user_id、mid、m2。

**特殊说明**：点击当前已激活的 Tab 不上报（因为不触发切换行为）。

#### 工具卡片曝光

**触发时机**：工具卡片可见面积 ≥ 50% 时上报。同一会话内同一 `tool_id` 仅上报一次（跨 Tab 切换也不重复上报）。

**字段取值**：key=`namivideo_creation_tools`、action=`show`、attr=`namivideo_creation_tools`、ext=`tool_card`、tool_id=`{工具标识}`、position=`{卡片在当前视图中的位次，从 1 开始}`、tab_name=`{当前激活 Tab 的 tab_id}`、user_id、mid、m2。

**特殊说明**：`position` 反映 `sort_weight` 排序下的实际展示位次。

#### 工具卡片点击

**触发时机**：用户点击工具卡片时立即上报。

**字段取值**：key=`namivideo_creation_tools`、action=`click`、attr=`namivideo_creation_tools`、ext=`tool_card`、type=`click_tool`、tool_id=`{工具标识}`、position=`{卡片在当前视图中的位次，从 1 开始}`、tab_name=`{当前激活 Tab 的 tab_id}`、user_id、mid、m2。

**特殊说明**：`link_target` 为空导致点击无响应时不上报（因为用户无法感知到交互结果）。

### 10.3 本 PRD 新增枚举


| 字段         | 合规取值                                                                                                                                                                                                                                                                           | 违例取值                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- |
| `tab_name` | `all` / `shooting_video` / `product_image` / `retouching` / `creative_tools`                                                                                                                                                                                                   | `全部` / `商拍视频` / `商品出图` / `修图美化` / `创意工具` |
| `tool_id`  | `product_one_click` / `product_replace` / `mannequin_replace` / `style_transfer` / `product_retouch` / `multi_angle_shoot` / `clothing_tryon` / `smart_lighting` / `commercial_retouch` / `touch_edit` / `composition_fix` / `style_mashup` / `image_translate` / `dynamic_canvas` | `商品一键成片` / `商品替换` 等中文名                   |
| `ext`      | `tab_bar` / `tool_card`                                                                                                                                                                                                                                                        | `标签栏` 等中文                                |
| `type`     | `switch_tab` / `click_tool`                                                                                                                                                                                                                                                    | `切换Tab` / `点击工具`                         |


> 以上新增 ext / type 值待回流到 `_global-tracking-conventions.md` §3.3 / §3.4（见 §9 Q4）。

---

## 11. 自检清单


| 序号  | 检查项                                                    | 状态   |
| --- | ------------------------------------------------------ | ---- |
| 1   | 密度达标：每行承载判断/数据/约束/状态之一；20 行窗口内占位行 ≤ 1；无套话黑名单词          | PASS |
| 2   | 异常齐全：10 类异常交叉表每条 5 列完整（触发/形式/文案/操作/来源）                 | PASS |
| 3   | 状态闭环：Tab 切换、视频播放/暂停、骨架→真实内容均有明确退出路径                    | PASS |
| 4   | 术语统一：产品名统一使用「纳米P视频」；技术标识使用 `namivideo`                 | PASS |
| 5   | 边界穷尽：空数据、字段缺失、视频加载失败、弱网、无障碍均已覆盖                        | PASS |
| 6   | 埋点清单齐全：X.0（6 子段）/ X.1（9 列表）/ X.2（三段散文）/ X.3（新增枚举）四小节完整 | PASS |
| 7   | 去 UI 化：无字号、色值、间距、圆角等视觉实现细节                             | PASS |


---

## 12. 变更历史


| 日期         | 版本   | 变更内容                                    | 作者  |
| ---------- | ---- | --------------------------------------- | --- |
| 2026-05-31 | v0.1 | 初版：页面整体结构、云控数据模型、视频封面播放行为规格、三级降级策略、埋点清单 | 李默  |
| 2026-06-03 | v0.2 | 封面媒体规则调整：`cover_image_url` 强制必填（缺失整卡隐藏），`cover_video_url` 选填；删除 `cover_type` 枚举字段；视频改为「图基底 + 加载完成才上场」策略，`canplaythrough` 触发后切换为循环静音播放，加载未完成期间稳定显示封面图、不显示加载态；超时阈值由 3s（metadata）放宽至 5s（canplaythrough）；同步更新 §3 / §4 R4 / §6 / §7 / §8 | 李默  |
