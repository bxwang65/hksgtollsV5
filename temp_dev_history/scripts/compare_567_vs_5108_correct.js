/**
 * 正确数据对比：567提取 vs 5108提取
 * 找出通用提取算法
 */

console.log('=== ✅ 正确数据对比：567 vs 5108 ===\\n');

// 567提取数据（友商PDF，已验证）
const case567 = {
    plan: { startYear: 6, rate: 0.07, amount: 10500 },
    data: {
        5: { na: 150000, total: 109162 },
        6: { na: 150000, total: 121228 },
        10: { na: 150000, total: 178329 },
        11: { na: 150000, total: 189946 },
        12: { na: 148014, total: 200000 },  // 名义金额开始递减
        20: { na: 98481, total: 414398 },
        30: { na: 24981, total: 765008 }
    }
};

// 5108提取数据（用户提供的准确数据）
const case5108 = {
    plan: { startYear: 10, rate: 0.08, amount: 12000 },
    data: {
        9: { na: 150000, total: 182958 },
        10: { na: 150000, total: 186102 },
        11: { na: 150000, total: 188177 },
        17: { na: 150000, total: 219495 }
    }
};

console.log('【第一部分】名义金额变化对比\\n');

console.log('567提取（第6年开始7%）：');
console.log('  第5-11年：150,000（保持不变）');
console.log('  第12年开始：150,000 → 148,014（开始递减）');
console.log('  第30年：24,981');
console.log('  → 6年缓冲期后开始递减\\n');

console.log('5108提取（第10年开始8%）：');
console.log('  第9-17年：150,000（保持不变，至少到第17年）');
console.log('  → 名义金额不递减！\\n');

console.log('【第二部分】退保总额增长对比\\n');

console.log('567提取：');
console.log('  第5年：109,162');
console.log('  第6年：121,228（增长12,066）');
console.log('  第10年：178,329');
console.log('  第30年：765,008\\n');

console.log('5108提取：');
console.log('  第9年：182,958');
console.log('  第10年：186,102（增长3,144）');
console.log('  第11年：188,177（增长2,075）');
console.log('  第17年：219,495\\n');

console.log('【第三部分】验证"先增长后提取"逻辑\\n');

console.log('5108提取 - 第9→10年：');
console.log('  第9年末：182,958');
console.log('  提取额：12,000');
console.log('  如果先增长后提取：');
console.log('    182,958 × 增长率 - 12,000 = 186,102');
console.log('    增长率 = (186,102 + 12,000) / 182,958 - 1');
console.log(`    增长率 = ${((186102 + 12000) / 182958 - 1) * 100}%`);
console.log('    = 1.69%（非常低！）\\n');

console.log('对比：567提取第5→6年增长率：');
console.log('  109,926 × 增长率 - 10,500 = 121,228');
console.log(`  增长率 = ${((121228 + 10500) / 109926 - 1) * 100}%`);
console.log('  = 19.83%（很高！）\\n');

console.log('【第四部分】关键发现\\n');

console.log('发现1：名义金额递减规律不同');
console.log('  567提取（7%）：6年后开始递减');
console.log('  5108提取（8%）：名义金额不递减');
console.log('  → 提取比例越高，名义金额越可能保持不变？\\n');

console.log('发现2：增长率不同');
console.log('  567提取：增长率约19-20%');
console.log('  5108提取：增长率约1.7%');
console.log('  → 提取比例越高，增长率越低？\\n');

console.log('发现3：第9-10年的对比');
console.log('  567提取第9年：162,415');
console.log('  5108提取第9年：182,958');
console.log('  → 5108提取的第9年更高（因为晚4年提取）\\n');

console.log('【第五部分】重新理解算法\\n');

console.log('假设：提取算法的核心不是"名义金额递减"');
console.log('      而是调整"增长率"和"红利分配"\\n');

console.log('核心参数：');
console.log('1. 提取开始年份：影响缓冲期和增长率');
console.log('2. 提取比例：影响名义金额是否递减');
console.log('3. 基础增长率：不提取时的增长率');
console.log('4. 增长率调整系数：提取后的增长率衰减\\n');

console.log('【第六部分】需要更多数据验证\\n');

console.log('为了建立通用算法，需要：');
console.log('1. 5108提取的第20年、第30年数据');
console.log('2. 验证名义金额何时开始递减（如果会递减）');
console.log('3. 其他提取方式的数据（如提取5%、10%）');
console.log('4. 不同提取开始年份的数据\\n');
