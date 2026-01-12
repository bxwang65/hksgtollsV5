/**
 * 分析前9年的退保现金价值数据
 * 修正IRR和单利计算
 */

const annualPremium = 100000;
const paymentYears = 5;
const totalPremium = 500000;

// 实际数据（用户提供的）
const actualEarlyYears = [
    { year: 3, cv: 3820 },
    { year: 4, cv: 57428 },
    { year: 5, cv: 366420 },
    { year: 6, cv: 439092 },
    { year: 7, cv: 508100 },
    { year: 8, cv: 569188 },
    { year: 9, cv: 609860 },
    { year: 10, cv: 660340 }
];

console.log('='.repeat(90));
console.log('前9年退保现金价值分析');
console.log('='.repeat(90));

console.log('\n【实际数据】');
console.log('年份 | 退保价值    | 回本率 | 说明');
console.log('-'.repeat(80));

actualEarlyYears.forEach(item => {
    const ratio = (item.cv / totalPremium * 100).toFixed(1);
    let status = '';

    if (item.cv < totalPremium) {
        status = '未回本';
    } else if (item.year < paymentYears) {
        status = '缴费期';
    } else {
        status = '已回本';
    }

    console.log(`第${item.year}年 | ${item.cv.toLocaleString().padStart(8)} | ${ratio.padStart(5)}% | ${status}`);
});

// 分析IRR和单利的显示逻辑
console.log('\n' + '='.repeat(90));
console.log('IRR和单利显示逻辑分析');
console.log('='.repeat(90));

console.log('\n香港保险精算标准：');
console.log('1. 缴费期内（前5年）：IRR和单利无意义，显示"-"');
console.log('2. 回本前：IRR为负，单利为负，显示"-"');
console.log('3. 回本后：正常计算并显示IRR和单利');

console.log('\n回本分析：');
console.log(`- 第5年：366,420 < 500,000（未回本）`);
console.log(`- 第6年：439,092 < 500,000（未回本）`);
console.log(`- 第7年：508,100 > 500,000（✓ 回本！）`);

console.log('\n结论：');
console.log('✓ 第1-6年：显示"-"（缴费期+未回本）');
console.log('✓ 第7年开始：正常计算IRR和单利');

// 计算第7-10年的IRR和单利
console.log('\n' + '='.repeat(90));
console.log('第7-10年IRR和单利验证');
console.log('='.repeat(90));

function calculateIRR(year, cv) {
    const cashFlows = new Array(year + 1).fill(0);
    for (let t = 0; t < Math.min(year, paymentYears); t++) {
        cashFlows[t] = -annualPremium;
    }
    cashFlows[year] = cv;

    let rate = 0.03;
    for (let iter = 0; iter < 1000; iter++) {
        let npv = 0, dnpv = 0;
        for (let t = 0; t <= year; t++) {
            if (cashFlows[t] !== 0) {
                npv += cashFlows[t] / Math.pow(1 + rate, t);
                dnpv -= t * cashFlows[t] / Math.pow(1 + rate, t + 1);
            }
        }
        if (Math.abs(npv) < 0.000001) return rate * 100;
        if (Math.abs(dnpv) < 1e-10) break;
        const newRate = rate - npv / dnpv;
        if (Math.abs(newRate - rate) < 0.000001) return newRate * 100;
        rate = Math.max(-0.99, newRate);
    }
    return rate * 100;
}

function calculateSimpleRate(year, cv) {
    let totalWeightedTime = 0;
    for (let y = 0; y < Math.min(year, paymentYears); y++) {
        const yearsHeld = year - y;
        totalWeightedTime += annualPremium * yearsHeld;
    }
    const avgDuration = totalWeightedTime / totalPremium;
    const simpleRate = ((cv / totalPremium - 1) / avgDuration) * 100;
    return simpleRate;
}

console.log('\n年份 | IRR     | 单利    | 说明');
console.log('-'.repeat(80));

for (let y = 7; y <= 10; y++) {
    const data = actualEarlyYears.find(d => d.year === y);
    if (data) {
        const irr = calculateIRR(y, data.cv);
        const simple = calculateSimpleRate(y, data.cv);
        console.log(`第${y}年 | ${irr.toFixed(2).padStart(6)}% | ${simple.toFixed(2).padStart(6)}% | 正常计算`);
    }
}

// 生成前10年的实际数据表
console.log('\n' + '='.repeat(90));
console.log('前10年实际数据表');
console.log('='.repeat(90));

console.log('\n年份 | 退保价值    | 回本倍数 | IRR    | 单利   | 说明');
console.log('-'.repeat(80));

for (let y = 1; y <= 10; y++) {
    const data = actualEarlyYears.find(d => d.year === y);

    if (data) {
        const multiple = (data.cv / totalPremium).toFixed(2);
        let irr, simple, displayIRR, displaySimple, status;

        if (y < 7) {
            irr = calculateIRR(y, data.cv);
            simple = calculateSimpleRate(y, data.cv);
            displayIRR = '-';
            displaySimple = '-';
            status = '缴费期/未回本';
        } else {
            irr = calculateIRR(y, data.cv);
            simple = calculateSimpleRate(y, data.cv);
            displayIRR = irr.toFixed(2) + '%';
            displaySimple = simple.toFixed(2) + '%';
            status = '正常';
        }

        console.log(`第${y}年 | ${data.cv.toLocaleString().padStart(8)} | ${multiple.padStart(5)}x | ${displayIRR.padStart(6)} | ${displaySimple.padStart(6)} | ${status}`);
    }
}

console.log('\n' + '='.repeat(90));
console.log('建议更新算法');
console.log('='.repeat(90));

console.log('\n1. 添加前10年实际数据到算法');
console.log('2. 第1-6年：IRR和单利显示"-"');
console.log('3. 第7年开始：正常计算IRR和单利');

module.exports = {
    actualEarlyYears,
    calculateIRR,
    calculateSimpleRate
};
