# PRD 文档状态索引

> 本文件只标记“当前读哪篇、哪些冻结、何时迁移”，不替代任何功能 PRD 的业务正文。旧 PRD 不因本索引自动重写；后续进入正常业务迭代时再按 `_prd-writing-guide.md` 当前版本迁移。

## 1. 全局规范

| 文档 | 当前状态 | 使用规则 |
|---|---|---|
| `_prd-writing-guide.md` | 当前写作宪法 | 新写 / 大改 PRD 必读；修改前先新增 ADR |
| `_global-exception-conventions.md` | 当前异常文案规范 | 功能 PRD 内联完整文案，并用 HTML 注释锚点溯源 |
| `_global-tracking-conventions.md` | 当前埋点规范 | 功能 PRD 按 X.0 / X.1 / X.2 / X.3 四小节写埋点 |
| `AGENTS.md` | Codex 协作入口规范 | 与 `CLAUDE.md` 同步维护，面向 Codex |
| `CLAUDE.md` | Claude 协作入口规范 | 与 `AGENTS.md` 同步维护，面向 Claude |

## 2. 当前权威 PRD

| 模块 | 当前权威文档 | 状态 | 说明 |
|---|---|---|---|
| 首页 | `prd/features/homepage-v2/homepage.md` | 当前口径 | 新首页迭代优先读本篇；旧 `homepage/homepage.md` 仅在存量引用未迁移时交叉核对 |
| 会员 / 收银台 / 中台权益 | `prd/features/membership/membership-v2.md` | 当前口径 | 新权益、收银台、`position/feature/flat` 传参优先读本篇 |
| 创作工具聚合页 | `prd/features/creation-tools/creation-tools.md` | 活跃旧结构 | 暂不重写；下一次业务迭代迁移到“用户任务流程 + 实现契约”结构 |
| 打光实验室 | `prd/features/creation-tools/relight-lab/relight-lab.md` | 新结构试点 | 已按 ADR 0016 / 0017 写法组织，作为后续复杂工具 PRD 的近似样板 |
| 服装上身 | `prd/features/creation-tools/clothing-tryon.md` | 活跃旧结构 | 暂不重写；保留现有接口契约，后续迭代改成生成链路业务契约 |
| 图片翻译 | `prd/features/creation-tools/image-translate.md` | 活跃旧结构 | 暂不重写；后续迭代清理请求体 / 接口路径 |
| 人像商业精修 | `prd/features/creation-tools/portrait-retouch.md` | 活跃旧结构 | 暂不重写；后续迭代清理请求体 / 接口路径 |
| 商品一键成片 | `prd/features/creation-tools/product-one-click.md` | 活跃旧结构 | 暂不重写；计费链路较复杂，迁移时需先拆实现契约 |
| 图片生成 | `prd/features/image-gen/image-gen.md` | 活跃旧结构 | 暂不重写；存量成功指标冻结，下次迭代顺手清理 |
| 视频生成 | `prd/features/video-gen/video-gen.md` | 活跃旧结构 | 暂不重写；存量成功指标冻结，下次迭代顺手清理 |
| HappyHorse 模型 | `prd/features/video-gen/happyhorse-model.md` | 活跃旧结构 | 暂不重写；依附视频生成主流程 |
| 视频生成特效玩法 | `prd/features/video-gen-effects/video-gen-effects.md` | 活跃旧结构 | 暂不重写；下一次迭代迁移用户任务流程 |
| 资产库 | `prd/features/assets/assets.md` | 活跃旧结构 | 暂不重写；跨域回流字段待回流台账跟踪 |
| 模板预览深链 | `prd/features/preview-deeplink/preview-deeplink.md` | 活跃旧结构 | 暂不重写；依赖首页 / 会员当前口径时优先核对 v2 |
| 广告归因传参 | `prd/features/ad-attribution/ad-attribution.md` | 活跃旧结构 | 暂不重写；章节跳号和成功指标待下次迭代清理 |
| 审核流程 | `prd/features/audit-flow/audit-flow.md` | 跨模块契约 | 可作为审核接入横向规范；功能 PRD 引用时需内联关键结论 |

## 3. 冻结 / 归档文档

| 文档 | 状态 | 处理规则 |
|---|---|---|
| `prd/features/homepage/homepage.md` | 存量冻结 | 不作为新首页第一入口；旧会员 PRD 引用未迁移时可交叉核对 |
| `prd/features/membership/membership.md` | 存量冻结 | 不作为新收银台 / 新权益第一入口；历史会员体系和首页联动引用可交叉核对 |
| `prd/features/video-gen/archived/video-gen-v0.1.23-2026-05-12.md` | 归档 | 仅追溯历史，不作为当前实施依据 |
| `prd/features/video-gen-effects/archived/video-gen-effects-v0.2.1-2026-05-03.md` | 归档 | 仅追溯历史，不作为当前实施依据 |
| `decisions/adr/archived/*.md` | 归档 ADR | 仅追溯历史，不作为当前规范优先入口 |

## 4. 迁移原则

- 新写 PRD 从第一版采用 `_prd-writing-guide.md` 当前骨架。
- 旧 PRD 不批量重写，进入业务迭代时再迁移。
- 旧 PRD 中成功指标、可见来源锚点、接口 schema、ADR 链接等历史痕迹按已接受 ADR 冻结，不单独开返工。
- 若同一模块同时有旧版和新版，优先读本索引标记的“当前权威文档”。
- 涉及删除、移动、归档文件前必须单独确认。

## 5. 变更历史

| 日期 | 版本 | 变更 | 作者 |
|---|---|---|---|
| 2026-06-10 | v0.1 | 新增当前权威 PRD、活跃旧结构、冻结归档与迁移原则索引 | 李默 |
