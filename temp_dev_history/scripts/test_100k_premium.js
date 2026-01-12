/**
 * 测试友商截图的保费规模（100,000年缴推测）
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

console.log('测试不同保费规模下的52016方案第19年CV\n');
console.log('='.repeat(80));

const premiums = [30000, 50000, 100000];

for (const annual of premiums) {
    const plan = new Plan({
        insuredAge: 0,
        annualPremium: annual,
        paymentYears: 5,
        withdrawalParams: {
            enable: true,
            schemeType: '52016'
        }
    });

    const cv19 = plan.calculateCashValue(19);
    const cv20 = plan.calculateCashValue(20);

    console.log(`\n${annual.toLocaleString()}/年 × 5年 = ${(annual * 5).toLocaleString()}总保费：`);
    console.log(`  第19年CV: ${cv19.toLocaleString()}`);
    console.log(`  第20年CV: ${cv20.toLocaleString()}`);
}

console.log('\n\n友商截图数据参考：');
console.log('  第19年CV: 361,764');
console.log('  第20年CV: 392,392');
console.log('  第20年提取: 24,000 (推算总保费150,000)');
console.log('\n如果友商用的是不同保费规模，第19年CV会按比例缩放。');
