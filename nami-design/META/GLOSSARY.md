# GLOSSARY · 术语字典

> **本文件职责**：纳米P 设计规范专名定义，避免歧义。AI 在执行前若对术语有疑问，应优先查阅本文件而非自行推断。
> **上游**：`../SKILL.md` → 三层路由「叠加层」

---

## 一、Token 三级（来源溯源）

`ASSETS/tokens.css` 中每个 token 在注释里标注 `primary` / `fallback` / `derived` 之一：

- **primary**（一级 · 真源）
  - 含义：直接来自 Figma 设计稿（File `PCs0RFvlOs2IgHJfitEpLf`）的 design token
  - 处理：**任何修改前必须先改 Figma**；改 token 真源 = 改设计源头
  - 示例：`--nami-brand-color: #63FF47;` `--nami-bg-page: #141414;`

- **fallback**（二级 · 兜底）
  - 含义：设计稿未明确给出，但产品落地需要的过渡值；通常借鉴 TDesign 默认或近似 token
  - 处理：注释里必须标注「来源：TDesign / 估算 / 视觉补齐」；将来设计稿补全后**升级为 primary**
  - 示例：`--nami-success: #15C39A; /* fallback: TDesign success */`

- **derived**（三级 · 推导）
  - 含义：由 primary 通过透明度/混合/缩放推导而来；可由公式还原
  - 处理：必须能从 primary 推导回去；primary 改了，derived 同步变化
  - 示例：`--nami-brand-color-light: rgba(100,255,72,0.10); /* derived from --nami-brand-color @ 10% */`

---

## 二、命名空间

### `--nami-*`
- **含义**：本 skill 唯一合法命名空间
- **作用域**：`:root` / `[data-theme="nami"]` / `.nami` 三个选择器
- **物理隔离原则**：与 TDesign 的 `--td-*` 不交叉，不在同一文件混用

### `--td-*`
- **含义**：TDesign 默认 token 命名空间
- **本 skill 处理**：**禁用** — 同时出现 `--nami-*` 与 `--td-*` 视作风格漂移，自检 N2 必 fail
- **例外**：仅在 `tdesign-mobile-ui` / `tdesign-web-ui` 这两个独立 skill 的项目中出现

---

## 三、规则 ABC 全名

### 规则 A · 渐变文字 active（Gradient Text Active）
- **触发场景**：顶部导航 / 页面级 tab 切换
- **active 形态**：品牌渐变文字（`bg-clip-text` + `color:transparent`）+ `font-weight:500`
- **禁止**：底部下划线横条 / 背景填充 / 圆角胶囊背景
- **完整实现**：见 `../REFERENCES/components.md#规则-a`

### 规则 B · 下划线 indicator（Underline Indicator）
- **触发场景**：左侧面板 / 子分组 / 子流程的 tab（如「全部 / 视频 / 图片」）
- **形态**：标签在上 + 122×2 indicator 在下，垂直 gap 13px
- **active**：indicator 渐变填充 + glow `0 0 10px rgba(100,255,72,0.4)` + 标签 Semibold + 100% 白
- **inactive**：indicator `rgba(255,255,255,0.15)` + 标签 Regular + 80% 白
- **禁止**：TDesign `.td-segment` pill 风格
- **完整实现**：见 `../REFERENCES/components.md#规则-b`

### 规则 C · Composer 一体化容器（Unified Composer）
- **触发场景**：prompt 文本 + 素材槽 + 生成/发送 三件套（视频生成、对话、图片创作）
- **形态**：单一圆角容器，r=24，bg=`rgba(0,0,0,0.35)`，`backdrop-filter: blur(32px)`，1px 10% 白边
- **聚焦态**：边框升级为 `rgba(200,252,57,0.45)`
- **禁止**：拆成独立 Card；加 `box-shadow`；中间画 `border-top` 分割
- **完整实现**：见 `../REFERENCES/components.md#规则-c`

---

## 四、Pattern 1-6 名词对照

| Pattern | 名称 | Figma Frame | 状态 |
|---|---|---|---|
| Pattern 1 | 视频生成结果页（"做同款"详情页） | `1896:16003` | ✅ 已实现 |
| Pattern 2 | 创作设定页 | `49:10198` | ⏳ 占位 |
| Pattern 3 | 视频脚本页 | `82:9591` | ⏳ 占位 |
| Pattern 4 | 资产库（Asset Library） | 设计稿待补 | ⏳ 占位 |
| Pattern 5 | 视频生成中（loading + 进度） | 待补 | ⏳ 占位 |
| Pattern 6 | 空状态 / 首次进入 | 待补 | ⏳ 占位 |

---

## 五、渐变品牌色

### 规范
- **CSS**：`linear-gradient(180deg, #64ff48 0%, #c8fc39 100%)`
- **Token**：`--nami-brand-gradient`
- **方向固定**：`180deg`（从上到下），**不允许** 90deg / 135deg / `to right`
- **起止色固定**：`#64ff48`（青绿，上）→ `#c8fc39`（黄绿，下），**顺序不可反**

### 使用场景
| 场景 | 形式 | Token |
|---|---|---|
| 主 CTA 按钮 | `background` 填充 + 1px 10% 描边 | `--nami-brand-gradient` |
| Logo / 渐变文字 | `bg-clip-text` + `-webkit-text-fill-color: transparent` | `--nami-brand-gradient` |
| 子 tab active indicator | `background` 填充 122×2 + glow | `--nami-brand-gradient` |
| hover ring / selected bg | 单色 | `--nami-brand-color` `#63FF47` |
| 半透明品牌底（chip / 提示）| 单色 10% | `--nami-brand-color-light` |
| 禁用态主 CTA | 单色 disabled | `--nami-brand-color-disabled` |

### 禁用场景
- ❌ 把单色 `#C8FF00` 当成品牌色填充（产品里**没有**这个色，是误读）
- ❌ 普通卡片 / 普通按钮使用渐变（只有"主"动作 / 强调态用渐变）
- ❌ 渐变之上加 `box-shadow`（设计稿没有阴影）

---

## 六、其他常见简称

- **CTA** = Call To Action，即主操作按钮（"做同款"、"生成"、"上传素材"）
- **Composer** = prompt 输入 + 素材上传 + 动作触发的复合输入区（见规则 C）
- **artboard** = Figma 中的设计稿画板，本产品基准是 1440 × 900 / 1440 × auto
- **fallback** = 见 §一 Token 三级
- **derived** = 见 §一 Token 三级
- **primary** = 见 §一 Token 三级
- **物理隔离** = 通过命名空间不交叉而非选择器优先级实现的隔离（见 §二）
