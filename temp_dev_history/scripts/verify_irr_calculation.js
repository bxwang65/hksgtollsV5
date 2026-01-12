/**
 * IRR计算验证
 * 找出为什么提取后IRR反而更高的问题
 */

const fs = require('fs');
const vm = require('vm');

// 加载算法
const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');
const context = {
    console: console, Math: Math, Array: Array, Object: Object,
    String: String, Number: Number, isNaN: isNaN, isFinite: isFinite, window: {}
};
vm.runInNewContext(code, context);
const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(100));
console.log('IRR计算问题诊断');
console.log('='.repeat(100));

// 创建测试计划
const planNoWD = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: { enable: false }
});

const plan567 = new Plan({
    insuredAge: 0,
    annualPremium: 30000,
    paymentYears: 5,
    withdrawalParams: { enable: true, schemeType: '567' }
});

// 测试不同年份的IRR
console.log('\n【不提取方案】IRR（应该随年份增长）');
console.log('-'.repeat(100));
for (let y = 10; y <= 30; y += 5) {
    const cv = planNoWD.calculateCashValue(y);
    const irr = planNoWD.calculateIRR(y);
    console.log(`第${y}年: CV=${cv.toLocaleString()}, IRR=${irr ? irr.toFixed(2) + '%' : 'N/A'}`);
}

console.log('\n【567提取方案】IRR');
console.log('-'.repeat(100));
for (let y = 10; y <= 30; y += 5) {
    const cv = plan567.calculateCashValue(y);
    const irr = plan567.calculateIRR(y);
    let totalWD = 0;
    for (let i = 6; i <= y; i++) totalWD += plan567.getWithdrawalAmount(i);

    console.log(`第${y}年: CV=${cv.toLocaleString()}, 累计提取=${totalWD.toLocaleString()}, IRR=${irr ? irr.toFixed(2) + '%' : 'N/A'}`);
}

console.log('\n【问题分析】');
console.log('-'.repeat(100));

const y20_irr_no_wd = planNoWD.calculateIRR(20);
const y20_irr_567 = plan567.calculateIRR(20);
const y20_cv_no_wd = planNoWD.calculateCashValue(20);
const y20_cv_567 = plan567.calculateCashValue(20);

console.log('第20年对比：');
console.log(`  不提取: CV=${y20_cv_no_wd.toLocaleString()}, IRR=${y20_irr_no_wd.toFixed(2)}%`);
console.log(`  567提取: CV=${y20_cv_567.toLocaleString()}, IRR=${y20_irr_567.toFixed(2)}%`);
console.log(`  CV差异: ${(y20_cv_no_wd - y20_cv_567).toLocaleString()}`);
console.log(`  IRR差异: ${(y20_irr_567 - y20_irr_no_wd).toFixed(2)}%`);

console.log('\n用户观点：');
console.log('  ❌ 提取后IRR应该更低，因为CV降低了');
console.log('  ✅ 不提取最高IRR应该是6.49%');
console.log('  当前结果：提取后IRR反而更高，这显然是错误的！');

// 检查IRR计算逻辑
console.log('\n【IRR计算逻辑检查】');
console.log('-'.repeat(100));
console.log('当前算法的现金流处理：');
console.log('  1. 保费支出：负现金流');
console.log('  2. 提取金额：正现金流（作为流入）');
console.log('  3. 期末CV：正现金流');
console.log('');
console.log('问题：提取金额不应该是"额外收益"！');
console.log('  提取金额虽然拿到手了，但CV已经相应减少了');
console.log('  如果把提取作为正现金流，等于重复计算了收益');

console.log('\n正确的IRR计算应该是：');
console.log('  方法1（推荐）：只计算期末CV，不把提取作为单独现金流');
console.log('           - 保费：负');
console.log('           - 期末CV：正（已经是扣除提取后的净值）');
console.log('');
console.log('  方法2：把提取作为正现金流，但期末CV要还原');
console.log('           - 保费：负');
console.log('           - 提取：正');
console.log('           - 期末CV：正（但不提取情况下的CV）');
console.log('');
console.log('用户友商应该用的是方法1！');

// 验证：手动计算第30年不提取的IRR
console.log('\n【手动验证】第30年不提取IRR（估算）');
console.log('-'.repeat(100));
console.log('投入：30,000 × 5年 = 150,000');
console.log('产出：第30年CV = 877,680');
console.log('期限：30年');
console.log('');
console.log('粗略估算：(877680/150000)^(1/30) - 1 ≈ ?');
const roi = Math.pow(877680 / 150000, 1 / 30) - 1;
console.log(`简单年化收益率：${(roi * 100).toFixed(2)}%`);
console.log('');
console.log('注意：这只是粗略估算，实际IRR要考虑每年现金流的时间价值');
console.log('但这个估算值应该接近用户说的6.49%');
