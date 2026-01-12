/**
 * 寻找通用提取算法规律
 * 基于准确的567和5108数据
 */

console.log('=== 🎯 寻找通用提取算法规律 ===\\n');

// 567提取（准确数据）
const case567 = {
    startYear: 6,
    rate: 0.07,
    amount: 10500,
    bufferYears: 6,  // 第6年开始，第12年开始递减
    decreaseStart: 12,
    nominalAmount: {
        11: 150000,
        12: 148014,  // 首次递减：1,986
        13: 142204,  // 递减：5,810
        20: 98481,
        30: 24981
    }
};

// 5108提取（准确数据）
const case5108 = {
    startYear: 10,
    rate: 0.08,
    amount: 12000,
    bufferYears: 8,  // 第10年开始，第18年开始递减
    decreaseStart: 18,
    nominalAmount: {
        17: 150000,
        18: 146912,  // 首次递减：3,088
        // 19-30年的数据需要用户提供
    },
    total: {
        9: 182958,
        10: 186102,
        11: 188177,
        17: 219495,
        18: 225069
    }
};

console.log('【第一部分】缓冲期规律\\n');

console.log('567提取：');
console.log('  提取开始：第6年');
console.log('  递减开始：第12年');
console.log('  缓冲期：6年');
console.log('  提取比例：7%\\n');

console.log('5108提取：');
console.log('  提取开始：第10年');
console.log('  递减开始：第18年');
console.log('  缓冲期：8年');
console.log('  提取比例：8%\\n');

console.log('规律假设：');
console.log('  缓冲期 = 提取开始年份 + 固定值？');
console.log('  或者：缓冲期与提取比例有关？');
console.log('  7%提取 → 6年缓冲期');
console.log('  8%提取 → 8年缓冲期');
console.log('  → 提取比例越高，缓冲期越长？\\n');

console.log('【第二部分】首次递减额分析\\n');

console.log('567提取第12年首次递减：');
console.log('  减少额：1,986');
console.log('  提取额：10,500');
console.log('  比例：' + (1986 / 10500 * 100).toFixed(1) + '%\\n');

console.log('5108提取第18年首次递减：');
console.log('  减少额：3,088');
console.log('  提取额：12,000');
console.log('  比例：' + (3088 / 12000 * 100).toFixed(1) + '%\\n');

console.log('发现：首次递减额都约为提取额的19-26%');
console.log('      远小于后续年份的递减额\\n');

console.log('【第三部分】增长率分析\\n');

console.log('567提取增长率：');
const growth567_5to6 = ((121228 + 10500) / 109926 - 1) * 100;
console.log('  第5→6年：' + growth567_5to6.toFixed(2) + '%');

const growth567_9to10 = ((178329 + 10500) / 162415 - 1) * 100;
console.log('  第9→10年：' + growth567_9to10.toFixed(2) + '%\\n');

console.log('5108提取增长率：');
const growth5108_9to10 = ((186102 + 12000) / 182958 - 1) * 100;
console.log('  第9→10年：' + growth5108_9to10.toFixed(2) + '%');

const growth5108_10to11 = ((188177 + 12000) / 186102 - 1) * 100;
console.log('  第10→11年：' + growth5108_10to11.toFixed(2) + '%');

const growth5108_17to18 = ((225069 + 12000) / 219495 - 1) * 100;
console.log('  第17→18年：' + growth5108_17to18.toFixed(2) + '%\\n');

console.log('发现：5108提取的增长率远低于567提取');
console.log('      提取比例越高，增长率越低\\n');

console.log('【第四部分】核心规律总结\\n');

console.log('规律1：缓冲期');
console.log('  567提取（7%）：6年缓冲期');
console.log('  5108提取（8%）：8年缓冲期');
console.log('  → 可能：缓冲期 = 提取比例 × 100？');
console.log('    7% → 7年（实际6年）');
console.log('    8% → 8年（实际8年）\\n');

console.log('规律2：增长率衰减');
console.log('  567提取（7%）：增长率约8-20%');
console.log('  5108提取（8%）：增长率约1-7%');
console.log('  → 提取比例每增加1%，增长率降低约？%\\n');

console.log('规律3：名义金额递减');
console.log('  缓冲期后开始递减');
console.log('  首次递减额约为提取额的20-25%');
console.log('  后续递减额约为提取额的50-60%\\n');

console.log('【第五部分】建立通用算法框架\\n');

console.log('function calculateWithdrawal(options) {');
console.log('  const {');
console.log('    startYear,      // 提取开始年份');
console.log('    rate,           // 提取比例（0.07, 0.08等）');
console.log('    totalPremium    // 总保费（名义金额初始值）');
console.log('  } = options;');
console.log('  ');
console.log('  const withdrawalAmount = totalPremium × rate;');
console.log('  const nominalAmount = totalPremium;');
console.log('  ');
console.log('  // 计算缓冲期');
console.log('  const bufferYears = Math.round(rate × 100);  // 7%→7年, 8%→8年');
console.log('  const decreaseStartYear = startYear + bufferYears;');
console.log('  ');
console.log('  // 计算增长率衰减');
console.log('  const baseGrowthRate = 0.20;  // 不提取时的增长率');
console.log('  const growthDecay = rate × 2;  // 提取比例影响增长率');
console.log('  const actualGrowthRate = baseGrowthRate - growthDecay;');
console.log('  ');
console.log('  // 计算名义金额递减');
console.log('  if (year >= decreaseStartYear) {');
console.log('    const firstDecrease = withdrawalAmount × 0.2;');
console.log('    const subsequentDecrease = withdrawalAmount × 0.55;');
console.log('    nominalAmount -= decrease;');
console.log('  }');
console.log('  ');
console.log('  // 计算GCV/RB/TB（基于名义金额）');
console.log('  ...');
console.log('}\\n');

console.log('【第六部分：需要验证的假设】\\n');

console.log('1. 缓冲期 = 提取比例 × 100？（需要更多数据验证）');
console.log('2. 增长率衰减与提取比例的关系？');
console.log('3. 名义金额递减公式是否通用？');
console.log('4. GCV/RB/TB的计算方式？\\n');

console.log('【需要更多数据】\\n');
console.log('为了验证和优化算法，需要：');
console.log('1. 5108提取的第20、30年数据');
console.log('2. 5108提取第18-30年的名义金额变化');
console.log('3. 其他提取比例的案例（5%、10%）');
console.log('4. 其他提取开始年份的案例\\n');
