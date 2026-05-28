/**
 * alex-timeout - 倒计时自动化实现
 * 
 * 用途：封装倒计时的 3 个核心步骤
 * 1. 创建 cron 任务
 * 2. 调用 sessions_yield 挂起会话
 * 3. 生成倒计时话术
 */

/**
 * 创建倒计时任务
 * 
 * @param {Object} params - 参数对象
 * @param {string} params.stageName - 阶段名称（如 "方案选择"）
 * @param {number} params.timeoutMinutes - 倒计时时长（分钟）
 * @param {string} params.defaultAction - 超时后的默认动作
 * @param {string} params.nextStage - 下一阶段名称
 * @param {string} [params.customMessage] - 自定义话术（可选）
 */
async function createTimeout({
    stageName,
    timeoutMinutes,
    defaultAction,
    nextStage,
    customMessage = null
}) {
    // === Step 1: 计算超时时间 ===
    const now = new Date();
    const timeoutTime = new Date(now.getTime() + timeoutMinutes * 60 * 1000);
    const timeoutTimeString = timeoutTime.toISOString();
    
    // 格式化显示时间（北京时间）
    const displayTime = timeoutTime.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Shanghai'
    });

    console.log(`[alex-timeout] 创建倒计时: ${stageName} (${timeoutMinutes}分钟)`);
    console.log(`[alex-timeout] 超时时间: ${displayTime}`);

    // === Step 2: 创建 cron 任务 ===
    try {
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
        console.log(`[alex-timeout] ✅ cron 任务已创建`);
    } catch (error) {
        console.error(`[alex-timeout] ❌ cron 任务创建失败:`, error);
        // 即使 cron 失败，仍然继续 yield，等待用户手动回复
    }

    // === Step 3: 生成话术 ===
    const defaultMessage = `⏱️ 倒计时已启动（${timeoutMinutes}分钟）

如果你在 **${displayTime}** 之前回复，我会立即按你的指令继续。
如果超时，我将${defaultAction}。

随时回复可以调整方向。`;

    const message = customMessage || defaultMessage;

    // === Step 4: 挂起会话 ===
    try {
        await sessions_yield({ message });
        console.log(`[alex-timeout] ✅ 会话已挂起`);
    } catch (error) {
        console.error(`[alex-timeout] ❌ sessions_yield 失败:`, error);
    }
}

/**
 * 快捷方法：方案选择倒计时
 */
async function createSolutionTimeout() {
    await createTimeout({
        stageName: "方案选择",
        timeoutMinutes: 10,
        defaultAction: "选择方案 B（平衡方案）",
        nextStage: "阶段 3：PRD 输出"
    });
}

/**
 * 快捷方法：PRD 确认倒计时
 */
async function createPRDTimeout() {
    await createTimeout({
        stageName: "PRD 确认",
        timeoutMinutes: 3,
        defaultAction: "生成产品原型",
        nextStage: "阶段 4：产品原型输出"
    });
}

/**
 * 快捷方法：原型确认倒计时
 */
async function createPrototypeTimeout() {
    await createTimeout({
        stageName: "原型确认",
        timeoutMinutes: 3,
        defaultAction: "准备交接材料",
        nextStage: "阶段 5：交接"
    });
}

// 导出
module.exports = {
    createTimeout,
    createSolutionTimeout,
    createPRDTimeout,
    createPrototypeTimeout
};

/**
 * 使用示例
 * 
 * // 基础用法
 * await createTimeout({
 *     stageName: "方案选择",
 *     timeoutMinutes: 10,
 *     defaultAction: "选择方案 B",
 *     nextStage: "PRD 输出"
 * });
 * 
 * // 快捷方法
 * await createSolutionTimeout();  // 方案选择（10分钟）
 * await createPRDTimeout();       // PRD 确认（3分钟）
 * await createPrototypeTimeout(); // 原型确认（3分钟）
 * 
 * // 自定义话术
 * await createTimeout({
 *     stageName: "深度调研",
 *     timeoutMinutes: 5,
 *     defaultAction: "结束调研",
 *     nextStage: "方案设计",
 *     customMessage: "我会在 5 分钟后结束调研，你可以随时回复继续。"
 * });
 */
