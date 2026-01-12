/**
 * 准确提取红利数据
 * 从官方PDF提取每年的：保证金额、增额红利、终期红利
 */

console.log('=== 准确提取红利分配数据 ===\n');

// 用户提供的第6年正确数据
const year6Correct = {
    gcv: 10500,      // 保证现金价值
    rb: 12650,       // 增额红利（保额增值红利）
    tb: 98078,       // 终期红利
    total: 121228    // 退保发还金额总额
};

console.log('【第6年数据验证】');
console.log(`保证金额：$${year6Correct.gcv.toLocaleString()}`);
console.log(`增额红利：$${year6Correct.rb.toLocaleString()}`);
console.log(`终期红利：$${year6Correct.tb.toLocaleString()}`);
console.log(`总计：$${year6Correct.total.toLocaleString()}`);
console.log(`验证：${year6Correct.gcv} + ${year6Correct.rb} + ${year6Correct.tb} = ${year6Correct.gcv + year6Correct.rb + year6Correct.tb} ✓\n`);

// 现在需要从PDF提取更多年份的数据
console.log('【需要提取的年份】');
console.log('从官方PDF（盛利II儲蓄保險至尊.pdf 8-9页）提取：');
console.log('- 第5年（提取前）');
console.log('- 第6年（首次提取后）');
console.log('- 第7年（第2次提取后）');
console.log('- 第8年（第3次提取后）');
console.log('- 第9年');
console.log('- 第10年');
console.log('- 第20年');
console.log('- 第30年\\n');

console.log('【关键问题】');
console.log('之前的PDF读取结果可能抓取了错误的列。');
console.log('需要重新阅读PDF，找到正确的列。\\n');

console.log('【正确的列应该是】');
console.log('根据第6年数据反推：');
console.log('- 保证金额列：应该显示 10,500');
console.log('- 增额红利列：应该显示 12,650');
console.log('- 终期红利列：应该显示 98,078');
console.log('- 退保总额列：应该显示 121,228\\n');

console.log('【下一步】');
console.log('我需要重新使用PDF阅读工具，');
console.log('非常仔细地查找每一年的这4个数值。');
