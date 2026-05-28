# CHANGELOG · nami-design

> **本文件职责**：版本日志，YYYY.MM.DD 格式。
> **上游**：`../SKILL.md` → frontmatter `version` 字段对应。

---

## v2026.05.11 · L3 完整态升级 ✅

**状态**：内容填充完成，待端到端验证。

### 结构变更
- 拆分为三层目录：**META** / **ASSETS** / **REFERENCES**
- `tokens.css` 迁入 `ASSETS/`
- `design-spec.md` 迁入 `REFERENCES/`
- `page-patterns.md` 拆分为：
  - `ASSETS/page-shells/pattern-1-result.md`（结果页 · 已实现 + 3 条结构性规则）
  - `ASSETS/page-shells/pattern-4-library.md`（资产库 · 占位待 Figma）
  - `REFERENCES/pitfalls.md`（25 条易错点 · 按 Pattern 分组）
  - `REFERENCES/page-list.md`（Pattern 1-6 总表 · 含 2/3/5/6 占位段）

### 新增文件
- `META/CHANGELOG.md`（本文件 · 版本日志）
- `META/GLOSSARY.md`（术语字典 · Token 三级 / 命名空间 / 规则 ABC / Pattern 名词 / 渐变品牌色）
- `META/INSTALL.md`（加载顺序 / 共存优先级 / 深色模式 / 升级路径 / 回滚 / 故障排查）
- `ASSETS/checklist.md`（30 条自检 · 6 类 · Token 来源 6 / 命名空间 4 / 规则 ABC 6 / 深色模式 4 / 渐变 5 / 其他 5）
- `REFERENCES/components.md`（组件规范 · 完整 30 项 token 速查 · Tailwind 配置 · 规则 ABC 详细实现）

### Pattern 1 三条结构性规则新增（实战反馈）
- **S1** · 关闭按钮位置 = 左侧主区右上角（不在顶栏）
- **S2** · 右侧信息区只有左侧 1px 描边（`#ffffff @ 8%`）
- **S3** · 整体不做毛玻璃（顶栏背景实色）

### 7 部件落地
- ✅ Frontmatter 触发词扩至 22 个（业务场景 12 + 品牌技术 10）
- ✅ 三层路由（骨架 / 通用 / 叠加）
- ✅ 硬规则 NEVER/ALWAYS（在重写 SKILL.md 时落地）
- ✅ Token 速查表（精简版主文件 + 完整版 components.md）
- ✅ Tokens 真源 + GLOSSARY 术语字典
- ✅ 30 条自检清单（6 类）
- ✅ 版本管理（CHANGELOG）

### 待办
- [ ] 重写精简 `SKILL.md` 为主路由（≤ 150 行）
- [ ] 端到端验证 3 条 prompt
- [ ] Pattern 4 资产库 Figma 接入后回填

---

## v2026.04.xx · L2.5 基线（旧版）

- 4 文件平铺：`SKILL.md` / `design-spec.md` / `page-patterns.md` / `tokens.css`
- 已有：token 真源 / 骨架库 / 三级溯源 / 规则 ABC
- 缺失：独立 GLOSSARY / 统一自检清单 / 版本管理 / 目录分层
- 备份位置：`./.claude/skills/nami-design.l2.5.bak/`
