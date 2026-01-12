/**
 * 提取算法综合分析 - 最终版本
 * 对比567提取 vs 5108提取
 */

console.log('=== 提取算法综合分析 ===\n');

// ================================
// 567提取（第6年提取7%）
// ================================
console.log('【方案A：567提取】第6年开始提取总保费的7%\n');

const data567 = {
    5: 109926,  // 提取前
    6: 121228,  // 首次提取后
    7: 131155,
    8: 138878,
    9: 140541,
    10: 145186,
    20: 205488,
    30: 259895
};

const base567 = {
    5: 109926,
    6: 131728,
    7: 152430,
    8: 170756,
    9: 182958,
    10: 198102
};

console.log('验证"先增长后提取"：');
console.log(`第5年末：$${data567[5].toLocaleString()}`);
const baseGrowth5to6 = (base567[6] / base567[5]) - 1;
console.log(`基础增长率：${(baseGrowth5to6 * 100).toFixed(2)}%`);

const calc567 = data567[5] * (1 + baseGrowth5to6) - 10500;
console.log(`计算：$${data567[5].toLocaleString()} × 1.1983 - $10,500 = $${Math.round(calc567).toLocaleString()}`);
console.log(`实际：$${data567[6].toLocaleString()}`);
console.log(`误差：$${Math.round(Math.abs(calc567 - data567[6])).toLocaleString()} ✓\\n`);

// ================================
// 5108提取（第10年提取8%）
// ================================
console.log('【方案B：5108提取】第10年开始提取总保费的8%\n');

const data5108 = {
    9: 182958,  // 提取前
    10: 188946, // 首次提取后
    11: 188946, // 停滞期！
    12: 190609,
    20: 234574,
    30: 462262
};

const base5108 = {
    9: 182958,
    10: 198102,
    11: 214279,
    12: 231465
};

console.log('验证"先增长后提取"：');
console.log(`第9年末：$${data5108[9].toLocaleString()}`);
const baseGrowth9to10 = (base5108[10] / base5108[9]) - 1;
console.log(`基础增长率：${(baseGrowth9to10 * 100).toFixed(2)}%`);

const calc5108 = data5108[9] * (1 + baseGrowth9to10) - 12000;
console.log(`计算：$${data5108[9].toLocaleString()} × 1.0828 - $12,000 = $${Math.round(calc5108).toLocaleString()}`);
console.log(`实际：$${data5108[10].toLocaleString()}`);
console.log(`误差：$${Math.round(Math.abs(calc5108 - data5108[10])).toLocaleString()} ✗\\n`);

console.log('【异常现象】第10→11年停滞期：');
console.log(`第10年：$${data5108[10].toLocaleString()}`);
console.log(`第11年：$${data5108[11].toLocaleString()} ← 完全相同！`);
console.log(`第12年：$${data5108[12].toLocaleString()} ← 恢复增长\\n`);

// ================================
// 核心差异总结
// ================================
console.log('【核心差异总结】\\n');

console.log('1. 567提取（7%）：');
console.log('   ✓ "先增长后提取"算法完美匹配');
console.log('   ✓ 第6年误差：$0');
console.log('   ✓ 无停滞期，持续增长');
console.log('   ✓ 增长率有增强效应（第6→7年：×1.07）\\n');

console.log('2. 5108提取（8%）：');
console.log('   ✗ "先增长后提取"算法有误差（$2,844）');
console.log('   ✓ 第10-11年有停滞期（官方确认）');
console.log('   ✓ 第12年开始恢复增长');
console.log('   ? 算法逻辑可能与567不同\\n');

// ================================
// 算法实施建议
// ================================
console.log('【算法实施建议】\\n');

console.log('方案1：分情况处理（推荐）');
console.log('  567提取（7%）：');
console.log('    - 使用"先增长后提取" + 增长率增强');
console.log('    - 增强系数：1.00 → 1.07 → 1.16 → 1.23 → 1.30');
console.log('    - 公式：CV[n] = CV[n-1] × (基础增长率 × 增强系数) - 提取额\\n');

console.log('  5108提取（8%）：');
console.log('    - 首次提取后增加停滞期（1-2年）');
console.log('    - 停滞期：CV[n] = CV[n-1]');
console.log('    - 恢复增长后：使用增强增长率\\n');

console.log('方案2：统一算法（简化）');
console.log('  - 所有提取都使用"先增长后提取"');
console.log('  - 根据提取比例调整增长率增强系数');
console.log('  - 7%提取：增强系数较高');
console.log('  - 8%提取：增强系数较低，可能出现停滞期\\n');

console.log('【下一步行动】\\n');
console.log('1. 先实现567提取（验证最完整）');
console.log('2. 添加提取参数：');
console.log('   - 提取开始年份（withdrawalStartYear）');
console.log('   - 提取比例（withdrawalRate）');
console.log('   - 是否有停滞期（hasStagnationPeriod）');
console.log('3. 测试并验证结果');
console.log('4. 再考虑5108提取的特殊处理\\n');

console.log('【参数配置建议】\\n');
console.log('提取参数结构：');
console.log('{');
console.log('  enableWithdrawal: true,');
console.log('  withdrawalStartYear: 6,      // 提取开始年份');
console.log('  withdrawalRate: 7,           // 提取比例（%）');
console.log('  withdrawalAmount: 10500,     // 提取金额');
console.log('  stagnationYears: 0,          // 停滞期年数（5108为1）');
console.log('  growthEnhancement: true      // 是否启用增长率增强');
console.log('}\\n');
