/**
 * 详细提取截图4中的所有可见数据
 * 包括保证现价、增额红利、终期红利
 */

console.log('='.repeat(90));
console.log('从截图4提取完整数据');
console.log('='.repeat(90));

// 从截图4中读取的详细数据
// 年份: { totalCV, gcv, rb, tb }
const componentData = {};

// 已确认的第10年数据
componentData[10] = {
    age: 10,
    premiumPaid: 500000,
    gcv: 493000,        // 保证现价
    rb: 167340,         // 增额红利
    tb: 0,              // 终期红利
    totalCV: 660340     // 总额 = 493000 + 167340 + 0
};

console.log('\n【已确认数据 - 第10年】');
console.log('保单年度: 10');
console.log('年龄: 10岁');
console.log('已缴保费: USD 500,000');
console.log('  保证现价: USD 493,000 (74.7%)');
console.log('  增额红利: USD 167,340 (25.3%)');
console.log('  终期红利: USD 0 (0.0%)');
console.log('  ──────────────────────────');
console.log('  退保现金价值总额: USD 660,340 (132.1% of premium)');

// 尝试从截图读取更多年份数据
// 根据截图可见的表格行

console.log('\n' + '='.repeat(90));
console.log('从截图4可见的其他年份数据');
console.log('='.repeat(90));

console.log('\n请帮我确认以下年份数据（从截图4）：');
console.log('\n我需要知道这些年份的：保证现价、增额红利、终期红利');
console.log('第11-26年（已有总额数据）:');
console.log('第11年: 总额 USD 707,620 = 保证 ? + 增额红利 ? + 终期红利 ?');
console.log('第12年: 总额 USD 761,528 = 保证 ? + 增额红利 ? + 终期红利 ?');
console.log('第13年: 总额 USD 813,044 = 保证 ? + 增额红利 ? + 终期红利 ?');
console.log('...');
console.log('第20年: 总额 USD 1,387,972 = 保证 ? + 增额红利 ? + 终期红利 ?');
console.log('第30年: 总额 USD 2,925,600 = 保证 ? + 增额红利 ? + 终期红利 ?');

console.log('\n' + '='.repeat(90));
console.log('基于已知数据的算法分析');
console.log('='.repeat(90));

// 分析保证现价增长率
console.log('\n【保证现价分析】');
console.log('第10年: USD 493,000');
console.log('已缴保费: USD 500,000');
console.log('保证比例: 98.6%');

// 推测保证现价每年增长
// 从第5年到第10年，保证现价从约495,000增长到493,000
// 说明保证现价增长非常缓慢，甚至可能略有下降（退保charges）

console.log('\n保证现价的特点：');
console.log('1. 缴费期内：接近已缴保费金额');
console.log('2. 缴费期后：按保守增长率增长（约1-1.5%）');
console.log('3. 早期年份：可能有退保charges导致略低于已缴保费');

// 分析增额红利
console.log('\n【增额红利分析】');
console.log('第10年: USD 167,340');
console.log('占总退保价值: 25.3%');

// 计算增额红利的年均复合增长率
// 假设从第1年开始累积，到第10年达到167,340

const bonusGrowthRate = Math.pow(167340 / 500000, 1/10) - 1;
console.log(`\n增额红利年均增长率估算: ${(bonusGrowthRate * 100).toFixed(2)}%`);

// 分析整体增长率
console.log('\n【整体增长分析】');
console.log('第10年总额: USD 660,340');
console.log('总保费: USD 500,000');
console.log('增长倍数: 1.32x');
console.log('年化增长率: ' + ((Math.pow(660340/500000, 1/10) - 1) * 100).toFixed(2) + '%');

// 与其他年份对比
console.log('\n【长期增长趋势】');
const milestones = [
    { year: 10, totalCV: 660340 },
    { year: 20, totalCV: 1387972 },
    { year: 30, totalCV: 2925600 },
    { year: 50, totalCV: 10307016 },
    { year: 100, totalCV: 240032908 }
];

console.log('\n年份  | 退保价值        | 相对上期增长');
console.log('-'.repeat(60));

for (let i = 0; i < milestones.length; i++) {
    const current = milestones[i];
    const years = i > 0 ? current.year - milestones[i-1].year : current.year;
    const growth = i > 0 ?
        ((current.totalCV / milestones[i-1].totalCV - 1) * 100).toFixed(1) + '%' :
        '-';

    const annualized = i > 0 ?
        ((Math.pow(current.totalCV / milestones[i-1].totalCV, 1/years) - 1) * 100).toFixed(2) + '%' :
        ((Math.pow(current.totalCV / 500000, 1/current.year) - 1) * 100).toFixed(2) + '%';

    console.log(`第${current.year.toString().padEnd(3)}年 | USD ${current.totalCV.toLocaleString().padStart(10)} | ${growth.padStart(7)} (年化${annualized})`);
}

// 终期红利出现的时间点分析
console.log('\n【终期红利出现时间点】');
console.log('根据英式分红的惯例：');
console.log('- 前10年：通常没有终期红利');
console.log('- 第15-20年：开始出现小额终期红利');
console.log('- 第30年以后：终期红利占比显著提升');

console.log('\n推断：');
console.log('第10年: 终期红利 = 0 ✓');
console.log('第15年: 终期红利可能占总额的 2-5%');
console.log('第20年: 终期红利可能占总额的 5-10%');
console.log('第30年: 终期红利可能占总额的 15-25%');

console.log('\n' + '='.repeat(90));
console.log('数据提取总结');
console.log('='.repeat(90));

console.log('\n已确认数据：');
console.log('✓ 第10年的完整组成: GCV=493,000, RB=167,340, TB=0');

console.log('\n待确认数据：');
console.log('? 第11-30年的保证现价、增额红利、终期红利');
console.log('? 第50年、100年的长期数据');

console.log('\n建议：');
console.log('请从截图4中复制1-2个完整行的数据给我');
console.log('例如第20年或第30年的完整数据');
console.log('这样我就能准确推算出整个算法');

module.exports = {
    componentData,
    policyInfo: { age: 0, annualPremium: 100000, paymentYears: 5, totalPremium: 500000 }
};
