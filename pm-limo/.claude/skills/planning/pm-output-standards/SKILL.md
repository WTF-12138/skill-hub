---
name: pm-output-standards
description: PM 产出物（PRD / 原型 / 调研报告 / 需求文档 / HTML 聚合页）的质量门禁、文件结构、自动校验与修复规范。触发词：写 PRD、改 PRD、PRD 章节、生成原型、调研报告、需求文档、产出物校验、quality gate、质量门禁、文件结构、HTML 聚合、聚合页、PM 产出、迭代方案、补章节、优化产出。
---

# PM Output Standards - 产品经理输出物标准化框架 v2.1

**版本**：v2.1  
**更新日期**：2026-05-17  
**核心改进**：✅ 内置自动校验 + 自动修复机制

---

## 🎯 核心定位

**定义产出物的内容标准、质量门禁、自动校验和文件结构规范**

**新增能力**（v2.1）：
- ✅ 自动内容校验（7 个页面完整性检查）
- ✅ 自动修复机制（生成器容错 + 降级方案）
- ✅ 需求分析增强（子导航 + 截图占位符）
- ✅ 图表生成规范（工具链 + 降级方案）

---

## 📚 快速链接

| 文档 | 用途 |
|------|------|
| **[HTML 生成指南](HTML-GENERATION-GUIDE.md)** ⭐ | 如何生成符合规范的 HTML 聚合页 |
| **[校验与修复指南](#校验与修复机制)** ⭐⭐⭐ | 自动检查 + 自动修复 |
| `execution-routing.md` | 任务类型 × 模式 → 产出物映射表 |
| `execution-complete-checklist.md` | 完整执行清单（防遗漏版） |
| `quality-gates.md` | 产出物质量评分标准 |
| `references/图表生成规范.md` | 图表生成工具链 + 降级方案 |
| `report/SPEC.md` | HTML 聚合页 7 页面规范 |

---

## ⚠️ 重要变更（v2.1）

### 1. 阶段 4 新增自动校验步骤

**修改前**：
```
阶段 4 完成 → 生成聚合页 → 用户确认
```

**修改后**：
```
阶段 4 完成 → 生成聚合页 → 自动校验 → 
  ├─ 通过 → 打开聚合页 → 用户确认
  └─ 失败 → 输出问题 → 自动修复 → 重新生成 → 重新校验
```

### 2. 生成器脚本增强（generate_report_full.py）

**新增容错逻辑**：
- 需求分析：支持 research/ 子目录查找
- 方案设计：正则表达式支持空格（`## 方案 A`）
- 原型查找：支持项目专属目录（`{project-name}-prototypes/`）
- 图表库：自动检查 PNG 文件存在性

### 3. 新增校验脚本（verify_report_content.py）

**自动检查**：
- 7 个页面是否有内容
- 是否有错误提示（"不存在"、"为空"）
- 关键元素数量（KPI 卡片 ≥4、图表 ≥3、原型按钮 ≥6）

---

## 🔧 校验与修复机制

### 自动校验脚本

**位置**：`scripts/verify_report_content.py`

**功能**：
- 检查 Dashboard（KPI 卡片 + 时间线）
- 检查需求分析（内容 ≥ 500 字）
- 检查方案设计（包含方案 A/B）
- 检查 PRD 文档（章节 ≥ 10）
- 检查原型展示（按钮 ≥ 6）
- 检查图表库（PNG ≥ 3）
- 检查交接清单（产出物清单）

**用法**：
```bash
python3 scripts/verify_report_content.py report.html
```

**输出示例**：
```
============================================================
🔍 开始校验 HTML 聚合页内容
============================================================
文件: report.html
大小: 127.53 KB

[✅ 通过] Dashboard
[✅ 通过] 需求分析
[✅ 通过] 方案设计
[✅ 通过] PRD 文档
[✅ 通过] 原型展示
[✅ 通过] 图表库
[✅ 通过] 交接清单

============================================================
✅ 所有页面校验通过
============================================================
```

---

### 自动修复机制

**修复脚本**：`scripts/auto_fix_report.py`（待创建）

**修复逻辑**：

| 问题 | 自动修复方案 |
|------|-------------|
| 需求分析为空 | 聚合 research/ 所有 .md 文件 |
| 方案设计缺失 | 检查 solution.md 是否存在，提示用户补充 |
| 原型按钮不足 | 扫描 prototypes/ 目录，生成按钮列表 |
| 图表 PNG 缺失 | 调用 mermaid-cli 生成，失败则提示手动生成 |
| 交接清单缺失 | 扫描项目文件，自动生成产出物清单 |

**调用方式**：
```bash
# 自动修复并重新生成
python3 scripts/auto_fix_report.py --project-dir . --output report.html
```

---

## 📋 完整执行清单

**位置**：`execution-complete-checklist.md`

**用途**：防止遗漏步骤，确保每个阶段的所有必需产出物都被生成

**关键检查点**（阶段 3 & 4）：

**阶段 3（PRD 输出）**：
- [ ] 生成了 PRD 文档（12 章节）
- [ ] 生成了 Mermaid 源码（3 个 .mmd）
- [ ] **生成了 PNG 图表（3 个 .png）** ⭐⭐⭐
- [ ] 生成了 README.md

**阶段 4（原型设计）**：
- [ ] 生成了 ≥6 个原型页面
- [ ] 生成了原型说明文档（README.md）
- [ ] 生成了平铺视图（sitemap.html）
- [ ] **自动生成了 HTML 聚合页** ⭐⭐⭐
- [ ] **自动运行了内容校验** ⭐⭐⭐

---

## 🎨 需求分析增强（新增）

**增强模板**：`scripts/generate_requirements_enhanced.py`

**功能**：
- 自动聚合 research/ 所有调研文件
- 生成带子导航的需求分析页面
- 添加截图占位符（标注缺失位置）

**子导航结构**：
1. 📋 根本需求分析
2. 🔍 竞品分析
3. 👥 VoC 用户分析
4. 💡 机会分析

**用法**：
```bash
python3 scripts/generate_requirements_enhanced.py
```

---

## 📊 图表生成规范（新增）

**位置**：`references/图表生成规范.md`

**工具链**：
1. **优先方案**：mermaid-cli
2. **降级方案**：Kroki 在线服务
3. **失败方案**：提示用户手动生成

**必需图表**：
- `diagrams/product-structure.png`（产品结构图）
- `diagrams/user-flow.png`（用户流程图）
- `diagrams/data-model.png`（数据模型图）

**自动生成命令**（阶段 3）：
```bash
# 检查是否安装
which mmdc || npm install -g @mermaid-js/mermaid-cli

# 生成 PNG
mmdc -i diagrams/product-structure.mmd -o diagrams/product-structure.png -b transparent
mmdc -i diagrams/user-flow.mmd -o diagrams/user-flow.png -b transparent
mmdc -i diagrams/data-model.mmd -o diagrams/data-model.png -b transparent
```

---

## 📦 打包清单（分发版本）

**必需文件**：

```
skills/pm-output-standards/
├── SKILL.md                                    # 主入口文档 ⭐
├── HTML-GENERATION-GUIDE.md                    # HTML 生成指南
├── execution-routing.md                        # 任务路由规则
├── execution-complete-checklist.md             # 完整执行清单 ⭐⭐⭐
├── quality-gates.md                            # 质量门禁标准
├── file-structure.md                           # 文件结构规范
├── references/
│   ├── 图表生成规范.md                         # 图表生成工具链 ⭐⭐⭐
│   ├── PRD模板.md
│   ├── 方案设计模板.md
│   ├── 原型规范.md
│   ├── 需求澄清模板.md
│   ├── 竞品调研模板.md
│   ├── VoC分析模板.md
│   └── 机会分析模板.md
├── scripts/
│   ├── generate_report_full.py                 # 聚合页生成器（v2.1 增强版）⭐⭐⭐
│   ├── verify_report_content.py                # 内容校验脚本 ⭐⭐⭐
│   ├── auto_fix_report.py                      # 自动修复脚本（待创建）
│   ├── generate_requirements_enhanced.py       # 需求分析增强生成器 ⭐
│   └── deploy_report.py                        # 部署脚本
└── report/
    ├── SPEC.md                                 # 7 页面规范
    ├── layouts/
    │   └── sidebar-nav.html                    # HTML 模板（v2.1 修复版）
    └── themes/
        └── product-blue.css                    # CSS 主题
```

---

## ✅ 使用流程（v2.1）

### Step 1: 阶段执行

按照 AGENTS.md 执行阶段 1-4

### Step 2: 阶段 4 完成后（自动触发）

```bash
# 1. 生成聚合页
python3 skills/pm-output-standards/scripts/generate_report_full.py \
  --project-dir . \
  --output report.html

# 2. 自动校验（如果失败，输出问题清单）
python3 skills/pm-output-standards/scripts/verify_report_content.py report.html

# 3. 如果校验失败，尝试自动修复
if [ $? -ne 0 ]; then
  python3 skills/pm-output-standards/scripts/auto_fix_report.py \
    --project-dir . \
    --output report.html
  
  # 重新校验
  python3 skills/pm-output-standards/scripts/verify_report_content.py report.html
fi

# 4. 打开聚合页
open report.html
```

### Step 3: 用户确认

询问用户是否满意，如果不满意，查看校验报告并手动修复。

---

## 🔄 版本历史

### v2.1（2026-05-17）⭐ 当前版本

**核心改进**：
- ✅ 新增自动校验脚本（`verify_report_content.py`）
- ✅ 新增完整执行清单（`execution-complete-checklist.md`）
- ✅ 增强生成器脚本（容错 + 降级方案）
- ✅ 新增图表生成规范（`references/图表生成规范.md`）
- ✅ 新增需求分析增强生成器（子导航 + 截图占位符）
- ✅ 修复了 HTML 模板的页面滚动逻辑

**问题修复**：
- 需求分析页面为空 → 支持 research/ 子目录
- 方案设计缺少方案对比 → 正则表达式支持空格
- 原型按钮为 0 → 支持项目专属目录
- 图表库为空 → 自动检查 PNG 文件
- 交接清单缺失 → 自动生成产出物清单

### v2.0（2026-05-14）

**初始版本**：
- HTML 聚合页生成器
- 7 页面规范
- 质量门禁标准

---

## 📖 相关文档

- **AGENTS.md**：执行流程规范（已更新，包含校验阶段）
- **MEMORY.md**：经验库（已记录本次改进）
- **flow-diagnosis-report.md**：流程问题诊断报告
- **fix-completion-report.md**：修复完成报告

---

## 🚀 后续改进方向

1. **创建自动修复脚本**（`auto_fix_report.py`）
2. **集成需求分析增强版到主生成器**
3. **添加截图自动采集功能**（agent-browser）
4. **优化校验脚本**（支持更灵活的匹配）
5. **创建一键测试脚本**（端到端验证）

---

_标准化是质量的基础，自动化是效率的保障。_ ✅
