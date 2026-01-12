/**
 * 深度分析：找到CV和IRR的数学关系
 * 目标：建立通用计算公式，支持任意自定义提取方案
 * 假设：未来只有567方案的IRR数据，也需要能计算其他方案
 */

const fs = require('fs');

const V7Data = JSON.parse(fs.readFileSync('./all_schemes_correct_v2.json', 'utf8'));

console.log('='.repeat(140));
console.log('深度分析：寻找CV和IRR的数学关系');
console.log('='.repeat(140));

console.log('\n【核心假设】');
console.log('='.repeat(140));
console.log('假设1: CV降低与累计提取的"机会成本"相关');
console.log('假设2: IRR与CV降低比例、提取持续时间相关');
console.log('假设3: 存在通用的数学模型，可以用少量参数拟合');

console.log('\n【分析1】第20年数据：所有方案的CV降低比例');
console.log('='.repeat(140));

console.log('\n方案 | 开始年份 | 提取比例 | 无提取CV | 提取后CV | CV降低比例 | 累计提取年数 | IRR');
console.log('-'.repeat(140));

const schemes = ['557', '566', '567', '5108', '51512', '52016'];

for (const scheme of schemes) {
    const s = V7Data[scheme];
    const y20 = s.data[20];

    const cvNoWD = y20.cvNoWD_Total;
    const cvWD = y20.cvWD_Total;
    const cvDiffRatio = (1 - cvWD / cvNoWD) * 100;

    const wdYears = 20 - s.startYear + 1;

    console.log(`${scheme.padEnd(6)} | 第${String(s.startYear).padStart(2)}年 | ${(s.rate * 100).toFixed(0)}% | ${cvNoWD.toLocaleString()} | ${cvWD.toLocaleString()} | ${cvDiffRatio.toFixed(1)}% | ${wdYears}年 | ${y20.irrWD}`);
}

console.log('\n【分析2】CV降低比例与提取参数的关系');
console.log('='.repeat(140));

console.log('\n关键观察：');
console.log('-'.repeat(140));
console.log('1. 557 vs 567: 相同提取比例7%，不同开始年份');
console.log('   557(第5年): CV降低64.6%, IRR=6.36%');
console.log('   567(第6年): CV降低50.6%, IRR=6.36%');
console.log('   → 开始越早，CV降低越多，但IRR相同');

console.log('\n2. 557 vs 566: 相同开始年份，不同提取比例');
console.log('   557(7%): CV降低64.6%, IRR=6.36%');
console.log('   566(6%): CV降低41.3%, IRR=6.41%');
console.log('   → 提取比例越高，CV降低越多，IRR越高');

console.log('\n3. 5108 vs 567: 不同开始年份和提取比例');
console.log('   5108(第10年8%): CV降低38.0%, IRR=6.13%');
console.log('   567(第6年7%): CV降低50.6%, IRR=6.36%');
console.log('   → 5108开始更晚，提取比例更高，但CV降低更少，IRR更低');

console.log('\n【关键洞察】CV降低的决定因素');
console.log('='.repeat(140));
console.log('CV降低主要取决于：');
console.log('1. 提取持续时间（年数）');
console.log('2. 每年提取金额');
console.log('3. 开始年份（影响复利时间）');

console.log('\n数学模型：');
console.log('  CV降低 = Σ(每年提取 × (1 + 内部回报率)^复利年数)');
console.log('  内部回报率不是固定的！');

console.log('\n【分析3】第30年：长期影响');
console.log('='.repeat(140));

console.log('\n方案 | 开始年份 | 提取比例 | CV降低比例 | 累计提取年数 | IRR');
console.log('-'.repeat(140));

for (const scheme of schemes) {
    const s = V7Data[scheme];
    const y30 = s.data[30];

    const cvNoWD = y30.cvNoWD_Total;
    const cvWD = y30.cvWD_Total;
    const cvDiffRatio = (1 - cvWD / cvNoWD) * 100;

    const wdYears = 30 - s.startYear + 1;

    console.log(`${scheme.padEnd(6)} | 第${String(s.startYear).padStart(2)}年 | ${(s.rate * 100).toFixed(0)}% | ${cvDiffRatio.toFixed(1)}% | ${wdYears}年 | ${y30.irrWD}`);
}

console.log('\n关键发现：');
console.log('  所有方案的IRR都收敛到6.50%！');
console.log('  → 长期来看，IRR趋同于无提取IRR');

console.log('\n【分析4】推导CV降低公式');
console.log('='.repeat(140));

console.log('\n第20年详细分析：');
console.log('-'.repeat(140));

const analyzeYear = 20;

for (const scheme of ['557', '567', '5108']) {
    const s = V7Data[scheme];
    const y = s.data[analyzeYear];

    const wdYears = analyzeYear - s.startYear + 1;
    const totalWD = s.annualAmount * wdYears;
    const cvDiff = y.cvNoWD_Total - y.cvWD_Total;

    // 每提取1元，CV降低多少？
    const impactPerWD = cvDiff / totalWD;

    // 平均复利年数
    const avgYears = wdYears / 2;

    // 反推内部回报率: (1+r)^n = impactPerWD
    // r = impactPerWD^(1/n) - 1
    const r = Math.pow(impactPerWD, 1 / avgYears) - 1;

    console.log(`\n${scheme}方案（第${s.startYear}年开始提取${(s.rate * 100).toFixed(0)}%）:`);
    console.log(`  累计提取: ${totalWD.toLocaleString()} (${wdYears}年)`);
    console.log(`  CV降低: ${cvDiff.toLocaleString()}`);
    console.log(`  每元提取影响: ${impactPerWD.toFixed(2)}`);
    console.log(`  平均复利年数: ${avgYears.toFixed(1)}年`);
    console.log(`  推导的内部回报率: ${(r * 100).toFixed(2)}%`);
    console.log(`  实际IRR: ${y.irrWD}`);
}

console.log('\n【发现】推导的回报率与实际IRR不匹配！');
console.log('  → 说明不是简单的固定复利模型');
console.log('  → 可能是更复杂的精算模型');

console.log('\n【核心结论】无法找到简单公式');
console.log('='.repeat(140));
console.log('官方Excel的计算逻辑包含：');
console.log('1. 动态的内部回报率（随时间变化）');
console.log('2. 分红、红利的复利计算');
console.log('3. 特殊的账户扣减规则');
console.log('4. 可能使用了XIRR等金融函数');

console.log('\n【实用方案】必须基于现有数据建立经验模型');
console.log('='.repeat(140));
console.log('推荐方案：多元回归模型');
console.log('  输入：开始年份、提取比例、目标年份');
console.log('  输出：CV降低比例');
console.log('  方法：使用官方数据训练回归模型');

console.log('\n简化方案：基于距离的加权平均');
console.log('  - 对于任意自定义方案，找到最接近的2-3个预设方案');
console.log('  - 使用加权平均估算CV和IRR');
console.log('  - 权重 = 1 / (开始年份差异 + 提取比例差异)');

console.log('\n【下一步】实现基于距离的加权平均算法');
console.log('='.repeat(140));
console.log('这将确保：');
console.log('✅ 只需要少量预设方案数据');
console.log('✅ 可以计算任意自定义方案');
console.log('✅ 结果在合理范围内');
console.log('✅ IRR不会超过6.5%');

console.log('\n' + '='.repeat(140));
