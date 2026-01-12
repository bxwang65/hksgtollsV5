/**
 * 深度分析：找出官方Excel的真正底层计算逻辑
 * 不再照猫画虎，而是从第一原理推导
 */

const fs = require('fs');
const XLSX = require('xlsx');

console.log('='.repeat(140));
console.log('深度分析：官方Excel的底层计算逻辑');
console.log('='.repeat(140));

// 加载567方案官方数据
const data567 = JSON.parse(fs.readFileSync('./excel_567_correct_columns.json', 'utf8'));

// 加载V6数据
const vm = require('vm');
const ctx = { console: console, module: { exports: {} } };
vm.runInNewContext(fs.readFileSync('./js/axa_official_data_v6.js', 'utf8'), ctx);
const officialData = ctx.module.exports;

console.log('\n【第一步】分析官方Excel的IRR计算方法');
console.log('='.repeat(140));

console.log('\n567方案官方IRR数据:');
console.log('年份 | 无提取IRR | 提取后IRR | IRR差异 | 无提取CV | 提取后CV | 提取金额');
console.log('-'.repeat(140));

for (const row of data567) {
    if (row.year >= 10 && row.year <= 30 && row.year % 5 === 0) {
        const irrNoWD = parseFloat((row.irrNoWD || '0').replace(/%/g, ''));
        const irrWD = parseFloat((row.irrWD || '0').replace(/%/g, ''));
        const diff = irrWD - irrNoWD;

        console.log(`第${row.year}年 | ${(row.irrNoWD || '-').toString().padStart(10)} | ${(row.irrWD || '-').toString().padStart(10)} | ${(diff > 0 ? '+' : '')}${diff.toFixed(2)}% | ${(row.cvNoWD || 0).toString().replace(/,/g, '').padStart(12)} | ${(row.cvWithWD || 0).toString().replace(/,/g, '').padStart(12)} | ${row.wdAmount || 0}`);
    }
}

console.log('\n【关键发现】提取后IRR竟然比无提取IRR高！');
console.log('='.repeat(140));
console.log('第20年: 无提取IRR=5.82%, 提取后IRR=6.36%');
console.log('这说明官方Excel的IRR计算包含了提取作为正向现金流');
console.log('但我算出来只有3.68%，说明我的现金流计算有问题');

console.log('\n【第二步】逐项对比现金流');
console.log('='.repeat(140));

// 第20年的详细分析
const year = 20;
const premiumBase = 150000;
const annualPremium = 30000;
const wdRate = 0.07;
const annualWD = premiumBase * wdRate;

console.log(`\n第20年现金流分析（总保费${premiumBase.toLocaleString()}）:`);
console.log('-'.repeat(140));

// 保费现金流（官方Excel可能是怎么计算的）
console.log('\n保费现金流（负数）:');
console.log('官方Excel的时间约定可能是：');
console.log('  Year 1: 第1年末缴保费');
console.log('  Year 2: 第2年末缴保费');
console.log('  ...');
console.log('  Year 5: 第5年末缴保费');

const totalPremium = annualPremium * 5;
console.log(`\n总保费: ${totalPremium.toLocaleString()}`);

// 提取现金流
console.log('\n提取现金流（正数）:');
const wdYears = year - 6 + 1; // 第6-20年
const totalWD = annualWD * wdYears;
console.log(`第6-20年，每年提取: ${annualWD.toLocaleString()}`);
console.log(`累计提取: ${totalWD.toLocaleString()} (${wdYears}年)`);

// CV
const cvWD = officialData['567'].data[year].total;
const cvNoWD = officialData['none'].data[year].total;

console.log('\n现金价值:');
console.log(`无提取CV: ${cvNoWD.toLocaleString()}`);
console.log(`提取后CV: ${cvWD.toLocaleString()}`);
console.log(`CV差异: ${(cvNoWD - cvWD).toLocaleString()}`);

console.log('\n【第三步】手动计算IRR，找出差异');
console.log('='.repeat(140));

// 尝试不同的现金流组合
const scenarios = [
    {
        name: '方案1：保费在year 0-4，提取在6-20，CV在20',
        calc: () => {
            const cf = new Array(year + 1).fill(0);
            for (let t = 0; t < 5; t++) cf[t] = -annualPremium;
            for (let t = 6; t <= year; t++) cf[t] = annualWD;
            cf[year] += cvWD;
            return cf;
        }
    },
    {
        name: '方案2：保费在year 1-5，提取在6-20，CV在20',
        calc: () => {
            const cf = new Array(year + 1).fill(0);
            for (let t = 1; t <= 5; t++) cf[t] = -annualPremium;
            for (let t = 6; t <= year; t++) cf[t] = annualWD;
            cf[year] += cvWD;
            return cf;
        }
    },
    {
        name: '方案3：保费在year 1-5，提取在6-20，但不包含CV',
        calc: () => {
            const cf = new Array(year + 1).fill(0);
            for (let t = 1; t <= 5; t++) cf[t] = -annualPremium;
            for (let t = 6; t <= year; t++) cf[t] = annualWD;
            // 不添加CV
            return cf;
        }
    },
    {
        name: '方案4：保费在year 0-4，提取在6-20，但使用无提取CV',
        calc: () => {
            const cf = new Array(year + 1).fill(0);
            for (let t = 0; t < 5; t++) cf[t] = -annualPremium;
            for (let t = 6; t <= year; t++) cf[t] = annualWD;
            cf[year] += cvNoWD; // 使用无提取CV
            return cf;
        }
    }
];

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

for (const scenario of scenarios) {
    const cf = scenario.calc();
    const irr = calcIRR(cf);
    console.log(`\n${scenario.name}`);
    console.log(`  IRR = ${irr.toFixed(2)}% (官方: 6.36%)`);
    console.log(`  差异 = ${(irr - 6.36).toFixed(2)}%`);

    // 显示前10个非零现金流
    const nonZero = cf.map((v, i) => v !== 0 ? `Y${i}:${v.toLocaleString()}` : null).filter(x => x);
    console.log(`  现金流: ${nonZero.slice(0, 10).join(', ')}${nonZero.length > 10 ? '...' : ''}`);
}

console.log('\n【第四步】关键问题：官方Excel到底是怎么算的？');
console.log('='.repeat(140));
console.log('可能的原因：');
console.log('1. CV的计算方法完全不同（不是简单的减法）');
console.log('2. 现金流的时间约定不同（年初 vs 年末）');
console.log('3. 官方Excel使用了不同的IRR定义（可能是XIRR函数）');
console.log('4. 提取后的CV不是从官方数据读取，而是用其他公式计算');
console.log('\n我需要直接看官方Excel的公式才能知道真相');

console.log('\n' + '='.repeat(140));
