/**
 * 测试不同现金流时间约定的IRR
 */

const fs = require('fs');

console.log('='.repeat(100));
console.log('测试不同时间约定的IRR计算');
console.log('='.repeat(100));

// 567方案第20年的现金流
const premiums = [-30000, -30000, -30000, -30000, -30000]; // 5年保费
const withdrawals = []; // 第6-20年提取
for (let i = 6; i <= 20; i++) {
    withdrawals.push({ year: i, amount: 10500 });
}
const cv = 82437; // 第20年CV

console.log('\n【方案1：当前算法】保费在year 0-4，提取在year 6-20');
console.log('-'.repeat(100));

const cf1 = new Array(21).fill(0);
premiums.forEach((p, i) => cf1[i] = p);
withdrawals.forEach(w => cf1[w.year] += w.amount);
cf1[20] += cv;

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
        rate = rate - npv / dnpv;
    }
    return rate * 100;
}

const irr1 = calcIRR(cf1);
console.log('现金流:');
for (let t = 0; t <= 20; t++) {
    if (cf1[t] !== 0) console.log(`  第${t}年: ${cf1[t].toLocaleString()}`);
}
console.log(`IRR: ${irr1.toFixed(2)}%`);
console.log(`官方: 6.36%`);
console.log(`差异: ${(irr1 - 6.36).toFixed(2)}%`);

console.log('\n【方案2：保费在year 1-5，提取在year 6-20】（Excel IRR函数约定）');
console.log('-'.repeat(100));

const cf2 = new Array(21).fill(0);
premiums.forEach((p, i) => cf2[i + 1] = p); // Shift by 1
withdrawals.forEach(w => cf2[w.year] += w.amount);
cf2[20] += cv;

const irr2 = calcIRR(cf2);
console.log('现金流:');
for (let t = 0; t <= 20; t++) {
    if (cf2[t] !== 0) console.log(`  第${t}年: ${cf2[t].toLocaleString()}`);
}
console.log(`IRR: ${irr2.toFixed(2)}%`);
console.log(`官方: 6.36%`);
console.log(`差异: ${(irr2 - 6.36).toFixed(2)}%`);

console.log('\n【方案3：保费在year 0-4，提取在year 7-21（第6年末提取=第7年初）】');
console.log('-'.repeat(100));

const cf3 = new Array(22).fill(0);
premiums.forEach((p, i) => cf3[i] = p);
withdrawals.forEach(w => cf3[w.year + 1] += w.amount); // Shift withdrawals by 1
cf3[21] = cv; // CV also shifts

const irr3 = calcIRR(cf3);
console.log('现金流:');
for (let t = 0; t <= 21; t++) {
    if (cf3[t] !== 0) console.log(`  第${t}年: ${cf3[t].toLocaleString()}`);
}
console.log(`IRR: ${irr3.toFixed(2)}%`);

console.log('\n' + '='.repeat(100));
console.log('【使用XIRR函数计算（考虑具体日期）】');
console.log('='.repeat(100));

// XIRR uses exact dates, which is more accurate
// Let's simulate what Excel XIRR would calculate
console.log('\n注意：Excel的XIRR函数使用具体日期，可能会更准确');
console.log('当前IRR计算使用的是年度折现，可能与XIRR有微小差异');

console.log('\n' + '='.repeat(100));
