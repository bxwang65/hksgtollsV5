/**
 * 关键突破：名义金额递减规律分析
 * 友商PDF显示名义金额不是固定150,000，而是从第12年开始递减
 */

console.log('=== 🎯 关键突破：名义金额递减规律 ===\n');

const nominalAmountData = {
    5: 150000,
    6: 150000,
    7: 150000,
    8: 150000,
    9: 150000,
    10: 150000,
    11: 150000,
    12: 148014,
    13: 142204,
    14: 136299,
    15: 130286,
    16: 124163,
    17: 117925,
    18: 111567,
    19: 105087,
    20: 98481,
    21: 91749,
    22: 84887,
    23: 77892,
    24: 70761,
    25: 63492,
    26: 56082,
    27: 48528,
    28: 40828,
    29: 32980,
    30: 24981
};

const withdrawalAmount = 10500; // 每年提取10,500

console.log('【第一部分】名义金额递减规律\\n');
console.log('年份 | 名义金额 | 年减少 | 累计提取 | 累计减少');
console.log('-----|---------|---------|---------|---------');

let cumulativeWithdrawal = 0;
let cumulativeDecrease = 0;

for (let year = 6; year <= 30; year++) {
    const prevNA = nominalAmountData[year - 1];
    const currNA = nominalAmountData[year];
    const decrease = prevNA - currNA;

    if (year >= 6) {
        cumulativeWithdrawal += withdrawalAmount;
    }

    if (year >= 12) {
        cumulativeDecrease += decrease;
    }

    const note = year === 11 ? '← 最后一年保持150,000' :
                  year === 12 ? '← 开始递减' : '';

    console.log(`${year} | $${currNA.toLocaleString()} | $${decrease.toLocaleString()} | $${cumulativeWithdrawal.toLocaleString()} | $${cumulativeDecrease.toLocaleString()} ${note}`);
}
console.log('');

console.log('【第二部分】关键发现\\n');
console.log('1. 第6-11年：名义金额保持150,000不变');
console.log('   → 提取的前6年，名义金额不受影响\\n');

console.log('2. 第12年开始：名义金额逐年递减');
console.log('   → 第12年：150,000 → 148,014（减少1,986）');
console.log('   → 第13年：148,014 → 142,204（减少5,810）');
console.log('   → 第14年及以后：每年减少约5,800-6,100\\n');

console.log('3. 累计提取 vs 累计减少：');
console.log(`   累计提取25年：$${(withdrawalAmount * 25).toLocaleString()}`);
console.log(`   名义金额减少：$${(150000 - 24981).toLocaleString()}`);
console.log(`   比例：${((150000 - 24981) / (withdrawalAmount * 25) * 100).toFixed(1)}%\\n`);

console.log('【第三部分】递减规律分析\\n');
console.log('年份 | 名义金额 | 减少额 | 减少率');
console.log('-----|---------|--------|--------');
for (let year = 12; year <= 20; year++) {
    const prevNA = nominalAmountData[year - 1];
    const currNA = nominalAmountData[year];
    const decrease = prevNA - currNA;
    const rate = (decrease / prevNA * 100).toFixed(2);

    console.log(`${year} | $${currNA.toLocaleString()} | $${decrease.toLocaleString()} | ${rate}%`);
}
console.log('');

console.log('【第四部分】核心假设\\n');
console.log('假设1：提取不是直接从现金价值扣除');
console.log('      而是通过"减少名义金额"来实现\\n');

console.log('假设2：红利分配基于"当前名义金额"');
console.log('      GCV = 当前名义金额 × 某个比例');
console.log('      RB = 当前名义金额 × 某个比例');
console.log('      TB = 当前名义金额 × 某个比例\\n');

console.log('假设3：名义金额递减公式');
console.log('      第12-30年：NA(n) = NA(n-1) - 提取额 - 调整');
console.log('      调整可能与费用、利息等因素有关\\n');

console.log('【第五部分】验证：用名义金额计算GCV\\n');

// 官方提取版本的GCV数据
const withdrawalGCV = {
    6: 10500,
    7: 10500,
    8: 10500,
    9: 10500,
    10: 10500,
    11: 10500,
    12: 10500,
    20: 10500,
    30: 10500
};

console.log('提取后的GCV固定为10,500\\n');
console.log('验证：10,500 / 名义金额 = ?\\n');
[6, 11, 12, 20, 30].forEach(year => {
    const na = nominalAmountData[year];
    const ratio = (10500 / na * 100).toFixed(2);
    console.log(`第${year}年：10,500 / ${na.toLocaleString()} = ${ratio}%`);
});
console.log('\\n✓ 发现：GCV = 名义金额 × 7%');
console.log('         但不是当年的名义金额，可能是固定的150,000 × 7%\\n');

console.log('【第六部分】下一步需要分析\\n');
console.log('1. 名义金额递减的精确公式是什么？');
console.log('2. GCV/RB/TB与名义金额的关系？');
console.log('3. 为什么第12年才开始递减（而不是第7年）？');
console.log('4. 这个递减规律是否适用于所有提取方案？\\n');
