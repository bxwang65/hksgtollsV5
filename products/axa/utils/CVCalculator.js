/**
 * 现金价值（Cash Value）计算工具类
 */

export class CVCalculator {
    constructor(baseData) {
        this.baseAnnualPremium = baseData.baseAnnualPremium || 100000;
        this.baseTotalPremium = baseData.baseTotalPremium || 500000;
        this.baseYear10CV = baseData.year10CV || 660340;
    }

    /**
     * 计算保费比例
     * @param {number} annualPremium - 年缴保费
     * @param {number} paymentYears - 缴费年期
     * @returns {number} 保费比例
     */
    calculatePremiumRatio(annualPremium, paymentYears) {
        const totalPremium = annualPremium * paymentYears;
        return totalPremium / this.baseTotalPremium;
    }

    /**
     * 根据基准现金价值计算实际现金价值
     * @param {number} baseCV - 基准现金价值
     * @param {number} premiumRatio - 保费比例
     * @returns {number} 实际现金价值
     */
    calculateActualCV(baseCV, premiumRatio) {
        return Math.round(baseCV * premiumRatio);
    }

    /**
     * 计算回本倍数
     * @param {number} cashValue - 现金价值
     * @param {number} totalPremium - 总保费
     * @returns {number} 回本倍数
     */
    calculateMultiple(cashValue, totalPremium) {
        if (totalPremium === 0) return 0;
        return cashValue / totalPremium;
    }

    /**
     * 计算单利（Simple Interest）
     * @param {number} cashValue - 现金价值
     * @param {number} totalPremium - 总保费
     * @param {number} year - 年份
     * @returns {number} 单利率
     */
    calculateSimpleRate(cashValue, totalPremium, year) {
        if (year === 0 || totalPremium === 0) return 0;
        const profit = cashValue - totalPremium;
        const annualProfit = profit / year;
        return (annualProfit / totalPremium) * 100;
    }

    /**
     * 判断是否回本
     * @param {number} cashValue - 现金价值
     * @param {number} totalPremium - 总保费
     * @returns {boolean} 是否回本
     */
    isBreakEven(cashValue, totalPremium) {
        return cashValue >= totalPremium;
    }

    /**
     * 查找回本年份
     * @param {array} cashValues - 每年现金价值数组
     * @param {number} totalPremium - 总保费
     * @returns {number|null} 回本年份（未回本返回null）
     */
    findBreakEvenYear(cashValues, totalPremium) {
        for (let year = 1; year <= cashValues.length; year++) {
            if (cashValues[year - 1] >= totalPremium) {
                return year;
            }
        }
        return null;
    }

    /**
     * 应用优惠调整
     * @param {number} baseCV - 基准现金价值
     * @param {object} promotion - 优惠对象
     * @returns {number} 调整后的现金价值
     */
    applyPromotion(baseCV, promotion) {
        if (!promotion) return baseCV;

        let adjustedCV = baseCV;

        // 预缴利息
        if (promotion.hasPrepay && promotion.prepayInterest) {
            adjustedCV += promotion.prepayInterest;
        }

        // 保费折扣（已减少保费，这里不需要调整CV）

        // 保费回赠
        if (promotion.hasRebate && promotion.rebateAmount) {
            if (promotion.rebateMethod === '返还账户') {
                adjustedCV += promotion.rebateAmount;
            }
        }

        return adjustedCV;
    }

    /**
     * 应用提取调整
     * @param {number} baseCV - 基准现金价值
     * @param {number} withdrawal - 提取金额
     * @param {number} accumulatedWithdrawal - 累计提取
     * @returns {number} 提取后的现金价值
     */
    applyWithdrawal(baseCV, withdrawal, accumulatedWithdrawal = 0) {
        let adjustedCV = baseCV;

        if (withdrawal > 0) {
            adjustedCV -= withdrawal;
        }

        if (accumulatedWithdrawal > 0) {
            adjustedCV -= accumulatedWithdrawal;
        }

        return Math.max(0, adjustedCV); // 不允许负值
    }

    /**
     * 插值计算（在两个已知值之间）
     * @param {number} x1 - 第一个点x值
     * @param {number} y1 - 第一个点y值
     * @param {number} x2 - 第二个点x值
     * @param {number} y2 - 第二个点y值
     * @param {number} x - 目标点x值
     * @returns {number} 插值结果
     */
    interpolate(x1, y1, x2, y2, x) {
        if (x1 === x2) return y1;
        return y1 + (y2 - y1) * (x - x1) / (x2 - x1);
    }
}

export default CVCalculator;
