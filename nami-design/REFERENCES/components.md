# 组件规范 + Tailwind 配置

> **本文件职责**：纳米P 高频组件的标准实现、Tailwind 配置、完整 30 项 Token 速查表。
> **上游**：`../SKILL.md` → 三层路由「通用层」
> **适用场景**：生成单个组件 / 局部块（按钮、卡片、输入框、Tag、Modal 等）时首读本文。
> **与其他文件关系**：Token 真源在 `../ASSETS/tokens.css`；来源→语义映射在 `./design-spec.md`；整页骨架在 `../ASSETS/page-shells/`。

---

## 1. 完整 Token 速查表（最常用 30 项）

### 1.1 文字
| Token | 值 | 用途 |
|---|---|---|
| `--nami-text-primary` | `rgba(255,255,255,0.90)` | 标题、正文 |
| `--nami-text-secondary` | `rgba(255,255,255,0.50)` | 二级文字、未选中导航 |
| `--nami-text-disabled` | `rgba(255,255,255,0.20)` | 禁用 |
| `--nami-text-anti` | `#000000` | CTA 上的反色文字 |

### 1.2 背景（3 级 elevation）
| Token | 值 | 用途 |
|---|---|---|
| `--nami-bg-page` | `#141414` | 页面大背景 |
| `--nami-bg-container` | `#1c1e20` | 卡片、弹窗外层 |
| `--nami-bg-elevated` | `#27292b` | dropdown / tooltip / 浮起按钮 |

### 1.3 填充（半透明覆盖）
| Token | 值 | 用途 |
|---|---|---|
| `--nami-fill-1` | `rgba(255,255,255,0.04)` | 极浅占位（缩略图、分隔条）|
| `--nami-fill-2` | `rgba(255,255,255,0.06)` | 顶栏按钮底色 |
| `--nami-fill-hover` | `rgba(255,255,255,0.10)` | hover 态 |

### 1.4 描边
| Token | 值 | 用途 |
|---|---|---|
| `--nami-border-3` | `rgba(255,255,255,0.10)` | 默认边框 |
| `--nami-divider` | `rgba(255,255,255,0.06)` | 细分割线 |

### 1.5 品牌
| Token | 值 | 用途 |
|---|---|---|
| `--nami-brand-gradient` | `linear-gradient(180deg,#64ff48,#c8fc39)` | ⭐ 主 CTA、Logo、强调 |
| `--nami-brand-color` | `#63FF47` | 单色品牌（hover ring、selected）|
| `--nami-brand-color-light` | `rgba(100,255,72,0.10)` | 半透明品牌底（标签、提示）|

### 1.6 间距（4pt 网格 + 半步）
| Token | 值 |
|---|---|
| `--nami-space-1` / `--nami-space-2` / `--nami-space-3` | 4 / 8 / 12 |
| `--nami-space-4` / `--nami-space-5` | 16 / 24 |
| `--nami-space-9` | 36（导航项间距）|
| `--nami-space-half-3` / `--nami-space-half-5` | 6 / 10（半步）|

### 1.7 圆角
| Token | 值 | 用途 |
|---|---|---|
| `--nami-radius-4` | 4px | 输入框、小 chip |
| `--nami-radius-8` | 8px | ⭐ 卡片、缩略图、预览容器 |
| `--nami-radius-12` | 12px | ⭐ 顶栏按钮、主 CTA |
| `--nami-radius-pill` | 100px | 胶囊标签 |
| `--nami-radius-circle` | 50% | 圆形按钮（左右箭头）|

> 口诀：**按钮 12，卡片 8，胶囊 100，圆形 50%**

### 1.8 控件高度
| Token | 值 | 用途 |
|---|---|---|
| `--nami-comp-s` | 28px | 小 tag、紧凑控件 |
| `--nami-comp-l` | 40px | ⭐ 默认按钮、顶栏控件 |
| `--nami-comp-xxl` | 48px | 主 CTA |
| `--nami-comp-nav` | 68px | 顶栏高度 |

### 1.9 字体
| 简写 | 含义 |
|---|---|
| `font: var(--nami-font-14);` | 默认正文 14/22 Regular |
| `font: var(--nami-font-14-medium);` | 14/22 Medium |
| `font: var(--nami-font-16-medium);` | 16/26 Medium（CTA、二级标题）|
| `font: var(--nami-font-18-medium);` | 18/24 Medium（页面标题）|

> 产品只用 4 档字号：12 / 14 / 16 / 18。没有 20、24。

---

## 2. 高频组件规范

### 2.1 Button 主 CTA（"生成"、"做同款"等主要动作）

```jsx
<button
  className="nami-btn-primary"
  style={{
    height: 'var(--nami-comp-xxl)',            // 48
    padding: '0 var(--nami-space-5)',          // 0 24
    background: 'var(--nami-brand-gradient)',  // ⭐ 渐变
    color: 'var(--nami-text-anti)',
    borderRadius: 'var(--nami-radius-button)', // 12
    font: 'var(--nami-font-16-medium)',
    border: '1px solid var(--nami-border-3)',  // ⚠️ 渐变上还有边框
    display: 'inline-flex', alignItems: 'center', gap: 'var(--nami-space-2)',
    cursor: 'pointer',
    transition: 'opacity var(--nami-anim-duration-base) var(--nami-anim-easing)',
  }}
>
  做同款
</button>
```
- hover：`filter: brightness(1.05)` 或 `opacity: 0.92`
- disabled：`background: var(--nami-brand-color-disabled); cursor: not-allowed;`
- **禁止**给主 CTA 加 `box-shadow`（设计稿里 CTA 没有阴影，只有渐变背景）

### 2.2 Button 默认（次要操作）

```jsx
<button style={{
  height: 'var(--nami-comp-l)',                // 40
  padding: '0 var(--nami-space-3)',            // 0 12
  background: 'var(--nami-fill-2)',
  color: 'var(--nami-text-primary)',
  border: '0.5px solid var(--nami-border-3)',
  borderRadius: 'var(--nami-radius-button)',   // 12
  font: 'var(--nami-font-14)',
}}>
  资产库
</button>
```

### 2.3 Input

```jsx
<input style={{
  height: 'var(--nami-comp-l)',
  padding: '0 var(--nami-space-3)',
  background: 'var(--nami-fill-1)',
  color: 'var(--nami-text-primary)',
  border: '1px solid var(--nami-border-3)',
  borderRadius: 'var(--nami-radius-8)',
  font: 'var(--nami-font-14)',
  outline: 'none',
}} />
```
- focus：`borderColor: var(--nami-brand-color)`

### 2.4 Card

```jsx
<div style={{
  background: 'var(--nami-bg-container)',
  border: '1px solid var(--nami-border-3)',
  borderRadius: 'var(--nami-radius-card)',     // 8 ⚠️ 不是 12
  padding: 'var(--nami-card-padding)',         // 24
  boxShadow: 'var(--nami-shadow-1)',
}}>...</div>
```

### 2.5 Top Nav（顶栏，毛玻璃）

```jsx
<header style={{
  height: 'var(--nami-comp-nav)',              // 68
  padding: '0 var(--nami-space-4) 0 20px',
  background: 'var(--nami-bg-page)',
  borderBottom: '1px solid var(--nami-divider)',
  backdropFilter: 'var(--nami-nav-blur)',      // blur(12px)
  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
}}>...</header>
```

Logo 用渐变文本：
```jsx
<span style={{
  background: 'var(--nami-brand-gradient)',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  font: 'var(--nami-font-16-medium)',
}}>纳米P视频</span>
```

### 2.6 Tag / Chip 信息标签（如视频参数 "Seedance 2.0 | 16:9 | 2K"）

```jsx
{['Seedance 2.0', '16:9', '2K'].map((t, i) => (
  <Fragment key={t}>
    {i > 0 && <span style={{ width: 1, height: 12, background: 'var(--nami-divider)', borderRadius: 2 }} />}
    <span style={{
      font: 'var(--nami-font-14)',
      color: 'var(--nami-text-secondary)',
    }}>{t}</span>
  </Fragment>
))}
```

### 2.7 圆形浮起按钮（左右箭头、关闭等）

```jsx
<button style={{
  width: 36, height: 36,
  borderRadius: 'var(--nami-radius-circle)',
  background: 'var(--nami-bg-elevated)',       // 27292b
  border: '1.333px solid var(--nami-border-3)', // ⚠️ 非整数是 figma 原值
  display: 'flex', alignItems: 'center', justifyContent: 'center',
}}>
  <ArrowLeftIcon size={20} />
</button>
```

---

## 3. Tailwind 配置（如使用 Tailwind）

```js
/** tailwind.config.js — 加到 theme.extend 上 */
module.exports = {
  theme: {
    extend: {
      colors: {
        nami: {
          brand:    'var(--nami-brand-color)',
          'text-1': 'var(--nami-text-primary)',
          'text-2': 'var(--nami-text-secondary)',
          'text-disabled': 'var(--nami-text-disabled)',
          'text-anti':     'var(--nami-text-anti)',
          'bg-page':       'var(--nami-bg-page)',
          'bg-container':  'var(--nami-bg-container)',
          'bg-elevated':   'var(--nami-bg-elevated)',
          'fill-1':        'var(--nami-fill-1)',
          'fill-2':        'var(--nami-fill-2)',
          'border-3':      'var(--nami-border-3)',
          'divider':       'var(--nami-divider)',
          success: 'var(--nami-success)',
          warning: 'var(--nami-warning)',
          danger:  'var(--nami-danger)',
        },
      },
      backgroundImage: {
        'nami-brand': 'var(--nami-brand-gradient)',
      },
      borderRadius: {
        'nami-4':  'var(--nami-radius-4)',
        'nami-8':  'var(--nami-radius-8)',
        'nami-12': 'var(--nami-radius-12)',
        'nami-pill':   'var(--nami-radius-pill)',
        'nami-circle': 'var(--nami-radius-circle)',
      },
      height: {
        'nami-s':   'var(--nami-comp-s)',    // 28
        'nami-l':   'var(--nami-comp-l)',    // 40
        'nami-xxl': 'var(--nami-comp-xxl)',  // 48
        'nami-nav': 'var(--nami-comp-nav)',  // 68
      },
      spacing: {
        'nami-1': 'var(--nami-space-1)',
        'nami-2': 'var(--nami-space-2)',
        'nami-3': 'var(--nami-space-3)',
        'nami-4': 'var(--nami-space-4)',
        'nami-5': 'var(--nami-space-5)',
      },
    },
  },
};
```

用例：
```jsx
<button className="h-nami-xxl px-nami-5 bg-nami-brand text-nami-text-anti rounded-nami-12 font-medium">
  做同款
</button>
```

---

## 4. 规则 ABC 详细实现

### 规则 A · 导航 active 态 = 渐变文字，禁止下划线横条

顶部导航或任何「tab 切换 + 页面级选择」场景，active 态**必须**用品牌色渐变文字 + `font-weight: 500`。**绝对不要**在文字下方加绿色横条 / 下划线 / 背景填充。

```jsx
// ✅ 正确
<a style={{
  background: 'var(--nami-brand-gradient)',
  WebkitBackgroundClip: 'text', backgroundClip: 'text',
  WebkitTextFillColor: 'transparent', color: 'transparent',
  fontWeight: 500,
}}>视频生成</a>

// ❌ 错（下方横条）
<a className="relative">
  视频生成
  <span className="absolute bottom-0 h-[2px] bg-brand-gradient"/>
</a>
```

- inactive：`color: var(--nami-text-secondary)` + `font-weight: 400`
- hover（inactive）：`color: var(--nami-text-primary)`

### 规则 B · 子区域 tab = 下划线指示器滑块（nami-tabs）

左侧面板 / 子分组 / 子流程的 tab（如「参考生视频 / 首尾帧 / 特效玩法」、「全部 / 视频 / 图片 / 音频 / 模板」），**必须**用**下划线指示器**，不是 TDesign 的 pill-segment。

形态：标签在上、固定宽度 indicator（≈122px）在下，垂直 gap 13px。
- active：渐变填充 indicator + Semibold 标签 + 白色 100% + `box-shadow: 0 0 10px rgba(100,255,72,0.4)` glow
- inactive：半透明灰 indicator（15%）+ Regular 标签 + 白色 80%

```jsx
<div style={{ display:'inline-flex', gap:40 }}>
  {tabs.map(t => (
    <button key={t.key} style={{
      display:'inline-flex', flexDirection:'column', gap:13, cursor:'pointer',
    }}>
      <span style={{
        fontSize:16, lineHeight:'18px',
        color: active === t.key ? '#fff' : 'rgba(255,255,255,0.8)',
        fontWeight: active === t.key ? 600 : 400,
      }}>{t.label}</span>
      <span style={{
        width:122, height:2, borderRadius:2,
        background: active === t.key
          ? 'var(--nami-brand-gradient)'
          : 'rgba(255,255,255,0.15)',
        boxShadow: active === t.key ? '0 0 10px rgba(100,255,72,0.4)' : 'none',
      }}/>
    </button>
  ))}
</div>
```

**禁止**用 `.td-segment`（pill + 滑块背景 + 边框）这类 TDesign 样式。

### 规则 C · Prompt 输入 + 素材上传 = 一体化 composer 容器

涉及 prompt 文本框 + 参考素材槽 + 生成/发送按钮这组场景（视频生成、对话发消息、图片创作），**必须**把它们放进**同一个圆角容器**，不要拆成独立的"素材行 + Card + 输入框"。

容器规范：
- 背景：`rgba(0, 0, 0, 0.35)`
- 模糊：`backdrop-filter: blur(32px)`
- 边框：`1px solid rgba(255, 255, 255, 0.10)`，聚焦时升级为 `rgba(200, 252, 57, 0.45)`
- 圆角：`24px`
- 内边距：`16px 20px`
- 内部布局：纵向 `gap: 12px`，素材槽行在上、文本区在中、动作栏在下

```jsx
<div className="nami-composer">
  {/* 素材槽行 — 同一容器内 */}
  <div className="nami-composer-slots">
    {assets.map(a => <AssetSlot key={a.id} asset={a} .../>)}
    <AssetSlot onUpload={...}/>
  </div>
  {/* Prompt 文本区 */}
  <div className="nami-composer-body">
    <PromptEditor .../>
  </div>
  {/* 底部动作（可选，也可放到容器外做成底部 CTA） */}
</div>
```

**禁止**的反模式：
- ❌ 用 `td-card` 或独立 `<div>` 包住素材槽，再另起一个 `<div>` 放文本框
- ❌ 在素材槽和文本框之间画 `border-top`
- ❌ 给 composer 加 `box-shadow`（设计稿靠 backdrop-blur 分层，不靠投影）
