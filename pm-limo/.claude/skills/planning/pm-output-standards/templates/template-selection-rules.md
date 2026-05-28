# HTML 聚合页模板选择规则

## 默认规则

**如果用户未明确指定，使用 `output-template-default.html`（GitHub 风格）**

---

## 3 套 UI 配色方案

### 方案 1：Default（GitHub 风格）⭐ 推荐默认

**适用场景**：
- ✅ ToB 产品（SaaS、企业服务）
- ✅ 工具类产品（开发工具、办公工具）
- ✅ 技术文档类产品

**配色特点**：
- 侧边栏：浅灰色背景（#f6f8fa）
- 激活项：GitHub 蓝（#0969da）
- 整体风格：简洁、专业、适合正式场合

---

### 方案 2：Modern（现代渐变）

**适用场景**：
- ✅ ToC 产品（消费级应用、社交产品）
- ✅ 创意类产品（设计工具、内容平台）
- ✅ 年轻化品牌

**配色特点**：
- 侧边栏：渐变背景（浅紫到浅蓝）
- 激活项：紫蓝渐变
- 整体风格：现代、有活力、适合创意场景

---

### 方案 3：Minimal（极简黑白）

**适用场景**：
- ✅ 高端品牌（奢侈品、金融、法律）
- ✅ 极简主义产品
- ✅ 需要突出内容的场景（文档、报告）

**配色特点**：
- 侧边栏：极浅灰背景（#fafafa）
- 激活项：纯黑（#000000）
- 整体风格：极简、高级、适合正式场合

---

## 自动选择逻辑

### 优先级 1：用户显式指定

**用户可以在需求澄清阶段明确指定**：

- "我想要 GitHub 风格的产出物" → Default
- "我想要现代、有活力的风格" → Modern
- "我想要极简、高级的风格" → Minimal

---

### 优先级 2：基于产品类型

| 产品类型 | 推荐模板 | 理由 |
|---------|---------|------|
| ToB SaaS、企业服务、开发工具 | **Default（GitHub 风格）** | 专业、可信、适合正式场合 |
| ToC 消费级、社交产品、创意工具 | **Modern（现代渐变）** | 有活力、吸引眼球 |
| 高端品牌、极简主义、文档报告 | **Minimal（极简黑白）** | 高级、突出内容 |

---

### 优先级 3：基于竞品 UI 分析结果

**如果用户上传了竞品截图并完成 UI 分析**：

1. ✅ 读取 `research/competitor-{竞品名}-ui-analysis.md`
2. ✅ 提取主色调（Primary Color）
3. ✅ 匹配最接近的模板：
   - 蓝色系（#00-#09、#05-#0a） → Default
   - 紫色系（#66-#76、#76-#84） → Modern
   - 黑白灰系（#000000、#333333） → Minimal

**示例**：

```markdown
# 竞品 UI 分析报告

## 配色方案
- 主色: #0969da（蓝色）

→ 自动选择 **Default（GitHub 风格）**
```

---

### 优先级 4：默认

**如果以上条件都不满足，使用 Default（GitHub 风格）**

---

## 模板切换机制

### 运行时切换

**用户可以在 HTML 聚合页中实时切换模板**：

1. ✅ 页面顶部有主题选择器（下拉菜单）
2. ✅ 切换后立即生效（无需刷新页面）
3. ✅ 用户偏好自动保存到 localStorage

**实现方式**：

```html
<!-- 顶部工具栏 -->
<div class="toolbar">
    <label>主题：</label>
    <select id="theme-selector">
        <option value="default">Default（GitHub 风格）</option>
        <option value="modern">Modern（现代渐变）</option>
        <option value="minimal">Minimal（极简黑白）</option>
    </select>
</div>

<script>
// 切换主题
document.getElementById('theme-selector').addEventListener('change', function() {
    const theme = this.value;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
});

// 恢复用户偏好
const savedTheme = localStorage.getItem('theme') || 'default';
document.documentElement.setAttribute('data-theme', savedTheme);
document.getElementById('theme-selector').value = savedTheme;
</script>
```

---

## 生成时选择流程

```
开始生成 output.html
  ↓
【检测 1】用户是否显式指定模板？
  ├─ ✅ 是 → 使用指定模板
  └─ ❌ 否 → 继续检测
  ↓
【检测 2】是否明确产品类型？
  ├─ ✅ ToB → Default
  ├─ ✅ ToC → Modern
  ├─ ✅ 高端品牌 → Minimal
  └─ ❌ 不明确 → 继续检测
  ↓
【检测 3】是否有竞品 UI 分析？
  ├─ ✅ 有 → 提取主色调 → 匹配模板
  └─ ❌ 无 → 使用默认模板
  ↓
使用 Default（GitHub 风格）
```

---

## 硬约束

**每次生成 HTML 聚合页时，必须：**

1. ✅ 读取 `skills/pm-output-standards/templates/template-selection-rules.md`
2. ✅ 执行自动选择逻辑（优先级 1-4）
3. ✅ 读取对应模板文件：`skills/pm-output-standards/templates/output-template-{选择的模板}.html`
4. ✅ 生成 `output.html`（嵌入 Markdown 内容）
5. ✅ 在页面顶部添加主题选择器（支持用户实时切换）

**缺少模板选择步骤，产出物交付不完整！**
