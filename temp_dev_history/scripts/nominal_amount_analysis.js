/**
 * 精算师视角：基于"名义金额"的红利分配算法
 * 名义金额 = 总保费 = 150,000（提取后保持不变）
 */

console.log('=== 🎯 基于名义金额的红利分配算法 ===\n');

const nominalAmount = 150000; // 名义金额

// 不提取版本数据
const noWithdrawal = {
    5: { gcv: 76898, rb: 33699, tb: 5637 },
    6: { gcv: 82232, rb: 39734, tb: 7325 },
    10: { gcv: 104916, rb: 73238, tb: 16590 },
    20: { gcv: 171475, rb: 259124, tb: 66918 },
    30: { gcv: 214964, rb: 773761, tb: 91857 }
};

// 提取版本数据（567）
const withdrawal = {
    5: { gcv: 10500, rb: 10584, tb: 88078 },
    6: { gcv: 10500, rb: 12650, tb: 98078 },
    10: { gcv: 10500, rb: 21747, tb: 146082 },
    20: { gcv: 10500, rb: 45993, tb: 357905 },
    30: { gcv: 10500, rb: 74239, tb: 680269 }
};

console.log('【关键概念】名义金额 = $' + nominalAmount.toLocaleString() + '\\n');
console.log('名义金额是红利分配的"基数"，提取后保持不变。\\n');

console.log('【第一部分】不提取版本：各项占名义金额的比例\\n');
console.log('年份 | GCV/名义 | RB/名义 | TB/名义 | 总额/名义');
console.log('-----|---------|---------|---------|----------');
[5, 6, 10, 20, 30].forEach(year => {
    const d = noWithdrawal[year];
    const total = d.gcv + d.rb + d.tb;
    const gcvRatio = (d.gcv / nominalAmount * 100).toFixed(1);
    const rbRatio = (d.rb / nominalAmount * 100).toFixed(1);
    const tbRatio = (d.tb / nominalAmount * 100).toFixed(1);
    const totalRatio = (total / nominalAmount * 100).toFixed(1);
    console.log(`${year} | ${gcvRatio}% | ${rbRatio}% | ${tbRatio}% | ${totalRatio}%`);
});
console.log('\n✓ 不提取：各项占名义金额比例逐年增长\\n');

console.log('【第二部分】提取版本：各项占名义金额的比例\\n');
console.log('年份 | GCV/名义 | RB/名义 | TB/名义 | 总额/名义');
console.log('-----|---------|---------|---------|----------');
[5, 6, 10, 20, 30].forEach(year => {
    const d = withdrawal[year];
    const total = d.gcv + d.rb + d.tb;
    const gcvRatio = (d.gcv / nominalAmount * 100).toFixed(1);
    const rbRatio = (d.rb / nominalAmount * 100).toFixed(1);
    const tbRatio = (d.tb / nominalAmount * 100).toFixed(1);
    const totalRatio = (total / nominalAmount * 100).toFixed(1);
    console.log(`${year} | ${gcvRatio}% | ${rbRatio}% | ${rbRatio}% | ${totalRatio}%`);
});
console.log('\n✓ 提取后：GCV固定为名义金额的7%\\n');

console.log('【第三部分】核心发现：GCV的变化规律\\n');
console.log('不提取：');
console.log(`  第5年：GCV = $76,898 = 名义金额的 ${(76898/nominalAmount*100).toFixed(1)}%`);
console.log(`  第10年：GCV = $104,916 = 名义金额的 ${(104916/nominalAmount*100).toFixed(1)}%`);
console.log(`  第30年：GCV = $214,964 = 名义金额的 ${(214964/nominalAmount*100).toFixed(1)}%\\n`);

console.log('提取后：');
console.log(`  第5-30年：GCV = $10,500 = 名义金额的 ${(10500/nominalAmount*100).toFixed(1)}%`);
console.log('  → GCV固定为名义金额的7%（正好=提取比例！）\\n');

console.log('🔴 关键洞察：');
console.log('提取后，GCV从"动态增长"变为"固定比例"');
console.log('GCV = 名义金额 × 提取比例（7%）\\n');

console.log('【第四部分】精算假设：红利分配模型\\n');

console.log('假设1：不提取时');
console.log('  GCV(t) = 名义金额 × f_GCV(t)');
console.log('  RB(t) = 名义金额 × f_RB(t)');
console.log('  TB(t) = 名义金额 × f_TB(t)');
console.log('  其中f_GCV、f_RB、f_TB是时间函数\\n');

console.log('假设2：提取后');
console.log('  GCV(t) = 名义金额 × 提取比例（固定）');
console.log('  RB(t) = 名义金额 × f_RB\'(t)');
console.log('  TB(t) = 名义金额 × f_TB\'(t)');
console.log('  其中f_RB\'和f_TB\'是调整后的函数\\n');

console.log('假设3：提取的影响');
console.log('  提取 → 改变红利分配函数f(t)');
console.log('  - f_GCV：从动态 → 固定');
console.log('  - f_RB：系数降低');
console.log('  - f_TB：系数升高\\n');

console.log('【第五部分】建立通用算法框架】\\n');

console.log('核心思路：');
console.log('1. 定义名义金额（Nominal Amount）= 总保费');
console.log('2. 定义红利分配函数：f_GCV(t), f_RB(t), f_TB(t)');
console.log('3. 定义提取调整函数：adjust(withdrawal_history)');
console.log('4. 计算：');
console.log('   GCV(t) = 名义金额 × f_GCV(t) × adjust_GCV()');
console.log('   RB(t) = 名义金额 × f_RB(t) × adjust_RB()');
console.log('   TB(t) = 名义金额 × f_TB(t) × adjust_TB()\\n');

console.log('【下一步：需要拟合函数】\\n');
console.log('1. 拟合f_GCV(t)：不提取时GCV的增长曲线');
console.log('2. 拟合f_RB(t)：不提取时RB的增长曲线');
console.log('3. 拟合f_TB(t)：不提取时TB的增长曲线');
console.log('4. 分析adjust_GCV、adjust_RB、adjust_TB与提取历史的关系\\n');

console.log('【精算师的核心工作】\\n');
console.log('就是确定这些函数f(t)和adjust()的具体形式！');
console.log('这需要：');
console.log('- 深入理解保险产品定价原理');
console.log('- 分析历史数据和分红政策');
console.log('- 考虑风险、收益、流动性等多重因素\\n');
