# namivideo — 纳米P视频 Web 产品需求空间

本目录用于沉淀「纳米P视频」Web 产品的需求文档、交互原型、决策记录。所有在本目录下的工作，必须遵守以下约定；如需调整约定，先改本文件，再改实践。

## 产品命名约定（所有 PRD 必须遵守）

- **产品正式名**：**纳米P视频**。所有 PRD 正文、标题、术语表、用户可见文案中一律使用中文名。
- **`namivideo`**：仅为**技术标识**，只在下列语义下使用：
  - 目录 / 文件路径（如 `namivideo/prd/features/...`）
  - 埋点 key（如 `namivideo_vip`、`namivideo_home`）
  - 云控开关 key（如 `namivideo_membership_enable`）
  - 业务 appkey 引用
  - 代码标识符 / 仓库名
- **禁止**用 `namivideo` 在正文里指代产品本身（如"namivideo 接入 SDK""namivideo 首页"应写作"纳米P视频接入 SDK""纳米P视频首页"）。
- 新建 PRD / ADR / 会议纪要时，开头自检一次产品名用法。

## 目录结构

```
namivideo/
├── CLAUDE.md                              # 本文件：目录规范（先读再动手）
├── prd/                                   # PRD 主文档
│   ├── _prd-writing-guide.md              # 【写作宪法】写 PRD 前必读
│   ├── _global-exception-conventions.md   # 【全局规范】异常提示与反馈文案
│   ├── _global-tracking-conventions.md    # 【全局规范】数据埋点字段与命名
│   ├── features/                          # 分功能模块 PRD，一个功能一个 md
│   └── archived/                          # 归档资料（历史文档、已被规范取代的素材）
├── prototype/                             # 交互稿与原型 demo（规划中）
│   ├── wireframes/                        # 线框图、交互说明（md + 图片）
│   └── demo/                              # 可运行的原型代码（HTML/React 等）
└── decisions/                             # 会议纪要与决策记录
    ├── meetings/                          # 会议纪要，按日期命名
    └── adr/                               # 关键决策记录（Architecture Decision Record）
```

**文件命名惯例**：
- `_` 下划线开头：项目级规范文档，评审/写作前必读
- 无前缀：正式交付的 PRD / 原型 / 决策
- `archived/`：历史资料，仅供追溯，不作为当前依据

## 命名约定

- 文件/目录：全小写短横线，英文为主（如 `user-login.md`、`video-upload-flow.md`）
- 会议纪要：`YYYY-MM-DD-主题.md`（如 `2026-04-30-kickoff.md`）
- 决策记录：`NNNN-决策标题.md`，NNNN 为四位递增序号（如 `0001-video-codec-choice.md`）
- 功能 PRD：以功能名命名，不加 `prd-` 前缀（目录已表达语义）
- 图片/截图：随文档就近存放，放在同级 `assets/` 子目录

## 文档写作约定

- **写 PRD 前必读 [`prd/_prd-writing-guide.md`](./prd/_prd-writing-guide.md)**，该文件是本项目 PRD 的写作宪法，覆盖角色心智、输入处理、输出结构、状态机、异常 checklist、验收标准、自检清单等全套规范
- **「文档闭环」是本项目 PRD 的第一原则**：读者只读本 PRD 即可闭合业务判断与实施契约；正文前半部分先用「用户任务流程」讲清一次完整使用，CMS / 上传 / 生成链路业务 / Prompt / 权益计费 / 数据等落地边界进入「实现契约」层。具体接口路径、请求体 JSON、响应字段和 SDK 方法名不进产品 PRD，归研发接口规范维护；规范层内容（异常文案、埋点字段通用定义）仍需内联完整内容 + HTML 注释来源锚点
- **信息密度第一（见 guide §0.5）**：不设行数上限，靠密度规则倒逼——每行必须承载判断/数据/约束/状态之一；占位行（"无/沿用/参见"）在 20 行连续窗口内 ≤ 1；同一规则/文案/字段定义在单篇内不重复 ≥ 2 次；禁套话黑名单命中即删
- 一律使用 Markdown；图表优先用 Mermaid，复杂图再用图片
- 每篇 PRD 头部**推荐**包含元信息表（格式见 guide §0，业务稳定的 PRD 可按 ADR 0007 省略），变更历史小节统一置于文档底部（格式见 guide §13，单条 ≤ 5 行）
- 结论先行：每篇文档首段写 TL;DR（不超过 5 行）
- 需求描述按 guide §4 / §5 展开：第一章固定写「用户任务流程」，核心能力按能力拆而非按 UI 控件堆叠，简单子功能默认用四列表格（触发 / 行为 / 约束 / 异常）；CMS / 资源上传 / 生成链路业务 / Prompt / 权益与计费等进入「实现契约」章节，空段直接省略，不再"显式写『无』"
- 异常处理按 [`prd/_global-exception-conventions.md`](./prd/_global-exception-conventions.md) §4 的「内联完整文案 + 来源锚点」格式撰写——**禁止只引锚点不写文案**；读者不跳文件即可读到所有文案
- 每篇 PRD 必须有独立的「数据埋点」章节，遵循 [`prd/_global-tracking-conventions.md`](./prd/_global-tracking-conventions.md) §5 与 guide §11 的埋点四小节要求；字段通用定义、上报通道、去重防抖和异常上报策略按当前埋点规范内联，并用 HTML 注释锚点溯源
- 修改 `_prd-writing-guide.md`、`_global-exception-conventions.md`、`_global-tracking-conventions.md` 前先在 `decisions/adr/` 新增一条 ADR，再改文档

## 版本与归档

- 重大变更在文档内维护「变更历史」小节，不依赖 git log 一个地方
- 废弃的文档移到同级 `archived/` 子目录，不直接删除
- 决策一旦写入 `decisions/adr/`，不修改原文；需要推翻时新写一篇并在旧篇顶部标注 Superseded by #NNNN

## Claude 协作约定

- 改动文档前先读相关功能 PRD、全局规范和已有 ADR，避免与既有决策冲突；当前目录没有 `overview.md`，不得把它作为必读前置
- 生成新 PRD 前，先确认：用户是谁、核心场景、验收口径三项齐全；缺关键信息时先给最合理方案，再问是否调整
- 不主动生成 README.md（除非明确要求）
- 不在文档中堆砌 emoji 和营销话术，保持可评审的专业度

## 红线（继承全局规则）

- 删除文档、目录、决策记录前必须确认
- 不提交任何含有密钥、内部链接 token 的内容
- 对外公开（导出、发群、发 wiki）前必须人工确认

## PRD 自检纪律（硬性，每次 Write/Edit `prd/**/*.md` 后强制执行）

写完或改完任何 PRD 文件后，**在同一轮回复内**必须跑 §10.1「去 UI 化」扫描，扫到非例外行立即修完再交付，不要用"已自检"口头搪塞：

```bash
# macOS / Git Bash
bash .claude/hooks/prd-ui-scan.sh <刚改的 PRD 绝对路径>

# Windows PowerShell
powershell -ExecutionPolicy Bypass -File .claude/hooks/prd-ui-scan.ps1 <刚改的 PRD 绝对路径>
```

- 退出码 0：静默通过；继续下一步
- 退出码 2：打印违规行 → 立即原位重写违规段（用业务语言替换：「高亮/次级色/视觉反馈/视觉规则以设计稿为准」等），改完重跑至通过
- 例外章节（变更历史 / 开发跳转清单 / 写作约束 / 术语表 + 围栏代码块）允许出现 px / 色值 / 尺寸

**同一事件 PostToolUse hook 会自动跑同一脚本**（见 `.claude/settings.json`）——hook 的作用是兜底拦截，不是替代主动自检。hook 报错 = 已违规进文件，应当作返工信号而不是"让 hook 查就行"。

违规词识别表（非穷举）：`数字+px`、`#XXX` 色值、`rgba(...)`、`backdrop-blur`、`opacity 0.X`、`border-radius` / `圆角 数字`、`padding:` / `margin:`、`linear-gradient`、`数字×数字` 尺寸乘号、`font-size` / `font-weight`、`Medium` / `Regular` / `Semibold` 字重名。
