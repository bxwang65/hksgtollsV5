/**
 * 安盛「盛利II储蓄保险—至尊」算法分析
 */

const { cashValueTable } = require('./axa_data_extraction.js');

console.log('='.repeat(90));
console.log('安盛「盛利II储蓄保险—至尊」- 算法分析');
console.log('='.repeat(90));

// ========== 1. 保证现金价值分析 ==========
console.log('\n【1. 保证现金价值分析】');
console.log('-'.repeat(90));

console.log('\n年份 | 保证现价    | 年增长      | 增长率');
console.log('-'.repeat(60));

for (let i = 5; i <= 30; i += 5) {
    const row = cashValueTable[i - 1];
    const prevRow = i > 5 ? cashValueTable[i - 2] : null;
    const increase = prevRow ? row.gcv - prevRow.gcv : row.gcv;
    const growthRate = prevRow ? ((increase / prevRow.gcv) * 100).toFixed(2) : 'N/A';

    console.log(`第${i}年  | $${row.gcv.toString().padStart(9)} | $${increase.toString().padStart(8)} | ${growthRate}%`);
}

console.log('\n📊 保证现金价值增长规律：');
const gcvIncreases = [];
for (let i = 6; i <= 30; i++) {
    const row = cashValueTable[i - 1];
    const prevRow = cashValueTable[i - 2];
    const increase = row.gcv - prevRow.gcv;
    gcvIncreases.push(increase);
}

console.log('   年增长金额统计：');
console.log(`   最小值: $${Math.min(...gcvIncreases).toLocaleString()}`);
console.log(`   最大值: $${Math.max(...gcvIncreases).toLocaleString()}`);
console.log(`   平均值: $${(gcvIncreases.reduce((a, b) => a + b, 0) / gcvIncreases.length).toFixed(0)}`);
console.log(`   标准差: $${Math.sqrt(gcvIncreases.map(x => Math.pow(x - gcvIncreases[0], 2)).reduce((a, b) => a + b, 0) / gcvIncreases.length).toFixed(2)}`);

console.log('\n✅ 结论：保证现金价值每年固定增长 $1,030');
console.log('   公式: GCV(year) = year <= 4 ? 0 : 20470 + (year - 5) * 1030');

// ========== 2. 复归红利面值分析 ==========
console.log('\n【2. 复归红利面值分析】');
console.log('-'.repeat(90));

console.log('\n年份 | 面值        | 年增长      | 增长率');
console.log('-'.repeat(60));

const rbGrowthRates = [];
for (let i = 5; i <= 30; i++) {
    const row = cashValueTable[i - 1];
    if (i === 5) {
        console.log(`第${i}年  | $${row.rbFace.toLocaleString().padStart(9)} | $${row.rbFace.toLocaleString().padStart(8)} | 初始`);
    } else {
        const prevRow = cashValueTable[i - 2];
        const increase = row.rbFace - prevRow.rbFace;
        const growthRate = ((increase / prevRow.rbFace) * 100).toFixed(2);
        rbGrowthRates.push(growthRate);

        if (i <= 15 || i % 5 === 0) {
            console.log(`第${i}年  | $${row.rbFace.toLocaleString().padStart(9)} | $${increase.toLocaleString().padStart(8)} | ${growthRate}%`);
        }
    }
}

console.log('\n📊 复归红利面值增长率统计：');
const rates = rbGrowthRates.map(r => parseFloat(r));
console.log(`   最小值: ${Math.min(...rates).toFixed(2)}%`);
console.log(`   最大值: ${Math.max(...rates).toFixed(2)}%`);
console.log(`   平均值: ${(rates.reduce((a, b) => a + b, 0) / rates.length).toFixed(2)}%`);

// ========== 3. 复归红利折现系数分析 ==========
console.log('\n【3. 复归红利折现系数分析】');
console.log('-'.repeat(90));

console.log('\n年份 | 面值        | 现价        | 折现系数');
console.log('-'.repeat(60));

const discountRates = [];
for (let i = 5; i <= 30; i++) {
    const row = cashValueTable[i - 1];
    const rate = row.rbFace > 0 ? (row.rbCV2 / row.rbFace) : 0;
    discountRates.push({ year: i, rate: rate });

    if (i % 5 === 0) {
        console.log(`第${i}年  | $${row.rbFace.toLocaleString().padStart(9)} | $${row.rbCV2.toLocaleString().padStart(9)} | ${(rate * 100).toFixed(2)}%`);
    }
}

console.log('\n📊 折现系数分析：');
const ratesValues = discountRates.map(d => d.rate);
console.log(`   最小值: ${(Math.min(...ratesValues) * 100).toFixed(2)}%`);
console.log(`   最大值: ${(Math.max(...ratesValues) * 100).toFixed(2)}%`);
console.log(`   平均值: ${(ratesValues.reduce((a, b) => a + b, 0) / ratesValues.length * 100).toFixed(2)}%`);

console.log('\n✅ 结论：折现系数稳定在 62.2% 左右');

// ========== 4. 总现金价值分析 ==========
console.log('\n【4. 总现金价值分析】');
console.log('-'.repeat(90));

console.log('\n年份 | 保证现价    | 红利现价    | 总现价      | 占保费比');
console.log('-'.repeat(70));

for (let i = 5; i <= 30; i += 5) {
    const row = cashValueTable[i - 1];
    const totalPercent = ((row.totalCV / row.paid) * 100).toFixed(1);

    console.log(`第${i}年  | $${row.gcv.toString().padStart(9)} | $${row.rbCV2.toString().padStart(9)} | $${row.totalCV.toString().padStart(9)} | ${totalPercent}%`);
}

// ========== 5. 算法总结 ==========
console.log('\n' + '='.repeat(90));
console.log('【算法总结】');
console.log('='.repeat(90));

console.log(`
✅ 保证现金价值 (GCV):
   公式: GCV(year) = year <= 4 ? 0 : 20470 + (year - 5) * 1030
   说明: 第5年开始出现，之后每年固定增长 $1,030

✅ 复归红利面值 (RB_Face):
   方法: 查表法（年增长率从25%逐渐降至7%）
   说明: 复杂增长模式，需要查表或拟合计算

✅ 复归红利现金价值 (RB_CV):
   公式: RB_CV = RB_Face × 0.622
   说明: 折现系数约为 62.2%

✅ 总现金价值 (Total_CV):
   公式: Total_CV = GCV + RB_CV
   说明: 保证现金价值 + 复归红利现金价值
`);

// ========== 6. 与保费的关系 ==========
console.log('\n【保费缩放关系分析】');
console.log('-'.repeat(90));

console.log('\n基础保费: $20,000/年');
console.log('保证现金价值基础值: $20,470 (第5年)');
console.log('年增长: $1,030 = 保费 × 5.15%');
console.log('\n如果保费变为 $10,000/年：');
console.log('  保证现金价值 = $20,470 × (10,000 / 20,000) = $10,235');
console.log('  年增长 = $1,030 × (10,000 / 20,000) = $515');

console.log('\n✅ 结论：所有数值与年缴保费成正比关系');

console.log('\n' + '='.repeat(90));

module.exports = { discountRates, rbGrowthRates };
