/**
 * 测试假设：官方Excel使用"无提取CV + 提取现金流"来计算提取后IRR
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
console.log('测试假设：提取后IRR的计算方法');
console.log('='.repeat(100));

// 创建两个方案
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

// 获取CV值
const cvWithWD = planWithWD.calculateCashValue(year);
const cvNoWD = planNoWD.calculateCashValue(year);

console.log(`\n【CV对比】第${year}年`);
console.log('-'.repeat(100));
console.log(`有提取CV: ${cvWithWD.toLocaleString()}`);
console.log(`无提取CV: ${cvNoWD.toLocaleString()}`);
console.log(`差异: ${(cvNoWD - cvWithWD).toLocaleString()} (${((cvNoWD - cvWithWD) / cvNoWD * 100).toFixed(1)}%)`);

// 方法1：使用有提取CV + 提取现金流（当前算法）
console.log('\n' + '='.repeat(100));
console.log('【方法1】有提取CV + 提取现金流 = 3.68% ❌');
console.log('='.repeat(100));

// 方法2：使用无提取CV + 提取现金流（假设）
console.log('\n' + '='.repeat(100));
console.log('【方法2】无提取CV + 提取现金流（假设：官方Excel这样做）');
console.log('='.repeat(100));

const cf2 = new Array(year + 1).fill(0);
// 添加保费
for (let t = 0; t < Math.min(year, planWithWD.paymentYears); t++) {
    cf2[t] = planWithWD.promotionSummary.cashFlow[t];
}
// 添加提取
for (let t = planWithWD.withdrawalParams.startYear; t <= year; t++) {
    const wd = planWithWD.getWithdrawalAmount(t);
    cf2[t] = (cf2[t] || 0) + wd;
}
// 添加无提取CV
cf2[year] = (cf2[year] || 0) + cvNoWD;

function calcIRR(cf) {
    let rate = 0.05;
    for (let iter = 0; iter < 1000; iter++) {
        let npv = 0, dnpv = 0;
        for (let t = 0; t < cf.length; t++) {
            if (cf[t] !== 0) {
                npv += cf[t] / Math.pow(1 + rate, t);
                dnpv -= t * cf[t] / Math.pow(1 + rate, t + 1);
            }
        }
        if (Math.abs(npv) < 0.0001) return rate * 100;
        rate = rate - npv / dnpv;
    }
    return rate * 100;
}

const irr2 = calcIRR(cf2);
console.log('现金流:');
for (let t = 0; t <= year; t++) {
    if (cf2[t] !== 0) {
        console.log(`  第${t}年: ${cf2[t].toLocaleString()}`);
    }
}
console.log(`\n计算IRR: ${irr2.toFixed(2)}%`);
console.log(`官方IRR: 6.36%`);
console.log(`差异: ${(irr2 - 6.36).toFixed(2)}% ${Math.abs(irr2 - 6.36) < 0.1 ? '✅' : '❌'}`);

// 方法3：只使用保费和无提取CV（无提取IRR）
console.log('\n' + '='.repeat(100));
console.log('【方法3】只有保费 + 无提取CV（无提取IRR）');
console.log('='.repeat(100));

const cf3 = new Array(year + 1).fill(0);
// 只添加保费
for (let t = 0; t < Math.min(year, planNoWD.paymentYears); t++) {
    cf3[t] = planNoWD.promotionSummary.cashFlow[t];
}
// 添加无提取CV
cf3[year] = cvNoWD;

const irr3 = calcIRR(cf3);
console.log('现金流:');
for (let t = 0; t <= year; t++) {
    if (cf3[t] !== 0) {
        console.log(`  第${t}年: ${cf3[t].toLocaleString()}`);
    }
}
console.log(`\n计算IRR: ${irr3.toFixed(2)}%`);
console.log(`官方无提取IRR: 5.82%`);
console.log(`差异: ${(irr3 - 5.82).toFixed(2)}% ${Math.abs(irr3 - 5.82) < 0.1 ? '✅' : '❌'}`);

console.log('\n' + '='.repeat(100));
console.log('【结论】');
console.log('='.repeat(100));

if (Math.abs(irr2 - 6.36) < 0.5) {
    console.log('✅ 方法2（无提取CV + 提取现金流）与官方IRR接近！');
    console.log('   这说明官方Excel使用无提取CV来计算提取后IRR');
} else if (Math.abs(irr3 - 5.82) < 0.5) {
    console.log('✅ 方法3（无提取IRR）与官方接近！');
} else {
    console.log('❌ 两种方法都不匹配官方IRR，需要进一步调查');
}

console.log('\n' + '='.repeat(100));
