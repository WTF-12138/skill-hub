# 广告归因传参 PRD


| 字段   | 值          |
| ---- | ---------- |
| 文档名  | 广告归因传参     |
| 作者   | 李默         |
| 创建日期 | 2026-05-26 |
| 最后更新 | 2026-05-28 |
| 状态   | Draft      |


> 规范快照声明：本文内联内容对齐 `_global-exception-conventions.md` v0.7、`_global-tracking-conventions.md` v1.0。

**TL;DR**：面向增长/运营/支付集成——投放侧在广告落地页 URL 拼入 `aivip_extjson`（扶摇中台定义的归因 JSON），当前产品无定义的全链路生命周期，导致收银台订单无法回溯广告来源。本 PRD 定义：落地页解析 → 浏览器会话级持有（同域所有 Tab 共享，关浏览器即清除） → 雷达 `seg` 字段透传 → 收银台 `getAppInfo` → `extJson.aivip_extjson` 字段透传。成功指标：来自广告流量的收银台订单 100% 携带有效 `extJson.aivip_extjson`。

---

## 1. 背景与范围

### 1.1 背景

扶摇中台为会员业务定义 `aivip_extjson` 透传参数格式：投放平台将广告投放中的媒体 ID、账号 ID、计划 ID、组 ID、关键词 ID 等归因信息以 URL-encoded JSON 形式拼入广告落地页 URL，完成看板、认量、收银台策略的联动。

纳米P视频接入扶摇收银台后，需将该参数从落地页全链路透传至收银台 iframe。当前 `membership-v2.md` §5.1 `getAppInfo` 仅笼统提及"商业化点击参数"未做字段级定义；`preview-deeplink.md` 定义的 `channel`/`utm_`* 参数走埋点 `ext2`，与 `aivip_extjson` 是并行的独立链路。

### 1.2 范围

**本期包含**：

- 任意落地页 URL 中 `aivip_extjson` 参数的解析与校验
- 浏览器会话级持久存储（同域所有 Tab 共享，浏览器关闭即清除）
- 末次点击覆盖策略
- 收银台集成：通过 `getAppInfo` postMessage 响应的 `extJson.aivip_extjson` 字段传入收银台 iframe

---

## 2. 核心功能

### 2.1 落地页参数捕获

场景：用户从任意广告链接进入纳米P视频域内页面，URL 携带 `aivip_extjson` 查询参数。

#### 2.1.1 URL 参数解析


| 触发                                           | 行为                                                   | 约束                                                                       | 异常                                                                                         |
| -------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| 任意页面加载，URL query string 含 `aivip_extjson` 参数 | 提取原始值 → URLDecode → 校验为合法 JSON → 持久化到浏览器会话存储 | 参数名精确匹配 `aivip_extjson`（区分大小写）；同名参数出现多次时取第一个；原始值（decode 前）超过 4096 字符视为无效 | 值 URLDecode 后不是合法 JSON → 静默丢弃，不持久化，上报 `ad_attr_parse_fail` 埋点；参数缺失 → 无操作，session 状态保持现有值不变 |


#### 2.1.2 浏览器会话级持久存储

**行为逻辑**：解析成功的 JSON 对象写入浏览器会话存储（session cookie，无 `expires`/`max-age`），业务语义为"当前浏览器会话的广告归因上下文"。

**约束规则**：

- 末次点击覆盖：同一浏览器会话内用户再次从广告链接进入，新值覆盖旧值，不合并（不限同一 Tab）
- 浏览器会话作用域：同域名下所有 Tab 共享；SPA 路由切换、页面刷新（F5）后保持；关闭浏览器即清除
- 与登录状态无关：捕获发生在登录前后均可，登录动作不清除归因上下文

**异常处理**：cookie 不可用（部分浏览器隐私模式禁用 cookie） → 降级到内存变量（SPA 导航存活，页面刷新丢失，不跨 Tab）；不向用户提示，静默降级

### 2.2 收银台集成

#### 2.2.1 `getAppInfo` → `extJson.aivip_extjson` 透传


| 触发                                          | 行为                                                                                    | 约束                                                                                                                                                                  | 异常  |
| ------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- |
| 收银台 iframe 向业务容器发送 `getAppInfo` postMessage | 业务容器读取浏览器会话存储中的归因 JSON 对象 → 作为 `extJson.aivip_extjson` 字段值放入 `getAppInfo` 响应 | `extJson` 是已有多字段的对象（含 `ai_version`、`channel`、`platform` 等），本 PRD 仅新增 `aivip_extjson` 子字段；`aivip_extjson` 值为对象类型（非字符串）；业务侧不修改/不过滤/不增删归因对象内部字段——原样透传；session 无归因数据时不传 |     |


---

## 3. 业务规则


| 编号  | 规则               | 说明                                                |
| --- | ---------------- | ------------------------------------------------- |
| R1  | 任意页落地            | `aivip_extjson` 不限路由；域内任何页面的 URL 均可携带             |
| R2  | 末次点击覆盖           | 同 session 多次广告点击，后者完整覆盖前者，不合并                     |
| R3  | 浏览器会话作用域    | 同域名所有 Tab 共享，SPA 导航 + 刷新存活；关闭浏览器即清除              |
| R4  | 透传不修改            | 业务侧不解析内容、不过滤字段、不增删——视为扶摇平台的不透明载荷                  |
| R5  | 无需登录             | 捕获不依赖登录态；登录动作不清除归因上下文                             |
| R6  | 与 channel/utm 并存 | 两套参数独立缓存、独立传递通道，互不干扰；同一 URL 可同时携带                 |
| R7  | 4096 字符上限        | 原始 URLEncoded 值超 4096 字符静默丢弃；依据：URL 实际长度限制与下游字段容量 |


---

---

## 5. 状态机

归因上下文为 session 级变量，两态切换：

```mermaid
stateDiagram-v2
    [*] --> 无归因
    无归因 --> 已捕获 : URL 含有效 aivip_extjson
    已捕获 --> 已捕获 : URL 含新有效值（覆盖）
    已捕获 --> 无归因 : 浏览器关闭
    无归因 --> 无归因 : URL 无该参数
    已捕获 --> 已捕获 : SPA 导航 / 页面刷新（保持）
```




| 状态  | 雷达 `seg`                        | 收银台 `extJson.aivip_extjson` |
| --- | ------------------------------- | --------------------------- |
| 无归因 | 空字符串 `""`                       | 空对象 `{}`                    |
| 已捕获 | URLEncode(JSON.stringify(归因对象)) | 归因对象原样透传                    |


---

## 6. 异常与边界


| 触发场景                                 | 形式   | 文案    | 操作                                     | 来源                                                 |
| ------------------------------------ | ---- | ----- | -------------------------------------- | -------------------------------------------------- |
| `aivip_extjson` URLDecode 后不是合法 JSON | 静默丢弃 | 无用户提示 | session 状态不变；                          | 本 PRD 新增                                           |
| `aivip_extjson` 原始值超 4096 字符         | 静默丢弃 | 无用户提示 | session 状态不变；                          | 本 PRD 新增                                           |
| URL 无 `aivip_extjson` 参数             | 无操作  | 无     | session 保持现有值（有则留、无则空）                 | 本 PRD 新增                                           |
| cookie 不可用                            | 静默降级 | 无用户提示 | 降级内存变量（刷新丢失、SPA 导航存活、不跨 Tab）   | 本 PRD 新增；待回流 _global-exception-conventions.md §2.9 |
| session 无归因时打开收银台                    | 正常流程 | 无     | `extJson.aivip_extjson` 传 `{}`；收银台正常运行 | 本 PRD 新增                                           |
| 同 session 第二次广告点击                    | 覆盖   | 无     | 旧值被新值替换（R2）                            | 本 PRD 新增                                           |
| 用户浏览器后退返回落地页                         | 正常流程 | 无     | 归因数据保持（浏览器标准行为）             | 本 PRD 新增                                           |
|                                      |      |       |                                        |                                                    |


---

## 7. 数据埋点

> 本章节字段含义、上报方式、去重/防抖规则按"内联摘取 + 来源锚点"方式呈现；规范本体见 `_global-tracking-conventions.md`（本次内联对齐 v1.0）。

### 7.0 本 PRD 内联的字段与规则

**1. 上报通道**（来源：§1｜v1.0）：`webqdas_p_htm`——本 PRD 事件均为行为类（action = success / fail），归入该通道。

**2. 业务必填字段**（来源：§2.1｜v1.0）：

- `key`：跟随落地页所属模块（如 `namivideo_home`、`namivideo_video_gen`）——归因捕获发生在哪个页面，key 取该页面的模块标识
- `action`：`success`（捕获/覆盖成功）、`fail`（解析失败/超限）
- `attr`：跟随落地页 attr 值（如 `namivideo_home`、`video_gen_reference`）

**3. 尽力采集字段**（来源：§2.2｜v1.0）：`user_id`（未登录传 `""`）、`mid`（取不到传 `""`）、`m2`（取不到传 `""`）。

**4. 本 PRD 使用的扩展字段**（来源：§2.3｜v1.0）：

- `ext`：固定值 `ad_attribution`（标识归因生命周期事件类）
- `ext2`：落地页 URL path（如 `/material-preview`、`/`），用于分析哪些落地页承接广告流量
- `type`：操作类型枚举——`capture_success` / `capture_fail` / `overwrite_success`
- `error_code`：仅 fail 事件必填——`parse_invalid_json` / `size_exceeded`
- `error_msg`：仅 fail 事件选填——辅助排查信息（如原始值长度）

**5. 去重与防抖规则**（来源：§6.1/§6.2｜v1.0）：

- 捕获成功事件：每次 URL 解析持久化成功即上报一次（非去重——同浏览器会话多次广告点击每次都记）
- 捕获失败事件：每次解析失败即上报一次
- 覆盖事件：新值覆盖旧值时上报一次

**6. 异常上报策略**（来源：§6.3｜v1.0）：网络失败 → 静默丢弃，不影响业务；必填缺失 → 该条不上报，dev 环境 console warning。

### 7.1 埋点清单


| 埋点名称     | key       | action  | attr       | ext            | type              | 触发时机                              | 必填扩展字段                              | 备注                 |
| -------- | --------- | ------- | ---------- | -------------- | ----------------- | --------------------------------- | ----------------------------------- | ------------------ |
| 归因参数捕获成功 | {落地页 key} | success | {落地页 attr} | ad_attribution | capture_success   | URL 解析出合法 JSON 并写入浏览器会话存储    | ext2（URL path）                      | 每次成功写入均上报          |
| 归因参数捕获失败 | {落地页 key} | fail    | {落地页 attr} | ad_attribution | capture_fail      | URL 解析出非法 JSON 或原始值超 4096 字符      | ext2（URL path）、error_code、error_msg | 用于监控畸形广告 URL       |
| 归因参数覆盖   | {落地页 key} | success | {落地页 attr} | ad_attribution | overwrite_success | 新有效值覆盖 session 中已有旧值              | ext2（URL path）                      | 监控同 session 多次广告触达 |


### 7.2 埋点详情

#### 归因参数捕获成功

**触发时机**：页面加载时 URL 含 `aivip_extjson`，URLDecode + JSON.parse 成功，值写入浏览器会话存储且 session 原无旧值。

**字段取值**：key = 落地页模块（如 `namivideo_home`）、action = `success`、attr = 落地页 attr（如 `namivideo_home`）、ext = `ad_attribution`、type = `capture_success`、ext2 = `window.location.pathname`、user_id、mid、m2。

**特殊说明**：若 session 已有旧值，不触发本事件，改触发"归因参数覆盖"。

#### 归因参数捕获失败

**触发时机**：页面加载时 URL 含 `aivip_extjson`，但 URLDecode 后非合法 JSON，或原始值长度超 4096。

**字段取值**：key = 落地页模块、action = `fail`、attr = 落地页 attr、ext = `ad_attribution`、type = `capture_fail`、ext2 = `window.location.pathname`、error_code = `parse_invalid_json` 或 `size_exceeded`、error_msg = 原始值前 100 字符（脱敏截断）或 `"length:{实际长度}"`、user_id、mid、m2。

**特殊说明**：error_msg 为自由文本字段，不做枚举约束。原始值可能含敏感信息，仅取前 100 字符用于排查。

#### 归因参数覆盖

**触发时机**：页面加载时 URL 含有效 `aivip_extjson`，且 session 中已有旧归因值，新值覆盖旧值后触发。

**字段取值**：key = 落地页模块、action = `success`、attr = 落地页 attr、ext = `ad_attribution`、type = `overwrite_success`、ext2 = `window.location.pathname`、user_id、mid、m2。

**特殊说明**：无。

### 7.3 本 PRD 新增枚举


| 字段         | ✅ 合规取值                                                   | ❌ 违例取值                             |
| ---------- | -------------------------------------------------------- | ---------------------------------- |
| ext        | `ad_attribution`                                         | `广告归因` / `ad_attr` / `attribution` |
| type       | `capture_success` / `capture_fail` / `overwrite_success` | `capture` / `归因捕获` / `成功`          |
| error_code | `parse_invalid_json` / `size_exceeded`                   | `JSON解析失败` / `超长` / `invalid`      |


---

## 8. 附录

### 8.1 术语表


| 术语              | 定义                                                                                                                           |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `aivip_extjson` | 扶摇中台定义的广告归因透传参数；URL-encoded JSON，包含点击 ID、账号 ID、创意 ID、计划 ID 等投放归因字段                                                           |
| 扶摇中台            | 广告归因中间件平台，定义参数格式并在收银台侧消费                                                                                                     |
| `seg`           | 雷达打点中指定用于承载归因数据的字段，由扶摇平台消费                                                                                                   |
| `extJson`       | `getAppInfo` postMessage 响应中的对象字段，含 `ai_version`、`channel`、`platform`、`userTag` 等子字段；本 PRD 新增 `aivip_extjson` 子字段用于承载广告归因上下文 |


### 8.2 `aivip_extjson` 结构示例

投放 URL：

```
https://xie.360.com/?genreId=a8589307bc18372d47a0ff58300edeed&src=dianjing&aivip_extjson=%7B%22360ocpc%22%3A%20%7B%22accountid%22%3A%20%22%7B%7Baccountid%7D%7D%22%2C%22ghclickid%22%3A%20%22%7B%7Bclickid%7D%7D%22%2C%22keywordid%22%3A%20%22%7B%7Bkeywordid%7D%7D%22%2C%22creativeid%22%3A%20%22%7B%7Bcreativeid%7D%7D%22%2C%22groupid%22%3A%22%7B%7Bgroupid%7D%7D%22%2C%22planid%22%3A%22%7B%7Bplanid%7D%7D%22%2C%22cia%22%3A%22%2215007%22%7D%2C%22pcsem%22%3A%7B%22medium%22%3A%22dianjingps%22%7D%7D&q={query}
```

Decode 后 `aivip_extjson` 值：

```json
{
  "360ocpc": {
    "accountid": "{{accountid}}",
    "ghclickid": "{{clickid}}",
    "keywordid": "{{keywordid}}",
    "creativeid": "{{creativeid}}",
    "groupid": "{{groupid}}",
    "planid": "{{planid}}",
    "cia": "\"15007"
  },
  "pcsem": {
    "medium": "dianjingps"
  }
}
```

---

## 9. 变更历史

| 日期 | 版本 | 变更内容 | 作者 |
|------|------|----------|------|
| 2026-05-26 | v0.1 | 初始版本 | 李默 |
| 2026-05-28 | v0.2 | 存储作用域从 Tab 级（sessionStorage）改为浏览器会话级（session cookie）——同域所有 Tab 共享，关浏览器即清除；收银台透传改为 `extJson.aivip_extjson` 子字段 | 李默 |