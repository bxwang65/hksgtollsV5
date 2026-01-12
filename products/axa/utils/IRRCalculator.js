/**
 * IRR（内部收益率）计算工具类
 * 使用二分法求解IRR
 */

export class IRRCalculator {
    constructor(options = {}) {
        this.maxIterations = options.maxIterations || 1000;
        this.tolerance = options.tolerance || 0.0001;
        this.minRate = options.minRate || -0.5;
        this.maxRate = options.maxRate || 0.5;
    }

    /**
     * 计算净现值（NPV）
     * @param {number} rate - 折现率
     * @param {array} cashFlows - 现金流数组
     * @returns {number} 净现值
     */
    calculateNPV(rate, cashFlows) {
        let npv = 0;
        for (let i = 0; i < cashFlows.length; i++) {
            npv += cashFlows[i] / Math.pow(1 + rate, i);
        }
        return npv;
    }

    /**
     * 使用二分法求解IRR
     * @param {array} cashFlows - 现金流数组
     * @returns {number|null} IRR值（如果无法求解则返回null）
     */
    solve(cashFlows) {
        if (!cashFlows || cashFlows.length === 0) {
            return null;
        }

        // 检查现金流是否全部非负或全部非正
        const hasPositive = cashFlows.some(cf => cf > 0);
        const hasNegative = cashFlows.some(cf => cf < 0);

        if (!hasPositive || !hasNegative) {
            return null; // IRR不存在
        }

        let lowRate = this.minRate;
        let highRate = this.maxRate;
        let irr = 0;

        for (let i = 0; i < this.maxIterations; i++) {
            irr = (lowRate + highRate) / 2;
            const npv = this.calculateNPV(irr, cashFlows);

            if (Math.abs(npv) < this.tolerance) {
                return irr; // 找到解
            }

            const npvLow = this.calculateNPV(lowRate, cashFlows);

            if (npv * npvLow > 0) {
                lowRate = irr;
            } else {
                highRate = irr;
            }

            // 如果范围太小，退出循环
            if (Math.abs(highRate - lowRate) < this.tolerance) {
                break;
            }
        }

        // 验证结果
        const finalNPV = this.calculateNPV(irr, cashFlows);
        if (Math.abs(finalNPV) > 0.01) {
            return null; // 解不准确
        }

        return irr;
    }

    /**
     * 格式化IRR为百分比
     * @param {number} irr - IRR值（小数形式）
     * @param {number} decimals - 小数位数
     * @returns {string} 格式化后的字符串
     */
    formatIRR(irr, decimals = 2) {
        if (irr === null || irr === undefined || isNaN(irr)) {
            return 'N/A';
        }
        return (irr * 100).toFixed(decimals) + '%';
    }

    /**
     * 计算年化IRR（从期间IRR转换）
     * @param {number} periodIRR - 期间IRR
     * @param {number} periodsPerYear - 每年期间数
     * @returns {number} 年化IRR
     */
    annualizeIRR(periodIRR, periodsPerYear = 1) {
        return Math.pow(1 + periodIRR, periodsPerYear) - 1;
    }
}

/**
 * 创建IRR计算器实例（使用默认配置）
 */
export function createIRRCalculator() {
    return new IRRCalculator();
}

export default IRRCalculator;
