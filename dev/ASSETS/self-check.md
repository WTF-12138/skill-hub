# 新增工具自检表

> 功能开发完成后、提 PR 前逐项勾选。完整说明见 `../REFERENCES/integration-guide.md` §11。

---

## Domain / 类型

- [ ] `CREATION_TOOL_TYPES` 已注册
- [ ] `CREATION_TOOL_REGISTRY` 已注册（含 cmsKey / adapt / hydrate / buildSubmit）
- [ ] `adaptYourToolConfig` 含 `usageGuide` + `emptyState`
- [ ] `buildYourToolSubmitParams` 字段完整（scene、kwargs、parameters）
- [ ] `hydrateYourToolEditor` 可从任务还原编辑态
- [ ] `ToolEditorPatch` 联合类型已扩展
- [ ] 工具专属 kwargs 已扩展到 `GenerationRequestKwargs`

## UI

- [ ] `YourToolEditorPanel` 使用 Shell + Base Hook
- [ ] `TOOL_EDITOR_REGISTRY` 已注册
- [ ] 重新编辑 `useEffect` 可消费 patch
- [ ] 生成按钮禁用条件正确（上传中 / 必填项缺失）
- [ ] 积分预估正常（云控 cost 或 model_list 回退）

## 链路

- [ ] 编辑页云控加载（无数据则空态 / 禁用，不走 fallbacks 兜底）
- [ ] 首次生成 → 结果区出现任务
- [ ] 结果区空状态（视频/多图轮播）
- [ ] 重新编辑 → 编辑区回填
- [ ] 再次生成 / 失败重试
- [ ] `pnpm tsc --noEmit` 无新增错误

---

自测通过后，继续完成 `review-checklist.md`（模块边界、架构约束、跨模块影响）。
