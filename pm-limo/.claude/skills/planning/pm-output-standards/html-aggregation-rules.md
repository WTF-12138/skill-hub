# HTML 聚合规则

## 核心原则

**目标**：将所有中间产出物（Markdown）聚合为一个可交互的 HTML 页面，并部署为在线可访问链接。

**三个禁止**：
1. ❌ 禁止 Markdown 文件在聊天中不可点击访问
2. ❌ 禁止手动拼接 HTML（必须使用生成器）
3. ❌ 禁止国外 CDN 依赖（必须本地化）

---

## 聚合流程

```
Step 1: 收集中间产出物
  - 需求澄清摘要（requirements.md）
  - 方案设计文档（solution.md）
  - PRD文档（prd/PRD-v1.0.md）
  - 原型说明（prototypes/README.md）
  - 原型HTML（prototypes/*.html）
  - 产品图表（diagrams/*.png）
  - 竞品分析（research/*.md，如有）
  - UI分析（research/ui-analysis-*.md，如有）

Step 2: 解析产出物内容
  - Markdown → JSON（提取章节、表格、列表）
  - HTML → 内嵌iframe
  - PNG → Base64 / 本地路径

Step 3: 生成聚合HTML
  python3 scripts/generate_report.py   --project-dir prototypes/{project-name}-{YYYYMMDD}/   --output output/index.html   --theme product-blue

Step 4: 部署前校验
  python3 scripts/verify-before-deploy.py output/

Step 5: 打包部署
  python3 scripts/deploy_report.py output/

Step 6: 部署后验证
  自动执行 verify-after-deploy

Step 7: 输出可访问链接
  https://xxx.zhaomi.cn/
```

---

## 数据结构（DataSchema）

### 完整数据结构

```python
{
  "project_name": "知识库管理系统",
  "project_date": "2026-05-08",
  "pm_name": "李默的助手",
  
  # Dashboard数据
  "kpi_cards": [
    {
      "title": "方案选择",
      "value": "方案B",
      "subtitle": "平衡方案",
      "icon": "📋"
    }
  ],
  
  "project_timeline": [
    {
      "stage": "阶段1 需求澄清",
      "status": "completed",  # completed / in_progress / pending
      "date": "2026-05-08"
    }
  ],
  
  "core_decisions": {
    "solution_choice": "方案B（平衡方案）",
    "reason": "速度与体验平衡...",
    "key_assumptions": ["假设1", "假设2"]
  },
  
  "deliverables": [
    {
      "id": 1,
      "name": "需求澄清",
      "status": "completed",
      "local_path": "requirements.md",
      "deploy_url": "https://xxx.com/requirements"
    }
  ],
  
  "pending_confirmations": [
    "文件存储上限是10GB还是50GB？"
  ],
  
  # 需求分析页数据
  "requirements": {
    "target_users": "中小企业运营经理（10-50人团队）",
    "use_cases": [
      "每周一上午查看上周销售数据",
      "每月生成月度报告"
    ],
    "pain_points": [
      "手动整理报表需要2小时，错误率15%"
    ],
    "key_assumptions": [
      "假设：用户每周需要生成5-10份报表"
    ],
    "competitors": [
      {
        "name": "Notion",
        "features": ["功能1", "功能2"],
        "pros": ["优点1"],
        "cons": ["缺点1"],
        "pricing": "$10/月"
      }
    ],
    "ui_analysis": {
      "enabled": true,
      "style": "Minimalist + Modern",
      "colors": {
        "primary": "#059669",
        "background": "#FFFFFF"
      },
      "layout": "侧边栏：240px 宽..."
    }
  },
  
  # 方案设计页数据
  "solution": {
    "solution_a": {
      "name": "方案A：最快实现",
      "features": ["功能1", "功能2"],
      "timeline": "2-3周",
      "pros": ["优点1"],
      "cons": ["缺点1"],
      "use_case": "快速试错"
    },
    "solution_b": {
      "name": "方案B：平衡方案",
      "features": ["功能1", "功能2", "功能3"],
      "timeline": "6-8周",
      "pros": ["优点1"],
      "cons": ["缺点1"],
      "use_case": "正式立项",
      "recommended": true
    },
    "solution_c": {
      "name": "方案C：完整方案",
      "features": ["功能1", "功能2", "功能3", "功能4"],
      "timeline": "3-4个月",
      "pros": ["优点1"],
      "cons": ["缺点1"],
      "use_case": "大型企业"
    },
    "comparison_table": {
      "dimensions": ["开发周期", "功能范围", "适合团队"],
      "solution_a": ["2-3周", "核心MVP", "3-5人"],
      "solution_b": ["6-8周", "核心+增强", "5-10人"],
      "solution_c": ["3-4个月", "完整", "10+人"]
    }
  },
  
  # PRD页数据
  "prd": {
    "sections": [
      {
        "title": "1. 背景与问题",
        "content": "Markdown内容...",
        "collapsed": false
      },
      {
        "title": "2. 目标与成功指标",
        "content": "Markdown内容...",
        "collapsed": true
      }
      # 重复16次
    ]
  },
  
  # 原型页数据
  "prototypes": {
    "pages": [
      {
        "id": "index",
        "name": "主入口",
        "path": "prototypes/index.html",
        "description": "页面作用：...",
        "features": ["功能1", "功能2"]
      }
    ],
    "screenshots": [
      {
        "page": "index",
        "path": "prototypes/screenshots/page1-home.png",
        "caption": "首页截图"
      }
    ]
  },
  
  # 图表库数据
  "diagrams": [
    {
      "name": "产品结构图",
      "path": "diagrams/产品结构图.png",
      "description": "展示产品功能模块层级关系"
    },
    {
      "name": "产品流程图",
      "path": "diagrams/产品流程图.png",
      "description": "展示核心业务流程"
    },
    {
      "name": "页面关系图",
      "path": "diagrams/页面关系图.png",
      "description": "展示页面跳转关系"
    }
  ],
  
  # 交接清单数据
  "handoff": {
    "for_designers": [
      "阅读 PRD 的"页面结构与交互"章节",
      "阅读原型说明文档（prototypes/README.md）",
      "参考 UI 风格分析（如有）"
    ],
    "for_engineers": [
      "阅读 PRD 的"验收标准"章节",
      "阅读 PRD 的"数据模型与流转"章节",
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

## 内容转换规则

### Markdown → HTML

**章节标题**：
```markdown
## 背景与问题
```
→
```html
<div class="prd-section">
  <h2 class="section-title" onclick="toggleSection(this)">
    <span class="collapse-icon">▼</span>
    背景与问题
  </h2>
  <div class="section-content">
    <!-- Markdown内容渲染为HTML -->
  </div>
</div>
```

**表格**：
```markdown
| 指标 | 当前值 | 目标值 |
|------|--------|--------|
| NPS | - | ≥ 50 |
```
→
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

**列表**：
```markdown
- 功能1：描述
- 功能2：描述
```
→
```html
<ul class="feature-list">
  <li>功能1：描述</li>
  <li>功能2：描述</li>
</ul>
```

---

### 原型嵌入规则

**原型HTML文件**：
```html
<!-- 不直接复制原型HTML，而是iframe嵌入 -->
<iframe 
  id="prototype-frame" 
  src="prototypes/index.html"
  style="width: 100%; height: 800px; border: 1px solid #E5E7EB; border-radius: 8px;"
></iframe>
```

**原型导航**：
```html
<div class="prototype-nav">
  <button class="nav-btn active" onclick="switchPrototype('index')">主入口</button>
  <button class="nav-btn" onclick="switchPrototype('dashboard')">仪表盘</button>
  <button class="nav-btn" onclick="switchPrototype('task-list')">任务列表</button>
</div>

<script>
function switchPrototype(page) {
  document.getElementById('prototype-frame').src = `prototypes/${page}.html`;
  // 更新按钮激活态
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  event.target.classList.add('active');
}
</script>
```

---

### 图表嵌入规则

**图表卡片**：
```html
<div class="diagram-card">
  <img 
    src="diagrams/产品结构图.png" 
    alt="产品结构图"
    onclick="openLightbox(this.src)"
    class="diagram-img"
  />
  <div class="diagram-caption">产品结构图</div>
  <p class="diagram-description">展示产品功能模块层级关系</p>
</div>
```

**Lightbox弹窗**：
```html
<div id="lightbox" class="lightbox" onclick="closeLightbox()">
  <img id="lightbox-img" src="" alt="">
  <button class="lightbox-close" onclick="closeLightbox()">✕</button>
</div>

<script>
function openLightbox(src) {
  document.getElementById('lightbox').style.display = 'flex';
  document.getElementById('lightbox-img').src = src;
}

function closeLightbox() {
  document.getElementById('lightbox').style.display = 'none';
}

// ESC键关闭
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});
</script>
```

---

## 禁止规则

### ❌ 禁止国外CDN

**错误示例**：
```html
<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>
<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet">
```

**正确做法**：
- Markdown渲染：服务端预渲染（Python `markdown` 库）
- 字体：使用系统字体栈

```css
:root {
  font-family: 'PingFang SC', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
```

---

### ❌ 禁止外部图片URL

**错误示例**：
```html
<img src="https://example.com/screenshot.png">
```

**正确做法**：
- 方案1：本地相对路径
```html
<img src="diagrams/产品结构图.png">
```

- 方案2：Base64嵌入（小图片）
```html
<img src="data:image/png;base64,iVBORw0KGgo...">
```

---

### ❌ 禁止手动拼接HTML

**错误示例**：
```python
html = "<html><body>"
html += "<h1>" + title + "</h1>"
html += "</body></html>"
```

**正确做法**：
```python
# 使用模板引擎（Jinja2）
from jinja2 import Template

template = Template(open('layouts/sidebar-nav.html').read())
html = template.render(data=data)
```

---

## 生成器使用方式

### 基础用法

```bash
python3 scripts/generate_report.py   --project-dir prototypes/knowledge-base-20260508/   --output output/index.html   --theme product-blue
```

### 高级用法

```bash
# 指定主题
--theme minimalist

# 指定布局
--layout single-scroll

# 生成PDF（额外）
--pdf output/report.pdf

# 自定义配置
--config custom-config.json
```

---

## 部署流程

### Step 1: 生成HTML

```bash
python3 scripts/generate_report.py   --project-dir prototypes/knowledge-base-20260508/   --output output/index.html
```

**输出**：
- `output/index.html` - 主页面
- `output/prototypes/` - 原型HTML文件
- `output/diagrams/` - 图表PNG文件
- `output/css/` - 样式文件（内嵌）

---

### Step 2: 部署前校验

```bash
python3 scripts/verify-before-deploy.py output/
```

**检查项**：
1. div开闭平衡
2. 7个页面section存在
3. 每个页面有内容（> 100字符）
4. 无国外CDN
5. 图表本地化
6. PRD章节完整（16章节）
7. 原型页面存在（至少1个iframe）
8. 图表库有图（至少3张）
9. Dashboard有统计卡片（至少4个）
10. 产出物清单存在
11. 时间线存在
12. 方案对比表存在

**输出**：
- ✅ 全部通过 → 进入Step 3
- ❌ 任一失败 → 输出错误信息，停止部署

---

### Step 3: 打包部署

```bash
python3 scripts/deploy_report.py output/
```

**自动执行**：
1. 打包ZIP（使用7z，压缩率更高）
2. 调用 `nami-static-deploy` 部署
3. 获取部署URL

**输出**：
```
部署成功！
可访问链接：https://xxx.zhaomi.cn/
```

---

### Step 4: 部署后验证

**自动执行**（deploy_report.py内置）：
1. 根路径可访问（`curl -sI URL/` 返回 200）
2. 图表可加载（`curl -sI URL/diagrams/产品结构图.png` 返回 200）
3. 原型可加载（`curl -sI URL/prototypes/index.html` 返回 200）
4. 逐页内容非空（浏览器自动化检查 `scrollHeight > 0`）

**输出**：
- ✅ 全部通过 → 交付完成
- ❌ 任一失败 → 重新部署

---

## 文件结构（部署包）

```
output/
  ├── index.html              # 主页面（聚合所有内容）
  ├── css/
  │   └── styles.css          # 样式（内嵌在HTML中）
  ├── prototypes/             # 原型HTML文件
  │   ├── index.html
  │   ├── dashboard.html
  │   └── ...
  ├── diagrams/               # 图表PNG文件
  │   ├── 产品结构图.png
  │   ├── 产品流程图.png
  │   └── 页面关系图.png
  └── screenshots/            # 页面截图（如有）
      ├── page1-home.png
      └── ...
```

**打包后**：
```
output.zip
  └── (同上文件结构)
```

---

## 质量门禁

### 生成阶段门禁

| 检查项 | 检查时机 | 不通过处理 |
|--------|---------|-----------|
| 数据完整性 | 读取data.json后 | 抛出 ValueError，停止生成 |
| Markdown渲染 | 渲染每个章节时 | 记录警告，继续生成 |
| HTML结构 | 生成完成后 | div不平衡则停止，输出错误 |

### 部署阶段门禁

| 检查项 | 检查时机 | 不通过处理 |
|--------|---------|-----------|
| 部署前12项检查 | 打包前 | 任一失败则停止，输出错误 |
| 部署后5项验证 | 部署后 | 任一失败则标记为"部署失败" |

---

## 错误处理

### 常见错误1：div开闭不平衡

**错误信息**：
```
错误：HTML结构不平衡
<div> 数量：42
</div> 数量：41
```

**修复方法**：
1. 检查生成器代码，确保每个 `<div>` 都有对应的 `</div>`
2. 使用HTML验证工具检查

### 常见错误2：国外CDN依赖

**错误信息**：
```
错误：检测到国外CDN依赖
- https://cdn.jsdelivr.net/npm/marked/marked.min.js
```

**修复方法**：
1. 移除CDN链接
2. 使用服务端预渲染或本地库

### 常见错误3：图表路径错误

**错误信息**：
```
错误：图表文件不存在
- diagrams/产品结构图.png
```

**修复方法**：
1. 检查文件是否存在
2. 检查路径是否正确（相对路径 vs 绝对路径）

---

## 维护说明

### 新增页面

1. 在 `report/pages/` 下创建新页面规范文件（如 `new-page.md`）
2. 更新 `report/SPEC.md` 的"页面项定义"表格
3. 更新 `scripts/generate_report.py` 的页面生成逻辑
4. 更新 `scripts/verify-before-deploy.py` 的检查逻辑

### 新增主题

1. 在 `report/themes/` 下创建新主题CSS文件
2. 定义所有CSS变量（参照 `product-blue.css`）
3. 无需修改其他文件

### 修改组件样式

1. 修改 `report/components/*.css`
2. 或直接修改主题CSS文件中的变量值
3. 无需修改页面规范文件

---

_聚合的本质是"一站式决策"，而非"文档堆砌"。_
