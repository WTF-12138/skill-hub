# Cloud-Compatible Diagram Generator Skill

**适用环境**：云端服务器、无 macOS 环境  
**依赖**：Pretty-Mermaid Skill + browser 工具（OpenClaw 原生）

---

## 🎯 功能

将 Mermaid 图表渲染为高清 PNG 图片（云端兼容）。

---

## 🔧 使用方法

### Step 1: 渲染 SVG（使用 Pretty-Mermaid）

```bash
node skills/pretty-mermaid/scripts/render.mjs \
  --input diagrams/structure.mmd \
  --output diagrams/产品结构图.svg \
  --theme github-light
```

### Step 2: SVG → PNG（使用 browser 工具）

**方法 A：通过李默的助手调用（推荐）**

```javascript
// 1. 创建临时 HTML
const svgPath = "diagrams/产品结构图.svg";
const htmlPath = "/tmp/svg-render.html";
const pngPath = "diagrams/产品结构图.png";

write({
  path: htmlPath,
  content: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    * { margin: 0; padding: 0; }
    body { 
      width: 2000px; 
      height: auto; 
      background: white; 
      padding: 20px; 
    }
    img { width: 100%; height: auto; }
  </style>
</head>
<body>
  <img src="file://${process.cwd()}/${svgPath}" />
</body>
</html>`
});

// 2. 用 browser 截图
browser({
  action: "screenshot",
  url: `file://${htmlPath}`,
  fullPage: true,
  type: "png",
  width: 2000
});

// 3. 保存截图到目标位置
// (browser 工具会返回图片路径)
```

**方法 B：自动化脚本**

```bash
# 调用自动生成脚本
./scripts/cloud-diagram-generator.sh diagrams/structure.mmd diagrams/产品结构图.png
```

---

## ⚙️ 云端兼容方案对比

| 方案 | macOS | 云端 | 依赖 | 速度 |
|------|-------|------|------|------|
| qlmanage | ✅ | ❌ | 系统自带 | 极快 |
| ImageMagick | ❌ | ❌ | 需安装，CSS变量问题 | 快 |
| **browser 工具** | ✅ | ✅ | OpenClaw 原生 | 中等 |
| Puppeteer | ✅ | ✅ | 需安装 | 快 |

**推荐：browser 工具（OpenClaw 原生，无需额外安装）**

---

## 📝 完整自动化脚本

`scripts/cloud-diagram-generator.sh`：

```bash
#!/bin/bash
# 云端图表生成器

INPUT_MMD="$1"
OUTPUT_PNG="$2"
THEME="${3:-github-light}"

# Step 1: Mermaid → SVG
SVG_PATH="${INPUT_MMD%.mmd}.svg"
node skills/pretty-mermaid/scripts/render.mjs \
  --input "$INPUT_MMD" \
  --output "$SVG_PATH" \
  --theme "$THEME"

# Step 2: SVG → PNG (需要在 OpenClaw 环境中通过 browser 工具完成)
echo "✅ SVG 已生成: $SVG_PATH"
echo "⏳ 下一步: 通过 browser 工具截图为 PNG"
echo "   目标文件: $OUTPUT_PNG"
```

---

## 🚀 实际使用示例

```javascript
// 李默的助手在阶段 3 生成图表时

// 1. 生成 SVG
exec({
  command: `node skills/pretty-mermaid/scripts/render.mjs \
    --input diagrams/structure.mmd \
    --output diagrams/产品结构图.svg \
    --theme github-light`
});

// 2. 创建 HTML 包装器
const svgAbsPath = `${process.cwd()}/diagrams/产品结构图.svg`;
write({
  path: "/tmp/svg-render.html",
  content: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { margin: 0; padding: 20px; background: white; width: 2000px; }
    img { width: 100%; }
  </style>
</head>
<body>
  <img src="file://${svgAbsPath}" />
</body>
</html>`
});

// 3. 截图为 PNG
browser({
  action: "screenshot",
  url: "file:///tmp/svg-render.html",
  fullPage: true,
  type: "png"
});

// 4. 移动到目标位置
exec({
  command: "mv /path/to/screenshot.png diagrams/产品结构图.png"
});
```

---

## ⚠️ 注意事项

1. **browser 工具需要 sharp 依赖**：
   ```bash
   npm install sharp
   ```

2. **file:// 协议限制**：
   - 部分浏览器可能限制 file:// 访问
   - 替代方案：启动本地 HTTP 服务器

3. **截图尺寸**：
   - 设置 `width: 2000` 确保高分辨率
   - 使用 `fullPage: true` 捕获完整内容

---

## 📚 相关文档

- Pretty-Mermaid Skill: `skills/pretty-mermaid/SKILL.md`
- OpenClaw browser 工具文档
- 产品图表规范: `skills/pm-output-standards/references/产品图表.md`

---

_本 Skill 提供云端兼容的图表生成方案，无需 macOS 特定工具。_
