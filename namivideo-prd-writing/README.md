# namivideo-prd-writing

> 「纳米P视频」PRD 撰写规范包 — PRD 写作宪法 + 全局规范 + ADR + 自动校验 hook

本 skill 只分发写作规范和校验工具，不承载实际功能 PRD 内容。实际 PRD、PRD 草稿、API 和 CMS 字段说明以 [`nami-pvideo/spec`](https://github.com/nami-pvideo/spec) 为真源。

---

## 包含的模块

| 模块 | 路径 | 用途 |
|------|------|------|
| PRD 写作宪法 | `prd/_prd-writing-guide.md` | 角色心智、输出结构、状态机、异常 checklist、自检清单 |
| 全局异常文案规范 | `prd/_global-exception-conventions.md` | 统一异常提示与反馈文案 |
| 全局埋点规范 | `prd/_global-tracking-conventions.md` | 埋点字段命名与 6 列清单表 |
| 架构决策记录 | `decisions/adr/` | 12 条 ADR（去 UI 化 / 文档独立可读 / 信息密度等） |
| PostToolUse hook | `.claude/hooks/` | prd-ui-scan.sh（UI 描述自动扫描）+ spec-change-refs.sh（规范变更影响检测） |

## 实际 PRD 真源

- 正式 PRD / 草稿 / API / CMS 字段说明：`nami-pvideo/spec`
- 本仓库不再保留 `prd/features/` 和 `prd/archived/` 的实际内容，避免 skill 分发包与 spec 仓库发生真源漂移。

## 安装

参考 [skill-hub README](../README.md) 的「安装单个 Skill」部分，将路径段替换为 `namivideo-prd-writing`。

详细安装步骤见 [META/INSTALL.md](META/INSTALL.md)。

## 使用

安装后重启 Claude Code，输入与「纳米P视频」「PRD」「写 PRD」等关键词相关的指令即可触发。

详细使用说明见 [SKILL.md](SKILL.md)。
