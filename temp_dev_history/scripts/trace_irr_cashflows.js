/**
 * 追踪IRR计算的现金流数组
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
console.log('追踪567方案第20年IRR现金流数组');
console.log('='.repeat(100));

const plan = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: {
        enable: true,
        schemeType: '567'
    }
});

// 手动构建现金流数组（复制IRR计算逻辑）
const year = 20;
const cv = plan.calculateCashValue(year);
const cashFlows = new Array(year + 1).fill(0);

// 添加缴费期现金流（负数）
for (let t = 0; t < Math.min(year, plan.paymentYears); t++) {
    if (t < plan.promotionSummary.cashFlow.length) {
        cashFlows[t] = plan.promotionSummary.cashFlow[t];
    } else {
        cashFlows[t] = -plan.annualPremium;
    }
}

// 添加提取现金流（正数）
if (plan.withdrawalParams.enable) {
    for (let t = plan.withdrawalParams.startYear; t <= year; t++) {
        const wd = plan.getWithdrawalAmount(t);
        if (wd > 0) {
            cashFlows[t] = (cashFlows[t] || 0) + wd;
        }
    }
}

// 添加期末退保价值（正数）
cashFlows[year] = (cashFlows[year] || 0) + cv;

console.log('\n【现金流数组】（用于IRR计算）');
console.log('-'.repeat(100));

for (let t = 0; t <= year; t++) {
    if (cashFlows[t] !== 0) {
        console.log(`第${t.toString().padStart(2)}年: ${cashFlows[t].toLocaleString().padStart(15)}  ${cashFlows[t] > 0 ? '流入' : '流出'}`);
    }
}

console.log('\n' + '='.repeat(100));
console.log('【汇总】');
console.log('='.repeat(100));

let totalOutflow = 0;
let totalInflow = 0;

for (let t = 0; t <= year; t++) {
    if (cashFlows[t] < 0) totalOutflow += Math.abs(cashFlows[t]);
    if (cashFlows[t] > 0) totalInflow += cashFlows[t];
}

console.log(`总流出: ${totalOutflow.toLocaleString()}`);
console.log(`总流入: ${totalInflow.toLocaleString()}`);
console.log(`净流入: ${(totalInflow - totalOutflow).toLocaleString()}`);
console.log(`流入/流出比: ${(totalInflow / totalOutflow).toFixed(2)}`);

const irr = plan.calculateIRR(year);
console.log(`\n算法IRR: ${irr ? irr.toFixed(2) + '%' : 'null'}`);
console.log(`官方IRR: 6.36%`);
console.log(`差异: ${irr ? (irr - 6.36).toFixed(2) + '%' : 'N/A'}`);

// 手动计算NPV在不同折现率下的值
console.log('\n' + '='.repeat(100));
console.log('【NPV敏感性分析】');
console.log('='.repeat(100));

for (const rate of [0.03, 0.04, 0.05, 0.06, 0.0636, 0.07]) {
    let npv = 0;
    for (let t = 0; t <= year; t++) {
        npv += cashFlows[t] / Math.pow(1 + rate, t);
    }
    console.log(`折现率 ${(rate * 100).toFixed(2)}%: NPV = ${npv.toLocaleString()}`);
}

console.log('\n' + '='.repeat(100));
