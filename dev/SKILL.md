---
name: namivideo-creation-tools
description: |
  「纳米P视频」创作工具 tool_type 通用接入指南。覆盖新工具接入前的需求确认、
  domain/UI 分层架构、云控契约、提交参数约定，以及开发完成自检与 Review 清单。
  基于服装上身（clothing_tryon）与图片翻译（image_translate）重构后的架构整理。

  覆盖场景：
  - 接入新的创作工具（tool_type + Panel + domain）
  - 与用户/产品确认 tool_type、云控 CMS、Figma 设计稿
  - 开发完成后的模块边界 / 架构 / 跨模块 Review

  主要文件路由：
  - REFERENCES/integration-guide.md：完整接入指南（架构、步骤、云控、UI 手册）
  - ASSETS/requirements-template.md：接入前需求确认话术与云控草案
  - ASSETS/self-check.md：新增工具自检表（§11）
  - ASSETS/review-checklist.md：提 PR 前 Review 清单（§15）
  - META/GLOSSARY.md：tool_type / scene / registry 等术语

  工作流程：
  1. 接入前：用 ASSETS/requirements-template.md 与用户确认四项必确认项
  2. 开发中：按 REFERENCES/integration-guide.md §6 逐步接入
  3. 自测：跑 ASSETS/self-check.md
  4. 提 PR 前：跑 ASSETS/review-checklist.md

  触发：创作工具、tool_type、工具接入、creation-tools、
  服装上身、图片翻译、ToolEditorPanel、云控接入、namivideo_your_tool
---

# namivideo-creation-tools · 创作工具接入

> 本文件是**主路由**（≤ 150 行）。按场景跳转到子文件，不要一次性加载全部内容。
> 完整指南在 `REFERENCES/integration-guide.md`；版本记录见 `META/CHANGELOG.md`。

---

## 30 秒速决 · 我该读哪个文件？

| 用户意图 | 先读 | 再读 |
|---|---|---|
| 准备接入新工具，尚未写代码 | `ASSETS/requirements-template.md` | `REFERENCES/integration-guide.md` §5–§6 |
| 了解架构分层与目录模板 | `REFERENCES/integration-guide.md` §1–§3 | `META/GLOSSARY.md` |
| 正在写 domain / Panel 代码 | `REFERENCES/integration-guide.md` §6–§9 | §10 参考工具对照 |
| 功能自测 | `ASSETS/self-check.md` | `REFERENCES/integration-guide.md` §12 |
| 提 PR 前 Review | `ASSETS/review-checklist.md` | §15.10 PR 描述模板 |
| 术语不清（scene / registry / patch）| `META/GLOSSARY.md` | — |
| 安装本 skill | `META/INSTALL.md` | — |

---

## 硬规则 · NEVER / ALWAYS

1. **ALWAYS** `tool_type` 作为唯一标识：路由、`scene`、云控 key、任务筛选一致
2. **ALWAYS** 每个工具独立 Panel + 独立 `domain/yourTool/`，**NEVER** 在 Panel 里 `if (toolType)` 混写两套业务
3. **ALWAYS** 公共能力走 `domain/common/` + `CREATION_TOOL_REGISTRY` 表驱动
4. **ALWAYS** 接入前完成四项确认（tool_type、工具名、云控、Figma），**NEVER** 用占位值硬编码
5. **ALWAYS** 云控无数据时展示空态或禁用，**NEVER** 用 `fallbacks` 硬编码兜底
6. **ALWAYS** 新增工具只注册 `CREATION_TOOL_TYPES` + `TOOL_EDITOR_REGISTRY`，**NEVER** 改 `router/index.tsx`
7. **ALWAYS** 会员 / 登录 / 积分逻辑与已有 Panel 一致，**NEVER** 自造一套流程
8. **ALWAYS** 未经用户确认，**NEVER** 修改已有工具 Panel / domain / common 行为

---

## 标准接入流程

```
§5 需求确认（ASSETS/requirements-template.md）
  → §6 接入实现（REFERENCES/integration-guide.md）
  → §11 自检（ASSETS/self-check.md）
  → §15 Review（ASSETS/review-checklist.md）
  → pnpm tsc --noEmit + 手工链路回归
```

---

## 目录结构

```
dev/
├── SKILL.md                              # 本文件：主路由
├── REFERENCES/
│   └── integration-guide.md              # 完整接入指南
├── ASSETS/
│   ├── requirements-template.md        # 接入前确认话术 + 云控草案
│   ├── self-check.md                     # 新增工具自检表
│   └── review-checklist.md               # 提 PR 前 Review 清单
└── META/
    ├── INSTALL.md                        # 安装说明
    ├── CHANGELOG.md                      # 版本记录
    └── GLOSSARY.md                       # 术语表
```

---

## 参考实现

| 工具 | tool_type | domain | Panel |
|---|---|---|---|
| 服装上身 | `clothing_tryon` | `domain/clothingTryOn/` | `ClothingTryOnEditorPanel.tsx` |
| 图片翻译 | `image_translate` | `domain/imageTransform/` | `ImageTranslateEditorPanel.tsx` |

差异对照见 `REFERENCES/integration-guide.md` §10。
