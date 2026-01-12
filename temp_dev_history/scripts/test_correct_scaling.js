/**
 * 测试：正确的CV缩放（除以10）
 */

console.log('='.repeat(100));
console.log('测试正确的CV缩放');
console.log('='.repeat(100));

const cvNoWD_Base1_5M = 4163916; // 无提取CV（基于1,500,000保费）
const cvWD_Base1_5M = 82437; // 提取后CV（基于1,500,000保费）

console.log(`\n原始CV值（基于1,500,000保费）：`);
console.log(`  无提取CV: ${cvNoWD_Base1_5M.toLocaleString()}`);
console.log(`  提取后CV: ${cvWD_Base1_5M.toLocaleString()}`);

console.log(`\n调整后CV值（基于150,000保费，除以10）：`);
console.log(`  无提取CV: ${(cvNoWD_Base1_5M / 10).toLocaleString()}`);
console.log(`  提取后CV: ${(cvWD_Base1_5M / 10).toLocaleString()}`);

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

// 无提取IRR
console.log('\n【无提取IRR】');
console.log('-'.repeat(100));
const cfNoWD = new Array(21).fill(0);
premiums.forEach((p, i) => cfNoWD[i + 1] = p);
cfNoWD[20] = cvNoWD_Base1_5M / 10;
const irrNoWD = calcIRR(cfNoWD);
console.log(`IRR: ${irrNoWD.toFixed(2)}%`);
console.log(`官方: 5.82%`);
console.log(`差异: ${(irrNoWD - 5.82).toFixed(2)}%`);

// 提取后IRR（使用提取后CV/10）
console.log('\n【提取后IRR】使用提取后CV/10 + 提取现金流');
console.log('-'.repeat(100));
const cfWD = new Array(21).fill(0);
premiums.forEach((p, i) => cfWD[i + 1] = p);
withdrawals.forEach(w => cfWD[w.year] += w.amount);
cfWD[20] += cvWD_Base1_5M / 10; // 除以10！
const irrWD = calcIRR(cfWD);
console.log('现金流（最后5年）:');
for (let t = 16; t <= 20; t++) {
    if (cfWD[t] !== 0) console.log(`  第${t}年: ${cfWD[t].toLocaleString()}`);
}
console.log(`\nIRR: ${irrWD.toFixed(2)}%`);
console.log(`官方: 6.36%`);
console.log(`差异: ${(irrWD - 6.36).toFixed(2)}%`);

// 提取后IRR（备选：使用无提取CV/10 - 提取总额）
console.log('\n【提取后IRR（备选）】使用无提取CV/10 - 累计提取 + 提取现金流');
console.log('-'.repeat(100));
const totalWD = withdrawals.reduce((sum, w) => sum + w.amount, 0);
const cvWD_Adjusted = (cvNoWD_Base1_5M / 10) - totalWD;
console.log(`无提取CV/10: ${(cvNoWD_Base1_5M / 10).toLocaleString()}`);
console.log(`累计提取: ${totalWD.toLocaleString()}`);
console.log(`调整后CV: ${cvWD_Adjusted.toLocaleString()}`);

const cfWD2 = new Array(21).fill(0);
premiums.forEach((p, i) => cfWD2[i + 1] = p);
withdrawals.forEach(w => cfWD2[w.year] += w.amount);
cfWD2[20] += cvWD_Adjusted;
const irrWD2 = calcIRR(cfWD2);
console.log(`\nIRR: ${irrWD2.toFixed(2)}%`);
console.log(`官方: 6.36%`);
console.log(`差异: ${(irrWD2 - 6.36).toFixed(2)}%`);

console.log('\n' + '='.repeat(100));
console.log('【结论】');
console.log('='.repeat(100));

const diff1 = Math.abs(irrWD - 6.36);
const diff2 = Math.abs(irrWD2 - 6.36);

if (diff1 < 0.5) {
    console.log(`✅ 方法1（提取后CV/10）接近，差异${diff1.toFixed(2)}%`);
} else if (diff2 < 0.5) {
    console.log(`✅ 方法2（无提取CV/10 - 累计提取）接近，差异${diff2.toFixed(2)}%`);
} else {
    console.log(`❌ 两种方法都不够接近，最接近的差异${Math.min(diff1, diff2).toFixed(2)}%`);
}

console.log('\n' + '='.repeat(100));
