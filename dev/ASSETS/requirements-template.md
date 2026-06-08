# 接入前需求确认模板

> 适用时机：引用本 skill、**开始写代码之前**。四项均明确且用户确认后，方可进入接入实现。

---

## 必确认项

| # | 确认项 | 用途 | 须用户提供 |
|---|--------|------|------------|
| 1 | **工具 key（`tool_type`）** | 路由 `/tools/:toolType`、提交 `scene`、任务列表筛选、`CREATION_TOOL_TYPES` 注册 | 唯一字符串，建议 `snake_case`，一经上线不宜修改 |
| 2 | **工具名称** | 聚合页卡片标题、编辑区 Header、`kwargs.tool_title`（任务列表展示） | 中文或英文展示名，如「服装上身」「图片翻译」 |
| 3 | **云控 CMS key 与 `value` 格式** | `toolRegistry.cmsKey`、`adaptYourToolConfig` 解析、`generation` / 工具专属字段 | CMS key（如 `namivideo_your_tool`）+ 完整或草案 JSON |
| 4 | **编辑区 UI 交互设计稿（Figma）** | `YourToolEditorPanel` 布局、专属组件、Footer 行为 | Figma 链接，**须精确到编辑区左侧面板节点**（含 `node-id`） |

---

## 与用户确认话术（可直接复制）

```markdown
接入新创作工具前，请确认以下信息：

1. **工具 key（tool_type）**：
   - 示例：`image_translate`
   - 将用于路由、任务 scene、代码常量，确认后尽量避免变更

2. **工具名称（展示用）**：
   - 示例：「图片翻译」
   - 用于聚合页、编辑区标题、生成任务列表标题

3. **云控配置**：
   - CMS key：如 `namivideo_xxx`
   - value JSON（或 CMS 后台截图 / 文档链接）
   - 请说明工具专属字段（如语言列表、模特库、上传数量上限等）

4. **编辑区 UI 设计稿**：
   - Figma 链接（请定位到编辑区左侧面板 Frame）
   - 示例：https://www.figma.com/design/{fileKey}/{fileName}?node-id=xxx

确认无误后我将按 namivideo-creation-tools skill 开始接入。
```

---

## 工具 key 与名称 — 对齐规则

| 概念 | 代码位置 | 命名约定 |
|------|----------|----------|
| `tool_type` 字符串 | `CREATION_TOOL_TYPES.xxx = 'your_tool_type'` | **snake_case**，与 `scene`、URL 段一致 |
| TS 常量名 | `CREATION_TOOL_TYPES` 的 key | **camelCase**，如 `imageTranslate` |
| domain 目录 | `domain/yourTool/` | 与业务语义一致，如 `imageTransform/` |
| CMS key | `namivideo_{语义}` | 与后端 / CMS 约定一致，注册在 `toolRegistry.cmsKey` |
| 工具展示名 | 聚合页 CMS、`tool.toolName`、提交 `kwargs.tool_title` | 用户可读名称，**不等于** `tool_type` |

---

## 云控确认草案模板

```jsonc
{
  "cms_key": "namivideo_your_tool",
  "tool_type": "your_tool_type",
  "tool_name": "工具展示名",
  "value": {
    "usage_guide_url": "",
    "usage_guide_title": "",
    "usage_guide_description": "",
    "empty_state_material": { /* 见 integration-guide.md §7.1 */ },
    "generation": {
      "model_id": "",
      "prompt_template": "",
      "cost": { /* 见 integration-guide.md §7.1 */ },
      "params": { /* ★ 工具专属，需产品 / 后端定义 */ }
    }
  }
}
```

---

## 确认完成检查（进入开发前）

- [ ] 用户已确认 **tool_type**（字符串）与 **工具名称**（展示名）
- [ ] 用户已提供 **CMS key** 及 **value 结构**（含工具专属字段说明或 JSON 草案）
- [ ] 用户已提供 **编辑区 Figma 链接**（含 node-id）
- [ ] 已明确 ratio / 生成张数 / kwargs 等业务策略
- [ ] 以上结论已记录在 PR / 需求单 / Issue 中
