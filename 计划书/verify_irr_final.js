/**
 * 用正确的数据验证IRR和单利
 * 年缴$100,000 × 5年 = 总保费$500,000
 * 第10年退保价值$660,340
 */

const annualPremium = 100000;  // 年缴10万！
const paymentYears = 5;
const targetYear = 10;
const targetCV = 660340;  // 第10年退保价值

console.log('='.repeat(90));
console.log('安盛盛利2 - IRR和单利计算（最终验证）');
console.log('='.repeat(90));
console.log(`年缴保费: $${annualPremium.toLocaleString()}`);
console.log(`缴费年期: ${paymentYears}年`);
console.log(`总保费: $${(annualPremium * paymentYears).toLocaleString()}`);
console.log(`第${targetYear}年退保价值: $${targetCV.toLocaleString()}`);
console.log(`目标IRR: 3.52%`);
console.log(`目标单利: 4.01%`);
console.log('='.repeat(90));

// 构建现金流
const cashFlows = new Array(targetYear + 1).fill(0);
for (let t = 1; t <= paymentYears; t++) {
    cashFlows[t] = -annualPremium;
}
cashFlows[targetYear] = targetCV;

console.log('\n【现金流】');
for (let t = 0; t <= targetYear; t++) {
    if (cashFlows[t] !== 0) {
        console.log(`  t=${t}: $${cashFlows[t].toLocaleString()}`);
    }
}

// 计算IRR（牛顿迭代法）
function calculateIRR(cashFlows, guess = 0.03) {
    const maxIterations = 1000;
    const tolerance = 0.000001;
    let rate = guess;

    for (let iter = 0; iter < maxIterations; iter++) {
        let npv = 0;
        let dnpv = 0;

        for (let t = 0; t < cashFlows.length; t++) {
            if (cashFlows[t] !== 0 && t > 0) {
                npv += cashFlows[t] / Math.pow(1 + rate, t);
                dnpv -= t * cashFlows[t] / Math.pow(1 + rate, t + 1);
            }
        }

        if (Math.abs(npv) < tolerance) {
            return rate;
        }

        if (Math.abs(dnpv) < 1e-10) {
            break;
        }

        const newRate = rate - npv / dnpv;

        if (Math.abs(newRate - rate) < tolerance) {
            return newRate;
        }

        rate = Math.max(-0.99, newRate);
    }

    return rate;
}

console.log('\n【IRR计算】');
const irr = calculateIRR(cashFlows, 0.0352);
console.log(`✅ 计算得到IRR = ${(irr * 100).toFixed(2)}%`);
console.log(`📊 目标IRR = 3.52%`);
console.log(`🔍 差异 = ${((irr - 0.0352) * 100).toFixed(4)}%`);

// 手动验证IRR=3.52%
console.log('\n【手动验证IRR=3.52%】');
const r = 0.0352;
let npv = 0;
for (let t = 1; t <= paymentYears; t++) {
    npv += -annualPremium / Math.pow(1 + r, t);
}
npv += targetCV / Math.pow(1 + r, targetYear);
console.log(`NPV(3.52%) = $${npv.toFixed(2)}`);
if (Math.abs(npv) < 1000) {
    console.log(`✅ NPV接近0，IRR=3.52%验证成功！`);
} else {
    console.log(`⚠️ NPV偏离0，IRR可能不是3.52%`);
}

// 计算单利（加权平均资金占用时长）
console.log('\n【单利计算】');
let totalWeightedTime = 0;
let totalPremium = annualPremium * paymentYears;

for (let year = 1; year <= paymentYears; year++) {
    const yearsHeld = targetYear - year;
    const weightedTime = annualPremium * yearsHeld;
    totalWeightedTime += weightedTime;
}

const avgDuration = totalWeightedTime / totalPremium;
console.log(`总加权时间: $${totalWeightedTime.toLocaleString()}`);
console.log(`总本金: $${totalPremium.toLocaleString()}`);
console.log(`平均占用时长: ${avgDuration.toFixed(2)}年`);

// 单利公式：CV = Principal × (1 + r × t)
// r = (CV / Principal - 1) / t
const simpleRate = ((targetCV / totalPremium - 1) / avgDuration) * 100;
console.log(`\n✅ 计算得到单利 = ${simpleRate.toFixed(2)}%`);
console.log(`📊 目标单利 = 4.01%`);
console.log(`🔍 差异 = ${(simpleRate - 4.01).toFixed(2)}%`);

// 验证单利=4.01%
const expectedCV = totalPremium * (1 + 0.0401 * avgDuration);
console.log(`\n【反推验证】`);
console.log(`如果单利=4.01%，第10年现金价值应为: $${expectedCV.toLocaleString()}`);
console.log(`实际现金价值: $${targetCV.toLocaleString()}`);
console.log(`差异: $${(targetCV - expectedCV).toLocaleString()} (${((targetCV - expectedCV) / expectedCV * 100).toFixed(2)}%)`);

// 计算回本倍数
const multiple = targetCV / totalPremium;
console.log(`\n【回本倍数】`);
console.log(`第${targetYear}年回本倍数: ${multiple.toFixed(2)}x`);
