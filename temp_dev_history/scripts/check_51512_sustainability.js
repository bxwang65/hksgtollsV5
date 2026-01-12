/**
 * 检查51512方案的可持续性
 * 51512：第15年提取12%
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
        schemeType: '51512'
    }
});

console.log('='.repeat(140));
console.log('51512方案可持续性分析（第15年提取12%）');
console.log('='.repeat(140));

console.log('\n【关键年份数据】');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 提取后CV | 累计提取 | 累计提取比例 | CV降低');
console.log('-'.repeat(140));

for (const year of [15, 20, 25, 30, 40, 50, 100]) {
    const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
    const cv = plan.calculateCashValue(year);
    const wd = plan.getWithdrawalAmount(year);

    if (year < 15) {
        console.log(`第${year}年 | ${noneCV?.toLocaleString()} | ${cv?.toLocaleString()} | 0 | 0% | -`);
        continue;
    }

    const yearsOfWD = year - 15 + 1;
    const totalWD = wd * yearsOfWD;
    const totalWDRatio = (totalWD / noneCV * 100).toFixed(1);
    const reduction = ((noneCV - cv) / noneCV * 100).toFixed(1);

    console.log(`第${year}年 | ${noneCV.toLocaleString()} | ${cv.toLocaleString()} | ${totalWD.toLocaleString()} | ${totalWDRatio}% | ${reduction}%`);
}

console.log('\n【结论】');
console.log('-'.repeat(140));
console.log('51512是官方预设方案，应该是可持续的');
console.log('观察它的累计提取比例和CV剩余比例的关系');
