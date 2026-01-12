/**
 * 详细测试：第6年提取17%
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

console.log('='.repeat(140));
console.log('第6年提取17%详细数据');
console.log('='.repeat(140));

console.log('\n【每年详细数据（第6-20年）】');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 提取后CV | 年提取 | 累计提取 | 累计提取比例 | 应否显示提取');
console.log('-'.repeat(140));

for (let year = 6; year <= 20; year++) {
    const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
    const cv = plan.calculateCashValue(year);
    const wd = plan.getWithdrawalAmount(year);

    const yearsOfWD = year - 6 + 1;
    const totalWD = wd * yearsOfWD;
    const totalWDRatio = (totalWD / noneCV * 100).toFixed(1);

    const shouldShow = !(cv <= 0 || cv === null || (wd > 0 && cv <= wd));
    const status = shouldShow ? '✅ 显示' : '❌ 不显示';

    console.log(`第${year}年 | ${noneCV.toLocaleString()} | ${cv.toLocaleString()} | ${wd.toLocaleString()} | ${totalWD.toLocaleString()} | ${totalWDRatio}% | ${status}`);
}

console.log('\n【表格数据（第6-20年）】');
console.log('-'.repeat(140));
console.log('年份 | 提取金额显示');
console.log('-'.repeat(140));

const table = plan.generateDataTable(1);
for (let i = 5; i < 20; i++) {
    const row = table[i];
    const withdrawalStr = row.withdrawal ? row.withdrawal.toLocaleString() : '-';
    console.log(`第${row.year}年 | ${withdrawalStr}`);
}
