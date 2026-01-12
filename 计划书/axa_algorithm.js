/**
 * 安盛「盛利II储蓄保险—至尊」算法实现
 *
 * 产品特点：
 * - 缴费期：5年
 * - 英式分红（复归红利）
 * - 保证现金价值：线性增长
 * - 复归红利：复利增长
 * - 所有数值与年缴保费成正比
 */

class AXASavingsPlan2 {
    constructor(options) {
        this.annualPremium = options.annualPremium;  // 年缴保费
        this.paymentYears = options.paymentYears || 5;  // 缴费年期
        this.basePremium = 20000;  // 基础保费（用于计算比例）
        this.premiumRatio = this.annualPremium / this.basePremium;  // 保费比例
        this.totalPremium = this.annualPremium * this.paymentYears;  // 总保费
    }

    /**
     * 计算保证现金价值 (Guaranteed Cash Value)
     *
     * 算法逻辑：
     * - 第1-4年：0
     * - 第5年：$20,470 × 保费比例
     * - 第6年起：每年增加 $1,030 × 保费比例
     *
     * @param {number} year - 保单年度
     * @returns {number} 保证现金价值
     */
    calculateGuaranteedCV(year) {
        if (year <= 4) return 0;

        // 基础值：第5年为$20,470，之后每年增加$1,030
        const baseGCV = 20470 + (year - 5) * 1030;

        // 按保费比例缩放
        return Math.round(baseGCV * this.premiumRatio);
    }

    /**
     * 计算复归红利面值 (Reversionary Bonus - Face Value)
     *
     * 算法逻辑：
     * 采用查表法，基础数据基于年缴保费$20,000
     * 其他保费按比例缩放
     *
     * @param {number} year - 保单年度
     * @returns {number} 复归红利面值
     */
    calculateReversionaryBonus(year) {
        if (year <= 4) return 0;

        // 基础红利表（年缴保费$20,000）
        const baseBonus = {
            5: 5765,
            6: 7211,
            7: 8791,
            8: 10511,
            9: 12379,
            10: 14404,
            11: 16595,
            12: 18960,
            13: 21509,
            14: 24251,
            15: 27198,
            16: 30361,
            17: 33751,
            18: 37382,
            19: 41266,
            20: 45419,
            21: 49855,
            22: 54589,
            23: 59641,
            24: 65030,
            25: 70775,
            26: 76897,
            27: 83416,
            28: 90356,
            29: 97741,
            30: 105600
        };

        const baseValue = baseBonus[year] || 0;

        // 按保费比例缩放
        return Math.round(baseValue * this.premiumRatio);
    }

    /**
     * 计算复归红利现金价值 (Reversionary Bonus - Cash Value)
     *
     * 算法逻辑：
     * 折现系数稳定在 62.2%
     *
     * @param {number} year - 保单年度
     * @returns {number} 复归红利现金价值
     */
    calculateReversionaryBonusCV(year) {
        const faceValue = this.calculateReversionaryBonus(year);

        // 折现系数：62.2%
        const discountRate = 0.622;

        return Math.round(faceValue * discountRate);
    }

    /**
     * 计算总现金价值 (Total Cash Value)
     *
     * 公式：Total_CV = GCV + RB_CV
     *
     * @param {number} year - 保单年度
     * @returns {number} 总现金价值
     */
    calculateTotalCV(year) {
        const gcv = this.calculateGuaranteedCV(year);
        const rbCV = this.calculateReversionaryBonusCV(year);

        return gcv + rbCV;
    }

    /**
     * 计算已缴保费总额
     *
     * @param {number} year - 保单年度
     * @returns {number} 已缴保费总额
     */
    calculatePaidPremium(year) {
        if (year >= this.paymentYears) {
            return this.totalPremium;
        }
        return this.annualPremium * year;
    }

    /**
     * 生成完整的现金价值表
     *
     * @param {number} maxYear - 最大保单年度（默认30年）
     * @returns {Array} 现金价值表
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
     * 格式化输出计划书
     */
    generateProposal(maxYear = 30) {
        const table = this.generateCashValueTable(maxYear);

        console.log('\n' + '='.repeat(100));
        console.log(`安盛「盛利II储蓄保险—至尊」- 现金价值表`);
        console.log('='.repeat(100));
        console.log(`缴费年期: ${this.paymentYears}年`);
        console.log(`年缴保费: $${this.annualPremium.toLocaleString()}`);
        console.log(`总保费: $${this.totalPremium.toLocaleString()}`);
        console.log('='.repeat(100));

        console.log('\n' + [
            '年度'.padEnd(6),
            '已缴保费'.padStart(12),
            '保证现价'.padStart(12),
            '复归红利(面值)'.padStart(16),
            '复归红利(现价)'.padStart(16),
            '总现价'.padStart(14),
            '占保费%'.padStart(10)
        ].join(''));

        console.log('-'.repeat(100));

        table.forEach(row => {
            if (row.year <= 10 || row.year % 5 === 0) {
                console.log([
                    row.year.toString().padEnd(6),
                    `$${row.paid.toLocaleString()}`.padStart(12),
                    `$${row.gcv.toLocaleString()}`.padStart(12),
                    `$${row.rbFace.toLocaleString()}`.padStart(16),
                    `$${row.rbCV.toLocaleString()}`.padStart(16),
                    `$${row.totalCV.toLocaleString()}`.padStart(14),
                    `${row.totalPercent.toFixed(1)}%`.padStart(10)
                ].join(''));
            }
        });

        console.log('\n' + '='.repeat(100));
    }

    /**
     * 生成简易计划书数据（用于前端渲染）
     *
     * @param {number} maxYear - 最大年度
     * @returns {Object} 简易计划书数据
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

module.exports = AXASavingsPlan2;

// ========== 测试代码 ==========
if (require.main === module) {
    // 测试1：年缴$20,000
    console.log('\n\n【测试1：年缴保费 $20,000】');
    const plan1 = new AXASavingsPlan2({
        annualPremium: 20000,
        paymentYears: 5
    });
    plan1.generateProposal(30);

    // 验证准确性
    const { cashValueTable } = require('./axa_data_extraction.js');
    console.log('\n【算法验证】');
    console.log('-'.repeat(80));

    const testYears = [5, 10, 15, 20, 25, 30];
    testYears.forEach(year => {
        const calculated = plan1.calculateTotalCV(year);
        const original = cashValueTable[year - 1].totalCV;
        const diff = calculated - original;
        const errorRate = (Math.abs(diff) / original * 100).toFixed(2);

        console.log(`第${year}年: 原版 $${original.toLocaleString()}, 计算 $${calculated.toLocaleString()}, 差异 $${diff} (${errorRate}%)`);
    });

    // 测试2：年缴$10,000
    console.log('\n\n【测试2：年缴保费 $10,000】');
    const plan2 = new AXASavingsPlan2({
        annualPremium: 10000,
        paymentYears: 5
    });
    plan2.generateProposal(30);

    // 测试3：年缴$50,000
    console.log('\n\n【测试3：年缴保费 $50,000】');
    const plan3 = new AXASavingsPlan2({
        annualPremium: 50000,
        paymentYears: 5
    });
    plan3.generateProposal(30);

    // 生成JSON数据（用于前端）
    console.log('\n\n【简易计划书JSON数据（年缴$10,000）】');
    const jsonData = plan2.generateSimpleProposalData(30);
    console.log(JSON.stringify(jsonData, null, 2));
}
