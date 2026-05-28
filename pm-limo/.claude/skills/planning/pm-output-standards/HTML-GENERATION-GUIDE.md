# HTML 聚合页生成指南

## 📖 概述

本指南说明如何使用模板 + 数据分离的方式生成符合规范的 HTML 聚合页。

**核心理念**：模板（固定）+ 数据（变化）= 最终 HTML

---

## 🗂️ 文件结构

```
skills/pm-output-standards/
├── HTML-GENERATION-GUIDE.md     # 本文件（生成指南）
├── report/
│   ├── SPEC.md                  # 7 页面规范（必读）
│   ├── layouts/
│   │   └── sidebar-nav.html     # 主布局模板 ⭐
│   ├── pages/
│   │   ├── dashboard.html       # 7 个页面模板 ⭐
│   │   ├── requirements.html
│   │   ├── solution.html
│   │   ├── prd.html
│   │   ├── prototypes.html
│   │   ├── diagrams.html
│   │   └── handoff.html
│   └── themes/
│       └── product-blue.css     # 飞书风格主题 ⭐
└── scripts/
    └── generate_report.py       # 生成器脚本 ⭐
```

---

## 🚀 快速开始

### Step 1: 复制模板到项目目录

```bash
# 在项目目录下创建模板结构
mkdir -p templates/layouts templates/pages templates/themes scripts

# 复制模板文件
cp skills/pm-output-standards/report/layouts/sidebar-nav.html templates/layouts/
cp skills/pm-output-standards/report/pages/*.html templates/pages/
cp skills/pm-output-standards/report/themes/product-blue.css templates/themes/
cp skills/pm-output-standards/scripts/generate_report.py scripts/
```

---

### Step 2: 准备项目数据（data.json）

创建 `data.json`，包含以下必需字段：

```json
{
  "project_name": "ProductName",
  "project_name_cn": "产品中文名",
  "project_date": "2026-05-14",
  "pm_name": "李默的助手",
  
  "kpi_cards": [
    {
      "icon": "📋",
      "title": "方案选择",
      "value": "方案B",
      "subtitle": "平衡方案"
    }
  ],
  
  "project_timeline": [
    {
      "stage": "阶段1 需求澄清",
      "status": "completed",
      "date": "2026-05-08"
    }
  ],
  
  "core_decisions": {
    "solution_choice": "方案B（平衡方案）",
    "reason": "速度与体验平衡",
    "key_assumptions": ["假设1", "假设2"]
  },
  
  "deliverables": [
    {
      "id": 1,
      "name": "需求澄清",
      "status": "completed",
      "local_path": "requirements.md"
    }
  ],
  
  "pending_confirmations": [
    "待确认项1",
    "待确认项2"
  ]
}
```

**完整 DataSchema**：参见 `scripts/generate_report.py` 的注释

---

### Step 3: 生成 HTML

```bash
python3 scripts/generate_report.py
```

**输出**：
- `report.html`（最终聚合页）
- 文件大小：~100-150 KB

---

## 📝 数据字段说明

### 必需字段

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| `project_name` | string | 项目英文名 | "ContextReminder" |
| `project_name_cn` | string | 项目中文名 | "场景触发式智能提醒工具" |
| `project_date` | string | 项目日期 | "2026-05-14" |
| `pm_name` | string | 产品经理姓名 | "李默的助手" |
| `kpi_cards` | array | 统计卡片（4个）| 见下方 |
| `project_timeline` | array | 项目里程碑 | 见下方 |
| `core_decisions` | object | 核心决策点 | 见下方 |
| `deliverables` | array | 产出物清单 | 见下方 |

### 可选字段

| 字段 | 类型 | 说明 |
|------|------|------|
| `pending_confirmations` | array | 待确认项 |
| `prototype_pages` | array | 原型页面列表 |
| `diagrams` | array | 图表列表 |

---

## 🎨 自定义主题

### 使用内置主题

```bash
python3 scripts/generate_report.py --theme product-blue
python3 scripts/generate_report.py --theme minimalist
```

### 创建自定义主题

1. 复制 `themes/product-blue.css` 为 `themes/custom.css`
2. 修改 CSS 变量：
```css
:root {
  --primary-color: #3B82F6;  /* 改为你的主色 */
  --sidebar-bg: linear-gradient(180deg, #0B1220 0%, #111827 100%);
  /* ... 修改其他变量 */
}
```
3. 使用自定义主题：
```bash
python3 scripts/generate_report.py --theme custom
```

---

## 🔧 修改模板

### 修改布局

**文件**：`templates/layouts/sidebar-nav.html`

**常见修改**：
- 侧边栏宽度：修改 `--sidebar-width: 220px;`
- 导航分组：修改 `.nav-group` 部分
- Logo：修改 `.sidebar-logo` 部分

### 修改页面内容

**文件**：`templates/pages/dashboard.html` 等

**示例**：添加新的统计卡片
```html
<div class="kpi-card">
  <div class="kpi-icon">🎯</div>
  <div class="kpi-content">
    <div class="kpi-label">新指标</div>
    <div class="kpi-value">{{ new_metric }}</div>
    <div class="kpi-subtitle">描述</div>
  </div>
</div>
```

### 修改样式

**文件**：`templates/themes/product-blue.css`

**示例**：修改卡片阴影
```css
.kpi-card {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);  /* 改为你想要的阴影 */
}
```

---

## 📋 生成器工作原理

### 核心流程

```python
# 1. 读取项目数据
data = json.load(open('data.json'))

# 2. 读取 Markdown 文档并转换为 HTML
data['requirements_content'] = markdown_to_html('requirements.md')
data['solution_content'] = markdown_to_html('solution.md')
data['prd_content'] = markdown_to_html('prd/PRD-v1.0.md')

# 3. 加载模板引擎
env = Environment(loader=FileSystemLoader('templates/'))

# 4. 渲染各个页面
pages_html = ""
for template_name in page_templates:
    template = env.get_template(template_name)
    pages_html += template.render(data)

# 5. 渲染主布局
layout_template = env.get_template('layouts/sidebar-nav.html')
data['content'] = pages_html
final_html = layout_template.render(data)

# 6. 写入输出文件
with open('report.html', 'w') as f:
    f.write(final_html)
```

---

## ⚠️ 常见问题

### Q1: 模板路径找不到？

**问题**：`jinja2.exceptions.TemplateNotFound: layouts/sidebar-nav.html`

**解决**：
```bash
# 确认模板文件存在
ls templates/layouts/sidebar-nav.html

# 确认当前目录
pwd
```

### Q2: CSS 样式未生效？

**问题**：页面显示但样式错误

**解决**：
```html
<!-- 检查 HTML 中的 CSS 路径 -->
<link rel="stylesheet" href="templates/themes/product-blue.css">

<!-- 确认相对路径正确 -->
```

### Q3: Markdown 未转换为 HTML？

**问题**：页面显示 Markdown 源码

**解决**：
```python
# 确认已安装 markdown 库
pip install markdown

# 检查转换代码
html = markdown.markdown(content, extensions=['tables', 'fenced_code'])
```

### Q4: Jinja2 变量未替换？

**问题**：页面显示 `{{ project_name }}`

**解决**：
```python
# 检查数据是否传递
print(data)

# 检查模板渲染
html = template.render(data)  # 确保传递了 data
```

---

## 📚 完整示例

参见实际项目：
```
prototypes/context-reminder-research-20260514/
├── report.html                  ✅ 生成的聚合页
├── templates/                   ✅ 模板文件
├── scripts/generate-report.py   ✅ 生成器
└── data.json                    ✅ 项目数据
```

---

## 🎯 最佳实践

### 1. 先复制模板，再修改

❌ **错误做法**：直接修改 Skill 中的模板
✅ **正确做法**：复制到项目目录，再按需修改

### 2. 数据与模板分离

❌ **错误做法**：在模板中硬编码数据
✅ **正确做法**：所有数据都从 `data.json` 读取

### 3. 使用 Jinja2 模板引擎

❌ **错误做法**：字符串拼接 HTML
✅ **正确做法**：使用 Jinja2 的 `{{ }}` 和 `{% %}` 语法

### 4. 保持模板简洁

❌ **错误做法**：在模板中写复杂逻辑
✅ **正确做法**：逻辑在生成器中处理，模板只负责展示

---

## 🚀 进阶用法

### 1. 多项目管理

```bash
# 为每个项目创建独立目录
mkdir -p projects/project-a projects/project-b

# 共享模板
ln -s ../../templates projects/project-a/templates
ln -s ../../templates projects/project-b/templates

# 各自的数据
cp data.json projects/project-a/
cp data.json projects/project-b/
```

### 2. 自动化脚本

```bash
#!/bin/bash
# auto-generate.sh

# 生成数据
python3 scripts/generate-data.py

# 生成 HTML
python3 scripts/generate-report.py

# 打开预览
open report.html
```

### 3. 持续集成

```yaml
# .github/workflows/generate-report.yml
name: Generate Report
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Generate HTML
        run: python3 scripts/generate-report.py
      - name: Upload artifact
        uses: actions/upload-artifact@v2
        with:
          name: report
          path: report.html
```

---

_模板化即标准化，自动化即效率化。_ 🎯
