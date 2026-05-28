# File Structure - 统一文件结构规范

## 核心原则

1. **项目独立**：每个项目一个独立文件夹
2. **结构统一**：所有项目遵循相同的目录结构
3. **命名规范**：文件名清晰、可读、易搜索
4. **文档完整**：必须包含 README.md 作为项目索引

---

## 标准文件结构

### 确定性需求项目

```
prototypes/{project-name}-{YYYYMMDD}/
  ├── README.md              # 项目总览（必需）
  ├── 需求澄清-{project-name}.md  # 需求澄清摘要（可选）
  ├── solution.md            # 方案设计文档（必需）
  ├── prd/                   # PRD 文档文件夹（必需）
  │   └── PRD-v1.0.md
  ├── prototypes/            # 原型文件夹（必需）
  │   ├── README.md          # 原型说明文档（必需）
  │   ├── index.html         # 主入口（必需）
  │   ├── dashboard.html
  │   ├── task-list.html
  │   └── ...
  └── handoff/               # 交接材料（可选）
      ├── 设计交接Checklist.md
      └── 工程交接Checklist.md
```

### 探索性需求项目

```
prototypes/{project-name}-research-{YYYYMMDD}/
  ├── README.md              # 调研报告总览（必需）
  ├── research/              # 调研文件夹（必需）
  │   ├── 需求根本挖掘.md
  │   ├── competitor-A.md    # 竞品 A 分析
  │   ├── competitor-B.md    # 竞品 B 分析
  │   ├── competitor-C.md    # 竞品 C 分析
  │   └── ui-analysis-{竞品名}.md  # UI/UX 分析（如有图片）
  ├── opportunity-analysis.md  # 市场机会分析（必需）
  ├── solution.md            # 方案设计（条件：用户确认Build）
  ├── prd/                   # PRD文档（条件：用户确认Build）
  └── prototypes/            # 原型（条件：用户确认Build）
```

---

## 文件命名规范

### 项目文件夹

**格式**：`{project-name}-{YYYYMMDD}`

**示例**：
```
prototypes/knowledge-base-20260508/
prototypes/task-management-v1.0-20260510/
prototypes/crm-system-20260512/
```

**规则**：
- 使用中横线 `-` 分隔单词
- 项目名称使用小写字母
- 日期格式：YYYYMMDD（年月日）
- 版本号可选：`-v1.0`

---

### 调研项目文件夹

**格式**：`{project-name}-research-{YYYYMMDD}`

**示例**：
```
prototypes/market-analysis-research-20260508/
prototypes/saas-platform-research-20260510/
```

---

### 文档文件

| 文件类型 | 命名格式 | 示例 |
|---------|---------|------|
| 项目总览 | README.md | README.md |
| 需求澄清 | 需求澄清-{project-name}.md | 需求澄清-knowledge-base.md |
| 方案设计 | solution.md | solution.md |
| PRD文档 | PRD-v{version}.md | PRD-v1.0.md |
| 竞品分析 | competitor-{竞品名}.md | competitor-Notion.md |
| UI分析 | ui-analysis-{竞品名}.md | ui-analysis-Notion.md |
| 机会分析 | opportunity-analysis.md | opportunity-analysis.md |
| 交接材料 | {角色}交接Checklist.md | 设计交接Checklist.md |

---

### 原型文件

| 文件类型 | 命名格式 | 示例 |
|---------|---------|------|
| 主入口 | index.html | index.html |
| 功能页面 | {功能名}.html | dashboard.html |
| 功能页面 | {功能名}-{子功能}.html | task-list-completed.html |
| 原型说明 | README.md | prototypes/README.md |

**规则**：
- 使用中横线 `-` 分隔单词
- 使用小写字母
- 文件名清晰表达页面功能
- 主入口必须命名为 `index.html`

---

## 必需文件清单

### 确定性需求项目（最小集合）

```
✅ README.md               # 项目总览
✅ solution.md             # 方案设计
✅ prd/PRD-v1.0.md         # PRD 文档
✅ prototypes/index.html   # 原型主入口
✅ prototypes/README.md    # 原型说明
```

### 探索性需求项目（最小集合）

```
✅ README.md               # 调研总览
✅ research/               # 调研文件夹
✅ opportunity-analysis.md # 机会分析
```

---

## README.md 内容规范

### 项目总览 README.md（根目录）

**必须包含**：

```markdown
# {项目名称}

## 项目概述
- **产品名称**：...
- **产品定位**：...
- **核心价值**：...
- **目标用户**：...

## 产出物清单
- [ ] 需求澄清摘要
- [x] 方案设计文档（solution.md）
- [x] PRD 文档（prd/PRD-v1.0.md）
- [x] 产品原型（prototypes/）
- [ ] 交接材料（handoff/）

## 核心功能
1. ...
2. ...

## 方案选择
选择方案：**方案 B（平衡方案）**
理由：...

## 关键假设
- 假设：...
- 假设：...

## 后续计划
1. 设计交接（预计 {日期}）
2. 开发启动（预计 {日期}）

## 查看方式
- PRD：打开 `prd/PRD-v1.0.md`
- 原型：打开 `prototypes/index.html`
```

---

### 原型说明 README.md（prototypes/）

**必须包含**：

```markdown
# {项目名称} - 原型说明

## 项目概述
- **产品名称**：...
- **原型类型**：低保真线框图 / 高保真效果图
- **生成日期**：2026-05-08

## 页面清单
1. [index.html](index.html) - 主入口
2. [dashboard.html](dashboard.html) - 仪表盘
3. [task-list.html](task-list.html) - 任务列表
4. ...

## 页面详细说明

### 1. 主入口（index.html）
**页面作用**：...
**核心功能**：...
**跳转关系**：...

### 2. 仪表盘（dashboard.html）
**页面作用**：...
**核心功能**：...
**跳转关系**：...

## 页面关系图
```
[index.html] 
  ├─ [dashboard.html] 
  ├─ [task-list.html]
  └─ [settings.html]
```

## 核心交互流程
1. 用户登录 → 进入 index.html
2. 点击"仪表盘" → 跳转到 dashboard.html
3. ...

## 功能范围说明
✅ 已覆盖：...
❌ 未覆盖：...

## 后续设计/开发说明
- 给设计师：...
- 给工程师：...

## 查看方式
在浏览器中打开 `index.html`
```

---

## 文件保存流程

### Step 1: 创建项目文件夹

```bash
mkdir -p prototypes/{project-name}-{YYYYMMDD}
cd prototypes/{project-name}-{YYYYMMDD}
```

### Step 2: 创建子文件夹

```bash
mkdir -p prd
mkdir -p prototypes
mkdir -p research      # 仅探索性需求
mkdir -p handoff       # 可选
```

### Step 3: 保存产出物

```bash
# 保存需求澄清摘要（可选）
write({ 
    path: "prototypes/{project-name}-{YYYYMMDD}/需求澄清-{project-name}.md",
    content: "..."
})

# 保存方案设计
write({ 
    path: "prototypes/{project-name}-{YYYYMMDD}/solution.md",
    content: "..."
})

# 保存 PRD
write({ 
    path: "prototypes/{project-name}-{YYYYMMDD}/prd/PRD-v1.0.md",
    content: "..."
})

# 保存原型
write({ 
    path: "prototypes/{project-name}-{YYYYMMDD}/prototypes/index.html",
    content: "..."
})

# 保存原型说明
write({ 
    path: "prototypes/{project-name}-{YYYYMMDD}/prototypes/README.md",
    content: "..."
})

# 保存项目总览
write({ 
    path: "prototypes/{project-name}-{YYYYMMDD}/README.md",
    content: "..."
})
```

### Step 4: 验证文件完整性

```javascript
// 检查必需文件是否存在
必需文件 = [
    "README.md",
    "solution.md",
    "prd/PRD-v1.0.md",
    "prototypes/index.html",
    "prototypes/README.md"
]

for each 文件 in 必需文件:
    if (!文件存在) {
        输出警告：缺少必需文件 {文件}
    }
```

---

## 特殊场景处理

### 场景1：用户跳过某个阶段

**示例**：用户说"不需要方案设计，直接给PRD"

**处理**：
```
文件结构：
prototypes/{project-name}-{YYYYMMDD}/
  ├── README.md
  ├── prd/PRD-v1.0.md      # 保留
  └── prototypes/          # 保留

跳过：
  ❌ solution.md           # 不创建
```

**README.md 中标注**：
```markdown
## 产出物清单
- [ ] 需求澄清摘要（跳过）
- [ ] 方案设计文档（跳过）
- [x] PRD 文档（prd/PRD-v1.0.md）
- [x] 产品原型（prototypes/）
```

---

### 场景2：探索性需求暂停

**示例**：用户确认 Defer（延后）或 Kill（不做）

**处理**：
```
文件结构：
prototypes/{project-name}-research-{YYYYMMDD}/
  ├── README.md
  ├── research/
  │   ├── competitor-A.md
  │   └── ...
  └── opportunity-analysis.md

不创建：
  ❌ solution.md
  ❌ prd/
  ❌ prototypes/
```

**README.md 中标注**：
```markdown
## 决策结果
用户决定：**Defer（延后至 Q3）**

## 暂停原因
- 市场时机未成熟
- 需要更多技术储备

## 后续行动
- Q3 重新评估市场机会
- 跟踪竞品动态
```

---

### 场景3：多次迭代

**示例**：同一项目第二次迭代

**处理**：
```
创建新版本文件夹：
prototypes/{project-name}-v2.0-{YYYYMMDD}/

保留旧版本：
prototypes/{project-name}-v1.0-{上次日期}/

在新版本 README.md 中引用：
## 迭代历史
- v1.0（2026-05-08）：初始版本
- v2.0（2026-06-15）：新增 XXX 功能
```

---

## 文件压缩与归档

### 项目完成后归档

```bash
# 压缩整个项目文件夹
tar -czf {project-name}-{YYYYMMDD}.tar.gz prototypes/{project-name}-{YYYYMMDD}/

# 或使用 zip
zip -r {project-name}-{YYYYMMDD}.zip prototypes/{project-name}-{YYYYMMDD}/
```

### 清理临时文件

```bash
# 删除临时文件（如果有）
rm -f prototypes/{project-name}-{YYYYMMDD}/*.tmp
```

---

## 文件权限与共享

### 本地开发

```bash
# 确保文件可读
chmod 644 prototypes/{project-name}-{YYYYMMDD}/*.md
chmod 755 prototypes/{project-name}-{YYYYMMDD}/prototypes/*.html
```

### 云端共享

```
推荐方式：
1. 上传到 GitHub / GitLab
2. 使用 Notion / Confluence 嵌入
3. 导出为 PDF 分享

不推荐：
- 直接共享本地文件路径（权限问题）
- 使用邮件附件（版本混乱）
```

---

## 目录浏览优化

### 添加 .gitkeep 保持空文件夹

```bash
# 如果某个文件夹暂时为空，添加 .gitkeep
touch prototypes/{project-name}-{YYYYMMDD}/handoff/.gitkeep
```

### 添加 .gitignore 忽略临时文件

```
# .gitignore
*.tmp
*.log
.DS_Store
```

---

## 维护说明

### 新增文件类型

1. 在本文件中添加新的"文件命名规范"
2. 更新"必需文件清单"
3. 更新"README.md 内容规范"

### 修改文件结构

1. 更新"标准文件结构"章节
2. 同步更新 AGENTS.md 中的文件结构说明
3. 通知用户变更

---

_结构即规范，规范即一致性。_ 📁
