/**
 * 测试极端提取案例：第5年开始提取100%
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

console.log('='.repeat(120));
console.log('测试极端案例：第5年开始提取100%（年提取150,000）');
console.log('='.repeat(120));

const plan = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: 'custom',
        startYear: 5,
        withdrawalRate: 1.0  // 100%提取
    }
});

console.log('\n【方案参数】');
console.log('-'.repeat(120));
console.log(`总保费: ${plan.totalPremium.toLocaleString()}`);
console.log(`提取开始年份: 第${plan.withdrawalParams.startYear}年`);
console.log(`提取比例: 100%`);
console.log(`年提取金额: ${plan.getWithdrawalAmount(5).toLocaleString()}`);

console.log('\n【关键年份数据】');
console.log('-'.repeat(120));
console.log('年份 | 无提取CV | 提取后CV | CV降低比例 | 年提取金额 | 应该显示提取金额');
console.log('-'.repeat(120));

const table = plan.generateDataTable(1);

for (const year of [4, 5, 6, 7, 10, 15, 20]) {
    const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
    const cv = plan.calculateCashValue(year);
    const wd = plan.getWithdrawalAmount(year);
    const reduction = noneCV > 0 ? ((noneCV - cv) / noneCV * 100).toFixed(1) : 'N/A';

    // 检查是否应该显示提取金额
    const shouldShow = !(cv <= 0 || cv === null || (wd > 0 && cv <= wd));
    const status = shouldShow ? '✅ 显示' : '❌ 不显示';

    console.log(`第${year}年 | ${noneCV?.toLocaleString()} | ${cv?.toLocaleString()} | ${reduction}% | ${wd?.toLocaleString()} | ${status}`);
}

console.log('\n【表格数据（前20年）】');
console.log('-'.repeat(120));
console.log('年份 | 年龄 | 已缴保费 | 预期CV | 提取金额 | 回本倍数 | IRR');
console.log('-'.repeat(120));

for (let i = 0; i < Math.min(20, table.length); i++) {
    const row = table[i];
    const withdrawalStr = row.withdrawal ? row.withdrawal.toLocaleString() : '-';
    const irrStr = row.irr ? row.irr.toFixed(2) + '%' : '-';

    console.log(`第${row.year}年 | ${row.age}岁 | ${row.paid.toLocaleString()} | ${row.expectedCV?.toLocaleString()} | ${withdrawalStr} | ${row.multiple} | ${irrStr}`);
}

console.log('\n' + '='.repeat(120));
console.log('✅ 测试完成');
console.log('='.repeat(120));
