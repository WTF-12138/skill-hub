---
name: pm-os
description: 竞品 & 战略分析工作台 —— 聚焦产品考古、竞品对比、公司深度、创始人画像、商业画布、趋势预测等上游战略分析场景，配套 6 个子智能体并行调度。与 pm-limo（偏执行：需求→PRD→原型→增长）互补。触发词："分析 XX 产品"、"竞品分析"、"XX 公司"、"XX 创始人"、"商业模式"、"趋势"、"写 PRD"、"用户调研"、"定义指标"。
---

# PM-OS：竞品 & 战略分析工作台

> 9 个 Skills + 6 个 Subagents，聚焦 PM 上游的竞品研究与战略判断。
> 与 pm-limo（偏执行：需求→PRD→原型→增长运营）互补，pm-os 偏上游的竞品对比、产品考古、公司/创始人画像、趋势预测。
> 设计目标：结论先行、数据有源、禁止空话、最后给 so what。

---

## 架构总览

```
pm-os/
├── SKILL.md                           ← 你在这里（主路由）
├── REFERENCES/
│   ├── product-archaeology.md         # 产品考古（前世-今生-未来）
│   ├── competitive-analysis.md        # 竞品分析 & 机会识别
│   ├── company-deep-dive.md           # 公司七维分析
│   ├── founder-profile.md             # 创始人七维画像
│   ├── business-model-canvas.md       # 9 格商业模式画布
│   ├── trend-forecaster.md            # 趋势三情景预测
│   ├── prd-writer.md                  # 结构化 PRD 写作
│   ├── user-research-synth.md         # 用户研究综合
│   └── metrics-definer.md             # 指标定义三件套
└── META/
    └── CHANGELOG.md
```

---

## 路由规则

Claude 根据用户输入的关键词，自动匹配对应子 skill：

| 关键词 | 路由到 | 子 skill 文件 |
|---|---|---|
| "分析 XX 产品"、"XX 的前世今生"、"产品调研"、"产品复盘" | 产品考古 | `REFERENCES/product-archaeology.md` |
| "竞品分析"、"对比 X 和 Y"、"X vs Y"、"竞争格局" | 竞品分析 | `REFERENCES/competitive-analysis.md` |
| "分析 XX 公司"、"XX 公司怎么样"、"XX 财报"、"XX 估值" | 公司深度 | `REFERENCES/company-deep-dive.md` |
| "XX 创始人"、"XX 的 CEO"、"XX 的决策风格" | 创始人画像 | `REFERENCES/founder-profile.md` |
| "商业模式"、"商业画布"、"BMC"、"如何赚钱" | 商业画布 | `REFERENCES/business-model-canvas.md` |
| "趋势"、"未来 X 年"、"赛道走向"、"行业方向" | 趋势预测 | `REFERENCES/trend-forecaster.md` |
| "写 PRD"、"产品需求文档"、"功能设计文档" | PRD 写作 | `REFERENCES/prd-writer.md` |
| "用户调研"、"访谈总结"、"用户反馈"、"NPS 分析" | 用户研究 | `REFERENCES/user-research-synth.md` |
| "定义指标"、"成功指标"、"KPI"、"OKR"、"怎么衡量" | 指标定义 | `REFERENCES/metrics-definer.md` |

---

## 全局输出规范（所有子 skill 强制遵循）

### 必须做

- **中文回复**（除非明确要求英文）
- **结论先行**：每份输出第一段就是 TL;DR
- **数据有出处**：每个具体数字标注来源 + 时间戳
- **区分事实和推断**：用【事实】【推断】【假设】标签
- **信息不足时**：写 `[需补充：XX 数据]`，绝不编造
- **表格优先**：对比类信息一律用表格
- **最后给 so what**：每份分析以"对我的启发"和"3 条行动建议"结尾

### 禁止做

- 写官话套话、营销话术（"赋能"、"抓手"、"颗粒度"）
- 用"可能"、"也许"回避结论
- 把搜索结果原样复述
- 没有具体数字的空泛判断（"用户很多"、"增长快"）
- 编造数据

---

## 可用的子智能体（Claude 自动调度）

复杂任务会自动并行调度多个 subagent 收集情报：

| Subagent | 角色 |
|---|---|
| `market-researcher` | 市场数据调研（行业规模、用户量、趋势） |
| `competitive-analyst` | 竞品功能对比、定位差异 |
| `founder-investigator` | 人物背调（教育、履历、风格） |
| `trend-analyst` | 趋势信号识别、未来情景 |
| `data-synthesizer` | 多源信息整合去重 |
| `skeptic-reviewer` | 漏洞识别、压力测试 |

---

## 多视角审查链

每次完成任务后，自动追加 1-2 个最相关视角的审查：

| 短语 | 视角 | 关注什么 |
|---|---|---|
| `审查 as 投资人` | VC | 值不值得投？退出路径？ |
| `审查 as 竞争对手` | 竞争者 | 怎么攻击它？死穴在哪？ |
| `审查 as 用户` | 真实用户 | 为什么用/不用？ |
| `审查 as 工程师` | 技术 | 实现难度、技术债 |
| `审查 as 怀疑论者` | 抬杠 | 论证有漏洞？数据可靠？ |
| `审查 as 高管` | C-level | 战略契合、资源 ROI |

---

## 快速启动

```
分析 Notion 这个产品          → 触发产品考古
对比 Figma 和 Sketch          → 触发竞品分析
分析字节跳动这家公司          → 触发公司深度
张一鸣的决策风格              → 触发创始人画像
Spotify 的商业模式            → 触发商业画布
AI 视频赛道未来 3 年          → 触发趋势预测
为 XX 功能写 PRD              → 触发 PRD 写作
综合这 10 份用户访谈          → 触发用户研究综合
为留存功能定义成功指标        → 触发指标定义
```

---

## 产出保存

所有正式产出保存到 `outputs/` 目录：

| 类型 | 路径模板 |
|---|---|
| 产品考古 | `outputs/产品考古-{产品名}-{YYYY-MM-DD}.md` |
| 竞品分析 | `outputs/竞品分析-{vs产品列表}-{YYYY-MM-DD}.md` |
| 公司分析 | `outputs/公司分析-{公司名}-{YYYY-MM-DD}.md` |
| 创始人画像 | `outputs/创始人画像-{人名}-{YYYY-MM-DD}.md` |
| 商业画布 | `outputs/商业画布-{名称}-{YYYY-MM-DD}.md` |
| 趋势预测 | `outputs/趋势预测-{赛道}-{YYYY-MM-DD}.md` |
| PRD | `outputs/PRD-{功能名}-{YYYY-MM-DD}.md` |
| 用户研究 | `outputs/用户研究-{主题}-{YYYY-MM-DD}.md` |
| 指标定义 | `outputs/指标定义-{功能名}-{YYYY-MM-DD}.md` |
