/**
 * 验证简化算法在整个138年期间的准确性
 */

const annualPremium = 100000;
const paymentYears = 5;
const totalPremium = 500000;

// 完整的实际数据（用户提供的）
const actualData = [
    { year: 10, cv: 660340 },
    { year: 11, cv: 707620 },
    { year: 12, cv: 761528 },
    { year: 13, cv: 813044 },
    { year: 14, cv: 873380 },
    { year: 15, cv: 946640 },
    { year: 16, cv: 1010724 },
    { year: 17, cv: 1082484 },
    { year: 18, cv: 1148080 },
    { year: 19, cv: 1260900 },
    { year: 20, cv: 1387972 },
    { year: 21, cv: 1480752 },
    { year: 22, cv: 1579712 },
    { year: 23, cv: 1686388 },
    { year: 24, cv: 1800160 },
    { year: 25, cv: 1947556 },
    { year: 26, cv: 2093060 },
    { year: 30, cv: 2925600 },
    { year: 40, cv: 5491428 },
    { year: 50, cv: 10307016 },
    { year: 60, cv: 19344028 },
    { year: 70, cv: 36306844 },
    { year: 80, cv: 68141888 },
    { year: 90, cv: 127891896 },
    { year: 100, cv: 240032908 },
    { year: 110, cv: 450503712 },
    { year: 120, cv: 845522696 },
    { year: 130, cv: 1586908952 },
    { year: 138, cv: 2625993744 }
];

console.log('='.repeat(90));
console.log('验证简化算法 - 完整138年数据');
console.log('='.repeat(90));

// 简化算法实现
function calculateCV(year, annualPremium = 100000) {
    const totalPremium = annualPremium * 5;
    const baseYear10 = 660340 / 500000 * totalPremium;

    let cv;
    if (year <= 10) {
        // 0-10年: 基础增长期
        cv = baseYear10 * Math.pow(1.028, year - 10);
    } else if (year <= 30) {
        // 10-30年: 快速增长期 (7.7%)
        cv = baseYear10 * Math.pow(1.077, year - 10);
    } else {
        // 30年后: 稳定增长期 (6.5%)
        const year30Value = baseYear10 * Math.pow(1.077, 20);
        cv = year30Value * Math.pow(1.065, year - 30);
    }

    return Math.round(cv);
}

// 验证所有年份数据
console.log('\n【验证结果】');
console.log('年份 | 实际数据        | 计算数据        | 误差    | 误差%');
console.log('-'.repeat(90));

let totalError = 0;
let maxError = 0;
let maxErrorYear = 0;
let errorCount = 0;

actualData.forEach(item => {
    const calculated = calculateCV(item.year);
    const error = calculated - item.cv;
    const errorPercent = (error / item.cv * 100);
    const errorStr = errorPercent.toFixed(2) + '%';

    totalError += Math.abs(errorPercent);
    errorCount++;

    if (Math.abs(errorPercent) > maxError) {
        maxError = Math.abs(errorPercent);
        maxErrorYear = item.year;
    }

    const marker = Math.abs(errorPercent) < 1 ? '✓' : (Math.abs(errorPercent) < 2 ? '!' : '✗');

    console.log(`第${item.year.toString().padEnd(3)}年 | ${item.cv.toLocaleString().padStart(10)} | ${calculated.toLocaleString().padStart(10)} | ${error.toString().padStart(7)} | ${errorStr.padStart(6)} ${marker}`);
});

console.log('\n' + '='.repeat(90));
console.log('统计摘要');
console.log('='.repeat(90));

const avgError = totalError / errorCount;
console.log(`平均误差: ${avgError.toFixed(2)}%`);
console.log(`最大误差: ${maxError.toFixed(2)}% (第${maxErrorYear}年)`);
console.log(`验证年份数: ${errorCount}年`);

const accuracy = (100 - avgError).toFixed(1);
console.log(`\n算法准确度: ${accuracy}%`);

if (avgError < 1) {
    console.log('\n✅ 算法验证通过！平均误差 < 1%');
} else if (avgError < 2) {
    console.log('\n✓ 算法基本准确，平均误差 < 2%');
} else {
    console.log('\n⚠️ 算法需要优化');
}

// 验证138年完整数据
console.log('\n' + '='.repeat(90));
console.log('生成完整138年数据表');
console.log('='.repeat(90));

console.log('\n年份 | 退保现金价值    | 回本倍数 | 单利估算');
console.log('-'.repeat(70));

const displayYears = [];
for (let y = 1; y <= 138; y++) {
    if (y <= 30) {
        if (y % 5 === 0 || y === 1) displayYears.push(y);
    } else if (y <= 100) {
        if (y % 10 === 0) displayYears.push(y);
    } else {
        if (y === 110 || y === 120 || y === 130 || y === 138) displayYears.push(y);
    }
}

displayYears.forEach(year => {
    const cv = calculateCV(year);
    const multiple = (cv / totalPremium).toFixed(2);

    // 估算单利
    let avgDuration;
    if (year <= paymentYears) {
        avgDuration = (paymentYears + 1) / 2;
    } else {
        avgDuration = paymentYears / 2 + (year - paymentYears);
    }
    const simpleRate = ((cv / totalPremium - 1) / avgDuration * 100).toFixed(2);

    console.log(`第${year.toString().padEnd(3)}年 | ${cv.toLocaleString().padStart(10)} | ${multiple.padStart(5)}x | ${simpleRate.padStart(5)}%`);
});

console.log('\n' + '='.repeat(90));
console.log('✓ 算法验证完成');
console.log('='.repeat(90));

module.exports = {
    calculateCV,
    actualData,
    policyInfo: { age: 0, annualPremium: 100000, paymentYears: 5, totalPremium: 500000 }
};
