/**
 * 保险产品通用优惠计算器
 * 适用于所有保险公司的预缴、折扣、回赠计算
 */

export class PromotionCalculator {
    constructor(options = {}) {
        this.annualPremium = options.annualPremium || 0;
        this.paymentYears = options.paymentYears || 5;
        this.totalPremium = this.annualPremium * this.paymentYears;
    }

    /**
     * 计算预缴利息
     * 适用场景：一次性预交所有保费，保险公司给予利息奖励
     *
     * 算法（通用）：
     * 1. 第1年缴纳全部保费
     * 2. 第2-5年保费存放在保险公司账户，产生利息
     * 3. 利息可以每年返还或第5年一次性返还
     *
     * @param {number} prepayInterestRate - 预缴年利率（如4.5表示4.5%）
     * @param {string} timing - 利息给付时机
     *        '预缴时直接抵扣' | '第5年提取'
     * @returns {object} { totalInterest: 总利息, cashFlow: 现金流 }
     */
    calculatePrepayInterest(prepayInterestRate, timing = '第5年提取') {
        const rate = prepayInterestRate / 100;
        let balance = this.totalPremium - this.annualPremium;
        let totalInterest = 0;
        const cashFlow = [];

        for (let year = 1; year <= 4; year++) {
            const yearInterest = balance * rate;
            totalInterest += yearInterest;
            balance = balance - this.annualPremium + yearInterest;

            cashFlow.push({
                year,
                interest: Math.round(yearInterest),
                balance: Math.round(balance)
            });
        }

        return {
            totalInterest: Math.round(totalInterest),
            cashFlow,
            timing
        };
    }

    /**
     * 计算保费折扣
     * 适用场景：保险公司促销，给予保费折扣
     *
     * 算法（通用）：
     * - 首年折扣：第1年保费 × 折扣比例
     * - 次年折扣：第2年保费 × 折扣比例
     *
     * @param {number} firstYearDiscount - 首年折扣比例（如8表示8%）
     * @param {number} secondYearDiscount - 次年折扣比例
     * @param {string} timing - 折扣抵扣时机
     *        '预缴时直接抵扣' | '次年抵扣保费'
     * @returns {object} { firstYearDiscount, secondYearDiscount, total }
     */
    calculateDiscount(firstYearDiscount, secondYearDiscount, timing = '次年抵扣保费') {
        const firstYear = Math.round(this.annualPremium * (firstYearDiscount / 100));
        const secondYear = Math.round(this.annualPremium * (secondYearDiscount / 100));
        const total = firstYear + secondYear;

        return {
            firstYearDiscount: firstYear,
            secondYearDiscount: secondYear,
            total,
            timing
        };
    }

    /**
     * 计算保费回赠
     * 适用场景：保险公司促销，回赠部分保费
     *
     * 算法（通用）：
     * - 回赠金额 = 年缴保费 × 回赠比例
     * - 回赠方式：抵扣保费 或 返还到账户
     *
     * @param {number} rebateRate - 回赠比例（如8表示8%）
     * @param {string} timing - 回赠时机
     *        '次年回赠（抵扣保费）' | '第5年回赠（返还账户）'
     * @param {string} method - 回赠方式
     *        '抵扣保费' | '返还账户'
     * @returns {object} { rebateAmount, timing, method }
     */
    calculateRebate(rebateRate, timing = '次年回赠（抵扣保费）', method = '抵扣保费') {
        const rebateAmount = Math.round(this.annualPremium * (rebateRate / 100));

        return {
            rebateAmount,
            timing,
            method
        };
    }

    /**
     * 计算实际支出保费
     * 综合考虑所有优惠后的实际支付金额
     *
     * @param {object} promotionParams - 优惠参数
     * @returns {object} { actualPayment, cashFlow, breakdown }
     */
    calculateActualPayment(promotionParams) {
        const summary = {
            hasPrepay: promotionParams.enablePrepay || false,
            prepayInterest: 0,
            hasDiscount: promotionParams.discountType === '折扣',
            firstYearDiscount: 0,
            secondYearDiscount: 0,
            hasRebate: promotionParams.discountType === '回赠',
            rebateAmount: 0,
            totalBenefit: 0,
            actualPayment: this.totalPremium,
            cashFlow: []
        };

        // 1. 计算预缴利息
        if (summary.hasPrepay) {
            const prepayResult = this.calculatePrepayInterest(
                promotionParams.prepayInterestRate,
                promotionParams.prepayInterestTiming
            );
            summary.prepayInterest = prepayResult.totalInterest;
        }

        // 2. 计算折扣
        if (summary.hasDiscount) {
            const discountResult = this.calculateDiscount(
                promotionParams.firstYearDiscount,
                promotionParams.secondYearDiscount,
                promotionParams.discountTiming
            );
            summary.firstYearDiscount = discountResult.firstYearDiscount;
            summary.secondYearDiscount = discountResult.secondYearDiscount;
        }

        // 3. 计算回赠
        if (summary.hasRebate) {
            const rebateResult = this.calculateRebate(
                promotionParams.rebateRate,
                promotionParams.rebateTiming,
                promotionParams.rebateMethod
            );
            summary.rebateAmount = rebateResult.rebateAmount;
        }

        // 4. 计算总优惠
        let totalBenefit = 0;
        if (summary.hasPrepay) {
            totalBenefit += summary.prepayInterest;
        }
        if (summary.hasDiscount) {
            totalBenefit += summary.firstYearDiscount + summary.secondYearDiscount;
        }
        if (summary.hasRebate) {
            totalBenefit += summary.rebateAmount;
        }

        summary.totalBenefit = totalBenefit;

        // 5. 生成现金流
        summary.cashFlow = this.generateCashFlow(summary);

        // 6. 计算实际支出
        let actualPayment = this.totalPremium - totalBenefit;

        // 如果预缴利息在第5年提取，需要加回
        if (summary.hasPrepay &&
            promotionParams.prepayInterestTiming === '第5年提取') {
            actualPayment += summary.prepayInterest;
        }

        summary.actualPayment = Math.round(actualPayment);

        return summary;
    }

    /**
     * 生成现金流（用于IRR计算）
     */
    generateCashFlow(summary) {
        const cashFlow = [];

        for (let year = 1; year <= this.paymentYears; year++) {
            let payment = this.annualPremium;

            // 应用折扣
            if (summary.hasDiscount) {
                if (year === 1) {
                    payment -= summary.firstYearDiscount;
                } else if (year === 2) {
                    payment -= summary.secondYearDiscount;
                }
            }

            // 预缴：首年支付所有保费
            if (summary.hasPrepay && year === 1) {
                payment = this.totalPremium - summary.totalBenefit;
            }

            // 回赠（次年抵扣保费）
            if (summary.hasRebate && year === 2) {
                if (summary.method === '抵扣保费') {
                    payment -= summary.rebateAmount;
                }
            }

            cashFlow.push({
                year,
                payment: Math.round(payment)
            });
        }

        return cashFlow;
    }

    /**
     * 计算优惠后的IRR
     * 结合现金价值和优惠后的现金流
     *
     * @param {number} year - 退保年份
     * @param {number} cashValue - 退保现金价值
     * @param {object} promotionParams - 优惠参数
     * @param {Function} irrCalculator - IRR计算器
     * @returns {number} IRR值
     */
    calculateIRRWithPromotion(year, cashValue, promotionParams, irrCalculator) {
        const cashFlows = [];
        const summary = this.calculateActualPayment(promotionParams);

        // 保费支出（根据现金流）
        for (let y = 0; y < year; y++) {
            if (y < this.paymentYears) {
                const payment = summary.cashFlow[y]?.payment || this.annualPremium;
                cashFlows.push(-payment);
            } else {
                cashFlows.push(0);
            }
        }

        // 退保现金价值
        cashFlows.push(cashValue);

        // 如果预缴利息在第5年提取，需要加入
        if (promotionParams.enablePrepay &&
            promotionParams.prepayInterestTiming === '第5年提取' &&
            year >= 5) {
            cashFlows[cashFlows.length - 1] += summary.prepayInterest;
        }

        // 使用IRR计算器
        const irr = irrCalculator.solve(cashFlows);
        return irr !== null ? irr * 100 : null;
    }
}

/**
 * 创建优惠计算器实例
 */
export function createPromotionCalculator(options) {
    return new PromotionCalculator(options);
}

export default PromotionCalculator;
