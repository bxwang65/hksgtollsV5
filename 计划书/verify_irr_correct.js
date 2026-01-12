/**
 * 用正确的现金价值$66,034验证IRR
 */

const annualPremium = 20000;
const paymentYears = 5;
const targetYear = 10;
const targetCV = 66034;  // 正确的现金价值！

console.log('='.repeat(90));
console.log('安盛盛利2 - IRR计算验证（修正版）');
console.log('='.repeat(90));
console.log(`年缴保费: $${annualPremium.toLocaleString()}`);
console.log(`缴费年期: ${paymentYears}年`);
console.log(`第${targetYear}年现金价值: $${targetCV.toLocaleString()}`);
console.log(`目标IRR: 3.52%`);
console.log(`目标单利: 4.01%`);
console.log('='.repeat(90));

// 构建现金流
const cashFlows = new Array(targetYear + 1).fill(0);
for (let t = 1; t <= paymentYears; t++) {
    cashFlows[t] = -annualPremium;
}
cashFlows[targetYear] = targetCV;

console.log('\n现金流：');
for (let t = 0; t <= targetYear; t++) {
    if (cashFlows[t] !== 0) {
        console.log(`  t=${t}: $${cashFlows[t].toLocaleString()}`);
    }
}

// 计算IRR（使用二分法）
function calculateIRRBisection(cashFlows) {
    let minRate = -0.1; // -10%
    let maxRate = 0.2;  // 20%
    const tolerance = 0.000001;

    for (let iter = 0; iter < 1000; iter++) {
        const midRate = (minRate + maxRate) / 2;

        // 计算NPV
        let npv = 0;
        for (let t = 0; t < cashFlows.length; t++) {
            if (cashFlows[t] !== 0) {
                npv += cashFlows[t] / Math.pow(1 + midRate, t);
            }
        }

        // console.log(`迭代${iter}: rate=${(midRate*100).toFixed(4)}%, NPV=${npv.toFixed(2)}`);

        if (Math.abs(npv) < tolerance) {
            return midRate;
        }

        if (npv > 0) {
            minRate = midRate;
        } else {
            maxRate = midRate;
        }

        if ((maxRate - minRate) < tolerance) {
            return midRate;
        }
    }

    return (minRate + maxRate) / 2;
}

console.log('\n【IRR计算】');
const irr = calculateIRRBisection(cashFlows);
console.log(`✅ 计算得到IRR = ${(irr * 100).toFixed(2)}%`);
console.log(`📊 目标IRR = 3.52%`);
console.log(`🔍 差异 = ${((irr - 0.0352) * 100).toFixed(4)}%`);

// 手动验证3.52%
console.log('\n【手动验证IRR=3.52%】');
const r = 0.0352;
let npv = 0;
for (let t = 1; t <= paymentYears; t++) {
    npv += -annualPremium / Math.pow(1 + r, t);
}
npv += targetCV / Math.pow(1 + r, targetYear);
console.log(`NPV(3.52%) = $${npv.toFixed(2)}`);

// 计算单利（加权平均资金占用时长）
console.log('\n【单利计算（加权平均法）】');
let totalWeightedTime = 0;
let totalPremium = 0;

for (let year = 1; year <= paymentYears; year++) {
    const yearsHeld = targetYear - year;
    const weightedTime = annualPremium * yearsHeld;
    totalWeightedTime += weightedTime;
    totalPremium += annualPremium;
}

const avgDuration = totalWeightedTime / totalPremium;
console.log(`总加权时间: $${totalWeightedTime.toLocaleString()}`);
console.log(`总本金: $${totalPremium.toLocaleString()}`);
console.log(`平均占用时长: ${avgDuration.toFixed(2)}年`);

const simpleRate = ((targetCV / totalPremium - 1) / avgDuration) * 100;
console.log(`\n✅ 计算得到单利 = ${simpleRate.toFixed(2)}%`);
console.log(`📊 目标单利 = 4.01%`);
console.log(`🔍 差异 = ${(simpleRate - 4.01).toFixed(2)}%`);

// 尝试其他单利计算方法
console.log('\n【尝试其他单利计算方法】');

// 方法2：简单利息
// 单利 = (总收益 / 本金) / 年数 × 100%
const totalProfit = targetCV - totalPremium;
const simpleRate2 = (totalProfit / totalPremium / targetYear) * 100;
console.log(`方法2（简单利息）: ${simpleRate2.toFixed(2)}%`);

// 方法3：年化单利（不考虑时间权重）
const simpleRate3 = (totalProfit / totalPremium / (paymentYears / 2)) * 100;
console.log(`方法3（缴费期一半作为平均占用时间）: ${simpleRate3.toFixed(2)}%`);

// 方法4：基于IRR的等效单利
// 单利 ≈ IRR / (1 - IRR × 年数 / 2)
const simpleRate4 = (irr / (1 - irr * targetYear / 2)) * 100;
console.log(`方法4（IRR转单利）: ${simpleRate4.toFixed(2)}%`);
