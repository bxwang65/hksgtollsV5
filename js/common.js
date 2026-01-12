/**
 * GLL Tools - 通用JavaScript库
 * 提供公共功能和工具函数
 */

// ===== 全局配置 =====
const CONFIG = {
    MAX_FREE_TRIES: 50,
    BASE_SECRET: 1986,
    MULTIPLIER: 65,
    STORAGE_KEYS: {
        DEVICE_ID: 'gll_device_id_v6',
        USAGE: 'gll_usage_v6',
        PRO: 'gll_pro_v6'
    }
};

// ===== 微信检测 =====
/**
 * 检测是否在微信浏览器中打开
 * @returns {boolean}
 */
function isWeChat() {
    const ua = navigator.userAgent.toLowerCase();
    return ua.indexOf('micromessenger') !== -1;
}

/**
 * 显示微信提示遮罩层
 */
function showWeChatMask() {
    const mask = document.getElementById('wx-mask');
    if (mask) {
        mask.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// ===== 设备ID管理 =====
/**
 * 获取或生成设备ID
 * @returns {string} 设备ID
 */
function getDeviceId() {
    let deviceId = localStorage.getItem(CONFIG.STORAGE_KEYS.DEVICE_ID);
    if (!deviceId) {
        deviceId = Math.floor(Math.random() * 90000) + 10000;
        localStorage.setItem(CONFIG.STORAGE_KEYS.DEVICE_ID, deviceId);
    }
    return deviceId;
}

// ===== 授权管理 =====
/**
 * 验证激活码是否有效
 * @param {string} inputCode - 用户输入的激活码
 * @param {string} deviceId - 设备ID
 * @returns {boolean}
 */
function isValidCode(inputCode, deviceId) {
    const code = parseInt(inputCode);
    const id = parseInt(deviceId);
    if (isNaN(code)) return false;
    const diff = code - id - CONFIG.BASE_SECRET;
    return diff >= 0 && diff % CONFIG.MULTIPLIER === 0;
}

/**
 * 检查是否为专业版用户
 * @returns {boolean}
 */
function isProUser() {
    return localStorage.getItem(CONFIG.STORAGE_KEYS.PRO) === 'true';
}

/**
 * 激活专业版
 */
function activatePro() {
    localStorage.setItem(CONFIG.STORAGE_KEYS.PRO, 'true');
}

/**
 * 获取使用次数
 * @returns {number}
 */
function getUsageCount() {
    return parseInt(localStorage.getItem(CONFIG.STORAGE_KEYS.USAGE) || '0');
}

/**
 * 增加使用次数
 */
function incrementUsage() {
    const count = getUsageCount();
    localStorage.setItem(CONFIG.STORAGE_KEYS.USAGE, count + 1);
}

/**
 * 获取剩余试用次数
 * @returns {number}
 */
function getRemainingTries() {
    const count = getUsageCount();
    const remaining = CONFIG.MAX_FREE_TRIES - count;
    return remaining > 0 ? remaining : 0;
}

// ===== 显示状态更新 =====
/**
 * 更新使用状态显示
 * @param {string} elementId - 显示元素的ID
 */
function updateUsageDisplay(elementId = 'usageDisplay') {
    const display = document.getElementById(elementId);
    if (!display) return;

    if (isProUser()) {
        display.textContent = '👑 专业版用户';
        display.style.background = 'linear-gradient(45deg, #1a1a1a, #333)';
        display.style.color = '#ffd700';
        display.style.border = 'none';
        display.style.display = 'block';
    } else {
        const remaining = getRemainingTries();
        if (remaining <= 10) {
            display.textContent = `试用剩余: ${remaining} 次`;
            display.classList.add('warning');
            display.style.display = 'block';
        } else {
            display.style.display = 'none';
        }
    }
}

// ===== 页面访问控制 =====
/**
 * 检查并处理页面访问权限
 * @param {string} url - 目标URL
 * @param {Function} onShowPayment - 显示支付弹窗的回调函数
 */
function checkPageAccess(url, onShowPayment) {
    // 微信浏览器直接返回
    if (isWeChat()) return;

    // 专业版用户直接访问
    if (isProUser()) {
        window.location.href = url;
        return;
    }

    // 试用次数未用完
    if (getUsageCount() < CONFIG.MAX_FREE_TRIES) {
        incrementUsage();
        window.location.href = url;
    } else {
        // 显示支付弹窗
        if (onShowPayment) {
            onShowPayment();
        }
    }
}

// ===== 模态框控制 =====
/**
 * 显示模态框
 * @param {string} modalId - 模态框ID
 */
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
    }
}

/**
 * 隐藏模态框
 * @param {string} modalId - 模态框ID
 */
function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// ===== 激活码验证 =====
/**
 * 验证激活码并处理结果
 * @param {string} inputCode - 用户输入的激活码
 * @param {string} deviceId - 设备ID
 * @param {Function} onSuccess - 验证成功回调
 * @param {Function} onError - 验证失败回调
 */
function verifyActivationCode(inputCode, deviceId, onSuccess, onError) {
    if (isValidCode(inputCode, deviceId)) {
        activatePro();
        if (onSuccess) onSuccess();
    } else {
        if (onError) onError();
    }
}

// ===== 搜索功能 =====
/**
 * 为搜索框添加过滤功能
 * @param {string} searchInputId - 搜索输入框ID
 * @param {string} listId - 列表容器ID
 * @param {string} cardClass - 卡片类名
 * @param {Array<string>} targetClasses - 目标元素的类名数组
 */
function initSearchFilter(searchInputId, listId, cardClass, targetClasses) {
    const searchInput = document.getElementById(searchInputId);
    const list = document.getElementById(listId);
    if (!searchInput || !list) return;

    const cards = list.getElementsByClassName(cardClass);

    searchInput.addEventListener('keyup', function() {
        const filter = searchInput.value.toLowerCase();

        Array.from(cards).forEach(card => {
            let match = false;

            // 检查所有目标元素
            targetClasses.forEach(className => {
                const elements = card.getElementsByClassName(className);
                if (elements.length > 0) {
                    const text = elements[0].innerText.toLowerCase();
                    if (text.indexOf(filter) > -1) {
                        match = true;
                    }
                }
            });

            card.style.display = match ? 'flex' : 'none';
        });
    });
}

// ===== 初始化页面 =====
/**
 * 页面初始化 - 处理微信检测和使用状态显示
 */
function initPage() {
    // 微信检测
    if (isWeChat()) {
        showWeChatMask();
    }

    // 更新使用状态显示
    updateUsageDisplay();
}

// ===== DOM加载完成后执行 =====
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPage);
} else {
    initPage();
}

// ===== 导出到全局作用域 =====
// 这些函数需要在HTML中直接调用
window.isWeChat = isWeChat;
window.showWeChatMask = showWeChatMask;
window.getDeviceId = getDeviceId;
window.isValidCode = isValidCode;
window.isProUser = isProUser;
window.activatePro = activatePro;
window.getUsageCount = getUsageCount;
window.incrementUsage = incrementUsage;
window.getRemainingTries = getRemainingTries;
window.updateUsageDisplay = updateUsageDisplay;
window.checkPageAccess = checkPageAccess;
window.showModal = showModal;
window.hideModal = hideModal;
window.verifyActivationCode = verifyActivationCode;
window.initSearchFilter = initSearchFilter;
