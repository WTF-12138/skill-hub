# 安装指南

## 方式 1：sparse-checkout（推荐，只拉单个 skill）

```bash
cd ~/.claude/skills
git clone --filter=blob:none --no-checkout \
  https://github.com/WTF-12138/skill-hub.git _skill-hub-tmp
cd _skill-hub-tmp
git sparse-checkout init --cone
git sparse-checkout set namivideo-prd-writing
git checkout main
mv namivideo-prd-writing ../namivideo-prd-writing
cd .. && rm -rf _skill-hub-tmp
```

## 方式 2：克隆整个 hub，软链需要的 skill

```bash
git clone https://github.com/WTF-12138/skill-hub.git ~/repos/skill-hub
ln -s ~/repos/skill-hub/namivideo-prd-writing ~/.claude/skills/namivideo-prd-writing
```

## 方式 3：直接下载（不需要 git 历史）

```bash
cd ~/.claude/skills
curl -L https://github.com/WTF-12138/skill-hub/archive/refs/heads/main.tar.gz \
  | tar -xz --strip-components=1 skill-hub-main/namivideo-prd-writing
```

## 安装后验证

1. 重启 Claude Code
2. 输入 `/` 确认 `namivideo-prd-writing` 出现在 skill 列表
3. 输入「我要写一个新的 PRD」确认 skill 被触发
4. 检查 hook 权限（macOS / Linux）：
   ```bash
   chmod +x ~/.claude/skills/namivideo-prd-writing/.claude/hooks/*.sh
   ```

## 升级

```bash
cd ~/.claude/skills
rm -rf namivideo-prd-writing
# 重新执行方式 1 / 2 / 3 任一
```

## 卸载

```bash
rm -rf ~/.claude/skills/namivideo-prd-writing
```

## 故障排查

| 问题 | 解决 |
|------|------|
| hook 不触发 | 检查 `.sh` 文件执行权限：`chmod +x .claude/hooks/*.sh` |
| hook 报错路径找不到 | 确认当前工作目录为 skill 安装目录 |
| 中文乱码 | 确认文件编码为 UTF-8（无 BOM） |
