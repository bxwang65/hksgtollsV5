/**
 * 测试：保费在year 0 vs year 1开始的IRR差异
 */

console.log('='.repeat(100));
console.log('测试保费时间约定对IRR的影响');
console.log('='.repeat(100));

const cv = 4163916; // 无提取CV（基于1,500,000总保费）
const premiums = [-30000, -30000, -30000, -30000, -30000];

function calcIRR(cf, label) {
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

// 方案1：保费在year 0-4
console.log('\n【方案1】保费在year 0-4（当前算法）');
console.log('-'.repeat(100));
const cf1 = new Array(21).fill(0);
premiums.forEach((p, i) => cf1[i] = p);
cf1[20] = cv;
const irr1 = calcIRR(cf1);
console.log('现金流:');
for (let t = 0; t <= 20; t++) {
    if (cf1[t] !== 0) console.log(`  第${t}年: ${cf1[t].toLocaleString()}`);
}
console.log(`\nIRR: ${irr1.toFixed(2)}%`);
console.log(`官方: 5.82%`);
console.log(`差异: ${(irr1 - 5.82).toFixed(2)}%`);

// 方案2：保费在year 1-5
console.log('\n【方案2】保费在year 1-5（Excel IRR约定）');
console.log('-'.repeat(100));
const cf2 = new Array(21).fill(0);
premiums.forEach((p, i) => cf2[i + 1] = p);
cf2[20] = cv;
const irr2 = calcIRR(cf2);
console.log('现金流:');
for (let t = 0; t <= 20; t++) {
    if (cf2[t] !== 0) console.log(`  第${t}年: ${cf2[t].toLocaleString()}`);
}
console.log(`\nIRR: ${irr2.toFixed(2)}%`);
console.log(`官方: 5.82%`);
console.log(`差异: ${(irr2 - 5.82).toFixed(2)}%`);

// 方案3：使用CV/10（基于150,000保费）
console.log('\n【方案3】保费在year 1-5，CV/10（调整到150,000保费基数）');
console.log('-'.repeat(100));
const cf3 = new Array(21).fill(0);
premiums.forEach((p, i) => cf3[i + 1] = p);
cf3[20] = cv / 10;
const irr3 = calcIRR(cf3);
console.log('现金流:');
for (let t = 0; t <= 20; t++) {
    if (cf3[t] !== 0) console.log(`  第${t}年: ${cf3[t].toLocaleString()}`);
}
console.log(`\nIRR: ${irr3.toFixed(2)}%`);
console.log(`官方: 5.82%`);
console.log(`差异: ${(irr3 - 5.82).toFixed(2)}%`);

console.log('\n' + '='.repeat(100));
console.log('【结论】');
console.log('='.repeat(100));
if (Math.abs(irr3 - 5.82) < 0.1) {
    console.log('✅ 方案3与官方IRR匹配！');
    console.log('   说明：官方Excel可能使用CV/10 + 保费在year 1-5');
} else {
    console.log('❌ 需要进一步调查');
}

console.log('\n' + '='.repeat(100));
