/**
 * 验证IRR逐年提升
 */

const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');
const dataCode = fs.readFileSync('./js/axa_official_data_v4.js', 'utf8');

const context = {
    console: console, Math: Math, Array: Array, Object: Object,
    String: String, Number: Number, isNaN: isNaN, isFinite: isFinite, window: {}
};

vm.runInNewContext(dataCode, context);
vm.runInNewContext(code, context);
const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(100));
console.log('IRR逐年提升验证');
console.log('='.repeat(100));

const schemes = [
    { name: '不提取', params: { enable: false } },
    { name: '567', params: { enable: true, schemeType: '567' } },
    { name: '5108', params: { enable: true, schemeType: '5108' } },
    { name: '52016', params: { enable: true, schemeType: '52016' } }
];

for (const scheme of schemes) {
    console.log(`\n【${scheme.name}】IRR趋势：`);
    console.log('-'.repeat(100));

    const plan = new Plan({
        insuredAge: 0,
        annualPremium: 30000,
        paymentYears: 5,
        withdrawalParams: scheme.params
    });

    let prevIRR = 0;
    let allIncreasing = true;
    const irrData = [];

    for (let y = 10; y <= 30; y++) {
        const irr = plan.calculateIRR(y);
        if (irr !== null) {
            const increasing = irr > prevIRR;
            if (prevIRR > 0 && !increasing) {
                allIncreasing = false;
                console.log(`  ❌ 第${y}年IRR下降：${prevIRR.toFixed(2)}% → ${irr.toFixed(2)}%`);
            }
            prevIRR = irr;

            if (y % 5 === 0 || y === 30) {
                irrData.push({ year: y, irr: irr });
            }
        }
    }

    console.log('\n关键年份IRR：');
    for (const d of irrData) {
        console.log(`  第${d.year}年: ${d.irr.toFixed(2)}%`);
    }

    console.log(`\n结果：${allIncreasing ? '✅ IRR逐年提升' : '❌ IRR未逐年提升'}`);
}

console.log('\n' + '='.repeat(100));
