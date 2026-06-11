---
name: namivideo-prd-writing
description: |
  「纳米P视频」PRD 协作知识包。覆盖 Web 产品 PRD 写作规则、
  全局规范维护、架构决策记录、正式功能 PRD、状态台账，以及 PostToolUse 自动校验。

  覆盖场景：
  - 撰写、评审或微改纳米P视频功能 PRD
  - 微改既有 PRD（不增章原则，ADR 0002/0009）
  - 制定/更新全局规范（异常文案、埋点字段）
  - 立 ADR 决策记录（decisions/adr/）
  - 维护文档状态台账与开放问题清单

  主要文件路由：
  - AGENTS.md / CLAUDE.md：项目宪法（命名约定 / 目录结构 / 自检纪律）
  - prd/_prd-writing-guide.md：PRD 写作宪法（角色 / 输入 / 输出 / 状态机 / 异常 / 验收）
  - prd/_global-exception-conventions.md：全局异常提示与反馈文案规范
  - prd/_global-tracking-conventions.md：全局数据埋点字段与命名规范
  - prd/features/：正式功能 PRD
  - prd/_document-status.md / prd/_open-items-register.md / prd/_workspace-maintenance-audit.md：状态台账
  - decisions/adr/：架构决策记录（0001 / 0003 已归档）
  - .claude/hooks/ 与 .codex/hooks/：PRD 去 UI 化扫描与规范变更影响检测

  工作流程：
  1. 读取 AGENTS.md / CLAUDE.md，确认产品名约定与红线
  2. 读取 prd/_prd-writing-guide.md，掌握输出结构与自检清单
  3. 按场景撰写：新 feature / 微改 / 全局规范 / ADR / 状态台账
  4. 写完后在同一轮跑 prd-ui-scan.sh 校验（PostToolUse hook 兜底）

  触发：纳米P视频、PRD、写 PRD、产品需求文档、namivideo、
  写规范、ADR、纳米需求、纳米PRD、需求文档撰写

  产品名约束：用户面用「纳米P视频」，技术标识符用 namivideo。
  禁用 nami / Nami P-Video 在用户面指代产品。
---

# namivideo-prd-writing

> 「纳米P视频」Web 产品的 PRD 协作知识包，覆盖规范、决策、功能 PRD、状态台账与自动校验。

## 目录总览

```
namivideo-prd-writing/
├── AGENTS.md                              # Codex 目录规范（产品名 / 目录 / 红线 / 自检）
├── CLAUDE.md                              # Claude Code 目录规范（同源约束）
├── .claude/
│   ├── settings.json                      # PostToolUse hook 注册
│   └── hooks/
│       ├── prd-ui-scan.sh                 # PRD 去 UI 化扫描（退出码 2 = 违规）
│       └── spec-change-refs.sh            # 规范变更影响检测（软通知）
├── prd/
│   ├── README.md                          # PRD 目录说明
│   ├── _prd-writing-guide.md              # PRD 写作宪法
│   ├── _global-exception-conventions.md   # 全局异常文案规范
│   ├── _global-tracking-conventions.md    # 全局埋点规范
│   ├── _document-status.md                # 文档状态台账
│   ├── _open-items-register.md            # 开放问题清单
│   ├── _workspace-maintenance-audit.md    # 工作空间维护审计
│   └── features/                          # 正式功能 PRD
└── decisions/
    └── adr/                               # 架构决策记录
```

## 工作模式

### 1. 新功能 PRD

1. 在 `prd/features/` 下创建或修改对应 PRD
2. 遵循 `_prd-writing-guide.md` 的输出结构（TL;DR → 需求 → 状态机 → 异常 → 埋点 → 验收）
3. 异常文案内联完整内容 + 来源锚点（不只引锚点）
4. 埋点遵循 `_global-tracking-conventions.md` §5 的 6 列清单表
5. 写完跑 `.claude/hooks/prd-ui-scan.*` 或 `.codex/hooks/prd-ui-scan.*` 校验

### 2. 微改既有 PRD

- 不增章原则（ADR 0002/0009）：修改在原章节原位改写
- 变更历史追加一条记录到文档底部

### 3. 全局规范更新

- 先在 `decisions/adr/` 新增一条 ADR
- 再修改 `_global-exception-conventions.md` 或 `_global-tracking-conventions.md`
- `spec-change-refs.sh` 会自动提示受影响的 PRD

### 4. 新增 ADR

- 在 `decisions/adr/` 下创建 `NNNN-<标题>.md`（NNNN 为四位递增序号）
- 推翻旧 ADR 时在旧篇顶部标注 `Superseded by #NNNN`

## 核心红线

- PRD 不写视觉/CSS/像素值（hook 自动扫描，违规行退出码 2）
- PRD 必须文档级独立可读（≥ 95% 实施与评审问题不跳文件可闭合）
- 信息密度第一：每行必须承载判断/数据/约束/状态之一
- 产品名用「纳米P视频」，技术标识符用 `namivideo`

## 提交规范

```
<type>(<scope>): <主题>
```

- **type**：`feat` / `fix` / `refactor` / `docs` / `chore`
- **scope**：`features/<feature>` / `global` / `adr` / `prototype`（按实际 PRD 仓库约定调整）
