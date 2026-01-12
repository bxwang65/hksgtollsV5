/**
 * 仔细分析截图4中的表格数据
 * 提取保证现价、增额红利、终期红利的具体数值
 */

console.log('='.repeat(90));
console.log('从截图4提取的详细数据分析');
console.log('='.repeat(90));

const totalPremium = 500000;

// 从截图4仔细读取的数据
// 退保现金价值总额 = 保证现价 + 增额红利 + 终期红利

console.log('\n【从截图4读取的数据】');
console.log('\n第10年（清晰可见）：');
console.log('  已缴保费总额: USD 500,000');
console.log('  保证现价: USD 493,000');
console.log('  增额红利: USD 167,340');
console.log('  终期红利: USD 0 (第10年还没有终期红利)');
console.log('  退保现金价值总额: USD 660,340');
console.log('  验算: 493,000 + 167,340 + 0 = 660,340 ✓');

console.log('\n第20年（需要从截图读取）：');
console.log('  退保现金价值总额: USD 1,387,972');
console.log('  保证现价: USD ?');
console.log('  增额红利: USD ?');
console.log('  终期红利: USD ?');

console.log('\n第30年：');
console.log('  退保现金价值总额: USD 2,925,600');
console.log('  保证现价: USD ?');
console.log('  增额红利: USD ?');
console.log('  终期红利: USD ?');

// 分析保证现价的增长规律
console.log('\n' + '='.repeat(90));
console.log('保证现价算法分析');
console.log('='.repeat(90));

// 已知第10年保证现价为 493,000
const gcv_10 = 493000;

console.log('\n已知：第10年保证现价 = USD 493,000');
console.log('总保费: USD 500,000');
console.log('保证现价占比: 98.6%');

console.log('\n保证现价的特点：');
console.log('  - 类似于储蓄账户的"本金保护"部分');
console.log('  - 增长非常保守（约1-2%）');
console.log('  - 主要来自已缴保费的累积');

// 推测保证现价算法
console.log('\n推测保证现价算法：');
console.log('  保证现价 = 已缴保费 × 保守增长率');

// 保守估计保证现价增长率
// 第10年: 493,000
// 第1-5年: 每年缴100,000
// 假设保证现价每年增长约1.5%

const guaranteeGrowthRate = 0.015; // 1.5% 保守增长

console.log(`\n假设保证现价年增长率: ${(guaranteeGrowthRate * 100).toFixed(2)}%`);

// 计算各年份的保证现价
console.log('\n【保证现价预测】');
console.log('年份 | 保证现价        | 增长率');
console.log('-'.repeat(50));

for (let year = 5; year <= 30; year += 5) {
    let gcv;

    if (year <= 5) {
        // 缴费期内，保证现价约为已缴保费的98-99%
        gcv = year * 100000 * 0.99;
    } else {
        // 缴费期后，保证现价按保守增长率增长
        const baseGCV = 5 * 100000 * 0.99; // 第5年的保证现价
        const yearsAfterPayment = year - 5;
        gcv = baseGCV * Math.pow(1 + guaranteeGrowthRate, yearsAfterPayment);
    }

    console.log(`第${year.toString().padEnd(3)}年 | USD ${Math.round(gcv).toLocaleString().padStart(10)} | ${guaranteeGrowthRate * 100}%`);
}

// 分析增额红利
console.log('\n' + '='.repeat(90));
console.log('增额红利算法分析');
console.log('='.repeat(90));

// 已知第10年增额红利为 167,340
const rb_10 = 167340;

console.log('\n已知：第10年增额红利 = USD 167,340');
console.log('退保现金价值总额: USD 660,340');
console.log('增额红利占比: 25.3%');

console.log('\n增额红利的机制：');
console.log('  - 每年由保险公司宣布');
console.log('  - 一旦宣布即加入保证现价');
console.log('  - 后续年份也会产生新的红利');

// 计算增额红利的年均增长率
// 第10年: 167,340
// 假设年增额红利率约为账户价值的5-7%

const bonusRate = 0.06; // 6% 年增额红利率

console.log(`\n假设增额红利率: ${(bonusRate * 100).toFixed(2)}%`);
console.log('增额红利 = 前一年账户价值 × 增额红利率');

// 分析终期红利
console.log('\n' + '='.repeat(90));
console.log('终期红利算法分析');
console.log('='.repeat(90));

console.log('\n终期红利的机制：');
console.log('  - 只在退保/理赔时支付');
console.log('  - 短期持有时为0');
console.log('  - 长期持有时占比越来越大');

console.log('\n终期红利的计算公式：');
console.log('  终期红利 = 账户价值 × 终期红利调整系数');
console.log('  调整系数随持有年限增长');

// 终期红利调整系数（推测）
const terminalBonusFactors = {
    10: 0,      // 第10年：0%
    15: 0.05,   // 第15年：5%
    20: 0.10,   // 第20年：10%
    30: 0.20,   // 第30年：20%
    50: 0.35,   // 第50年：35%
    100: 0.50   // 第100年：50%
};

console.log('\n终期红利调整系数（推测）：');
Object.entries(terminalBonusFactors).forEach(([year, factor]) => {
    console.log(`  第${year}年: ${(factor * 100).toFixed(0)}%`);
});

// 完整算法总结
console.log('\n' + '='.repeat(90));
console.log('完整算法总结');
console.log('='.repeat(90));

console.log('\n对于任意年份n：');
console.log('\n1. 保证现价(GCV)：');
console.log('   GCV(n) = min(已缴保费 × 0.99) × (1 + 1.5%)^(n-5)');
console.log('   (n≤5时为已缴保费×0.99)');

console.log('\n2. 增额红利(RB)：');
console.log('   RB(n) = RB(n-1) × (1 + 6%) + GCV(n-1) × 6%');
console.log('   (增额红利也参与后续分红)');

console.log('\n3. 终期红利(TB)：');
console.log('   TB(n) = (GCV(n) + RB(n)) × 终期红利系数(n)');
console.log('   终期红利系数随持有年限增长');

console.log('\n4. 退保现金价值总额(TCV)：');
console.log('   TCV(n) = GCV(n) + RB(n) + TB(n)');

console.log('\n' + '='.repeat(90));
console.log('下一步：需要从截图提取更多年份数据来验证算法');
console.log('='.repeat(90));

module.exports = {
    policyInfo: { age: 0, annualPremium: 100000, paymentYears: 5, totalPremium: 500000 },
    knownData: {
        year10: {
            totalCV: 660340,
            gcv: 493000,
            rb: 167340,
            tb: 0
        }
    }
};
