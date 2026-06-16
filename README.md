# skill-hub

> Claude Code Skills 与 PM 工作台集合。

本仓库收纳团队自研和迁入整理的 Claude Code Skills。大多数目录可以作为单个 skill 安装到 `~/.claude/skills/`；`pm-limo/` 是完整 `.claude/` 工作台包，不按单个 skill 安装。

当前仓库地址：`https://github.com/WTF-12138/skill-hub`

---

## 怎么选

| 你要做什么 | 推荐安装 |
|---|---|
| 设计纳米P视频 / Nami.Ai / AIVibe 页面 | `nami-design` |
| 做上游竞品研究、战略分析、定价反推 | `pm-os` |
| 写纳米P视频 PRD 或维护 PRD 规范 | `namivideo-prd-writing` |
| 给 nami-video-web 新增创作工具 | `namivideo-creation-tools` |
| 按流程设计和交付 AI 创作工具 | `ai-tool-playbook` |
| 使用李默的完整 PM 工作台 | `pm-limo` |

---

## 单个 Skills

这些目录根部都有 `SKILL.md`，可直接安装到 `~/.claude/skills/`。

| Skill | 目录 | 说明 | 触发词示例 |
|---|---|---|---|
| `nami-design` | [`nami-design/`](./nami-design/) | 「纳米P视频 / Nami.Ai / AIVibe」UI 设计规范，使用 `--nami-*` 命名空间隔离 TDesign | 纳米P、Nami.Ai、AIVibe、AI 视频、渐变品牌色、`--nami-*` |
| `pm-os` | [`pm-os/`](./pm-os/) | 竞品与战略分析工作台，覆盖产品考古、交互走查、定价反推、竞品对比、公司深度、创始人画像、商业画布、趋势预测、PRD、用户研究、指标定义 | 分析 XX 产品、走查 XX、定价分析、竞品分析、XX 公司、商业模式、趋势、写 PRD |
| `namivideo-prd-writing` | [`namivideo-prd-writing/`](./namivideo-prd-writing/) | 「纳米P视频」PRD 协作知识包，包含 PRD 写作规范、全局异常/埋点规范、ADR、正式功能 PRD、状态台账和校验约定 | 纳米P视频、PRD、写 PRD、产品需求文档、namivideo、ADR |
| `namivideo-creation-tools` | [`dev/`](./dev/) | 「纳米P视频」创作工具 `tool_type` 通用接入指南，覆盖需求确认、domain/UI 分层、云控契约、自检与 review 清单 | 创作工具、tool_type、工具接入、creation-tools、ToolEditorPanel、云控接入 |
| `ai-tool-playbook` | [`ai-tool-playbook/`](./ai-tool-playbook/) | 在 nami-video-web 新增 AI 创作工具的 6 阶段交付方法论，覆盖发现、设计、开发、Prompt、验证、迭代 | AI 工具、新工具、playbook、智能封面、图片编辑、一键广告片、新功能 |

注意：`namivideo-creation-tools` 的仓库目录名是 `dev/`，安装到本地时目录名建议使用 skill name：`namivideo-creation-tools`。

---

## 工作台包

| 包 | 目录 | 说明 | 使用方式 |
|---|---|---|---|
| `pm-limo` | [`pm-limo/`](./pm-limo/) | 李默的执行型 PM 工作台，包含 `CLAUDE.md`、6 个 subagent、7 个 slash command、37 个 skills | 克隆仓库后在 `pm-limo/` 目录下打开 Claude Code |

`pm-limo/` 不是根级 skill：它的根目录没有 `SKILL.md`，不能用下面的单 skill 安装命令。详细说明见 [`pm-limo/README.md`](./pm-limo/README.md)。

---

## 安装单个 Skill

以 `nami-design` 为例。安装其他单个 skill 时，把命令里的 `nami-design` 替换为目标目录；如果安装 `namivideo-creation-tools`，源目录使用 `dev`，目标目录使用 `namivideo-creation-tools`。

### macOS / Linux

```bash
mkdir -p ~/.claude/skills
cd ~/.claude/skills

git clone --filter=blob:none --no-checkout \
  https://github.com/WTF-12138/skill-hub.git _skill-hub-tmp
cd _skill-hub-tmp
git sparse-checkout init --cone
git sparse-checkout set nami-design
git checkout main
mv nami-design ../nami-design
cd ..
rm -rf _skill-hub-tmp
```

### Windows PowerShell

```powershell
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Set-Location "$HOME\.claude\skills"

git clone --filter=blob:none --no-checkout `
  https://github.com/WTF-12138/skill-hub.git _skill-hub-tmp
Set-Location _skill-hub-tmp
git sparse-checkout init --cone
git sparse-checkout set nami-design
git checkout main
Move-Item nami-design ..\nami-design
Set-Location ..
Remove-Item -Recurse -Force _skill-hub-tmp
```

安装完成后重启 Claude Code，输入 `/` 或直接用触发词验证对应 skill 是否生效。

---

## 安装 `namivideo-creation-tools`

这个 skill 的源目录是 `dev/`，推荐安装后的本地目录名保持为 `namivideo-creation-tools`：

```bash
mkdir -p ~/.claude/skills
cd ~/.claude/skills
git clone --filter=blob:none --no-checkout \
  https://github.com/WTF-12138/skill-hub.git _skill-hub-tmp
cd _skill-hub-tmp
git sparse-checkout init --cone
git sparse-checkout set dev
git checkout main
mv dev ../namivideo-creation-tools
cd ..
rm -rf _skill-hub-tmp
```

---

## 使用 `pm-limo`

`pm-limo` 是完整工作台，不复制到 `~/.claude/skills/`：

```bash
git clone https://github.com/WTF-12138/skill-hub.git ~/repos/skill-hub
cd ~/repos/skill-hub/pm-limo
claude
```

在 `pm-limo/` 目录打开 Claude Code 后，`CLAUDE.md`、`.claude/agents/`、`.claude/commands/` 和 `.claude/skills/` 会作为一个整体生效。

---

## 更新与卸载

如果是用 sparse-checkout 安装的单个 skill，最稳妥的更新方式是删除本地旧目录后重新安装。

如果是完整克隆仓库：

```bash
cd ~/repos/skill-hub
git pull
```

卸载单个 skill：

```bash
rm -rf ~/.claude/skills/nami-design
```

Windows PowerShell：

```powershell
Remove-Item -Recurse -Force "$HOME\.claude\skills\nami-design"
```

---

## 贡献新 Skill

1. 在根目录新建 `<skill-name>/` 目录。
2. 根目录必须包含 `SKILL.md`，并带 frontmatter：`name` + `description`。
3. 推荐结构：

   ```text
   <skill-name>/
   ├── SKILL.md          # 主路由 / 入口
   ├── ASSETS/           # token、checklist、骨架等真源
   ├── REFERENCES/       # 子规范、组件、易错点
   └── META/             # CHANGELOG、GLOSSARY、INSTALL
   ```

4. 在本 README 的「单个 Skills」表格里加一行。
5. 如果新增的是 `.claude/` 工作台包，不要放进「单个 Skills」，应放进「工作台包」。

---

## License

根仓库使用 MIT License。

注意：仓库中包含迁入或整理自第三方来源的 skill、脚本、模板或资产。若子目录内有独立的 `LICENSE`、`LICENSE.txt`、`_meta.json` 或 `.clawhub/origin.json`，以该子目录内声明为准；不要默认把所有内容都视为根目录 MIT 授权。
