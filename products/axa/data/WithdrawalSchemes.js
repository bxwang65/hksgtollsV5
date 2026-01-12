/**
 * AXA盛利II - 提取方案配置
 * 包含所有预设提取方案的参数
 */

export const WITHDRAWAL_SCHEMES = {
    // 无提取
    'none': {
        name: '无提取',
        description: '不进行任何提取',
        startYear: null,
        rate: 0,
        enable: false
    },

    // 预设方案
    '557': {
        name: '557方案',
        description: '第5年开始，每年提取总保费的7%',
        startYear: 5,
        rate: 0.07,
        enable: true
    },

    '566': {
        name: '566方案',
        description: '第6年开始，每年提取总保费的6%',
        startYear: 6,
        rate: 0.06,
        enable: true
    },

    '567': {
        name: '567方案',
        description: '第6年开始，每年提取总保费的7%',
        startYear: 6,
        rate: 0.07,
        enable: true
    },

    '5108': {
        name: '5108方案',
        description: '第10年开始，每年提取总保费的8%',
        startYear: 10,
        rate: 0.08,
        enable: true
    },

    '51512': {
        name: '51512方案',
        description: '第15年开始，每年提取总保费的12%',
        startYear: 15,
        rate: 0.12,
        enable: true
    },

    '52016': {
        name: '52016方案',
        description: '第20年开始，每年提取总保费的16%',
        startYear: 20,
        rate: 0.16,
        enable: true
    }
};

/**
 * 根据方案类型获取配置
 * @param {string} schemeType - 方案类型（如'557', '567'等）
 * @returns {object|null} 方案配置对象
 */
export function getSchemeConfig(schemeType) {
    return WITHDRAWAL_SCHEMES[schemeType] || null;
}

/**
 * 获取所有预设方案列表
 * @returns {array} 方案列表
 */
export function getAllSchemes() {
    return Object.entries(WITHDRAWAL_SCHEMES)
        .filter(([key]) => key !== 'none')
        .map(([key, scheme]) => ({
            key,
            ...scheme
        }));
}

/**
 * 计算提取金额
 * @param {number} totalPremium - 总保费
 * @param {number} rate - 提取比例（如0.07表示7%）
 * @returns {number} 提取金额
 */
export function calculateWithdrawalAmount(totalPremium, rate) {
    return Math.round(totalPremium * rate);
}

/**
 * 验证提取方案参数
 * @param {object} params - 提取参数
 * @returns {object} 验证结果和错误信息
 */
export function validateWithdrawalParams(params) {
    const errors = [];

    if (!params.enable) {
        return { valid: true, errors: [] };
    }

    // 验证开始年份
    if (params.startYear < 1 || params.startYear > 138) {
        errors.push('提取开始年份必须在1-138之间');
    }

    // 验证提取比例
    if (params.rate < 0 || params.rate > 1) {
        errors.push('提取比例必须在0-100%之间');
    }

    // 验证提取金额
    if (params.withdrawalAmount < 0) {
        errors.push('提取金额不能为负数');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

export default WITHDRAWAL_SCHEMES;
