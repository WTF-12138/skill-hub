# 原型展示页面规范

## 页面ID
`p-prototypes`

## 页面名称
原型展示

## 导航分组
文档

---

## 页面结构

```
┌─────────────────────────────────────────────────┐
│  原型展示                                        │
├─────────────────────────────────────────────────┤
│  [主入口] [仪表盘] [任务列表] [任务详情] ...   │ ← 原型导航
├─────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────┐   │
│  │                                         │   │
│  │        [原型 iframe 嵌入]               │   │
│  │                                         │   │
│  │                                         │   │
│  └─────────────────────────────────────────┘   │
├─────────────────────────────────────────────────┤
│  📄 当前页面：主入口                            │
│  页面作用：提供整个原型的导航入口              │
│  核心功能：                                     │
│  1. 导航菜单（位置：页面中央）                 │
│     - 显示：所有页面的入口链接                  │
│     - 操作：点击链接 → 跳转到对应页面          │
│  2. ...                                         │
└─────────────────────────────────────────────────┘
```

---

## 数据来源

### 1. 原型页面列表

**数据来源**：`prototypes.pages`

**示例数据**：
```json
{
  "prototypes": {
    "pages": [
      {
        "id": "index",
        "name": "主入口",
        "path": "prototypes/index.html",
        "description": "提供整个原型的导航入口",
        "features": [
          "导航菜单（位置：页面中央）",
          "所有页面的入口链接"
        ]
      },
      {
        "id": "dashboard",
        "name": "仪表盘",
        "path": "prototypes/dashboard.html",
        "description": "展示用户的核心数据指标和待办任务",
        "features": [
          "数据卡片（位置：页面顶部）",
          "待办任务（位置：页面左侧）"
        ]
      }
    ],
    "screenshots": [
      {
        "page": "index",
        "path": "prototypes/screenshots/page1-home.png",
        "caption": "首页截图"
      }
    ]
  }
}
```

---

## HTML结构

```html
<section id="p-prototypes" class="page-section">
  <h1 class="page-title">原型展示</h1>
  
  <!-- 原型导航 -->
  <div class="prototype-nav">
    <button class="nav-btn active" data-page="index" onclick="switchPrototype('index', this)">
      主入口
    </button>
    <button class="nav-btn" data-page="dashboard" onclick="switchPrototype('dashboard', this)">
      仪表盘
    </button>
    <button class="nav-btn" data-page="task-list" onclick="switchPrototype('task-list', this)">
      任务列表
    </button>
    <!-- 重复N次 -->
    <button class="nav-btn-fullscreen" onclick="openFullscreen()">
      🔍 全屏查看
    </button>
  </div>
  
  <!-- 原型iframe -->
  <div class="prototype-viewer">
    <iframe 
      id="prototype-frame" 
      src="prototypes/index.html"
      title="产品原型"
      style="width: 100%; height: 800px; border: 1px solid var(--border-color); border-radius: var(--border-radius);"
    ></iframe>
  </div>
  
  <!-- 当前页面说明 -->
  <div class="prototype-description">
    <h2 id="current-page-title">📄 当前页面：主入口</h2>
    <div id="current-page-content">
      <p><strong>页面作用：</strong>提供整个原型的导航入口</p>
      
      <h3>核心功能</h3>
      <ol>
        <li>
          <strong>导航菜单</strong>（位置：页面中央）
          <ul>
            <li>显示：所有页面的入口链接</li>
            <li>操作：点击链接 → 跳转到对应页面</li>
          </ul>
        </li>
      </ol>
    </div>
  </div>
  
  <!-- 页面截图（可选） -->
  <div class="prototype-screenshots">
    <h2>📸 页面截图</h2>
    <div class="screenshots-grid">
      <div class="screenshot-item">
        <img 
          src="prototypes/screenshots/page1-home.png" 
          alt="首页截图"
          onclick="openLightbox(this.src)"
        />
        <p class="screenshot-caption">首页截图</p>
      </div>
      <!-- 重复N次 -->
    </div>
  </div>
</section>

<!-- Lightbox 弹窗 -->
<div id="lightbox" class="lightbox" onclick="closeLightbox()">
  <img id="lightbox-img" src="" alt="">
  <button class="lightbox-close" onclick="closeLightbox()">✕</button>
</div>

<script>
// 页面数据
const pagesData = {
  'index': {
    title: '主入口',
    description: '提供整个原型的导航入口',
    features: [
      {
        name: '导航菜单',
        position: '页面中央',
        actions: ['点击链接 → 跳转到对应页面']
      }
    ]
  },
  'dashboard': {
    title: '仪表盘',
    description: '展示用户的核心数据指标和待办任务',
    features: [
      {
        name: '数据卡片',
        position: '页面顶部',
        actions: ['点击卡片 → 查看详情']
      },
      {
        name: '待办任务',
        position: '页面左侧',
        actions: ['点击任务 → 标记完成']
      }
    ]
  }
  // 重复N次
};

function switchPrototype(pageId, button) {
  // 切换iframe src
  document.getElementById('prototype-frame').src = `prototypes/${pageId}.html`;
  
  // 更新按钮激活态
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  button.classList.add('active');
  
  // 更新页面说明
  const pageData = pagesData[pageId];
  document.getElementById('current-page-title').textContent = `📄 当前页面：${pageData.title}`;
  
  let contentHTML = `<p><strong>页面作用：</strong>${pageData.description}</p><h3>核心功能</h3><ol>`;
  pageData.features.forEach((feature, index) => {
    contentHTML += `<li><strong>${feature.name}</strong>（位置：${feature.position}）<ul>`;
    feature.actions.forEach(action => {
      contentHTML += `<li>${action}</li>`;
    });
    contentHTML += `</ul></li>`;
  });
  contentHTML += `</ol>`;
  
  document.getElementById('current-page-content').innerHTML = contentHTML;
}

function openFullscreen() {
  const iframe = document.getElementById('prototype-frame');
  if (iframe.requestFullscreen) {
    iframe.requestFullscreen();
  }
}

function openLightbox(src) {
  document.getElementById('lightbox').style.display = 'flex';
  document.getElementById('lightbox-img').src = src;
}

function closeLightbox() {
  document.getElementById('lightbox').style.display = 'none';
}

// ESC键关闭Lightbox
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});
</script>
```

---

## CSS样式

### 原型导航

```css
.prototype-nav {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
  flex-wrap: wrap;
}

.nav-btn {
  padding: 10px 20px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-small);
  color: var(--text-secondary);
  font-size: var(--font-size-base);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.nav-btn:hover {
  background: var(--content-bg);
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.nav-btn.active {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
  font-weight: 600;
}

.nav-btn-fullscreen {
  padding: 10px 20px;
  background: var(--info-bg);
  border: 1px solid var(--info-border);
  border-radius: var(--border-radius-small);
  color: var(--info-color);
  font-size: var(--font-size-base);
  cursor: pointer;
  margin-left: auto;
  transition: all var(--transition-fast);
}

.nav-btn-fullscreen:hover {
  background: var(--info-color);
  color: white;
}
```

---

### 原型查看器

```css
.prototype-viewer {
  margin-bottom: var(--spacing-lg);
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow: var(--card-shadow);
}

.prototype-viewer iframe {
  display: block;
  background: white;
}
```

---

### 页面说明

```css
.prototype-description {
  background: var(--card-bg);
  border-radius: var(--border-radius);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
  border: 1px solid var(--card-border);
}

.prototype-description h2 {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: var(--spacing-md);
}

.prototype-description h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-top: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
}

.prototype-description p {
  color: var(--text-secondary);
  line-height: 1.8;
  margin-bottom: var(--spacing-sm);
}

.prototype-description ol,
.prototype-description ul {
  margin-left: 20px;
  color: var(--text-secondary);
}

.prototype-description li {
  margin-bottom: var(--spacing-sm);
  line-height: 1.8;
}
```

---

### 截图网格

```css
.prototype-screenshots {
  margin-top: var(--spacing-xl);
}

.prototype-screenshots h2 {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: var(--spacing-md);
}

.screenshots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--spacing-md);
}

.screenshot-item {
  background: white;
  border-radius: var(--border-radius);
  overflow: hidden;
  border: 1px solid var(--card-border);
  cursor: pointer;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.screenshot-item:hover {
  transform: translateY(-4px);
  box-shadow: var(--card-shadow-hover);
}

.screenshot-item img {
  width: 100%;
  height: auto;
  display: block;
}

.screenshot-caption {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: var(--font-size-small);
  color: var(--text-secondary);
  text-align: center;
}
```

---

### Lightbox 弹窗

```css
.lightbox {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  z-index: 9999;
  justify-content: center;
  align-items: center;
  animation: fadeIn var(--transition-normal);
}

.lightbox img {
  max-width: 90%;
  max-height: 90%;
  border-radius: var(--border-radius);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  animation: zoomIn var(--transition-normal);
}

@keyframes zoomIn {
  from {
    transform: scale(0.8);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.lightbox-close {
  position: absolute;
  top: 32px;
  right: 32px;
  width: 48px;
  height: 48px;
  background: white;
  border: none;
  border-radius: 50%;
  font-size: 24px;
  color: var(--text-primary);
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  transition: transform var(--transition-fast);
}

.lightbox-close:hover {
  transform: scale(1.1);
}
```

---

## 响应式设计

```css
@media (max-width: 768px) {
  .prototype-viewer iframe {
    height: 600px;
  }
  
  .screenshots-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .prototype-viewer iframe {
    height: 400px;
  }
  
  .nav-btn {
    flex: 1 1 calc(50% - 4px);
  }
  
  .nav-btn-fullscreen {
    flex: 1 1 100%;
    margin-left: 0;
  }
}
```

---

_原型是决策的直观呈现，必须可交互、可查看、可理解。_
