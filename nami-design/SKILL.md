---
name: nami-design
version: 2026.05.11
description: 「纳米P视频 / Nami.Ai / AIVibe」专属 UI 设计规范 skill（L3 完整态）。强制约束 React/Vue + Tailwind 或原生 HTML/CSS 的输出严格遵循产品自身规范，以 --nami-* 命名空间物理隔离 TDesign。触发词覆盖：纳米P、纳米视频、Nami.Ai、AIVibe、AI 视频、AI 图片、视频生成、视频脚本、视频结果页、视频资产库、图片生成、AI 创作、渐变品牌色、--nami-*、nami token、nami 设计规范、nami 组件、nami 深色模式、Composer 一体化、规则 ABC、Pattern 骨架、视频产品 UI。
---

# nami-design · 「纳米P视频」专属 UI 规范 · L3

> 本文件是**主路由**（≤ 150 行）。按场景跳转到具体子文件，不要一次性加载全部内容。
> Token 真源在 `ASSETS/tokens.css`；版本与升级记录见 `META/CHANGELOG.md`。

---

## 30 秒速决 · 我该读哪个文件？

| 用户意图 | 先读 | 再读 |
|---|---|---|
| 整页 · 视频生成结果页 | `ASSETS/page-shells/pattern-1-result.md` | `REFERENCES/pitfalls.md` 自检 |
| 整页 · 资产库 | `ASSETS/page-shells/pattern-4-library.md`（占位，需 Figma）| `REFERENCES/pitfalls.md` |
| 整页 · 其他 Pattern（2/3/5/6）| `REFERENCES/page-list.md` 占位段 | 需用户提供 Figma |
| 单组件（按钮/卡片/输入框/Tag）| `REFERENCES/components.md` | — |
| Composer / 子 tab / 渐变 active | `REFERENCES/components.md` §规则 ABC | — |
| Token 溯源 / 十三章来源映射 | `REFERENCES/design-spec.md` | — |
| 术语不清（primary/fallback/derived）| `META/GLOSSARY.md` | — |
| 与 TDesign 共存 / 加载顺序 | `META/INSTALL.md` | — |
| 产出代码后自检 | `ASSETS/checklist.md` 30 条 | — |

---

## 三层路由

- **骨架层**（整页生成）→ `ASSETS/page-shells/pattern-N-*.md`
  - 每个 Pattern 包含：Figma 来源 + ASCII 骨架 + 尺寸表 + 完整 HTML + 易错点指针
- **通用层**（组件 / token）→ `REFERENCES/components.md` + `ASSETS/tokens.css`
  - 30 项 token 速查、7 类高频组件、Tailwind 配置、规则 ABC 详细实现
- **叠加层**（按需加载）→ `REFERENCES/pitfalls.md` / `REFERENCES/design-spec.md` / `META/GLOSSARY.md`

---

## 硬规则 · NEVER / ALWAYS（每条可二元验证）

1. **ALWAYS** 所有颜色/圆角/间距/字号使用 `var(--nami-*)` token；**NEVER** 裸 hex 或裸 px
2. **ALWAYS** 品牌渐变使用 `linear-gradient(180deg, #64ff48 0%, #c8fc39 100%)`；**NEVER** 90deg / 135deg / `to right`
3. **ALWAYS** 所有变量在 `--nami-*` 命名空间；**NEVER** 出现 `--td-*`（同文件混用 = 必 fail）
4. **ALWAYS** 只生成深色模式；**NEVER** 出现 `theme-mode="light"` / `dark:` 前缀 / `prefers-color-scheme: light`
5. **ALWAYS** 按钮圆角 12、卡片圆角 8、胶囊 100、圆形 50%；**NEVER** 发明 16 / 20 / 24 圆角
6. **ALWAYS** 导航 active 用渐变文字（规则 A）；**NEVER** 在文字下加横条
7. **ALWAYS** 子 tab 用下划线 indicator（规则 B · 122×2 + 13 gap）；**NEVER** 用 `.td-segment` pill
8. **ALWAYS** Prompt + 素材 + 动作放同一圆角容器（规则 C）；**NEVER** 拆成独立 Card
9. **ALWAYS** 主 CTA 使用渐变 + `1px solid rgba(255,255,255,0.10)` 描边；**NEVER** 给 CTA 加 `box-shadow`
10. **ALWAYS** 生成完整页面前必先查 `ASSETS/page-shells/`；**NEVER** 凭直觉直接写整页

---

## Token 速查 · 高频 10 行（完整见 `REFERENCES/components.md`）

```css
/* 品牌 */
--nami-brand-gradient: linear-gradient(180deg, #64ff48 0%, #c8fc39 100%);  /* ⭐ 主 CTA / Logo */
--nami-brand-color:    #63FF47;  /* 单色：hover ring / selected */

/* 背景（3 级 elevation）*/
--nami-bg-page:      #141414;  /* 页面大底 */
--nami-bg-container: #1c1e20;  /* 卡片 */
--nami-bg-elevated:  #27292b;  /* dropdown / 浮起按钮 */

/* 文字 */
--nami-text-primary:   rgba(255,255,255,0.90);  /* 标题、正文 */
--nami-text-secondary: rgba(255,255,255,0.50);  /* 二级 */

/* 控件 */
--nami-radius-button: 12px;    /* ⭐ 主 CTA / 默认按钮 */
--nami-radius-card:   8px;     /* 卡片 / 缩略图 */
--nami-comp-xxl:      48px;    /* 主 CTA 高度 */
```

---

## 规则 ABC · 一句话版（详细见 `REFERENCES/components.md`）

- **规则 A · 渐变文字 active**：导航/顶部 tab 的 active 态 = `bg-clip-text` 渐变文字 + `font-weight:500`；**禁止**下划线横条
- **规则 B · 下划线 indicator**：子 tab 的 active 态 = 122×2 渐变 indicator + `0 0 10px rgba(100,255,72,0.4)` glow，label↔indicator 垂直 gap 13
- **规则 C · Composer 一体化**：prompt + 素材槽 + 动作 = 单一 r=24 容器（bg `rgba(0,0,0,0.35)` + blur 32 + 1px 10% 边）；聚焦边框升级为 `rgba(200,252,57,0.45)`

---

## 使用流程（3 步）

1. **判断类型**（整页 / 组件 / 概念）→ 按上面「30 秒速决」表跳转
2. **注入 Token**：把 `ASSETS/tokens.css` 引入目标项目全局样式
3. **产出 → 自检**：代码完成后对照 `ASSETS/checklist.md` 30 条，通过率 ≥ 28/30 才交付

---

## 与其他 skill 的关系（详见 `META/INSTALL.md`）

- 与 `tdesign-web-ui`：**互斥**。本项目不用 TDesign 默认风格；同时命中时 nami 覆盖 tdesign
- 与 `tdesign-mobile-ui`：通过 `--nami-*` / `--td-*` 命名空间**物理隔离**
- 用户在本项目里说「用 TDesign 风格」时，**先确认意图**再操作

---

## 来源参考

- 主设计稿：Figma `PCs0RFvlOs2IgHJfitEpLf`
- 兜底组件库：Figma `YewvG9JcUwveRNfEoGwdr6`（仅补全设计稿未覆盖部分）
- 详细 token 来源映射：`REFERENCES/design-spec.md`
- 版本日志：`META/CHANGELOG.md`
- 备份（L2.5 基线）：`../nami-design.l2.5.bak/`
