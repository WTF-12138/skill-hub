# 图表库页面规范

## 页面ID
`p-diagrams`

## 页面名称
图表库

## 导航分组
文档

---

## 页面结构

```
┌─────────────────────────────────────────────────┐
│  图表库                                          │
├─────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────┐   │
│  │                                         │   │
│  │        产品结构图.png                   │   │
│  │        (点击放大查看)                   │   │
│  │                                         │   │
│  └─────────────────────────────────────────┘   │
│  展示产品功能模块层级关系                       │
├─────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────┐   │
│  │                                         │   │
│  │        产品流程图.png                   │   │
│  │        (点击放大查看)                   │   │
│  │                                         │   │
│  └─────────────────────────────────────────┘   │
│  展示核心业务流程的完整路径                     │
├─────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────┐   │
│  │                                         │   │
│  │        页面关系图.png                   │   │
│  │        (点击放大查看)                   │   │
│  │                                         │   │
│  └─────────────────────────────────────────┘   │
│  展示所有页面及其跳转关系                       │
└─────────────────────────────────────────────────┘
```

---

## 数据来源

### 图表列表

**数据来源**：`diagrams`

**示例数据**：
```json
{
  "diagrams": [
    {
      "name": "产品结构图",
      "path": "diagrams/产品结构图.png",
      "description": "展示产品功能模块层级关系"
    },
    {
      "name": "产品流程图",
      "path": "diagrams/产品流程图.png",
      "description": "展示核心业务流程的完整路径"
    },
    {
      "name": "页面关系图",
      "path": "diagrams/页面关系图.png",
      "description": "展示所有页面及其跳转关系"
    }
  ]
}
```

---

## HTML结构

```html
<section id="p-diagrams" class="page-section">
  <h1 class="page-title">图表库</h1>
  
  <p class="page-intro">
    以下图表展示了产品的架构、流程和页面关系。点击图片可放大查看。
  </p>
  
  <!-- 图表网格 -->
  <div class="diagrams-grid">
    <!-- 图表卡片1 -->
    <div class="diagram-card">
      <div class="diagram-image-container">
        <img 
          src="diagrams/产品结构图.png" 
          alt="产品结构图"
          onclick="openLightbox(this.src, '产品结构图')"
          class="diagram-img"
        />
        <div class="diagram-overlay">
          <span class="zoom-icon">🔍 点击放大</span>
        </div>
      </div>
      <div class="diagram-info">
        <h3 class="diagram-title">产品结构图</h3>
        <p class="diagram-description">展示产品功能模块层级关系</p>
        <div class="diagram-actions">
          <button class="btn-download" onclick="downloadDiagram('diagrams/产品结构图.png', '产品结构图.png')">
            ⬇️ 下载
          </button>
        </div>
      </div>
    </div>
    
    <!-- 图表卡片2 -->
    <div class="diagram-card">
      <div class="diagram-image-container">
        <img 
          src="diagrams/产品流程图.png" 
          alt="产品流程图"
          onclick="openLightbox(this.src, '产品流程图')"
          class="diagram-img"
        />
        <div class="diagram-overlay">
          <span class="zoom-icon">🔍 点击放大</span>
        </div>
      </div>
      <div class="diagram-info">
        <h3 class="diagram-title">产品流程图</h3>
        <p class="diagram-description">展示核心业务流程的完整路径</p>
        <div class="diagram-actions">
          <button class="btn-download" onclick="downloadDiagram('diagrams/产品流程图.png', '产品流程图.png')">
            ⬇️ 下载
          </button>
        </div>
      </div>
    </div>
    
    <!-- 图表卡片3 -->
    <div class="diagram-card">
      <div class="diagram-image-container">
        <img 
          src="diagrams/页面关系图.png" 
          alt="页面关系图"
          onclick="openLightbox(this.src, '页面关系图')"
          class="diagram-img"
        />
        <div class="diagram-overlay">
          <span class="zoom-icon">🔍 点击放大</span>
        </div>
      </div>
      <div class="diagram-info">
        <h3 class="diagram-title">页面关系图</h3>
        <p class="diagram-description">展示所有页面及其跳转关系</p>
        <div class="diagram-actions">
          <button class="btn-download" onclick="downloadDiagram('diagrams/页面关系图.png', '页面关系图.png')">
            ⬇️ 下载
          </button>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Lightbox 弹窗 -->
<div id="diagram-lightbox" class="lightbox" onclick="closeDiagramLightbox()">
  <div class="lightbox-content" onclick="event.stopPropagation()">
    <img id="diagram-lightbox-img" src="" alt="">
    <div class="lightbox-title" id="diagram-lightbox-title"></div>
    <button class="lightbox-close" onclick="closeDiagramLightbox()">✕</button>
    <div class="lightbox-controls">
      <button class="btn-zoom" onclick="zoomIn()">🔍 放大</button>
      <button class="btn-zoom" onclick="zoomOut()">🔍 缩小</button>
      <button class="btn-reset" onclick="resetZoom()">↻ 重置</button>
    </div>
  </div>
</div>

<script>
let currentZoom = 1;

function openLightbox(src, title) {
  document.getElementById('diagram-lightbox').style.display = 'flex';
  document.getElementById('diagram-lightbox-img').src = src;
  document.getElementById('diagram-lightbox-title').textContent = title;
  currentZoom = 1;
  resetZoom();
}

function closeDiagramLightbox() {
  document.getElementById('diagram-lightbox').style.display = 'none';
}

function zoomIn() {
  currentZoom += 0.2;
  applyZoom();
}

function zoomOut() {
  if (currentZoom > 0.4) {
    currentZoom -= 0.2;
    applyZoom();
  }
}

function resetZoom() {
  currentZoom = 1;
  applyZoom();
}

function applyZoom() {
  const img = document.getElementById('diagram-lightbox-img');
  img.style.transform = `scale(${currentZoom})`;
}

function downloadDiagram(src, filename) {
  const link = document.createElement('a');
  link.href = src;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ESC键关闭Lightbox
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDiagramLightbox();
});
</script>
```

---

## CSS样式

### 页面介绍

```css
.page-intro {
  font-size: var(--font-size-large);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xl);
  line-height: 1.8;
}
```

---

### 图表网格

```css
.diagrams-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: var(--spacing-lg);
}
```

---

### 图表卡片

```css
.diagram-card {
  background: var(--card-bg);
  border-radius: var(--border-radius);
  overflow: hidden;
  border: 1px solid var(--card-border);
  box-shadow: var(--card-shadow);
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.diagram-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--card-shadow-hover);
}

.diagram-image-container {
  position: relative;
  width: 100%;
  height: 300px;
  background: #F9FAFB;
  overflow: hidden;
  cursor: pointer;
}

.diagram-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform var(--transition-normal);
}

.diagram-card:hover .diagram-img {
  transform: scale(1.05);
}

.diagram-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0);
  display: flex;
  justify-content: center;
  align-items: center;
  transition: background var(--transition-fast);
}

.diagram-card:hover .diagram-overlay {
  background: rgba(0, 0, 0, 0.6);
}

.zoom-icon {
  color: white;
  font-size: 18px;
  font-weight: 600;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.diagram-card:hover .zoom-icon {
  opacity: 1;
}
```

---

### 图表信息

```css
.diagram-info {
  padding: var(--spacing-lg);
}

.diagram-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: var(--spacing-sm);
}

.diagram-description {
  font-size: var(--font-size-base);
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: var(--spacing-md);
}

.diagram-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.btn-download {
  padding: 8px 16px;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--border-radius-small);
  font-size: var(--font-size-small);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.btn-download:hover {
  background: var(--primary-hover);
}
```

---

### Lightbox 弹窗（增强版）

```css
.lightbox {
  display: none;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 9999;
  justify-content: center;
  align-items: center;
  animation: fadeIn var(--transition-normal);
}

.lightbox-content {
  position: relative;
  max-width: 90%;
  max-height: 90%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.lightbox-content img {
  max-width: 100%;
  max-height: calc(90vh - 100px);
  border-radius: var(--border-radius);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  transition: transform var(--transition-normal);
  cursor: grab;
}

.lightbox-content img:active {
  cursor: grabbing;
}

.lightbox-title {
  margin-top: var(--spacing-md);
  font-size: 20px;
  font-weight: 600;
  color: white;
  text-align: center;
}

.lightbox-close {
  position: absolute;
  top: -48px;
  right: 0;
  width: 48px;
  height: 48px;
  background: white;
  border: none;
  border-radius: 50%;
  font-size: 24px;
  color: var(--text-primary);
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  transition: transform var(--transition-fast);
}

.lightbox-close:hover {
  transform: scale(1.1);
}

.lightbox-controls {
  margin-top: var(--spacing-md);
  display: flex;
  gap: var(--spacing-sm);
}

.btn-zoom,
.btn-reset {
  padding: 8px 16px;
  background: white;
  border: none;
  border-radius: var(--border-radius-small);
  font-size: var(--font-size-small);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.btn-zoom:hover,
.btn-reset:hover {
  background: var(--content-bg);
}
```

---

## 响应式设计

```css
@media (max-width: 768px) {
  .diagrams-grid {
    grid-template-columns: 1fr;
  }
  
  .diagram-image-container {
    height: 250px;
  }
  
  .lightbox-content {
    max-width: 95%;
    max-height: 95%;
  }
  
  .lightbox-controls {
    flex-direction: column;
    width: 100%;
  }
  
  .btn-zoom,
  .btn-reset {
    width: 100%;
  }
}
```

---

_图表是决策的可视化呈现，必须清晰、可放大、可下载。_
