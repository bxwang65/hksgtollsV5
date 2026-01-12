/**
 * 测试52016方案第19年的CV修复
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

console.log('测试52016方案第19年CV修复\n');
console.log('='.repeat(80));

const plan = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: '52016'
    }
});

const cv19 = plan.calculateCashValue(19);
const cv20 = plan.calculateCashValue(20);
const wd20 = plan.getWithdrawalAmount(20);

console.log('52016方案（30,000年缴，5年缴费）：');
console.log(`  第19年CV: ${cv19.toLocaleString()}`);
console.log(`  第20年CV: ${cv20.toLocaleString()}`);
console.log(`  第20年提取: ${wd20.toLocaleString()}`);
console.log('');

const planNoWD = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: { enable: false }
});

const cv19_none = planNoWD.calculateCashValue(19);
const cv20_none = planNoWD.calculateCashValue(20);

console.log('不提取方案（30,000年缴，5年缴费）：');
console.log(`  第19年CV: ${cv19_none.toLocaleString()}`);
console.log(`  第20年CV: ${cv20_none.toLocaleString()}`);
console.log('');

console.log('对比：');
console.log(`  第19年CV差异: ${(cv19_none - cv19).toLocaleString()}`);
console.log(`  第20年CV差异: ${(cv20_none - cv20).toLocaleString()}`);
console.log('');

console.log('验证：');
if (cv19 === cv19_none) {
    console.log('  ✅ 第19年CV正确！52016第19年 = 不提取第19年');
} else {
    console.log(`  ❌ 第19年CV错误！差异: ${Math.abs(cv19_none - cv19).toLocaleString()}`);
}

if (cv20 !== cv20_none) {
    console.log('  ✅ 第20年CV正确！52016第20年 ≠ 不提取第20年（因为开始提取）');
} else {
    console.log('  ❌ 第20年CV错误！应该因为提取而不同');
}

console.log('\n友商数据参考：');
console.log('  第19年CV: 378,278');
console.log('  第20年CV: 392,392');
console.log('');
console.log('当前结果：');
console.log(`  第19年CV: ${cv19.toLocaleString()} ${cv19 === 378270 ? '✅' : '❌'}`);
console.log(`  第20年CV: ${cv20.toLocaleString()} ${cv20 === 392392 ? '✅' : '❌'}`);
