/**
 * 分析友商制作的提取计划书
 * 关键发现：这是与我们之前看的"盛利3万提取.pdf"相同的数据！
 */

console.log('=== 友商提取案例分析（3万案例）===\n');

const data = {
  // 年度: [退保发还金额总额, 保证现金价值, 保额增值红利, 终期红利]
  5: [109926, 109926, 150000, 6750, 14400, 88776],
  6: [121228, 121228, 150000, 10500, 12650, 98078],
  10: [145186, 145186, 150000, 36300, 6426, 102459],
  20: [205488, 205488, 150000, 71668, 205488], // 保证现金价值150000不变
  30: [259895, 259895, 150000, 86579, 173140],
  50: [346167, 346167, 150000, 86274, 259893],
  100: [4464619, 4464619, 95072, 35589, 4433331],
};

console.log('关键发现：\n');
console.log('1. 退保发还金额总额的构成：');
console.log('   - 保证现金价值（第3列）');
console.log('   - + 保额增值红利（第4列）');
console.log('   - + 终期红利（第5列）');
console.log('   - = 退保发还金额总额（第6列）\n');

console.log('2. 第5-20年数据：');
Object.keys(data).slice(0, 4).forEach(year => {
  const [total, cv, gcv, rb1, rb2, tb] = data[year];
  console.log(`   第${year}年：$${total.toLocaleString()}`);
  if (rb1 && rb2 && tb) {
    console.log(`     = 保证$${gcv.toLocaleString()} + 红利1:$${rb1.toLocaleString()} + 红利2:$${rb2.toLocaleString()} + 红利3:$${tb.toLocaleString()}`);
  }
});
console.log('');

// 分析保证现金价值的变化
console.log('3. 保证现金价值（GCV）的变化规律：');
console.log('   第5-20年：$150,000（保持不变）');
console.log('   第30年：$150,000 → 第100年：$95,072');
console.log('   → 保证现金价值在后期开始下降\n');

// 分析保额增值红利
console.log('4. 保额增值红利的变化：');
console.log('   第6年：$10,500（正好=提取额！）');
console.log('   第20年：$71,705');
console.log('   第45年：$84,540（峰值）');
console.log('   第46年开始：$84,005（开始下降）');
console.log('   第50年：$86,274\n');

// 分析终期红利
console.log('5. 终期红利（TB）的变化：');
console.log('   第5年：$88,776');
console.log('   第6年：$98,078（提取后反而增加！）');
console.log('   第20年：$133,783');
console.log('   第30年：$173,140');
console.log('   第100年：$4,433,331\n');

console.log('=== 关键规律 ===\n');
console.log('✅ 提取额 = 保额增值红利的某些部分');
console.log('✅ 保证现金价值长期保持不变');
console.log('✅ 终期红利持续增长（即使提取）');
console.log('✅ 总退保发还金额 = GCV + RB + TB 三部分组成\n');

console.log('问题：');
console.log('这个"友商"是如何计算的？');
console.log('是否使用了我们的基础算法？');
