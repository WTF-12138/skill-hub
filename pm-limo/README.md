# pm-limo

> 李默的产品经理 AI 工作台。基于 Claude Code 原生规范（`.claude/`），从 6 个 OpenClaw 龙虾合并而来。

## 这是什么

- **李默的助手**（主入口）：执行型 PM，覆盖需求澄清 → 方案 → PRD → 原型
- **6 个 subagent**：research-scout / ux-designer / growth-operator / strategy-reviewer / prd-writer / skill-curator
- **7 个 slash command**：`/research` `/proto` `/prd` `/heartbeat` `/jobs-review` `/xl-question` `/yiming-loop`
- **37 个 skill**，按六类组织：research(5) / planning(3) / design(8) / growth(7) / thinking(3) / utils(11)
- **3 个思维模型**：张一鸣 / 乔布斯 / 张小龙（作为可 invoke 的 skill，不是独立人设）

## 目录结构

```
pm-limo/
├── CLAUDE.md                       # 李默的助手主入口 + 路由表
├── .claude/
│   ├── settings.json               # 权限白名单 + hooks
│   ├── hooks/                       # 提示与规范提醒
│   ├── agents/                     # 6 个 subagent
│   ├── skills/
│   │   ├── research/               # 调研类（5）
│   │   ├── planning/               # 规划类（3）
│   │   ├── design/                 # 设计类（8）
│   │   ├── growth/                 # 运营类（7）
│   │   ├── thinking/               # 思维模型（3）
│   │   └── utils/                  # 基础工具（11）
│   └── commands/                   # 斜杠命令
├── memory/                         # 长期记忆 YYYY-MM-DD.md
├── projects/                       # 实际项目产出
└── archive/                        # 6 龙虾原始备份（只读）
```

## 怎么用

### 启动
在本目录 `pm-limo/` 下打开 Claude Code 即可，李默的助手会自动加载 CLAUDE.md。

### 典型工作流

1. **从模糊想法开始**：直接说"我想做 X"，李默的助手走需求澄清
2. **要调研**：`/research <主题>` 或直接说"调研一下..."
3. **要原型**：`/proto <描述>` 或说"做一个 iOS 原型"
4. **要 PRD**：`/prd <主题>`
5. **要被质疑**：`/xl-question` 或 `/jobs-review`
6. **要打通战略**：`/yiming-loop`

### 路由原则

- 关键词命中 → 李默的助手自动委托对应 subagent
- 战略 / 质疑 / 思维模型 → 用 `/` command 显式触发
- 不知道用啥 → 直接问李默的助手

## 与原 6 龙虾的对应关系

| 原龙虾 | 去向 |
|---|---|
| 产品经理（李默的助手） | 主干，CLAUDE.md + planning skills |
| 产品交互设计师 | `skills/design/ux-design-pro/` 单 skill 包 |
| 知识付费产品运营官 | `skills/growth/*` + `agents/growth-operator.md` |
| 一鸣产品思维导师 | `skills/thinking/zhang-yiming-skill/` + `commands/yiming-loop.md` |
| 乔布斯产品战略官 | `skills/thinking/steve-jobs-skill/` + `commands/jobs-review.md` |
| 小龙产品规划师 | `skills/thinking/zhangxiaolong-perspective/` + `commands/xl-question.md` |

原始备份如需保留，放在本地 `archive/`，该目录已被 `.gitignore` 排除。

## 红线（即便在 auto-accept）

- 删文件 / 改 .env / 数据库变更 / git push / 全局安装 / 公开发布

## 验证

跑这三条确认主项目工作正常：

1. **调研**："帮我调研得到 App 的会员定价" → 应进 research-scout
2. **设计**："做一个 iOS 高保真定价页原型" → 应进 ux-designer，走 5 步协议
3. **质疑**："让张小龙看一下这个方案" → 应进 `/xl-question`

## 风险点

- HEARTBEAT 机制（OpenClaw 周/月巡检）已抛弃，需要时手动跑 `/yiming-loop` 复盘
- SKILL_CALL_POLICY 铁律靠 subagent 系统提示自律，Claude Code 不强制
- archive 体积约 100MB+，已加 .gitignore

## 版本

- v1.0 / 2026-05-25 / 从 6 龙虾合并初始化
