/**
 * 测试修正后的算法
 * 验证前10年的数据
 */

// 模拟浏览器环境
class AXASavingsPlan138 {
    constructor(options) {
        this.annualPremium = options.annualPremium || 100000;
        this.paymentYears = options.paymentYears || 5;
        this.totalPremium = this.annualPremium * this.paymentYears;
        this.insuredAge = options.insuredAge || 0;
        this.maxPolicyYear = 138 - this.insuredAge;
        this.baseAnnualPremium = 100000;
        this.baseTotalPremium = 500000;
        this.premiumRatio = this.totalPremium / this.baseTotalPremium;
        this.baseYear10CV = 660340;
    }

    calculateCashValue(year) {
        // 前10年实际数据（基于年缴100,000）
        const actualData = {
            1: 100000 * 0.8,    // 约数
            2: 200000 * 0.7,    // 约数
            3: 30820,
            4: 57428,
            5: 366420,
            6: 439092,
            7: 508100,
            8: 569188,
            9: 609860,
            10: 660340
        };

        // 前10年使用实际数据（按保费比例调整）
        if (year <= 10 && actualData[year]) {
            return Math.round(actualData[year] * this.premiumRatio);
        }

        // 计算第10年的基准值（根据保费比例调整）
        const year10CV = this.baseYear10CV * this.premiumRatio;

        let cv;

        if (year <= 30) {
            // 10-30年: 快速增长期 (7.7%)
            cv = year10CV * Math.pow(1.077, year - 10);
        } else {
            // 30年后: 稳定增长期 (6.5%)
            const year30CV = year10CV * Math.pow(1.077, 20);
            cv = year30CV * Math.pow(1.065, year - 30);
        }

        return Math.round(cv);
    }

    calculatePaidPremium(year) {
        if (year >= this.paymentYears) {
            return this.totalPremium;
        }
        return this.annualPremium * year;
    }

    calculateIRR(year) {
        const cv = this.calculateCashValue(year);

        // 前6年不显示IRR（缴费期+未回本）
        if (year < 7) {
            return null;
        }

        const premium = this.annualPremium;
        const cashFlows = new Array(year + 1).fill(0);

        for (let t = 0; t < Math.min(year, this.paymentYears); t++) {
            cashFlows[t] = -premium;
        }
        cashFlows[year] = cv;

        let rate = 0.035;
        for (let iter = 0; iter < 1000; iter++) {
            let npv = 0, dnpv = 0;
            for (let t = 0; t <= year; t++) {
                if (cashFlows[t] !== 0) {
                    npv += cashFlows[t] / Math.pow(1 + rate, t);
                    dnpv -= t * cashFlows[t] / Math.pow(1 + rate, t + 1);
                }
            }
            if (Math.abs(npv) < 0.000001) return rate * 100;
            if (Math.abs(dnpv) < 1e-10) break;
            const newRate = rate - npv / dnpv;
            if (Math.abs(newRate - rate) < 0.000001) return newRate * 100;
            rate = Math.max(-0.99, newRate);
        }
        return rate * 100;
    }

    calculateSimpleRate(year) {
        const cv = this.calculateCashValue(year);

        // 前6年不显示单利（缴费期+未回本）
        if (year < 7) {
            return null;
        }

        let totalWeightedTime = 0;
        for (let y = 0; y < Math.min(year, this.paymentYears); y++) {
            const yearsHeld = year - y;
            totalWeightedTime += this.annualPremium * yearsHeld;
        }

        const avgDuration = totalWeightedTime / this.totalPremium;
        const simpleRate = ((cv / this.totalPremium - 1) / avgDuration) * 100;

        return simpleRate;
    }
}

// 测试
console.log('='.repeat(90));
console.log('测试修正后的算法 - 前10年数据');
console.log('='.repeat(90));

const plan = new AXASavingsPlan138({
    insuredAge: 0,
    annualPremium: 100000,
    paymentYears: 5
});

console.log('\n【前10年数据表】');
console.log('年份 | 退保价值    | 回本倍数 | IRR    | 单利   | 说明');
console.log('-'.repeat(90));

for (let year = 1; year <= 10; year++) {
    const cv = plan.calculateCashValue(year);
    const multiple = cv / plan.totalPremium;
    const irr = plan.calculateIRR(year);
    const simple = plan.calculateSimpleRate(year);

    const irrText = irr !== null ? irr.toFixed(2) + '%' : '-';
    const simpleText = simple !== null ? simple.toFixed(2) + '%' : '-';

    let status;
    if (year < 7) {
        status = '缴费期/未回本';
    } else if (year >= 7) {
        status = '正常';
    }

    console.log(`第${year}年 | ${cv.toLocaleString().padStart(8)} | ${multiple.toFixed(2).padStart(5)}x | ${irrText.padStart(6)} | ${simpleText.padStart(6)} | ${status}`);
}

// 验证关键数据
console.log('\n' + '='.repeat(90));
console.log('关键数据验证');
console.log('='.repeat(90));

const year10CV = plan.calculateCashValue(10);
const year10IRR = plan.calculateIRR(10);
const year10Simple = plan.calculateSimpleRate(10);

console.log('\n第10年数据：');
console.log(`  退保价值: $${year10CV.toLocaleString()}`);
console.log(`  目标值:   $660,340`);
console.log(`  误差:     ${((year10CV - 660340) / 660340 * 100).toFixed(2)}%`);

console.log(`\n  IRR:      ${year10IRR.toFixed(2)}%`);
console.log(`  目标值:   3.52%`);
console.log(`  误差:     ${(year10IRR - 3.52).toFixed(2)}%`);

console.log(`\n  单利:     ${year10Simple.toFixed(2)}%`);
console.log(`  目标值:   4.01%`);
console.log(`  误差:     ${(year10Simple - 4.01).toFixed(2)}%`);

if (Math.abs(year10CV - 660340) < 100 && Math.abs(year10IRR - 3.52) < 0.01 && Math.abs(year10Simple - 4.01) < 0.01) {
    console.log('\n✅ 所有验证通过！');
} else {
    console.log('\n❌ 存在误差');
}

// 测试不同保费
console.log('\n' + '='.repeat(90));
console.log('测试不同保费金额');
console.log('='.repeat(90));

[10000, 50000, 200000].forEach(premium => {
    const testPlan = new AXASavingsPlan138({
        insuredAge: 0,
        annualPremium: premium,
        paymentYears: 5
    });

    const cv10 = testPlan.calculateCashValue(10);
    const irr10 = testPlan.calculateIRR(10);

    console.log(`\n年缴 $${premium.toLocaleString()}：`);
    console.log(`  第10年退保价值: $${cv10.toLocaleString()}`);
    console.log(`  第10年IRR: ${irr10.toFixed(2)}%`);

    // 验证IRR是否与保费无关（应该都是3.52%）
    if (Math.abs(irr10 - 3.52) < 0.01) {
        console.log(`  ✓ IRR正确`);
    } else {
        console.log(`  ❌ IRR有误差`);
    }
});

console.log('\n' + '='.repeat(90));

module.exports = { AXASavingsPlan138 };
