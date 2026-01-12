/**
 * IRR下降问题诊断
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

const plan567 = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: { enable: true, schemeType: '567' }
});

console.log('567方案第23-26年详细分析：');
console.log('-'.repeat(100));

for (let y = 22; y <= 27; y++) {
    const cv = plan567.calculateCashValue(y);
    const irr = plan567.calculateIRR(y);

    console.log(`\n第${y}年：`);
    console.log(`  CV: ${cv.toLocaleString()}`);
    console.log(`  IRR: ${irr ? irr.toFixed(4) + '%' : 'N/A'}`);

    // 手动计算NPV，验证IRR
    if (irr) {
        const rate = irr / 100;
        let npv = 0;

        // 前5年保费
        for (let t = 0; t < 5; t++) {
            npv += -30000 / Math.pow(1 + rate, t);
        }

        // 第y年CV
        npv += cv / Math.pow(1 + rate, y);

        console.log(`  NPV@IRR: ${npv.toFixed(2)} (应该接近0)`);
    }
}

console.log('\n\n分析：');
console.log('如果CV在增长但IRR不变或下降，可能原因：');
console.log('1. CV增长幅度不足以抵消时间价值');
console.log('2. IRR计算精度问题（四舍五入）');
console.log('3. Newton-Raphson初始值不合适');
console.log('4. 官方数据本身的问题');
