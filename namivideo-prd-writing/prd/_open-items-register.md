# 待确认与待回流台账

> 本文件是索引，不替代各 PRD 底部的「冲突与待确认项」。具体背景、现状和业务判断仍以原 PRD 为准；本台账用于集中看到哪些事项跨文档积压、哪些需要回流到全局规范或中台配置。

## 1. 使用规则

- 新增 PRD 的待确认项仍写在本 PRD 底部，本文件只同步登记索引。
- “待回流”指已在功能 PRD 内先定义，但需要沉淀到全局异常规范、埋点规范、会员中台枚举、CMS 模板或研发接口规范。
- 状态枚举：`待确认` / `待回流` / `处理中` / `已关闭` / `冻结`。
- 旧 PRD 不因本台账自动重写；进入业务迭代时由对应 PRD 一并更新。

## 2. 高优先级待处理

| 编号 | 来源 | 类型 | 当前事项 | 建议处理 |
|---|---|---|---|---|
| O-001 | `relight-lab.md` C1 | 待回流 | 新增埋点 key、ext、type | 回流到 `_global-tracking-conventions.md` §3.1 / §3.3 / §3.4；若新增 key 保持独立，按埋点规范评估是否需要 ADR |
| O-002 | `relight-lab.md` C2 | 待回流 | 打光实验室新增异常 key | 稳定后回流到 `_global-exception-conventions.md`；未稳定前保留本 PRD 定义 |
| O-003 | `relight-lab.md` C10 / C11 | 待回流 | `relight_lab` 权益卡点与收银台 `feature` 枚举 | 运营按会员中台模板注册；同步到 `membership-v2.md` 的 feature 枚举 |
| O-004 | `relight-lab.md` C12 / C13 | 待确认 | 生成链路接口规范与原图压缩口径 | 由研发接口规范和公共上传链路确认；PRD 不内联接口 schema |
| O-005 | `creation-tools/*` C1 | 待回流 | 多个创作工具新增独立埋点 key | 批量评估是否继续按工具拆 key，或归入 `namivideo_creation_tools` 下拆 attr |
| O-006 | `homepage-v2.md` Q9 / `creation-tools.md` Q1 | 待确认 | 首页「查看更多」跳转目标与创作工具集合页关系 | 建议以 `creation-tools.md` 为目标页，关闭两个 PRD 的重复待确认 |
| O-007 | `assets.md` / `image-gen.md` / `video-gen.md` | 待回流 | 跨域一键同款 / 转视频的来源字段 | 统一 `source_module` / `source_work_id` / `source_image_*` 口径，沉淀到埋点扩展字段 |

## 3. 按文档聚合

| PRD | 待确认 / 待回流密度 | 处理建议 |
|---|---:|---|
| `prd/features/assets/assets.md` | 高 | 跨域回流字段、资产库策略和回流分析相关项优先整理 |
| `prd/features/image-gen/image-gen.md` | 高 | 与视频生成、资产库的跨域承接字段一起处理 |
| `prd/features/video-gen/video-gen.md` | 高 | 与图片生成、资产库统一来源字段；成功指标下次迭代顺手清理 |
| `prd/features/video-gen/happyhorse-model.md` | 高 | 模型接入字段与计费口径跟随视频生成主流程统一 |
| `prd/features/membership/membership.md` | 高但冻结 | 不改旧文；新增权益 / 收银台口径转向 `membership-v2.md` |
| `prd/features/homepage-v2/homepage.md` | 中高 | 首页导航、工具箱跳转、灵感中心模型 ID 等应在下一次首页迭代集中关闭 |
| `prd/features/creation-tools/*.md` | 中高 | 多数为工具级埋点 key、feature 枚举和接口契约旧写法；后续按工具迭代迁移 |
| `prd/features/creation-tools/relight-lab/relight-lab.md` | 中 | 作为新结构试点，优先关闭中台卡点、埋点回流、接口规范跳转三类事项 |
| `prd/features/ad-attribution/ad-attribution.md` | 低 | 章节跳号和成功指标下次迭代处理 |

## 4. 回流归口

| 归口 | 典型事项 | 处理规则 |
|---|---|---|
| `_global-tracking-conventions.md` | 新 key / ext / type / 扩展字段 | 新 key 先评估是否需要 ADR；ext / type 稳定后回流示例池 |
| `_global-exception-conventions.md` | 跨工具复用异常 key / 文案 | 功能内先定义，复用 ≥2 次后回流 |
| `membership-v2.md` | `feature` 枚举、收银台 `position/feature/flat` 场景 | 新卡点 PRD 定义后，同步到会员当前权威文档 |
| 研发接口规范 | 接口路径、请求体 JSON、响应字段、SDK 方法名 | 不进入产品 PRD；产品 PRD 只保留业务输入、顺序、状态和结果规则 |
| CMS / 运营后台模板 | 工具配置字段、权益卡点注册、发布校验 | 产品 PRD 写业务配置契约，后台模板由对应系统维护 |

## 5. 变更历史

| 日期 | 版本 | 变更 | 作者 |
|---|---|---|---|
| 2026-06-10 | v0.1 | 新增跨 PRD 待确认 / 待回流索引，先聚合高优先级事项和归口规则 | 李默 |
