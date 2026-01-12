/**
 * 正确的对比分析：提取 vs 不提取
 * 同一产品"盛利II儲蓄保險至尊"的对比
 */

console.log('=== ✅ 正确数据对比：提取 vs 不提取 ===\n');

// 不提取版本（盛利II儲蓄保險至尊(无提取).pdf）
const noWithdrawal = {
    5: { gcv: 76898, rb: 33699, tb: 5637, total: 116234 },
    6: { gcv: 82232, rb: 39734, tb: 7325, total: 129291 },
    7: { gcv: 87695, rb: 46602, tb: 9104, total: 143401 },
    8: { gcv: 93292, rb: 54390, tb: 11225, total: 158907 },
    9: { gcv: 99030, rb: 63223, tb: 13690, total: 175943 },
    10: { gcv: 104916, rb: 73238, tb: 16590, total: 194744 },
    20: { gcv: 171475, rb: 259124, tb: 66918, total: 497517 },
    30: { gcv: 214964, rb: 773761, tb: 91857, total: 1080582 }
};

// 提取版本（盛利II儲蓄保險至尊.pdf 567提取）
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

console.log('【对比分析1】保证金额（GCV）\n');
console.log('年份 | 不提取 | 提取后 | 差异 | 剩余比例');
console.log('-----|--------|-------|------|---------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const nv = noWithdrawal[year].gcv;
    const wv = withdrawal[year].gcv;
    const diff = wv - nv;
    const ratio = (wv / nv * 100).toFixed(1);
    console.log(`${year} | $${nv.toLocaleString()} | $${wv.toLocaleString()} | $${diff.toLocaleString()} | ${ratio}%`);
});
console.log('\n✓ 发现：提取后GCV固定为10,500，约为不提取的13.6%\\n');

console.log('【对比分析2】增额红利（RB）\\n');
console.log('年份 | 不提取 | 提取后 | 差异 | 剩余比例');
console.log('-----|--------|-------|------|---------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const nv = noWithdrawal[year].rb;
    const wv = withdrawal[year].rb;
    const diff = wv - nv;
    const ratio = (wv / nv * 100).toFixed(1);
    console.log(`${year} | $${nv.toLocaleString()} | $${wv.toLocaleString()} | $${diff.toLocaleString()} | ${ratio}%`);
});
console.log('\n✓ 发现：提取后RB大幅减少，第10年仅剩29.7%\\n');

console.log('【对比分析3】终期红利（TB）\\n');
console.log('年份 | 不提取 | 提取后 | 差异 | 剩余比例');
console.log('-----|--------|-------|------|---------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const nv = noWithdrawal[year].tb;
    const wv = withdrawal[year].tb;
    const diff = wv - nv;
    const ratio = (wv / nv * 100).toFixed(1);
    console.log(`${year} | $${nv.toLocaleString()} | $${wv.toLocaleString()} | $${diff.toLocaleString()} | ${ratio}%`);
});
console.log('\n✓ 发现：提取后TB反而更高！第5年是15.6倍\\n');

console.log('【对比分析4】退保总额\\n');
console.log('年份 | 不提取 | 提取后 | 差异 | 剩余比例');
console.log('-----|--------|-------|------|---------');
[5, 6, 7, 8, 9, 10, 20, 30].forEach(year => {
    const nv = noWithdrawal[year].total;
    const wv = withdrawal[year].total;
    const diff = wv - nv;
    const ratio = (wv / nv * 100).toFixed(1);
    console.log(`${year} | $${nv.toLocaleString()} | $${wv.toLocaleString()} | $${diff.toLocaleString()} | ${ratio}%`);
});
console.log('\n✓ 发现：提取后总价值减少，符合预期');
console.log('  - 第5年：93.9%（减少6.1%）');
console.log('  - 第10年：91.6%（减少8.4%）');
console.log('  - 第20年：83.3%（减少16.7%）');
console.log('  - 第30年：70.8%（减少29.2%）\\n');

console.log('【核心洞察】\\n');
console.log('提取对红利分配的影响：');
console.log('1. GCV：从76,898暴跌到10,500（-86.4%）');
console.log('2. RB：大幅减少（-70%左右）');
console.log('3. TB：大幅增加（+1500%）');
console.log('4. 总体：总价值减少（-6%到-29%）\\n');

console.log('【算法推论】\\n');
console.log('提取改变了红利分配策略：');
console.log('- 大幅减少GCV和RB');
console.log('- 大幅增加TB以补偿');
console.log('- TB的增长率更高，但不足以完全弥补\\n');

console.log('【下一步】\\n');
console.log('需要深入分析：');
console.log('1. 为什么GCV固定在10,500？');
console.log('2. 10,500与总保费150,000是什么关系？（7%）');
console.log('3. TB为什么增加这么多？TB的增长率规律是什么？');
console.log('4. 如何计算任意年份的GCV、RB、TB？\\n');
