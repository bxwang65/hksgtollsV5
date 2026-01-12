/**
 * 重新理解安盛盛利2计划书
 * 正确信息：被保险人0岁，年缴$100,000，5年交
 */

console.log('='.repeat(90));
console.log('重新提取安盛盛利2计划书数据');
console.log('='.repeat(90));
console.log('\n正确信息：');
console.log('  被保险人年龄：0岁');
console.log('  年缴保费：$100,000');
console.log('  缴费年期：5年');
console.log('  总保费：$500,000');
console.log('  第10年退保价值：$660,340');
console.log('  第10年IRR：3.52%');
console.log('  第10年单利：4.01%');
console.log('='.repeat(90));

// 验证IRR（保费年初支付）
const annualPremium = 100000;
const paymentYears = 5;
const targetYear = 10;
const targetCV = 660340;

console.log('\n【验证IRR和单利计算】');

// 现金流：保费在年初支付
const cashFlows = new Array(targetYear + 1).fill(0);
for (let t = 0; t < paymentYears; t++) {
    cashFlows[t] = -annualPremium;
}
cashFlows[targetYear] = targetCV;

console.log('现金流：');
for (let t = 0; t <= targetYear; t++) {
    if (cashFlows[t] !== 0) {
        console.log(`  t=${t}: $${cashFlows[t].toLocaleString()}`);
    }
}

// 计算IRR
function calculateIRR(cashFlows, guess = 0.03) {
    let rate = guess;
    for (let iter = 0; iter < 1000; iter++) {
        let npv = 0, dnpv = 0;
        for (let t = 1; t < cashFlows.length; t++) {
            if (cashFlows[t] !== 0) {
                npv += cashFlows[t] / Math.pow(1 + rate, t);
                dnpv -= t * cashFlows[t] / Math.pow(1 + rate, t + 1);
            }
        }
        if (Math.abs(npv) < 0.000001) return rate;
        if (Math.abs(dnpv) < 1e-10) break;
        const newRate = rate - npv / dnpv;
        if (Math.abs(newRate - rate) < 0.000001) return newRate;
        rate = Math.max(-0.99, newRate);
    }
    return rate;
}

const irr = calculateIRR(cashFlows);
console.log(`\n✅ IRR = ${(irr * 100).toFixed(2)}%`);
console.log(`📊 目标IRR = 3.52%`);

// 计算单利
let totalWeightedTime = 0;
let totalPremium = annualPremium * paymentYears;

for (let year = 0; year < paymentYears; year++) {
    const yearsHeld = targetYear - year;
    totalWeightedTime += annualPremium * yearsHeld;
}

const avgDuration = totalWeightedTime / totalPremium;
const simpleRate = ((targetCV / totalPremium - 1) / avgDuration) * 100;

console.log(`\n✅ 单利 = ${simpleRate.toFixed(2)}%`);
console.log(`📊 目标单利 = 4.01%`);
console.log(`平均占用时长 = ${avgDuration.toFixed(2)}年`);

console.log('\n' + '='.repeat(90));
console.log('接下来，我需要从PDF中提取0岁被保人、年缴$100,000的完整数据表');
console.log('='.repeat(90));

module.exports = {
    policyInfo: {
        age: 0,
        annualPremium: 100000,
        paymentYears: 5,
        totalPremium: 500000
    },
    targetYear: 10,
    targetCV: 660340
};
