/**
 * 对比分析：提取 vs 不提取
 * 找出提取对GCV、RB、TB的独立影响
 */

console.log('=== 🎯 提取 vs 不提取：深度对比分析 ===\n');

// 提取版本（567提取）
const withdrawal = {
    5: { gcv: 10500, rb: 10584, tb: 88078, total: 109162 },
    6: { gcv: 10500, rb: 12650, tb: 98078, total: 121228 },
    7: { gcv: 10500, rb: 14798, tb: 108776, total: 134074 },
    8: { gcv: 10500, rb: 17029, tb: 120268, total: 147797 },
    9: { gcv: 10500, rb: 19345, tb: 132670, total: 162415 },
    10: { gcv: 10500, rb: 21747, tb: 146082, total: 178329 },
    20: { gcv: 10500, rb: 45993, tb: 357905, total: 414398 },
    30: { gcv: 10500, rb: 74239, tb: 680269, total: 765008 }
};

// 不提取版本
const noWithdrawal = {
    5: { gcv: 44370, rb: 14510, tb: 2540, total: 61420 },
    6: { gcv: 47190, rb: 18700, tb: 4330, total: 70220 },
    7: { gcv: 50120, rb: 23320, tb: 6540, total: 79980 },
    8: { gcv: 53170, rb: 28380, tb: 9230, total: 90780 },
    9: { gcv: 56330, rb: 33900, tb: 12470, total: 102700 },
    10: { gcv: 59620, rb: 39860, tb: 16290, total: 115770 },
    20: { gcv: 99240, rb: 119830, tb: 73400, total: 292470 },
    30: { gcv: 165730, rb: 258870, tb: 238150, total: 662750 }
};

console.log('【对比分析1】保证金额（GCV）\n');
console.log('年份 | 不提取 | 提取后 | 差异 | 比例');
console.log('-----|--------|-------|------|------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const nv = noWithdrawal[year].gcv;
    const wv = withdrawal[year].gcv;
    const diff = wv - nv;
    const ratio = (wv / nv * 100).toFixed(1);
    console.log(`${year} | $${nv.toLocaleString()} | $${wv.toLocaleString()} | $${diff.toLocaleString()} | ${ratio}%`);
});
console.log('\n⚠️ 重大发现：提取后GCV从44,370暴跌到10,500（仅23.7%）！\\n');

console.log('【对比分析2】增额红利（RB）\\n');
console.log('年份 | 不提取 | 提取后 | 差异 | 比例');
console.log('-----|--------|-------|------|------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const nv = noWithdrawal[year].rb;
    const wv = withdrawal[year].rb;
    const diff = wv - nv;
    const ratio = (wv / nv * 100).toFixed(1);
    console.log(`${year} | $${nv.toLocaleString()} | $${wv.toLocaleString()} | $${diff.toLocaleString()} | ${ratio}%`);
});
console.log('\n✓ 发现：提取后RB也减少了（第10年仅54.5%）\\n');

console.log('【对比分析3】终期红利（TB）\\n');
console.log('年份 | 不提取 | 提取后 | 差异 | 比例');
console.log('-----|--------|-------|------|------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const nv = noWithdrawal[year].tb;
    const wv = withdrawal[year].tb;
    const diff = wv - nv;
    const ratio = (wv / nv * 100).toFixed(1);
    console.log(`${year} | $${nv.toLocaleString()} | $${wv.toLocaleString()} | $${diff.toLocaleString()} | ${ratio}%`);
});
console.log('\n🔴 惊人发现：提取后TB反而更高！第5年TB是34倍！\\n');

console.log('【对比分析4】退保总额\\n');
console.log('年份 | 不提取 | 提取后 | 差异 | 比例');
console.log('-----|--------|-------|------|------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const nv = noWithdrawal[year].total;
    const wv = withdrawal[year].total;
    const diff = wv - nv;
    const ratio = (wv / nv * 100).toFixed(1);
    console.log(`${year} | $${nv.toLocaleString()} | $${wv.toLocaleString()} | $${diff.toLocaleString()} | ${ratio}%`);
});
console.log('\n✓ 发现：');
console.log('  - 第5-10年：提取后总额更高（177% → 154%）');
console.log('  - 第20年：提取后总额更高（141%）');
console.log('  - 第30年：提取后总额略高（115%）\\n');

console.log('【核心结论】\\n');
console.log('1. 提取导致GCV大幅减少（-76%）');
console.log('2. 提取导致RB也减少（-45%）');
console.log('3. 但TB大幅增加（+3400%）');
console.log('4. 总体效果：短期总额更高，长期趋于接近\\n');

console.log('【推测原因】\\n');
console.log('提取策略改变了红利分配方式：');
console.log('- 减少保证金额（GCV）');
console.log('- 增加终期红利（TB）');
console.log('- TB的增长率更高，弥补GCV和RB的减少\\n');

console.log('⚠️ 但这很不合理...让我验证数据提取是否正确。\\n');
