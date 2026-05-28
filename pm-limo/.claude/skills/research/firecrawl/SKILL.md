---
name: firecrawl
description: 网页抓取、搜索、爬取、结构化提取。支持单页抓取（Markdown/HTML）、网站地图发现、网页搜索、全站爬取、按 schema 提取结构化数据。当用户要"抓取网页"、"读取 URL"、"搜索网页"、"爬取网站"、"提取网页数据"时加载。
---

# Firecrawl

通过 Firecrawl MCP 抓取/搜索/爬取网页，比原生 WebFetch 更强：支持渲染 JS、按 schema 提取、批量爬。

---

## ⚠️ 前置依赖

需要先在 Claude Code 配 Firecrawl MCP。

```jsonc
// ~/.claude.json 或项目 .mcp.json
{
  "mcpServers": {
    "firecrawl": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": { "FIRECRAWL_API_KEY": "fc-..." }
    }
  }
}
```

申请 API key：https://firecrawl.dev

验证：在 Claude Code 里 `/mcp` 应能看到 firecrawl 已连接，工具名为 `mcp__firecrawl__firecrawl_*`。

未配则不可用 —— 退回原生 `WebFetch` / `WebSearch`。

---

## 快速决策

| 场景 | 工具 |
|---|---|
| 抓单个网页（最常用） | `mcp__firecrawl__firecrawl_scrape` |
| 类 Google 搜索 | `mcp__firecrawl__firecrawl_search` |
| 发现网站所有 URL | `mcp__firecrawl__firecrawl_map` |
| 全站爬（多页） | `mcp__firecrawl__firecrawl_crawl` + `_check_crawl_status` |
| 按 schema 提结构化数据 | `mcp__firecrawl__firecrawl_extract` |

---

## 工具说明

### firecrawl_scrape（单页抓取，最推荐）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `url` | string | ✅ | 目标 URL |
| `formats` | string[] | ❌ | `markdown` / `html` / `screenshot` / `links` / `summary` |
| `onlyMainContent` | boolean | ❌ | 仅正文 |
| `maxAge` | number | ❌ | 缓存最大年龄（ms），用缓存比重抓快 5 倍 |

### firecrawl_search（搜索）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `query` | string | ✅ | 支持 `site:` `-` `""` `intitle:` 等运算符 |
| `limit` | number | ❌ | 结果数 |
| `sources` | array | ❌ | `web` / `images` / `news` |

### firecrawl_map（URL 发现）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `url` | string | ✅ | 站点 URL |
| `search` | string | ❌ | 过滤关键词 |
| `limit` | number | ❌ | 最大 URL 数 |

### firecrawl_crawl（异步全站爬）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `url` | string | ✅ | 起始 URL |
| `maxDiscoveryDepth` | number | ❌ | 建议 ≤5 |
| `limit` | number | ❌ | 建议 ≤20 |

异步操作，需 `firecrawl_check_crawl_status` 拉进度。

### firecrawl_extract（结构化提取）

| 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `urls` | string[] | ✅ | URL 列表 |
| `prompt` | string | ❌ | 自然语言提取指令 |
| `schema` | object | ❌ | JSON Schema 输出结构 |

---

## 工作流建议

最优组合：先 `search` 不带 formats 找到候选页，再 `scrape` 单页抓正文。需要批量结构化数据时用 `extract` 一把梭。

---

## 注意

- `scrape` 是最快最稳的入口
- 用 `maxAge` 走缓存，性能差 5 倍
- 爬取 `limit` 和 `maxDiscoveryDepth` 不要拉太高，token 容易溢出
- 配额超了会报 402，看 [pricing](https://firecrawl.dev/pricing)
