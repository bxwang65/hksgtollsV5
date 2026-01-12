/**
 * 产品名称映射配置 - 合规脱敏版本
 *
 * 用途：将产品全称替换为脱敏名称
 * 适用：网页显示、PDF导出、图片导出
 *
 * 创建日期：2026-01-12
 * 版本：1.0
 */

// 产品名称映射表
const PRODUCT_NAME_MAPPING = {
    // 保险公司名称映射
    'AXA': '安S',
    'AIA': '友A',
    'Chow Tai Fook': '周D福',
    'Manulife': '宏L',
    'FWD': '富F',
    'Prudential': '保C',
    'CPIC': '太P洋',
    'China Life': '中G人寿',

    // 中文全称映射
    '安盛': '安S',
    '友邦': '友A',
    '周大福': '周D福',
    '宏利': '宏L',
    '富卫': '富F',
    '保诚': '保C',
    '太平洋': '太P洋',
    '中国人寿': '中G人寿',
    '中国寿': '中G人寿',

    // 完整产品名称映射
    '安盛盛利': '安S盛利',
    '安盛AXA': '安S',
    '友邦AIA': '友A',
    '友邦寰宇盈活': '友A寰宇盈活',
    '周大福CTF': '周D福',
    '周大福Chow Tai Fook': '周D福',
    '宏利Manulife': '宏L',
    '宏挚家传承': '宏L宏挚家传承',
    '富卫FWD': '富F',
    '智选储蓄保': '富F智选储蓄保',
    '保诚Prudential': '保C',
    '保诚缤纷': '保C缤纷',
    '保诚Genesis': '保CGenesis',
    '太平洋CPIC': '太P洋',
    '太平洋保险': '太P洋保险',
    '世代悦享': '太P洋世代悦享',
    '中国人寿China Life': '中G人寿',
    '智裕世代': '中G智裕世代'
};

/**
 * 替换文本中的产品名称为脱敏名称
 * @param {string} text - 原始文本
 * @returns {string} 脱敏后的文本
 */
function maskProductName(text) {
    if (!text || typeof text !== 'string') {
        return text;
    }

    let maskedText = text;

    // 按照映射表替换（优先匹配长的名称）
    const sortedKeys = Object.keys(PRODUCT_NAME_MAPPING).sort((a, b) => b.length - a.length);

    for (const key of sortedKeys) {
        const regex = new RegExp(key, 'g');
        maskedText = maskedText.replace(regex, PRODUCT_NAME_MAPPING[key]);
    }

    return maskedText;
}

/**
 * 获取脱敏后的产品名称
 * @param {string} productName - 原始产品名称
 * @returns {string} 脱敏后的产品名称
 */
function getMaskedProductName(productName) {
    return PRODUCT_NAME_MAPPING[productName] || productName;
}

/**
 * 检查是否启用脱敏模式
 * @returns {boolean}
 */
function isMaskingEnabled() {
    // 从 localStorage 读取配置，默认启用
    const enabled = localStorage.getItem('productNameMasking');
    return enabled === null ? true : enabled === 'true';
}

/**
 * 切换脱敏模式
 */
function toggleMaskingMode() {
    const current = isMaskingEnabled();
    localStorage.setItem('productNameMasking', !current);
    location.reload(); // 刷新页面应用更改
}

// 导出供其他文件使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PRODUCT_NAME_MAPPING,
        maskProductName,
        getMaskedProductName,
        isMaskingEnabled,
        toggleMaskingMode
    };
}
