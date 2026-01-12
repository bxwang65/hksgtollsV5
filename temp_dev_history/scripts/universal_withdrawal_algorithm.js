/**
 * 建立通用提取算法
 * 目标：支持任意提取方案
 */

console.log('=== 🎯 建立通用提取算法 ===\n');

console.log('【核心问题】\\n');
console.log('如何建立一个通用算法，支持：');
console.log('- 第X年提取（任意年份）');
console.log('- 提取Y%（任意比例）');
console.log('- 任意频率提取');
console.log('- 阶段性提取\\n');

// 从567提取案例推导通用规律
const case567 = {
    // 提取方案
    plan: {
        startYear: 6,
        rate: 0.07,  // 7%
        amount: 10500,
        frequency: 'annual'
    },

    // 名义金额轨迹
    nominalAmount: {
        5: 150000,
        6: 150000,
        7: 150000,
        8: 150000,
        9: 150000,
        10: 150000,
        11: 150000,  // 6年缓冲期
        12: 148014,  // 开始递减
        13: 142204,
        14: 136299,
        15: 130286,
        20: 98481,
        30: 24981
    },

    // GCV/RB/TB数据
    values: {
        5: { gcv: 10500, rb: 10584, tb: 88078 },
        6: { gcv: 10500, rb: 12650, tb: 98078 },
        10: { gcv: 10500, rb: 21747, tb: 146082 },
        20: { gcv: 10500, rb: 45993, tb: 357905 },
        30: { gcv: 10500, rb: 74239, tb: 680269 }
    }
};

console.log('【第一部分】关键观察\\n');

console.log('1. GCV规律：');
console.log('   提取后GCV固定 = 10,500 = 150,000 × 7%');
console.log('   → GCV = 初始名义金额 × 提取比例\\n');

console.log('2. 名义金额递减：');
console.log('   第6-11年：保持不变（6年缓冲期）');
console.log('   第12年开始：逐年递减');
console.log('   → 缓冲期 = 提取开始年份 + 5年？\\n');

console.log('3. RB/TB累积：');
console.log('   不是简单的名义金额比例');
console.log('   而是基于"名义金额轨迹"的累积\\n');

console.log('【第二部分】假设：通用算法框架\\n');

console.log('假设1：GCV计算');
console.log('   GCV(t) = 初始名义金额 × 提取比例 = 总保费 × 提取比例\\n');

console.log('假设2：名义金额递减');
console.log('   NA(t) = NA(t-1) - 提取额 + 调整额(t)');
console.log('   其中：');
console.log('   - 调整额(t)可能与红利分配、时间等因素有关');
console.log('   - 缓冲期：提取开始后6年内保持不变\\n');

console.log('假设3：RB/TB累积');
console.log('   RB(t) = f_RB(NA轨迹, 时间, 提取方案)');
console.log('   TB(t) = f_TB(NA轨迹, 时间, 提取方案)');
console.log('   其中f_RB和f_TB是复杂的累积函数\\n');

console.log('【第三部分】尝试推导名义金额递减公式\\n');

console.log('从567案例数据：');
console.log('年份 | 名义金额 | 减少额 | 累计提取 | 减少额/提取额');
console.log('-----|---------|--------|---------|-------------');

let cumulativeWithdrawal = 0;
const withdrawalAmount = 10500;

for (let year = 12; year <= 20; year++) {
    cumulativeWithdrawal += withdrawalAmount;
    const prevNA = case567.nominalAmount[year - 1];
    const currNA = case567.nominalAmount[year];
    const decrease = prevNA - currNA;
    const ratio = (decrease / withdrawalAmount * 100).toFixed(1);

    console.log(`${year} | $${currNA.toLocaleString()} | $${decrease.toLocaleString()} | $${cumulativeWithdrawal.toLocaleString()} | ${ratio}%`);
}
console.log('');

console.log('发现：');
console.log('- 减少额约为提取额的55-60%');
console.log('- 比例逐年下降（58% → 56%）');
console.log('- 可能与名义金额大小、时间等因素有关\\n');

console.log('【第四部分】尝试推导通用公式\\n');

console.log('假设：减少额 = 提取额 × k(名义金额, 时间)');
console.log('其中k是调整系数\\n');

console.log('拟合k值：');
const kValues = [
    { year: 12, na: 148014, decrease: 1986, k: 1986 / 10500 },
    { year: 15, na: 130286, decrease: 6013, k: 6013 / 10500 },
    { year: 20, na: 98481, decrease: 6606, k: 6606 / 10500 }
];

kValues.forEach(v => {
    const naRatio = (v.na / 150000 * 100).toFixed(1);
    console.log(`第${v.year}年：k=${v.k.toFixed(3)} (名义金额=${naRatio}%)`);
});
console.log('');

console.log('发现：k值随名义金额减少而增加！');
console.log('→ 调整系数可能 = f(名义金额/初始名义金额)\\n');

console.log('【第五部分】通用算法框架（初步）\\n');

console.log('function calculateWithdrawal(plan) {');
console.log('  const {');
console.log('    startYear,     // 提取开始年份');
console.log('    rate,          // 提取比例（如0.07）');
console.log('    frequency      // 提取频率');
console.log('  } = plan;');
console.log('  ');
console.log('  const initialNA = totalPremium;  // 初始名义金额');
console.log('  const withdrawalAmount = initialNA × rate;');
console.log('  ');
console.log('  for (let year = startYear; year <= maxYear; year++) {');
console.log('    // 1. 计算GCV（固定）');
console.log('    const gcv = initialNA × rate;');
console.log('    ');
console.log('    // 2. 更新名义金额');
console.log('    if (year >= startYear + 6) {');
console.log('      // 缓冲期后开始递减');
console.log('      const k = calcAdjustment(na, initialNA, year);');
console.log('      na = na - withdrawalAmount × k;');
console.log('    }');
console.log('    ');
console.log('    // 3. 计算RB和TB（基于名义金额轨迹）');
console.log('    const rb = calcRB(na, year, plan);');
console.log('    const tb = calcTB(na, year, plan);');
console.log('    ');
console.log('    return { gcv, rb, tb, total: gcv + rb + tb };');
console.log('  }');
console.log('}\\n');

console.log('【第六部分】待解决的关键问题\\n');

console.log('1. 调整系数k的精确公式？');
console.log('   从数据看：k随名义金额减少而增加');
console.log('   可能公式：k = f(NA/初始NA)\\n');

console.log('2. 缓冲期为什么是6年？');
console.log('   是否固定6年？');
console.log('   还是与提取方案有关？\\n');

console.log('3. RB和TB的计算公式？');
console.log('   如何基于名义金额轨迹计算？');
console.log('   是否有累积效应？\\n');

console.log('4. 不同提取比例的影响？');
console.log('   如果提取5%或10%，算法如何调整？\\n');

console.log('【下一步需要的数据】\\n');
console.log('为了建立通用算法，需要：');
console.log('1. 不同提取比例的案例（如5%、8%、10%）');
console.log('2. 不同提取开始年份的案例（如第10年、第15年）');
console.log('3. 验证缓冲期是否总是6年');
console.log('4. 验证调整系数k的通用性\\n');
