/**
 * 验证提取算法逻辑
 * 假设：先增长，后提取
 */

// 测试数据：3万案例
const annualPremium = 30000;
const totalPremium = 150000;
const withdrawalRate = 0.07; // 7%
const withdrawalAmount = totalPremium * withdrawalRate; // 10,500

console.log('=== 3万案例验证 ===\n');
console.log(`年缴保费：$${annualPremium.toLocaleString()}`);
console.log(`总保费：$${totalPremium.toLocaleString()}`);
console.log(`每年提取：$${withdrawalAmount.toLocaleString()}（总保费的${withdrawalRate * 100}%）\n`);

// 模拟前10年
let cashValue = 0;
const growthRates = [
    null, // 第0年
    null, null, null, null, null, // 第1-5年
    0.052, 0.052, 0.052, 0.052, 0.052 // 第6-10年（假设IRR约5.2%）
];

for (let year = 1; year <= 10; year++) {
    // 计算基础现金价值（使用我们的算法）
    if (year <= 5) {
        cashValue = annualPremium * year;
    } else if (year === 6) {
        // 第5年的现金价值（假设已回本）
        cashValue = 150000;
    }

    console.log(`\n第${year}年：`);
    console.log(`  年初现金价值：$${cashValue.toLocaleString()}`);

    if (year >= 6) {
        // 先增长
        const growth = cashValue * growthRates[year];
        const afterGrowth = cashValue + growth;
        console.log(`  增长：$${cashValue.toLocaleString()} × ${growthRates[year] * 100}% = $${growth.toLocaleString()}`);
        console.log(`  增长后：$${afterGrowth.toLocaleString()}`);

        // 再提取
        const afterWithdrawal = afterGrowth - withdrawalAmount;
        console.log(`  提取：$${afterGrowth.toLocaleString()} - $${withdrawalAmount.toLocaleString()} = $${afterWithdrawal.toLocaleString()}`);

        cashValue = afterWithdrawal;
    }
}

console.log('\n=== 需要验证的问题 ===');
console.log('1. PDF显示第6年后现金价值保持150,000不变');
console.log('2. 如果按"先增长后提取"，现金价值应该会变化');
console.log('3. 是否还有其他因素（如红利调整）？');
