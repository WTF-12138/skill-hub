# CHANGELOG

## v2026.06.11 — 恢复完整 PRD 工作副本

**版本主题**：以本地 `namivideo` 内容覆盖更新 skill 主体，恢复正式功能 PRD、状态台账、ADR 0013-0018 与跨平台 hook。

### 新增
- `AGENTS.md` 作为 Codex 目录规范入口
- `prd/features/` 下正式功能 PRD 与归档 PRD
- `prd/_document-status.md`、`prd/_open-items-register.md`、`prd/_workspace-maintenance-audit.md`
- ADR 0013-0018，并将 0001 / 0003 移入 `decisions/adr/archived/`
- `.codex/hooks/` 与 Windows PowerShell hook 入口

### 调整
- README / SKILL / prd README 描述改为“PRD 协作知识包”，不再声明只承载规范
- `.gitignore` 增加本地 agent 状态与临时目录排除

---

## v2026.06.07 — 去除实际 PRD 内容

**版本主题**：skill-hub 只保留 PRD 写作规范与校验工具，实际 PRD 内容回收到 `nami-pvideo/spec` 作为唯一真源。

### 删除
- `prd/features/` 下的具体功能 PRD
- `prd/archived/` 下的历史 PRD 和参考样本

### 调整
- README / SKILL / CLAUDE 描述改为“规范包”，不再声明承载实际 PRD 内容
- 写作规范中的当前操作指引改为面向实际 PRD 真源仓库

---

## v2026.06.03 — 首次发布

**版本主题**：从独立仓库 namivideo 迁移到 skill-hub，作为团队 PRD 撰写规范基线发布。

### 新增
- PRD 写作宪法（prd/_prd-writing-guide.md）
- 12 条 ADR 决策记录（decisions/adr/）
- 全局异常文案规范（prd/_global-exception-conventions.md）
- 全局埋点规范（prd/_global-tracking-conventions.md）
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
