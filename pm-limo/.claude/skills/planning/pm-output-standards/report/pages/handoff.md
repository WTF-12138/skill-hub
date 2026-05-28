# 交接清单页面规范

## 页面ID
`p-handoff`

## 页面名称
交接清单

## 导航分组
交接

---

## 页面结构

```
┌─────────────────────────────────────────────────┐
│  交接清单                                        │
├─────────────────────────────────────────────────┤
│  🎨 给设计师                                    │
│  ☐ 阅读 PRD 的"页面结构与交互"章节             │
│  ☐ 阅读原型说明文档（prototypes/README.md）    │
│  ☐ 参考 UI 风格分析（如有）                     │
│  ☐ 设计稿完成后，提交给工程师评审              │
├─────────────────────────────────────────────────┤
│  💻 给工程师                                    │
│  ☐ 阅读 PRD 的"验收标准"章节                   │
│  ☐ 阅读 PRD 的"数据模型与流转"章节             │
│  ☐ 阅读 PRD 的"技术架构建议"章节               │
│  ☐ 开发前与产品经理对齐接口设计                │
├─────────────────────────────────────────────────┤
│  👥 给产品团队                                  │
│  ☐ 阅读完整 PRD                                │
│  ☐ 确认商业目标对齐                            │
│  ☐ 确认成功指标合理                            │
└─────────────────────────────────────────────────┘
```

---

## 数据来源

### 交接清单

**数据来源**：`handoff`

**示例数据**：
```json
{
  "handoff": {
    "for_designers": [
      "阅读 PRD 的"页面结构与交互"章节",
      "阅读原型说明文档（prototypes/README.md）",
      "参考 UI 风格分析（如有）",
      "设计稿完成后，提交给工程师评审"
    ],
    "for_engineers": [
      "阅读 PRD 的"验收标准"章节",
      "阅读 PRD 的"数据模型与流转"章节",
      "阅读 PRD 的"技术架构建议"章节",
      "开发前与产品经理对齐接口设计"
    ],
    "for_product_team": [
      "阅读完整 PRD",
      "确认商业目标对齐",
      "确认成功指标合理"
    ]
  }
}
```

---

## HTML结构

```html
<section id="p-handoff" class="page-section">
  <h1 class="page-title">交接清单</h1>
  
  <p class="page-intro">
    以下是给设计师、工程师和产品团队的交接清单。完成这些步骤后，即可开始后续工作。
  </p>
  
  <!-- 给设计师 -->
  <div class="handoff-card">
    <h2 class="handoff-title">🎨 给设计师</h2>
    <ul class="checklist">
      <li>
        <input type="checkbox" id="designer-1">
        <label for="designer-1">阅读 PRD 的"页面结构与交互"章节</label>
      </li>
      <li>
        <input type="checkbox" id="designer-2">
        <label for="designer-2">阅读原型说明文档（<a href="#p-prototypes">prototypes/README.md</a>）</label>
      </li>
      <li>
        <input type="checkbox" id="designer-3">
        <label for="designer-3">参考 UI 风格分析（如有）</label>
      </li>
      <li>
        <input type="checkbox" id="designer-4">
        <label for="designer-4">设计稿完成后，提交给工程师评审</label>
      </li>
    </ul>
    
    <div class="handoff-actions">
      <button class="btn-primary" onclick="alert('已标记为完成！')">
        ✅ 标记为完成
      </button>
      <button class="btn-secondary" onclick="window.location.href='#p-prd'">
        📄 查看 PRD
      </button>
      <button class="btn-secondary" onclick="window.location.href='#p-prototypes'">
        🎨 查看原型
      </button>
    </div>
  </div>
  
  <!-- 给工程师 -->
  <div class="handoff-card">
    <h2 class="handoff-title">💻 给工程师</h2>
    <ul class="checklist">
      <li>
        <input type="checkbox" id="engineer-1">
        <label for="engineer-1">阅读 PRD 的"验收标准"章节</label>
      </li>
      <li>
        <input type="checkbox" id="engineer-2">
        <label for="engineer-2">阅读 PRD 的"数据模型与流转"章节</label>
      </li>
      <li>
        <input type="checkbox" id="engineer-3">
        <label for="engineer-3">阅读 PRD 的"技术架构建议"章节</label>
      </li>
      <li>
        <input type="checkbox" id="engineer-4">
        <label for="engineer-4">开发前与产品经理对齐接口设计</label>
      </li>
    </ul>
    
    <div class="handoff-actions">
      <button class="btn-primary" onclick="alert('已标记为完成！')">
        ✅ 标记为完成
      </button>
      <button class="btn-secondary" onclick="window.location.href='#p-prd'">
        📄 查看 PRD
      </button>
      <button class="btn-secondary" onclick="window.location.href='#p-diagrams'">
        📊 查看图表
      </button>
    </div>
  </div>
  
  <!-- 给产品团队 -->
  <div class="handoff-card">
    <h2 class="handoff-title">👥 给产品团队</h2>
    <ul class="checklist">
      <li>
        <input type="checkbox" id="product-1">
        <label for="product-1">阅读完整 PRD</label>
      </li>
      <li>
        <input type="checkbox" id="product-2">
        <label for="product-2">确认商业目标对齐</label>
      </li>
      <li>
        <input type="checkbox" id="product-3">
        <label for="product-3">确认成功指标合理</label>
      </li>
    </ul>
    
    <div class="handoff-actions">
      <button class="btn-primary" onclick="alert('已标记为完成！')">
        ✅ 标记为完成
      </button>
      <button class="btn-secondary" onclick="window.location.href='#p-dashboard'">
        📊 查看 Dashboard
      </button>
      <button class="btn-secondary" onclick="window.location.href='#p-prd'">
        📄 查看 PRD
      </button>
    </div>
  </div>
  
  <!-- 后续迭代建议 -->
  <div class="handoff-card iteration-suggestions">
    <h2 class="handoff-title">🚀 后续迭代建议</h2>
    <ol class="iteration-list">
      <li>
        <strong>V1.1（预计 Q3）</strong>
        <ul>
          <li>新增视频文件上传</li>
          <li>新增文件预览功能</li>
        </ul>
      </li>
      <li>
        <strong>V2.0（预计 Q4）</strong>
        <ul>
          <li>新增版本管理</li>
          <li>新增协作功能</li>
        </ul>
      </li>
    </ol>
  </div>
</section>
```

---

## CSS样式

### 交接卡片

```css
.handoff-card {
  background: var(--card-bg);
  border-radius: var(--border-radius);
  padding: var(--spacing-lg);
  margin-bottom: var(--spacing-lg);
  border: 1px solid var(--card-border);
  box-shadow: var(--card-shadow);
}

.handoff-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: var(--spacing-md);
}
```

---

### 检查清单

```css
.checklist {
  list-style: none;
  margin: 0;
  padding: 0;
}

.checklist li {
  display: flex;
  align-items: flex-start;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) 0;
  border-bottom: 1px solid var(--border-color);
}

.checklist li:last-child {
  border-bottom: none;
}

.checklist input[type="checkbox"] {
  margin-top: 4px;
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.checklist label {
  flex: 1;
  color: var(--text-secondary);
  cursor: pointer;
  line-height: 1.6;
}

.checklist input[type="checkbox"]:checked + label {
  color: var(--text-tertiary);
  text-decoration: line-through;
}

.checklist a {
  color: var(--primary-color);
  text-decoration: none;
}

.checklist a:hover {
  text-decoration: underline;
}
```

---

### 交接操作

```css
.handoff-actions {
  margin-top: var(--spacing-lg);
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}

.btn-primary {
  padding: 10px 20px;
  background: var(--primary-color);
  color: white;
  border: none;
  border-radius: var(--border-radius-small);
  font-size: var(--font-size-base);
  font-weight: 600;
  cursor: pointer;
  transition: background var(--transition-fast);
}

.btn-primary:hover {
  background: var(--primary-hover);
}

.btn-secondary {
  padding: 10px 20px;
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

### 迭代建议

```css
.iteration-suggestions {
  background: linear-gradient(to bottom, #F0F9FF 0%, #FFFFFF 100%);
  border-color: var(--info-border);
}

.iteration-list {
  margin-left: 20px;
  color: var(--text-secondary);
}

.iteration-list li {
  margin-bottom: var(--spacing-md);
  line-height: 1.8;
}

.iteration-list strong {
  color: var(--primary-color);
  font-weight: 600;
}

.iteration-list ul {
  margin-top: var(--spacing-xs);
  margin-left: 20px;
}
```

---

## 交互增强

### 自动保存进度

```javascript
// 监听 checkbox 变化，自动保存进度到 localStorage
document.querySelectorAll('.checklist input[type="checkbox"]').forEach(checkbox => {
  // 加载已保存的状态
  const saved = localStorage.getItem(checkbox.id);
  if (saved === 'true') {
    checkbox.checked = true;
  }
  
  // 监听变化
  checkbox.addEventListener('change', () => {
    localStorage.setItem(checkbox.id, checkbox.checked);
  });
});
```

---

### 进度统计

```javascript
function updateProgress(sectionId) {
  const checkboxes = document.querySelectorAll(`#${sectionId} input[type="checkbox"]`);
  const checked = Array.from(checkboxes).filter(cb => cb.checked).length;
  const total = checkboxes.length;
  const percentage = Math.round((checked / total) * 100);
  
  // 显示进度
  const progressBar = document.getElementById(`progress-${sectionId}`);
  if (progressBar) {
    progressBar.style.width = `${percentage}%`;
    progressBar.textContent = `${percentage}%`;
  }
}
```

---

_交接清单是协作的桥梁，必须清晰、可跟踪、可完成。_
