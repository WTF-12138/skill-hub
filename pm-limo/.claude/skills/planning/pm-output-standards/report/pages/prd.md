# PRD 文档页面规范

## 页面ID
`p-prd`

## 页面名称
PRD 文档

## 导航分组
文档

---

## 页面结构

```
┌─────────────────────────────────────────────────┐
│  PRD 文档                                        │
├─────────────────────────────────────────────────┤
│  ▼ 1. 背景与问题                                │
│     业务背景：...                                │
│     核心问题：...                                │
│                                                  │
│  ▶ 2. 目标与成功指标                            │
│                                                  │
│  ▶ 3. 用户与使用场景                            │
│                                                  │
│  ▶ 4. 方案概述                                  │
│                                                  │
│  ▶ 5. 功能范围                                  │
│                                                  │
│  ▶ 6. 非目标                                    │
│                                                  │
│  ▶ 7. 用户故事                                  │
│                                                  │
│  ▶ 8. 验收标准                                  │
│                                                  │
│  ▶ 9. 页面结构与交互                            │
│                                                  │
│  ▶ 10. 界面设计说明                             │
│                                                  │
│  ▶ 11. 数据模型与流转                           │
│                                                  │
│  ▶ 12. 技术架构建议                             │
│                                                  │
│  ▶ 13. 关键假设与风险                           │
│                                                  │
│  ▶ 14. 设计/工程交接说明                        │
│                                                  │
│  ▶ 15. 后续迭代方向                             │
│                                                  │
│  ▶ 16. 待用户确认的问题                         │
└─────────────────────────────────────────────────┘
```

**交互说明**：
- 点击章节标题 → 展开/折叠内容
- 默认第一章节展开，其他章节折叠
- 支持全部展开/全部折叠

---

## 数据来源

### PRD 章节

**数据来源**：`prd.sections`

**示例数据**：
```json
{
  "prd": {
    "sections": [
      {
        "title": "1. 背景与问题",
        "content": "<h2>业务背景</h2><p>为什么要做这个产品...</p>",
        "collapsed": false
      },
      {
        "title": "2. 目标与成功指标",
        "content": "<table>...</table>",
        "collapsed": true
      }
      // 重复16次
    ]
  }
}
```

---

## HTML结构

```html
<section id="p-prd" class="page-section">
  <h1 class="page-title">PRD 文档</h1>
  
  <!-- 全部展开/折叠按钮 -->
  <div class="prd-controls">
    <button class="btn-secondary" onclick="expandAll()">全部展开</button>
    <button class="btn-secondary" onclick="collapseAll()">全部折叠</button>
  </div>
  
  <!-- PRD 章节列表 -->
  <div class="prd-sections">
    <!-- 章节1 -->
    <div class="prd-section" data-collapsed="false">
      <h2 class="section-title" onclick="toggleSection(this)">
        <span class="collapse-icon">▼</span>
        1. 背景与问题
      </h2>
      <div class="section-content">
        <h3>业务背景</h3>
        <p>为什么要做这个产品？商业目标是什么？</p>
        
        <h3>核心问题</h3>
        <p>要解决什么问题？</p>
        
        <h3>问题量化</h3>
        <ul>
          <li>当前痛点：手动整理报表需要2小时，错误率15%</li>
          <li>损失/成本：每周浪费10小时，影响决策效率</li>
        </ul>
      </div>
    </div>
    
    <!-- 章节2（默认折叠） -->
    <div class="prd-section" data-collapsed="true">
      <h2 class="section-title" onclick="toggleSection(this)">
        <span class="collapse-icon">▶</span>
        2. 目标与成功指标
      </h2>
      <div class="section-content" style="display: none;">
        <h3>产品目标</h3>
        <p>这个产品要达成什么目标？</p>
        
        <h3>成功指标</h3>
        <table class="content-table">
          <thead>
            <tr>
              <th>指标</th>
              <th>当前值</th>
              <th>目标值</th>
              <th>达成时间</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>NPS</td>
              <td>-</td>
              <td>≥ 50</td>
              <td>上线后3个月</td>
            </tr>
            <tr>
              <td>DAU</td>
              <td>-</td>
              <td>≥ 10,000</td>
              <td>上线后6个月</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- 重复16次 -->
  </div>
</section>

<script>
function toggleSection(element) {
  const section = element.parentElement;
  const content = section.querySelector('.section-content');
  const icon = section.querySelector('.collapse-icon');
  const isCollapsed = section.getAttribute('data-collapsed') === 'true';
  
  if (isCollapsed) {
    // 展开
    content.style.display = 'block';
    icon.textContent = '▼';
    section.setAttribute('data-collapsed', 'false');
  } else {
    // 折叠
    content.style.display = 'none';
    icon.textContent = '▶';
    section.setAttribute('data-collapsed', 'true');
  }
}

function expandAll() {
  document.querySelectorAll('.prd-section').forEach(section => {
    const content = section.querySelector('.section-content');
    const icon = section.querySelector('.collapse-icon');
    content.style.display = 'block';
    icon.textContent = '▼';
    section.setAttribute('data-collapsed', 'false');
  });
}

function collapseAll() {
  document.querySelectorAll('.prd-section').forEach(section => {
    const content = section.querySelector('.section-content');
    const icon = section.querySelector('.collapse-icon');
    content.style.display = 'none';
    icon.textContent = '▶';
    section.setAttribute('data-collapsed', 'true');
  });
}
</script>
```

---

## CSS样式

### PRD 控制按钮

```css
.prd-controls {
  margin-bottom: var(--spacing-lg);
  display: flex;
  gap: var(--spacing-sm);
}

.btn-secondary {
  padding: 8px 16px;
  background: white;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-small);
  color: var(--text-secondary);
  font-size: var(--font-size-base);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.btn-secondary:hover {
  background: var(--content-bg);
  border-color: var(--primary-color);
  color: var(--primary-color);
}
```

---

### PRD 章节

```css
.prd-sections {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.prd-section {
  background: var(--card-bg);
  border-radius: var(--border-radius);
  border: 1px solid var(--card-border);
  overflow: hidden;
}

.section-title {
  padding: var(--spacing-md) var(--spacing-lg);
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
  background: var(--content-bg);
  cursor: pointer;
  user-select: none;
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  transition: background var(--transition-fast);
}

.section-title:hover {
  background: #F3F4F6;
}

.collapse-icon {
  font-size: 12px;
  color: var(--text-secondary);
  transition: transform var(--transition-fast);
}

.section-content {
  padding: var(--spacing-lg);
  animation: fadeIn var(--transition-normal);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.section-content h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-top: var(--spacing-lg);
  margin-bottom: var(--spacing-sm);
}

.section-content h3:first-child {
  margin-top: 0;
}

.section-content p {
  color: var(--text-secondary);
  line-height: 1.8;
  margin-bottom: var(--spacing-md);
}

.section-content ul,
.section-content ol {
  margin-left: 20px;
  color: var(--text-secondary);
}

.section-content li {
  margin-bottom: var(--spacing-sm);
  line-height: 1.8;
}

.content-table {
  width: 100%;
  border-collapse: collapse;
  margin: var(--spacing-md) 0;
}

.content-table th {
  background: var(--content-bg);
  padding: 10px 12px;
  text-align: left;
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 2px solid var(--border-color);
}

.content-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-secondary);
}

.content-table tr:last-child td {
  border-bottom: none;
}
```

---

## 特殊内容处理

### 1. 表格渲染

**Markdown 表格**：
```markdown
| 指标 | 当前值 | 目标值 |
|------|--------|--------|
| NPS | - | ≥ 50 |
```

**HTML 渲染**：
```html
<table class="content-table">
  <thead>
    <tr><th>指标</th><th>当前值</th><th>目标值</th></tr>
  </thead>
  <tbody>
    <tr><td>NPS</td><td>-</td><td>≥ 50</td></tr>
  </tbody>
</table>
```

---

### 2. 代码块渲染

**Markdown 代码块**：
````markdown
```json
{
  "id": "string",
  "name": "string"
}
```
````

**HTML 渲染**：
```html
<pre class="code-block"><code class="language-json">{
  "id": "string",
  "name": "string"
}</code></pre>
```

**CSS 样式**：
```css
.code-block {
  background: #F9FAFB;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-small);
  padding: var(--spacing-md);
  overflow-x: auto;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 13px;
  line-height: 1.6;
}
```

---

### 3. 列表渲染

**Markdown 列表**：
```markdown
**P0（必须有）**：
1. 功能1
2. 功能2

**P1（重要）**：
3. 功能3
```

**HTML 渲染**：
```html
<h3>P0（必须有）</h3>
<ol class="feature-list priority-p0">
  <li>功能1</li>
  <li>功能2</li>
</ol>

<h3>P1（重要）</h3>
<ol class="feature-list priority-p1" start="3">
  <li>功能3</li>
</ol>
```

**CSS 样式**：
```css
.feature-list.priority-p0 li::marker {
  color: var(--danger-color);
  font-weight: 700;
}

.feature-list.priority-p1 li::marker {
  color: var(--warning-color);
  font-weight: 600;
}
```

---

## 导航优化

### 章节目录（可选）

**在页面右侧显示章节目录**：

```html
<div class="prd-toc">
  <h3>目录</h3>
  <ul>
    <li><a href="#section-1">1. 背景与问题</a></li>
    <li><a href="#section-2">2. 目标与成功指标</a></li>
    <!-- 重复16次 -->
  </ul>
</div>
```

**CSS 样式**：
```css
.prd-toc {
  position: fixed;
  right: 32px;
  top: 100px;
  width: 200px;
  background: var(--card-bg);
  border-radius: var(--border-radius);
  padding: var(--spacing-md);
  border: 1px solid var(--card-border);
  box-shadow: var(--card-shadow);
}

.prd-toc h3 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: var(--spacing-sm);
}

.prd-toc ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.prd-toc li {
  margin-bottom: var(--spacing-xs);
}

.prd-toc a {
  display: block;
  padding: 6px 8px;
  color: var(--text-secondary);
  text-decoration: none;
  border-radius: var(--border-radius-small);
  font-size: 13px;
  transition: background var(--transition-fast);
}

.prd-toc a:hover {
  background: var(--content-bg);
  color: var(--primary-color);
}

.prd-toc a.active {
  background: var(--primary-light);
  color: var(--primary-color);
  font-weight: 600;
}
```

---

## 打印优化

### 打印样式

```css
@media print {
  .sidebar,
  .prd-controls,
  .prd-toc {
    display: none;
  }
  
  .main-content {
    margin-left: 0;
    padding: 0;
  }
  
  .prd-section {
    page-break-inside: avoid;
    border: none;
    box-shadow: none;
  }
  
  .section-content {
    display: block !important;
  }
  
  .collapse-icon {
    display: none;
  }
}
```

---

_PRD 是决策的基础，必须清晰、可执行、可验证。_
