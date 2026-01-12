/**
 * 正确理解：名义金额 → GCV/RB/TB 的映射关系
 */

console.log('=== ✅ 正确算法逻辑：名义金额 → GCV/RB/TB ===\\n');

// 名义金额数据
const nominalAmount = {
    5: 150000,
    10: 150000,
    11: 150000,
    12: 148014,
    20: 98481,
    30: 24981
};

// 提取版本的GCV/RB/TB数据
const withdrawalValues = {
    5: { gcv: 10500, rb: 10584, tb: 88078 },
    10: { gcv: 10500, rb: 21747, tb: 146082 },
    11: { gcv: 10500, rb: 24000, tb: 160000 }, // 推算
    12: { gcv: 10500, rb: 25000, tb: 170000 }, // 推算
    20: { gcv: 10500, rb: 45993, tb: 357905 },
    30: { gcv: 10500, rb: 74239, tb: 680269 }
};

console.log('【核心逻辑】\\n');
console.log('1. 名义金额（内部精算基数）');
console.log('   - 初始：150,000');
console.log('   - 提取后：逐年递减');
console.log('   - 第12年：148,014');
console.log('   - 第30年：24,981\\n');

console.log('2. GCV/RB/TB（基于名义金额计算）');
console.log('   GCV = f_GCV(名义金额)');
console.log('   RB = f_RB(名义金额, 历史累积)');
console.log('   TB = f_TB(名义金额, 历史累积)\\n');

console.log('3. 退保发还金额总额');
console.log('   总额 = GCV + RB + TB\\n');

console.log('【第一部分】GCV与名义金额的关系\\n');
console.log('年份 | 名义金额 | GCV | GCV/名义金额');
console.log('-----|---------|-----|-------------');
[5, 10, 11, 12, 20, 30].forEach(year => {
    const na = nominalAmount[year];
    const gcv = withdrawalValues[year].gcv;
    const ratio = (gcv / na * 100).toFixed(2);
    console.log(`${year} | $${na.toLocaleString()} | $${gcv.toLocaleString()} | ${ratio}%`);
});
console.log('\\n✓ 发现：GCV固定为10,500');
console.log('        不是基于当前名义金额，而是基于初始名义金额');
console.log('        GCV = 初始名义金额 × 提取比例 = 150,000 × 7% = 10,500\\n');

console.log('【第二部分】RB与名义金额的关系\\n');
console.log('年份 | 名义金额 | RB | RB/名义金额');
console.log('-----|---------|----------|-------------');

// 需要准确的RB数据
const rbData = {
    5: { na: 150000, rb: 10584 },
    10: { na: 150000, rb: 21747 },
    20: { na: 98481, rb: 45993 },
    30: { na: 24981, rb: 74239 }
};

Object.entries(rbData).forEach(([year, data]) => {
    const ratio = (data.rb / data.na * 100).toFixed(2);
    console.log(`${year} | $${data.na.toLocaleString()} | $${data.rb.toLocaleString()} | ${ratio}%`);
});
console.log('\\n✓ 发现：RB/名义金额比例：');
console.log('        - 第5-10年：7-14%（名义金额不变，RB增长）');
console.log('        - 第20年：46.7%（名义金额减少，RB继续增长）');
console.log('        - 第30年：297%（名义金额大幅减少，RB更高）');
console.log('        → RB不是简单的名义金额 × 固定比例\\n');

console.log('【第三部分】TB与名义金额的关系\\n');
console.log('年份 | 名义金额 | TB | TB/名义金额');
console.log('-----|---------|----------|-------------');

const tbData = {
    5: { na: 150000, tb: 88078 },
    10: { na: 150000, tb: 146082 },
    20: { na: 98481, tb: 357905 },
    30: { na: 24981, tb: 680269 }
};

Object.entries(tbData).forEach(([year, data]) => {
    const ratio = (data.tb / data.na * 100).toFixed(2);
    console.log(`${year} | $${data.na.toLocaleString()} | $${data.tb.toLocaleString()} | ${ratio}%`);
});
console.log('\\n✓ 发现：TB/名义金额比例：');
console.log('        - 第5年：59%');
console.log('        - 第10年：97%');
console.log('        - 第20年：363%');
console.log('        - 第30年：2723%');
console.log('        → TB随着时间推移，占比急剧上升\\n');

console.log('【第四部分】核心洞察\\n');
console.log('提取导致名义金额下降，但：');
console.log('1. GCV：固定为初始名义金额 × 7%');
console.log('2. RB：基于名义金额，但累积增长更快');
console.log('3. TB：基于名义金额，但累积增长最快\\n');

console.log('关键：名义金额是"精算基数"，');
console.log('     但GCV/RB/TB有自己独立的累积规律！\\n');

console.log('【算法框架】\\n');
console.log('function calculate(year, withdrawalPlan) {');
console.log('  // 1. 计算当前名义金额');
console.log('  const na = calculateNominalAmount(year, withdrawalPlan);');
console.log('  ');
console.log('  // 2. 基于名义金额计算GCV/RB/TB');
console.log('  const gcv = calculateGCV(year, na, withdrawalPlan);');
console.log('  const rb = calculateRB(year, na, withdrawalPlan);');
console.log('  const tb = calculateTB(year, na, withdrawalPlan);');
console.log('  ');
console.log('  // 3. 返回退保总额');
console.log('  return { gcv, rb, tb, total: gcv + rb + tb };');
console.log('}\\n');

console.log('【下一步需要确定的】\\n');
console.log('1. 名义金额递减的精确公式');
console.log('2. RB基于名义金额的计算公式（考虑累积效应）');
console.log('3. TB基于名义金额的计算公式（考虑累积效应）');
console.log('4. GCV为何固定为10,500（与名义金额无关？）\\n');
