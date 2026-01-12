/**
 * 周大福飞跃·盛世 - 算法分析
 * 分析各个字段的增长模式和计算逻辑
 */

const { cashValueTable } = require('./cash_value_analysis.js');

console.log('='.repeat(80));
console.log('周大福飞跃·盛世储蓄寿险计划 - 算法分析报告');
console.log('='.repeat(80));

// ========== 1. 保证现金价值分析 ==========
console.log('\n【1. 保证现金价值 (Guaranteed Cash Value) 分析】');
console.log('-'.repeat(80));

for (let i = 5; i <= 30; i += 5) {
    const row = cashValueTable[i - 1];
    const prevRow = cashValueTable[i - 2];
    const increase = prevRow ? row.gcv - prevRow.gcv : row.gcv;
    const increasePercent = prevRow ? ((increase / prevRow.gcv) * 100).toFixed(2) : 'N/A';

    console.log(`第${row.year}年 (年龄${row.age}): $${row.gcv.toLocaleString()} | 年增: $${increase.toLocaleString()} (${increasePercent}%)`);
}

console.log('\n📊 发现规律：');
console.log('   - 第5年: $20,000 (首年保费的100%)');
console.log('   - 第6-30年: 每年增加 $1,000');
console.log('   - 计算公式: GCV(year) = year <= 4 ? 0 : 20000 + (year - 5) * 1000');

// ========== 2. 复归红利面值分析 ==========
console.log('\n【2. 复归红利面值 (Reversionary Bonus - Face Value) 分析】');
console.log('-'.repeat(80));

for (let i = 5; i <= 30; i += 5) {
    const row = cashValueTable[i - 1];
    const prevRow = cashValueTable[i - 2];
    const increase = prevRow ? row.rbFace - prevRow.rbFace : row.rbFace;
    const growthRate = prevRow ? ((increase / prevRow.rbFace) * 100).toFixed(2) : 'N/A';

    console.log(`第${row.year}年: $${row.rbFace.toLocaleString()} | 年增: $${increase.toLocaleString()} (${growthRate}%)`);
}

console.log('\n📊 复归红利面值增长率：');
for (let i = 6; i <= 20; i++) {
    const row = cashValueTable[i - 1];
    const prevRow = cashValueTable[i - 2];
    const increase = row.rbFace - prevRow.rbFace;
    const growthRate = ((increase / prevRow.rbFace) * 100).toFixed(2);
    console.log(`   第${i}年增长率: ${growthRate}%`);
}

// ========== 3. 复归红利现金价值分析 ==========
console.log('\n【3. 复归红利现金价值 (Reversionary Bonus - Cash Value) 分析】');
console.log('-'.repeat(80));

console.log('\n年份  | 面值        | 现金价值   | 折现率');
console.log('-'.repeat(50));
for (let i = 5; i <= 30; i += 5) {
    const row = cashValueTable[i - 1];
    const discountRate = ((row.rbCV / row.rbFace) * 100).toFixed(1);
    console.log(`第${i.toString().padEnd(4)}年 | $${row.rbFace.toString().padStart(8)} | $${row.rbCV.toString().padStart(8)} | ${discountRate}%`);
}

console.log('\n📊 发现规律：');
console.log('   - 复归红利现金价值约为面值的 58.8%');
console.log('   - 折现系数: 0.588 (可能代表折现率或红利的实现率)');

// ========== 4. 总现金价值分析 ==========
console.log('\n【4. 总现金价值 (Total Cash Value) 分析】');
console.log('-'.repeat(80));

console.log('\n年份  | 保证现金价值 | 红利现金价值 | 总现金价值  | 占保费比');
console.log('-'.repeat(70));
for (let i = 5; i <= 30; i += 5) {
    const row = cashValueTable[i - 1];
    console.log(`第${i.toString().padEnd(4)}年 | $${row.gcv.toString().padStart(10)} | $${row.divCV.toString().padStart(10)} | $${row.totalCV.toString().padStart(10)} | ${row.totalPercent.toFixed(1)}%`);
}

// ========== 5. 复归红利年增长率分析 ==========
console.log('\n【5. 复归红利年增长率详细分析】');
console.log('-'.repeat(80));

console.log('\n年份  | 本年面值  | 上年面值  | 年增金额  | 增长率');
console.log('-'.repeat(60));
for (let i = 6; i <= 30; i++) {
    const row = cashValueTable[i - 1];
    const prevRow = cashValueTable[i - 2];
    const increase = row.rbFace - prevRow.rbFace;
    const growthRate = ((increase / prevRow.rbFace) * 100).toFixed(2);

    if (i <= 15 || i % 5 === 0) {
        console.log(`第${i.toString().padEnd(4)}年 | $${prevRow.rbFace.toString().padStart(8)} | $${row.rbFace.toString().padStart(8)} | $${increase.toString().padStart(8)} | ${growthRate}%`);
    }
}

// ========== 6. 算法总结 ==========
console.log('\n' + '='.repeat(80));
console.log('【算法总结】');
console.log('='.repeat(80));

console.log(`
✅ 保证现金价值 (GCV):
   公式: GCV(year) = year <= 4 ? 0 : 20000 + (year - 5) * 1000
   说明: 第5年开始出现，为首年保费$20,000，之后每年增加$1,000

✅ 复归红利面值 (RB_Face):
   公式: 复杂增长模式，年增长率约 6-7%
   说明: 需要通过拟合曲线或查表法计算

✅ 复归红利现金价值 (RB_CV):
   公式: RB_CV = RB_Face × 0.588
   说明: 约为面值的 58.8%

✅ 总现金价值 (Total_CV):
   公式: Total_CV = GCV + RB_CV
   说明: 保证现金价值 + 复归红利现金价值
`);

// ========== 7. 复归红利增长规律 ==========
console.log('\n【复归红利增长规律研究】');
console.log('-'.repeat(80));

console.log('\n观察各年度复归红利面值的年增长率变化：');
const growthRates = [];
for (let i = 6; i <= 30; i++) {
    const row = cashValueTable[i - 1];
    const prevRow = cashValueTable[i - 2];
    const increase = row.rbFace - prevRow.rbFace;
    const growthRate = ((increase / prevRow.rbFace) * 100);
    growthRates.push({ year: i, rate: growthRate });
}

// 分析增长率的趋势
console.log('\n增长率统计：');
const rates = growthRates.map(r => r.rate);
console.log(`   最小值: ${Math.min(...rates).toFixed(2)}%`);
console.log(`   最大值: ${Math.max(...rates).toFixed(2)}%`);
console.log(`   平均值: ${(rates.reduce((a, b) => a + b, 0) / rates.length).toFixed(2)}%`);
console.log(`   中位数: ${rates.sort((a, b) => a - b)[Math.floor(rates.length / 2)].toFixed(2)}%`);

// ========== 8. IRR计算 ==========
console.log('\n【内部收益率 (IRR) 分析】');
console.log('-'.repeat(80));

function calculateIRR(cashFlows) {
    let irr = 0;
    const maxIterations = 1000;
    const tolerance = 0.0001;

    for (let i = 0; i < maxIterations; i++) {
        let npv = 0;
        for (let j = 0; j < cashFlows.length; j++) {
            npv += cashFlows[j] / Math.pow(1 + irr, j);
        }

        if (Math.abs(npv) < tolerance) {
            return irr;
        }

        irr = irr > 0.1 ? irr * 0.9 : irr + 0.001;
    }

    return irr;
}

// 计算第20年和第30年的IRR
const years20 = 20;
const years30 = 30;

// 现金流：前5年每年支出-20,000，之后年份没有支出，第20/30年获得退保价值
const cf20 = [-20000, -20000, -20000, -20000, -20000];
for (let i = 5; i < years20; i++) cf20.push(0);
cf20[years20] = cashValueTable[years20 - 1].totalCV;

const cf30 = [-20000, -20000, -20000, -20000, -20000];
for (let i = 5; i < years30; i++) cf30.push(0);
cf30[years30] = cashValueTable[years30 - 1].totalCV;

const irr20 = calculateIRR(cf20) * 100;
const irr30 = calculateIRR(cf30) * 100;

console.log(`第${years20}年 IRR: ${irr20.toFixed(2)}%`);
console.log(`第${years30}年 IRR: ${irr30.toFixed(2)}%`);

console.log('\n' + '='.repeat(80));
