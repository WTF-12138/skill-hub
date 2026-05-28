# Pattern 总表（Page List）

> **本文件职责**：纳米P 全部页面 Pattern 索引表。已实现 Pattern 指向 `ASSETS/page-shells/`，未实现 Pattern 在此提供占位模板。
> **上游**：`../SKILL.md` → 三层路由「骨架层」
> **状态**：🚧 骨架待填充

## Pattern 索引

| # | 名称 | 状态 | 文件指针 |
|---|---|---|---|
| 1 | 视频生成结果页 | ✅ 已实现 | `ASSETS/page-shells/pattern-1-result.md` |
| 2 | 视频脚本编辑页 | ⏳ 占位 | （见下方占位段） |
| 3 | 图片生成结果页 | ⏳ 占位 | （见下方占位段） |
| 4 | 资产库 | ⏳ 占位 | `ASSETS/page-shells/pattern-4-library.md`（待 Figma 接入） |
| 5 | 个人中心 | ⏳ 占位 | （见下方占位段） |
| 6 | 设置页 | ⏳ 占位 | （见下方占位段） |
| 7 | 画布主页（无限画布 + 节点连线） | 🟡 骨架已实现 | `/Users/qihoo/Documents/test-kk/nami-canvas.html`（待沉淀到 `ASSETS/page-shells/pattern-7-canvas.md`） |

---

## Pattern 7 · 画布主页（骨架）
- **文件指针**：`/Users/qihoo/Documents/test-kk/nami-canvas.html`
- **参考交互**：libTV.com 风格的无限画布 + 节点连线
- **核心交互**：
  - 无限画布平移（空白处拖拽）+ 滚轮缩放（0.25x ~ 2x，鼠标位置为锚点）
  - 节点 input/output port + 三次贝塞尔曲线连线（SVG `<path>`，渐变描边走 `--nami-brand-gradient`）
  - 顶部工具栏（项目名 / 一键运行 CTA / 进度 / 协作头像）
  - 左侧 240px 节点库（4 组：输入/生成/处理/输出）
  - 右侧 300px 属性面板（可折叠到 40px）
  - 右下浮层：缩放控制条（- / 100% / + / 适应） + mini-map 缩略图
- **三个示例节点**：文本 Prompt / 参考图 / 视频生成（运行中 30%，进度条用品牌渐变）
- **本次未实现** ⏳：节点拖拽创建、port 拉新连线、属性表单双向绑定、真实运行管线、协作多光标

## Pattern 2 · 视频脚本编辑页（占位）
- **Figma 链接**：<!-- TODO -->
- **骨架 TODO**：<!-- TODO -->
- **验收条件**：<!-- TODO -->
- **本次未实现** ⏳

## Pattern 3 · 图片生成结果页（占位）
- **Figma 链接**：<!-- TODO -->
- **骨架 TODO**：<!-- TODO -->
- **验收条件**：<!-- TODO -->
- **本次未实现** ⏳

## Pattern 5 · 个人中心（占位）
- **Figma 链接**：<!-- TODO -->
- **骨架 TODO**：<!-- TODO -->
- **验收条件**：<!-- TODO -->
- **本次未实现** ⏳

## Pattern 6 · 设置页（占位）
- **Figma 链接**：<!-- TODO -->
- **骨架 TODO**：<!-- TODO -->
- **验收条件**：<!-- TODO -->
- **本次未实现** ⏳
