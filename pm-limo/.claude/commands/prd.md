---
description: 起草 PRD。委托 prd-writer，按 12 章节输出，过 pm-output-standards 质量门禁。
argument-hint: [PRD 主题或基于哪份方案]
---

委托给 `prd-writer` subagent，PRD 主题：$ARGUMENTS

前置检查：
- 需求是否已澄清？没有则先回到李默的助手做需求澄清
- 方案是否已选定？没有则先做方案设计
- 调研发现是否齐备？没有则补 research

PRD 必须：
- 12 章节齐全（背景 / 用户 / 需求 / 功能 / 规格 / 流程 / 指标 / 非功能 / 风险 / 里程碑 / 验收 / 附录）
- 每个功能有验收标准
- 中文过 humanizer-zh
- 保存为 `projects/<项目名>/PRD-vN.md`
