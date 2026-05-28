# Delivery Manifest - 交付物清单规范

## 核心原则

1. **明确清单**：每个任务类型的交付物必须列出文件名、格式、部署链接
2. **排版规范**：所有文档必须包含截图、时间戳、表格
3. **整合终稿**：最终产出一份可直接汇报的完整文档
4. **可点击访问**：所有 Markdown 文件转为 HTML，通过导航页访问

---

## 确定性需求 - 交付物清单

### 产出物清单表格（标准格式）

| 序号 | 产出物 | 状态 | 本地路径 | 部署链接 |
|------|--------|------|----------|----------|
| 1 | 项目总览 | ✅ 已完成 | `README.md` | [查看](index.html?page=README) |
| 2 | 需求澄清 | ✅ 已完成 | `需求澄清-{项目}.md` | [查看](index.html?page=需求澄清) |
| 3 | 方案设计 | ✅ 已完成 | `solution.md` | [查看](index.html?page=solution) |
| 4 | PRD文档 | ✅ 已完成 | `prd/PRD-v1.0.md` | [查看](index.html?page=prd/PRD-v1.0) |
| 5 | 产品原型 | ✅ 已完成 | `prototypes/index.html` | [查看](prototypes/index.html) |
| 6 | 原型说明 | ✅ 已完成 | `prototypes/README.md` | [查看](index.html?page=prototypes/README) |
| 7 | 汇报文档 | ✅ 已完成 | `汇报文档.pdf` | [下载](汇报文档.pdf) |

**状态说明**：
- ✅ 已完成：文件已生成且通过质量检查
- ⏳ 进行中：正在生成
- ⏸️ 待开始：计划生成但未开始
- ❌ 已跳过：用户选择跳过

---

## 探索性需求 - 交付物清单

### 产出物清单表格（标准格式）

| 序号 | 产出物 | 状态 | 本地路径 | 部署链接 |
|------|--------|------|----------|----------|
| 1 | 调研总览 | ✅ 已完成 | `README.md` | [查看](index.html?page=README) |
| 2 | 竞品分析 | ✅ 已完成 | `research/竞品分析.md` | [查看](index.html?page=research/竞品分析) |
| 3 | 用户调研 | ✅ 已完成 | `research/用户调研.md` | [查看](index.html?page=research/用户调研) |
| 4 | 市场机会 | ✅ 已完成 | `opportunity-analysis.md` | [查看](index.html?page=opportunity-analysis) |
| 5 | 调研汇报 | ✅ 已完成 | `调研汇报.pdf` | [下载](调研汇报.pdf) |

---

## 排版规范（强制）

### 1. 时间戳规范
所有文档必须包含时间戳：
```markdown
**生成时间**：2026-05-08 21:19 GMT+8
**最后更新**：2026-05-10 14:30 GMT+8
```

### 2. 截图规范

#### 截图占位符（模板中使用）
```markdown
### 竞品界面截图
![竞品A界面](research/screenshots/competitor-A.png)
> **标注**：主导航位于左侧，卡片式设计

### 功能对比截图
![功能对比](research/screenshots/feature-comparison.png)
> **标注**：红框标注差异化功能

### 原型页面截图
![仪表盘原型](prototypes/screenshots/dashboard.png)
> **标注**：数据卡片位于顶部，待办任务位于左侧
```

#### 截图文件命名规范
```
research/screenshots/competitor-{竞品名}.png
research/screenshots/feature-comparison.png
prototypes/screenshots/{页面名}.png
```

#### 截图标注工具
- **推荐工具**：Snipaste / Skitch / macOS 截图工具
- **标注元素**：
  - 🔴 红框：重点区域
  - 🔵 蓝框：次要区域
  - ➡️ 箭头：指向关系
  - 📝 文字：说明文字

### 3. 表格化规范
- ✅ 功能对比：必须用表格
- ✅ 方案对比：必须用表格
- ✅ 优先级划分：必须用表格（P0/P1/P2）
- ✅ 产出物清单：必须用表格（序号/产出物/状态/路径/链接）

### 4. 视频链接规范（调研类）
```markdown
## 用户故事 1
**来源**：[视频标题](视频链接)  
**时间戳**：02:35 - 03:12  
**场景**：用户在使用XXX功能时遇到问题  
**痛点**：...

### 截图
![用户操作场景](research/screenshots/user-story-1.png)
> **标注**：用户点击这里时遇到卡顿（红框标注）
```

---

## 整合终稿规范

### 汇报文档结构（PDF）

**文件名**：`汇报文档-{项目}-{YYYYMMDD}.pdf`

**必须包含**：
1. **封面**：项目名称 + 日期 + 团队
2. **目录**：章节索引
3. **项目概述**：1页，核心定位 + 目标用户 + 截图
4. **竞品分析**：2-3页，截图 + 对比表 + 标注
5. **方案设计**：2-3页，3个可选方案 + 对比表 + 截图
6. **功能矩阵**：1页，P0/P1/P2表格
7. **原型展示**：3-5页，原型截图 + 交互说明 + 标注
8. **风险与假设**：1页，风险评估表
9. **后续计划**：1页，时间线 + 里程碑

**排版要求**：
- ✅ 图文排版（文字 + 截图/图表 1:1比例）
- ✅ 所有截图必须有标注
- ✅ 标题层级清晰（H1/H2/H3）
- ✅ 表格居中对齐
- ✅ 配色统一（品牌色）

---

## 部署流程

### Step 1: Markdown 转 HTML
```bash
# 使用 Pandoc 转换（推荐）
pandoc README.md -o README.html -s --css=style.css

# 或使用 Node.js marked 库
node scripts/md2html.js README.md
```

### Step 2: 生成导航页
```javascript
// 读取产出物导航页模板
read({ path: "skills/pm-output-standards/references/产出物导航页.md" })

// 替换变量
{项目名称} → 实际项目名称
{产品定位} → 实际产品定位
{YYYY-MM-DD HH:mm GMT+8} → 当前时间

// 生成 index.html
write({ path: "prototypes/{project-name}-{YYYYMMDD}/index.html" })
```

### Step 3: 更新产出物清单
```markdown
## 产出物清单

| 序号 | 产出物 | 状态 | 本地路径 | 部署链接 |
|------|--------|------|----------|----------|
| 1 | 项目总览 | ✅ 已完成 | `README.md` | [查看](index.html?page=README) |
| ... | ... | ... | ... | ... |
```

---

## 质量检查清单

### 生成每个交付物后，必须检查：

- [ ] 是否包含时间戳？
- [ ] 是否有截图（如适用）？
- [ ] 截图是否有标注？
- [ ] 是否使用表格（功能对比/方案对比）？
- [ ] 是否有视频链接 + 时间戳（调研类）？
- [ ] 是否生成整合终稿（汇报文档.pdf）？
- [ ] 所有 Markdown 是否已转为 HTML？
- [ ] 导航页 index.html 是否生成？
- [ ] 产出物清单表格是否包含"部署链接"列？

**如果任何一项缺失，必须补充后再交付！**

---

## 查看方式

### 本地查看
1. 在浏览器中打开 `prototypes/{project-name}-{YYYYMMDD}/index.html`
2. 通过左侧导航栏点击查看各个产出物
3. 原型页面可以直接点击交互

### 分享给团队
1. 将整个 `prototypes/{project-name}-{YYYYMMDD}/` 文件夹打包
2. 上传到内部文件服务器或云存储
3. 分享 index.html 的 URL

---

_交付物清单是项目的索引，所有文档都应该可点击访问。_
