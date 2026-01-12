/**
 * IRR和单利计算验证
 * 验证安盛盛利2第10年的IRR=3.52%和单利=4.01%
 */

const annualPremium = 20000;
const paymentYears = 5;
const targetYear = 10;
const targetCV = 34575;

console.log('='.repeat(90));
console.log('安盛盛利2 - IRR和单利计算验证');
console.log('='.repeat(90));
console.log(`已知条件：`);
console.log(`  年缴保费: $${annualPremium.toLocaleString()}`);
console.log(`  缴费年期: ${paymentYears}年`);
console.log(`  第${targetYear}年预期现金价值: $${targetCV.toLocaleString()}`);
console.log(`  第${targetYear}年IRR: 3.52%`);
console.log(`  第${targetYear}年单利: 4.01%`);
console.log('='.repeat(90));

// ========== 1. IRR计算验证 ==========
console.log('\n【1. IRR计算验证】');
console.log('-'.repeat(90));

// 构建现金流数组
// 第1年：支出保费（t=1）
// 第2年：支出保费（t=2）
// ...
// 第5年：支出保费（t=5）
// 第6-9年：无现金流
// 第10年：获得现金价值（t=10）
const cashFlows_IRR = new Array(targetYear + 1).fill(0);

// 前N年每年支出保费（从t=1开始）
for (let i = 1; i <= paymentYears; i++) {
    cashFlows_IRR[i] = -annualPremium;
}

// 第10年获得现金价值
cashFlows_IRR[targetYear] = targetCV;

console.log('现金流数组（从t=0到t=10）：');
cashFlows_IRR.forEach((flow, i) => {
    if (flow !== 0) {
        console.log(`  t=${i}: $${flow.toLocaleString()}`);
    }
});

// 计算IRR
function calculateIRR(cashFlows, guess = 0.05) {
    const maxIterations = 1000;
    const tolerance = 0.000001;

    let rate = guess;

    for (let iter = 0; iter < maxIterations; iter++) {
        let npv = 0;
        let dnpv = 0;

        // NPV = Σ(CFt / (1+r)^t)
        for (let t = 0; t < cashFlows.length; t++) {
            if (cashFlows[t] !== 0) {
                const factor = Math.pow(1 + rate, t);
                npv += cashFlows[t] / factor;

                // 导数（用于牛顿迭代）
                if (t > 0) {
                    dnpv -= t * cashFlows[t] / Math.pow(1 + rate, t + 1);
                }
            }
        }

        // 检查是否收敛
        if (Math.abs(npv) < tolerance) {
            return rate;
        }

        // 避免除以零
        if (Math.abs(dnpv) < tolerance) {
            break;
        }

        const newRate = rate - npv / dnpv;

        // 检查收敛
        if (Math.abs(newRate - rate) < tolerance) {
            return newRate;
        }

        // 避免负利率
        if (newRate < -0.99) {
            newRate = -0.99;
        }

        rate = newRate;
    }

    return rate;
}

const calculatedIRR = calculateIRR(cashFlows_IRR) * 100;
console.log(`\n✅ 计算得到的IRR: ${calculatedIRR.toFixed(2)}%`);
console.log(`📊 实际IRR: 3.52%`);
console.log(`🔍 差异: ${(calculatedIRR - 3.52).toFixed(2)}%`);

// ========== 2. 单利计算验证 ==========
console.log('\n【2. 单利计算验证】');
console.log('-'.repeat(90));

// 方法1：加权平均资金占用时长
console.log('\n方法1：加权平均资金占用时长（Weighted Average Duration）');

let totalWeightedTime = 0;
let totalPremium = 0;

// 第1年投入的$20,000，占用9年（到第10年）
// 第2年投入的$20,000，占用8年
// ...
// 第5年投入的$20,000，占用5年
for (let year = 1; year <= paymentYears; year++) {
    const yearsHeld = targetYear - year;
    const weightedTime = annualPremium * yearsHeld;
    totalWeightedTime += weightedTime;
    totalPremium += annualPremium;

    console.log(`  第${year}年投入$${annualPremium.toLocaleString()}，占用${yearsHeld}年，加权时间=$${weightedTime.toLocaleString()}`);
}

const avgDuration = totalWeightedTime / totalPremium;
console.log(`\n  总加权时间: $${totalWeightedTime.toLocaleString()}`);
console.log(`  总本金: $${totalPremium.toLocaleString()}`);
console.log(`  平均占用时长: ${avgDuration.toFixed(2)}年`);

// 单利公式：Total_CV = Principal × (1 + r × t)
// 其中 t 是平均占用时长
// r = (Total_CV / Principal - 1) / t

const simpleRate1 = ((targetCV / totalPremium - 1) / avgDuration) * 100;
console.log(`\n✅ 计算得到的单利: ${simpleRate1.toFixed(2)}%`);
console.log(`📊 实际单利: 4.01%`);
console.log(`🔍 差异: ${(simpleRate1 - 4.01).toFixed(2)}%`);

// ========== 3. 验证其他年度 ==========
console.log('\n【3. 其他年度IRR和单利计算】');
console.log('-'.repeat(90));

const testYears = [5, 15, 20, 25, 30];

// 从原数据中提取现金价值
const cashValues = {
    5: 24055,
    10: 34575,
    15: 47693,
    20: 64136,
    25: 85092,
    30: 112130
};

testYears.forEach(year => {
    const cv = cashValues[year];

    // 计算IRR
    const cf = new Array(year + 1).fill(0);
    for (let i = 1; i <= paymentYears; i++) {
        cf[i] = -annualPremium;
    }
    cf[year] = cv;
    const irr = calculateIRR(cf) * 100;

    // 计算单利（加权平均法）
    let totalWt = 0;
    let totalP = 0;
    for (let y = 1; y <= paymentYears; y++) {
        const yearsHeld = year - y;
        totalWt += annualPremium * yearsHeld;
        totalP += annualPremium;
    }
    const avgDur = totalWt / totalP;
    const simpleRate = ((cv / totalP - 1) / avgDur) * 100;

    // 计算回本倍数
    const multiple = cv / totalPremium;

    console.log(`\n第${year}年:`);
    console.log(`  预期现金价值: $${cv.toLocaleString()}`);
    console.log(`  回本倍数: ${multiple.toFixed(2)}x${multiple >= 2 ? ' 💰翻倍!' : ''}`);
    console.log(`  IRR: ${irr.toFixed(2)}%`);
    console.log(`  单利: ${simpleRate.toFixed(2)}%`);
});

console.log('\n' + '='.repeat(90));

// ========== 4. 算法总结 ==========
console.log('\n【算法总结】');
console.log('='.repeat(90));

console.log(`
✅ IRR计算公式:
   使用内部收益率法（Internal Rate of Return）
   公式: NPV = Σ(CFt / (1+r)^t) = 0
   其中: CFt = 第t年的现金流
         r = IRR（需求解）
         t = 年份

   实现: 使用牛顿迭代法求解

✅ 单利计算公式:
   使用加权平均资金占用时长（Weighted Average Duration）
   WAD = Σ(保费i × 占用年数i) / 总保费
   单利 = (现金价值 / 总保费 - 1) / WAD

   优点: 考虑了分批投入的资金时间成本

✅ 回本倍数:
   公式: 回本倍数 = 预期现金价值 / 总保费
   显示: 当倍数 ≥ 2 时，标记"翻倍"
`);

module.exports = { calculateIRR };
