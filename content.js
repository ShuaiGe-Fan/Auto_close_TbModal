// content.js

// ==========================================
// 1. 配置：弹窗主体选择器 (CSS class 属性包含的片段)
// ==========================================
const POPUP_SELECTORS_FRAGMENTS = [
    "modalMask", // 匹配 [class*="modalMask"]
    "modal",     // 匹配 [class*="modal"]
    "dialog",    // 潜在的通用弹窗关键词
];

// 自动将片段转换为完整的 [class*="..."] CSS 选择器数组
const POPUP_SELECTORS = POPUP_SELECTORS_FRAGMENTS
    .map(fragment => `[class*="${fragment}"]`);


// ==========================================
// 2. 配置：弹窗内部关闭按钮的选择器
// ==========================================
const CLOSE_BUTTON_SELECTORS = [
    ".dt-live-modal-close",     // 明确的类名
    '[class*="modal-close"]',   // 包含 "modal-close" 子串的类名
    ".close-btn",               // 常见的关闭按钮类名
    '[class*="icon-close"]'     // 包含 "icon-close" 子串的图标按钮
];

// ==========================================
// 3. 配置：时间设置
// ==========================================
const CLOSE_DELAY_MS = 3000;  // 3秒后关闭弹窗
const CHECK_INTERVAL_MS = 3000; // 每 10 秒检查一次

/**
 * 尝试关闭找到的弹窗元素
 * @param {HTMLElement} popupElement 弹窗元素本身
 * @param {string} selector 匹配到该弹窗的选择器 (用于日志记录)
 */
function attemptToClose(popupElement, selector) {
    // 检查元素是否依然存在于页面上
    if (!popupElement || !document.body.contains(popupElement)) {
        return; 
    }

    console.log(`Live Stream Popup Closer: 检测到弹窗（匹配选择器: ${selector}）。${CLOSE_DELAY_MS / 1000}秒后尝试关闭...`);
    
    // 使用 setTimeout 实现延迟关闭
    setTimeout(() => {
        // 延迟后再次检查元素是否存在
        if (document.body.contains(popupElement)) {
            let closeActionTaken = false;

            // 1. 遍历所有预定义的关闭按钮选择器，尝试点击
            for (const btnSelector of CLOSE_BUTTON_SELECTORS) {
                // 在弹窗内部查找关闭按钮
                const closeButton = popupElement.querySelector(btnSelector);
                
                if (closeButton) {
                    closeButton.click();
                    console.log(`Live Stream Popup Closer: 成功点击关闭按钮（选择器: ${btnSelector}）。`);
                    closeActionTaken = true;
                    // 点击成功，退出循环
                    break; 
                }
            }

            // 2. 如果找不到关闭按钮，则隐藏弹窗
            if (!closeActionTaken) {
                // 隐藏弹窗，使其不可见，但不破坏 DOM 结构
                popupElement.style.display = 'none';
                console.warn("Live Stream Popup Closer: 未找到关闭按钮，已将弹窗隐藏。");
            }
        }
    }, CLOSE_DELAY_MS);
}

/**
 * 主要的循环检测逻辑：遍历所有弹窗选择器进行检查
 */
function checkForPopups() {
    let popupFound = false;

    // 遍历我们定义的所有弹窗选择器
    for (const selector of POPUP_SELECTORS) {
        // 使用 document.querySelector 查找页面上是否存在目标弹窗
        // 注意：querySelector 只返回找到的第一个元素
        const popup = document.querySelector(selector);
        
        if (popup) {
            // 找到弹窗就尝试关闭它
            attemptToClose(popup, selector);
            popupFound = true;
            // 不使用 break，允许脚本尝试关闭所有符合规则的弹窗
        }
    }

    if (!popupFound) {
        // 打印一个轻量的日志，确认脚本仍在运行，但没有找到弹窗
        console.log("Live Stream Popup Closer: 未检测到弹窗。");
    }
}

// ===========================================
// 启动：使用 setInterval 启动定时检测
// ===========================================
setInterval(checkForPopups, CHECK_INTERVAL_MS); 

console.log(`Live Stream Popup Closer 脚本已启动，每 ${CHECK_INTERVAL_MS / 1000} 秒检查一次。`);
console.log("使用的弹窗匹配模式:", POPUP_SELECTORS);