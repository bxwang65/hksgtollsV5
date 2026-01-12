/**
 * 最终测试：正确的IRR计算方法
 */

console.log('='.repeat(100));
console.log('最终测试：提取后IRR的正确计算方法');
console.log('='.repeat(100));

const cvNoWD_Base1_5M = 4163916; // 无提取CV（基于1,500,000保费）
const cvWD_Base1_5M = 82437; // 提取后CV（基于1,500,000保费）
const premiums = [-30000, -30000, -30000, -30000, -30000];
const withdrawals = [];
for (let i = 6; i <= 20; i++) {
    withdrawals.push({ year: i, amount: 10500 });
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

// 无提取IRR（使用无提取CV/10）
console.log('\n【无提取IRR】');
console.log('-'.repeat(100));
const cfNoWD = new Array(21).fill(0);
premiums.forEach((p, i) => cfNoWD[i + 1] = p); // 保费在1-5年
cfNoWD[20] = cvNoWD_Base1_5M / 10; // CV除以10
const irrNoWD = calcIRR(cfNoWD);
console.log('现金流:');
for (let t = 0; t <= 20; t++) {
    if (cfNoWD[t] !== 0) console.log(`  第${t}年: ${cfNoWD[t].toLocaleString()}`);
}
console.log(`\n计算IRR: ${irrNoWD.toFixed(2)}%`);
console.log(`官方IRR: 5.82%`);
console.log(`差异: ${(irrNoWD - 5.82).toFixed(2)}%`);

// 提取后IRR（使用提取后CV/10 + 提取现金流）
console.log('\n【提取后IRR】');
console.log('-'.repeat(100));
const cfWD = new Array(21).fill(0);
premiums.forEach((p, i) => cfWD[i + 1] = p); // 保费在1-5年
withdrawals.forEach(w => cfWD[w.year] += w.amount); // 提取在6-20年
cfWD[20] += cvWD_Base1_5M; // 提取后CV（不需要除以10，因为Excel里已经是正确的值）
const irrWD = calcIRR(cfWD);
console.log('现金流:');
for (let t = 0; t <= 20; t++) {
    if (cfWD[t] !== 0) console.log(`  第${t}年: ${cfWD[t].toLocaleString()}`);
}
console.log(`\n计算IRR: ${irrWD.toFixed(2)}%`);
console.log(`官方IRR: 6.36%`);
console.log(`差异: ${(irrWD - 6.36).toFixed(2)}%`);

// 提取后IRR（使用无提取CV/10 + 提取现金流）
console.log('\n【提取后IRR（备选）】使用无提取CV + 提取现金流');
console.log('-'.repeat(100));
const cfWD2 = new Array(21).fill(0);
premiums.forEach((p, i) => cfWD2[i + 1] = p); // 保费在1-5年
withdrawals.forEach(w => cfWD2[w.year] += w.amount); // 提取在6-20年
cfWD2[20] += cvNoWD_Base1_5M / 10; // 使用无提取CV除以10
const irrWD2 = calcIRR(cfWD2);
console.log('现金流:');
for (let t = 0; t <= 20; t++) {
    if (cfWD2[t] !== 0) console.log(`  第${t}年: ${cfWD2[t].toLocaleString()}`);
}
console.log(`\n计算IRR: ${irrWD2.toFixed(2)}%`);
console.log(`官方IRR: 6.36%`);
console.log(`差异: ${(irrWD2 - 6.36).toFixed(2)}%`);

console.log('\n' + '='.repeat(100));
console.log('【结论】');
console.log('='.repeat(100));
if (Math.abs(irrWD - 6.36) < 0.1) {
    console.log('✅ 提取后IRR（使用提取后CV）与官方匹配！');
} else if (Math.abs(irrWD2 - 6.36) < 0.1) {
    console.log('✅ 提取后IRR（使用无提取CV）与官方匹配！');
} else {
    console.log('❌ 两种方法都不完全匹配，最接近的是差异' +
        Math.min(Math.abs(irrWD - 6.36), Math.abs(irrWD2 - 6.36)).toFixed(2) + '%');
}

console.log('\n关键发现：');
console.log('1. 保费应该在year 1-5，不是year 0-4（Excel IRR约定）');
console.log('2. 需要确认CV是否需要除以10调整保费基数');

console.log('\n' + '='.repeat(100));
