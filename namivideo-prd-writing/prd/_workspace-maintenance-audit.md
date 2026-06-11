# 工作区维护审计清单

> 本文件记录目录复盘中发现的断链、未引用资产、空目录和工具兼容问题。它是清理清单，不授权删除、移动或归档；涉及删除 / 移动 / 归档前必须单独确认。

## 1. 断链清单

| 来源文件 | 失效目标 | 判断 | 建议 |
|---|---|---|---|
| `decisions/adr/0011-PRD去ADR化决策推演与实施文档分离.md` | `../../../decisions/adr/...` | 示例型占位链接，不是实际文件 | 已改成纯文本示例 |
| `prd/features/homepage/homepage.md` | `../../archived/homepage/homepage-v0.7-2026-05-01.md` | 旧首页 PRD 引用的归档文件当前不存在 | 已改成文字说明 |
| `prd/features/homepage/homepage.md` | `../../archived/homepage/homepage-v1.0-2026-05-01.md` | 旧首页 PRD 引用的归档文件当前不存在 | 已改成文字说明 |
| `prd/features/video-gen/archived/video-gen-v0.1.23-2026-05-12.md` | `../../decisions/adr/*.md` | archived 文件相对路径层级错误 | 已修正为 `../../../../decisions/adr/*.md` |
| `prd/features/video-gen-effects/archived/video-gen-effects-v0.2.1-2026-05-03.md` | `../video-gen/video-gen.md` | archived 文件相对路径错误 | 已修正为 `../../video-gen/video-gen.md` |
| `prd/features/video-gen-effects/archived/video-gen-effects-v0.2.1-2026-05-03.md` | `./assets/01.png` / `02.png` / `03.png` | archived 文件图片已按用户确认删除，链接失效 | 已改成文字说明 |

## 2. 图片资产处理记录

| 图片 | 原判断 | 当前处理 |
|---|---|---|
| `prd/features/homepage/assets/首页-分类其他Tab.png` | 旧首页设计稿资产 | 已按用户确认删除 |
| `prd/features/homepage/assets/首页-骨架加载状态.png` | 旧首页设计稿资产 | 已按用户确认删除 |
| `prd/features/homepage/assets/首页-滑动.png` | 旧首页设计稿资产 | 已按用户确认删除 |
| `prd/features/homepage/assets/首页-未登录状态.png` | 旧首页设计稿资产 | 已按用户确认删除 |
| `prd/features/homepage/assets/首页-已登录状态.png` | 旧首页设计稿资产 | 已按用户确认删除 |
| `prd/features/homepage/assets/AI生成水印设置-弹窗.png` | 旧首页 PRD 引用资产 | 已按用户确认删除 |
| `prd/features/video-gen-effects/assets/01.png` | archived 特效玩法 PRD 引用资产 | 已按用户确认删除 |
| `prd/features/video-gen-effects/assets/02.png` | archived 特效玩法 PRD 引用资产 | 已按用户确认删除 |
| `prd/features/video-gen-effects/assets/03.png` | archived 特效玩法 PRD 引用资产 | 已按用户确认删除 |

删除图片后，旧首页 PRD 与 archived 特效玩法 PRD 中仍可能保留文字引用；这些文档按冻结 / 归档规则不在本次同步重写。

## 3. 空目录

| 目录 | 判断 | 建议 |
|---|---|---|
| `.playwright-mcp` | 工具运行遗留空目录 | 已按用户确认删除 |
| `decisions/meetings` | 规范中预留的会议纪要目录 | 保留 |
| `prd/features/membership/assets` | 会员 PRD 预留资产目录 | 已按用户确认删除 |
| `prd/features/homepage/assets` | 图片删除后产生的空目录 | 未在本次低风险目录清单内，待单独确认 |
| `prd/features/video-gen-effects/assets` | 图片删除后产生的空目录 | 未在本次低风险目录清单内，待单独确认 |

## 4. 工具兼容处理记录

| 项 | 处理 |
|---|---|
| Windows 找不到 `bash` | 新增 PowerShell 脚本和 Node hook 入口 |
| macOS / Git Bash 兼容 | 保留原 Bash 脚本 |
| Codex / Claude 双入口 | `.codex/hooks.json` 与 `.claude/settings.json` 均改为 `node .../run-hook.js` |
| 手动自检 | `AGENTS.md` / `CLAUDE.md` 同时记录 Bash 与 PowerShell 两种命令 |

## 5. 变更历史

| 日期 | 版本 | 变更 | 作者 |
|---|---|---|---|
| 2026-06-10 | v0.4 | 修复维护审计中记录的 Markdown 断链：占位链接改文字、历史首页归档链接改文字、archived PRD 相对路径修正 | 李默 |
| 2026-06-10 | v0.3 | 修正图片删除后的审计判断：归档特效玩法 PRD 的图片链接已失效，不再描述为资产在上级目录 | 李默 |
| 2026-06-10 | v0.2 | 记录用户确认删除 9 个图片文件、`.playwright-mcp` 与 `prd/features/membership/assets`；补充图片删除后新增空目录状态 | 李默 |
| 2026-06-10 | v0.1 | 新增断链、未引用资产、空目录和工具兼容审计清单 | 李默 |
