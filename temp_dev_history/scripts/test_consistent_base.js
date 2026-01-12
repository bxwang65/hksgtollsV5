/**
 * 测试：使用一致的保费基数（1,500,000）
 */

console.log('='.repeat(100));
console.log('测试使用一致的保费基数1,500,000（与官方Excel相同）');
console.log('='.repeat(100));

const cvNoWD = 4163916; // 无提取CV（基于1,500,000保费）
const cvWD = 82437; // 提取后CV（基于1,500,000保费）

// 年保费 = 1,500,000 / 5 = 300,000
const premiums = [-300000, -300000, -300000, -300000, -300000];
// 年提取 = 1,500,000 × 7% = 105,000
const withdrawals = [];
for (let i = 6; i <= 20; i++) {
    withdrawals.push({ year: i, amount: 105000 });
}

function calcIRR(cf) {
    let rate = 0.05;
    for (let iter = 0; iter < 1000; iter++) {
        let npv = 0, dnpv = 0;
        for (let t = 0; t < cf.length; t++) {
            if (cf[t] !== 0) {
                npv += cf[t] / Math.pow(1 + rate, t);
                dnpv -= t * cf[t] / Math.pow(1 + rate, t + 1);
            }
        }
        if (Math.abs(npv) < 0.0001) return rate * 100;
        const newRate = rate - npv / dnpv;
        if (Math.abs(newRate - rate) < 1e-10) break;
        rate = newRate;
    }
    return rate * 100;
}

// 无提取IRR
console.log('\n【无提取IRR】（基于1,500,000保费）');
console.log('-'.repeat(100));
console.log(`年保费: ${(-premiums[0]).toLocaleString()} × 5年`);
console.log(`第20年CV: ${cvNoWD.toLocaleString()}`);

const cfNoWD = new Array(21).fill(0);
premiums.forEach((p, i) => cfNoWD[i + 1] = p); // 保费在1-5年
cfNoWD[20] = cvNoWD;
const irrNoWD = calcIRR(cfNoWD);
console.log(`\nIRR: ${irrNoWD.toFixed(2)}%`);
console.log(`官方: 5.82%`);
console.log(`差异: ${(irrNoWD - 5.82).toFixed(2)}% ${Math.abs(irrNoWD - 5.82) < 0.1 ? '✅' : '❌'}`);

// 提取后IRR
console.log('\n【提取后IRR】（基于1,500,000保费）');
console.log('-'.repeat(100));
console.log(`年保费: ${(-premiums[0]).toLocaleString()} × 5年`);
console.log(`年提取: ${withdrawals[0].amount.toLocaleString()} × 15年（第6-20年）`);
console.log(`第20年CV: ${cvWD.toLocaleString()}`);

const cfWD = new Array(21).fill(0);
premiums.forEach((p, i) => cfWD[i + 1] = p);
withdrawals.forEach(w => cfWD[w.year] += w.amount);
cfWD[20] += cvWD;

const irrWD = calcIRR(cfWD);
console.log('\n现金流摘要:');
console.log(`  第1-5年: 保费 ${(-premiums[0]).toLocaleString()}/年`);
console.log(`  第6-20年: 提取 ${withdrawals[0].amount.toLocaleString()}/年`);
console.log(`  第20年: CV ${cvWD.toLocaleString()}`);
console.log(`\nIRR: ${irrWD.toFixed(2)}%`);
console.log(`官方: 6.36%`);
console.log(`差异: ${(irrWD - 6.36).toFixed(2)}% ${Math.abs(irrWD - 6.36) < 0.1 ? '✅' : '❌'}`);

console.log('\n' + '='.repeat(100));
console.log('【结论】');
console.log('='.repeat(100));
if (Math.abs(irrNoWD - 5.82) < 0.5 && Math.abs(irrWD - 6.36) < 0.5) {
    console.log('✅ 使用1,500,000保费基数，IRR与官方Excel接近！');
    console.log('\n关键发现：');
    console.log('1. 官方Excel基于1,500,000总保费');
    console.log('2. IRR计算时需要使用相同的保费基数');
    console.log('3. 保费应该在year 1-5（Excel IRR约定）');
} else {
    console.log('❌ 仍然不匹配，需要进一步调查');
    console.log(`  无提取差异: ${(irrNoWD - 5.82).toFixed(2)}%`);
    console.log(`  提取后差异: ${(irrWD - 6.36).toFixed(2)}%`);
}

console.log('\n' + '='.repeat(100));
