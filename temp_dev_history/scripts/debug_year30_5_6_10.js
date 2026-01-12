/**
 * 调试：第6年提取10%的第16年和第30年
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
        withdrawalRate: 0.10
    }
});

console.log('调试第6年提取10%方案：');
console.log('-'.repeat(100));

for (const year of [16, 25, 30]) {
    console.log(`\n第${year}年：`);
    console.log('-'.repeat(100));

    const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
    const cv = plan.calculateCashValue(year);
    const wd = plan.getWithdrawalAmount(year);
    const yearsOfWD = year - 6 + 1;
    const totalWD = wd * yearsOfWD;
    const totalWDRatio = totalWD / noneCV;

    console.log(`无提取CV: ${noneCV.toLocaleString()}`);
    console.log(`提取后CV: ${cv.toLocaleString()}`);
    console.log(`年提取: ${wd.toLocaleString()}`);
    console.log(`累计提取年数: ${yearsOfWD}`);
    console.log(`累计提取: ${totalWD.toLocaleString()}`);
    console.log(`累计提取比例: ${(totalWDRatio * 100).toFixed(1)}%`);
    console.log(``);
    console.log(`检查 totalWDRatio > 0.5: ${totalWDRatio > 0.5}`);
    console.log(`检查 totalWDRatio > 0.35: ${totalWDRatio > 0.35}`);

    if (totalWDRatio > 0.35) {
        const excess = (totalWDRatio - 0.35) / 0.15;
        const cvRatio = 0.3 * Math.pow(1 - excess, 2);
        const expectedCV = Math.round(noneCV * cvRatio);
        console.log(`  excess = ${excess.toFixed(3)}`);
        console.log(`  cvRatio = ${cvRatio.toFixed(3)}`);
        console.log(`  预期CV = ${expectedCV.toLocaleString()}`);
        console.log(`  实际CV = ${cv.toLocaleString()}`);
        console.log(`  匹配? ${expectedCV === cv ? '是' : '否'}`);
    }
}
