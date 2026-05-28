---
description: 启动调研。把任务委托给 research-scout subagent，多渠道结构化输出。
argument-hint: [调研主题]
---

委托给 `research-scout` subagent，调研主题：$ARGUMENTS

要求：
- 至少 2 个独立来源交叉验证
- 输出含摘要 / 关键发现（带 URL）/ 用户原声 / 机会点（RICE）/ 风险
- 中文文本过 humanizer-zh
- 保存到 `projects/<项目名>/research/<日期>-<主题>.md`

如果用户没指定项目名，先问。
