/**
 * 调试IRR计算 - 查看现金流细节
 */

const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');
const dataCode = fs.readFileSync('./js/axa_official_data_v5.js', 'utf8');

const context = {
    console: console, Math: Math, Array: Array, Object: Object,
    String: String, Number: Number, isNaN: isNaN, isFinite: isFinite, window: {}
};

vm.runInNewContext(dataCode, context);
vm.runInNewContext(code, context);
const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(100));
console.log('调试567方案 IRR计算（第20年）');
console.log('='.repeat(100));

const plan = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: '567'
    }
});

const year = 20;
const cv = plan.calculateCashValue(year);
const irr = plan.calculateIRR(year);

console.log(`\n【第${year}年结果】`);
console.log(`CV: ${cv.toLocaleString()}`);
console.log(`IRR: ${irr ? irr.toFixed(2) + '%' : 'null'}`);
console.log(`官方IRR: 6.36%`);
console.log(`差异: ${irr ? (irr - 6.36).toFixed(2) + '%' : 'N/A'}`);

console.log('\n' + '='.repeat(100));
console.log('【现金流明细】');
console.log('='.repeat(100));

console.log('\n保费现金流（负数）:');
for (let t = 0; t < plan.paymentYears; t++) {
    const cf = plan.promotionSummary.cashFlow[t];
    console.log(`  第${t}年: ${cf.toLocaleString()}`);
}

console.log('\n提取现金流（正数）:');
for (let t = plan.withdrawalParams.startYear; t <= year; t++) {
    const wd = plan.getWithdrawalAmount(t);
    console.log(`  第${t}年: ${wd.toLocaleString()}`);
}

console.log('\n期末退保价值（正数）:');
console.log(`  第${year}年: ${cv.toLocaleString()}`);

console.log('\n' + '='.repeat(100));
console.log('【验证】提取金额是否正确');
console.log('='.repeat(100));

const expectedWD = Math.round(plan.totalPremium * 0.07); // 567方案是7%
const actualWD = plan.getWithdrawalAmount(year);

console.log(`总保费: ${plan.totalPremium.toLocaleString()}`);
console.log(`提取比例: 7%`);
console.log(`预期提取金额: ${expectedWD.toLocaleString()}`);
console.log(`实际提取金额: ${actualWD.toLocaleString()}`);
console.log(`匹配: ${expectedWD === actualWD ? '✅' : '❌'}`);

console.log('\n' + '='.repeat(100));
