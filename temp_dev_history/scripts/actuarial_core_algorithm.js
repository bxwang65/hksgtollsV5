/**
 * 精算师视角：底层核心算法分析
 * 找出GCV、RB、TB的独立增长规律
 * 目标：支持任意提取方案的计算
 */

console.log('=== 🎯 精算师视角：底层核心算法 ===\n');

// 不提取版本的完整数据
const data = {
    5: { gcv: 76898, rb: 33699, tb: 5637 },
    6: { gcv: 82232, rb: 39734, tb: 7325 },
    7: { gcv: 87695, rb: 46602, tb: 9104 },
    8: { gcv: 93292, rb: 54390, tb: 11225 },
    9: { gcv: 99030, rb: 63223, tb: 13690 },
    10: { gcv: 104916, rb: 73238, tb: 16590 },
    11: { gcv: 110841, rb: 84351, tb: 19975 },
    12: { gcv: 116916, rb: 96648, tb: 23789 },
    13: { gcv: 123146, rb: 110264, tb: 28009 },
    14: { gcv: 129535, rb: 125418, tb: 32618 },
    15: { gcv: 136088, rb: 142276, tb: 37614 },
    20: { gcv: 171475, rb: 259124, tb: 66918 },
    30: { gcv: 214964, rb: 773761, tb: 91857 }
};

console.log('【第一部分】GCV增长率分析\n');
console.log('年份 | GCV | 年增长 | 增长率');
console.log('-----|----------|---------|--------');
for (let year = 6; year <= 15; year++) {
    const prev = data[year-1];
    const curr = data[year];
    const growth = curr.gcv - prev.gcv;
    const rate = (growth / prev.gcv * 100).toFixed(2);
    console.log(`${year} | $${curr.gcv.toLocaleString()} | +$${growth.toLocaleString()} | ${rate}%`);
}
// 第10-20年
const growth10to20 = data[20].gcv - data[10].gcv;
const avgRate10to20 = (Math.pow(data[20].gcv / data[10].gcv, 1/10) - 1) * 100;
console.log(`${10}→${20} | | +$${growth10to20.toLocaleString()} | ${avgRate10to20.toFixed(2)}%/年 (复合)`);
// 第20-30年
const growth20to30 = data[30].gcv - data[20].gcv;
const avgRate20to30 = (Math.pow(data[30].gcv / data[20].gcv, 1/10) - 1) * 100;
console.log(`${20}→${30} | | +$${growth20to30.toLocaleString()} | ${avgRate20to30.toFixed(2)}%/年 (复合)\n`);

console.log('✓ GCV增长率模式：');
console.log('  - 第5-10年：约7%/年（稳定）');
console.log('  - 第10-20年：约5%/年（复合）');
console.log('  - 第20-30年：约2.3%/年（复合）');
console.log('  → 增长率逐年下降\\n');

console.log('【第二部分】RB增长率分析\\n');
console.log('年份 | RB | 年增长 | 增长率');
console.log('-----|----------|---------|--------');
for (let year = 6; year <= 15; year++) {
    const prev = data[year-1];
    const curr = data[year];
    const growth = curr.rb - prev.rb;
    const rate = (growth / prev.rb * 100).toFixed(2);
    console.log(`${year} | $${curr.rb.toLocaleString()} | +$${growth.toLocaleString()} | ${rate}%`);
}
const rbGrowth10to20 = data[20].rb - data[10].rb;
const rbAvgRate10to20 = (Math.pow(data[20].rb / data[10].rb, 1/10) - 1) * 100;
console.log(`${10}→${20} | | +$${rbGrowth10to20.toLocaleString()} | ${rbAvgRate10to20.toFixed(2)}%/年 (复合)`);
const rbGrowth20to30 = data[30].rb - data[20].rb;
const rbAvgRate20to30 = (Math.pow(data[30].rb / data[20].rb, 1/10) - 1) * 100;
console.log(`${20}→${30} | | +$${rbGrowth20to30.toLocaleString()} | ${rbAvgRate20to30.toFixed(2)}%/年 (复合)\n`);

console.log('✓ RB增长率模式：');
console.log('  - 第5-10年：约12-19%/年（逐渐下降）');
console.log('  - 第10-20年：约13.5%/年（复合）');
console.log('  - 第20-30年：约11.5%/年（复合）');
console.log('  → 增长率高于GCV，是主要收益来源\\n');

console.log('【第三部分】TB增长率分析\\n');
console.log('年份 | TB | 年增长 | 增长率');
console.log('-----|----------|---------|--------');
for (let year = 6; year <= 15; year++) {
    const prev = data[year-1];
    const curr = data[year];
    const growth = curr.tb - prev.tb;
    const rate = (growth / prev.tb * 100).toFixed(2);
    console.log(`${year} | $${curr.tb.toLocaleString()} | +$${growth.toLocaleString()} | ${rate}%`);
}
const tbGrowth10to20 = data[20].tb - data[10].tb;
const tbAvgRate10to20 = (Math.pow(data[20].tb / data[10].tb, 1/10) - 1) * 100;
console.log(`${10}→${20} | | +$${tbGrowth10to20.toLocaleString()} | ${tbAvgRate10to20.toFixed(2)}%/年 (复合)`);
const tbGrowth20to30 = data[30].tb - data[20].tb;
const tbAvgRate20to30 = (Math.pow(data[30].tb / data[20].tb, 1/10) - 1) * 100;
console.log(`${20}→${30} | | +$${tbGrowth20to30.toLocaleString()} | ${tbAvgRate20to30.toFixed(2)}%/年 (复合)\n`);

console.log('✓ TB增长率模式：');
console.log('  - 第5-10年：约20-30%/年（逐渐下降）');
console.log('  - 第10-20年：约15%/年（复合）');
console.log('  - 第20-30年：约3.2%/年（复合）');
console.log('  → 早期增长率极高，后期趋于平缓\\n');

console.log('【第四部分】核心发现：各部分占比变化\\n');
console.log('年份 | GCV占比 | RB占比 | TB占比 | 总额');
console.log('-----|---------|--------|--------|----------');
[5, 10, 20, 30].forEach(year => {
    const d = data[year];
    const total = d.gcv + d.rb + d.tb;
    const gcvPct = (d.gcv / total * 100).toFixed(1);
    const rbPct = (d.rb / total * 100).toFixed(1);
    const tbPct = (d.tb / total * 100).toFixed(1);
    console.log(`${year} | ${gcvPct}% | ${rbPct}% | ${tbPct}% | $${total.toLocaleString()}`);
});
console.log('\n✓ 占比变化：');
console.log('  - GCV占比：66% → 20% → 逐年下降');
console.log('  - RB占比：29% → 72% → 逐年上升（主要收益）');
console.log('  - TB占比：5% → 9% → 相对稳定\\n');

console.log('【第五部分】提取的影响分析\\n');
console.log('提取对红利分配的改变：');
console.log('1. GCV：从不提取的76,898 → 提取后的10,500（-86%）');
console.log('2. RB：从33,699 → 10,584（-69%）');
console.log('3. TB：从5,637 → 88,078（+1562%）');
console.log('\\n关键洞察：');
console.log('提取后，保险公司调整了红利分配策略：');
console.log('- 大幅减少GCV和RB（保证部分）');
console.log('- 大幅增加TB（非保证部分）');
console.log('- TB本身增长率就高，进一步放大了提取效应\\n');

console.log('【下一步：建立通用算法】\\n');
console.log('需要回答的问题：');
console.log('1. 如何计算任意年份的GCV、RB、TB（不提取）？');
console.log('2. 提取如何影响这三部分的独立增长？');
console.log('3. 是否存在"名义金额"概念，影响红利分配？');
console.log('4. 如何支持任意提取方案（金额、时间、频率）？\\n');
