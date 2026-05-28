# INSTALL · 安装与共存优先级

> **本文件职责**：nami-design skill 的加载顺序、与其他 skill 的共存规则、深色模式声明、升级路径、回滚方案。
> **上游**：`../SKILL.md` → 三层路由「叠加层」

---

## 1. 首次加载顺序

AI 在被触发后，按下列顺序加载本 skill：

1. **SKILL.md**（必读 · 路由）
   - 读取 frontmatter 触发词、三层路由表、NEVER/ALWAYS 硬规则、Token 速查 10 行
2. **判断任务类型**
   - 整页 → 跳到「骨架层」加载 `ASSETS/page-shells/pattern-N-*.md`
   - 单组件 → 跳到「通用层」加载 `REFERENCES/components.md`
   - 概念疑问 → 跳到「叠加层」加载 `META/GLOSSARY.md` / `REFERENCES/pitfalls.md`
3. **生成代码**
   - 引用 `ASSETS/tokens.css` 真源
   - 必要时溯源 `REFERENCES/design-spec.md`（13 章 token 来源映射）
4. **自检**
   - 完成后对照 `ASSETS/checklist.md` 30 条
   - 通过率 ≥ 28/30 才交付；否则回修

> 永远**不**一次性把所有文件读进上下文 —— 按需读取，节省 token。

---

## 2. 与其他 skill 的共存优先级

本仓库还存在以下设计 skill：
- `tdesign-mobile-ui` — 移动端 TDesign 默认风格
- `tdesign-web-ui` — PC TDesign 默认风格（后台管理类）

### 优先级判定

| 命中场景 | 加载 | 说明 |
|---|---|---|
| 提到「纳米P / Nami.Ai / AIVibe」品牌词 | **nami-design** | 品牌词最高优先级 |
| 项目目录在纳米P 工作区 + 移动端语境 | **nami-design**（覆盖 tdesign-mobile） | 同时命中时 nami 覆盖 tdesign |
| 项目目录在纳米P 工作区 + PC 语境 | **nami-design**（覆盖 tdesign-web） | 同时命中时 nami 覆盖 tdesign |
| 提到「PC 后台 / 管理后台」+ 无品牌词 | tdesign-web-ui | nami 不参与 |
| 提到「移动端 / 移动 H5」+ 无品牌词 | tdesign-mobile-ui | nami 不参与 |
| 用户明确说「用 TDesign 风格」+ 在纳米P 项目里 | **先确认意图**，再决定 | 风险动作，必须二次确认 |

### 物理隔离机制

- **nami-design** 全部变量在 `--nami-*` 命名空间
- **tdesign-*** 全部变量在 `--td-*` 命名空间
- 同一文件**不允许**两个命名空间共存（自检 N2 会 fail）
- 因此即使 skill 同时被加载，CSS 变量层不会冲突 —— 真正起作用的是组件实现层选择哪一套 token

---

## 3. 深色模式声明

- 本产品 **只有深色模式**，无 light 变体
- 不要生成：
  - `theme-mode="light"` 切换入口
  - `prefers-color-scheme: light` 媒体查询分支
  - Tailwind `dark:` 前缀（因为 default 就是 dark）
- 自检对应项：D1（无 light 分支）/ D2（底色 `#141414`）/ D3（对比度 ≥ 4.5）/ D4（图标 `currentColor`）

---

## 4. 升级路径

### v2026.04.xx → v2026.05.11（L2.5 → L3）
- 见 `CHANGELOG.md` v2026.05.11 条目
- 关键变更：4 文件平铺 → 三层目录（META/ASSETS/REFERENCES）
- 入口仍为 `SKILL.md`（路径不变，内容精简到 ≤ 150 行）
- 旧调用方无需改动 —— 触发词与 skill name 兼容

### 后续升级（≥ v2026.06.xx）
- 新增 Pattern：在 `ASSETS/page-shells/` 增加 `pattern-N-*.md`，并更新 `REFERENCES/page-list.md` 状态
- 新增 token：先在 Figma 落地 → 同步 `ASSETS/tokens.css`（标 primary）→ 在 `REFERENCES/design-spec.md` 加来源映射
- 新增易错点：在 `REFERENCES/pitfalls.md` 对应 Pattern 段追加（最少 5 条）
- 每次升级必须更新 `META/CHANGELOG.md` 一条（YYYY.MM.DD 格式）

---

## 5. 回滚方案

### 回滚到 L2.5 基线
```bash
cd .claude/skills
rm -rf nami-design
mv nami-design.l2.5.bak nami-design
```

### 回滚到任一历史 commit
```bash
git -C .claude/skills/nami-design log --oneline   # 找到目标 commit
git -C .claude/skills/nami-design checkout <sha> -- .
```

### 备份位置
- L2.5 基线：`.claude/skills/nami-design.l2.5.bak/`（4 个原始文件）
- L3 升级日志：`META/CHANGELOG.md`

---

## 6. 故障排查

| 现象 | 可能原因 | 处理 |
|---|---|---|
| 触发词命中后没加载到 skill | description 与触发词不匹配 | 检查 `SKILL.md` frontmatter 是否包含用户输入的关键词 |
| 生成的代码颜色完全错（变 TDesign 色） | 变量泄漏，混了 `--td-*` | 自检 N2 → 全文 grep `--td-` 应 = 0 |
| 渐变方向变成斜的 | AI 套了 TDesign 默认 90deg | 检查 G1，强制 180deg |
| 生成出 light 模式 | 提示词里出现 "切换主题" / "兼容浅色" | 在 prompt 明确「仅深色模式」并参考 D1 |
| 卡片圆角是 12 不是 8 | 误用按钮规格 | 强化口诀「按钮 12，卡片 8，胶囊 100，圆形 50%」 |
