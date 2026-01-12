/**
 * 尝试不同的IRR计算方法
 */

// 现金流数据
const annualPremium = 20000;
const paymentYears = 5;
const targetYear = 10;
const targetCV = 34575;

console.log('测试不同的IRR计算方法：');
console.log('='.repeat(80));

// 方法1：保费在年末支付（标准金融IRR）
console.log('\n【方法1：保费在年末支付】');
let cashFlows1 = new Array(targetYear + 1).fill(0);
for (let t = 1; t <= paymentYears; t++) {
    cashFlows1[t] = -annualPremium;
}
cashFlows1[targetYear] = targetCV;

console.log('现金流：');
for (let t = 0; t <= targetYear; t++) {
    if (cashFlows1[t] !== 0) {
        console.log(`  t=${t}: $${cashFlows1[t].toLocaleString()}`);
    }
}

// 测试r=3.52%
const r1 = 0.0352;
let npv1 = 0;
for (let t = 0; t <= targetYear; t++) {
    npv1 += cashFlows1[t] / Math.pow(1 + r1, t);
}
console.log(`\nNPV(3.52%) = $${npv1.toFixed(2)}`);

// 方法2：保费在年初支付
console.log('\n【方法2：保费在年初支付】');
let cashFlows2 = new Array(targetYear + 1).fill(0);
for (let t = 0; t < paymentYears; t++) {
    cashFlows2[t] = -annualPremium;
}
cashFlows2[targetYear] = targetCV;

console.log('现金流：');
for (let t = 0; t <= targetYear; t++) {
    if (cashFlows2[t] !== 0) {
        console.log(`  t=${t}: $${cashFlows2[t].toLocaleString()}`);
    }
}

// 测试r=3.52%
const r2 = 0.0352;
let npv2 = 0;
for (let t = 0; t <= targetYear; t++) {
    npv2 += cashFlows2[t] / Math.pow(1 + r2, t);
}
console.log(`\nNPV(3.52%) = $${npv2.toFixed(2)}`);

// 方法3：使用XIRR函数逻辑（Excel的XIRR）
console.log('\n【方法3：XIRR方法（考虑具体日期））');
// 假设：
// - 投保日期：2024年1月1日
// - 保费支付日期：每年1月1日
// - 现金价值获得日期：第10年年末（2033年12月31日）

const transactions = [
    { date: '2024-01-01', amount: -20000 },
    { date: '2025-01-01', amount: -20000 },
    { date: '2026-01-01', amount: -20000 },
    { date: '2027-01-01', amount: -20000 },
    { date: '2028-01-01', amount: -20000 },
    { date: '2033-12-31', amount: 34575 }
];

// 计算天数差异
function calculateDays(date1, date2) {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (d2 - d1) / (1000 * 60 * 60 * 24);
}

const baseDate = transactions[0].date;
console.log('交易明细：');
transactions.forEach(t => {
    const days = calculateDays(baseDate, t.date);
    const years = days / 365;
    console.log(`  ${t.date}: $${t.amount.toLocaleString()} (${years.toFixed(2)}年)`);
});

// XIRR计算
function calculateXIRR(transactions, guess = 0.1) {
    const tolerance = 0.000001;
    let rate = guess;

    for (let iter = 0; iter < 1000; iter++) {
        let npv = 0;
        let dnpv = 0;

        transactions.forEach(t => {
            const days = calculateDays(baseDate, t.date);
            const years = days / 365;
            const factor = Math.pow(1 + rate, years);

            npv += t.amount / factor;
            dnpv -= (t.amount * years) / Math.pow(1 + rate, years + 1);
        });

        if (Math.abs(npv) < tolerance) {
            return rate;
        }

        if (Math.abs(dnpv) < tolerance) {
            break;
        }

        const newRate = rate - npv / dnpv;

        if (Math.abs(newRate - rate) < tolerance) {
            return newRate;
        }

        rate = newRate;
    }

    return rate;
}

const xirr = calculateXIRR(transactions, 0.05);
console.log(`\n✅ XIRR = ${(xirr * 100).toFixed(2)}%`);
console.log(`📊 实际IRR = 3.52%`);
console.log(`🔍 差异 = ${((xirr - 0.0352) * 100).toFixed(4)}%`);

// 方法4：反推验证 - 如果IRR=3.52%，第10年现金价值应该是多少？
console.log('\n【方法4：反推验证】');
console.log('假设IRR=3.52%，反推第10年应有的现金价值');

const irrAssumed = 0.0352;
let pvPremiums = 0;

// 年末支付保费
for (let t = 1; t <= paymentYears; t++) {
    pvPremiums += annualPremium / Math.pow(1 + irrAssumed, t);
}

console.log(`保费现值（年末支付）: $${pvPremiums.toFixed(2)}`);

// 第10年末的现金价值现值应该等于保费现值
const fv = pvPremiums * Math.pow(1 + irrAssumed, targetYear);
console.log(`第10年末应有的现金价值: $${fv.toFixed(2)}`);
console.log(`实际现金价值: $${targetCV.toLocaleString()}`);
console.log(`差异: $${(fv - targetCV).toFixed(2)} (${((fv - targetCV) / targetCV * 100).toFixed(2)}%)`);
