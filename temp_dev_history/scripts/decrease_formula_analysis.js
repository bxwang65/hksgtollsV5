/**
 * 分析名义金额递减的精确公式
 */

console.log('=== 分析名义金额递减公式 ===\n');

// 名义金额数据
const na = {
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
    25: 63492,
    30: 24981
};

const withdrawal = 10500;

console.log('【假设1】NA(n) = NA(n-1) - 提取额 + 调整\\n');
console.log('年份 | 计算值 | 实际值 | 调整额 | 调整比例');
console.log('-----|--------|--------|--------|---------');

for (let year = 12; year <= 20; year++) {
    const prevNA = na[year - 1];
    const actualNA = na[year];
    const decrease = prevNA - actualNA;

    // 如果直接减去提取额
    const simpleCalc = prevNA - withdrawal;
    const adjustment = actualNA - simpleCalc;
    const adjustmentRatio = (adjustment / withdrawal * 100).toFixed(1);

    console.log(`${year} | $${simpleCalc.toLocaleString()} | $${actualNA.toLocaleString()} | $${adjustment.toLocaleString()} | ${adjustmentRatio}%`);
}
console.log('');

console.log('【发现】调整额为正数，说明实际减少少于提取额');
console.log('      可能是因为：红利分配、利息等因素\\n');

console.log('【假设2】NA递减率 = f(累计提取)\\n');
console.log('年份 | 名义金额 | 累计提取 | NA/初始NA | 递减率');
console.log('-----|---------|---------|----------|--------');

let cumulativeWithdrawal = 63000; // 第11年末
for (let year = 12; year <= 30; year++) {
    cumulativeWithdrawal += withdrawal;
    const currentNA = na[year];
    const ratio = (currentNA / 150000 * 100).toFixed(1);
    const decreaseRate = ((150000 - currentNA) / 150000 * 100).toFixed(1);

    if (year <= 20 || year === 25 || year === 30) {
        console.log(`${year} | $${currentNA.toLocaleString()} | $${cumulativeWithdrawal.toLocaleString()} | ${ratio}% | ${decreaseRate}%`);
    }
}
console.log('');

console.log('【拟合公式】\\n');
console.log('观察递减率的变化：');
console.log('第12年：递减1.33%（累计提取73,500）');
console.log('第20年：递减34.35%（累计提取157,500）');
console.log('第30年：递减83.35%（累计提取262,500）\\n');

console.log('尝试拟合：递减率 = k × 累计提取率');
const k12 = 1.33 / (73500 / 150000 * 100);
const k20 = 34.35 / (157500 / 150000 * 100);
const k30 = 83.35 / (262500 / 150000 * 100);

console.log(`第12年：k = ${k12.toFixed(4)}`);
console.log(`第20年：k = ${k20.toFixed(4)}`);
console.log(`第30年：k = ${k30.toFixed(4)}`);
console.log('→ k值不稳定，不是简单线性关系\\n');

console.log('【假设3】NA(n) = NA(n-1) × (1 - 递减率)\\n');
console.log('年份 | 递减率 | 复合验证');
console.log('-----|--------|---------');

let calculatedNA = 150000;
for (let year = 12; year <= 20; year++) {
    const actualNA = na[year];
    const prevNA = na[year - 1];
    const rate = ((prevNA - actualNA) / prevNA * 100).toFixed(2);

    const diff = Math.abs(calculatedNA - actualNA);
    const match = diff < 100 ? '✓' : '✗';

    console.log(`${year} | ${rate}% | 计算$${calculatedNA.toLocaleString()} vs 实际$${actualNA.toLocaleString()} ${match}`);

    calculatedNA = actualNA;
}
console.log('');

console.log('【核心结论】\\n');
console.log('✓ 名义金额从第12年开始递减');
console.log('✓ 递减率逐年增加（1.3% → 6.7%）');
console.log('✓ 递减额约为提取额的50-60%');
console.log('✓ 累计提取$262,500，名义金额减少$125,019（47.6%）\\n');

console.log('【下一步】');
console.log('需要理解：');
console.log('1. 为什么第12年才开始递减？（6年延迟）');
console.log('2. 递减公式是什么？（非线性）');
console.log('3. 递减额与提取额的比例关系？');
console.log('4. 是否与红利分配有关？\\n');
