# Phase 4: 大模型与 Prompt 设计

> 目标：把用户的"人类语言输入"翻译成"机器能用的高质量生图 prompt"，并保证可调试、可迁移、可降级。
>
> 出口判定：能产出一份 `prompt-skill.md`（独立可读的 System Prompt），且本地调试时 5 次连调成功率 ≥ 4 次。

---

## 进入信号

**不是所有工具都需要进 Phase 4。** 判断标准看 Phase 2 决策 A：

- 单步工具（如 image-edit 用预设拼字符串、image-translate 按语言拼参数）→ **跳过 Phase 4**
- 两步工具（如 smart-cover、product-video）→ 必经 Phase 4

---

## Prompt Skill 文件作为独立产物

**关键原则：System Prompt 必须放在独立 `.md` 文件里**，不能嵌在 TS 代码里。

理由：
- 调试时直接改 .md 重启就生效
- 服务端化时直接迁移过去
- 可以让产品 / 设计师 review
- 可以做 A/B 测试

**位置：** `src/features/<tool>/docs/prompt-skill.md`（独立模块）或 `src/features/<tool>/prompts/<tool>PromptSkill.ts`（导出为常量字符串）。

**真实例子：** smart-cover 的 `coverPromptSkill.ts` 是一个 export 出来的多行字符串模板，内容就是 `prompt-skill.md` 的全文。两者保持同步。

---

## System Prompt 的六段标准结构

历史上 smart-cover、product-video 的 prompt 都收敛到这个结构。新工具照搬。

### ① 身份与任务

```
你是一位精通中国电商与自媒体平台的资深视觉设计师。
你的任务是根据用户提供的平台、内容信息和产品图（如有），
生成一段高质量的 AI 生图提示词（prompt）。
```

**写法要点：**
- 第一句给身份，第二句给任务，第三句给约束（输入边界）
- 不要让模型自己发挥——明确告诉它"输出会送到生图模型"

### ② 输出格式约束（最重要）

```
严格输出以下 JSON 格式，用 ```json 围栏包裹：

```json
{
  "prompt": "完整的生图提示词，一段连贯的中文描述"
}
```

JSON 之外不要输出任何内容。
```

**写法要点：**
- 必须用 JSON，不要用纯文本（解析容易出错）
- 必须强调"JSON 之外不要输出任何内容"
- 用 `\`\`\`json` 围栏包裹（解析的第一级匹配靠它）

### ③ 核心原则（带优先级）

```
## Prompt 编写核心原则

### 1. 文字处理规则（最高优先级）
...

### 2. 安全区规则（硬性约束）
...

### 3. 构图与布局
...
```

**写法要点：**
- **优先级要在标题里就写出来**（"最高优先级"、"硬性约束"），不是放在段落最后
- 优先级层次：硬性约束 > 业务规则 > 风格倾向 > 美学建议
- 用户输入和模型自由发挥冲突时，按优先级裁决

### ④ 维度规则细分（按平台 / 按比例 / 按模式）

```
## 平台风格规则（按平台匹配）

### 淘宝
- 视觉基调：...
- 背景：...
- 构图：...
- 文字位置：...
- 色彩：...
- 禁忌：...

### 拼多多
...
```

**写法要点：**
- 每个维度用同样的子字段（基调 / 背景 / 构图 / 文字位置 / 色彩 / 禁忌）
- "禁忌"是关键——告诉模型**不要做什么**，比告诉它做什么更有效
- 数据要有据可查（看下面"调研驱动"一节）

### ⑤ 比例与构图映射

```
## 比例与构图适配

| 比例 | 构图策略 |
|------|----------|
| 9:16 | 竖版全屏构图，上下三分法，文字主区域在中上部 |
| 1:1  | 中心对称构图，产品正中，文字四角或上下分布 |
| ...  | ... |
```

**写法要点：** 表格化。模型擅长读表格。

### ⑥ 输入信息使用规则（按用户输入字段映射）

```
## 输入信息使用规则

用户输入分为两类平台模式：

### 电商模式（淘宝/拼多多）输入：
- 产品名称 → 作为主标题信息来源
- 核心卖点 → 作为副文案/标签来源
- 促销信息 → 作为价格/活动标签来源

### 自媒体模式（抖音/快手/小红书/B站）输入：
- 封面标题 → 作为主标题信息来源
- 补充描述 → 作为副标题或氛围参考
```

**写法要点：**
- 字段 → 角色 的映射要明确
- 不要让模型猜"哪些字段是必填"——直接告诉它

---

## 4 级降级解析策略（**必做**）

大模型输出 JSON 不是 100% 可靠，必须分层兜底。代码层面长这样：

```typescript
function extractPrompt(rawText: string): string {
  // 第 1 级：```json 围栏匹配
  const fence = rawText.match(/```json\s*([\s\S]*?)\s*```/);
  if (fence) {
    try {
      return JSON.parse(fence[1]).prompt;
    } catch {}
  }

  // 第 2 级：裸 JSON 对象（找第一个 { 和最后一个 }）
  const firstBrace = rawText.indexOf('{');
  const lastBrace = rawText.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      return JSON.parse(rawText.slice(firstBrace, lastBrace + 1)).prompt;
    } catch {}
  }

  // 第 3 级：正则提取 "prompt": "..." 字段
  const fieldMatch = rawText.match(/"prompt"\s*:\s*"([\s\S]*?)"\s*[,}]/);
  if (fieldMatch) {
    return fieldMatch[1].replace(/\\n/g, '\n').replace(/\\"/g, '"');
  }

  // 第 4 级：兜底——把整段当 prompt
  console.warn('[extractPrompt] 全部解析失败，使用兜底', rawText);
  return rawText.trim();
}
```

**真实例子：** product-video 早期 commit `7.1` 就修过一次解析问题——`/[\[{].*[\]}]/s` 正则在多行 JSON 上匹配不准，后来重写成现在这种"索引查找"方式。

---

## Prompt Caching（**必做**）

直接调 Anthropic Messages API 时，`system` prompt 加 `cache_control: { type: 'ephemeral' }`，连续 5 分钟内的同一个 system prompt 走 cache 价格。

```typescript
{
  model: 'anthropic/claude-sonnet-4-6',
  max_tokens: 2048,
  system: [
    { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
  ],
  messages: [...],
}
```

**对生产成本的影响：** smart-cover 这种工具，每次 system prompt 约 2k token。命中 cache 后单次成本可降 80%+。

---

## 调研驱动 Prompt（值得做的工具才做）

智能封面这种"需要专业知识"的工具，prompt 质量决定生死。**用 `deep-research` skill 抓真实设计规范，再写进 prompt-skill.md**。

**smart-cover 用 deep-research 的实绩：**
- 101 个 agent，耗时 33 分钟
- 跨 8 个来源交叉验证（WeShop / InsMind / SocialRails / CheckSafe / Alibaba E-comIQ-18k 论文 / Hootsuite / Sprout Social）
- 输出"小红书 3:4 标准 + 底部 UI 遮挡（高置信度）" / "抖音底部 270px 标题覆盖区（中高置信度）" 等带置信度的结论

**调研数据要写成独立文档** `docs/调研数据.md`，包含：
- 来源列表
- 每条结论的**置信度**（高 / 中高 / 中 / 低）
- 关键结论（用于指导 prompt 设计）

详见 [docs-templates.md](docs-templates.md) 第 1 节。

---

## User Message 模板

System Prompt 写好的同时，要写一个 `buildUserMessage.ts` 函数生成每次调用的 user message。

```typescript
// src/features/smart-cover/domain/buildUserMessage.ts
export function buildUserMessage(params: SubmitParams): Message[] {
  const platformConfig = PLATFORMS[params.platform];
  const inputBlock = params.platform.category === 'ecommerce'
    ? `产品名称：${params.user_input.title}\n核心卖点：${params.user_input.selling_point ?? ''}\n促销信息：${params.user_input.promo ?? ''}`
    : `封面标题：${params.user_input.title}\n补充描述：${params.user_input.subtitle ?? ''}`;

  const textContent = `请为以下需求生成封面/主图的生图提示词：

【目标平台】${platformConfig.label}
【图片比例】${params.ratio}
【生成模式】${params.mode === 'image' ? '图片生图（用户已上传产品图）' : '纯文字生图'}

【平台风格要求】
${platformConfig.stylePrompt}

【构图与安全区要求】
${platformConfig.layoutPrompt}

【用户输入的内容信息】
${inputBlock}`;

  const content: any[] = [{ type: 'text', text: textContent }];

  // 图片生图模式：把用户上传的图作为多模态输入
  if (params.mode === 'image' && params.image_url) {
    content.unshift({ type: 'image', source: { type: 'url', url: params.image_url } });
  }

  return [{ role: 'user', content }];
}
```

**模板要素：**
- 用【】把维度名包起来，模型识别清晰
- 风格 / 构图描述从 `platforms.ts` 配置表查出来，不要硬编码在函数里
- 多模态：图片用 `content` 数组的第一项，文字第二项

---

## 调试日志

开发期一定要打：

```typescript
console.log('[claudeApi] system:', SYSTEM_PROMPT.length, 'chars');
console.log('[claudeApi] user:', JSON.stringify(userMessages, null, 2));
console.log('[claudeApi] raw response:', rawText);
console.log('[claudeApi] extracted prompt:', extractedPrompt);
```

上线前清理（写进《开发过程文档》的"已知遗留"提醒自己）。

---

## 失败处理（必须明确）

| 失败类型 | 处理 |
|---------|------|
| Claude API 超时（> 60s） | 报错"AI 服务超时，请重试" + 不扣费 + 中止流程 |
| Claude API 返回非 200 | 报错"AI 服务异常：<status>" + 不扣费 |
| JSON 解析全失败（4 级降级都没救） | 报错"AI 返回格式异常" + 不扣费 + 打 console 原始响应 |
| 生图模型失败（轮询 status === failed） | 报错具体 error_message + 后端扣费规则（通常不扣） |
| 用户输入为空 / 必填项缺失 | 前端校验阻止提交，不发请求 |

**绝对不能：** 失败时自动重试。这会让用户感觉"卡了" + 多扣费。重试是用户的权利。

---

## 重新生成不重调大模型（**铁律 4**）

用户点"重新生成"时：

```typescript
async regenerate(task: TaskItem) {
  const cachedPrompt = task.kwargs?.optimized_prompt;
  if (!cachedPrompt) {
    message.error('缓存丢失，请改用"重新编辑"');
    return;
  }
  // 直接调生图，跳过 Claude API
  await taskGenerationService.submitImageTask({
    model: 'nami-image-2',
    prompt: cachedPrompt,
    mode: task.mode,
    reference_images: task.reference_images,
    parameters: { ratio: task.kwargs.ratio },
    kwargs: task.kwargs,  // 保留原 kwargs
    scene: TOOL_SCENE,    // 框架工具 = tool_type（snake_case）；独立模块 = 'tools-xxx'
  });
}
```

**这一条要明示给用户：** 在 UI 上"重新生成"按钮悬浮提示写"使用相同 prompt 再次生成"，避免用户期待"改了配置后会重新分析"。

---

## 服务端迁移路径

前端跑通后，按 [docs-templates.md](docs-templates.md) 第 4 节起草《服务端需求文档》交给后端。

**迁移完成后前端要做的：**
1. `services/claudeApi.ts` 改为调内部接口 `/api/visual/<tool>/optimize-prompt`
2. 删除 `env/.env.*` 里的 `VITE_CLAUDE_*` 环境变量
3. 删除 `vite.config.ts` 里的 `/claude-api` proxy
4. `prompt-skill.md` 移交给后端做配置化管理

**典型改动量：** 1 个文件，10 行代码。

---

## 退出信号

- ✅ `prompt-skill.md` 落盘，6 段结构齐全
- ✅ User Message 模板有 `buildUserMessage` 函数
- ✅ 4 级降级解析代码已写
- ✅ `cache_control` 已加在 system prompt 上
- ✅ 失败处理 5 种情况都覆盖
- ✅ 本地连调 5 次，至少 4 次能解析出有效 prompt
- ✅ 服务端需求文档已交付

---

## 反例

- ❌ System Prompt 嵌在 `.ts` 字符串模板里，调一次改一次硬编码
- ❌ 让模型输出 markdown，不强制 JSON
- ❌ 只有第 1 级 ```json 围栏匹配，没有降级
- ❌ 失败了自动重试 3 次
- ❌ 重新生成又调一次大模型（成本 + 体验双输）
- ❌ 上线前没删 console.log
