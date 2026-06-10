# skill-hub

> nami-pvideo 的 Claude Code Skills 集合

本仓库收纳团队自研的 Claude Code Skills，供成员一键克隆到本地 `~/.claude/skills/` 使用。

---

## 已收录 Skills

| Skill | 说明 | 触发词示例 |
|---|---|---|
| [nami-design](./nami-design/) | 「纳米P视频 / Nami.Ai / AIVibe」UI 设计规范（L3 完整态），以 `--nami-*` 命名空间隔离 TDesign | 纳米P、Nami.Ai、AIVibe、AI 视频、渐变品牌色、`--nami-*` |
| [pm-limo](./pm-limo/) | 执行型 PM 智能体（完整项目）。36 个 skills + 6 个 agents + 7 个 commands，覆盖竞品调研、需求分析、PRD、原型、增长运营 | 调研、PRD、原型、竞品、需求、方案 |
| [pm-os](./pm-os/) | 竞品 & 战略分析工作台（11 合 1）。聚焦产品考古、产品交互走查、定价反推、竞品对比、公司深度、创始人画像、商业画布、趋势预测等战略分析场景，配套 9 个子智能体并行调度,强制"三件套实地调研"(产品体验员+定价侦探+用户声音侦察员)。与 pm-limo（偏执行）互补，pm-os 偏上游的竞品研究与战略判断 | 分析XX产品、走查XX、定价分析、竞品分析、XX公司、XX创始人、商业模式、趋势、写PRD、用户调研、定义指标 |
| [namivideo-prd-writing](./namivideo-prd-writing/) | 「纳米P视频」PRD 撰写规范包。仅保留 PRD 写作宪法、ADR、全局异常/埋点规范和 PostToolUse 自动校验 hook；实际 PRD 内容以 `nami-pvideo/spec` 为真源 | 纳米P视频、PRD、写 PRD、产品需求文档、namivideo、写规范、ADR、纳米需求 |
| [namivideo-creation-tools](./dev/) | 「纳米P视频」创作工具 `tool_type` 通用接入指南。覆盖需求确认、domain/UI 分层、云控契约、自检与 Review 清单；基于服装上身与图片翻译架构整理 | 创作工具、tool_type、工具接入、creation-tools、ToolEditorPanel、云控接入 |
| [ai-tool-playbook](./ai-tool-playbook/) | 在 nami-video-web 项目新增"AI 创作工具"的全流程方法论。覆盖需求沟通→方案确认→前端开发→Prompt 设计→测试 debug→迭代优化 6 个阶段，配套 5 份产出文档模板与 7 条铁律。与 `namivideo-creation-tools` 配合使用 | AI 工具、新工具、playbook、智能封面、图片编辑、一键广告片、图片翻译、新功能、加一个工具 |

> 后续可继续添加 `tdesign-mobile-ui/`、`tdesign-web-ui/` 等 skill 到根目录。

---

## 安装单个 Skill

以 `nami-design` 为例（其他 skill 同理，把路径段换掉即可）：

**方式 1：sparse-checkout（只拉单个 skill，推荐）**

```bash
cd ~/.claude/skills
git clone --filter=blob:none --no-checkout \
  git@github.com:nami-pvideo/skill-hub.git _skill-hub-tmp
cd _skill-hub-tmp
git sparse-checkout init --cone
git sparse-checkout set nami-design
git checkout main
mv nami-design ../nami-design
cd .. && rm -rf _skill-hub-tmp
```

**方式 2：克隆整个 hub，软链需要的 skill**

```bash
git clone git@github.com:nami-pvideo/skill-hub.git ~/repos/skill-hub
ln -s ~/repos/skill-hub/nami-design ~/.claude/skills/nami-design
```

**方式 3：直接下载（不需要 git 历史）**

```bash
cd ~/.claude/skills
curl -L https://github.com/nami-pvideo/skill-hub/archive/refs/heads/main.tar.gz \
  | tar -xz --strip-components=1 skill-hub-main/nami-design
```

安装完成后重启 Claude Code，输入 `/` 应能看到对应 skill。

---

## 贡献新 Skill

1. 在根目录新建 `<skill-name>/` 目录
2. 必须包含 `SKILL.md`（带 frontmatter：`name` + `description`）
3. 推荐结构：
   ```
   <skill-name>/
   ├── SKILL.md          # 主路由 / 入口
   ├── ASSETS/           # token、checklist、骨架等真源
   ├── REFERENCES/       # 子规范、组件、易错点
   └── META/             # CHANGELOG、GLOSSARY、INSTALL
   ```
4. 在本 README 「已收录 Skills」表格里加一行
5. 提 PR 或直接 push 到 main

---

## License

MIT
