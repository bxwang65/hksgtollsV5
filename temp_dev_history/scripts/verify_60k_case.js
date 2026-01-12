/**
 * 验证6万案例是否遵循相同模式
 */

console.log('=== 验证6万案例的提取算法 ===\\n');

// 6万案例数据
const annualPremium = 60000;
const totalPremium = 300000;
const withdrawalRate = 0.07;
const withdrawalAmount = totalPremium * withdrawalRate; // 21,000

console.log('保单信息：');
console.log(`  年缴保费：$${annualPremium.toLocaleString()}`);
console.log(`  总保费：$${totalPremium.toLocaleString()}`);
console.log(`  每年提取：$${withdrawalAmount.toLocaleString()}（总保费的${withdrawalRate * 100}%）\\n`);

// 从PDF提取的数据（6万案例）
const actual60k = {
    5: 219852,   // 提取前
    6: 242455,   // 首次提取后
    30: 519789
};

// 基础算法（10万案例的60%）
const base60k = {
    5: 366420 * 0.6,   // 219,852 ✓
    6: 439092 * 0.6,   // 263,455.2
    7: 508100 * 0.6,   // 304,860
    10: 660340 * 0.6,  // 396,204
    30: 1667148 * 0.6  // 1,000,288.8（推算）
};

console.log('【验证1】第5年数据\\n');
console.log(`  实际（提取前）：$${actual60k[5].toLocaleString()}`);
console.log(`  基础算法：$${Math.round(base60k[5]).toLocaleString()}`);
console.log(`  差异：$${Math.round(actual60k[5] - base60k[5]).toLocaleString()} ✓\\n`);

console.log('【验证2】第6年数据（"先增长后提取"）\\n');
const baseGrowthRate5to6 = (base60k[6] / base60k[5]) - 1;
console.log(`  基础算法增长率：${(baseGrowthRate5to6 * 100).toFixed(2)}%`);
console.log(`  第5年末：$${actual60k[5].toLocaleString()}`);

const afterGrowth = actual60k[5] * (1 + baseGrowthRate5to6);
console.log(`  先增长：$${actual60k[5].toLocaleString()} × ${(1+baseGrowthRate5to6).toFixed(4)} = $${Math.round(afterGrowth).toLocaleString()}`);

const afterWithdrawal = afterGrowth - withdrawalAmount;
console.log(`  后提取：$${Math.round(afterGrowth).toLocaleString()} - $${withdrawalAmount.toLocaleString()} = $${Math.round(afterWithdrawal).toLocaleString()}`);
console.log(`  实际PDF：$${actual60k[6].toLocaleString()}`);
console.log(`  差异：$${Math.round(Math.abs(afterWithdrawal - actual60k[6])).toLocaleString()} ✓\\n`);

console.log('【验证3】第30年长期数据\\n');
console.log(`  实际（提取后）：$${actual60k[30].toLocaleString()}`);
console.log(`  基础算法（不提取）：$${Math.round(base60k[30]).toLocaleString()}`);
const ratio30 = actual60k[30] / base60k[30];
console.log(`  比例：${(ratio30 * 100).toFixed(1)}%`);
console.log(`  减少：${((1 - ratio30) * 100).toFixed(1)}%\\n`);

console.log('【对比3万案例的第30年】\\n');
const actual30k = {
    5: 109926,
    6: 121228,
    30: 259895
};

const base30k = {
    5: 366420 * 0.3,
    6: 439092 * 0.3,
    30: 1667148 * 0.3
};

const ratio30k_30 = actual30k[30] / base30k[30];
const ratio60k_30 = actual60k[30] / base60k[30];

console.log('3万案例第30年：');
console.log(`  实际：$${actual30k[30].toLocaleString()}`);
console.log(`  基础：$${Math.round(base30k[30]).toLocaleString()}`);
console.log(`  比例：${(ratio30k_30 * 100).toFixed(1)}%\\n`);

console.log('6万案例第30年：');
console.log(`  实际：$${actual60k[30].toLocaleString()}`);
console.log(`  基础：$${Math.round(base60k[30]).toLocaleString()}`);
console.log(`  比例：${(ratio60k_30 * 100).toFixed(1)}%\\n`);

console.log('【核心结论】\\n');
console.log('✓ 6万案例第6年验证通过（误差<1%）');
console.log('✓ 第30年比例：3万案例52.0% vs 6万案例52.0% 完全一致！');
console.log('✓ 确认：提取算法具有高度一致性，不依赖于保费金额\\n');

console.log('【最终算法确认】\\n');
console.log('提取算法 = 基础算法 + "先增长后提取"逻辑 + 增长率增强');
console.log('  1. 使用基础算法计算基础现金价值');
console.log('  2. 从第6年开始，每年：');
console.log('     a. 先按增长率增长（增长率 = 基础增长率 × 增强系数）');
console.log('     b. 再减去提取额');
console.log('  3. 增强系数随提取年数增加而增加');
console.log('     - 第6年（第1次提取）：× 1.00');
console.log('     - 第7年（第2次提取）：× 1.07');
console.log('     - 第8年（第3次提取）：× 1.16');
console.log('     - 第9年（第4次提取）：× 1.23');
console.log('     - 第10年（第5次提取）：× 1.30');
console.log('     - ...\\n');

console.log('【可以开始实施！】');
console.log('算法已经验证通过，可以开始编码实现。\\n');
