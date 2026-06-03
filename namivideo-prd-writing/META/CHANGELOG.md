# CHANGELOG

## v2026.06.03 — 首次发布

**版本主题**：从独立仓库 namivideo 迁移到 skill-hub，作为团队 PRD 撰写规范基线发布。

### 新增
- PRD 写作宪法（prd/_prd-writing-guide.md）
- 11 条 ADR 决策记录（decisions/adr/）
- 全局异常文案规范（prd/_global-exception-conventions.md）
- 全局埋点规范（prd/_global-tracking-conventions.md）
- 11 个功能线的 PRD（homepage / membership / video-gen / image-gen / audit-flow / ad-attribution / creation-tools / preview-deeplink / assets / homepage-v2 / video-gen-effects）
- 历史版本 PRD 归档（prd/archived/）
- PostToolUse hook：prd-ui-scan.sh（PRD 去 UI 化自动扫描）
- PostToolUse hook：spec-change-refs.sh（规范变更影响检测）
- SKILL.md / README.md / META 三件套

### 排除
- prototype/demo/admin-tasks/（原型 demo，不属于 PRD 撰写范畴）
- archived/docs/*.pdf（参考文档 PDF，体积过大）
- .playwright-mcp/（Playwright MCP 缓存）

---

## 版本号约定

- 格式：`vYYYY.MM.DD`
- 同日多次发布追加后缀：`vYYYY.MM.DD-N`
