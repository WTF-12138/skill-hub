# nami-design 规范文档

> 本文档是 token 的**人类可读版**，按"类别 → token → 来源"3 列对照。`tokens.css` 是 CSS 实现，`SKILL.md` 是 Claude 使用规则，本文档是供人查证的"说明书"。

---

## 目录

1. [来源声明](#来源声明)
2. [品牌色](#1-品牌色-brand)
3. [文字色](#2-文字色-text)
4. [背景色](#3-背景色-background)
5. [填充色](#4-填充色-fill)
6. [边框色](#5-边框色-border)
7. [语意色](#6-语意色-semantic)
8. [字体](#7-字体-typography)
9. [间距](#8-间距-spacing)
10. [圆角](#9-圆角-radius)
11. [控件高度](#10-控件高度-comp-size)
12. [阴影](#11-阴影-shadow)
13. [动效](#12-动效-motion)
14. [组件级 token](#13-组件级-token)
15. [审计与缺口](#审计与缺口)

---

## 来源声明

每条 token 末尾用三种来源标签：

| 标签 | 含义 |
|---|---|
| **primary** | 来自项目主设计稿 Figma `PCs0RFvlOs2IgHJfitEpLf`（纳米P视频-Web）|
| **fallback** | 设计稿未覆盖，来自组件库 `YewvG9JcUwveRNfEoGwdr6` 或 TDesign 默认 |
| **derived** | HSL 推导或基于已有 primary 数学计算所得 |

---

## 1. 品牌色 BRAND

### 1.1 渐变（一等公民）

| Token | 值 | 来源 |
|---|---|---|
| `--nami-brand-gradient` | `linear-gradient(180deg, #64ff48 0%, #c8fc39 100%)` | **primary** node `1896:16077` (做同款 CTA) |
| `--nami-brand-gradient-from` | `#64ff48` | primary |
| `--nami-brand-gradient-to` | `#c8fc39` | primary |

> ⚠️ 真相确认：项目品牌主色不是单一霓虹绿 `#C8FF00`，而是**双色渐变**。CTA、Logo、Hero 强调态都使用渐变。

### 1.2 单色 10 阶（用于 hover/focus/disabled/selected）

基础 HSL：`h=111° s=100% l=64%`，锚点 step 5 = `#63FF47`。

| Step | Token | 值 | 用途 | 来源 |
|---|---|---|---|---|
| 1 | `--nami-brand-1` | `#EEF7ED` | 浅色 bg（深色模式不直接用）| derived |
| 2 | `--nami-brand-2` | `#DAF4D6` | selected light bg | derived |
| 3 | `--nami-brand-3` | `#AFF4A3` | focus ring | derived |
| 4 | `--nami-brand-4` | `#80FB69` | hover | derived |
| 5 | `--nami-brand-5` ⭐ | `#63FF47` | **normal 单色品牌主色** | derived |
| 6 | `--nami-brand-6` | `#3CFF19` | click / active | derived |
| 7 | `--nami-brand-7` | `#23E500` | deep | derived |
| 8 | `--nami-brand-8` | `#1B9F04` | disabled-on-dark | derived |
| 9 | `--nami-brand-9` | `#176708` | extra deep | derived |
| 10 | `--nami-brand-10` | `#0E3507` | darkest | derived |

### 1.3 语义别名

| Token | 引用 | 用途 |
|---|---|---|
| `--nami-brand-color` | `--nami-brand-5` | 默认单色品牌 |
| `--nami-brand-color-hover` | `--nami-brand-4` | hover |
| `--nami-brand-color-focus` | `--nami-brand-3` | focus 环 |
| `--nami-brand-color-active` | `--nami-brand-6` | 点击 |
| `--nami-brand-color-disabled` | `--nami-brand-8` | 禁用 |
| `--nami-brand-color-light` | `rgba(100,255,72,0.10)` | 半透明品牌底（标签/提示）|
| `--nami-brand-color-light-hover` | `rgba(100,255,72,0.16)` | 半透明品牌底 hover |

---

## 2. 文字色 TEXT

| Token | 值 | 用途 | 来源 |
|---|---|---|---|
| `--nami-text-primary` | `rgba(255,255,255,0.90)` | 一级文字（标题、正文）| **primary** `文字&图标/一级` |
| `--nami-text-secondary` | `rgba(255,255,255,0.50)` | 二级（说明、未选中导航）| primary `文字/二级` |
| `--nami-text-tertiary` | `rgba(255,255,255,0.50)` | 三级（同二级，区别在用法）| primary `文字色/三级文字-50%` |
| `--nami-text-disabled` | `rgba(255,255,255,0.20)` | 禁用 | primary `文字&图标/禁用` |
| `--nami-text-anti` | `#000000` | 反色（深色 CTA 上的字）| primary `文字/反色` |
| `--nami-text-anti-90` | `rgba(0,0,0,0.90)` | CTA 文字（更柔和的黑）| primary `文字&图标/反色` |
| `--nami-text-link` | `var(--nami-brand-5)` | 链接 | derived |
| `--nami-text-brand` | `var(--nami-brand-5)` | 品牌色文字 | derived |

---

## 3. 背景色 BACKGROUND（3 级 elevation）

| Token | 值 | 用途 | 来源 |
|---|---|---|---|
| `--nami-bg-page` | `#141414` | 页面大背景 | **primary** `背景/大背景` |
| `--nami-bg-container` | `#1c1e20` | 卡片/弹窗外层 | primary `背景/白色`（暗色被反向命名）|
| `--nami-bg-elevated` | `#27292b` | dropdown/tooltip/浮起 | primary `背景/层级03` |

视频脚本页观察到的另一组深色（参考保留）：

| Token | 值 | 来源 |
|---|---|---|
| `--nami-bg-alt-1` | `#0f1113` | primary node `82:9591` |
| `--nami-bg-alt-2` | `#131517` | primary node `82:9591` |
| `--nami-bg-alt-3` | `#151515` | primary node `82:9591` |

---

## 4. 填充色 FILL

| Token | 值 | 用途 | 来源 |
|---|---|---|---|
| `--nami-fill-1` | `rgba(255,255,255,0.04)` | 极浅占位（缩略图/分隔条）| **primary** `填充/中性色-4%` |
| `--nami-fill-2` | `rgba(255,255,255,0.06)` | 顶栏按钮底色 | primary `填充/中性色-6%` |
| `--nami-fill-3` | `rgba(255,255,255,0.08)` | 中等填充 | primary `填充/白-8%` |
| `--nami-fill-hover` | `rgba(255,255,255,0.10)` | hover 态 | derived |
| `--nami-fill-active` | `rgba(255,255,255,0.16)` | active 态 | derived |

---

## 5. 边框色 BORDER

| Token | 值 | 用途 | 来源 |
|---|---|---|---|
| `--nami-border-1` | `rgba(255,255,255,0.80)` | 一级边框（高对比强调）| **primary** `描边/一级` |
| `--nami-border-2` | `rgba(255,255,255,0.20)` | 二级边框 | derived |
| `--nami-border-3` | `rgba(255,255,255,0.10)` | **三级边框（默认）** | primary `描边/三级` / `描边/分割线 10%` |
| `--nami-divider` | `rgba(255,255,255,0.06)` | 分割线（更细）| primary `描边/分割线 6%` |
| `--nami-divider-strong` | `rgba(255,255,255,0.10)` | 强分割（= border-3）| derived |

---

## 6. 语意色 SEMANTIC

设计稿主流场景未广泛使用，从组件库兜底（值同 TDesign 风格）：

| 类别 | normal | line | bg | 来源 |
|---|---|---|---|---|
| Success | `#52B818` | `#75C936` | `rgba(82,184,24,0.12)` | **fallback** 组件库 |
| Warning | `#FEA119` | `#FFB409` | `rgba(254,161,25,0.12)` | fallback 组件库 |
| Danger | `#F84E44` | `#FE5A52` | `rgba(248,78,68,0.12)` | fallback 组件库 |
| Info | `#3873fa` | — | `rgba(56,115,250,0.12)` | primary `品牌色/默认` (设计稿 13:1398) |

> 注：`#3873fa` 出现在设计稿首页 `13:1398` 中作为提示信息色，不是品牌主色。

---

## 7. 字体 TYPOGRAPHY

### 字体族
| Token | 值 |
|---|---|
| `--nami-font-family` | `"PingFang SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif` |
| `--nami-font-family-medium` | 同上（PingFang SC 内含 Medium 字重）|

### 字号 + 行高（设计稿只用 4 档）

| 字号 | 行高 | font-token | size-token | 来源 |
|---|---|---|---|---|
| 12 | 18 | `--nami-font-12` (Regular) / `--nami-font-12-medium` | `--nami-font-size-12` | **primary** `常规/12px` `加粗/12px` |
| **14** | **22** | `--nami-font-14` ⭐ / `--nami-font-14-medium` | `--nami-font-size-14` | primary `常规/14px` `加粗/14px` |
| 16 | 26 | `--nami-font-16-medium` | `--nami-font-size-16` | primary `加粗/16px` |
| 18 | 24 | `--nami-font-18-medium` | `--nami-font-size-18` | primary `18px-加粗` |
| 20 | 28 | — | `--nami-font-size-20` | fallback TDesign |
| 24 | 32 | — | `--nami-font-size-24` | fallback TDesign |

### 字重
| Token | 值 |
|---|---|
| `--nami-font-weight-regular` | `400` |
| `--nami-font-weight-medium` | `500` |

> ⚠️ 设计稿**没有使用** 600 (Semibold) / 700 (Bold) 字重。

---

## 8. 间距 SPACING（4pt 网格 + 半步）

| Token | 值 | 典型用途 | 来源 |
|---|---|---|---|
| `--nami-space-1` | 4 | 极小间隔（icon 与文字）| **primary** `数值/间距/spacing-1` `item spacing/xxs` |
| `--nami-space-2` | 8 | 紧凑（chip 内/卡片字段间）| primary `数值/间距/spacing-2` |
| `--nami-space-3` | 12 | 默认 padding 高频 | primary 实际 padding 统计 |
| `--nami-space-4` | 16 | section gap | primary `gap-[16px]` 高频 |
| `--nami-space-5` | 24 | 卡片内边距 | primary `padding-[24px]` |
| `--nami-space-6` | 32 | 大区块间距 | fallback TDesign |
| `--nami-space-7` | 48 | logo↔nav 间距 | primary `gap-[48px]` |
| `--nami-space-8` | 56 | 大区块 | fallback |
| `--nami-space-9` | 36 | 顶栏 nav 项间距 | primary `gap-[36px]` |

### 半步（设计稿出现的非 4 整除值）

| Token | 值 | 用途 | 来源 |
|---|---|---|---|
| `--nami-space-half-2` | 2 | icon 极紧凑 | primary `gap-[2px]` |
| `--nami-space-half-3` | 6 | py-6 / chip gap | primary `gap-[6px]` `py-[6px]` |
| `--nami-space-half-5` | 10 | gap-10 / py-10 | primary `gap-[10px]` `py-[10px]` |

---

## 9. 圆角 RADIUS

| Token | 值 | 用途 | 来源 |
|---|---|---|---|
| `--nami-radius-2` | 2px | chip 分隔条 | **primary** `rounded-[2px]` |
| `--nami-radius-4` | 4px | 输入框、小按钮 | primary `rounded-[4px]` |
| `--nami-radius-6` | 6px | 关闭按钮 | primary `rounded-[6px]` |
| `--nami-radius-8` ⭐ | 8px | 默认卡片、缩略图 | primary `数值/圆角/l` `rounded-[8px]` |
| `--nami-radius-10` | 10px | — | primary `rounded-[10px]` |
| `--nami-radius-12` | 12px | **顶栏按钮、主 CTA** | primary `rounded-[12px]` |
| `--nami-radius-pill` | 100px | 胶囊（标签）| primary `rounded-[100px]` |
| `--nami-radius-circle` | 50% | 圆形按钮（左右箭头）| primary `rounded-[296px]` (size-36) |

### 语义别名
| Token | 引用 | 用途 |
|---|---|---|
| `--nami-radius-default` | `--nami-radius-4` | 默认基础控件 |
| `--nami-radius-card` | `--nami-radius-8` | 卡片 |
| `--nami-radius-button` | `--nami-radius-12` | **按钮** |
| `--nami-radius-modal` | `--nami-radius-8` | 弹窗（**fallback** 组件库） |

> 🎯 **重要差异**：本产品按钮默认圆角 12px（圆润），TDesign 默认 3px（硬朗）。

---

## 10. 控件高度 COMP-SIZE

| Token | 值 | 用途 | 来源 |
|---|---|---|---|
| `--nami-comp-xs` | 24px | 极小（fallback）| fallback TDesign small |
| `--nami-comp-s` | 28px | 小按钮 / tag | **primary** `h-[28px]` |
| `--nami-comp-m` | 32px | 中等（fallback）| fallback TDesign medium |
| `--nami-comp-l` ⭐ | 40px | **顶栏按钮、默认控件** | primary `h-[40px]` |
| `--nami-comp-xl` | 42px | — | primary `h-[42px]` |
| `--nami-comp-xxl` ⭐ | 48px | **主 CTA 按钮** | primary `h-[48px]` |
| `--nami-comp-xxxl` | 56px | 大按钮 | primary `h-[56px]` |
| `--nami-comp-nav` | 68px | **顶栏总高** | primary `h-[68px]` |

---

## 11. 阴影 SHADOW

设计稿暗色模式阴影信号弱（深色背景上阴影几乎看不见），从组件库兜底：

| Token | 值 | 用途 | 来源 |
|---|---|---|---|
| `--nami-shadow-1` | `0 1px 3px rgba(0,0,0,0.30)` | 卡片磁贴 | **fallback** 组件库 一级 |
| `--nami-shadow-2` | `0 4px 7px ..., 0 0 12px ...` | 浮起 | fallback 二级 |
| `--nami-shadow-3` | `0 7px 11px ..., 0 0 25px ...` | 下拉/气泡 | fallback 三级 |
| `--nami-shadow-4` | `0 10px 15px ..., 0 0 45px ...` | 弹窗/通知 | fallback 四级 |

> 实际产品里阴影使用稀疏。卡片优先用 `border + bg-elevated` 表达层级。

---

## 12. 动效 MOTION

设计稿无动效定义，沿用 TDesign：

| Token | 值 | 来源 |
|---|---|---|
| `--nami-anim-duration-fast` | `0.16s` | fallback |
| `--nami-anim-duration-base` | `0.20s` | fallback |
| `--nami-anim-duration-moderate` | `0.24s` | fallback |
| `--nami-anim-duration-slow` | `0.28s` | fallback |
| `--nami-anim-easing` | `cubic-bezier(0.38, 0, 0.24, 1)` | fallback |

---

## 13. 组件级 token

### Button
| Token | 值 |
|---|---|
| `--nami-btn-primary-bg` | `var(--nami-brand-gradient)` ⭐ 主 CTA = 渐变 |
| `--nami-btn-primary-h` | 48 |
| `--nami-btn-primary-radius` | 12 |
| `--nami-btn-default-bg` | `var(--nami-fill-2)` (6% 白) |
| `--nami-btn-default-h` | 40 |
| `--nami-btn-default-radius` | 12 |

### Input
| Token | 值 |
|---|---|
| `--nami-input-bg` | 4% 白 |
| `--nami-input-radius` | 8 |
| `--nami-input-h` | 40 |
| `--nami-input-border-focus` | 品牌单色 |

### Card
| Token | 值 |
|---|---|
| `--nami-card-bg` | container |
| `--nami-card-radius` | 8 |
| `--nami-card-padding` | 24 |

### Modal
| Token | 值 |
|---|---|
| `--nami-modal-radius` | 8 |
| `--nami-modal-shadow` | shadow-4 |

### Tag/Chip
| Token | 值 |
|---|---|
| `--nami-tag-radius` | 100（胶囊）|
| `--nami-tag-h` | 28 |

### Top Nav
| Token | 值 |
|---|---|
| `--nami-nav-h` | 68 |
| `--nami-nav-blur` | `blur(12px)` |
| `--nami-nav-item-gap` | 36 |
| `--nami-nav-section-gap` | 48 |

---

## 审计与缺口

### ✅ Primary 完全覆盖
- 文字色 / 背景色 / 填充 / 描边
- 字号字重（4 档）
- 间距 / 圆角
- 控件高度
- 顶栏 / 按钮 / 卡片 / Tag / 圆形按钮 等高频组件

### 🔧 Fallback 已补
- 阴影 elevation（设计稿暗色模式信号弱）
- 语意色 success/warning/danger（设计稿主流场景未广泛使用）
- Modal 圆角（设计稿没明确弹窗组件，从组件库取 8px）
- 动效曲线 / 时长

### ⏳ 已知未覆盖（后续按需补全）
- Tooltip 形态规范（设计稿暂无）
- Toast / Notification 规范
- Skeleton 骨架屏样式
- Empty State 空态插画规范
- 表格（Table）规范 — 当前 nami-video-td.html 没用到

### 🚦 与代码现状的偏差
- 之前 `nami-video-td.html` 用单色 `#C8FF00` 作为品牌色，**与设计稿真相（双色渐变）不一致**
- 重构验证页时需要把 CTA 从单色改成渐变，logo 文字也改成渐变填充

---

## 验证方法

1. **Token → Figma 对照**：找一个设计稿 frame（如 `1896:16003`），用 `mcp__figma-remote-mcp__get_variable_defs` 抽出 variables，逐项核对本文档表格数值
2. **生成新页面验证**：在新对话用一句"用 nami-design 生成登录页"，观察 Claude 是否正确加载 skill 并使用 `--nami-*` token
3. **重构 nami-video-td.html**：把所有 `--td-*` 替换为 `--nami-*`，与设计稿同框对比

## 维护

- 设计稿有更新时，重新跑阶段 1 抽取流程，diff 出新增/变更的 variables，增量更新 `tokens.css` 与本文档
- 每条新加 token 都要标 `primary` / `fallback` / `derived` 之一
- 不允许出现"无来源标注"的数值
