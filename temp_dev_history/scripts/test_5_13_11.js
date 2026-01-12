/**
 * 快速测试：第13年提取11%方案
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

console.log('='.repeat(100));
console.log('测试方案：第13年提取11%（5/13/11）');
console.log('='.repeat(100));

const plan = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: 'custom',
        startYear: 13,
        withdrawalRate: 0.11
    }
});

console.log('\n【方案参数】');
console.log('-'.repeat(100));
console.log(`总保费: ${plan.totalPremium.toLocaleString()}`);
console.log(`提取开始年份: 第${plan.withdrawalParams.startYear}年`);
console.log(`提取比例: ${(plan.withdrawalParams.withdrawalRate * 100).toFixed(0)}%`);
console.log(`年提取金额: ${plan.getWithdrawalAmount(13).toLocaleString()}`);

console.log('\n【第30年结果】');
console.log('-'.repeat(100));
const noneCV30 = plan.calculateCashValueWithoutWithdrawal(30);
const cv30 = plan.calculateCashValue(30);
const irr30 = plan.calculateIRR(30);

console.log(`无提取CV: ${noneCV30.toLocaleString()}`);
console.log(`提取后CV: ${cv30.toLocaleString()}`);
console.log(`CV降低: ${((noneCV30 - cv30) / noneCV30 * 100).toFixed(1)}%`);
console.log(`IRR: ${irr30 ? irr30.toFixed(2) + '%' : 'N/A'}`);

const exceeds = irr30 && irr30 > 6.5 ? '❌ 超过6.5%！' : '✅ 正常（≤6.5%）';
console.log(`状态: ${exceeds}`);

console.log('\n【最接近的3个预设方案】');
console.log('-'.repeat(100));

const closestSchemes = plan.findClosestSchemes(13, 0.11, 3);

console.log('方案 | 开始年份 | 提取比例 | 距离 | 权重 | 第30年CV | CV降低 | IRR');
console.log('-'.repeat(100));

for (const { scheme, distance, schemeData } of closestSchemes) {
    const weight = Math.exp(-distance / 50);
    const cv = plan.getOfficialDataValue(scheme, 30);
    const noneCV = plan.getOfficialDataValue('none', 30);
    const cvReduction = ((noneCV - cv) / noneCV * 100).toFixed(1);
    const irr = schemeData.data[30].irrWD;

    console.log(`${scheme.padEnd(6)} | 第${schemeData.startYear}年 | ${(schemeData.rate * 100).toFixed(0)}% | ${distance.toFixed(1)} | ${weight.toFixed(3)} | ${cv.toLocaleString()} | ${cvReduction}% | ${irr}`);
}

console.log('\n【关键年份对比】');
console.log('-'.repeat(100));
console.log('年份 | 无提取CV | 提取后CV | CV降低比例 | IRR | 年提取金额');
console.log('-'.repeat(100));

for (const year of [10, 13, 15, 20, 25, 30]) {
    const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
    const cv = plan.calculateCashValue(year);
    const irr = plan.calculateIRR(year);
    const wd = plan.getWithdrawalAmount(year);
    const reduction = ((noneCV - cv) / noneCV * 100).toFixed(1);

    console.log(`第${year}年 | ${noneCV.toLocaleString()} | ${cv.toLocaleString()} | ${reduction}% | ${irr ? irr.toFixed(2) + '%' : '-'} | ${wd.toLocaleString()}`);
}

console.log('\n' + '='.repeat(100));
console.log('✅ 测试完成');
console.log('='.repeat(100));
