# namivideo-prd-writing

> 「纳米P视频」PRD 协作知识包 — PRD 写作宪法 + 全局规范 + ADR + 正式功能 PRD + 自动校验 hook

本 skill 分发纳米P视频 Web 产品需求空间的当前工作副本，覆盖规范、决策记录、正式功能 PRD、状态台账与跨平台校验工具。使用前先读 `AGENTS.md` / `CLAUDE.md`，涉及规范调整时先立 ADR，再改实践。

---

## 包含的模块

| 模块 | 路径 | 用途 |
|------|------|------|
| 项目规则 | `AGENTS.md` / `CLAUDE.md` | 产品命名、目录结构、红线、自检纪律 |
| PRD 写作宪法 | `prd/_prd-writing-guide.md` | 角色心智、输出结构、状态机、异常 checklist、自检清单 |
| 全局异常文案规范 | `prd/_global-exception-conventions.md` | 统一异常提示与反馈文案 |
| 全局埋点规范 | `prd/_global-tracking-conventions.md` | 埋点字段命名、上报通道、去重防抖和异常上报策略 |
| 正式功能 PRD | `prd/features/` | 首页、会员、视频生成、创作工具、素材库、审核链路等功能 PRD |
| 状态台账 | `prd/_document-status.md` / `prd/_open-items-register.md` / `prd/_workspace-maintenance-audit.md` | 文档状态、开放问题、空间维护审计 |
| 架构决策记录 | `decisions/adr/` | ADR 0002-0018；0001/0003 已归档到 `decisions/adr/archived/` |
| PostToolUse hook | `.claude/hooks/` / `.codex/hooks/` | PRD 去 UI 化扫描 + 规范变更影响检测 |

## 安装

参考 [skill-hub README](../README.md) 的「安装单个 Skill」部分，将路径段替换为 `namivideo-prd-writing`。

详细安装步骤见 [META/INSTALL.md](META/INSTALL.md)。

## 使用

安装后重启 Claude Code，输入与「纳米P视频」「PRD」「写 PRD」等关键词相关的指令即可触发。

详细使用说明见 [SKILL.md](SKILL.md)。
