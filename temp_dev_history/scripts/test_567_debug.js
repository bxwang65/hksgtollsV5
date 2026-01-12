/**
 * Debug 567 scheme
 */

const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');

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

vm.runInNewContext(code, context);

const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

const plan = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: { enable: true, schemeType: '567' }
});

const year = 10;
const cv = plan.calculateCashValue(year);
const wd = plan.getWithdrawalAmount(year);

const totalPremium = 30000 * 5;
const schemeRate = 0.07;
const expectedWd = totalPremium * schemeRate;

console.log('===== 567方案调试 =====');
console.log('总保费:', totalPremium);
console.log('方案比例:', schemeRate);
console.log('预期提取:', expectedWd, '(type:', typeof expectedWd, ')');
console.log('实际提取:', wd, '(type:', typeof wd, ')');
console.log('是否相等:', wd === expectedWd);
console.log('差额:', wd - expectedWd);
console.log('提取参数:', plan.withdrawalParams);
