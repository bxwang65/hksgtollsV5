/**
 * 安盛盛利2 - 完整138年数据分析
 * 被保险人：0岁
 * 年缴保费：USD 100,000
 * 缴费年期：5年
 * 总保费：USD 500,000
 */

const annualPremium = 100000;
const paymentYears = 5;
const totalPremium = 500000;

// 完整的关键年份数据（用户提供的）
const keyYearData = [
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
console.log('安盛盛利2 - 完整138年退保现金价值分析');
console.log('='.repeat(90));
console.log(`被保险人年龄：0岁`);
console.log(`年缴保费：USD ${annualPremium.toLocaleString()}`);
console.log(`总保费：USD ${totalPremium.toLocaleString()}`);
console.log('='.repeat(90));

// 显示关键年度数据
console.log('\n【关键年度退保现金价值】');
console.log('年度 | 退保价值          | 回本倍数 | IRR估算 | 单利估算');
console.log('-'.repeat(90));

keyYearData.forEach(item => {
    const multiple = item.cv / totalPremium;

    // 估算IRR（粗略）
    const years = item.year;
    const irrEstimate = (Math.pow(item.cv / totalPremium, 1 / years) - 1) * 100;

    // 估算单利
    const avgDuration = years - paymentYears / 2; // 简化假设
    const simpleEstimate = (item.cv / totalPremium - 1) / years * 100;

    console.log(`第${item.year.toString().padEnd(3)}年 | USD ${item.cv.toLocaleString().padStart(13)} | ${multiple.toFixed(2)}x | ${irrEstimate.toFixed(2)}% | ${simpleEstimate.toFixed(2)}%`);
});

// 分析增长规律
console.log('\n【增长规律分析】');
console.log('-'.repeat(90));

// 计算不同时期的增长率
const periods = [
    { start: 10, end: 30, name: "前期(10-30年)" },
    { start: 30, end: 50, name: "中期(30-50年)" },
    { start: 50, end: 70, name: "中后期(50-70年)" },
    { start: 70, end: 90, name: "后期(70-90年)" },
    { start: 90, end: 110, name: "晚期(90-110年)" },
    { start: 110, end: 138, name: "末期(110-138年)" }
];

periods.forEach(period => {
    const startData = keyYearData.find(d => d.year === period.start);
    const endData = keyYearData.find(d => d.year === period.end);

    if (startData && endData) {
        const years = period.end - period.start;
        const growthRate = Math.pow(endData.cv / startData.cv, 1 / years) - 1;
        const totalGrowth = (endData.cv / startData.cv - 1) * 100;

        console.log(`${period.name}:`);
        console.log(`  ${years}年增长倍数: ${(endData.cv / startData.cv).toFixed(2)}x`);
        console.log(`  总增长: ${totalGrowth.toFixed(1)}%`);
        console.log(`  年化增长率: ${(growthRate * 100).toFixed(2)}%`);
    }
});

// 找翻倍年度
console.log('\n【回本倍数里程碑】');
console.log('-'.repeat(90));

const milestones = [1, 2, 3, 4, 5, 10, 20, 30, 50, 100];
milestones.forEach(target => {
    for (let i = 0; i < keyYearData.length; i++) {
        if (keyYearData[i].cv / totalPremium >= target) {
            console.log(`回本${target}x: 第${keyYearData[i].year}年 (USD ${keyYearData[i].cv.toLocaleString()})`);
            break;
        }
    }
});

module.exports = {
    policyInfo: { age: 0, annualPremium: 100000, paymentYears: 5, totalPremium: 500000 },
    keyYearData
};
