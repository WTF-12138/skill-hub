# Dashboard 页面规范

## 页面ID
`p-dashboard`

## 页面名称
Dashboard

## 导航分组
概览

---

## 页面结构

```
┌─────────────────────────────────────────────────┐
│  {项目名} - 产品需求文档                        │
├─────────────────────────────────────────────────┤
│  📊 关键指标（4个统计卡片）                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────│
│  │ 方案选择 │ │ PRD章节  │ │ 原型页面 │ │ 图表│
│  │ 方案B    │ │ 16/16    │ │ 8页      │ │ 3张 │
│  │ 平衡方案 │ │ 完整     │ │ 已完成   │ │ 已完│
│  └──────────┘ └──────────┘ └──────────┘ └─────│
├─────────────────────────────────────────────────┤
│  📅 项目里程碑（时间线）                        │
│  ● 阶段1 需求澄清 ✅ 2026-05-08                │
│  ● 阶段2 方案设计 ✅ 2026-05-09                │
│  ● 阶段3 PRD输出  ✅ 2026-05-10                │
│  ● 阶段4 原型生成 ✅ 2026-05-11                │
│  ● 阶段5 交接准备 ⏳ 进行中                    │
├─────────────────────────────────────────────────┤
│  🎯 核心决策点                                  │
│  方案选择：方案B（平衡方案）                    │
│  理由：速度与体验平衡，适合当前团队能力        │
│  关键假设：用户熟悉类似产品，无需新手引导      │
├─────────────────────────────────────────────────┤
│  📦 产出物清单（表格）                          │
│  序号 | 产出物 | 状态 | 本地路径 | 部署链接   │
│  1    | 需求澄清 | ✅ | requirements.md | 🔗 │
│  2    | 方案设计 | ✅ | solution.md | 🔗     │
│  3    | PRD文档 | ✅ | prd/PRD-v1.0.md | 🔗 │
│  4    | 产品原型 | ✅ | prototypes/ | 🔗     │
│  5    | 产品结构图 | ✅ | diagrams/产品结构图.png | 🔗 │
│  6    | 产品流程图 | ✅ | diagrams/产品流程图.png | 🔗 │
│  7    | 页面关系图 | ✅ | diagrams/页面关系图.png | 🔗 │
├─────────────────────────────────────────────────┤
│  ⚠️ 待确认项（如有）                            │
│  - [ ] 文件存储上限是10GB还是50GB？             │
│  - [ ] 是否需要支持第三方登录（微信/钉钉）？   │
└─────────────────────────────────────────────────┘
```

---

## 数据来源

### 1. 关键指标（4个统计卡片）

**数据来源**：根据项目阶段动态调整

| 项目阶段 | 卡片1 | 卡片2 | 卡片3 | 卡片4 |
|---------|-------|-------|-------|-------|
| 需求澄清阶段 | 澄清问题数 | 关键假设数 | 用户场景数 | 竞品数量 |
| 方案设计阶段 | 可选方案数 | 选定方案 | 功能范围 | 开发周期 |
| PRD输出阶段 | PRD章节数 | 验收标准数 | 页面数量 | 非目标数 |
| 原型生成阶段 | 原型页面数 | 截图数量 | 交互流程数 | 图表数量 |
| 交接阶段 | 交接材料数 | 待确认项数 | 后续迭代数 | 风险数量 |

**示例数据**：
```json
{
  "kpi_cards": [
    {
      "title": "方案选择",
      "value": "方案B",
      "subtitle": "平衡方案",
      "icon": "📋"
    },
    {
      "title": "PRD章节",
      "value": "16/16",
      "subtitle": "完整",
      "icon": "📄"
    },
    {
      "title": "原型页面",
      "value": "8页",
      "subtitle": "已完成",
      "icon": "🎨"
    },
    {
      "title": "图表",
      "value": "3张",
      "subtitle": "已完成",
      "icon": "📊"
    }
  ]
}
```

---

### 2. 项目里程碑（时间线）

**数据来源**：`project_timeline`

**示例数据**：
```json
{
  "project_timeline": [
    {
      "stage": "阶段1 需求澄清",
      "status": "completed",
      "date": "2026-05-08"
    },
    {
      "stage": "阶段2 方案设计",
      "status": "completed",
      "date": "2026-05-09"
    },
    {
      "stage": "阶段3 PRD输出",
      "status": "completed",
      "date": "2026-05-10"
    },
    {
      "stage": "阶段4 原型生成",
      "status": "completed",
      "date": "2026-05-11"
    },
    {
      "stage": "阶段5 交接准备",
      "status": "in_progress",
      "date": "进行中"
    }
  ]
}
```

**状态映射**：
- `completed` → ✅ 绿色圆点
- `in_progress` → ⏳ 黄色圆点
- `pending` → ⭕ 灰色圆点

---

### 3. 核心决策点

**数据来源**：`core_decisions`

**示例数据**：
```json
{
  "core_decisions": {
    "solution_choice": "方案B（平衡方案）",
    "reason": "速度与体验平衡，适合当前团队能力",
    "key_assumptions": [
      "用户熟悉类似产品，无需新手引导",
      "文件上传量每天 < 100个",
      "服务器成本在预算范围内"
    ]
  }
}
```

---

### 4. 产出物清单（表格）

**数据来源**：`deliverables`

**示例数据**：
```json
{
  "deliverables": [
    {
      "id": 1,
      "name": "需求澄清",
      "status": "completed",
      "local_path": "requirements.md",
      "deploy_url": "https://example.com/requirements"
    },
    {
      "id": 2,
      "name": "方案设计",
      "status": "completed",
      "local_path": "solution.md",
      "deploy_url": "https://example.com/solution"
    },
    {
      "id": 3,
      "name": "PRD文档",
      "status": "completed",
      "local_path": "prd/PRD-v1.0.md",
      "deploy_url": "https://example.com/prd"
    },
    {
      "id": 4,
      "name": "产品原型",
      "status": "completed",
      "local_path": "prototypes/",
      "deploy_url": "https://example.com/prototypes"
    },
    {
      "id": 5,
      "name": "产品结构图",
      "status": "completed",
      "local_path": "diagrams/产品结构图.png",
      "deploy_url": "https://example.com/diagrams/structure.png"
    }
  ]
}
```

**状态映射**：
- `completed` → ✅ 绿色徽章
- `in_progress` → ⏳ 黄色徽章
- `pending` → ⭕ 灰色徽章

---

### 5. 待确认项（如有）

**数据来源**：`pending_confirmations`

**示例数据**：
```json
{
  "pending_confirmations": [
    "文件存储上限是10GB还是50GB？",
    "是否需要支持第三方登录（微信/钉钉）？",
    "是否需要移动端适配？"
  ]
}
```

---

## HTML结构

```html
<section id="p-dashboard" class="page-section">
  <!-- 页面标题 -->
  <h1 class="page-title">{项目名} - 产品需求文档</h1>
  
  <!-- 关键指标 -->
  <div class="kpi-section">
    <h2>📊 关键指标</h2>
    <div class="kpi-grid">
      <!-- 4个统计卡片 -->
      <div class="kpi-card">
        <div class="kpi-icon">📋</div>
        <div class="kpi-value">方案B</div>
        <div class="kpi-label">方案选择</div>
        <div class="kpi-subtitle">平衡方案</div>
      </div>
      <!-- 重复3次 -->
    </div>
  </div>
  
  <!-- 项目里程碑 -->
  <div class="timeline-section">
    <h2>📅 项目里程碑</h2>
    <div class="timeline">
      <div class="timeline-item completed">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="timeline-stage">阶段1 需求澄清</div>
          <div class="timeline-date">2026-05-08</div>
        </div>
      </div>
      <!-- 重复5次 -->
    </div>
  </div>
  
  <!-- 核心决策点 -->
  <div class="decision-section">
    <h2>🎯 核心决策点</h2>
    <div class="decision-card">
      <div class="decision-item">
        <strong>方案选择：</strong>方案B（平衡方案）
      </div>
      <div class="decision-item">
        <strong>理由：</strong>速度与体验平衡，适合当前团队能力
      </div>
      <div class="decision-item">
        <strong>关键假设：</strong>
        <ul>
          <li>用户熟悉类似产品，无需新手引导</li>
          <li>文件上传量每天 < 100个</li>
        </ul>
      </div>
    </div>
  </div>
  
  <!-- 产出物清单 -->
  <div class="deliverables-section">
    <h2>📦 产出物清单</h2>
    <table class="deliverables-table">
      <thead>
        <tr>
          <th>序号</th>
          <th>产出物</th>
          <th>状态</th>
          <th>本地路径</th>
          <th>部署链接</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>1</td>
          <td>需求澄清</td>
          <td><span class="badge-completed">✅ 已完成</span></td>
          <td><code>requirements.md</code></td>
          <td><a href="https://example.com/requirements" target="_blank">🔗 查看</a></td>
        </tr>
        <!-- 重复N次 -->
      </tbody>
    </table>
  </div>
  
  <!-- 待确认项 -->
  <div class="pending-section">
    <h2>⚠️ 待确认项</h2>
    <ul class="pending-list">
      <li>
        <input type="checkbox" disabled>
        <span>文件存储上限是10GB还是50GB？</span>
      </li>
      <!-- 重复N次 -->
    </ul>
  </div>
</section>
```

---

## CSS样式

### 关键指标卡片

```css
.kpi-section {
  margin-bottom: 32px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.kpi-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  text-align: center;
  transition: transform 0.2s;
}

.kpi-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.12);
}

.kpi-icon {
  font-size: 32px;
  margin-bottom: 12px;
}

.kpi-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 8px;
}

.kpi-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.kpi-subtitle {
  font-size: 12px;
  color: #999;
}
```

### 时间线

```css
.timeline {
  position: relative;
  padding-left: 32px;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 8px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #E5E7EB;
}

.timeline-item {
  position: relative;
  margin-bottom: 24px;
}

.timeline-dot {
  position: absolute;
  left: -28px;
  top: 4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #D1D5DB;
  border: 3px solid white;
  box-shadow: 0 0 0 2px #E5E7EB;
}

.timeline-item.completed .timeline-dot {
  background: #10B981;
  box-shadow: 0 0 0 2px #D1FAE5;
}

.timeline-item.in_progress .timeline-dot {
  background: #F59E0B;
  box-shadow: 0 0 0 2px #FEF3C7;
}

.timeline-stage {
  font-weight: 600;
  color: #1F2937;
  margin-bottom: 4px;
}

.timeline-date {
  font-size: 14px;
  color: #6B7280;
}
```

### 产出物表格

```css
.deliverables-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
}

.deliverables-table th {
  background: #F9FAFB;
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 2px solid #E5E7EB;
}

.deliverables-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #F3F4F6;
}

.deliverables-table tr:last-child td {
  border-bottom: none;
}

.badge-completed {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  background: #D1FAE5;
  color: #065F46;
  font-size: 12px;
  font-weight: 600;
}

.badge-in-progress {
  background: #FEF3C7;
  color: #92400E;
}

.badge-pending {
  background: #F3F4F6;
  color: #6B7280;
}
```

---

## 响应式设计

```css
@media (max-width: 768px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}
```

---

_Dashboard 是决策平台的入口，必须一眼看清项目状态。_
