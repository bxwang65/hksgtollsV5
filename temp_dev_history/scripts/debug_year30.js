/**
 * 调试：检查第30年的计算逻辑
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

const plan = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: 'custom',
        startYear: 6,
        withdrawalRate: 0.17
    }
});

console.log('调试第30年数据：');
console.log('-'.repeat(100));

const year = 30;
const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
const cv = plan.calculateCashValue(year);
const wd = plan.getWithdrawalAmount(year);
const yearsOfWD = year - 6 + 1;
const totalWD = wd * yearsOfWD;
const totalWDRatio = totalWD / noneCV;

console.log(`无提取CV: ${noneCV.toLocaleString()}`);
console.log(`提取后CV: ${cv.toLocaleString()}`);
console.log(`年提取金额: ${wd.toLocaleString()}`);
console.log(`累计提取年数: ${yearsOfWD}`);
console.log(`累计提取金额: ${totalWD.toLocaleString()}`);
console.log(`累计提取比例: ${(totalWDRatio * 100).toFixed(1)}%`);
console.log('');
console.log(`检查累计提取 > 80%: ${totalWDRatio > 0.8 ? '是' : '否'}`);
console.log(`检查累计提取 > 50%: ${totalWDRatio > 0.5 ? '是' : '否'}`);
