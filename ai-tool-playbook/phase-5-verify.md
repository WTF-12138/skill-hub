# Phase 5: 测试与 Bug 修复

> 目标：把"代码写完了"变成"经得起 9 个核心场景测试"，且每个发现的问题都有"前端 / 后端"明确归属。
>
> 出口判定：9 大场景全部跑通，已知 bug 全部进入 commit 历史或后续清单。

---

## 进入信号

- Phase 3 完成，本地能启动
- 至少做过一次"上传 → 生成 → 查看结果"端到端

---

## 启动项目

### 三种启动方式

```bash
npm run dev          # 走测试环境后端（开发用，默认）
npm run dev:online   # 走线上环境后端（联调线上数据时用）
npm run build && npm run preview   # 构建后预览（上线前必测一次）
```

### 三种访问地址，挑对的

| 地址 | 何时用 | 注意 |
|------|--------|------|
| `https://localhost:444` | 一般不推荐，cookie 域名对不上会登不上 | 图片 banner 资源可能加载不了 |
| `http://namivideo.test.qihoo.net` | dev 模式的代理域名（Vite 输出的） | banner / cookie 都正常 |
| `https://test.namivideo.cn:444` | **推荐**：本地 hosts 指向 127.0.0.1 | 完整还原线上域名结构，登录稳定 |

**配置 hosts：**

```
127.0.0.1  test.namivideo.cn
```

**登录登不上的常见原因：**
- 访问地址不对（用了 localhost，cookie 域名不匹配）
- hosts 没配
- 测试账号失效 / 没充值（工具型功能需要余额）

---

## 9 大必测场景

每个场景过一遍。**任何一个不过都不能进 Phase 6**。

### 场景 1：上传校验

- 上传不支持的格式（如 `.bmp` / `.gif`）→ 期望：前端拦截，弹错
- 上传超大文件（>20MB）→ 期望：前端拦截，弹"超过 20MB"
- 上传成功 → 期望：拿到 CDN URL（不是 `blob:`），显示在编辑区

### 场景 2：基础生成（最简参数）

- 用每个必填字段的最短 / 默认值，点"立即生成"
- 期望：进入"正在分析"或"大模型思考中" → 进入"正在生成" → 出结果
- 检查：右上角余额扣减一次，金额对得上

### 场景 3：复杂参数生成

- 把所有可选字段 / 多种比例 / 上传图都填上，再点生成
- 期望：和场景 2 一样跑通，但结果应该体现复杂参数

### 场景 4：任务隔离（**铁律 2 验证**）

- 在工具页生成 1 张
- 跳到 `/image-generation` 主页
- 期望：**刚才生成的任务不出现在这里**
- 同时跳回工具的"我的作品"
- 期望：能看到刚才那张

如果出现在 image-generation 里 → 99% 是 `scene` 字段没传，或后端 `task/list` 默认过滤没生效。看 Network 面板请求体里有没有 `scene`。

### 场景 5：我的作品分页

- 至少先生成 25 张（超过 limit=20）
- 进入"我的作品"
- 期望：先加载 20 张，滚动到底显示"加载中..."，自动加载剩余
- 加载完全部后期望显示"没有更多了"
- 检查：网络请求里 `npt` 参数有传，第二次请求带的是第一次响应里的 `npt` 值

### 场景 6：重新生成（**铁律 4 验证**）

- 任选一张已生成的任务，点"重新生成"
- **检查 Network 面板：不应该看到 Claude API（或后端 optimize-prompt）调用**
- 只应该看到 `submitImageTask` 调用，且参数和原任务的 `kwargs.optimized_prompt` 一致

### 场景 7：重新编辑

- 任选一张已生成的任务（包括有上传图的），点"重新编辑"
- 期望：左侧编辑区填回所有原参数
  - 文字字段填回
  - 上传图回填（不只是 URL，是真的图片预览出来）
  - 平台 / 比例 / 模式选回
- 改一个字段，再生成，新任务出现，旧任务也还在

### 场景 8：失败处理

模拟 4 种失败，看 UI 反应：

| 模拟方法 | 期望 UI |
|---------|--------|
| 改 Claude API key 为错误值 | "AI 服务异常" + 不扣费 |
| 把 system prompt 改成让模型输出非 JSON | "AI 返回格式异常" + console 有原始响应 |
| 上传一张明显违规图（如 NSFW） | 后端 status=failed，UI 显示具体 error_message |
| 拔网线 / 改 hosts 屏蔽接口 | "请求失败" + 不扣费 |

### 场景 9：边界

- 未登录用户点生成 → 期望：弹登录框
- 余额不足 → 期望：弹会员充值弹窗（`openPvideoMembershipCheckstand`）
- 必填项为空就点生成 → 期望：按钮禁用，鼠标 hover 看到禁用原因

---

## 前端 bug 还是后端 bug？

定位流程：

1. 打开 Network 面板，找到失败的请求
2. **看请求 body**：是否包含期望的字段？
   - 字段缺失 / 错值 → 前端 bug
   - 字段都对 → 看下一步
3. **看响应 body**：
   - 200 + 业务 code != 0 → 后端 bug（看 message）
   - 4xx → 前端参数错（如 401 没登录、400 参数）
   - 5xx → 后端 bug
4. **看任务列表 task 的 kwargs**：字段是否存对了？
   - 字段没存进去 → 前端提交时没传，或后端没保存
   - 字段有但值不对 → 看是谁构造的

**真实例子：** 改完 scene 字段隔离前端，效果不对 → 不要急着改前端，先确认后端是否就绪。最后定位是服务端没存 scene 字段。

---

## 历史踩过的坑（按主题归档）

### 模型 / 接口参数

| 现象 | 根因 | 修复要点 |
|------|------|---------|
| `unknown model: nano-banana-pro` | PRD 上的模型名 ≠ 实际 API 模型名 | 用 `nami-nano-pro` 等主项目实际 key |
| `unsupported resolution: auto` | API 只支持 `1k/2k/4k` 枚举 | 改默认不传，让后端决定 |
| `reference URL is invalid` | 给了 blob URL，API 访问不了 | 改用 S3 / referenceMediaApi 上传拿 CDN URL |

### 任务模型（同步 vs 异步）

| 现象 | 根因 | 修复要点 |
|------|------|---------|
| 转几秒"大模型思考中"消失，不报错也不出结果 | submitImageTask 返回 `parent_id` 不是结果 | 接入 `taskPollingManager`，监听 status |
| 点生成后页面卡住 | `await submitImageTask` 误以为是同步 | 改成 fire-and-forget，靠回调更新 store |

### CORS / 跨域

| 现象 | 修复 |
|------|------|
| 开发环境 Claude API CORS | `vite.config.ts` 加 `/claude-api` proxy |
| 线上环境 Claude API CORS | 必须走服务端中转，不能依赖 vite proxy（`5e40e59` / `8a31a27`）|

### 路由 / 嵌入

| 现象 | 根因 | 修复要点 |
|------|------|---------|
| `/tools/<x>` 刷新白屏 | 路由未注册 fallback | 在 router/index.tsx 加路由（`0a54437`）|
| 嵌入页面 vs 独立页面 UI 差异 | 嵌入场景需要瀑布流 | 检查 `useEditorUrlToolType` 等判断（`7eef8e2`）|
| 从 CMS 入口点击跳错页 | `useApplyHomeItem` 没加新 type 分支 | 加 `item.type === '<tool>'` 判断 |

### 浏览器兼容

| 现象 | 修复 |
|------|------|
| Windows 下视频不播放 | 编解码 / autoplay 策略问题（`a4c7c30` / `5ce54a9`）|
| 缩略图 webp 格式在某些场景不渲染 | 不让七牛改格式（`552de19`）|

### 任务列表展示

| 现象 | 根因 | 修复要点 |
|------|------|---------|
| 工具任务列表空状态不对 | 没区分"加载中" vs "真的为空" | 三态：loading / empty / list（`f273ee6`）|
| 任务列表过滤误伤 | 前端用 `tab_type` 过滤撞车 | 改用后端 `scene` 字段 |

### Prompt 解析

| 现象 | 根因 | 修复要点 |
|------|------|---------|
| `recommendations.map is not a function` | 正则匹配 JSON 不准 | 改用"找第一个 { 和最后一个 }"的索引法 |
| AI 返回格式异常 | 大模型有时不按 JSON 输出 | 4 级降级 + skill 加强约束 |

### 云控字段缺失（**铁律 5**）

| 现象 | 根因 | 修复要点 |
|------|------|---------|
| 云控挂了，用户看到"陈旧的默认语言列表 / 默认 cost"，生成失败但不知道原因 | 有 `fallbacks.ts` 给数据兜底 | 删除所有 fallbacks，`adaptConfig` 字段为空就返回 `[]` / `null`，UI 显示空态 / 禁用 |
| 工具进入页面立刻可以点生成，但接口直接 400 | 云控加载没完成时按钮没禁用 | 用 `configLoading` + `cloudConfig === null` 控制按钮禁用 |
| 切换工具后云控字段是另一个工具的 | 没清旧 store 状态 | `useCreationToolEditorBase` 自动按 toolType 隔离，别自己造 store |

---

## PR 提交前的 Review 清单

如果你走的是 **creation-tools 框架路径（铁律 1）**，PR 前必须按 `namivideo-creation-tools` skill 的 §15 自检：

- §15.2 **需求回溯**：tool_type / 名称 / 云控 / Figma 与 Phase 1 确认一致
- §15.3 **模块边界**：新增代码全在 `src/features/creation-tools/` 内，没有越界
- §15.4 **架构约束**：registry 4 件套 + 独立 Panel + domain 齐全
- §15.5 **跨模块影响**：共享 Store / 类型仅追加扩展，没有改变已有工具
- §15.7 **提交参数**：scene / kwargs / reference_images / generate_count 符合 §8 契约
- §15.8 **云控缺失**：无 fallback 兜底（铁律 5）
- §15.9 **优惠/登录/积分**：与已有 Panel 一致

> 别凭记忆做这步——直接打开 `~/.claude/skills/namivideo-creation-tools/integration-guide.md` §15 逐条勾。

---

## verify skill 用法

修复完一轮，让 `verify` skill 跑一遍：

```
/verify
```

它会自动启动 dev server，打开浏览器，按场景列表跑。**但不能替代手动测**——尤其是视觉相关的东西（颜色、布局、文字大小），必须人眼看。

---

## 退出信号

- ✅ 9 大场景全过
- ✅ 已知 bug 都修了 OR 进了"已知遗留"清单
- ✅ 前端 / 后端 bug 责任界面清楚
- ✅ Network 面板每个关键请求都符合预期
- ✅ 至少跑过一次 `npm run build` 没报错

---

## 反例

- ❌ "看起来能跑就完事"，没测重新生成 / 重新编辑
- ❌ 在工具页测了，没回主页检查任务隔离
- ❌ 一上来就改前端代码，不看 Network 区分前后端
- ❌ 自动重试 / 失败兜底掩盖了真问题
- ❌ 上线前没删 console.log
