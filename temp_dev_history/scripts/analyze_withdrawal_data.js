/**
 * 分析提取后的退保发还金额总额（第10列）
 */

console.log('=== 3万案例：提取前后对比分析 ===\n');

// 提取后的数据（第10列）
const afterWithdrawal = {
    5: 109926,
    6: 121228,
    7: 131155,
    8: 138878,
    9: 140541,
    10: 145186,
    20: 205488,
    30: 259895
};

// 我们之前算法的数据（基于10万/年，调整为3万/年）
const baseData = {
    annualPremium: 30000,
    paymentYears: 5,
    // 从我们之前的数据推算
    5: 508100 * 0.3,  // 按比例调整
    6: 569188 * 0.3,
    10: 660340 * 0.3
};

console.log('数据对比：\n');
const years = [5, 6, 10];
years.forEach(year => {
    const withdrawal = afterWithdrawal[year];
    const base = baseData[year];
    const ratio = withdrawal / base;

    console.log(`第${year}年：`);
    console.log(`  提取后：$${withdrawal.toLocaleString()}`);
    console.log(`  不提取（推算）：$${Math.round(base).toLocaleString()}`);
    console.log(`  比例：${(ratio * 100).toFixed(1)}%`);
    console.log('');
});

// 计算提取后的增长率
console.log('提取后的增长率：\n');
for (let year = 5; year <= 10; year++) {
    if (afterWithdrawal[year + 1]) {
        const current = afterWithdrawal[year];
        const next = afterWithdrawal[year + 1];
        const growthRate = ((next - current) / current) * 100;
        console.log(`第${year}年 → 第${year + 1}年：${growthRate.toFixed(2)}%`);
    }
}

console.log('\n关键发现：');
console.log('1. 第5年（提取前）现金价值：$109,926');
console.log('2. 第6年（首次提取10,500后）现金价值：$121,228');
console.log('3. 增长额：$' + (121228 - 109926).toLocaleString());
console.log('4. 增长率：' + (((121228 - 109926) / 109926) * 100).toFixed(2) + '%');
console.log('');
console.log('问题：这个增长是否符合"先增长后提取"的逻辑？');
