# Pattern 1 · 视频生成结果页（"做同款"详情页）

> **本文件职责**：纳米P 视频生成结果页的完整骨架库。
> **上游**：`../../SKILL.md` → 三层路由「骨架层」
> **易错点**：见 `../../REFERENCES/pitfalls.md#pattern-1-视频生成结果页10-条`（10 条）

---

## 1. Figma 来源

- **File**：`PCs0RFvlOs2IgHJfitEpLf`
- **Frame**：`1896:16003` "有提示词（API 生图生视频）"
- **关键子节点**：
  - `1896:16004` 顶栏（高 68，复用首页 title 实例）
  - `1896:16005` 预览区域（1440 × 832，顶栏下方）
  - `1896:16006` 左侧主区（1040 × 832，预览视频 + 翻页）
  - `1896:16012` 右侧信息区（400 × 832，参考素材 + 提示词 + CTA）
  - `1896:16077` 主 CTA "做同款"（352 × 48 渐变按钮）

---

## 2. 页面骨架（ASCII）

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Top Nav (h=68, 复用首页)  ⚠️ 整体弹窗/页面不做毛玻璃效果                    │
├──────────────────────────────────────────────────────┬───×─────────────────┤
│                                              关闭按钮→│   ← 关闭 36×36 圆  │
│                                              (左区右上)│   (属左侧主区但位  │
│   ←        ┌──────────────────────────────────┐    → │    于右上角)       │
│  (36)      │                                  │   (36)│                    │
│            │      预览视频/图片                │       │  ⚠️ 右侧信息区     │
│            │      888 × 493                   │       │  仅左侧 1px 描边   │
│            │      圆角 8                      │       │  #ffffff @ 8%      │
│            └──────────────────────────────────┘       │ ─────────────── │
│                                                          │  H1 标题 18M    │
│                                                          │  divider 4%     │
│                                                          │ ─────────────── │
│                                                          │  参考素材       │
│                                                          │  ┌──┬──┬──┬──┐ │
│                                                          │  │85│85│85│85│ │
│                                                          │  └──┴──┴──┴──┘ │
│                                                          │  bb 4%          │
│                                                          │ ─────────────── │
│                                                          │  视频提示词     │
│                                                          │  ┌────────────┐│
│                                                          │  │ 长文 14R   ││
│                                                          │  │ 行高 22    ││
│                                                          │  └────────────┘│
│                                                          │  Seedance|16:9 │
│                                                          │  |2K (元信息)  │
│                                                          ├─────────────────┤
│  左主区 1040                                              │  ┌───────────┐ │
│                                                          │  │ 做同款 48 │ │
│                                                          │  │ 渐变 r=12 │ │
│                                                          │  └───────────┘ │
│                                                          │  右栏 400      │
└──────────────────────────────────────────────────────────┴─────────────────┘
                                总尺寸 1440 × 900
```

---

## 3. 关键尺寸表（必须精确遵守 · ⚠️ = 历史翻车字段）

| 区域 | 尺寸 | Token | 备注 |
|---|---|---|---|
| 总尺寸 | 1440 × 900 | — | 设计稿 artboard |
| 顶栏 | 1440 × 68 | `--nami-comp-nav` | 复用首页 nav |
| 预览区域容器 | 1440 × 832 | — | = 总高 - 顶栏 |
| **左主区** | **1040 × 832** | — | ⚠️ 不是 50/50，左占 72% |
| **右信息区** | **400 × 832** | — | ⚠️ 固定 400，不要用百分比 |
| 左主区水平 padding | 16px | — | 翻页箭头距边 16 |
| 左主区主轴 gap | 24px | `--nami-space-5` | 箭头↔预览↔箭头 |
| 预览容器 | 888 × 493 | — | 16:9 略偏宽 |
| **预览圆角** | **8px** | `--nami-radius-card` | ⚠️ 不是 12！按钮才是 12 |
| 翻页箭头按钮 | 36 × 36 | — | 圆形（borderRadius 50%） |
| 翻页箭头边框 | 1.333px | — | ⚠️ 非整数，是 figma 原值 |
| 翻页箭头背景 | `--nami-bg-elevated` | `#27292b` | 浮起感 |
| 左箭头 opacity | 0.30 | — | ⚠️ 已禁用态（首张），右箭头 opacity=1 |
| **关闭按钮位置** | **左侧主区右上角** | — | ⚠️ 不在顶栏，属于左主区 |
| 关闭按钮尺寸 | 36 × 36 | — | 圆形，同翻页箭头规格 |
| **整体毛玻璃** | **❌ 不做** | — | ⚠️ 整体弹窗/页面 **不做** backdrop-filter |
| **右信息区左描边** | **1px solid rgba(255,255,255,0.08)** | — | ⚠️ 仅左侧 1 条，#ffffff 8% |
| 信息区上 padding | 20px | — | ⚠️ 不是 24！只有顶部是 20 |
| 信息区水平 padding | 24px | `--nami-space-5` | 内层每行 px-24 |
| 信息区分组间 gap | 16px | `--nami-space-4` | 标题→素材→提示词 |
| 标题字号 | 18 / lh 24 Medium | `--nami-font-18-medium` | "口播带货视频" |
| 标题下分割线 | 1px `rgba(255,255,255,0.04)` | `--nami-fill-1` | ⚠️ 是 4% 不是 10% |
| 分组下 border-bottom | 1px `rgba(255,255,255,0.04)` | `--nami-fill-1` | ⚠️ 同上，比 divider 还浅 |
| 分组内 padding-bottom | 24px | `--nami-space-5` | 与下一组拉开距离 |
| 分组标签字号 | 14 / lh 22 Regular | `--nami-font-14` | "参考素材：" |
| 分组标签颜色 | `rgba(255,255,255,0.50)` | `--nami-text-secondary` | — |
| 素材缩略图 | 85 × 85 | — | ⚠️ 是 85 不是 80 或 88 |
| 素材缩略图圆角 | 8px | `--nami-radius-8` | — |
| **素材之间 gap** | **4px** | — | ⚠️ 不是 8！极紧凑排列 |
| 提示词正文 | 14 / lh 22 Regular | `--nami-font-14` | — |
| 提示词文字色 | `rgba(255,255,255,0.90)` | `--nami-text-primary` | ⚠️ 是 90% 不是 100% |
| 提示词最大高度 | 263px | — | 超出 ellipsis |
| 元信息 chip 行 gap | 10px | `--nami-space-half-5` | Seedance↔16:9↔2K |
| 元信息 chip 字号 | 14 / lh 22 Regular | `--nami-font-14` | 颜色 secondary |
| 元信息 chip 分隔条 | 1 × 12 | — | `rgba(255,255,255,0.06)` 圆角 2 |
| CTA 容器 padding | 24 | `--nami-space-5` | 包住按钮 |
| CTA 高度 | 48 | `--nami-comp-xxl` | — |
| **CTA 圆角** | **12** | `--nami-radius-button` | ⚠️ 不是 8 也不是 24 |
| CTA 渐变 | `linear-gradient(180deg, #64ff48 0%, #c8fc39 100%)` | `--nami-brand-gradient` | ⚠️ 180deg 从上到下，不是 90deg |
| CTA 边框 | 1px `rgba(255,255,255,0.10)` | `--nami-border-3` | ⚠️ 渐变上还有边框 |
| CTA 文字 | 16 / lh 26 Medium | `--nami-font-16-medium` | "做同款" |
| CTA 文字色 | `#000000` | `--nami-text-anti` | — |
| CTA icon-text gap | 8px | `--nami-space-2` | 万物迁移 icon 在前 |

---

## 4. 完整实现（HTML + 内联 token，可直接运行）

```html
<!DOCTYPE html>
<html lang="zh-CN" data-theme="nami">
<head>
  <meta charset="UTF-8">
  <link rel="stylesheet" href="./nami-tokens.css">
  <style>
    body {
      margin: 0;
      background: var(--nami-bg-page);
      color: var(--nami-text-primary);
      font-family: var(--nami-font-family);
      min-height: 100vh;
    }
    /* ============ 顶栏 ============ */
    /* ⚠️ 整体弹窗/页面不做毛玻璃效果，顶栏背景使用实色或纯透明 */
    .nami-top-nav {
      height: var(--nami-comp-nav);  /* 68 */
      padding: 0 var(--nami-space-4) 0 20px;
      background: var(--nami-bg-page);  /* 实色 #141414，无 blur */
      border-bottom: 1px solid var(--nami-divider);
      display: flex; align-items: center; justify-content: space-between;
      position: sticky; top: 0; z-index: 10;
    }
    .nami-logo {
      background: var(--nami-brand-gradient);
      -webkit-background-clip: text; background-clip: text;
      -webkit-text-fill-color: transparent; color: transparent;
      font: var(--nami-font-16-medium);
    }

    /* ============ 主区域 ============ */
    .nami-result-shell {
      display: grid;
      grid-template-columns: 1040px 400px;  /* ⚠️ 不要用 1fr 1fr */
      height: calc(100vh - var(--nami-comp-nav));
      min-height: 832px;
    }

    /* ============ 左侧预览区 ============ */
    .nami-preview-stage {
      position: relative;          /* ⚠️ 关闭按钮 absolute 定位锚点 */
      display: flex; align-items: center; justify-content: center;
      gap: var(--nami-space-5);  /* 24 */
      padding: 0 var(--nami-space-4);  /* 16 */
    }
    /* 关闭按钮 — 左主区右上角（不在顶栏） */
    .nami-close-btn {
      position: absolute;
      top: 16px; right: 16px;
      width: 36px; height: 36px;
      border-radius: var(--nami-radius-circle);
      background: var(--nami-bg-elevated);
      border: 1.333px solid var(--nami-border-3);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
      color: var(--nami-text-primary);
    }
    .nami-arrow-btn {
      width: 36px; height: 36px;
      border-radius: var(--nami-radius-circle);
      background: var(--nami-bg-elevated);  /* #27292b */
      border: 1.333px solid var(--nami-border-3);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: opacity var(--nami-anim-duration-base) var(--nami-anim-easing);
    }
    .nami-arrow-btn[disabled] { opacity: 0.30; cursor: not-allowed; }
    .nami-preview-canvas {
      width: 888px; height: 493px;
      border-radius: var(--nami-radius-card);  /* 8 */
      background: #d9d9d9;
      object-fit: cover;
      flex-shrink: 0;
    }

    /* ============ 右侧信息区 ============ */
    .nami-info-panel {
      display: flex; flex-direction: column; justify-content: space-between;
      padding-top: 20px;  /* ⚠️ 只有顶部 20 */
      border-left: 1px solid rgba(255, 255, 255, 0.08);  /* ⚠️ 仅左侧 1px #ffffff 8% */
    }
    .nami-info-body {
      display: flex; flex-direction: column;
      gap: var(--nami-space-4);  /* 16 */
      padding: 0 var(--nami-space-5);  /* 0 24 */
    }
    .nami-info-title { display: flex; flex-direction: column; gap: var(--nami-space-4); }
    .nami-info-title h2 {
      margin: 0;
      font: var(--nami-font-18-medium);  /* 18/24 Medium */
      color: var(--nami-text-primary);
    }
    .nami-info-title-divider {
      height: 1px; width: 100%;
      background: var(--nami-fill-1);  /* ⚠️ 4% 不是 10% */
    }
    .nami-info-section {
      display: flex; flex-direction: column;
      gap: var(--nami-space-2);  /* 8 */
      padding-bottom: var(--nami-space-5);  /* 24 */
      border-bottom: 1px solid var(--nami-fill-1);  /* ⚠️ 4% */
    }
    .nami-info-section:last-of-type { border-bottom: 0; }
    .nami-info-section-head { display: flex; align-items: center; justify-content: space-between; }
    .nami-info-section-label {
      font: var(--nami-font-14);
      color: var(--nami-text-secondary);  /* 50% */
    }
    .nami-icon-btn {
      width: 24px; height: 24px;
      display: flex; align-items: center; justify-content: center;
      border-radius: var(--nami-radius-8);
      background: transparent; border: 0; cursor: pointer;
      color: var(--nami-text-secondary);
    }
    .nami-icon-btn:hover { background: var(--nami-fill-hover); }

    /* 参考素材缩略图 */
    .nami-asset-row { display: flex; align-items: center; gap: 4px; /* ⚠️ 4 不是 8 */ }
    .nami-asset-thumb {
      width: 85px; height: 85px;
      border-radius: var(--nami-radius-8);
      background: var(--nami-fill-1);
      object-fit: cover;
      flex-shrink: 0;
    }
    .nami-asset-thumb--placeholder {
      display: flex; align-items: center; justify-content: center;
      color: rgba(255, 255, 255, 0.10);
    }

    /* 提示词长文 */
    .nami-prompt-body {
      font: var(--nami-font-14);
      color: var(--nami-text-primary);  /* ⚠️ 90% */
      max-height: 263px;
      overflow: hidden; text-overflow: ellipsis;
      display: -webkit-box; -webkit-line-clamp: 12; -webkit-box-orient: vertical;
    }
    .nami-meta-row { display: flex; align-items: center; gap: var(--nami-space-half-5); /* 10 */ }
    .nami-meta-chip { font: var(--nami-font-14); color: var(--nami-text-secondary); }
    .nami-meta-divider {
      width: 1px; height: 12px;
      background: var(--nami-divider);  /* 6% */
      border-radius: 2px;
    }

    /* ============ 主 CTA ============ */
    .nami-cta-dock { padding: var(--nami-space-5); }
    .nami-cta-primary {
      width: 100%;
      height: var(--nami-comp-xxl);  /* 48 */
      border-radius: var(--nami-radius-button);  /* 12 */
      background: var(--nami-brand-gradient);  /* 180deg #64ff48 → #c8fc39 */
      border: 1px solid var(--nami-border-3);  /* ⚠️ 渐变 + 描边 */
      display: flex; align-items: center; justify-content: center;
      gap: var(--nami-space-2);
      color: var(--nami-text-anti);
      font: var(--nami-font-16-medium);
      cursor: pointer;
      transition: filter var(--nami-anim-duration-base) var(--nami-anim-easing);
    }
    .nami-cta-primary:hover { filter: brightness(1.05); }
    .nami-cta-primary:active { filter: brightness(0.95); }
    .nami-cta-primary[disabled] {
      background: var(--nami-brand-color-disabled);
      cursor: not-allowed; filter: none;
    }
  </style>
</head>
<body>
  <header class="nami-top-nav">
    <span class="nami-logo">纳米P视频</span>
    <!-- ⚠️ 关闭按钮已迁移至左侧主区右上角，顶栏右侧不再放关闭 -->
  </header>

  <main class="nami-result-shell">
    <section class="nami-preview-stage">
      <!-- 关闭按钮 — 左主区右上角 -->
      <button class="nami-close-btn" aria-label="关闭">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>

      <button class="nami-arrow-btn" disabled aria-label="上一个">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M12 4L6 10L12 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
      <img class="nami-preview-canvas" src="https://placehold.co/888x493" alt="生成结果预览">
      <button class="nami-arrow-btn" aria-label="下一个">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M8 4L14 10L8 16" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </section>

    <aside class="nami-info-panel">
      <div class="nami-info-body">
        <div class="nami-info-title">
          <h2>口播带货视频</h2>
          <div class="nami-info-title-divider"></div>
        </div>

        <div class="nami-info-section">
          <div class="nami-info-section-head">
            <span class="nami-info-section-label">参考素材：</span>
          </div>
          <div class="nami-asset-row">
            <div class="nami-asset-thumb nami-asset-thumb--placeholder">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" opacity="0.4">
                <path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </div>
            <img class="nami-asset-thumb" src="https://placehold.co/85" alt="">
            <img class="nami-asset-thumb" src="https://placehold.co/85" alt="">
            <img class="nami-asset-thumb" src="https://placehold.co/85" alt="">
          </div>
        </div>

        <div class="nami-info-section">
          <div class="nami-info-section-head">
            <span class="nami-info-section-label">视频提示词：</span>
            <button class="nami-icon-btn" aria-label="复制">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="3" y="3" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.2"/>
                <path d="M5.5 3V2a1 1 0 0 1 1-1H13a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-1" stroke="currentColor" stroke-width="1.2"/>
              </svg>
            </button>
          </div>
          <p class="nami-prompt-body">
            A high-end commercial product photography shot of a vibrant emerald green canvas duffel bag resting on top of a sleek black ridged hard-shell suitcase. The word "UNDPAR" is printed prominently on the center of the green bag in bold, reflective silver sans-serif typography. The setting is a minimalist studio with a smooth neutral grey background. Dramatic cinematic lighting with sharp diagonal shadows resembling window blinds cast across the background wall and the bag. Photorealistic, 8k resolution, highly detailed texture, professional studio lighting, sleek and modern aesthetic
          </p>
          <div class="nami-meta-row">
            <span class="nami-meta-chip">Seedance 2.0</span>
            <span class="nami-meta-divider"></span>
            <span class="nami-meta-chip">16:9</span>
            <span class="nami-meta-divider"></span>
            <span class="nami-meta-chip">2K</span>
          </div>
        </div>
      </div>

      <div class="nami-cta-dock">
        <button class="nami-cta-primary">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.4"/>
            <path d="M7 10h6M10 7v6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
          做同款
        </button>
      </div>
    </aside>
  </main>
</body>
</html>
```

---

## 5. 易错点（10 条 + 3 条结构性）

### 结构性规则（本 Pattern 特有，必须遵守）

- **S1 · 关闭按钮位置**：必须在**左侧主区右上角**（`absolute; top:16; right:16`），**不在**顶栏右侧。
- **S2 · 右侧信息区描边**：仅左侧 1px，颜色 `rgba(255,255,255,0.08)`（#ffffff @ 8%）。其他三边无描边。
- **S3 · 整体不做毛玻璃**：顶栏 / 弹窗外层 **均不使用** `backdrop-filter`，背景使用 `--nami-bg-page` 实色 `#141414`。

### 历史易错点（10 条）

完整易错点见 `../../REFERENCES/pitfalls.md#pattern-1-视频生成结果页10-条`，速查清单：

1. **P1-1** · 左右栏比例搞错（必须 1040 + 400 固定）
2. **P1-2** · 预览圆角用 12（应为 8）
3. **P1-3** · 分割线用错颜色（必须 `--nami-fill-1` 4%）
4. **P1-4** · 素材缩略图 gap 用 8（应为 4）
5. **P1-5** · CTA 渐变方向写成 90deg / 135deg（应为 180deg）
6. **P1-6** · CTA 没有边框（渐变上仍需 1px 10% 边框）
7. **P1-7** · 标题用 16 或 20（应为 18 Medium）
8. **P1-8** · 左箭头不画禁用态（首张时 opacity 0.30 + disabled）
9. **P1-9** · 信息区上 padding 用 24（应为顶部 20，左右 24）
10. **P1-10** · 把"做同款" CTA 替换成"生成"（错；本页主操作是"做同款"）
