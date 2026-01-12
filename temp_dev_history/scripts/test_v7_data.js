/**
 * 快速测试V7数据：验证关键修复
 */

const fs = require('fs');
const vm = require('vm');

console.log('='.repeat(140));
console.log('✅ V7数据测试：验证关键修复');
console.log('='.repeat(140));

// 加载数据
const dataCode = fs.readFileSync('./js/axa_official_data_v7.js', 'utf8');
const context = {
    console: console,
    module: { exports: {} }
};

vm.runInNewContext(dataCode, context);
const V7Data = context.module.exports;

console.log('\n【验证1】567方案数据基数');
console.log('='.repeat(140));
console.log('第10年:');
console.log(`  无提取CV: ${V7Data['567'].data[10].cvNoWD_Total.toLocaleString()}`);
console.log(`  提取后CV: ${V7Data['567'].data[10].cvWD_Total.toLocaleString()} (用户截图: 145,185)`);
console.log(`  提取金额: ${V7Data['567'].data[10].wdAmount.toLocaleString()}`);
console.log(`  无提取IRR: ${V7Data['567'].data[10].irrNoWD}`);
console.log(`  提取后IRR: ${V7Data['567'].data[10].irrWD}`);

console.log('\n第20年:');
console.log(`  无提取CV: ${V7Data['567'].data[20].cvNoWD_Total.toLocaleString()}`);
console.log(`  提取后CV: ${V7Data['567'].data[20].cvWD_Total.toLocaleString()}`);
console.log(`  提取金额: ${V7Data['567'].data[20].wdAmount.toLocaleString()}`);
console.log(`  无提取IRR: ${V7Data['567'].data[20].irrNoWD}`);
console.log(`  提取后IRR: ${V7Data['567'].data[20].irrWD}`);

console.log('\n【验证2】557方案数据');
console.log('='.repeat(140));
console.log('第10年:');
console.log(`  无提取CV: ${V7Data['557'].data[10].cvNoWD_Total.toLocaleString()}`);
console.log(`  提取后CV: ${V7Data['557'].data[10].cvWD_Total.toLocaleString()}`);
console.log(`  提取金额: ${V7Data['557'].data[10].wdAmount.toLocaleString()}`);
console.log(`  无提取IRR: ${V7Data['557'].data[10].irrNoWD}`);
console.log(`  提取后IRR: ${V7Data['557'].data[10].irrWD}`);

console.log('\n【验证3】none方案（无提取）');
console.log('='.repeat(140));
console.log('第10年:');
console.log(`  CV: ${V7Data['none'].data[10].cvWD_Total.toLocaleString()}`);
console.log(`  IRR: ${V7Data['none'].data[10].irrWD}`);
console.log('✅ 应该与567无提取CV相同');

console.log('\n【关键对比】所有方案第10年CV');
console.log('='.repeat(140));
const schemes = ['none', '557', '566', '567', '5108', '51512', '52016'];
console.log('方案 | 无提取CV | 提取后CV | CV差异 | IRR');
console.log('-'.repeat(140));

for (const scheme of schemes) {
    const d = V7Data[scheme].data[10];
    const cvDiff = d.cvNoWD_Total - d.cvWD_Total;
    console.log(`${scheme.padEnd(6)} | ${d.cvNoWD_Total.toLocaleString()} | ${d.cvWD_Total.toLocaleString()} | ${cvDiff.toLocaleString()} | ${d.irrWD}`);
}

console.log('\n【验证4】数据一致性检查');
console.log('='.repeat(140));
console.log('检查：所有方案的第10年无提取CV应该相同（都是198,102）');
const year10NoWDCVs = schemes.map(s => V7Data[s].data[10].cvNoWD_Total);
const allSame = year10NoWDCVs.every(cv => cv === 198102);
console.log(`✅ 所有相同: ${allSame ? '是' : '❌ 否'}`);
console.log('实际值:', year10NoWDCVs);

console.log('\n【验证5】IRR正确性');
console.log('='.repeat(140));
console.log('567方案关键年份IRR:');
for (const year of [10, 20, 30]) {
    const d = V7Data['567'].data[year];
    console.log(`第${year}年: 无提取=${d.irrNoWD}, 提取后=${d.irrWD}`);
}
console.log('✅ 提取后IRR应该大于无提取IRR');

console.log('\n' + '='.repeat(140));
console.log('✅ V7数据验证完成！');
console.log('='.repeat(140));
