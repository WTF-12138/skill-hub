# Pattern 4 · 资产库（Asset Library）

> **本文件职责**：纳米P 视频/图片资产库页面骨架库。
> **上游**：`../../SKILL.md` → 三层路由「骨架层」
> **状态**：🚧 **占位骨架** — 等待用户上传 Figma 链接后再抽象成完整 pattern。

---

## 1. Figma 来源

<!-- TODO: 等待用户上传 Figma 链接 -->
- File: ⏳ 待补
- Frame: ⏳ 待补
- 关键子节点: ⏳ 待补

> 📌 **当前状态说明**：Figma `PCs0RFvlOs2IgHJfitEpLf` 中仅有导航入口文本 `13:647` / `82:10132` "资产库"，**无对应 frame**。此 pattern 不做自创填充，需以真实设计稿为准。

---

## 2. 页面骨架（ASCII）

<!-- TODO: 收到 Figma 链接后，从 figma_remote_mcp 获取真实结构后绘制 -->

---

## 3. 关键尺寸表

<!-- TODO: 从设计稿 get_design_context 得到实测值后填入 -->

| 区域 | 尺寸 / 值 | Token | 备注 |
|---|---|---|---|
| ⏳ | ⏳ | ⏳ | 待 Figma 链接补全 |

---

## 4. 完整实现

<!-- TODO: 设计稿就位后再产出 -->

---

## 5. 易错点

<!-- TODO: 实现完成并经历真实生成测试后沉淀，最少 5 条 -->

参考 `../../REFERENCES/pitfalls.md` 通用易错点段（G1-G5）作为兜底。

---

## 待办（Onboarding 流程）

收到 Figma 链接后，按下列顺序填充：

1. 用 `figma_remote_mcp.get_design_context` 取真实代码与截图
2. 用 `figma_remote_mcp.get_metadata` 取节点结构
3. 按 **§1 Figma 来源 → §2 ASCII → §3 尺寸表 → §4 HTML 实现 → §5 易错点（≥5 条）** 的顺序回写本文件
4. 同步在 `../../REFERENCES/pitfalls.md` 新增 `## Pattern 4 · 资产库（N 条）` 段
5. 在 `../../REFERENCES/page-list.md` 把 Pattern 4 状态改为 ✅
