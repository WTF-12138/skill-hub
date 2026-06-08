# 术语表

| 术语 | 含义 |
|---|---|
| `tool_type` | 创作工具唯一标识（`snake_case`），用于路由、提交 `scene`、任务筛选 |
| `scene` | 提交任务时的场景字段，**必须与 `tool_type` 一致** |
| `CREATION_TOOL_TYPES` | `services/types.ts` 中的工具类型常量表 |
| `CREATION_TOOL_REGISTRY` | `domain/common/toolRegistry.ts` 中的注册表，含 cmsKey / adapt / hydrate / buildSubmit |
| `TOOL_EDITOR_REGISTRY` | `ui/editor/ToolEditorPanel.tsx` 中的 Panel 分发注册表 |
| CMS key | 云控配置 key，命名约定 `namivideo_{语义}` |
| `ToolEditorPatch` | 重新编辑时写入 store 的表单回填数据，各工具有独立 patch 类型 |
| `adaptConfig` | 将云控 CMS `value` 解析为工具专属 `YourToolConfig` |
| `hydrateEditor` | 从任务记录还原编辑区状态 |
| `buildSubmitParams` | 组装 `ImageGenerateParams` 提交参数 |
| `emptyState` | 结果区空状态素材，来自云控 `empty_state_material` |
| `usageGuide` | 使用指南弹窗内容，来自云控 `usage_guide_*` |
