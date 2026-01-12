/**
 * 验证预缴利息计算的正确逻辑
 */

console.log('=== 按照PDF计算预缴利息 ===\n');

const annualPremium = 100000;
const rate = 0.045;

// 初始余额（扣除第1年保费后）
let balance = 400000; // 500,000 - 100,000
let totalInterest = 0;

console.log('初始余额：$400,000（第2-5年保费）\n');

for (let year = 1; year <= 4; year++) {
    // 先计算当年的利息
    const yearInterest = balance * rate;
    totalInterest += yearInterest;

    console.log(`第${year}个保单週年日：`);
    console.log(`  余额：$${balance.toLocaleString()}`);
    console.log(`  利息：$${balance.toLocaleString()} × ${rate * 100}% = $${Math.round(yearInterest).toLocaleString()}`);

    // 然后更新余额（扣除当年保费 + 加入当年利息）
    balance = balance - annualPremium + yearInterest;

    if (year < 4) {
        console.log(`  下年余额 = $${(balance + annualPremium - yearInterest).toLocaleString()} - $${annualPremium.toLocaleString()} + $${Math.round(yearInterest).toLocaleString()} = $${Math.round(balance).toLocaleString()}\n`);
    }
}

console.log(`\n总利息：$${Math.round(totalInterest).toLocaleString()}`);
console.log(`预期：$49,188`);
console.log(`匹配：${Math.abs(Math.round(totalInterest) - 49188) < 10 ? '✅' : '❌'}`);
