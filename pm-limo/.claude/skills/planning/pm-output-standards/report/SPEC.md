# 产品文档呈现规范（SPEC.md）

## 职责

将 pm-output-standards 产出的各个产出物，聚合为一个完整的 HTML 页面。
规定：页面项、内容组合规则、布局、配色、组件、生成流程。

## 与 pm-output-standards 的关系

- **pm-output-standards（SKILL.md）**：定义"每个产出物包含哪些字段"（如PRD必须有16章节）
- **本文件**：定义"这些产出物在页面上怎么呈现"（如PRD用折叠章节，原型用iframe嵌入）
- 字段定义改 `references/`，呈现方式改本文件

---

## 1. 页面项定义（7个页面）

| 序号 | 页面ID | 页面名称 | 导航分组 | 数据来源产出物 | 详见 |
|------|--------|---------|---------|--------------|------|
| 1 | p-dashboard | Dashboard | 概览 | 项目总览+关键指标+里程碑 | pages/dashboard.md |
| 2 | p-requirements | 需求分析 | 分析 | 需求澄清+竞品分析+UI分析 | pages/requirements.md |
| 3 | p-solution | 方案设计 | 分析 | 3个可选方案+对比表 | pages/solution.md |
| 4 | p-prd | PRD文档 | 文档 | 16章节完整PRD | pages/prd.md |
| 5 | p-prototypes | 原型展示 | 文档 | 交互原型+页面截图+平铺视图 | pages/prototypes.md |
| 6 | p-diagrams | 图表库 | 文档 | 产品结构图+流程图+页面关系图 | pages/diagrams.md |
| 7 | p-handoff | 交接清单 | 交接 | 设计/工程/产品交接材料 | pages/handoff.md |

**导航分组**：概览 / 分析 / 文档 / 交接（四组必分）

---

## 2. 报告标题

格式：**{项目名} - 产品需求文档**

示例：
- 知识库管理系统 - 产品需求文档
- 任务管理工具 - 产品需求文档
- CRM系统 - 产品需求文档

标题显示在：
- HTML `<title>` 标签
- 侧边栏 Logo 区文字
- Dashboard 页面顶部

---

## 3. 布局规范

### 当前默认布局：sidebar-nav

- **左侧**：固定侧边栏（`--sb-w: 240px`）
  - Logo区：产品图标 + 项目名 + "产品需求文档"
  - 导航分组：概览 / 分析 / 文档 / 交接
  - 底部：生成时间 + 产品经理名称
  - 选中态：主题色高亮 + 半透明背景 + 左侧指示条
- **右侧**：工作区内容
  - 页面边距：32px
  - 白色卡片 + 16px圆角 + 轻阴影
  - 最大宽度：1200px（内容居中）

布局文件：`layouts/sidebar-nav.html`

### 可选布局（按需新增）
- top-tab-nav：顶部标签页切换
- single-scroll：单页长滚动

---

## 4. 配色主题

### 当前默认主题：product-blue
- 菜单栏：深蓝背景（#1E3A8A）
- 工作区：白色底（#FFFFFF）
- 主色：产品蓝（#3B82F6）
- 主题文件：`themes/product-blue.css`

### 可选主题
- **minimalist**：极简白主题，菜单栏浅灰，工作区纯白
  - 主题文件：`themes/minimalist.css`
- **dark-pro**：深色专业主题，菜单栏纯黑，工作区深灰
  - 主题文件：`themes/dark-pro.css`

### 使用方式
```bash
python3 scripts/generate_report.py data.json output/ --theme product-blue
python3 scripts/generate_report.py data.json output/ --theme minimalist
python3 scripts/generate_report.py data.json output/ --theme dark-pro
```

### 新增主题规范
1. 在 `themes/` 下新建 CSS 文件
2. 必须定义所有 CSS 变量（参照 product-blue.css 的变量列表）
3. 变量名和数量必须一致，只改值
4. 无需修改布局文件、页面文件或 SKILL.md

---

## 5. 组件规范

| 组件 | CSS类 | 用途 |
|------|-------|------|
| 统计卡片 | `.kpi-card` | Dashboard顶部关键指标 |
| 内容卡片 | `.content-card` | 各页面内容区块 |
| 时间线 | `.timeline` | Dashboard里程碑展示 |
| 方案对比表 | `.solution-table` | 方案设计页面 |
| PRD章节 | `.prd-section` | PRD折叠章节 |
| 原型预览 | `.prototype-preview` | 原型iframe嵌入 |
| 图表展示 | `.diagram-card` | 图表库页面 |
| 交接清单 | `.handoff-checklist` | 交接页面 |
| 状态徽章 | `.badge-completed` / `.badge-pending` | 状态标记 |
| 优先级标签 | `.priority-p0` / `.priority-p1` / `.priority-p2` | 功能优先级 |

---

## 6. Dashboard动态内容

统计卡片根据项目阶段动态调整：

| 项目阶段 | 必有卡片 |
|---------|---------|
| 需求澄清阶段 | 澄清问题数/关键假设数/用户场景数 |
| 方案设计阶段 | 可选方案数/选定方案/功能范围 |
| PRD输出阶段 | PRD章节数/验收标准数/页面数量 |
| 原型生成阶段 | 原型页面数/截图数量/交互流程数 |
| 交接阶段 | 交接材料数/待确认项数/后续迭代数 |

---

## 7. 原型嵌入规范

### 原型展示页面结构

```html
<div class="prototype-preview">
  <!-- 原型导航 -->
  <div class="prototype-nav">
    <button data-page="index">主入口</button>
    <button data-page="dashboard">仪表盘</button>
    <button data-page="task-list">任务列表</button>
  </div>
  
  <!-- 原型iframe -->
  <iframe id="prototype-frame" src="prototypes/index.html"></iframe>
  
  <!-- 页面说明 -->
  <div class="prototype-description">
    <h3>当前页面：主入口</h3>
    <p>页面作用：...</p>
    <p>核心功能：...</p>
  </div>
</div>
```

### 原型交互规范
- 点击导航按钮 → iframe src 切换
- 页面说明自动更新
- 支持全屏预览模式

---

## 8. 图表库页面

### 必需图表（3张）

| 图表名称 | 数据来源 | 展示方式 |
|---------|---------|---------|
| 产品结构图 | diagrams/产品结构图.png | Lightbox点击放大 |
| 产品流程图 | diagrams/产品流程图.png | Lightbox点击放大 |
| 页面关系图 | diagrams/页面关系图.png | Lightbox点击放大 |

### Lightbox规范
- 点击图片 → 全屏遮罩 + 大图展示
- ESC键 / 遮罩点击 → 关闭
- 支持左右切换上一张/下一张

---

## 9. 生成流程

**⚠️ 禁止手动拼接HTML。必须使用生成器。**

```bash
# Step 1: 准备数据
# data.json 结构见 scripts/generate_report.py DataSchema

# Step 2: 生成HTML
python3 scripts/generate_report.py data.json output/index.html [--theme 主题名] [--layout 布局名]

# 自动执行：
# - 加载 themes/{主题名}.css 注入CSS变量
# - 加载 layouts/{布局名}.html 注入骨架
# - 自动校验：div平衡 + 页面完整 + 无外部CDN + 图表本地化
# - 校验不通过 → 生成失败（抛出 ValueError）

# Step 3: 部署
python3 scripts/deploy_report.py output/

# 自动执行：
# - verify-before-deploy → 12项检查
# - 打包ZIP → 使用7z压缩
# - nami-static-deploy → 部署上线
# - verify-after-deploy → URL可访问+内容非空
# - 任一环节失败 → 停止并输出错误信息

# Step 4: 获取部署URL
# 部署成功后自动输出可访问链接
```

**核心原则**：生成器代替手动拼接，校验代替人工记忆，部署脚本代替手动操作。

---

## 10. 质量门禁

### 部署前强制校验（verify-before-deploy）

| # | 检查项 | 检查方法 | 不通过处理 |
|---|--------|---------|-----------|
| 1 | div开闭平衡 | `len(re.findall(r'<div[\s>]', html)) == len(re.findall(r'</div>', html))` | 修复后重新校验 |
| 2 | 7个页面section存在 | 检查7个 `id="p-xxx"` 是否都存在 | 补齐缺失页面 |
| 3 | 每个页面有内容 | 每个页面section的 innerHTML 长度 > 100 | 补充内容 |
| 4 | 无国外CDN | HTML中不含 `cdn.jsdelivr.net` / `fonts.googleapis.com` | 替换为本地/国内源 |
| 5 | 图表本地化 | 所有 `<img src>` 不含 `http` 开头的外部URL | 改为本地相对路径 |
| 6 | PRD章节完整 | PRD页面包含16个章节 | 补齐缺失章节 |
| 7 | 原型页面存在 | 原型页面至少包含1个iframe | 补充原型 |
| 8 | 图表库有图 | 图表库页面至少包含3张图 | 补充图表 |
| 9 | Dashboard有统计卡片 | Dashboard页面至少包含4个统计卡片 | 补充卡片 |
| 10 | 产出物清单存在 | Dashboard+交接页面都含产出物表格 | 补充清单 |
| 11 | 时间线存在 | Dashboard页面包含时间线组件 | 补充时间线 |
| 12 | 方案对比表存在 | 方案设计页面包含对比表 | 补充对比表 |

**校验脚本**：`scripts/verify-before-deploy.py`

### 部署后强制验证（verify-after-deploy）

| # | 检查项 | 检查方法 | 不通过处理 |
|---|--------|---------|-----------|
| 1 | 根路径可访问 | `curl -sI URL/` 返回 200 | 重新部署 |
| 2 | 图表可加载 | `curl -sI URL/diagrams/产品结构图.png` 返回 200 | 重新打包 |
| 3 | 原型可加载 | `curl -sI URL/prototypes/index.html` 返回 200 | 重新打包 |
| 4 | 逐页内容非空 | 浏览器逐页点击导航，scrollHeight > 0 | 修复HTML重新部署 |
| 5 | 图表显示正常 | 浏览器打开图表库页面，图表可见 | 检查路径和文件 |

---

## 11. 国际化支持（可选）

### 语言切换
- 默认：中文
- 可选：英文 / 日文 / 韩文

### 实现方式
```bash
python3 scripts/generate_report.py data.json output/ --lang zh-CN
python3 scripts/generate_report.py data.json output/ --lang en-US
```

### 语言文件
- `i18n/zh-CN.json` - 中文
- `i18n/en-US.json` - 英文

---

_报告的本质是"决策平台"，而非"文档堆砌"。_
