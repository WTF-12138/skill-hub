# HTML Aggregation Skill

## 核心定位

**将产品产出物（PRD、原型、图表）聚合为单页 HTML 文档**

**职责**：
- 接收标准产出物数据（JSON 格式）
- 生成可浏览的 HTML 聚合页
- 支持侧边栏导航、Markdown 渲染、图表嵌入

**不负责**：
- 产出物内容标准（由 pm-output-standards 定义）
- 产出物质量检查（由 pm-output-standards 执行）
- 产品工作流程逻辑（由李默的助手 AGENTS.md 控制）

---

## 输入数据格式

```json
{
  "projectName": "string",          // 项目名称
  "version": "string",              // 版本号（如 v1.0）
  "date": "YYYYMMDD",               // 生成日期
  "description": "string",          // 产品定位
  "files": {                        // Markdown 文件内容
    "README.md": "# 项目总览\n...",
    "solution.md": "# 方案设计\n...",
    "prd/PRD-v1.0.md": "# PRD 文档\n...",
    "prototypes/README.md": "# 页面功能说明\n..."
  },
  "diagrams": {                     // 图表（Base64 或 URL）
    "产品结构图.png": "data:image/png;base64,...",
    "产品流程图.png": "data:image/png;base64,...",
    "页面关系图.png": "data:image/png;base64,..."
  },
  "prototypes": {                   // 原型 HTML 文件
    "index.html": "<!DOCTYPE html>...",
    "sitemap.html": "<!DOCTYPE html>..."
  }
}
```

---

## 调用方式

### 方式 1：通过脚本调用（推荐）

```javascript
// 1. 准备数据
const aggregationData = {
  projectName: "notion-knowledge-base",
  version: "v1.0",
  date: "20260513",
  description: "企业知识库管理系统",
  files: {
    "README.md": read({ path: "prototypes/notion-knowledge-base-20260513/README.md" }),
    "solution.md": read({ path: "prototypes/notion-knowledge-base-20260513/solution.md" }),
    "prd/PRD-v1.0.md": read({ path: "prototypes/notion-knowledge-base-20260513/prd/PRD-v1.0.md" }),
    "prototypes/README.md": read({ path: "prototypes/notion-knowledge-base-20260513/prototypes/README.md" })
  },
  diagrams: {
    "产品结构图.png": readBase64("prototypes/notion-knowledge-base-20260513/diagrams/产品结构图.png"),
    "产品流程图.png": readBase64("prototypes/notion-knowledge-base-20260513/diagrams/产品流程图.png"),
    "页面关系图.png": readBase64("prototypes/notion-knowledge-base-20260513/diagrams/页面关系图.png")
  },
  prototypes: {
    "index.html": read({ path: "prototypes/notion-knowledge-base-20260513/prototypes/index.html" }),
    "sitemap.html": read({ path: "prototypes/notion-knowledge-base-20260513/prototypes/sitemap.html" })
  }
};

// 2. 保存数据到临时文件
write({
  path: "/tmp/aggregation-input.json",
  content: JSON.stringify(aggregationData, null, 2)
});

// 3. 调用生成脚本
exec({
  command: "node skills/html-aggregation/scripts/generate.js /tmp/aggregation-input.json /tmp/aggregation-output.html"
});

// 4. 读取生成的 HTML
const html = read({ path: "/tmp/aggregation-output.html" });

// 5. 保存到项目目录
write({
  path: `prototypes/${projectName}-${date}/index-all.html`,
  content: html
});
```

### 方式 2：直接读取模板（轻量级）

```javascript
// 1. 读取基础模板
const template = read({ path: "skills/html-aggregation/templates/base.html" });

// 2. 替换变量
let html = template
  .replace(/\{projectName\}/g, "notion-knowledge-base")
  .replace(/\{version\}/g, "v1.0")
  .replace(/\{date\}/g, "20260513")
  .replace(/\{description\}/g, "企业知识库管理系统");

// 3. 嵌入 Markdown 内容
const markdownContent = {
  "README.md": read({ path: "prototypes/notion-knowledge-base-20260513/README.md" }),
  "solution.md": read({ path: "prototypes/notion-knowledge-base-20260513/solution.md" })
};

html = html.replace("/* MARKDOWN_CONTENT_PLACEHOLDER */", 
  `const markdownContent = ${JSON.stringify(markdownContent, null, 2)};`
);

// 4. 保存
write({
  path: "prototypes/notion-knowledge-base-20260513/index-all.html",
  content: html
});
```

---

## 输出物

### 生成的 HTML 文件特性

1. **单文件聚合**：所有内容嵌入到一个 HTML 文件中（无外部依赖）
2. **离线可用**：可以直接在浏览器中打开，无需服务器
3. **响应式布局**：适配桌面和移动设备
4. **侧边栏导航**：按类别组织产出物（核心文档/原型/调研/图表）
5. **Markdown 渲染**：使用 marked.js 实时渲染 Markdown
6. **图表嵌入**：Base64 编码的图片直接嵌入 HTML
7. **搜索功能**：全文搜索所有文档内容（可选）
8. **打印优化**：支持浏览器打印为 PDF

### 文件结构

```
prototypes/{project-name}-{YYYYMMDD}/
  ├── index-all.html         # 聚合页（所有内容）⭐
  ├── README.md              # 项目总览
  ├── solution.md            # 方案设计
  ├── prd/
  │   └── PRD-v1.0.md
  ├── prototypes/
  │   ├── index.html         # 原型主入口
  │   └── README.md
  └── diagrams/
      ├── 产品结构图.png
      ├── 产品流程图.png
      └── 页面关系图.png
```

---

## 质量检查

生成的 HTML 必须满足：

- [ ] 所有 Markdown 文件都已嵌入
- [ ] 所有图表都已嵌入（Base64 或 URL）
- [ ] 侧边栏导航可点击
- [ ] Markdown 渲染正常（标题、列表、代码块）
- [ ] 图片显示正常
- [ ] 文件大小 < 10MB（如超出，考虑外链图片）

---

## 错误处理

### 文件缺失

```javascript
if (!files["README.md"]) {
  console.warn("README.md 缺失，使用默认占位符");
  files["README.md"] = "# 项目总览\n\n（待补充）";
}
```

### 图表缺失

```javascript
if (!diagrams["产品结构图.png"]) {
  console.warn("产品结构图缺失，跳过");
  // 侧边栏导航中隐藏该项
}
```

### 生成失败

```javascript
try {
  exec({ command: "node skills/html-aggregation/scripts/generate.js ..." });
} catch (error) {
  console.error("HTML 聚合页生成失败，使用降级方案");
  // 降级：生成简单的文件列表页
}
```

---

## 技术依赖

### Node.js 包（可选）

- `marked` - Markdown 渲染（如使用脚本方式）
- `highlight.js` - 代码高亮（可选）

### 前端库（CDN）

- `marked.js` - Markdown 渲染（嵌入到 HTML 中）
- `DOMPurify` - XSS 防护（可选）

**注意**：推荐使用 CDN 方式，避免 Node.js 依赖。

---

## 示例输出

### 侧边栏结构

```
📋 项目总览
💡 需求澄清
🎯 方案设计
📄 PRD 文档
─────────────
🎨 原型主入口
📖 原型说明
─────────────
📊 产品结构图
📊 产品流程图
📊 页面关系图
─────────────
🔍 竞品分析
📊 市场机会
─────────────
✅ 交接清单
```

### 内容区布局

```
┌─────────────────────────────────────────┐
│  项目名称 v1.0              2026-05-13  │  ← 顶部标题栏
├──────┬──────────────────────────────────┤
│      │                                  │
│  导  │                                  │
│  航  │         Markdown 渲染区          │
│  栏  │      （滚动查看完整内容）        │
│      │                                  │
│ 240px│                                  │
│      │                                  │
└──────┴──────────────────────────────────┘
```

---

## 使用场景

### 场景 1：本地查看

用户在浏览器中打开 `index-all.html`，无需任何服务器，即可查看所有产出物。

### 场景 2：分享交付

用户将 `index-all.html` 上传到静态托管服务（Vercel/Netlify/GitHub Pages），生成分享链接。

### 场景 3：归档备份

用户将 `index-all.html` 保存到云盘，作为项目归档文件。

### 场景 4：打印 PDF

用户在浏览器中打开 `index-all.html`，使用"打印"功能导出为 PDF。

---

## 调用时机

**在李默的助手工作流程中的位置**：

```
阶段 4: 原型输出
  ↓
【用户确认原型】
  ↓
✅ 调用 html-aggregation Skill ⭐
  ↓
生成 index-all.html
  ↓
阶段 5: 交接
```

**调用条件**：
- ✅ 所有核心产出物已生成（README.md、solution.md、PRD、原型）
- ✅ 用户确认原型后
- ✅ 不阻塞整个流程（生成失败时提供降级方案）

---

## 扩展性

### 未来支持

- [ ] 支持主题切换（亮色/暗色）
- [ ] 支持导出为 PDF（使用 Puppeteer）
- [ ] 支持自定义侧边栏结构
- [ ] 支持多语言切换
- [ ] 支持版本对比（多个版本并列展示）

### 其他 Skill 复用

- 设计师 Agent 可以用相同的 html-aggregation Skill 生成设计交付物
- 工程师 Agent 可以用相同的 Skill 生成技术文档聚合页

---

_单一职责：只负责格式转换，不负责内容标准。_ 🎯
