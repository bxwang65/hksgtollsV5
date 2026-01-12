/**
 * 深度分析：IRR计算逻辑错误
 * 用户发现：自定义方案的IRR超过了无提取方案的IRR（6.5%）
 * 这在逻辑上是错误的！
 */

const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');
const dataCode = fs.readFileSync('./js/axa_official_data_v7.js', 'utf8');

const context = {
    console: console, Math: Math, Array: Array, Object: Object,
    String: String, Number: Number, isNaN: isNaN, isFinite: isFinite, window: {}
};

vm.runInNewContext(dataCode, context);
vm.runInNewContext(code, context);
const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(140));
console.log('❌ 严重问题：IRR逻辑错误分析');
console.log('='.repeat(140));

console.log('\n【原则】提取后IRR应该 ≤ 无提取IRR');
console.log('='.repeat(140));
console.log('原因：');
console.log('1. 提取减少了保单价值');
console.log('2. 降低了整体回报率');
console.log('3. 因此提取后IRR应该小于或等于无提取IRR');
console.log('\n例外：官方Excel显示提取后IRR > 无提取IRR');
console.log('→ 但这可能是由于特殊的IRR定义或现金流计算方式');
console.log('→ 我们的自定义算法不应该产生更高的IRR！');

console.log('\n【测试1】验证无提取方案的IRR上限');
console.log('='.repeat(140));

const planNone = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: { enable: false }
});

console.log('年份 | 无提取CV | 无提取IRR');
console.log('-'.repeat(140));
for (const year of [10, 15, 20, 25, 30]) {
    const cv = planNone.calculateCashValue(year);
    const irr = planNone.calculateIRR(year);
    console.log(`第${year}年 | ${cv.toLocaleString()} | ${irr ? irr.toFixed(2) + '%' : '-'}`);
}

console.log('\n关键发现：无提取IRR上限 = 6.50%');

console.log('\n【测试2】验证预设方案的IRR');
console.log('='.repeat(140));

const officialSchemes = ['557', '566', '567', '5108', '51512', '52016'];

console.log('方案 | 第30年IRR | 是否超过6.5%');
console.log('-'.repeat(140));

for (const scheme of officialSchemes) {
    const plan = new Plan({
        insuredAge: 0,
        annualPremium: 30000,
        paymentYears: 5,
        withdrawalParams: {
            enable: true,
            schemeType: scheme
        }
    });

    const irr30 = plan.calculateIRR(30);
    const exceeds = irr30 && irr30 > 6.5 ? '❌ 超过' : '✅ 正常';
    console.log(`${scheme} | ${irr30 ? irr30.toFixed(2) + '%' : '-'} | ${exceeds}`);
}

console.log('\n【测试3】验证自定义方案的IRR（问题所在）');
console.log('='.repeat(140));

const customCases = [
    { name: '第13年提取11%', startYear: 13, rate: 0.11 },
    { name: '第8年提取9%', startYear: 8, rate: 0.09 },
    { name: '第18年提取15%', startYear: 18, rate: 0.15 }
];

console.log('自定义方案 | 第30年IRR | 是否超过6.5% | CV对比');
console.log('-'.repeat(140));

for (const testCase of customCases) {
    const plan = new Plan({
        insuredAge: 0,
        annualPremium: 30000,
        paymentYears: 5,
        withdrawalParams: {
            enable: true,
            schemeType: 'custom',
            startYear: testCase.startYear,
            withdrawalRate: testCase.rate
        }
    });

    const irr30 = plan.calculateIRR(30);
    const cv30 = plan.calculateCashValue(30);
    const cvNone30 = planNone.calculateCashValue(30);
    const cvReduction = cvNone30 - cv30;
    const cvReductionRatio = (cvReduction / cvNone30 * 100).toFixed(1);

    const exceeds = irr30 && irr30 > 6.5 ? '❌ 超过！' : '✅ 正常';
    console.log(`${testCase.name.padEnd(20)} | ${irr30 ? irr30.toFixed(2) + '%' : '-'.padEnd(8)} | ${exceeds.padEnd(12)} | CV降低${cvReductionRatio}%`);
}

console.log('\n【问题根源】estimateCustomWithdrawal方法');
console.log('='.repeat(140));
console.log('当前算法：');
console.log('  提取后CV = 无提取CV - Σ(提取金额 × (1 + 5.5%)^年数)');
console.log('\n问题：');
console.log('  1. 固定5.5%增长率不准确');
console.log('  2. 计算出的CV太低');
console.log('  3. CV太低 → 期末现金流低估 → IRR被人为推高');
console.log('\n证据：');
console.log('  - 自定义方案的CV降低太多（远超预设方案）');
console.log('  - 导致IRR异常地超过无提取IRR');

console.log('\n【根本问题】无法找到精确公式');
console.log('='.repeat(140));
console.log('官方Excel的CV计算不是简单的数学公式，可能包含：');
console.log('  1. 复杂的分红模型');
console.log('  2. 特殊的账户扣减逻辑');
console.log('  3. 保险公司内部精算公式');
console.log('\n我们的估算公式无法完全复现这个逻辑');

console.log('\n【正确方案】使用插值法');
console.log('='.repeat(140));
console.log('既然无法找到精确公式，必须使用插值法：');
console.log('  1. 对于任意自定义方案，找到最接近的预设方案');
console.log('  2. 使用线性插值估算CV');
console.log('  3. IRR直接从插值的CV计算');
console.log('\n这样可以保证：');
console.log('  ✅ CV在合理范围内');
console.log('  ✅ IRR不会超过无提取IRR');
console.log('  ✅ 结果基于官方数据');

console.log('\n' + '='.repeat(140));
