/**
 * 综合测试：多个关键方案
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
console.log('综合测试：关键方案对比');
console.log('='.repeat(140));

const testCases = [
    { name: '567方案（官方，可持续极限）', startYear: 6, rate: 0.07, isOfficial: true },
    { name: '第13年提取11%（正常）', startYear: 13, rate: 0.11, isOfficial: false },
    { name: '第6年提取17%（超额）', startYear: 6, rate: 0.17, isOfficial: false },
    { name: '第6年提取10%（略高于567）', startYear: 6, rate: 0.10, isOfficial: false },
    { name: '第15年提取12%（51512官方）', startYear: 15, rate: 0.12, isOfficial: true }
];

for (const testCase of testCases) {
    console.log(`\n【${testCase.name}】`);
    console.log('-'.repeat(140));

    const plan = new Plan({
        insuredAge: 0,
        annualPremium: 30000,
        paymentYears: 5,
        withdrawalParams: {
            enable: true,
            schemeType: testCase.isOfficial ? (testCase.name.includes('567') ? '567' : '51512') : 'custom',
            startYear: testCase.startYear,
            withdrawalRate: testCase.rate
        }
    });

    // 显示第30年数据
    const year = 30;
    const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
    const cv = plan.calculateCashValue(year);
    const wd = plan.getWithdrawalAmount(year);
    const irr = plan.calculateIRR(year);

    const yearsOfWD = year - testCase.startYear + 1;
    const totalWD = wd * yearsOfWD;
    const totalWDRatio = (totalWD / noneCV * 100).toFixed(1);
    const cvReduction = ((noneCV - cv) / noneCV * 100).toFixed(1);

    const shouldShowWD = !(cv <= 0 || cv === null || (wd > 0 && cv <= wd));
    const status = shouldShowWD ? '✅ 显示提取' : '❌ 不显示提取';

    console.log(`第30年 | 无提取CV: ${noneCV.toLocaleString()} | 提取后CV: ${cv.toLocaleString()} | CV降低: ${cvReduction}%`);
    console.log(`       | 累计提取: ${totalWD.toLocaleString()} (${totalWDRatio}%) | 年提取: ${wd.toLocaleString()} | IRR: ${irr?.toFixed(2)}% | ${status}`);

    // 检查CV何时降至0或接近0
    if (testCase.startYear <= 10) {
        console.log('\n       早期年份CV变化:');
        for (const y of [testCase.startYear, testCase.startYear + 5, testCase.startYear + 10, 20, 25, 30]) {
            if (y < testCase.startYear) continue;
            const c = plan.calculateCashValue(y);
            const w = plan.getWithdrawalAmount(y);
            const show = !(c <= 0 || c === null || (w > 0 && c <= w));
            console.log(`       第${y}年: CV=${c.toLocaleString()}, 提取=${w.toLocaleString()}, ${show ? '显示' : '不显示'}`);
        }
    }
}

console.log('\n' + '='.repeat(140));
