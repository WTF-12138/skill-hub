# 自检清单 · 30 条

> **本文件职责**：每次产出代码后，逐条对照本清单做二元判定（✅/❌）。通过率 ≥ 28/30 视为合格，< 28 必须回修。
> **上游**：`../SKILL.md` → 三层路由「通用层」
> **使用时机**：生成完整页面 / 组件后，交付前自检；或人工 code review 时作为核查表。

---

## 一、Token 来源（6 条）

- [ ] **T1** · 所有颜色都来自 `var(--nami-*)`，无裸 hex（`#xxxxxx`）或裸 `rgba()`，除非它本身就是 token 真源值
- [ ] **T2** · 所有圆角都来自 `var(--nami-radius-*)` 或 Tailwind `rounded-nami-*`，无裸 `border-radius: Npx`
- [ ] **T3** · 所有字号/行高都来自 `var(--nami-font-*)` 复合变量，无裸 `font-size: Npx`
- [ ] **T4** · 所有间距都来自 `var(--nami-space-*)` 或 Tailwind `p-nami-*` / `gap-nami-*`，无裸 `padding: Npx`
- [ ] **T5** · 所有控件高度都来自 `var(--nami-comp-*)`，无裸 `height: Npx`（除 Pattern 尺寸表标注的特殊值）
- [ ] **T6** · `tokens.css` 已注入项目全局样式（`:root` 或 `[data-theme="nami"]`），`grep --nami-brand-gradient` 有匹配

## 二、命名空间（4 条）

- [ ] **N1** · 所有自定义变量以 `--nami-` 前缀开头
- [ ] **N2** · 代码里 **无** `--td-*` 变量（TDesign 命名空间泄漏 = 必 fail）
- [ ] **N3** · Tailwind 用的是 `nami-` 前缀（`bg-nami-brand` / `rounded-nami-12`），不是 TDesign 的 `--td-*`
- [ ] **N4** · CSS 作用域正确：`:root`/`html`/`body` 级别变量不污染三方组件

## 三、规则 ABC（6 条）

- [ ] **A1** · **规则 A** · 导航 active 态使用 `bg-clip-text` + `color:transparent` 渐变文字，**未**使用下划线/底部横条
- [ ] **A2** · 规则 A 的 inactive 态：`--nami-text-secondary` + `font-weight:400`，hover → `--nami-text-primary`
- [ ] **B1** · **规则 B** · 子区域 tab 使用 122×2 下划线 indicator + 13px 垂直 gap，**未**使用 TDesign pill-segment
- [ ] **B2** · 规则 B 的 active indicator：渐变填充 + `box-shadow: 0 0 10px rgba(100,255,72,0.4)` glow；inactive：`rgba(255,255,255,0.15)`
- [ ] **C1** · **规则 C** · Composer（prompt + 素材 + 动作）使用**单一**圆角容器（r=24、bg=`rgba(0,0,0,0.35)`、blur 32、border 10%），未被拆成独立 Card
- [ ] **C2** · 规则 C 的过渡态：默认 border 10% 白，聚焦升级为 `rgba(200,252,57,0.45)`；**未**加 `box-shadow`

## 四、深色模式（4 条）

- [ ] **D1** · 代码里 **无** `theme-mode="light"` / `dark:` / `prefers-color-scheme: light` 分支
- [ ] **D2** · 页面底色使用 `--nami-bg-page` = `#141414`（不是纯黑 `#000` 也不是灰 `#1c1e20`）
- [ ] **D3** · 正文文字与背景对比度 ≥ 4.5:1（主文字 `rgba(255,255,255,0.90)` on `#141414` ≈ 11:1 ✅）
- [ ] **D4** · 图标/svg `stroke` 使用 `currentColor`，继承父级文字色（而非硬编码白色），方便二级灰度

## 五、渐变（5 条）

- [ ] **G1** · 品牌渐变方向固定 **180deg**（从上到下），**未**出现 `90deg` / `135deg` / `to right`
- [ ] **G2** · 品牌渐变起止色固定 `#64ff48 0% → #c8fc39 100%`，顺序不可反
- [ ] **G3** · 文字渐变（Logo / active tab 文字）使用 `bg-clip-text` + `-webkit-text-fill-color: transparent`
- [ ] **G4** · 按钮渐变（主 CTA）使用 `background` 填充 + `1px solid rgba(255,255,255,0.10)` 描边
- [ ] **G5** · 禁用态主 CTA 使用 `--nami-brand-color-disabled`，而非保留渐变并降透明度

## 六、其他（5 条）

- [ ] **O1** · 所有间距落在 4px 栅格（4/8/12/16/24/32…）或明确半步（6/10）；**无** 5/7/15 等非栅格值
- [ ] **O2** · 圆角遵循口诀：**按钮 12、卡片 8、胶囊 100、圆形 50%**；网格卡 meta padding = 12 而非 24
- [ ] **O3** · 字号只用 4 档：12 / 14 / 16 / 18；**未**出现 20 / 24 / 32
- [ ] **O4** · 可交互控件（button/input）具备 hover + active + disabled 三态；focus 态仅 input 保留
- [ ] **O5** · 过渡时长使用 `--nami-anim-duration-base`（≈ 200ms）；**未**出现 0.5s / 1s 长动画

---

## 自检输出格式建议

对照完一遍后，输出简报：

```
✅ 通过 29/30
❌ 未通过：
  - T2 · 圆角：Composer 用了 `border-radius: 20px` 裸值，应改为 `var(--nami-radius-*)`（若无对应 token，先补到 tokens.css）
```
