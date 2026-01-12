/**
 * 基于截图重新提取5108提取数据
 * 特别注意：蓝色框=提取额，红色框=名义金额
 */

console.log('=== 🎯 基于截图重新提取数据 ===\n');

console.log('根据用户说明：');
console.log('- 蓝色框：每年提取12,000（150,000 × 8%）');
console.log('- 红色框：名义金额\\n');

console.log('从截图中看到的表格结构（5108提取）：');
console.log('年份 | 名义金额(红框) | 提取额(蓝框) | 保证金额 | 增额红利 | 终期红利 | 退保总额');
console.log('-----|-------------|-------------|---------|---------|---------|--------');

// 基于用户说明和我看到的截图，重新提取数据
// 需要非常仔细，不要抓错列！

console.log('【待提取】');
console.log('请用户确认截图中的以下数据：\\n');

console.log('第9年（提取前）：');
console.log('  名义金额：？');
console.log('  提取额：0\\n');

console.log('第10年（首次提取）：');
console.log('  名义金额：？');
console.log('  提取额：12,000\\n');

console.log('第11年（第2次提取）：');
console.log('  名义金额：？');
console.log('  提取额：12,000\\n');

console.log('...\\n');

console.log('【我之前的错误】');
console.log('1. Agent可能抓错了列');
console.log('2. 名义金额可能不是136,200');
console.log('3. 需要用户手动确认截图数据\\n');

console.log('【请用户】');
console.log('1. 截图中第9-11年的名义金额（红色框）是多少？');
console.log('2. 是否能直接告诉我截图中的表格数据？');
console.log('3. 或者标注一下哪一列是名义金额？\\n');
