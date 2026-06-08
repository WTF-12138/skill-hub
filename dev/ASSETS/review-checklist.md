# 开发完成 Review 清单

> 功能自测通过后、提 PR 前，由开发者或 Reviewer 逐项核对。完整说明见 `../REFERENCES/integration-guide.md` §15。

---

## Review 流程

```
开发自测（self-check.md）
  → 需求回溯（§15.2，对照 requirements-template.md）
  → 模块边界 Review（§15.3）
  → 架构约束 Review（§15.4）
  → 跨模块影响 Review（§15.5）
  → 提交参数 Review（§15.7）
  → 云控缺失行为 Review（§15.8）
  → 会员 / 登录 / 积分 Review（§15.9）
  → pnpm tsc --noEmit + 手工链路回归
```

---

## 15.2 需求回溯

- [ ] 实现的 `tool_type`、CMS key 与用户确认一致
- [ ] 工具展示名与 `kwargs.tool_title`、Header 标题一致
- [ ] `adaptYourToolConfig` 解析字段与用户提供的云控 JSON 结构一致
- [ ] 编辑区 UI 与 Figma 设计稿一致（布局、文案、交互状态）
- [ ] PR / Issue 中可找到确认记录（tool_type、名称、云控、Figma 链接）

---

## 15.3 模块边界

### 应在模块内新增

- [ ] 工具 Domain：`domain/yourTool/*`
- [ ] 编辑 Panel：`ui/editor/YourToolEditorPanel.tsx`
- [ ] 工具专属 UI：`ui/editor/components/*`
- [ ] 类型注册：`services/types.ts` 追加 `CREATION_TOOL_TYPES`
- [ ] 注册表：`domain/common/toolRegistry.ts` 追加一条

### 模块外白名单

- [ ] 模块外改动仅限 `generationApi.ts` kwargs 扩展（或无模块外改动）
- [ ] **未**修改 `router/index.tsx`

### 应拒绝的越界改动

- [ ] 未在 `GenerateResult` 为新工具写 `if (scene === 'your_tool')` 分支
- [ ] 未在 `image-generation/`、`home/` 等模块散落工具业务逻辑
- [ ] 未把工具专属组件放到 `ui/components/`
- [ ] 未在 `ToolEditorResultPanel` 按工具写空状态 / 列表分支
- [ ] 未经用户确认修改已有工具 Panel / domain 文件

### 快速边界检查

```bash
git diff --name-only main...HEAD | grep -v 'src/features/creation-tools/'
# 预期：仅 generationApi.ts 或为空
```

---

## 15.4 架构约束

- [ ] `tool_type` 是唯一标识：路由、云控 key、`scene`、任务筛选一致
- [ ] `CREATION_TOOL_REGISTRY` 注册完整四件套
- [ ] 未在 common 分发文件新增 `if/else` 分支（应表驱动）
- [ ] `adaptYourToolConfig` 赋值了 `usageGuide` + `emptyState`
- [ ] Panel 使用 `useCreationToolEditorBase` + `ToolEditorPanelShell`
- [ ] 重新编辑 `useEffect` 用 `'field' in patch` 区分 patch 类型
- [ ] 完整链路：首次生成 → 结果区 → 重新编辑 → 再次生成 / 失败重试

---

## 15.5 跨模块影响

- [ ] diff 未修改已有工具的 Panel、domain、专属 components
- [ ] 对 common / registry 的改动仅为追加新工具条目
- [ ] 若必须改动已有工具或 common：**已获用户确认**
- [ ] 未修改 Store 类定义、默认状态、公共方法签名
- [ ] `CREATION_TOOL_TYPES` 与 `CREATION_TOOL_REGISTRY`、`TOOL_EDITOR_REGISTRY` 键集合一致

---

## 15.7 提交参数与 API 契约

- [ ] `scene` === 确认的 `tool_type`，`listRefreshParams.scene` 一致
- [ ] `reference_images` 经 `isReferenceMaterialReadyForApi` 过滤
- [ ] `kwargs` 可回填：`hydrateEditor` 能从任务字段还原编辑态
- [ ] 失败 / 取消任务重试带 `original_task_id`
- [ ] `generate_count` 与产品策略一致

---

## 15.8 云控缺失行为

- [ ] 未新增 `fallbacks.ts`，`adaptYourToolConfig` 未写入硬编码业务数据
- [ ] 云控列表为空时展示空态 / 不可选，而非假数据
- [ ] 云控必填项缺失时生成按钮禁用或明确提示
- [ ] 数量上限来自云控配置，非 Panel 魔法数

---

## 15.9 会员 / 登录 / 积分

- [ ] `handleGenerate` 含 `userStore.isUser` → `openPvideoMembershipCheckstand()` 分支
- [ ] 含 `videoGenerationStore.isImageSubmitting` 早退
- [ ] Footer `cost` 使用 `estimateCreationToolCost`
- [ ] 未自造一套会员 / 积分 / 登录流程

---

## PR 描述模板（可复用）

```markdown
## 创作工具接入 Review

**tool_type**: `your_tool_type`
**工具名称**: （确认值）
**CMS key**: `namivideo_your_tool`
**Figma**: （确认链接）

### 需求回溯
- [ ] tool_type / 名称 / 云控 / Figma 与确认一致

### 模块边界
- [ ] 新增代码均在 `creation-tools/`（模块外：无 / 仅 generationApi kwargs）
- [ ] 无 router / GenerateResult / home 等越界改动
- [ ] 未修改已有工具 Panel / domain（若修改须附用户确认）

### 架构约束
- [ ] registry + 独立 Panel + domain 四件套
- [ ] self-check.md 已通过

### 提交参数 / 云控 / 会员
- [ ] scene / kwargs / 回填 / 重试契约正确
- [ ] 云控无数据不 fallback
- [ ] 登录 / 积分 / 防重复与已有 Panel 一致

### 验证
- [ ] `pnpm tsc --noEmit`
- [ ] 手工链路回归
- [ ] UI 与 Figma 设计稿对照
```
