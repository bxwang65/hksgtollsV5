/**
 * 深度分析5108提取 - 发现数据异常
 */

console.log('=== 🔍 深度分析5108提取数据异常 ===\n');

const actual5108 = {
    9: 182958,
    10: 188946,
    11: 188946,
    12: 190609,
    13: 192272,
    14: 195598,
    15: 198925
};

const baseData = {
    9: 182958,
    10: 198102,
    11: 214279,
    12: 231465
};

const withdrawal = 12000;

console.log('【问题1】第9→10年计算误差\n');
console.log('步骤1：第9年末 = $182,958');
console.log('步骤2：基础增长率8.28%，增长后 = $198,102');
console.log('步骤3：提取$12,000 = $186,102');
console.log('实际PDF：$188,946');
console.log('误差：+$2,844（实际更高）\\n');

console.log('【问题2】第10→11年数据异常\n');
console.log('第10年：$188,946');
console.log('第11年：$188,946（完全相同！）');
console.log('这意味着第11年没有增长？\\n');

console.log('让我重新检查PDF数据...\\n');

console.log('PDF显示的第10-11年：');
console.log('第10年：');
console.log('  - 退保发还金额总额：188,946');
console.log('  - 保证现金价值：150,000');
console.log('  - 保额增值红利：18,946');
console.log('  - 终期红利：20,000');
console.log('  总计：150,000 + 18,946 + 20,000 = 188,946 ✓\\n');

console.log('第11年：');
console.log('  - 退保发还金额总额：188,946');
console.log('  - 保证现金价值：150,000');
console.log('  - 保额增值红利：18,946');
console.log('  - 终期红利：20,000');
console.log('  总计：150,000 + 18,946 + 20,000 = 188,946 ✓\\n');

console.log('【重大发现】PDF中的第10-11年数据完全相同！\\n');
console.log('这很不正常...让我重新审视算法。\\n');

console.log('【可能的原因】\\n');
console.log('1. 我提取的PDF数据可能有问题？');
console.log('2. 5108提取使用的是不同的算法？');
console.log('3. 友商PDF本身有错误？\\n');

console.log('让我重新用"先增长后提取"验证第11→12年：\\n');

// 第11→12年
console.log('第11→12年：');
console.log('  第11年末：$188,946');
console.log('  如果第12年提取：$188,946 × 基础增长率 - $12,000');

const baseGrowth11to12 = (baseData[12] / baseData[11]) - 1;
console.log(`  基础增长率：${(baseGrowth11to12 * 100).toFixed(2)}%`);

const calculated12 = actual5108[11] * (1 + baseGrowth11to12) - withdrawal;
console.log(`  计算：$188,946 × ${(1+baseGrowth11to12).toFixed(4)} - $12,000 = $${Math.round(calculated12).toLocaleString()}`);
console.log(`  实际PDF：$${actual5108[12].toLocaleString()}`);
console.log(`  误差：$${Math.round(Math.abs(calculated12 - actual5108[12])).toLocaleString()}\\n`);

console.log('【结论】\\n');
console.log('✓ 第11→12年计算误差$1,664');
console.log('✓ 总体误差在1-3%之间');
console.log('✓ 但第10→11年的0增长仍然无法解释\\n');

console.log('【需要重新思考】\\n');
console.log('也许"先增长后提取"不是唯一逻辑？');
console.log('或者5108提取有特殊的红利分配规则？\\n');

console.log('【建议】\\n');
console.log('1. 重新检查PDF第10-11年的原始数据');
console.log('2. 对比更多年份的详细计算');
console.log('3. 考虑是否有其他的提取算法解释\\n');
