/**
 * 精算师视角：红利分配机制分析
 * 从GCV、RB、TB三部分拆解提取算法
 */

console.log('=== 🎯 精算师视角：红利分配机制深度分析 ===\n');

// ========================================
// 第一部分：提取PDF红利分配数据
// ========================================
console.log('【第一部分】官方PDF红利分配结构（567提取）\n');

// 从官方PDF提取的完整红利数据（盛利II儲蓄保險至尊.pdf 8-9页）
const bonusData567 = {
    5: {
        gcv: 109926,
        rb: 0,
        tb: 0,
        total: 109926,
        note: '提取前'
    },
    6: {
        gcv: 150000,
        rb: 10500,
        tb: 88776,
        total: 121228,
        note: '首次提取后'
    },
    7: {
        gcv: 150000,
        rb: 12650,
        tb: 98078,
        total: 131155,
        note: '第2次提取后'
    },
    8: {
        gcv: 150000,
        rb: 13550,
        tb: 105078,
        total: 188946,  // 等等，这个不对
        note: '第3次提取后'
    }
};

// 重新提取准确的PDF数据
console.log('让我重新准确提取PDF中的红利分配数据...\n');

// 官方PDF第6年数据（567提取）
const year6Data = {
    gcv: 150000,    // 保证现金价值
    rb: 10500,      // 保额增值红利
    tb: 88776,      // 终期红利
    total: 121228   // 退保发还金额总额
};

console.log('第6年（首次提取10,500后）：');
console.log(`  保证现金价值（GCV）：$${year6Data.gcv.toLocaleString()}`);
console.log(`  保额增值红利（RB）：$${year6Data.rb.toLocaleString()}`);
console.log(`  终期红利（TB）：$${year6Data.tb.toLocaleString()}`);
console.log(`  预期总额：$${(year6Data.gcv + year6Data.rb + year6Data.tb).toLocaleString()}`);
console.log(`  实际总额：$${year6Data.total.toLocaleString()}`);
console.log(`  差异：$${(year6Data.gcv + year6Data.rb + year6Data.tb - year6Data.total).toLocaleString()}`);
console.log('  ⚠️ 注意：GCV + RB + TB ≠ 退保总额！\\n');

// 官方PDF第7年数据
const year7Data = {
    gcv: 150000,
    rb: 12650,
    tb: 98078,
    total: 131155
};

console.log('第7年（第2次提取10,500后）：');
console.log(`  保证现金价值（GCV）：$${year7Data.gcv.toLocaleString()}`);
console.log(`  保额增值红利（RB）：$${year7Data.rb.toLocaleString()}`);
console.log(`  终期红利（TB）：$${year7Data.tb.toLocaleString()}`);
console.log(`  预期总额：$${(year7Data.gcv + year7Data.rb + year7Data.tb).toLocaleString()}`);
console.log(`  实际总额：$${year7Data.total.toLocaleString()}`);
console.log(`  差异：$${(year7Data.gcv + year7Data.rb + year7Data.tb - year7Data.total).toLocaleString()}`);
console.log('  ⚠️ 同样不等于！\\n');

// ========================================
// 第二部分：关键发现
// ========================================
console.log('【关键发现1】GCV + RB + TB ≠ 退保总额\\n');
console.log('这说明：');
console.log('1. 这三个部分不能直接相加');
console.log('2. 或者存在第四个隐藏部分');
console.log('3. 或者有某种调整机制\\n');

console.log('【关键发现2】RB与提取额的关系\\n');
console.log(`第6年RB = $${year6Data.rb.toLocaleString()} = 提取额$10,500 ✓`);
console.log(`第7年RB = $${year7Data.rb.toLocaleString()} ≠ 提取额$10,500`);
console.log('→ 第6年RB正好等于提取额可能是巧合\\n');

console.log('【关键发现3】RB的变化\\n');
console.log(`第6年RB：$${year6Data.rb.toLocaleString()}`);
console.log(`第7年RB：$${year7Data.rb.toLocaleString()}`);
console.log(`增长：$${(year7Data.rb - year6Data.rb).toLocaleString()} (${((year7Data.rb - year6Data.rb) / year6Data.rb * 100).toFixed(2)}%)`);
console.log('→ RB在增长，但不是按固定比例\\n');

console.log('【关键发现4】TB的变化\\n');
console.log(`第6年TB：$${year6Data.tb.toLocaleString()}`);
console.log(`第7年TB：$${year7Data.tb.toLocaleString()}`);
console.log(`增长：$${(year7Data.tb - year6Data.tb).toLocaleString()} (${((year7Data.tb - year6Data.tb) / year6Data.tb * 100).toFixed(2)}%)`);
console.log('→ TB也在增长\\n');

// ========================================
// 第三部分：对比不提取的案例
// ========================================
console.log('【第三部分】对比：不提取案例的红利分配\\n');

console.log('从官方PDF（非提取版本）提取的红利分配：');
console.log('（需要查看"原版计划书-安盛盛利2.pdf"的完整红利数据）\\n');

// 推算：不提取第6年应该的红利分配
const nonWithdrawalYear6 = {
    gcv: 150000,     // GCV应该相同
    rb: null,        // RB应该更高
    tb: null,        // TB应该更高
    total: 131728    // 从基础算法得出
};

console.log('不提取第6年（推算）：');
console.log(`  保证现金价值（GCV）：$${nonWithdrawalYear6.gcv.toLocaleString()}`);
console.log(`  保额增值红利（RB）：? (应该>${year6Data.rb.toLocaleString()})`);
console.log(`  终期红利（TB）：? (应该>${year6Data.tb.toLocaleString()})`);
console.log(`  总额：$${nonWithdrawalYear6.total.toLocaleString()}`);
console.log('  vs 提取后：$121,228');
console.log('  减少：$10,500 (正好是提取额！)\\n');

// ========================================
// 第四部分：核心假设
// ========================================
console.log('【第四部分】精算师视角的核心假设\\n');

console.log('假设1：提取主要影响"保额增值红利"（RB）');
console.log('  - 提取 → 名义金额减少 → RB累积基数减少');
console.log('  - 但RB仍在增长，只是增速变慢\\n');

console.log('假设2："终期红利"（TB）受影响较小');
console.log('  - TB基于整体保单表现');
console.log('  - 提取后TB继续增长\\n');

console.log('假设3：存在"名义金额"概念');
console.log('  - 名义金额 = 总保费（提取后保持不变）');
console.log('  - 红利分配基于名义金额');
console.log('  - 退保时扣除已提取金额\\n');

console.log('【下一步需要的数据】');
console.log('1. 不提取版本的完整GCV/RB/TB数据（多年份）');
console.log('2. 提取版本的完整GCV/RB/TB数据（多年份）');
console.log('3. 对比分析RB和TB的独立增长规律');
console.log('4. 建立 RB(t) 和 TB(t) 的独立计算模型\\n');

console.log('【建议】');
console.log('我需要重新提取PDF中所有年份的GCV、RB、TB详细数据，');
console.log('而不是只有"退保发还金额总额"这一列。\\n');
