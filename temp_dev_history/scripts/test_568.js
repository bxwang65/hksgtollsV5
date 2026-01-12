/**
 * 测试568方案（第6年提取8%）
 * 预期：不能持续提取到138年，应该在某个年份CV归零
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
console.log('测试568方案（第6年提取8%）');
console.log('预期：不能持续到138年，应该在某年CV归零');
console.log('='.repeat(140));

const plan = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: 'custom',
        startYear: 6,
        withdrawalRate: 0.08
    }
});

console.log('\n【方案参数】');
console.log('-'.repeat(140));
console.log(`总保费: ${plan.totalPremium.toLocaleString()}`);
console.log(`提取开始年份: 第6年`);
console.log(`提取比例: 8%`);
console.log(`年提取金额: ${plan.getWithdrawalAmount(6).toLocaleString()}`);

console.log('\n【关键年份数据】');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 提取后CV | 年提取 | 累计提取 | 累计提取比例 | CV降低 | 应否显示提取');
console.log('-'.repeat(140));

const testYears = [6, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 138];

for (const year of testYears) {
    const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
    const cv = plan.calculateCashValue(year);
    const wd = plan.getWithdrawalAmount(year);

    if (year < 6) {
        console.log(`第${year}年 | ${noneCV?.toLocaleString()} | ${cv?.toLocaleString()} | - | - | - | - | -`);
        continue;
    }

    const yearsOfWD = year - 6 + 1;
    const totalWD = wd * yearsOfWD;
    const totalWDRatio = (totalWD / noneCV * 100).toFixed(1);
    const reduction = ((noneCV - cv) / noneCV * 100).toFixed(1);

    const shouldShow = !(cv <= 0 || cv === null || (wd > 0 && cv <= wd));
    const status = shouldShow ? '✅ 显示' : '❌ 不显示';

    console.log(`第${year}年 | ${noneCV.toLocaleString()} | ${cv.toLocaleString()} | ${wd.toLocaleString()} | ${totalWD.toLocaleString()} | ${totalWDRatio}% | ${reduction}% | ${status}`);
}

console.log('\n【对比：567方案（可持续极限）】');
console.log('-'.repeat(140));

const plan567 = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: '567'
    }
});

console.log('\n年份 | 无提取CV | 提取后CV | 累计提取 | 累计提取比例 | CV降低');
console.log('-'.repeat(140));

for (const year of [6, 10, 15, 20, 25, 30, 50, 100]) {
    const noneCV = plan567.calculateCashValueWithoutWithdrawal(year);
    const cv = plan567.calculateCashValue(year);
    const wd = plan567.getWithdrawalAmount(year);

    if (year < 6) {
        continue;
    }

    const yearsOfWD = year - 6 + 1;
    const totalWD = wd * yearsOfWD;
    const totalWDRatio = (totalWD / noneCV * 100).toFixed(1);
    const reduction = ((noneCV - cv) / noneCV * 100).toFixed(1);

    console.log(`第${year}年 | ${noneCV.toLocaleString()} | ${cv.toLocaleString()} | ${totalWD.toLocaleString()} | ${totalWDRatio}% | ${reduction}%`);
}

console.log('\n【结论】');
console.log('-'.repeat(140));
console.log('对比567和568的累计提取比例，看看568是否在某一年超过50%导致CV归零');
