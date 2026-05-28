# svg-to-png Skill（零依赖）

**特点**：
- ✅ 无需安装任何依赖
- ✅ 纯 API 调用
- ✅ 开箱即用

---

## 使用方法

### 输入

- SVG 文件路径

### 输出

- PNG 文件路径

---

## 实现方式

使用在线转换 API（如 CloudConvert API 或自建服务）。

**李默的助手调用示例**：

```javascript
// 1. 读取 SVG 文件
const svgContent = read({ path: "diagrams/产品结构图.svg" });

// 2. 调用在线 API 转换
const response = await fetch("https://api.cloudconvert.com/v2/convert", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    input: "upload",
    output_format: "png",
    file: svgContent
  })
});

// 3. 保存 PNG
const pngData = await response.arrayBuffer();
write({ path: "diagrams/产品结构图.png", content: pngData });
```

---

## 可选 API 服务

| 服务 | 优点 | 缺点 |
|------|------|------|
| CloudConvert | 专业、稳定 | 需要 API key |
| ConvertAPI | 简单 | 需要账号 |
| 自建服务 | 完全可控 | 需要部署 |

---

## 或者：直接使用 SVG

**最简单的方案**：直接使用 SVG，不转换为 PNG。

**理由**：
- SVG 在现代浏览器中完美支持
- SVG 文件体积更小
- SVG 可以无损缩放
- 大部分文档工具（Word/PPT/Markdown）都支持 SVG

**如果必须要 PNG**：
- 用户可以在浏览器中打开 SVG → 右键 → 另存为图片

---

_零依赖方案：要么用在线 API，要么直接用 SVG。_
