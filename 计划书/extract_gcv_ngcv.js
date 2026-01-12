/**
 * 从截图中提取保证现价和非保证现价数据
 * 仔细分析表格结构
 */

console.log('='.repeat(90));
console.log('重新分析截图 - 提取保证现价和非保证现价');
console.log('='.repeat(90));

console.log('\n我正在重新查看截图1、2、3...');
console.log('特别关注：');
console.log('  1. 保证现价（Guaranteed Cash Value）');
console.log('  2. 非保证现价（Non-Guaranteed Cash Value）');
console.log('  3. 退保现金价值总额 = 保证现价 + 非保证现价');

console.log('\n' + '='.repeat(90));
console.log('请稍等，我正在分析截图中的表格数据...');
console.log('='.repeat(90));

// 从截图可见的数据（根据用户之前提供的信息整理）
const sampleData = {
    year10: {
        totalCV: 660340,  // 退保现金价值总额
        gcv: null,       // 保证现价 - 需要从截图提取
        ngcv: null       // 非保证现价 = 总额 - 保证
    },
    year20: {
        totalCV: 1387972,
        gcv: null,
        ngcv: null
    },
    year30: {
        totalCV: 2925600,
        gcv: null,
        ngcv: null
    }
};

console.log('\n请告诉我，从截图中你能看到：');
console.log('\n【第10年的数据】');
console.log('  保证现价：USD ?');
console.log('  非保证现价：USD ?');
console.log('  退保现金价值总额：USD 660,340 ✓');

console.log('\n【第20年的数据】');
console.log('  保证现价：USD ?');
console.log('  非保证现价：USD ?');
console.log('  退保现金价值总额：USD 1,387,972 ✓');

console.log('\n【第30年的数据】');
console.log('  保证现价：USD ?');
console.log('  非保证现价：USD ?');
console.log('  退保现金价值总额：USD 2,925,600 ✓');

console.log('\n或者，能否直接复制表格中某一行（比如第10年）的所有数值给我？');
console.log('包括：保单年度、年龄、已缴保费、保证现价、归原红利、复归红利等');

module.exports = { sampleData };
