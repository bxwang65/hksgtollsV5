/**
 * 尝试保费在年初支付的情况
 */

const annualPremium = 100000;
const paymentYears = 5;
const targetYear = 10;
const targetCV = 660340;

console.log('【方案A：保费在年末支付】\n');
let cashFlowsA = new Array(targetYear + 1).fill(0);
for (let t = 1; t <= paymentYears; t++) {
    cashFlowsA[t] = -annualPremium;
}
cashFlowsA[targetYear] = targetCV;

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

const irrA = calculateIRR(cashFlowsA);
console.log(`IRR = ${(irrA * 100).toFixed(2)}%`);

console.log('\n【方案B：保费在年初支付】\n');
let cashFlowsB = new Array(targetYear + 1).fill(0);
for (let t = 0; t < paymentYears; t++) {
    cashFlowsB[t] = -annualPremium;
}
cashFlowsB[targetYear] = targetCV;

console.log('现金流：');
for (let t = 0; t <= targetYear; t++) {
    if (cashFlowsB[t] !== 0) {
        console.log(`  t=${t}: $${cashFlowsB[t].toLocaleString()}`);
    }
}

const irrB = calculateIRR(cashFlowsB);
console.log(`\nIRR = ${(irrB * 100).toFixed(2)}%`);
console.log(`目标IRR = 3.52%`);
console.log(`差异 = ${((irrB - 0.0352) * 100).toFixed(4)}%`);

// 验证NPV
const r = 0.0352;
let npv = 0;
for (let t = 0; t < cashFlowsB.length; t++) {
    if (cashFlowsB[t] !== 0) {
        npv += cashFlowsB[t] / Math.pow(1 + r, t);
    }
}
console.log(`\nNPV(3.52%) = $${npv.toFixed(2)}`);

// 单利计算（年初支付）
console.log('\n【单利计算（年初支付）】');
let totalWeightedTime = 0;
let totalPremium = annualPremium * paymentYears;

for (let year = 0; year < paymentYears; year++) {
    const yearsHeld = targetYear - year;  // 第0年投入（第1年初），占用10年
    const weightedTime = annualPremium * yearsHeld;
    totalWeightedTime += weightedTime;
    console.log(`  第${year + 1}年初投入$${annualPremium.toLocaleString()}，占用${yearsHeld}年`);
}

const avgDuration = totalWeightedTime / totalPremium;
console.log(`\n总加权时间: $${totalWeightedTime.toLocaleString()}`);
console.log(`平均占用时长: ${avgDuration.toFixed(2)}年`);

const simpleRate = ((targetCV / totalPremium - 1) / avgDuration) * 100;
console.log(`\n单利 = ${simpleRate.toFixed(2)}%`);
console.log(`目标单利 = 4.01%`);
console.log(`差异 = ${(simpleRate - 4.01).toFixed(2)}%`);

// 反推
const expectedCV = totalPremium * (1 + 0.0401 * avgDuration);
console.log(`\n如果单利=4.01%，现金价值应为: $${expectedCV.toLocaleString()}`);
console.log(`实际: $${targetCV.toLocaleString()}`);
console.log(`差异: $${(targetCV - expectedCV).toLocaleString()} (${((targetCV / expectedCV - 1) * 100).toFixed(2)}%)`);
