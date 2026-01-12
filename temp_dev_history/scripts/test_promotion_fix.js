/**
 * 测试优惠功能修复
 */

// 测试用例1：10万美金5年交，预缴利息4.5%，无折扣无回赠
console.log('=== 测试1：预缴利息计算 ===');
const test1 = {
    annualPremium: 100000,
    paymentYears: 5,
    prepayInterestRate: 4.5,
    expectedInterest: 49188
};

// 手动计算预缴利息
const rate = test1.prepayInterestRate / 100;
let balance = test1.annualPremium * test1.paymentYears - test1.annualPremium; // 400,000
let totalInterest = 0;
let previousInterest = 0;
const interestBreakdown = [];

for (let year = 1; year <= 4; year++) {
    balance = balance - test1.annualPremium + previousInterest;
    const yearInterest = balance * rate;
    totalInterest += yearInterest;
    previousInterest = yearInterest;
    interestBreakdown.push({
        year,
        balance: Math.round(balance),
        interest: Math.round(yearInterest)
    });
}

console.log('预缴利息明细：');
interestBreakdown.forEach(item => {
    console.log(`  第${item.year}年：余额$${item.balance.toLocaleString()} × 4.5% = $${item.interest.toLocaleString()}`);
});
console.log(`总利息：$${Math.round(totalInterest).toLocaleString()}`);
console.log(`预期利息：$${test1.expectedInterest.toLocaleString()}`);
console.log(`是否匹配：${Math.abs(Math.round(totalInterest) - test1.expectedInterest) < 10 ? '✅ 通过' : '❌ 失败'}`);
console.log('');

// 测试用例2：安盛模式（预缴+次年回赠22%）
console.log('=== 测试2：安盛模式 ===');
const test2 = {
    annualPremium: 100000,
    paymentYears: 5,
    prepayInterest: 49188,
    rebateRate: 22,
    rebateAmount: 22000,
    totalBenefit: 49188 + 22000,
    expectedPayment: 500000 - 49188 - 22000
};

console.log(`年缴保费：$${test2.annualPremium.toLocaleString()}`);
console.log(`总保费：$${(test2.annualPremium * 5).toLocaleString()}`);
console.log(`预缴利息优惠：-$${test2.prepayInterest.toLocaleString()}`);
console.log(`次年回赠（22%）：-$${test2.rebateAmount.toLocaleString()}`);
console.log(`总优惠：-$${test2.totalBenefit.toLocaleString()}`);
console.log(`实际支出：$${test2.expectedPayment.toLocaleString()}`);
console.log('');

// 测试用例3：周大福模式（预缴+首年折扣8%+次年折扣12%）
console.log('=== 测试3：周大福模式 ===');
const test3 = {
    annualPremium: 100000,
    paymentYears: 5,
    prepayInterest: 49188,
    firstYearDiscount: 100000 * 0.08,
    secondYearDiscount: 100000 * 0.12,
    totalBenefit: 49188 + 8000 + 12000,
    expectedPayment: 500000 - 49188 - 8000 - 12000
};

console.log(`年缴保费：$${test3.annualPremium.toLocaleString()}`);
console.log(`总保费：$${(test3.annualPremium * 5).toLocaleString()}`);
console.log(`预缴利息优惠：-$${test3.prepayInterest.toLocaleString()}`);
console.log(`首年折扣（8%）：-$${test3.firstYearDiscount.toLocaleString()}`);
console.log(`次年折扣（12%）：-$${test3.secondYearDiscount.toLocaleString()}`);
console.log(`总优惠：-$${test3.totalBenefit.toLocaleString()}`);
console.log(`实际支出：$${test3.expectedPayment.toLocaleString()}`);
console.log('');

console.log('=== 所有测试完成 ===');
