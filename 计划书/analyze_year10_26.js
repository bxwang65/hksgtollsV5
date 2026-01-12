/**
 * 分析用户提供的第10-26年退保现金价值数据
 * 被保险人：0岁
 * 年缴保费：USD 100,000
 * 缴费年期：5年
 * 总保费：USD 500,000
 */

const annualPremium = 100000;
const paymentYears = 5;
const totalPremium = 500000;

// 用户提供的第10-26年退保现金价值总额
const cashValues = [
    { year: 10, cv: 660340 },
    { year: 11, cv: 707620 },
    { year: 12, cv: 761528 },
    { year: 13, cv: 813044 },
    { year: 14, cv: 873380 },
    { year: 15, cv: 946640 },
    { year: 16, cv: 1010724 },
    { year: 17, cv: 1082484 },
    { year: 18, cv: 1148080 },
    { year: 19, cv: 1260900 },
    { year: 20, cv: 1387972 },
    { year: 21, cv: 1480752 },
    { year: 22, cv: 1579712 },
    { year: 23, cv: 1686388 },
    { year: 24, cv: 1800160 },
    { year: 25, cv: 1947556 },
    { year: 26, cv: 2093060 }
];

console.log('='.repeat(90));
console.log('安盛盛利2 - 第10-26年退保现金价值分析');
console.log('='.repeat(90));
console.log(`被保险人年龄：0岁`);
console.log(`年缴保费：USD ${annualPremium.toLocaleString()}`);
console.log(`总保费：USD ${totalPremium.toLocaleString()}`);
console.log('='.repeat(90));

// 显示数据表格
console.log('\n【退保现金价值数据表】');
console.log('年度 | 退保价值      | 年增长额   | 增长率   | 回本倍数');
console.log('-'.repeat(90));

cashValues.forEach(item => {
    const prev = cashValues[item.year - 11]; // 前一年
    const increase = prev ? item.cv - prev.cv : 0;
    const growthRate = prev ? ((item.cv - prev.cv) / prev.cv * 100) : 0;
    const multiple = item.cv / totalPremium;

    console.log(`第${item.year.toString().padEnd(3)}年 | USD ${item.cv.toLocaleString().padStart(10)} | USD ${(increase/1000).toFixed(1)}k | ${growthRate.toFixed(2)}% | ${multiple.toFixed(2)}x`);
});

// 分析增长规律
console.log('\n【增长规律分析】');
console.log('-'.repeat(90));

const growthRates = [];
for (let i = 1; i < cashValues.length; i++) {
    const prev = cashValues[i - 1];
    const curr = cashValues[i];
    const rate = ((curr.cv - prev.cv) / prev.cv) * 100;
    growthRates.push(rate);
}

console.log('年增长率统计：');
console.log(`  最小值：${Math.min(...growthRates).toFixed(2)}%`);
console.log(`  最大值：${Math.max(...growthRates).toFixed(2)}%`);
console.log(`  平均值：${(growthRates.reduce((a,b) => a+b, 0) / growthRates.length).toFixed(2)}%`);

// 验证第10年IRR和单利
console.log('\n【验证第10年IRR和单利】');
console.log('-'.repeat(90));

// 保费年初支付模型
const cashFlows = new Array(11).fill(0);
for (let t = 0; t < paymentYears; t++) {
    cashFlows[t] = -annualPremium;
}
cashFlows[10] = cashValues[0].cv; // 第10年

function calculateIRR(cf, guess = 0.03) {
    let rate = guess;
    for (let iter = 0; iter < 1000; iter++) {
        let npv = 0, dnpv = 0;
        for (let t = 1; t < cf.length; t++) {
            if (cf[t] !== 0) {
                npv += cf[t] / Math.pow(1 + rate, t);
                dnpv -= t * cf[t] / Math.pow(1 + rate, t + 1);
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
console.log(`✅ 计算IRR = ${(irr * 100).toFixed(2)}%`);
console.log(`📊 目标IRR = 3.52%`);
console.log(`🔍 差异 = ${((irr - 0.0352) * 100).toFixed(4)}%`);

// 单利计算
let totalWeightedTime = 0;
for (let year = 0; year < paymentYears; year++) {
    const yearsHeld = 10 - year;
    totalWeightedTime += annualPremium * yearsHeld;
}
const avgDuration = totalWeightedTime / totalPremium;
const simpleRate = ((cashValues[0].cv - totalPremium) / totalPremium / avgDuration) * 100;

console.log(`\n平均资金占用时长：${avgDuration.toFixed(2)}年`);
console.log(`✅ 计算单利 = ${simpleRate.toFixed(2)}%`);
console.log(`📊 目标单利 = 4.01%`);
console.log(`🔍 差异 = ${(simpleRate - 4.01).toFixed(2)}%`);

// 分析回本情况
console.log('\n【回本分析】');
console.log('-'.repeat(90));
cashValues.forEach(item => {
    const multiple = item.cv / totalPremium;
    if (multiple >= 1 && multiple < 1.1) {
        console.log(`第${item.year}年：回本倍数 ${multiple.toFixed(2)}x 💰 回本！`);
    } else if (multiple >= 2) {
        console.log(`第${item.year}年：回本倍数 ${multiple.toFixed(2)}x 🎉 翻倍！`);
    }
});

console.log('\n' + '='.repeat(90));
console.log('⚠️ 数据分析完成！');
console.log('='.repeat(90));

console.log('\n为了提取完整的138年算法，我还需要更多年份数据。');
console.log('能否提供：');
console.log('  第30-50年的部分数据？');
console.log('  第100-138年的部分数据？');
console.log('或者任何你能看到的年份数据都可以！');

module.exports = {
    policyInfo: { age: 0, annualPremium: 100000, paymentYears: 5, totalPremium: 500000 },
    cashValues
};
