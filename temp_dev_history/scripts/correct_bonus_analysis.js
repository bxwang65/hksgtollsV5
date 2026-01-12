/**
 * 分析正确的红利分配数据
 * 找出GCV、RB、TB的独立增长规律
 */

console.log('=== 🎯 正确的红利分配数据分析 ===\n');

// Agent提取的正确数据（567提取）
const bonusData = {
    5: { gcv: 10500, rb: 10584, tb: 88078, total: 109162 },
    6: { gcv: 10500, rb: 12650, tb: 98078, total: 121228 },
    7: { gcv: 10500, rb: 14798, tb: 108776, total: 134074 },
    8: { gcv: 10500, rb: 17029, tb: 120268, total: 147797 },
    9: { gcv: 10500, rb: 19345, tb: 132670, total: 162415 },
    10: { gcv: 10500, rb: 21747, tb: 146082, total: 178329 },
    20: { gcv: 10500, rb: 45993, tb: 357905, total: 414398 },
    30: { gcv: 10500, rb: 74239, tb: 680269, total: 765008 }
};

console.log('【第一部分】保证金额（GCV）分析\n');
console.log('年份 | GCV | 变化');
console.log('-----|-----|------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const data = bonusData[year];
    const change = year === 5 ? '-' : (bonusData[year-1] && data.gcv === bonusData[year-1].gcv ? '不变' : '变化');
    console.log(`${year} | $${data.gcv.toLocaleString()} | ${change}`);
});
console.log('\n✓ 发现：GCV固定为10,500，多年不变！\n');

console.log('【第二部分】增额红利（RB）分析\n');
console.log('年份 | RB | 年增长 | 增长率');
console.log('-----|----------|---------|--------');
for (let year = 6; year <= 10; year++) {
    const prev = bonusData[year-1];
    const curr = bonusData[year];
    const growth = curr.rb - prev.rb;
    const rate = (growth / prev.rb * 100).toFixed(2);
    console.log(`${year} | $${curr.rb.toLocaleString()} | +$${growth.toLocaleString()} | ${rate}%`);
}
// 第10→20年
const growth10to20 = bonusData[20].rb - bonusData[10].rb;
const rate10to20 = (growth10to20 / bonusData[10].rb / 10 * 100).toFixed(2);
console.log(`${10}→${20} | | +$${growth10to20.toLocaleString()} | ${rate10to20}%/年 (平均)`);
// 第20→30年
const growth20to30 = bonusData[30].rb - bonusData[20].rb;
const rate20to30 = (growth20to30 / bonusData[20].rb / 10 * 100).toFixed(2);
console.log(`${20}→${30} | | +$${growth20to30.toLocaleString()} | ${rate20to30}%/年 (平均)\n`);

console.log('✓ 发现：RB逐年增长，增长率逐渐下降（19.5% → 17.0% → 15.1% → ...）\n');

console.log('【第三部分】终期红利（TB）分析\n');
console.log('年份 | TB | 年增长 | 增长率');
console.log('-----|----------|---------|--------');
for (let year = 6; year <= 10; year++) {
    const prev = bonusData[year-1];
    const curr = bonusData[year];
    const growth = curr.tb - prev.tb;
    const rate = (growth / prev.tb * 100).toFixed(2);
    console.log(`${year} | $${curr.tb.toLocaleString()} | +$${growth.toLocaleString()} | ${rate}%`);
}
// 第10→20年
const tbGrowth10to20 = bonusData[20].tb - bonusData[10].tb;
const tbRate10to20 = (tbGrowth10to20 / bonusData[10].tb / 10 * 100).toFixed(2);
console.log(`${10}→${20} | | +$${tbGrowth10to20.toLocaleString()} | ${tbRate10to20}%/年 (平均)`);
// 第20→30年
const tbGrowth20to30 = bonusData[30].tb - bonusData[20].tb;
const tbRate20to30 = (tbGrowth20to30 / bonusData[20].tb / 10 * 100).toFixed(2);
console.log(`${20}→${30} | | +$${tbGrowth20to30.toLocaleString()} | ${tbRate20to30}%/年 (平均)\n`);

console.log('✓ 发现：TB也逐年增长，增长率逐渐下降（11.4% → 10.9% → 10.6% → ...）\n');

console.log('【第四部分】关键洞察\n');
console.log('1. GCV（保证金额）：');
console.log('   - 固定不变：10,500美元');
console.log('   - 可能与"名义金额"或"基础保额"相关\\n');

console.log('2. RB（增额红利）：');
console.log('   - 第6年增长率：19.5%');
console.log('   - 第7年增长率：17.0%');
console.log('   - 第8年增长率：15.1%');
console.log('   - 早期增长率较高，后期趋于稳定\\n');

console.log('3. TB（终期红利）：');
console.log('   - 第6年增长率：11.4%');
console.log('   - 第7年增长率：10.9%');
console.log('   - 第8年增长率：10.6%');
console.log('   - 占比最大（约80-90%），是主要收益来源\\n');

console.log('【第五部分】核心问题：提取的影响\n');
console.log('这些数据是"提取后"的数值。');
console.log('我们需要对比"不提取"的数据，才能理解提取算法。\\n');

console.log('下一步需要：');
console.log('1. 提取"不提取版本"的GCV/RB/TB数据');
console.log('2. 对比提取前后的差异');
console.log('3. 找出提取对RB和TB增长率的独立影响');
console.log('4. 建立RB(t)和TB(t)的独立增长模型\\n');
