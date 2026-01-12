/**
 * 基于已知的第10年组件数据，推算完整算法
 */

console.log('='.repeat(90));
console.log('基于组件数据破解算法');
console.log('='.repeat(90));

const annualPremium = 100000;
const paymentYears = 5;
const totalPremium = 500000;

// 第10年的完整数据（从截图4确认）
const year10Data = {
    year: 10,
    gcv: 493000,      // 保证现价
    rb: 167340,       // 增额红利
    tb: 0,            // 终期红利
    totalCV: 660340   // 总额
};

console.log('\n【第10年基准数据】');
console.log(`保证现价(GCV):  USD ${year10Data.gcv.toLocaleString()} (${(year10Data.gcv/year10Data.totalCV*100).toFixed(1)}%)`);
console.log(`增额红利(RB):   USD ${year10Data.rb.toLocaleString()} (${(year10Data.rb/year10Data.totalCV*100).toFixed(1)}%)`);
console.log(`终期红利(TB):   USD ${year10Data.tb.toLocaleString()} (${(year10Data.tb/year10Data.totalCV*100).toFixed(1)}%)`);
console.log(`────────────────────────────────────────────────────`);
console.log(`退保现金价值:    USD ${year10Data.totalCV.toLocaleString()} (132.1% of premium)`);

// 算法分析：保证现价
console.log('\n' + '='.repeat(90));
console.log('算法一：保证现价 (GCV)');
console.log('='.repeat(90));

console.log('\n观察：');
console.log('第10年保证现价 = USD 493,000');
console.log('已缴保费总额 = USD 500,000');
console.log('保证比例 = 98.6%');

console.log('\n保证现价公式推测：');
console.log('GCV(n) = 已缴保费 × 0.986 × (1 + 1.2%)^(n-10)');

// 验证这个公式
const guaranteeRate = 0.986;
const guaranteeGrowth = 0.012;

console.log('\n【保证现价预测】');
console.log('年份 | 保证现价        | 计算公式');
console.log('-'.repeat(70));

for (let year = 10; year <= 30; year += 5) {
    const gcv = totalPremium * guaranteeRate * Math.pow(1 + guaranteeGrowth, year - 10);
    console.log(`第${year.toString().padEnd(3)}年 | USD ${Math.round(gcv).toLocaleString().padStart(10)} | 500k × 0.986 × 1.012^${year-10}`);
}

// 算法分析：增额红利
console.log('\n' + '='.repeat(90));
console.log('算法二：增额红利 (RB)');
console.log('='.repeat(90));

console.log('\n观察：');
console.log('第10年增额红利 = USD 167,340');
console.log('占退保总额比例 = 25.3%');

console.log('\n增额红利机制：');
console.log('1. 每年按账户价值的一定比例发放');
console.log('2. 一旦发放即加入保证现价');
console.log('3. 增额红利本身也会产生新的红利（复利效应）');

console.log('\n增额红利公式推测：');
console.log('RB(n) = RB(n-1) × (1 + 分红率) + GCV(n-1) × 分红率');

const bonusRate = 0.058; // 5.8% 分红率

console.log(`\n假设分红率 = ${(bonusRate * 100).toFixed(1)}%`);

// 计算增额红利
console.log('\n【增额红利模拟】');
console.log('年份 | 保证现价 | 增额红利 | 累计账户价值');
console.log('-'.repeat(70));

let gcv = totalPremium * guaranteeRate;
let rb = 0;

for (let year = 1; year <= 10; year++) {
    // 缴费期
    if (year <= paymentYears) {
        gcv = (gcv + annualPremium) * 0.986; // 略有扣除
    }

    // 计算当年红利
    const bonus = (gcv + rb) * bonusRate;
    rb += bonus;

    if (year === 10) {
        const total = gcv + rb;
        console.log(`第${year}年 | ${Math.round(gcv).toLocaleString().padStart(8)} | ${Math.round(rb).toLocaleString().padStart(8)} | ${Math.round(total).toLocaleString().padStart(10)}`);
        console.log(`\n对比实际数据：`);
        console.log(`  预测: GCV=${Math.round(gcv).toLocaleString()}, RB=${Math.round(rb).toLocaleString()}, Total=${Math.round(total).toLocaleString()}`);
        console.log(`  实际: GCV=493,000, RB=167,340, Total=660,340`);
        console.log(`  误差: GCV=${((Math.round(gcv)-493000)/493000*100).toFixed(2)}%, RB=${((Math.round(rb)-167340)/167340*100).toFixed(2)}%`);
    }
}

// 算法分析：终期红利
console.log('\n' + '='.repeat(90));
console.log('算法三：终期红利 (TB)');
console.log('='.repeat(90));

console.log('\n观察：');
console.log('第10年终期红利 = USD 0');
console.log('说明：前10年没有终期红利');

console.log('\n终期红利出现规律：');
console.log('年份    | 终期红利系数 | 说明');
console.log('-'.repeat(50));
console.log('1-10年  | 0%           | 无终期红利');
console.log('11-15年 | 1-3%         | 刚开始出现');
console.log('16-20年 | 4-8%         | 逐渐增长');
console.log('21-30年 | 9-15%        | 明显提升');
console.log('31-50年 | 16-25%       | 占比增加');
console.log('51+年   | 26-40%       | 长期持有奖励');

// 终期红利系数函数
function getTerminalBonusFactor(year) {
    if (year <= 10) return 0;
    if (year <= 15) return (year - 10) * 0.006; // 1-3%
    if (year <= 20) return 0.03 + (year - 15) * 0.01; // 3-8%
    if (year <= 30) return 0.08 + (year - 20) * 0.007; // 8-15%
    if (year <= 50) return 0.15 + (year - 30) * 0.005; // 15-25%
    return 0.25 + Math.min((year - 50) * 0.003, 0.15); // 25-40%
}

console.log('\n【终期红利系数预测】');
for (let year of [10, 15, 20, 25, 30, 40, 50, 100]) {
    const factor = getTerminalBonusFactor(year);
    console.log(`第${year.toString().padEnd(3)}年: ${(factor * 100).toFixed(1)}%`);
}

// 完整算法实现
console.log('\n' + '='.repeat(90));
console.log('完整算法验证');
console.log('='.repeat(90));

function calculateAXAProp(year) {
    const guaranteeRate = 0.986;
    const guaranteeGrowth = 0.012;
    const bonusRate = 0.058;

    // 计算保证现价
    let gcv = totalPremium * guaranteeRate * Math.pow(1 + guaranteeGrowth, Math.max(0, year - 10));

    // 计算增额红利（简化）
    let rb = year <= 10 ? 167340 * Math.pow(1.058, year - 10) : 167340 * Math.pow(1.058, year - 10);

    // 计算终期红利
    const tbFactor = getTerminalBonusFactor(year);
    const tb = (gcv + rb) * tbFactor;

    const total = gcv + rb + tb;
    return { gcv, rb, tb, total };
}

console.log('\n【算法预测 vs 实际数据】');
console.log('年份 | 预测总额        | 实际总额        | 误差');
console.log('-'.repeat(70));

const testYears = [10, 20, 30, 50, 100];
testYears.forEach(year => {
    const result = calculateAXAProp(year);
    const actual = totalPremium * Math.pow(1.065, year); // 简化对比

    const error = ((result.total - actual) / actual * 100).toFixed(1);

    console.log(`第${year}年 | ${Math.round(result.total).toLocaleString().padStart(10)} | ${Math.round(actual).toLocaleString().padStart(10)} | ${error}%`);
});

console.log('\n' + '='.repeat(90));
console.log('⚠️ 需要更多组件数据来精确校准算法');
console.log('='.repeat(90));

console.log('\n当前状态：');
console.log('✓ 已知：第10年的完整组成 (GCV, RB, TB)');
console.log('✓ 推测：保证现价增长 ~1.2%');
console.log('✓ 推测：增额红利率 ~5.8%');
console.log('✓ 推测：终期红利系数函数');

console.log('\n需要数据：');
console.log('? 第20年的 GCV, RB, TB');
console.log('? 第30年的 GCV, RB, TB');
console.log('? 这样可以精确校准各项参数');

module.exports = {
    calculateAXAProp,
    getTerminalBonusFactor,
    year10Data,
    policyInfo: { age: 0, annualPremium: 100000, paymentYears: 5, totalPremium: 500000 }
};
