# alex-timeout - 倒计时自动化 Skill

> **用途**: 自动创建倒计时任务，确保强流水线编排正常工作  
> **版本**: 1.0  
> **必需工具**: cron, sessions_yield  

---

## 功能说明

封装倒计时的 3 个核心步骤：
1. ✅ 创建 cron 定时任务
2. ✅ 调用 sessions_yield 挂起会话
3. ✅ 输出倒计时话术

**保证**: 只要调用一次，3 个步骤自动完成，不会遗漏。

---

## 使用方法

### 基础用法

```javascript
// 在方案输出后
await createTimeout({
    stageName: "方案选择",
    timeoutMinutes: 10,
    defaultAction: "选择方案 B（平衡方案）",
    nextStage: "阶段 3：PRD 输出"
});
```

---

### 完整参数

```javascript
await createTimeout({
    stageName: "阶段名称",           // 必需
    timeoutMinutes: 10,              // 必需（分钟）
    defaultAction: "默认执行的动作",  // 必需
    nextStage: "下一阶段名称",        // 必需
    customMessage: "自定义提示信息"   // 可选
});
```

---

## 调用示例

### 示例 1：阶段 2（方案选择）

```javascript
// 输出 3 个方案后
await createTimeout({
    stageName: "方案选择",
    timeoutMinutes: 10,
    defaultAction: "选择方案 B（平衡方案）",
    nextStage: "阶段 3：PRD 输出"
});

// 自动创建的话术：
// ⏱️ 倒计时已启动（10 分钟）
//
// 如果你在 **21:17** 之前回复，我会立即按你的选择继续。
// 如果超时，我将选择方案 B（平衡方案）。
//
// 随时回复可以调整方向。
```

---

### 示例 2：阶段 3（PRD 确认）

```javascript
// 输出 PRD 后
await createTimeout({
    stageName: "PRD 确认",
    timeoutMinutes: 3,
    defaultAction: "生成产品原型",
    nextStage: "阶段 4：产品原型输出"
});

// 自动创建的话术：
// ⏱️ PRD 确认倒计时已启动（3 分钟）
//
// 如果你在 **21:10** 之前回复，我会立即按你的指令调整。
// 如果超时，我将生成产品原型。
//
// 随时回复可以调整 PRD。
```

---

### 示例 3：阶段 4（原型确认）

```javascript
// 输出原型后
await createTimeout({
    stageName: "原型确认",
    timeoutMinutes: 3,
    defaultAction: "准备交接材料",
    nextStage: "阶段 5：交接"
});
```

---

### 示例 4：自定义提示信息

```javascript
await createTimeout({
    stageName: "深度调研",
    timeoutMinutes: 5,
    defaultAction: "结束调研，进入方案设计",
    nextStage: "阶段 2：方案设计",
    customMessage: "如果你想继续调研，随时回复。如果不回复，我会在 5 分钟后结束调研并给你方案。"
});
```

---

## 实现逻辑

### Step 1: 计算超时时间

```javascript
const now = new Date();
const timeoutTime = new Date(now.getTime() + timeoutMinutes * 60 * 1000);
const timeoutTimeString = timeoutTime.toISOString();
const displayTime = timeoutTime.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Shanghai'
});
```

---

### Step 2: 创建 cron 任务

```javascript
await cron({
    action: "add",
    job: {
        name: `${stageName}超时 - ${defaultAction}`,
        schedule: {
            kind: "at",
            at: timeoutTimeString
        },
        payload: {
            kind: "agentTurn",
            message: `⏰ ${stageName}超时（${timeoutMinutes}分钟）\n\n用户未回复，我按默认策略继续：**${defaultAction}**\n\n现在进入${nextStage}`
        },
        sessionTarget: "current",
        wakeMode: "now",
        deleteAfterRun: true
    }
});
```

---

### Step 3: 生成话术

```javascript
const defaultMessage = `⏱️ 倒计时已启动（${timeoutMinutes}分钟）

如果你在 **${displayTime}** 之前回复，我会立即按你的指令继续。
如果超时，我将${defaultAction}。

随时回复可以调整方向。`;

const message = customMessage || defaultMessage;
```

---

### Step 4: 挂起会话

```javascript
await sessions_yield({ message });
```

---

## 错误处理

### 场景 1：时间计算错误

**问题**: 超时时间已经过去  
**处理**: 自动使用最小倒计时（1 分钟）

```javascript
if (timeoutMinutes < 1) {
    console.warn("倒计时时间过短，自动调整为 1 分钟");
    timeoutMinutes = 1;
}
```

---

### 场景 2：cron 创建失败

**问题**: cron 工具不可用  
**处理**: 输出警告，但仍然 yield

```javascript
try {
    await cron({ action: "add", job: {...} });
} catch (error) {
    console.error("倒计时创建失败，但会话已挂起", error);
    // 仍然执行 yield，等待用户手动回复
}
```

---

### 场景 3：用户提前回复

**问题**: cron 任务已创建，但用户在超时前回复  
**处理**: cron 任务设置了 `deleteAfterRun: true`，会自动清理

**注意**: 用户回复后，cron 任务不会触发（因为会话已被唤醒）

---

## 配置说明

### 默认倒计时时间

| 阶段 | 默认时间 | 说明 |
|------|---------|------|
| 阶段 2（方案选择） | 10 分钟 | 给用户足够时间思考 |
| 阶段 3（PRD 确认） | 3 分钟 | PRD 已输出，快速确认 |
| 阶段 4（原型确认） | 3 分钟 | 原型已生成，快速确认 |
| 深度调研（可选） | 5 分钟 | 调研阶段用户确认 |

---

### 时区设置

**默认时区**: `Asia/Shanghai` (GMT+8)

**修改方法**: 在话术中使用 `toLocaleTimeString` 自动适配

---

## 调用位置

### 在 AGENTS.md 中的调用点

**阶段 2（方案设计后）**:
```
输出 3 个方案
  ↓
调用 createTimeout({
    stageName: "方案选择",
    timeoutMinutes: 10,
    defaultAction: "选择方案 B",
    nextStage: "阶段 3：PRD 输出"
})
```

**阶段 3（PRD 输出后）**:
```
输出 PRD
  ↓
询问用户是否生成原型
  ↓
调用 createTimeout({
    stageName: "PRD 确认",
    timeoutMinutes: 3,
    defaultAction: "生成产品原型",
    nextStage: "阶段 4：产品原型输出"
})
```

**阶段 4（原型输出后）**:
```
输出原型
  ↓
调用 createTimeout({
    stageName: "原型确认",
    timeoutMinutes: 3,
    defaultAction: "准备交接材料",
    nextStage: "阶段 5：交接"
})
```

---

## 测试验证

### 测试 1：正常超时

```
1. 调用 createTimeout({ timeoutMinutes: 1, ... })
2. 等待 1 分钟
3. 验证：cron 任务触发，会话被唤醒，执行默认动作
```

---

### 测试 2：用户提前回复

```
1. 调用 createTimeout({ timeoutMinutes: 10, ... })
2. 1 分钟后用户回复
3. 验证：会话立即唤醒，cron 任务被取消
```

---

### 测试 3：倒计时话术

```
1. 调用 createTimeout({ timeoutMinutes: 5, ... })
2. 验证：输出中包含倒计时时间（如 "21:12"）
3. 验证：输出中包含默认动作说明
```

---

## 常见问题

### Q1: 如何取消倒计时？

**A**: 用户回复后，会话自动唤醒，cron 任务自动失效（因为 `deleteAfterRun: true`）

---

### Q2: 倒计时可以调整吗？

**A**: 可以。在调用 `createTimeout` 时修改 `timeoutMinutes` 参数

---

### Q3: 如何自定义话术？

**A**: 使用 `customMessage` 参数

```javascript
await createTimeout({
    stageName: "方案选择",
    timeoutMinutes: 10,
    defaultAction: "选择方案 B",
    nextStage: "PRD 输出",
    customMessage: "我会在 10 分钟后按方案 B 继续，你可以随时调整。"
});
```

---

### Q4: 如何禁用倒计时？

**A**: 不调用 `createTimeout`。但强流水线编排要求每个阶段都有倒计时，不推荐禁用。

---

## 集成说明

### 在 TOOLS.md 中添加

```markdown
### alex-timeout

**用途**: 自动创建倒计时任务

**调用时机**: 每个需要用户确认的阶段输出后

**示例**:
```javascript
await createTimeout({
    stageName: "方案选择",
    timeoutMinutes: 10,
    defaultAction: "选择方案 B",
    nextStage: "PRD 输出"
});
```
```

---

### 在 AGENTS.md 中引用

```markdown
**⚠️ 自动执行机制（强制）**：
调用 alex-timeout Skill：

```javascript
await createTimeout({
    stageName: "方案选择",
    timeoutMinutes: 10,
    defaultAction: "选择方案 B（平衡方案）",
    nextStage: "阶段 3：PRD 输出"
});
```

**保证**: 3 个步骤（cron + yield + 话术）自动完成。
```

---

## 版本历史

| 版本 | 日期 | 修改内容 |
|------|------|---------|
| 1.0 | 2026-04-23 | 初版发布，封装倒计时核心逻辑 |

---

**alex-timeout - 让倒计时自动化，永不遗漏！** ⏰✨
