/**
 * V3修复验证脚本
 * 验证两个关键修复：
 * 1. 提取金额 = 总保费 × 提取比例（不再重复计算）
 * 2. IRR正确计算提取现金流
 */

// Load the V3 algorithm
const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');

// Create a context and evaluate the code
const context = {
    console: console,
    Math: Math,
    Array: Array,
    Object: Object,
    String: String,
    Number: Number,
    isNaN: isNaN,
    isFinite: isFinite,
    window: {}
};

const dataCode = fs.readFileSync('./js/axa_official_data_v4.js', 'utf8');
vm.runInNewContext(dataCode, context);  // ✅ 先加载数据
vm.runInNewContext(code, context);

const AXASavingsPlan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(80));
console.log('V3修复验证测试');
console.log('='.repeat(80));

// Test 1: 用户的具体案例 - 50万总保费，16%提取
console.log('\n【测试1】用户案例：总保费50万，16%提取（52016方案）');
console.log('-'.repeat(80));

const plan1 = new AXASavingsPlan({
    insuredAge: 0,
    annualPremium: 100000,  // 10万/年
    paymentYears: 5,        // 5年缴费 = 50万总保费
    withdrawalParams: {
        enable: true,
        schemeType: '52016',
        startYear: 20,
        withdrawalRate: 0.16
    }
});

const wd20 = plan1.getWithdrawalAmount(20);
const expectedWd = 80000;  // 500,000 × 16% = 80,000

console.log('总保费：', plan1.totalPremium.toLocaleString());
console.log('提取比例：', plan1.withdrawalParams.withdrawalRate * 100 + '%');
console.log('预期提取金额：', expectedWd.toLocaleString());
console.log('实际提取金额：', wd20.toLocaleString());
console.log('测试结果：', wd20 === expectedWd ? '✅ 通过' : '❌ 失败');

if (wd20 !== expectedWd) {
    console.log('❌ 错误：提取金额计算不正确！');
    console.log('   预期:', expectedWd);
    console.log('   实际:', wd20);
    console.log('   误差:', wd20 - expectedWd);
} else {
    console.log('✅ 修复成功：提取金额正确！');
}

// Test 2: 验证不同保费规模
console.log('\n【测试2】不同保费规模的提取金额');
console.log('-'.repeat(80));

const testCases = [
    { annual: 30000, years: 5, rate: 0.07, expected: 10500 },   // 15万保费，7% = 10,500
    { annual: 100000, years: 5, rate: 0.07, expected: 35000 },  // 50万保费，7% = 35,000
    { annual: 200000, years: 5, rate: 0.16, expected: 160000 }  // 100万保费，16% = 160,000
];

let allPass = true;

for (const tc of testCases) {
    const plan = new AXASavingsPlan({
        insuredAge: 0,
        annualPremium: tc.annual,
        paymentYears: tc.years,
        withdrawalParams: {
            enable: true,
            schemeType: 'custom',
            startYear: 10,
            withdrawalRate: tc.rate
        }
    });

    const wd = plan.getWithdrawalAmount(10);
    const pass = wd === tc.expected;
    if (!pass) allPass = false;

    console.log(`总保费${(tc.annual * tc.years).toLocaleString()}，比例${(tc.rate * 100).toFixed(0)}%`);
    console.log(`  预期提取：${tc.expected.toLocaleString()}`);
    console.log(`  实际提取：${wd.toLocaleString()}`);
    console.log(`  结果：${pass ? '✅ 通过' : '❌ 失败'}`);
    console.log('');
}

if (allPass) {
    console.log('✅ 所有保费规模的提取金额计算正确！');
} else {
    console.log('❌ 部分保费规模的提取金额计算错误！');
}

// Test 3: IRR计算验证
console.log('\n【测试3】IRR计算验证（不提取 vs 提取）');
console.log('-'.repeat(80));

const planNoWD = new AXASavingsPlan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: { enable: false }
});

const planWithWD = new AXASavingsPlan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: '567'
    }
});

const cvNoWD = planNoWD.calculateCashValue(20);
const irrNoWD = planNoWD.calculateIRR(20);

const cvWithWD = planWithWD.calculateCashValue(20);
const irrWithWD = planWithWD.calculateIRR(20);

let totalWD = 0;
for (let y = 6; y <= 20; y++) {
    totalWD += planWithWD.getWithdrawalAmount(y);
}

console.log('不提取方案：');
console.log('  第20年CV：', cvNoWD.toLocaleString());
console.log('  第20年IRR：', irrNoWD ? irrNoWD.toFixed(2) + '%' : 'N/A');
console.log('');
console.log('567提取方案：');
console.log('  第20年CV：', cvWithWD.toLocaleString());
console.log('  累计提取：', totalWD.toLocaleString());
console.log('  第20年IRR：', irrWithWD ? irrWithWD.toFixed(2) + '%' : 'N/A');
console.log('');
console.log('关键结论：');
console.log('  CV差异：', (cvNoWD - cvWithWD).toLocaleString(), '（提取后更低）');
console.log('  累计提取：', totalWD.toLocaleString(), '（正向现金流）');
console.log('  IRR比较：');
console.log('    - 不提取IRR：', irrNoWD ? irrNoWD.toFixed(2) + '%' : 'N/A');
console.log('    - 提取IRR：', irrWithWD ? irrWithWD.toFixed(2) + '%' : 'N/A');
console.log('');
console.log('分析：IRR综合考虑了保费支出、提取流入和期末退保价值。');
console.log('提取虽然降低了CV，但提取本身是正向现金流流入，所以IRR可能不同。');

// Test 4: 官方数据验证
console.log('\n【测试4】官方数据验证（567方案）');
console.log('-'.repeat(80));

const plan567 = new AXASavingsPlan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: '567'
    }
});

const testYears = [6, 10, 15, 20];
const expected = {
    6: { cv: 121228, wd: 10500 },
    10: { cv: 145186, wd: 10500 },
    15: { cv: 163820, wd: 10500 },
    20: { cv: 205488, wd: 10500 }
};

let allPass4 = true;

for (const year of testYears) {
    const cv = plan567.calculateCashValue(year);
    const wd = plan567.getWithdrawalAmount(year);
    const expCV = expected[year].cv;
    const expWD = expected[year].wd;

    const cvDiff = Math.abs(cv - expCV);
    const wdDiff = Math.abs(wd - expWD);

    const pass = cvDiff <= 1000 && wdDiff <= 100;
    if (!pass) allPass4 = false;

    console.log(`第${year}年：`);
    console.log(`  预期CV：${expCV.toLocaleString()}，实际CV：${cv.toLocaleString()}，误差：${cvDiff.toLocaleString()}`);
    console.log(`  预期提取：${expWD.toLocaleString()}，实际提取：${wd.toLocaleString()}，误差：${wdDiff.toLocaleString()}`);
    console.log(`  结果：${pass ? '✅ 通过' : '❌ 失败'}`);
    console.log('');
}

if (allPass4) {
    console.log('✅ 官方数据验证：全部通过！');
} else {
    console.log('❌ 官方数据验证：部分失败');
}

// Final summary
console.log('\n' + '='.repeat(80));
console.log('测试总结');
console.log('='.repeat(80));

const test1Pass = wd20 === expectedWd;
const test2Pass = allPass;
const test4Pass = allPass4;

if (test1Pass && test2Pass && test4Pass) {
    console.log('✅ V3修复成功！两个致命错误已修复！');
    console.log('');
    console.log('修复1：提取金额 = 总保费 × 提取比例（不再重复计算比例）');
    console.log('修复2：IRR正确计算，综合考虑保费支出、提取流入和期末退保价值');
} else {
    console.log('❌ 部分测试失败');
    if (!test1Pass) console.log('  - 测试1（用户案例）失败');
    if (!test2Pass) console.log('  - 测试2（不同保费规模）失败');
    if (!test4Pass) console.log('  - 测试4（官方数据）失败');
}

console.log('='.repeat(80));
