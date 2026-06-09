# Phase 2: 底层方案与数据流确认

> 目标：把 PRD 上的"用户体验描述"翻译成"数据流图 + kwargs 字段表 + 服务端需求文档"，让前后端能并行开工。
>
> 出口判定：能画出从用户点"立即生成"到结果落库的全链路时序图，每个字段都有归属。

---

## 进入信号

- Phase 1 已经产出 PRD，所有"是什么"问题清楚了
- 但"怎么走数据"、"和图片生成隔离怎么做"、"重新生成是再调一次大模型还是直接用 prompt" 这些"怎么做"还没拍

---

## 四个必须拍板的关键决策

### 决策 A：单步生图 还是 两步（大模型 → 生图）？

| 选项 | 适用场景 | 已有例子 |
|------|----------|---------|
| **单步** | 用户输入直接拼成 prompt 就能生图（简单工具） | image-edit（预设拼接）、image-translate（按语言拼参数） |
| **两步** | 用户输入需要"理解 + 优化"才能变成高质量 prompt | smart-cover（平台风格+安全区融合）、product-video（产品分析+视频类型推荐） |

**判断方法：** 看 prompt 能不能用一个**纯字符串模板 + 用户参数**填出来。

- 能 → 单步，写一个 `buildPrompt(params)` 函数
- 不能（需要"看图理解"、"风格智能匹配"、"多模态融合"）→ 两步

**两步的代价：** 多一次大模型调用，多 5~15 秒等待，多一份 API Key 暴露风险。能避免就避免。

### 决策 B：任务隔离的 `scene` 字段（**铁律 2**）

不论你工具是不是和"图片生成"产出同类型素材，**都要有 `scene` 字段**。

**命名约定（双轨）：**

| 工具形态 | `scene` 命名 | 例子 |
|---------|------------|------|
| **新工具（走 creation-tools 框架）** | `scene === tool_type`（snake_case，直接对齐） | `image_translate`、`<your_tool_type>` |
| **早期独立工具（历史遗留）** | `tools-<simple>`（带前缀） | `tools-beautyhome`（图片编辑）、`tools-smartcover`（智能封面） |

> **新工具一律按"框架命名"走**——`scene` 字符串必须等于 `CREATION_TOOL_TYPES.xxx` 的值（snake_case）。这是 `namivideo-creation-tools` skill 的强制约定，对齐路由 `/tools/:tool_type`、任务列表筛选、kwargs 写入。
>
> 早期独立工具的 `tools-` 前缀**不要扩展到新工具**——保留历史，但新工具不学。

**前端代码两处必改：**
1. **提交任务时**：在请求 body 加 `scene: '<scene 值>'`
2. **查询自己的作品时**：在 `task/list` 请求加 `scene: '<scene 值>'`（框架工具走 `listRefreshParams: { scene: toolScene }`）

**绝对不要做的事：**
- ❌ 用 `kwargs.tab_type` 做过滤（与 ImageEditorTab 枚举冲突过）
- ❌ 前端把所有任务拉下来再过滤（性能差，且会漏数据）
- ❌ 在 `videoGenerationService.loadTaskList` 里加"排除某 scene"的硬编码逻辑

**与服务端的约定：** 后端在 `task/list` 默认只返回 `scene` 为空 / 未设置的任务（保护"图片生成"主页面）。这一条**必须**写进《服务端需求文档》，因为是后端要做的事，不是默认行为。

### 决策 C：重新生成 vs 重新编辑（kwargs 字段表）

这两个按钮的行为差异，是 V1 用户体验的关键。**两个按钮共用 kwargs 字段表，但读取的字段不同。**

#### 标准 kwargs 字段表（按工具列）

| 字段 | 类型 | 用途 | 必填 |
|------|------|------|------|
| `tool_title` | string | **任务列表展示的工具名**（如"图片翻译"、"智能封面"），用户可读 | 框架工具必填 |
| `tab_type` | string | 标记工具类型，给后端日志 / 分析用（**不做隔离**） | 早期独立工具 |
| `is_show_prompt` | bool | 任务列表里是否展示用户原始 prompt | 是 |
| `user_input` | object | 用户原始输入（重新编辑要回填） | 是 |
| `optimized_prompt` | string | **两步模式专属**：大模型优化后的 prompt（重新生成直接用） | 两步必填 |
| 工具特有字段 | * | 如 `lang_codes`（图片翻译）、`platform`（智能封面）、工具特有的参数 | 按需 |

> **kwargs 字段类型扩展**：在 `src/features/video-generation/types/generationApi.ts` 的 `GenerationRequestKwargs` 上**追加可选字段**——不要覆盖现有字段。具体规则见 `namivideo-creation-tools` skill 的 §15.5.2。

#### 两个按钮的行为

| 按钮 | 行为 | 读取字段 |
|------|------|---------|
| **重新生成** | 不重调大模型，直接用上次的 prompt 再次提交生图 | `optimized_prompt`（两步）或重新拼模板（单步） |
| **重新编辑** | 把参数回填到编辑区，让用户改完再生成 | `user_input` + 工具特有字段 + `reference_images[0]`（如有上传图） |

**真实坑：** smart-cover 早期 `reEdit()` 漏了回填上传图片，因为忘了从 `task.reference_images[0]` 取。**写 reEdit 时就要把上传图、所有参数全部回填，不要漏。**

### 决策 D：大模型在前端还是服务端？

**默认起步：前端直调 Claude API。理由：**
- 后端开发周期长，前端能先把流程跑通
- 调试 prompt 不需要后端配合发版
- 失败了改本地就能继续

**但必须同步交付：** [docs-templates.md](docs-templates.md) 第 4 节的《服务端需求文档》。否则上线时 API Key 暴露 + 计费失控就是事故。

**前端直调三件套（必做）：**
1. `vite.config.ts` 加 `/claude-api` 代理（解决浏览器 CORS）
2. `env/.env.dev` 加 `VITE_CLAUDE_API_KEY` / `VITE_CLAUDE_BASE_URL` / `VITE_CLAUDE_MODEL`
3. `services/claudeApi.ts` 封装调用，**system prompt 加 `cache_control: { type: 'ephemeral' }`**（启用 prompt caching）

**线上还要再做一件：** 生产环境的代理不能走 Vite——要么走 Nginx，要么必须服务端化。参考 commit `5e40e59 fix: 修复线上 Claude API CORS 问题` 和 `8a31a27 修复线上环境 Claude API 跨域导致 Failed to fetch`，都是这一步踩的坑。

---

## 数据流图（标准模板）

每个工具的 Phase 2 产出必须有这张图（按工具情况选单步 / 两步）。

### 单步模板

```
用户点击「立即生成」
    ↓
① 前端校验（必填项 / 登录态 / 余额）
    ↓
② 拼接 prompt（domain/buildXxxPrompt.ts）
    ↓
③ 上传 reference_images（如有），拿 CDN URL
    ↓
④ 调 taskGenerationService.submitImageTask
   参数: model + prompt + mode + reference_images + parameters + kwargs + scene
    ↓
⑤ 拿到 parent_id，加入 taskPollingManager
    ↓
⑥ 轮询回调 → 结果落到 store
    ↓
⑦ UI 刷新展示
```

### 两步模板

```
用户点击「立即生成」
    ↓
① 前端校验
    ↓
② 上传图片（如有）拿 CDN URL
    ↓
③ 调大模型优化 prompt
   - 输入: 用户输入 + 平台 / 比例 / 模式
   - UI 提示: "正在分析内容..."
   - 输出: JSON {"prompt": "..."}
   - 失败: 报错具体原因，中止流程，不扣费
    ↓
④ 4 级降级解析 JSON
   ① ```json 围栏  ② 裸 JSON  ③ 正则 "prompt": "..."  ④ 全段当 prompt 兜底
    ↓
⑤ 调 submitImageTask（同单步⑤）
   kwargs 必须存: optimized_prompt（给重新生成用）+ user_input（给重新编辑用）
    ↓
⑥ 轮询
   - UI 提示: "正在生成封面..."
    ↓
⑦ 结果落库 + 展示
```

---

## 我的作品分页（标准实现）

每个工具的"我的作品"页面都要做分页。**不能修改 video-generation / image-generation 已有的分页逻辑**——它们是共享的。

**标准字段（store 层）：**

```typescript
class XxxStore {
  works: TaskItem[] = [];
  worksNpt: string = '';        // 下页游标，空字符串表示已到底
  worksHasMore: boolean = false; // 初始 false，首次加载完才置 true
  worksLoading: boolean = false; // 并发防护

  async fetchWorks() {  // 首次 / 刷新
    if (this.worksLoading) return;
    // ... 设置 loading 守卫
  }

  async loadMoreWorks() {  // 加载更多
    if (this.worksLoading || !this.worksHasMore) return;
    // ... 拿 worksNpt 作为游标
  }
}
```

**UI 层（参考 imageEditStore + WorksGallery）：**
- 用 `useScrollLoadMore` hook
- 底部放哨兵元素 `<div ref={sentinelRef}>`
- 三种状态互斥展示：首次加载中 / 加载更多中 / 没有更多了

**API 参数（与服务端约定）：**

| 参数 | 值 | 说明 |
|------|-----|------|
| `limit` | 20 | 不要超过 50。早期 image-edit 用 50，UI 滚动有压力 |
| `npt` | 上次响应的 `data.npt` | 空字符串表示首页 |
| `scene` | `tool_type`（框架工具）/ `tools-xxx`（独立模块） | 同时也是隔离条件，见决策 B |
| `type` | `image` / `video` | 看工具产出什么 |

---

## 已知数据流陷阱（必避）

### 陷阱 1：`tab_type` 与 `ImageEditorTab` 枚举撞车

`buildSubmitKwargs` 会自动塞 `kwargs.tab_type`，值可能与某些已有 Tab 枚举（如 `'image-edit'`）冲突。

- ❌ 用 `kwargs.tab_type` 做工具隔离
- ✅ 用 `scene` 做隔离，`tab_type` 仅作标记

### 陷阱 2：同步 vs 异步任务

主项目所有生图 / 生视频接口都是异步任务模式（提交→轮询）。

- ❌ 假设 `await submitImageTask()` 直接返回结果 URL
- ✅ submitImageTask 返回 `parent_id`，要接入 `taskPollingManager` 等回调

### 陷阱 3：模型名 / 分辨率枚举值

不能用产品文档上的名字直接当 API 参数。

- ❌ `model: 'nano-banana-pro'`（PRD 上的名字）
- ✅ `model: 'nami-nano-pro'`（主项目实际模型 key）
- ❌ `resolution: 'auto'`
- ✅ `resolution: '1k' / '2k' / '4k'` 或直接不传

### 陷阱 4：blob URL 不能给 API

本地上传后用 `URL.createObjectURL` 拿到的 `blob:` URL，发给 AI 模型 API 必报 "reference URL is invalid"。

- ✅ 必须走 S3 / 七牛 / `uploadToS3` / `referenceMediaApi.uploadReferenceMedia`，拿到公网可访问的 CDN URL 再传

### 陷阱 5：云控失败时写 fallback 兜底数据（**铁律 5 反例**）

历史上有工具写了 `fallbacks.ts` 给目标语言列表 / 模特配置 / cost 表兜底——当云控加载失败时给"默认值"。

**结果：** 云控真挂了，用户看不到错，反而看到一份**陈旧、错误**的语言/模型/价格数据，造成更大事故（用户充值算错、生成失败但不知道为什么）。

**铁律：** 云控字段缺失就是**没有**——

- ❌ 写 `fallbacks.ts` 给"默认语言列表 / 默认模特 / 默认 cost"
- ❌ `adaptConfig` 里写 `value?.languages ?? DEFAULT_LANGUAGES`
- ✅ `adaptConfig` 直接返回 `languages: value?.languages ?? []`，UI 看到空数组显示"加载失败 / 暂无可用"或禁用生成按钮
- ✅ UI 层做状态判断：`configLoading` / `cloudConfig === null` / 字段空 三态

详见 `namivideo-creation-tools` skill 的 §15.8。

---

## 与服务端的对齐清单

Phase 2 退出前，**必须**把这些事项写进《服务端需求文档》（即使是前端直调起步的工具）：

- [ ] `task/list` 接口默认过滤 `scene` 不为空的任务
- [ ] 新 `scene` 值的命名 + 注册（避免不同工具撞名）
- [ ] 大模型优化 prompt 接口的接口路径 / 参数 / 响应（即使现在前端直调）
- [ ] `kwargs` 字段表（让后端知道存哪些字段）
- [ ] 限流策略（每用户每分钟次数）
- [ ] 用户输入 / 上传图片是否过审

---

## 退出信号

- ✅ A/B/C/D 四个决策都有明确答案
- ✅ 数据流图画完，每个字段有归属
- ✅ kwargs 字段表完整
- ✅ 服务端需求文档已起草并与服务端同事对齐
- ✅ 我的作品分页接口参数确定

不满足就不能进 Phase 3。Phase 3 一旦开始写代码再回头改数据契约，会牵连 4~6 个文件。
