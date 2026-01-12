/**
 * 非常仔细地重新提取PDF数据
 * 确保每一列都对应正确
 */

console.log('=== 重新仔细提取PDF数据 ===\n');

console.log('根据用户指正，第6年的数据应该是：');
console.log('- 保证现金价值（GCV）：$10,500');
console.log('- 保额增值红利（RB）：$14,400');
console.log('- 终期红利（TB）：$88,776');
console.log('- 退保发还金额总额：$121,228\n');

const gcv = 10500;
const rb = 14400;
const tb = 88776;
const total = 121228;

console.log('验证：GCV + RB + TB = ?');
console.log(`${gcv.toLocaleString()} + ${rb.toLocaleString()} + ${tb.toLocaleString()}`);
console.log(`= ${(gcv + rb + tb).toLocaleString()}`);
console.log(`vs 退保总额：${total.toLocaleString()}`);
console.log(`差异：${(gcv + rb + tb - total).toLocaleString()}\n`);

console.log('如果还不匹配，可能还有其他列？\n');

console.log('【需要做的】');
console.log('1. 打开官方PDF：盛利II儲蓄保險至尊.pdf');
console.log('2. 找到第6年的表格行');
console.log('3. 逐列记录所有数值');
console.log('4. 理解每一列的含义\n');

console.log('请用户提供PDF截图，或者详细说明：');
console.log('- PDF表格有几列？');
console.log('- 每一列的标题是什么？');
console.log('- 第6年每一列的数值是多少？');
console.log('- 哪些列可以相加等于退保总额？\n');
