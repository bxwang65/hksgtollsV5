/**
 * 周大福匠心传承2尊尚版 - 核心算法类
 *
 * 产品特性：
 * - 现金价值 = GCV + 复归红利面值 + 终期分红面值（3部分）
 * - 到128岁（vs AXA到138岁）
 * - 终期分红后期爆发性增长
 *
 * IRR计算说明：
 * - 提取IRR：不考虑每年提取现金流，直接用提取后剩余计算
 * - 与不提取IRR计算方法相同，只是最后用"提取后剩余"而非"退保现金价值"
 */

import { IRRCalculator } from '../../utils/IRRCalculator.js';
import { CVCalculator } from '../../utils/CVCalculator.js';
import { PromotionCalculator } from '../../utils/PromotionCalculator.js';

export class CT2BasePlan {
    constructor(options = {}) {
        // 产品基本信息
        this.company = '周大福';
        this.productName = '匠心传承2尊尚版';
        this.age = options.age || 0; // 投保年龄
        this.annualPremium = options.annualPremium || 100000; // 年缴保费（默认10万）
        this.paymentYears = options.paymentYears || 5; // 缴费年期
        this.totalPremium = this.annualPremium * this.paymentYears;

        // 最大年龄（到128岁）
        this.maxAge = 128;
        this.maxYears = this.maxAge - this.age;

        // 初始化工具类
        this.irrCalculator = new IRRCalculator();
        this.cvCalculator = new CVCalculator();
        this.promotionCalculator = new PromotionCalculator({
            annualPremium: this.annualPremium,
            paymentYears: this.paymentYears
        });

        // 优惠参数（默认无优惠）
        this.promotionParams = options.promotionParams || {
            discountType: '无',
            enablePrepay: false,
            firstYearDiscount: 0,
            secondYearDiscount: 0,
            rebateRate: 0
        };

        // 官方数据（从不提取的CSV加载）
        this.officialData = options.officialData || null;

        // 提取方案配置
        this.withdrawalSchemes = options.withdrawalSchemes || {};
        this.currentScheme = options.currentScheme || null;
    }

    /**
     * 计算指定年份的现金价值（不提取）
     * @param {number} year - 年份
     * @returns {number} 现金价值
     */
    calculateCashValue(year) {
        if (!this.officialData) {
            console.warn('缺少官方数据');
            return 0;
        }

        // 从官方数据中查找对应年份
        const data = this.officialData.find(d => d.year === year);
        if (!data) {
            return 0;
        }

        // 现金价值 = GCV + 复归红利面值 + 终期分红面值
        // 注意：复归红利和终期分红是面值，不是现金价值
        return data.guaranteed_cv + data.reversionary_bonus + data.terminal_bonus;
    }

    /**
     * 计算提取后的现金价值
     * @param {number} year - 年份
     * @returns {number} 退保现金价值（列8：总额(B)+(C)+(D)=(E)）
     *
     * 重要：使用列8"退保现金价值"（与不提取方案使用相同的列）
     * 对于提取方案，这个列已经考虑了提取的影响
     * IRR计算方法与不提取完全相同，只是用提取方案的退保现金价值
     */
    calculateWithdrawalRemaining(year) {
        if (!this.currentScheme) {
            return this.calculateCashValue(year);
        }

        const scheme = this.withdrawalSchemes[this.currentScheme];
        if (!scheme || !scheme.data) {
            return this.calculateCashValue(year);
        }

        const data = scheme.data.find(d => d.year === year);
        // 返回"退保现金价值"（total_cv - 列8）
        // 这是正确的列，与不提取方案使用相同的列名
        return data ? (data.total_cv || 0) : this.calculateCashValue(year);
    }

    /**
     * 计算不提取IRR
     * 现金流索引对应年份：从第0年开始
     * @param {number} year - 年份
     * @returns {number} IRR百分比
     */
    calculateIRR(year) {
        const cashFlows = [];

        // 第0年到year-1年
        for (let y = 0; y < year; y++) {
            if (y < this.paymentYears) {
                cashFlows.push(-this.annualPremium);  // 前5年保费
            } else {
                cashFlows.push(0);  // 第6年到year-1年无现金流
            }
        }

        // 第year年末：退保现金价值
        const cashValue = this.calculateCashValue(year);
        cashFlows.push(cashValue);

        // 使用IRR计算器
        const irr = this.irrCalculator.solve(cashFlows);
        return irr !== null ? irr * 100 : null;
    }

    /**
     * 计算提取IRR（考虑提取现金流）
     * 现金流 = [-保费]×5 + [提取金额]×(year-5) + [退保现金价值]
     * 现金流索引对应年份：从第0年开始
     * @param {number} year - 年份
     * @returns {number} IRR百分比
     */
    calculateWithdrawalIRR(year) {
        const cashFlows = [];
        const scheme = this.withdrawalSchemes[this.currentScheme];

        // 第0年到year-1年
        for (let y = 0; y < year; y++) {
            if (y < this.paymentYears) {
                // 前5年：负保费
                cashFlows.push(-this.annualPremium);
            } else {
                // 第6年开始：提取金额（考虑提取现金流）
                const withdrawalYear = y + 1;  // y从0开始，所以年份要+1
                const withdrawalData = scheme.data.find(d => d.year === withdrawalYear);
                const withdrawal = withdrawalData ? (withdrawalData.withdrawal || 0) : 0;
                cashFlows.push(withdrawal);
            }
        }

        // 第year年末：退保现金价值（提取后）
        const remaining = this.calculateWithdrawalRemaining(year);
        cashFlows.push(remaining);

        // 使用IRR计算器
        const irr = this.irrCalculator.solve(cashFlows);
        return irr !== null ? irr * 100 : null;
    }

    /**
     * 计算优惠后的IRR（不提取）
     * @param {number} year - 年份
     * @returns {number} IRR百分比
     */
    calculateIRRWithPromotion(year) {
        return this.promotionCalculator.calculateIRRWithPromotion(
            year,
            this.calculateCashValue(year),
            this.promotionParams,
            this.irrCalculator
        );
    }

    /**
     * 计算优惠后的IRR（提取）
     * @param {number} year - 年份
     * @returns {number} IRR百分比
     */
    calculateWithdrawalIRRWithPromotion(year) {
        return this.promotionCalculator.calculateIRRWithPromotion(
            year,
            this.calculateWithdrawalRemaining(year),
            this.promotionParams,
            this.irrCalculator
        );
    }

    /**
     * 计算回本倍数
     * @param {number} year - 年份
     * @param {boolean} isWithdrawal - 是否提取方案
     * @returns {number} 回本倍数
     */
    calculateMultiple(year, isWithdrawal = false) {
        const value = isWithdrawal
            ? this.calculateWithdrawalRemaining(year)
            : this.calculateCashValue(year);
        return this.cvCalculator.calculateMultiple(value, this.totalPremium);
    }

    /**
     * 计算单利
     * @param {number} year - 年份
     * @param {boolean} isWithdrawal - 是否提取方案
     * @returns {number} 单利百分比
     */
    calculateSimpleRate(year, isWithdrawal = false) {
        const value = isWithdrawal
            ? this.calculateWithdrawalRemaining(year)
            : this.calculateCashValue(year);
        return this.cvCalculator.calculateSimpleRate(value, this.totalPremium, year);
    }

    /**
     * 加载官方数据（不提取方案的CSV）
     * @param {Array} data - 官方数据数组
     */
    loadOfficialData(data) {
        this.officialData = data;
    }

    /**
     * 加载提取方案数据
     * @param {string} schemeName - 方案名称（如"567"）
     * @param {Array} data - 提取方案数据
     */
    loadWithdrawalScheme(schemeName, data) {
        this.withdrawalSchemes[schemeName] = {
            name: schemeName,
            data: data,
            startYear: this.extractStartYear(schemeName),
            rate: this.extractRate(schemeName)
        };
    }

    /**
     * 设置当前提取方案
     * @param {string} schemeName - 方案名称
     */
    setCurrentScheme(schemeName) {
        if (this.withdrawalSchemes[schemeName]) {
            this.currentScheme = schemeName;
        }
    }

    /**
     * 从方案名称提取开始年份
     * 例如：567 -> 6, 5108 -> 10
     */
    extractStartYear(schemeName) {
        const match = schemeName.match(/^\d+/);
        if (match) {
            const digits = match[0];
            return parseInt(digits[1]); // 第二位是开始年份
        }
        return 0;
    }

    /**
     * 从方案名称提取提取比例
     * 例如：567 -> 7%, 51815 -> 15%
     */
    extractRate(schemeName) {
        const match = schemeName.match(/\d+$/);
        if (match) {
            return parseInt(match[0]) / 100;
        }
        return 0;
    }

    /**
     * 获取方案摘要
     * @param {string} schemeName - 方案名称
     * @returns {object} 方案摘要
     */
    getSchemeSummary(schemeName) {
        const scheme = this.withdrawalSchemes[schemeName];
        if (!scheme || !scheme.data) {
            return null;
        }

        // 计算关键指标
        const years = scheme.data.map(d => d.year);
        const maxYear = Math.max(...years);

        return {
            name: schemeName,
            startYear: scheme.startYear,
            rate: scheme.rate,
            annualWithdrawal: this.totalPremium * scheme.rate,
            irr20: this.calculateWithdrawalIRR(20),
            irr30: this.calculateWithdrawalIRR(30),
            irr50: this.calculateWithdrawalIRR(50),
            maxYear: maxYear,
            dataCount: scheme.data.length
        };
    }
}

export default CT2BasePlan;
