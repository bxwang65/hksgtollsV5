/**
 * AXA盛利II产品配置
 */

export const AXA_CONFIG = {
    // 产品基本信息
    product: {
        company: 'AXA',
        name: '「盛利II储蓄保险—至尊」',
        code: 'AXA_BONUS_II_SUPREME',
        currency: 'USD',
        maxAge: 138  // 最高保单年度到138岁
    },

    // 保费配置
    premium: {
        baseAnnualPremium: 100000,  // 基准年缴保费
        baseTotalPremium: 500000,   // 基准总保费（5年）
        minAnnualPremium: 10000,    // 最低年缴保费
        maxAnnualPremium: 1000000,  // 最高年缴保费
        paymentYears: [3, 5, 10]    // 可选缴费年期
    },

    // 基准数据（用于比例计算）
    baseData: {
        year10CV: 660340  // 第10年基准现金价值（100K年缴）
    },

    // 预设提取方案
    withdrawalSchemes: {
        '557': {
            name: '557方案',
            description: '第5年提取7%',
            startYear: 5,
            rate: 0.07
        },
        '566': {
            name: '566方案',
            description: '第6年提取6%',
            startYear: 6,
            rate: 0.06
        },
        '567': {
            name: '567方案',
            description: '第6年提取7%',
            startYear: 6,
            rate: 0.07
        },
        '5108': {
            name: '5108方案',
            description: '第10年提取8%',
            startYear: 10,
            rate: 0.08
        },
        '51512': {
            name: '51512方案',
            description: '第15年提取12%',
            startYear: 15,
            rate: 0.12
        },
        '52016': {
            name: '52016方案',
            description: '第20年提取16%',
            startYear: 20,
            rate: 0.16
        }
    },

    // 优惠类型
    promotionTypes: {
        NONE: 'none',
        DISCOUNT: '折扣',
        REBATE: '回赠',
        PREPAY: '预缴'
    },

    // 显示间隔选项
    displayIntervals: [
        { value: 1, label: '每年' },
        { value: 5, label: '每5年' },
        { value: 10, label: '每10年' }
    ],

    // IRR计算配置
    irrConfig: {
        maxIterations: 1000,
        tolerance: 0.0001,
        minRate: -0.5,
        maxRate: 0.5
    }
};

export default AXA_CONFIG;
