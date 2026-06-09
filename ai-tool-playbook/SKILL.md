---
name: ai-tool-playbook
description: 在 nami-video-web 项目中新增"AI 创作工具"（如智能封面、图片编辑、一键广告片、图片翻译、AI 局部编辑等）的全流程方法论。覆盖需求沟通→方案确认→前端开发→Prompt 设计→测试 debug→迭代优化六个阶段，配套 5 份标准产出文档模板。供新人 onboarding 与 Claude 协作时遵循。
---

# AI 工具开发 Playbook（nami-video-web）

## 触发场景

凡是出现以下任意一种情况，进入此 playbook：

- 用户提到「新开发一个工具/功能」「加一个 xx 工具」「做一个 xx 神器」
- 用户在 `src/features/` 下要新建一个工具目录
- 用户引用外部 PRD / 灵感截图，想集成进项目
- 显式调用：用户说"按 playbook 开发"或"用 ai-tool-playbook"

## 七条铁律（凌驾于任何 phase 之外）

这七条是历史用真实问题换来的，任何 phase 内的"灵活变通"都不得违反。

| # | 铁律 | 反面教训来源 |
|---|------|-------------|
| 1 | **新工具默认走 creation-tools 框架** + 同时遵守 **`namivideo-creation-tools` skill** 的接入规范 | AI 局部编辑 / 图片翻译都走这条路，5~10 个文件起步；独立模块要写 20~40 个 |
| 2 | **任务隔离必须用后端 `scene` 字段**，绝不前端过滤 `kwargs.tab_type` | image-edit 用 `tab_type: 'image-edit'` 与已有 `ImageEditorTab` 枚举撞车，导致常规生图任务一并消失 |
| 3 | **大模型默认前端直调起步，但必须同步交付《服务端需求文档》** | smart-cover / product-video 都有 API Key 暴露风险 + CORS 问题 |
| 4 | **重新生成不重调大模型**：kwargs 缓存优化后的 prompt，直接送生图 | smart-cover 决策；省钱省时，行为可预期 |
| 5 | **云控字段缺失时绝对不许 fallback 硬编码兜底**：没数据就显示空态 / 禁用按钮 | 历史上写 `fallbacks.ts` 兜底语言列表 / 模特配置，导致云控失败时用户看不到错而是看到错误数据 |
| 6 | **未确认前别下手砍方案，但确认了就坚决砍**：砍掉的方案要写进 PRD 防反复 | image-edit 砍 9 项（五官微调、本地 CV 假预览…）；smart-cover 砍 4 项（独立 App、轻编辑器…） |
| 7 | **复用优先于新写**：先查 [reference-patterns.md](reference-patterns.md) 的速查表 | 5 个工具复用同一套 taskGenerationService / taskPollingManager / GenerateFooter / userStore |

> **铁律 1 的实操含义**：开始 Phase 3 前先把 `namivideo-creation-tools` skill 的 `integration-guide.md` 通读一遍。本 playbook 是"方法论 + 决策框架"，那份 skill 是"框架代码接入规范"。两者配合使用。

## 阶段总览

```
用户提出想法
    │
    ▼
┌─────────────────────┐     不清楚就问，不要猜
│ Phase 1: 需求收敛    │ ←── 必出: PRD文档.md / 调研数据.md
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Phase 2: 底层方案    │ ←── 必出: 服务端需求文档.md / kwargs 字段表
└─────────┬───────────┘
          ▼
┌─────────────────────┐     先决定: creation-tools 框架 vs 独立模块
│ Phase 3: 前端开发    │ ←── 必复用共享模块（通用 + 框架/独立专属）
└─────────┬───────────┘
          ▼
┌─────────────────────┐     不是所有工具都需要这步
│ Phase 4: Prompt 设计 │ ←── 必出: prompt-skill.md
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Phase 5: 测试 & 改 bug│
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Phase 6: 迭代 & 优化  │ ←── 必出: 开发过程文档.md（最后整理）
└─────────────────────┘
```

每个 phase 都对应一个独立的 markdown 文件，进入该阶段时按需读取。

| Phase | 文件 | 一句话目标 |
|-------|------|-----------|
| 1 | [phase-1-discovery.md](phase-1-discovery.md) | 把"我想做个 xx"变成"PRD 文档" |
| 2 | [phase-2-design.md](phase-2-design.md) | 把"PRD"变成"数据流图 + 服务端需求" |
| 3 | [phase-3-implementation.md](phase-3-implementation.md) | 把"方案"变成"可运行的前端" |
| 4 | [phase-4-llm-prompt.md](phase-4-llm-prompt.md) | 把"用户输入"变成"高质量生图 prompt" |
| 5 | [phase-5-verify.md](phase-5-verify.md) | 把"能跑"变成"经得起 9 个场景测试" |
| 6 | [phase-6-iterate.md](phase-6-iterate.md) | 把"能用"变成"用户觉得顺手" |

## 必查 / 必复用清单（速查表）

进入开发前先扫一眼这两份：

- [reference-patterns.md](reference-patterns.md) — 5 个已有工具横向对比表（哪些用了 creation-tools 框架、哪些两步调用、scene 标识、路由路径…）
- [docs-templates.md](docs-templates.md) — 5 份标准产出文档的骨架模板

## 与 Claude 协作的元规则

这一节是给 Claude 看的（也给后续接手的人看）：

1. **进入新 phase 时必须先读对应 phase 文件**，不要凭记忆操作
2. **进入 Phase 1 时优先用 AskUserQuestion 收敛**，不要自顾自地"假设需求"
3. **每个 phase 退出前必须问用户："还有什么没对齐的？"**，否则下一 phase 容易返工
4. **bug 修复优先定位前后端边界**（看 Network 面板，区分服务端 bug / 前端 bug），别上来就改前端
5. **被用户纠正时把"为什么"写进文档**（开发过程文档.md），不光记结论
6. **不要省略产出文档**，新人 onboarding 全靠这 5 份

## 已有工具索引

| 工具 | 路由 | 分支 | 模式 |
|------|------|------|------|
| 图片编辑 | `/image-edit` | feature-run-test_20260525 | 独立模块（早期，含全部教训） |
| 一键广告片 | `/product-video` | feature-add-product-video_20260527 | 独立模块（多步流程） |
| 图片翻译 | `/tools/image_translate`（已迁移） | feature-translate-image_20260529 | 早期独立模块 → 已迁入 creation-tools 框架 |
| 智能封面 | `/smart-cover` | feature-Smart-Cover_20260602 | 独立模块（完整方法论范本，6 平台） |
| AI 局部编辑 | `/tools/<tool_type>` | feature-enhance-editing_20260603 | 接入 creation-tools 框架 |

要看具体怎么做的，去对应分支的 `src/features/<tool>/docs/` 找文档；smart-cover 是最齐全的范本。
