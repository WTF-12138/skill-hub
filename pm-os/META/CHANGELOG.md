# CHANGELOG

## v2.2.0 — 2026-06-10

新增 2 个 Skills + 3 个 Subagents,强化"实地调研三件套"默认行为。

### 新增 Skills

- **product-interaction-walkthrough** — 产品交互走查(Nielsen 10 启发式 + Growth.Design 心理学 + Baymard 流程审计 + HEART)
- **pricing-reverse-engineering** — 定价反推(沉淀利润测算 + 价格歧视识别 + 真假补贴判断 + Unit Economics)

### 新增 Subagents(三件套实地调研)

- **产品体验员** — 实地走查产品 + 竞品,优先 Playwright MCP,禁止用搜索替代实地访问
- **定价侦探** — 反推定价机制,必给 1 条「反直觉判断」
- **用户声音侦察员** — Reddit / 小红书 / 知乎 / 即刻 / App Store / G2 真实用户原话

### 关键变更

- 主智能体新增**默认必做的"三件套实地调研"**(产品体验员 + 定价侦探 + 用户声音侦察员),不允许只用搜索结果
- 目标产品**强制登录访问**,WebFetch 被拦时按 Playwright MCP → 用户截图 → 用户文字 → 域名授权降级,拿不到一手数据前任务暂停
- 工具调度纪律:P0(Playwright MCP) → P1(WebFetch) → P2(WebSearch) → P3(Bash+curl)兜底链
- 输出规范新增"来源立场标注"(【官方自述】【独立验证】【实地观察】【用户原话】)和"反直觉判断"硬要求
- 产出保存改为**先 Write 后 TL;DR**(对话历史 `/clear` 后会丢,只有磁盘文件能复用)

---

## v1.0.0 — 2026-05-28

首次发布，包含 9 个 PM 分析 Skills：

- **product-archaeology** — 产品考古（前世-今生-未来四时空分析）
- **competitive-analysis** — 竞品分析（Smart/Weak/Implications 三段式 + Insight-Impact-Opportunity）
- **company-deep-dive** — 公司七维深度分析（基本盘/业务/财务/战略/组织/竞争/风险）
- **founder-profile** — 创始人七维画像（早年/轨迹/创立/决策风格/引言/决策复盘/盲点）
- **business-model-canvas** — 9 格商业模式画布 + Unit Economics
- **trend-forecaster** — 趋势预测（6 信号源 + 三情景 + 黑天鹅清单）
- **prd-writer** — 结构化 PRD 写作（先问后写，Aakash Gupta 方法论）
- **user-research-synth** — 用户研究综合（原子化→聚类→评分→洞察）
- **metrics-definer** — 指标定义三件套（主指标 + 护栏 + 反指标）

配套 6 个子智能体：market-researcher、competitive-analyst、founder-investigator、trend-analyst、data-synthesizer、skeptic-reviewer。
