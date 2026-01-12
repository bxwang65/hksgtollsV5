/**
 * 详细分析PDF数据结构 - 寻找异常原因
 */

console.log('=== 详细对比567 vs 5108提取 ===\n');

// 567提取（第6年提取7%）
const data567 = {
    5: { cv: 109926, gcv: 109926, rb: 0, tb: 0, withdrawal: 0 },
    6: { cv: 121228, gcv: 150000, rb: 10500, tb: 88776, withdrawal: 10500 },
    7: { cv: 131155, gcv: 150000, rb: 12650, tb: 98078, withdrawal: 10500 },
    10: { cv: 145186, gcv: 150000, rb: 6426, tb: 102459, withdrawal: 10500 }
};

// 5108提取（第10年提取8%）
const data5108 = {
    9: { cv: 182958, gcv: 150000, rb: 18946, tb: 14012, withdrawal: 0 },
    10: { cv: 188946, gcv: 150000, rb: 18946, tb: 20000, withdrawal: 12000 },
    11: { cv: 188946, gcv: 150000, rb: 18946, tb: 20000, withdrawal: 12000 },
    12: { cv: 190609, gcv: 150000, rb: 20509, tb: 20000, withdrawal: 12000 }
};

console.log('【对比1：提取前的基数】\n');
console.log('567提取 - 第5年（提取前）：');
console.log(`  总额：$${data567[5].cv.toLocaleString()}`);
console.log(`  = GCV $${data567[5].gcv.toLocaleString()} + RB $${data567[5].rb.toLocaleString()} + TB $${data567[5].tb.toLocaleString()}`);
console.log('');

console.log('5108提取 - 第9年（提取前）：');
console.log(`  总额：$${data5108[9].cv.toLocaleString()}`);
console.log(`  = GCV $${data5108[9].gcv.toLocaleString()} + RB $${data5108[9].rb.toLocaleString()} + TB $${data5108[9].tb.toLocaleString()}`);
console.log('');

console.log('【对比2：首次提取后】\n');
console.log('567提取 - 第6年（首次提取后）：');
console.log(`  总额：$${data567[6].cv.toLocaleString()}`);
console.log(`  = GCV $${data567[6].gcv.toLocaleString()} + RB $${data567[6].rb.toLocaleString()} + TB $${data567[6].tb.toLocaleString()}`);
console.log(`  提取：$${data567[6].withdrawal.toLocaleString()}`);
console.log('');

console.log('5108提取 - 第10年（首次提取后）：');
console.log(`  总额：$${data5108[10].cv.toLocaleString()}`);
console.log(`  = GCV $${data5108[10].gcv.toLocaleString()} + RB $${data5108[10].rb.toLocaleString()} + TB $${data5108[10].tb.toLocaleString()}`);
console.log(`  提取：$${data5108[10].withdrawal.toLocaleString()}`);
console.log('');

console.log('【对比3：第2年提取】\n');
console.log('567提取 - 第7年：');
console.log(`  总额：$${data567[7].cv.toLocaleString()}`);
console.log(`  = GCV $${data567[7].gcv.toLocaleString()} + RB $${data567[7].rb.toLocaleString()} + TB $${data567[7].tb.toLocaleString()}`);
console.log('');

console.log('5108提取 - 第11年（异常！）：');
console.log(`  总额：$${data5108[11].cv.toLocaleString()} ← 与第10年完全相同！`);
console.log(`  = GCV $${data5108[11].gcv.toLocaleString()} + RB $${data5108[11].rb.toLocaleString()} + TB $${data5108[11].tb.toLocaleString()}`);
console.log('');

console.log('【关键发现】\n');
console.log('1. 567提取：RB逐年增长（10,500 → 12,650 → 6,426）');
console.log('2. 5108提取：RB在第10-11年保持不变（18,946）');
console.log('3. 5108提取：TB在第10-11年也保持不变（20,000）');
console.log('4. 这导致总额不变！\\n');

console.log('【推测原因】\n');
console.log('可能的解释：');
console.log('A. 友商PDF数据有误？');
console.log('B. 提取算法在头几年有"冷却期"？');
console.log('C. 需要积累足够的红利才能继续增长？\\n');

console.log('【验证：检查第12年】\n');
console.log('第12年数据：');
console.log(`  总额：$${data5108[12].cv.toLocaleString()}`);
console.log(`  = GCV $${data5108[12].gcv.toLocaleString()} + RB $${data5108[12].rb.toLocaleString()} + TB $${data5108[12].tb.toLocaleString()}`);
console.log('  RB开始增长了：18,946 → 20,509');
console.log('  总额也开始增长了：188,946 → 190,609\\n');

console.log('【结论】\n');
console.log('✓ 5108提取在第10-11年有"停滞期"');
console.log('✓ RB和TB都保持不变，导致总额不变');
console.log('✓ 从第12年开始恢复增长');
console.log('✓ 这可能是提取算法的特殊规则\\n');

console.log('【需要进一步验证】');
console.log('1. 为什么第10-11年会停滞？');
console.log('2. 567提取是否也有类似现象？');
console.log('3. 是否与提取比例（8% vs 7%）有关？');
console.log('4. 是否与提取开始时间（第10年 vs 第6年）有关？\\n');
