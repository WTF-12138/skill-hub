# 五份产出文档模板

> 每个 AI 工具开发完成后，应当在 `src/features/<tool>/docs/` 下沉淀 5 份文档。这些是 onboarding 新人、未来维护、与后端/产品对齐的核心物料。
>
> smart-cover 是最齐全的范本（5 份齐全），建议新工具直接复制结构。

---

## 文档清单

| # | 文件 | 产出阶段 | 作用 |
|---|------|---------|------|
| 1 | `调研数据.md` | Phase 1 / Phase 4 | 设计规范的事实依据 + 置信度标注 |
| 2 | `PRD文档.md` | Phase 1 末 | 产品需求规格说明书 |
| 3 | `prompt-skill.md` | Phase 4 | 大模型 System Prompt 全文 |
| 4 | `服务端需求文档.md` | Phase 2 末 / Phase 4 | 后端对齐用，写明接口、参数、限流 |
| 5 | `开发过程文档.md` | Phase 6 末 | 全流程整理，给新人 onboarding |

不是每个工具都需要全 5 份：
- 没有大模型环节的工具，可以不写 `prompt-skill.md` 和 `调研数据.md`（如 image-edit、image-translate）
- 但 PRD / 服务端需求 / 开发过程 三份**必出**

---

## 1. 调研数据.md 模板

```markdown
# <工具名> 调研数据

## 调研来源

基于 <时间> 多源交叉验证，覆盖以下来源：
- <来源 1 名称 + URL>
- <来源 2 名称 + URL>
- <来源 3 ...>

## 各 <维度> 已验证规范

### <维度 A>（<置信度: 高/中高/中/低>）

- **<关键参数 1>**: <值，加来源>
- **<关键参数 2>**: <值，加来源>
- **<注意事项>**: <值>

### <维度 B>（<置信度>）

...

## 关键结论（指导 <Skill / 设计> 设计）

1. **<结论 1>**: <事实依据 + 来源>
2. **<结论 2>**: <事实依据>
3. ...
```

**写作要点：**
- **必须标注置信度**：高 / 中高 / 中 / 低 / 推断
- **必须给来源**：URL / 论文标题 / 平台官方文档
- **关键结论独立成段**：用于指导 prompt-skill 的设计决策

**真实例子参考：** `src/features/smart-cover/docs/调研数据.md`（基于 Alibaba E-comIQ-18k 论文、WeShop / InsMind / SocialRails / CheckSafe / Hootsuite 等 8 个来源交叉验证）。

---

## 2. PRD文档.md 模板

```markdown
# <工具名> - 产品需求文档（PRD）

## 文档信息

| 项 | 内容 |
|---|------|
| 功能名称 | <工具名> |
| 版本 | V1.0 |
| 创建日期 | YYYY-MM-DD |
| 路由路径 | 框架工具：`/tools/<tool_type>`；独立模块：`/<tool>` |
| 分支名称 | `feature-<xxx>_YYYYMMDD` |

---

## 一、功能概述

### 1.1 产品定位
<一句话价值主张>

### 1.2 核心价值
- <要点 1>
- <要点 2>
- ...

### 1.3 目标用户
| 用户群体 | 典型场景 |
|----------|----------|
| <用户 A> | <场景> |
| <用户 B> | <场景> |

---

## 二、<规格 / 模式 / 维度> 配置

### 2.1 <维度> 规格表
| <维度> | <用途> | <推荐值> | 备注 |
|--------|--------|----------|------|
| ... | ... | ... | ... |

### 2.2 <选项规则>
- 默认值
- 切换规则
- 边界条件

---

## 三、<输入模式 / 生成模式>

### 3.1 <模式 A>
**输入字段：**
| 字段 | 必填 | 字数限制 | placeholder |
|------|------|----------|-------------|
| ... | ... | ... | ... |

### 3.2 <模式 B>
...

---

## 四、页面布局与交互

### 4.1 整体布局

<ASCII 布局图，必须有>

### 4.2 左侧编辑区
<逐区描述>

### 4.3 右侧结果区
- 空状态
- 生成中状态（分阶段提示文案）
- 结果卡片（包含哪些元素 + 操作按钮）
- 分页

---

## 五、生成流程

### 5.1 整体流程（单步 / 两步）

<流程图，参考 phase-2 数据流模板>

### 5.2 <大模型调用详情>（若两步）
- 调用时机
- 模型
- System Prompt 路径
- User Message 构成
- 输出格式
- 前端提取（4 级降级）
- 超时
- 失败处理

### 5.3 重新生成逻辑
- 不调大模型，直接用 kwargs.optimized_prompt
- 重新编辑回填策略

---

## 六、技术参数

### 6.1 生图接口参数
| 参数 | 值 | 说明 |
|------|-----|------|
| model | `<模型 key>` | |
| mode | `<text_to_image / reference_to_image>` | |
| resolution | `<1k / 2k / 4k>` | |
| ratio | <ratio> | |
| generate_count | 1 | |
| scene | 框架：`<tool_type>`；独立：`tools-<simple>` | **隔离标识** |
| reference_images | <条件> | |

### 6.2 kwargs 存储
```json
{
  "tool_title": "工具显示名（任务列表展示用，框架工具必填）",
  "tab_type": "<tool>",
  "is_show_prompt": false,
  "user_input": { ... },
  "optimized_prompt": "（两步工具：大模型优化后的 prompt，给重新生成用）",
  ... 工具特有字段（如 lang_codes、real_ratio、platform 等）
}
```

### 6.3 计费
对齐 <图片生成 / 视频生成> 模块的计费方式。

---

## 七、入口与隔离

| 项 | 值 |
|---|-----|
| 首页入口 | 框架：CMS 工具菜单卡片，`tool_type` + `link_target: /tools/<tool_type>`；独立：CMS `nano_pvideo_web_hometools`，type = `<tool>` |
| 路由路径 | 框架：`/tools/<tool_type>`；独立：`/<tool>` |
| scene 标识 | 框架：`<tool_type>`；独立：`tools-<simple>` |
| 任务隔离 | <工具名>任务不出现在"图片生成"页面，通过 scene 过滤 |

---

## 八、文件上传限制

- 格式
- 大小

---

## 九、交互细节确认

| # | 规则 |
|---|------|
| 默认 <X> | <值> |
| 切换 <X> | 清空 / 保留 哪些字段 |
| ... | ... |

---

## 十、遗留项与后续规划

| 阶段 | 内容 |
|------|------|
| V1（当前） | <范围> |
| V1.1 | <下一步> |
| V2 | <更后> |
| 待 <角色> 配合 | <事项> |

---

## 砍掉的方案（防反复）

| 砍掉的方案 | 原因 |
|---|---|
| ... | ... |
```

**写作要点：**
- **ASCII 布局图必出**——比文字描述高效 10 倍
- **交互细节用表格列**——逐条防遗漏
- **砍掉的方案要写**——防止后续反复讨论

---

## 3. prompt-skill.md 模板

参考 [phase-4-llm-prompt.md](phase-4-llm-prompt.md) 的"六段标准结构"完整写：

1. 身份与任务
2. 输出格式约束（强制 JSON + 围栏）
3. 核心原则（带优先级）
4. 维度规则细分
5. 比例与构图映射
6. 输入信息使用规则

**完整范本：** `src/features/smart-cover/docs/prompt-skill.md`（157 行，包含 6 平台 + 7 比例 + 安全区 + 文字处理规则）。

---

## 4. 服务端需求文档.md 模板

```markdown
# <工具名> - 服务端需求文档

## 文档信息

| 项 | 内容 |
|---|------|
| 功能名称 | <工具名> - 服务端 <xxx> 接口 |
| 优先级 | <高/中/低，说明原因> |
| 对接前端分支 | `feature-<xxx>_YYYYMMDD` |

---

## 一、背景

<当前的痛点 / 风险 / 不灵活之处>

- API Key 暴露风险
- 成本不可控
- 模型切换不灵活
- Prompt 调试不便

---

## 二、需要服务端提供的接口

### 2.1 接口定义

**接口路径**: `POST /api/visual/<tool>/<action>`

**功能**: <一句话说功能>

### 2.2 请求参数

```typescript
{
  <字段>: <类型>;  // 说明
  ...
}
```

### 2.3 响应格式

**成功：**
```json
{ "code": 0, "message": "success", "data": { ... } }
```

**失败：**
```json
{ "code": <错误码>, "message": "..." }
```

### 2.4 超时要求
- 整体接口超时: <X> 秒
- 大模型调用超时: <Y> 秒

---

## 三、服务端需要实现的逻辑

### 3.1 大模型调用
- 模型
- System Prompt 来源
- User Message 构建规则
- 多模态处理（如有图片）

### 3.2 输出解析
- 4 级降级策略

### 3.3 配置数据
- 哪些数据建议放配置中心（可热更新）

---

## 四、前端对接改造

服务端就绪后前端要做的（通常 1 个文件 + 10 行）：
1. ...
2. ...

---

## 五、Skill 管理建议

- 配置化存储
- A/B 测试支持

---

## 六、限流与安全

| 项 | 建议 |
|---|------|
| 请求频率 | 每用户每分钟 <N> 次 |
| 登录校验 | 必须登录 |
| 内容审核 | <可选/必须> |
| 计费 | 记录 token 数 |

---

## 七、附件

| 文件 | 说明 |
|------|------|
| `src/features/<tool>/docs/prompt-skill.md` | System Prompt 全文 |
| `src/features/<tool>/constants/...` | 配置数据 |
```

**写作要点：**
- 背景一段必写——让后端理解"为什么要做"
- 限流策略具体到数字——避免后续争议
- 附带文件路径——后端能自取代码参考

---

## 5. 开发过程文档.md 模板

```markdown
# <工具名> - 开发过程文档

## 项目信息

| 项 | 内容 |
|---|------|
| 功能名称 | <工具名> |
| 分支名称 | `feature-<xxx>_YYYYMMDD` |
| 开发时间 | YYYY-MM-DD ~ YYYY-MM-DD |

---

## 一、需求沟通过程

### 1.1 初始需求
<原始输入>

### 1.2 外部文档评审（如有）
- 采纳的部分
- 否决的部分

### 1.3 多轮需求确认
| 轮次 | 确认内容 |
|------|----------|
| 第 1 轮 | ... |
| 第 2 轮 | ... |
| ... | ... |

### 1.4 Prompt Skill 设计（如有）
<调研方法 + 结论>

---

## 二、技术架构

### 2.1 模块结构
```
src/features/<tool>/
├── ...
```

### 2.2 核心流程
<数据流图>

### 2.3 关键设计决策
| 决策 | 方案 | 原因 |
|------|------|------|
| ... | ... | ... |

---

## 三、开发过程

### 3.1 Step 1: <阶段名>
- ...

### 3.2 Step 2: <阶段名>
- ...

### ... 更多 Step

---

## 四、问题修复记录

| 问题 | 原因 | 修复 |
|------|------|------|
| ... | ... | ... |

---

## 五、修改的现有文件

### 框架工具（推荐路径）

| 文件 | 变更 |
|------|------|
| `creation-tools/services/types.ts` | 在 `CREATION_TOOL_TYPES` 加一行 |
| `creation-tools/domain/common/toolRegistry.ts` | 在 `CREATION_TOOL_REGISTRY` 注册 4 件套 |
| `creation-tools/ui/editor/ToolEditorPanel.tsx` | 在 `TOOL_EDITOR_REGISTRY` 注册 Panel |
| `features/video-generation/types/generationApi.ts` | `GenerationRequestKwargs` 追加可选字段（如需） |
| `vite.config.ts` | 添加 `/claude-api` 代理（如需大模型） |
| `env/.env.dev` | 添加 Claude API 环境变量（如需大模型） |

> **绝对不能**改 `src/router/index.tsx`、`useApplyHomeItem.ts`、其他工具的 Panel/domain、`domain/common/` 的分支逻辑。

### 独立模块（历史路径）

| 文件 | 变更 |
|------|------|
| `src/router/index.tsx` | 新增 `/<tool>` 路由 |
| `src/features/home/hooks/useApplyHomeItem.ts` | 增加 `<tool>` 类型跳转 |
| `vite.config.ts` | 添加 `/claude-api` 代理（如需） |
| `env/.env.dev` | 添加 Claude API 环境变量（如需） |

---

## 六、复用的现有模块

### 通用基础（两种路径都用）

| 模块 | 用途 |
|------|------|
| `taskGenerationService.submitImageTask` | 提交生图任务 |
| `videoGenerationService.loadTaskList/removeTask` | 任务列表/删除 |
| `taskPollingManager` | 轮询任务状态 |
| `referenceMediaApi.uploadReferenceMedia` | 上传图片 |
| `userStore` + `openPvideoMembershipCheckstand` | 登录校验 + 会员弹窗 |
| `mediaUploadRules` | 上传格式/大小限制 |
| `useScrollLoadMore` | 我的作品分页 |

### 框架工具专属

| 模块 | 用途 |
|------|------|
| `useCreationToolEditorBase` | 云控加载 + 使用指南状态 |
| `ToolEditorPanelShell` / `ToolEditorFooter` | UI 骨架（Header + Scroll + Footer + UsageGuide） |
| `ToolEditorUploadPanel` + `UploadArea` | 素材上传交互 |
| `useReferenceMaterialsUpload` | 上传校验 |
| `estimateCreationToolCost` | 积分预估 |
| `unwrapCmsValue` / `normalizeUsageGuide` / `normalizeEmptyStateMaterial` | 云控字段标准解析 |
| `ToolEditorResultPanel` | 结果区（自动按 scene 筛任务） |

### 独立模块专属

| 模块 | 用途 |
|------|------|
| `GenerateFooter` 组件 | 底部生成按钮 + 费用 |
| `video-generation/ui/index.scss` | 左右双栏布局基础样式 |

---

## 七、已知遗留

| 问题 | 状态 |
|------|------|
| <如：大模型调用在前端，需迁移到服务端> | 待 <角色> 开发 |
| <如：Prompt Skill 需根据实际生成效果调试> | 持续迭代 |
| <如：调试 console.log 需上线前清理> | 低优先级 |
```

**写作要点：**
- 这是给**新人 onboarding** 看的，写得尽量"白话"
- 问题修复记录每条必含"原因"——单写现象/修复，新人学不到经验
- "复用的现有模块"是新工具开发的核心提速点

---

## 文档关系图

```
Phase 1 → 调研数据.md（如需调研）
Phase 1 → PRD文档.md
Phase 4 → prompt-skill.md（如需大模型）
Phase 2 末 → 服务端需求文档.md
Phase 6 末 → 开发过程文档.md（前面所有的总结）
```

按这个顺序产出，对后续维护和 onboarding 最友好。
