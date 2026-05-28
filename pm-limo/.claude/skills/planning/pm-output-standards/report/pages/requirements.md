# 需求分析页面规范

## 页面ID
`p-requirements`

## 页面名称
需求分析

## 导航分组
分析

---

## 页面结构

```
┌─────────────────────────────────────────────────┐
│  需求分析                                        │
├─────────────────────────────────────────────────┤
│  👥 目标用户                                    │
│  中小企业运营经理（10-50人团队）                │
│  - 年龄：28-45岁                                │
│  - 技能：熟悉Excel，不懂编程                    │
│  - 痛点：手动整理报表耗时2小时，错误率15%       │
├─────────────────────────────────────────────────┤
│  📋 使用场景                                    │
│  1. 每周一上午查看上周销售数据                  │
│  2. 每月生成月度报告                            │
│  3. 临时查询某个产品的销售趋势                  │
├─────────────────────────────────────────────────┤
│  💡 核心痛点                                    │
│  1. 手动整理报表需要2小时，错误率15%            │
│  2. 数据分散在多个系统，需要逐个导出            │
│  3. 无法实时查看数据，只能等IT部门处理          │
├─────────────────────────────────────────────────┤
│  🔍 关键假设                                    │
│  1. 用户每周需要生成5-10份报表                  │
│  2. 用户熟悉Excel，可以理解数据透视表           │
│  3. 数据源已经标准化，无需清洗                  │
├─────────────────────────────────────────────────┤
│  🏆 竞品分析（如有）                            │
│  ┌─────────────────────────────────────────┐   │
│  │ Notion                                  │   │
│  │ 功能：知识库+数据库+协作                │   │
│  │ 优点：灵活、美观、易用                  │   │
│  │ 缺点：学习曲线陡峭、价格较高            │   │
│  │ 定价：$10/月/人                         │   │
│  └─────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────┐   │
│  │ Airtable                                │   │
│  │ 功能：数据库+自动化+协作                │   │
│  │ 优点：强大、灵活、API丰富               │   │
│  │ 缺点：复杂、价格较高                    │   │
│  │ 定价：$20/月/人                         │   │
│  └─────────────────────────────────────────┘   │
├─────────────────────────────────────────────────┤
│  🎨 UI/UX 分析（如有）                          │
│  风格：Minimalist + Modern                      │
│  主色调：#059669（绿色）                        │
│  背景色：#FFFFFF（白色）                        │
│  布局：侧边栏 240px 宽 + 主内容区              │
└─────────────────────────────────────────────────┘
```

---

## 数据来源

### 1. 目标用户

**数据来源**：`requirements.target_users`

**示例数据**：
```json
{
  "target_users": "中小企业运营经理（10-50人团队）",
  "demographics": {
    "age": "28-45岁",
    "skills": "熟悉Excel，不懂编程",
    "pain_points": "手动整理报表耗时2小时，错误率15%"
  }
}
```

---

### 2. 使用场景

**数据来源**：`requirements.use_cases`

**示例数据**：
```json
{
  "use_cases": [
    "每周一上午查看上周销售数据",
    "每月生成月度报告",
    "临时查询某个产品的销售趋势"
  ]
}
```

---

### 3. 核心痛点

**数据来源**：`requirements.pain_points`

**示例数据**：
```json
{
  "pain_points": [
    "手动整理报表需要2小时，错误率15%",
    "数据分散在多个系统，需要逐个导出",
    "无法实时查看数据，只能等IT部门处理"
  ]
}
```

---

### 4. 关键假设

**数据来源**：`requirements.key_assumptions`

**示例数据**：
```json
{
  "key_assumptions": [
    "用户每周需要生成5-10份报表",
    "用户熟悉Excel，可以理解数据透视表",
    "数据源已经标准化，无需清洗"
  ]
}
```

---

### 5. 竞品分析（如有）

**数据来源**：`requirements.competitors`

**示例数据**：
```json
{
  "competitors": [
    {
      "name": "Notion",
      "features": ["知识库", "数据库", "协作"],
      "pros": ["灵活", "美观", "易用"],
      "cons": ["学习曲线陡峭", "价格较高"],
      "pricing": "$10/月/人"
    },
    {
      "name": "Airtable",
      "features": ["数据库", "自动化", "协作"],
      "pros": ["强大", "灵活", "API丰富"],
      "cons": ["复杂", "价格较高"],
      "pricing": "$20/月/人"
    }
  ]
}
```

---

### 6. UI/UX 分析（如有）

**数据来源**：`requirements.ui_analysis`

**示例数据**：
```json
{
  "ui_analysis": {
    "enabled": true,
    "style": "Minimalist + Modern",
    "colors": {
      "primary": "#059669",
      "background": "#FFFFFF"
    },
    "layout": "侧边栏：240px 宽 + 主内容区"
  }
}
```

---

## HTML结构

```html
<section id="p-requirements" class="page-section">
  <h1 class="page-title">需求分析</h1>
  
  <!-- 目标用户 -->
  <div class="content-card">
    <h2>👥 目标用户</h2>
    <p class="target-user-desc">中小企业运营经理（10-50人团队）</p>
    <ul class="user-details">
      <li><strong>年龄：</strong>28-45岁</li>
      <li><strong>技能：</strong>熟悉Excel，不懂编程</li>
      <li><strong>痛点：</strong>手动整理报表耗时2小时，错误率15%</li>
    </ul>
  </div>
  
  <!-- 使用场景 -->
  <div class="content-card">
    <h2>📋 使用场景</h2>
    <ol class="use-cases-list">
      <li>每周一上午查看上周销售数据</li>
      <li>每月生成月度报告</li>
      <li>临时查询某个产品的销售趋势</li>
    </ol>
  </div>
  
  <!-- 核心痛点 -->
  <div class="content-card">
    <h2>💡 核心痛点</h2>
    <ol class="pain-points-list">
      <li>手动整理报表需要2小时，错误率15%</li>
      <li>数据分散在多个系统，需要逐个导出</li>
      <li>无法实时查看数据，只能等IT部门处理</li>
    </ol>
  </div>
  
  <!-- 关键假设 -->
  <div class="content-card">
    <h2>🔍 关键假设</h2>
    <ol class="assumptions-list">
      <li>用户每周需要生成5-10份报表</li>
      <li>用户熟悉Excel，可以理解数据透视表</li>
      <li>数据源已经标准化，无需清洗</li>
    </ol>
  </div>
  
  <!-- 竞品分析 -->
  <div class="content-card">
    <h2>🏆 竞品分析</h2>
    <div class="competitors-grid">
      <!-- 竞品卡片 -->
      <div class="competitor-card">
        <h3 class="competitor-name">Notion</h3>
        <div class="competitor-section">
          <strong>功能：</strong>
          <span class="feature-tags">
            <span class="tag">知识库</span>
            <span class="tag">数据库</span>
            <span class="tag">协作</span>
          </span>
        </div>
        <div class="competitor-section">
          <strong>优点：</strong>
          <ul>
            <li>灵活</li>
            <li>美观</li>
            <li>易用</li>
          </ul>
        </div>
        <div class="competitor-section">
          <strong>缺点：</strong>
          <ul>
            <li>学习曲线陡峭</li>
            <li>价格较高</li>
          </ul>
        </div>
        <div class="competitor-pricing">
          <strong>定价：</strong>$10/月/人
        </div>
      </div>
      <!-- 重复N次 -->
    </div>
  </div>
  
  <!-- UI/UX 分析 -->
  <div class="content-card">
    <h2>🎨 UI/UX 分析</h2>
    <div class="ui-analysis">
      <div class="ui-item">
        <strong>风格：</strong>Minimalist + Modern
      </div>
      <div class="ui-item">
        <strong>主色调：</strong>
        <span class="color-swatch" style="background: #059669;"></span>
        #059669（绿色）
      </div>
      <div class="ui-item">
        <strong>背景色：</strong>
        <span class="color-swatch" style="background: #FFFFFF; border: 1px solid #E5E7EB;"></span>
        #FFFFFF（白色）
      </div>
      <div class="ui-item">
        <strong>布局：</strong>侧边栏 240px 宽 + 主内容区
      </div>
    </div>
  </div>
</section>
```

---

## CSS样式

### 竞品卡片

```css
.competitors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.competitor-card {
  background: #F9FAFB;
  border-radius: 8px;
  padding: 20px;
  border: 1px solid #E5E7EB;
}

.competitor-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 12px;
}

.competitor-section {
  margin-bottom: 12px;
}

.feature-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.tag {
  display: inline-block;
  padding: 4px 12px;
  background: white;
  border-radius: 12px;
  font-size: 12px;
  color: #374151;
  border: 1px solid #E5E7EB;
}

.competitor-pricing {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #E5E7EB;
  font-size: 16px;
  font-weight: 600;
  color: var(--primary-color);
}
```

### UI分析

```css
.ui-analysis {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ui-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-swatch {
  display: inline-block;
  width: 24px;
  height: 24px;
  border-radius: 4px;
}
```

---

_需求分析是产品决策的起点，必须具体、可验证。_
