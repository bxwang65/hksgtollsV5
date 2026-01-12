/**
 * 安盛「盛利II储蓄保险—至尊」算法实现
 * 浏览器版本
 */

class AXASavingsPlan2 {
    constructor(options) {
        this.annualPremium = options.annualPremium;
        this.paymentYears = options.paymentYears || 5;
        this.basePremium = 20000;
        this.premiumRatio = this.annualPremium / this.basePremium;
        this.totalPremium = this.annualPremium * this.paymentYears;
    }

    /**
     * 计算保证现金价值
     */
    calculateGuaranteedCV(year) {
        if (year <= 4) return 0;
        const baseGCV = 20470 + (year - 5) * 1030;
        return Math.round(baseGCV * this.premiumRatio);
    }

    /**
     * 计算复归红利面值
     */
    calculateReversionaryBonus(year) {
        if (year <= 4) return 0;

        const baseBonus = {
            5: 5765, 6: 7211, 7: 8791, 8: 10511, 9: 12379,
            10: 14404, 11: 16595, 12: 18960, 13: 21509, 14: 24251,
            15: 27198, 16: 30361, 17: 33751, 18: 37382, 19: 41266,
            20: 45419, 21: 49855, 22: 54589, 23: 59641, 24: 65030,
            25: 70775, 26: 76897, 27: 83416, 28: 90356, 29: 97741,
            30: 105600
        };

        const baseValue = baseBonus[year] || 0;
        return Math.round(baseValue * this.premiumRatio);
    }

    /**
     * 计算复归红利现金价值
     */
    calculateReversionaryBonusCV(year) {
        const faceValue = this.calculateReversionaryBonus(year);
        const discountRate = 0.622;
        return Math.round(faceValue * discountRate);
    }

    /**
     * 计算总现金价值
     */
    calculateTotalCV(year) {
        const gcv = this.calculateGuaranteedCV(year);
        const rbCV = this.calculateReversionaryBonusCV(year);
        return gcv + rbCV;
    }

    /**
     * 计算已缴保费总额
     */
    calculatePaidPremium(year) {
        if (year >= this.paymentYears) {
            return this.totalPremium;
        }
        return this.annualPremium * year;
    }

    /**
     * 生成完整的现金价值表
     */
    generateCashValueTable(maxYear = 30) {
        const table = [];

        for (let year = 1; year <= maxYear; year++) {
            const paid = this.calculatePaidPremium(year);
            const gcv = this.calculateGuaranteedCV(year);
            const rbFace = this.calculateReversionaryBonus(year);
            const rbCV = this.calculateReversionaryBonusCV(year);
            const totalCV = this.calculateTotalCV(year);
            const totalPercent = paid > 0 ? (totalCV / paid * 100) : 0;

            table.push({
                year,
                paid,
                gcv,
                rbFace,
                rbCV,
                totalCV,
                totalPercent: Number(totalPercent.toFixed(2))
            });
        }

        return table;
    }

    /**
     * 生成简易计划书数据（用于前端渲染）
     */
    generateSimpleProposalData(maxYear = 30) {
        const table = this.generateCashValueTable(maxYear);

        // 提取关键年度数据
        const keyYears = [5, 10, 15, 20, 25, 30];
        const keyData = keyYears.map(year => {
            const row = table[year - 1];
            return {
                year,
                paid: row.paid,
                gcv: row.gcv,
                rbCV: row.rbCV,
                totalCV: row.totalCV,
                totalPercent: row.totalPercent
            };
        });

        return {
            product: {
                company: 'AXA',
                name: '「盛利II储蓄保险—至尊」',
                paymentYears: this.paymentYears,
                annualPremium: this.annualPremium,
                totalPremium: this.totalPremium
            },
            keyYears: keyData,
            fullTable: table
        };
    }
}

// 导出到全局作用域
window.AXASavingsPlan2 = AXASavingsPlan2;
