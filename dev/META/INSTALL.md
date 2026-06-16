# 安装说明

本 skill 位于 skill-hub 的 `dev/` 目录，skill 标识为 `namivideo-creation-tools`。

## 安装方式

以 sparse-checkout 为例（推荐，只拉本 skill）：

```bash
cd ~/.claude/skills
git clone --filter=blob:none --no-checkout \
  https://github.com/WTF-12138/skill-hub.git _skill-hub-tmp
cd _skill-hub-tmp
git sparse-checkout init --cone
git sparse-checkout set dev
git checkout main
mv dev ../namivideo-creation-tools
cd .. && rm -rf _skill-hub-tmp
```

或克隆整个 hub 后软链：

```bash
git clone https://github.com/WTF-12138/skill-hub.git ~/repos/skill-hub
ln -s ~/repos/skill-hub/dev ~/.claude/skills/namivideo-creation-tools
```

安装完成后重启 Claude Code，输入 `/` 应能看到 `namivideo-creation-tools`。

## 使用前提

- 目标代码库：`nami-pvideo` 前端 `src/features/creation-tools/` 模块
- 建议配合 `nami-design`（UI 规范）与 `namivideo-prd-writing`（PRD 规范）使用
