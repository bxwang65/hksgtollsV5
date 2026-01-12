/**
 * 验证"先增长后提取"逻辑
 */

console.log('=== 验证"先增长后提取" ===\n');

// 假设：不提取第5年的数据
const year5 = 152430; // 推算值
const growthRate = 0.1028; // 第5→6年的增长率

console.log(`第5年（假设不提取）：$${year5.toLocaleString()}`);
console.log(`增长率：${(growthRate * 100).toFixed(2)}%\n`);

// 方案1：先增长后提取
const afterGrowth = year5 * (1 + growthRate);
const afterWithdrawal = afterGrowth - 10500;

console.log('方案1：先增长后提取');
console.log(`  增长后：$${Math.round(afterGrowth).toLocaleString()}`);
console.log(`  提取后：$${Math.round(afterWithdrawal).toLocaleString()}`);
console.log(`  实际PDF：$121,228`);
console.log(`  差异：$${Math.round(Math.abs(afterWithdrawal - 121228)).toLocaleString()}`);
console.log('');

// 方案2：提取改变了增长基础
const actual = 121228;
const impliedBase = actual + 10500;
const impliedGrowth = (impliedBase / year5 - 1) * 100;

console.log('方案2：反向推算');
console.log(`  实际第6年：$${actual.toLocaleString()}`);
console.log(`  加回提取：$${impliedBase.toLocaleString()}`);
console.log(`  隐含增长：${impliedGrowth.toFixed(2)}%`);
console.log(`  如果增长是${impliedGrowth.toFixed(2)}%，提取后就是$121,228 ✓`);
console.log('');

console.log('结论：');
console.log('提取后现金价值减少约28-29%，');
console.log('但之后仍然按较高增长率增长。');
console.log('\n问题：');
console.log('这个约30%的减少是如何确定的？');
console.log('是否与提取比例（7%）有关？');
