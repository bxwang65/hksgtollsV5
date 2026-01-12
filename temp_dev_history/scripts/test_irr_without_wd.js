/**
 * 测试：不包含提取金额的IRR计算
 */

const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');
const dataCode = fs.readFileSync('./js/axa_official_data_v5.js', 'utf8');

const context = {
    console: console, Math: Math, Array: Array, Object: Object,
    String: String, Number: Number, isNaN: isNaN, isFinite: isFinite, window: {}
};

vm.runInNewContext(dataCode, context);
vm.runInNewContext(code, context);
const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(100));
console.log('测试：包含提取 vs 不包含提取的IRR');
console.log('='.repeat(100));

// 创建两个方案：一个有提取，一个没有提取
const planWithWD = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: '567'
    }
});

const planNoWD = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: false
    }
});

const year = 20;

console.log(`\n【第${year}年对比】`);
console.log('-'.repeat(100));

// 有提取方案
const cvWithWD = planWithWD.calculateCashValue(year);
const irrWithWD = planWithWD.calculateIRR(year);

console.log(`\n包含提取的方案：`);
console.log(`  CV: ${cvWithWD.toLocaleString()}`);
console.log(`  IRR: ${irrWithWD ? irrWithWD.toFixed(2) + '%' : 'null'}`);

// 无提取方案
const cvNoWD = planNoWD.calculateCashValue(year);
const irrNoWD = planNoWD.calculateIRR(year);

console.log(`\n不包含提取的方案：`);
console.log(`  CV: ${cvNoWD.toLocaleString()}`);
console.log(`  IRR: ${irrNoWD ? irrNoWD.toFixed(2) + '%' : 'null'}`);

// 手动计算：使用有提取的CV，但不包含提取现金流
console.log('\n' + '='.repeat(100));
console.log('【手动计算】使用有提取的CV，但不包含提取现金流');
console.log('='.repeat(100));

const cv = cvWithWD;
const cashFlows = new Array(year + 1).fill(0);

// 添加缴费期现金流（负数）
for (let t = 0; t < Math.min(year, planWithWD.paymentYears); t++) {
    if (t < planWithWD.promotionSummary.cashFlow.length) {
        cashFlows[t] = planWithWD.promotionSummary.cashFlow[t];
    } else {
        cashFlows[t] = -planWithWD.annualPremium;
    }
}

// ❌ 不添加提取现金流

// 只添加期末退保价值（正数）
cashFlows[year] = cv;

// 计算IRR
function calculateIRRFromCashFlows(flows) {
    let rate = 0.035;
    for (let iter = 0; iter < 1000; iter++) {
        let npv = 0;
        let dnpv = 0;
        for (let t = 0; t < flows.length; t++) {
            const cf = flows[t];
            if (cf !== 0 && !isNaN(cf) && isFinite(cf)) {
                npv += cf / Math.pow(1 + rate, t);
                dnpv -= t * cf / Math.pow(1 + rate, t + 1);
            }
        }
        if (Math.abs(npv) < 0.0001) {
            return rate * 100;
        }
        if (Math.abs(dnpv) < 1e-10) break;
        const newRate = rate - npv / dnpv;
        if (Math.abs(newRate - rate) < 1e-10) break;
        rate = newRate;
    }
    return rate * 100;
}

const manualIRR = calculateIRRFromCashFlows(cashFlows);

console.log(`\n现金流（不含提取）：`);
for (let t = 0; t <= year; t++) {
    if (cashFlows[t] !== 0) {
        console.log(`  第${t}年: ${cashFlows[t].toLocaleString()}`);
    }
}

console.log(`\n手动计算的IRR: ${manualIRR.toFixed(2)}%`);
console.log(`官方提取后IRR: 6.36%`);

console.log('\n' + '='.repeat(100));
console.log('【官方Excel数据对比】');
console.log('='.repeat(100));

const officialData = JSON.parse(fs.readFileSync('./excel_567_correct_columns.json', 'utf8'));
const y20 = officialData.find(d => d.year === 20);

console.log(`第20年官方数据：`);
console.log(`  无提取IRR: ${y20.irrNoWD}`);
console.log(`  提取后IRR: ${y20.irrWD}`);
console.log(`  提取后CV: ${y20.cvWithWD}`);

console.log('\n' + '='.repeat(100));
