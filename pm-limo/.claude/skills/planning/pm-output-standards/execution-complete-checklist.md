# 阶段执行完整清单（防遗漏版）

**更新日期**：2026-05-17  
**目的**：确保每个阶段的所有必需产出物都被生成，不遗漏任何步骤

---

## ⚠️ 使用说明

**每个阶段开始前**：
1. 读取本清单，找到对应阶段
2. 逐条执行检查项
3. 每完成一项，标记 ✅
4. 全部完成后，进入下一阶段

**如果某项执行失败**：
1. 查看"降级方案"
2. 尝试降级方案
3. 如果仍失败，标记为"待确认项"
4. 告知用户并询问是否跳过

---

## 阶段 1：需求澄清

### 必需产出物

- [ ] 需求澄清摘要（README.md 或独立文件）
- [ ] 3 个快速问题的答案（目标用户 / 优先级 / 是否调研）
- [ ] 待确认项清单

### 执行步骤

1. [ ] 读取 `references/需求澄清模板.md`
2. [ ] 询问用户 3 个问题（包含调研选项）
3. [ ] 创建倒计时（3 分钟）
4. [ ] 记录用户答案
5. [ ] 输出需求澄清摘要
6. [ ] 质量评分 ≥ 80 分
7. [ ] 用户确认

### 降级方案

- 如果模板文件不存在 → 使用通用澄清框架
- 如果用户不回复 → 倒计时到期，使用默认答案

---

## 阶段 2：方案设计

### 必需产出物

- [ ] 方案设计文档（solution.md）
- [ ] 3 个可选方案（最快版 / 平衡版 / 完整版）
- [ ] 方案对比表（速度 / 范围 / 体验 / 成本）
- [ ] 推荐方案与理由

### 执行步骤

1. [ ] 读取 `references/方案设计模板.md`
2. [ ] 生成 3 个可选方案
3. [ ] 生成方案对比表
4. [ ] 创建倒计时（10 分钟）
5. [ ] 输出 solution.md
6. [ ] 质量评分 ≥ 80 分
7. [ ] 用户确认选择方案

### 降级方案

- 如果模板文件不存在 → 使用通用方案设计框架
- 如果用户不回复 → 倒计时到期，默认选择方案 B

---

## 阶段 3：PRD 输出 ⭐⭐⭐

### 必需产出物

- [ ] PRD 文档（prd/PRD-v1.0.md）
- [ ] **3 张图表 PNG**（diagrams/*.png）⭐⭐⭐
- [ ] 3 张图表 Mermaid 源码（diagrams/*.mmd）
- [ ] README.md（项目总览）

### 执行步骤

1. [ ] 读取 `references/PRD模板.md`
2. [ ] 生成 PRD 文档（12 章节）
3. [ ] 生成 Mermaid 源码（3 个 .mmd 文件）
4. [ ] **生成 PNG 图表（3 个 .png 文件）** ⭐⭐⭐
   - [ ] diagrams/product-structure.png
   - [ ] diagrams/user-flow.png
   - [ ] diagrams/data-model.png
5. [ ] 生成 README.md
6. [ ] 创建倒计时（3 分钟）
7. [ ] 质量评分 ≥ 80 分
8. [ ] 用户确认

### 图表生成详细步骤 ⭐⭐⭐

**优先方案：mermaid-cli**

```bash
# 检查是否安装
which mmdc || npm install -g @mermaid-js/mermaid-cli

# 生成 PNG
mmdc -i diagrams/product-structure.mmd -o diagrams/product-structure.png -b transparent
mmdc -i diagrams/user-flow.mmd -o diagrams/user-flow.png -b transparent
mmdc -i diagrams/data-model.mmd -o diagrams/data-model.png -b transparent

# 验证文件存在
ls -lh diagrams/*.png
```

**降级方案：Kroki 在线服务**

```python
import base64, requests
from pathlib import Path

for mmd in ['product-structure', 'user-flow', 'data-model']:
    mmd_path = Path(f'diagrams/{mmd}.mmd')
    png_path = Path(f'diagrams/{mmd}.png')
    content = mmd_path.read_text().strip()
    encoded = base64.urlsafe_b64encode(content.encode('utf-8')).decode('utf-8')
    url = f"https://kroki.io/mermaid/png/{encoded}"
    response = requests.get(url, timeout=30)
    png_path.write_bytes(response.content)
```

**失败方案：告知用户**

```
❌ 图表自动生成失败

请手动生成：
1. 访问 https://mermaid.live/
2. 复制 diagrams/*.mmd 内容
3. 下载 PNG 并保存到 diagrams/
```

### 降级方案

- 如果 PRD 模板不存在 → 使用通用 12 章节结构
- 如果 mermaid-cli 失败 → 使用 Kroki
- 如果 Kroki 失败 → 告知用户手动生成

---

## 阶段 4：原型设计 ⭐⭐⭐

### 必需产出物

- [ ] 交互原型（≥6 个页面）
- [ ] 原型说明文档（prototypes/README.md）
- [ ] 平铺视图（prototypes/sitemap.html）
- [ ] **HTML 聚合页（report.html）** ⭐⭐⭐

### 执行步骤

1. [ ] 读取 `references/原型规范.md`
2. [ ] 生成 ≥6 个原型页面
3. [ ] 生成原型说明文档（README.md）
4. [ ] 生成平铺视图（sitemap.html）
5. [ ] 创建倒计时（3 分钟）
6. [ ] 质量评分 ≥ 80 分
7. [ ] 用户确认
8. [ ] **自动生成 HTML 聚合页** ⭐⭐⭐

### HTML 聚合页生成详细步骤 ⭐⭐⭐

**自动执行（不需要用户确认）**

```bash
# Step 1: 准备项目目录
# 确保文件结构完整：
# - README.md
# - solution.md
# - prd/PRD-v1.0.md
# - prototypes/*.html
# - diagrams/*.png

# Step 2: 生成聚合页
python3 skills/pm-output-standards/scripts/generate_report_full.py \
  --project-dir . \
  --output report.html

# Step 3: 验证聚合页
# - 文件大小 > 50 KB
# - 包含 7 个页面（Dashboard / 需求 / 方案 / PRD / 原型 / 图表 / 交接）
# - 图表库有 3 张 PNG
# - 原型页面正确显示

# Step 4: 打开聚合页
open report.html
```

**告知用户**：
```
✅ HTML 聚合页已生成：report.html

包含：
- Dashboard（项目概览）
- 需求分析
- 方案设计
- PRD 文档
- 原型展示
- 图表库（3 张图表）
- 交接清单

已自动打开浏览器，请查看。
```

### 降级方案

- 如果原型规范不存在 → 使用通用原型框架
- 如果生成器失败 → 手动创建简化版聚合页
- 如果图表缺失 → 标记为"待确认项"

---

## 阶段 R1：根本挖掘（探索性需求）

### 必需产出物

- [ ] 根本需求分析报告
- [ ] 用户痛点清单
- [ ] 待验证假设清单

### 执行步骤

1. [ ] 读取 `references/根本挖掘模板.md`
2. [ ] 多轮对话挖掘根本需求
3. [ ] 创建倒计时（5 分钟）
4. [ ] 输出分析报告
5. [ ] 质量评分 ≥ 80 分
6. [ ] 用户确认

---

## 阶段 R2：竞品调研（探索性需求）

### 必需产出物

- [ ] 竞品分析报告（≥3 个竞品）
- [ ] 竞品截图库（≥18 张）
- [ ] VoC 分析报告（如果用户确认需要）

### 执行步骤

1. [ ] 读取 `references/竞品调研模板.md`
2. [ ] 调研 ≥3 个竞品（Firecrawl / agent-browser）
3. [ ] 采集竞品截图（≥18 张）
4. [ ] 创建倒计时（10 分钟）
5. [ ] 输出竞品分析报告
6. [ ] **询问用户是否需要 VoC 调研** ⭐
7. [ ] 如果需要 → 进入阶段 R2.5
8. [ ] 如果不需要 → 进入阶段 R3

---

## 阶段 R2.5：VoC 调研（条件触发）

### 必需产出物

- [ ] VoC 分析报告（≥20 条反馈）
- [ ] 用户评论截图（≥18 张）
- [ ] 痛点主题聚类

### 执行步骤

1. [ ] 读取 `references/VoC分析模板.md`
2. [ ] 分析 ≥20 条用户反馈
3. [ ] 采集评论截图（≥18 张，保存到 research/screenshots/）
4. [ ] 生成痛点主题聚类
5. [ ] 输出 VoC 分析报告
6. [ ] 进入阶段 R3

---

## 阶段 R3：机会分析（探索性需求）

### 必需产出物

- [ ] 机会分析报告
- [ ] RICE / ICE 评分
- [ ] Build / Explore / Defer / Kill 建议

### 执行步骤

1. [ ] 读取 `references/机会分析模板.md`
2. [ ] 完成 RICE / ICE 评分
3. [ ] 明确 Build / Explore / Defer / Kill 建议
4. [ ] 创建倒计时（3 分钟）
5. [ ] 输出机会分析报告
6. [ ] 用户选择
7. [ ] 如果 Build → 进入阶段 1
8. [ ] 如果 Explore / Defer / Kill → 结束

---

## ⚠️ 常见遗漏项检查清单

### 阶段 3 常见遗漏

- [ ] **忘记生成 PNG 图表**（只生成了 .mmd）⭐⭐⭐
- [ ] 忘记生成 README.md
- [ ] PRD 章节不完整（< 12 章节）

### 阶段 4 常见遗漏

- [ ] **忘记生成 HTML 聚合页**（只生成了原型）⭐⭐⭐
- [ ] 忘记生成原型说明文档（README.md）
- [ ] 原型页面数量不足（< 6 个）

### 阶段 R2 常见遗漏

- [ ] **忘记询问是否需要 VoC 调研**（直接跳到阶段 R3）⭐
- [ ] 竞品截图数量不足（< 18 张）
- [ ] 没有保存截图到 research/screenshots/

---

## 📋 快速验证清单（阶段结束时）

### 文件结构验证

```bash
# 检查文件是否存在
ls -la README.md
ls -la solution.md
ls -la prd/PRD-v1.0.md
ls -la prototypes/README.md
ls -la prototypes/sitemap.html
ls -la diagrams/*.png          # ⭐ 必须有 3 个 PNG
ls -la report.html              # ⭐ 必须存在
```

### 内容完整性验证

```bash
# 检查 PRD 章节数
grep -c "^## " prd/PRD-v1.0.md  # 应该 ≥ 12

# 检查原型页面数
ls -1 prototypes/*.html | wc -l  # 应该 ≥ 6

# 检查图表数量
ls -1 diagrams/*.png | wc -l     # 应该 = 3

# 检查聚合页大小
du -h report.html                # 应该 > 50 KB
```

---

## 🎯 执行建议

1. **打印本清单**：每次执行前打印出来，手动勾选
2. **设置提醒**：在关键节点（阶段 3 / 阶段 4）设置提醒
3. **验证优先**：每个阶段结束后，先运行验证清单，再进入下一阶段
4. **记录遗漏**：如果发现遗漏，记录到 `flow-diagnosis-report.md`

---

_清单是记忆的外部化，验证是质量的保证。_ ✅
