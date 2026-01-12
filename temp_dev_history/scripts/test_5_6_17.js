/**
 * 测试超额提取：5/6/17（第6年提取17%）
 * 预期：应该在第几年后保单价值归零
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
console.log('测试超额提取：5/6/17（第6年提取17%）');
console.log('预期：保单价值应该在某一年后归零');
console.log('='.repeat(140));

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

console.log('\n【方案参数】');
console.log('-'.repeat(140));
console.log(`总保费: ${plan.totalPremium.toLocaleString()}`);
console.log(`提取开始年份: 第${plan.withdrawalParams.startYear}年`);
console.log(`提取比例: 17%`);
console.log(`年提取金额: ${plan.getWithdrawalAmount(6).toLocaleString()}`);

console.log('\n【关键年份数据】');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 提取后CV | 累计提取 | 累计提取比例 | CV降低 | 是否显示提取');
console.log('-'.repeat(140));

for (const year of [6, 7, 8, 9, 10, 12, 15, 20, 25, 30]) {
    const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
    const cv = plan.calculateCashValue(year);
    const wd = plan.getWithdrawalAmount(year);
    const yearsOfWD = year - 6 + 1;
    const totalWD = wd * yearsOfWD;
    const totalWDRatio = (totalWD / noneCV * 100).toFixed(1);
    const reduction = ((noneCV - cv) / noneCV * 100).toFixed(1);

    const shouldShow = !(cv <= 0 || cv === null || (wd > 0 && cv <= wd));
    const status = shouldShow ? '✅ 显示' : '❌ 不显示';

    console.log(`第${year}年 | ${noneCV.toLocaleString()} | ${cv.toLocaleString()} | ${totalWD.toLocaleString()} | ${totalWDRatio}% | ${reduction}% | ${status}`);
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

for (const year of [6, 10, 15, 20, 25, 30]) {
    const noneCV = plan567.calculateCashValueWithoutWithdrawal(year);
    const cv = plan567.calculateCashValue(year);
    const wd = plan567.getWithdrawalAmount(year);
    const yearsOfWD = year - 6 + 1;
    const totalWD = wd * yearsOfWD;
    const totalWDRatio = (totalWD / noneCV * 100).toFixed(1);
    const reduction = ((noneCV - cv) / noneCV * 100).toFixed(1);

    console.log(`第${year}年 | ${noneCV.toLocaleString()} | ${cv.toLocaleString()} | ${totalWD.toLocaleString()} | ${totalWDRatio}% | ${reduction}%`);
}

console.log('\n【表格数据：5/6/17方案（前15年）】');
console.log('-'.repeat(140));
console.log('年份 | 年龄 | 已缴保费 | 预期CV | 提取金额 | IRR');
console.log('-'.repeat(140));

const table = plan.generateDataTable(1);
for (let i = 0; i < Math.min(15, table.length); i++) {
    const row = table[i];
    const withdrawalStr = row.withdrawal ? row.withdrawal.toLocaleString() : '-';
    const irrStr = row.irr ? row.irr.toFixed(2) + '%' : '-';

    console.log(`第${row.year}年 | ${row.age}岁 | ${row.paid.toLocaleString()} | ${row.expectedCV?.toLocaleString()} | ${withdrawalStr} | ${irrStr}`);
}

console.log('\n' + '='.repeat(140));
console.log('✅ 测试完成');
console.log('='.repeat(140));
