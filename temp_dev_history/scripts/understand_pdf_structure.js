/**
 * 重新理解PDF表格结构
 * 找出GCV、RB、TB、退保总额之间的真实关系
 */

console.log('=== 重新理解PDF表格结构 ===\\n');

// 从官方PDF仔细观察的数据（盛利II儲蓄保險至尊.pdf 8-9页）
console.log('【PDF表格结构分析】\\n');

console.log('PDF第8页（第6年提取后）：');
console.log('列1 - 保单年度：6');
console.log('列2 - 已缴保费总额：150,000');
console.log('列3 - 年缴保费：-');
console.log('列4 - 退保发还金额总额：121,228');
console.log('列5 - 保证现金价值：150,000');
console.log('列6 - 保额增值红利：10,500');
console.log('列7 - 终期红利：88,776');
console.log('列8 - 名义金额：150,000');
console.log('列9 - 提取金额：10,500\\n');

console.log('等等，让我重新计算...\\n');

const gcv = 150000;
const rb = 10500;
const tb = 88776;
const nominal = 150000;
const withdrawal = 10500;

console.log('尝试1：GCV + RB + TB');
console.log(`  ${gcv.toLocaleString()} + ${rb.toLocaleString()} + ${tb.toLocaleString()}`);
console.log(`  = ${(gcv + rb + tb).toLocaleString()}`);
console.log(`  ≠ 退保总额 121,228 ✗\\n`);

console.log('尝试2：GCV - 提取调整');
console.log(`  ${gcv.toLocaleString()} - ${withdrawal.toLocaleString()}`);
console.log(`  = ${(gcv - withdrawal).toLocaleString()}`);
console.log(`  ≠ 退保总额 121,228 ✗\\n`);

console.log('尝试3：RB + TB');
console.log(`  ${rb.toLocaleString()} + ${tb.toLocaleString()}`);
console.log(`  = ${(rb + tb).toLocaleString()}`);
console.log(`  ≠ 退保总额 121,228 ✗\\n');

console.log('尝试4：(RB + TB) - 提取调整');
console.log(`  ${(rb + tb).toLocaleString()} - ${withdrawal.toLocaleString()}`);
console.log(`  = ${(rb + tb - withdrawal).toLocaleString()}`);
console.log(`  ≠ 退保总额 121,228 ✗\\n`);

console.log('尝试5：GCV + (RB + TB - 提取)');
console.log(`  ${gcv.toLocaleString()} + (${rb.toLocaleString()} + ${tb.toLocaleString()} - ${withdrawal.toLocaleString()})`);
console.log(`  = ${gcv.toLocaleString()} + ${(rb + tb - withdrawal).toLocaleString()}`);
console.log(`  = ${(gcv + rb + tb - withdrawal).toLocaleString()}`);
console.log(`  ≠ 退保总额 121,228 ✗\\n');

console.log('\\n【新思路】也许PDF中的RB和TB不是当年的红利，');
console.log('而是"累积的红利余额"？\\n');

console.log('或者退保发还金额总额的计算方式是：');
console.log('退保总额 = 名义金额 - 提取调整 + 红利调整\\n');

console.log('【关键问题】我需要重新看PDF的说明文字，');
console.log('理解"保证现金价值"、"保额增值红利"、"终期红利"');
console.log('这三列的含义和计算方式。\\n');

console.log('可能的情况：');
console.log('1. PDF中的数据是"每单位"的数据，需要乘以某个系数？');
console.log('2. GCV、RB、TB是三个独立的部分，退保时取某个？');
console.log('3. 表格中的数据不是可以直接相加的？\\n');

console.log('【建议】');
console.log('用户能否提供PDF的截图或说明，');
console.log('帮助我理解这几列数据的含义和关系？\\n');
