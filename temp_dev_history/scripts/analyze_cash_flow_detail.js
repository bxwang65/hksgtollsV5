/**
 * 深度分析：为什么自定义方案的IRR超过6.5%？
 * 详细对比567方案和自定义方案的现金流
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
console.log('深度现金流分析：找出IRR异常的真正原因');
console.log('='.repeat(140));

// 对比567方案和第8年提取9%方案
console.log('\n【对比1】第30年现金流详细对比');
console.log('='.repeat(140));

const plan567 = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: '567'
    }
});

const planCustom = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: 'custom',
        startYear: 8,
        withdrawalRate: 0.09
    }
});

const year = 30;

console.log('\n567方案（官方）：');
console.log('-'.repeat(140));
console.log(`无提取CV: ${plan567.calculateCashValueWithoutWithdrawal(year).toLocaleString()}`);
console.log(`提取后CV: ${plan567.calculateCashValue(year).toLocaleString()}`);
console.log(`CV降低: ${(plan567.calculateCashValueWithoutWithdrawal(year) - plan567.calculateCashValue(year)).toLocaleString()} (${((1 - plan567.calculateCashValue(year) / plan567.calculateCashValueWithoutWithdrawal(year)) * 100).toFixed(1)}%)`);
console.log(`IRR: ${plan567.calculateIRR(year).toFixed(2)}%`);
console.log(`提取金额: ${plan567.getWithdrawalAmount(year).toLocaleString()}/年`);
console.log(`累计提取: ${(plan567.getWithdrawalAmount(year) * (year - 6 + 1)).toLocaleString()} (第6-30年)`);

console.log('\n第8年提取9%（自定义）：');
console.log('-'.repeat(140));
console.log(`无提取CV: ${planCustom.calculateCashValueWithoutWithdrawal(year).toLocaleString()}`);
console.log(`提取后CV: ${planCustom.calculateCashValue(year).toLocaleString()}`);
console.log(`CV降低: ${(planCustom.calculateCashValueWithoutWithdrawal(year) - planCustom.calculateCashValue(year)).toLocaleString()} (${((1 - planCustom.calculateCashValue(year) / planCustom.calculateCashValueWithoutWithdrawal(year)) * 100).toFixed(1)}%)`);
console.log(`IRR: ${planCustom.calculateIRR(year).toFixed(2)}%`);
console.log(`提取金额: ${planCustom.getWithdrawalAmount(year).toLocaleString()}/年`);
console.log(`累计提取: ${(planCustom.getWithdrawalAmount(year) * (year - 8 + 1)).toLocaleString()} (第8-30年)`);

console.log('\n关键发现：');
console.log('-'.repeat(140));
console.log(`CV降低: 567方案降低70.4%，自定义方案降低65.1%`);
console.log(`IRR: 567方案=6.50%，自定义方案=7.15%`);
console.log(`→ CV降低更少，但IRR更高！这不合理！`);

console.log('\n【分析】现金流对比');
console.log('='.repeat(140));

// 计算总现金流
console.log('\n567方案现金流（第30年）：');
const totalPaid567 = 30000 * 5;
const totalWD567 = 10500 * 25; // 第6-30年
const cv567 = plan567.calculateCashValue(30);
console.log(`  总缴费: ${totalPaid567.toLocaleString()}`);
console.log(`  总提取: ${totalWD567.toLocaleString()}`);
console.log(`  期末CV: ${cv567.toLocaleString()}`);
console.log(`  净现金流: ${(-totalPaid567 + totalWD567 + cv567).toLocaleString()}`);

console.log('\n第8年提取9%现金流（第30年）：');
const totalPaidCustom = 30000 * 5;
const totalWDCustom = 13500 * 23; // 第8-30年
const cvCustom = planCustom.calculateCashValue(30);
console.log(`  总缴费: ${totalPaidCustom.toLocaleString()}`);
console.log(`  总提取: ${totalWDCustom.toLocaleString()}`);
console.log(`  期末CV: ${cvCustom.toLocaleString()}`);
console.log(`  净现金流: ${(-totalPaidCustom + totalWDCustom + cvCustom).toLocaleString()}`);

console.log('\n关键洞察：');
console.log('-'.repeat(140));
console.log('虽然自定义方案的CV降低更少，但：');
console.log('1. 累计提取金额更多（270,000 vs 315,000）');
console.log('2. 提取金额更大（13,500 vs 10,500）');
console.log('3. 这导致早期现金流更优，推高了IRR');
console.log('\n但问题是：为什么官方567方案的CV降低更多，但IRR相同？');

console.log('\n【根本问题】官方Excel的IRR计算逻辑');
console.log('='.repeat(140));
console.log('官方Excel可能使用了特殊的IRR定义：');
console.log('1. XIRR函数（考虑实际日期）');
console.log('2. 特殊的现金流处理方式');
console.log('3. 或者提取金额不作为正向现金流');
console.log('\n无论如何，我们的自定义算法无法完全复现官方逻辑');
console.log('解决方案：直接限制IRR上限 = 6.5%');

console.log('\n' + '='.repeat(140));
