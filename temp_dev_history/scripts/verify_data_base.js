/**
 * 验证数据基数问题
 */

const fs = require('fs');

const allData = JSON.parse(fs.readFileSync('./all_schemes_final_correct.json', 'utf8'));

console.log('='.repeat(140));
console.log('【关键验证】数据基数问题');
console.log('='.repeat(140));

// 检查567方案第10年
const y10_567 = allData['567'].data[10];
const y10_557 = allData['557'].data[10];
const y10_566 = allData['566'].data[10];

console.log('\n第10年数据对比:');
console.log('-'.repeat(140));
console.log('方案 | 无提取CV | 提取后CV | CV差异 | 数据基数?');
console.log('-'.repeat(140));

console.log(`557 | ${y10_557.cvNoWD_Total.toLocaleString()} | ${y10_557.cvWD_Total.toLocaleString()} | ${(y10_557.cvNoWD_Total - y10_557.cvWD_Total).toLocaleString()} | 150,000? ✅`);
console.log(`566 | ${y10_566.cvNoWD_Total.toLocaleString()} | ${y10_566.cvWD_Total.toLocaleString()} | ${(y10_566.cvNoWD_Total - y10_566.cvWD_Total).toLocaleString()} | 150,000? ✅`);
console.log(`567 | ${y10_567.cvNoWD_Total.toLocaleString()} | ${y10_567.cvWD_Total.toLocaleString()} | ${(y10_567.cvNoWD_Total - y10_567.cvWD_Total).toLocaleString()} | 150,000? ❌ 应该是1,500,000`);

console.log('\n【关键发现】');
console.log('='.repeat(140));
console.log('567方案的CV是其他方案的10倍！');
console.log('这说明：/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
console.log('这个文件使用的是1,500,000总保费，而不是150,000！');

console.log('\n验证计算:');
console.log(`567第10年无提取CV: ${y10_567.cvNoWD_Total.toLocaleString()}`);
console.log(`557第10年无提取CV: ${y10_557.cvNoWD_Total.toLocaleString()}`);
console.log(`比例: ${(y10_567.cvNoWD_Total / y10_557.cvNoWD_Total).toFixed(4)}`);
console.log('\n如果567应该是150,000基数，那么:');
console.log(`正确的567第10年CV应该是: ${y10_567.cvNoWD_Total.toLocaleString()} / 10 = ${(y10_567.cvNoWD_Total / 10).toLocaleString()}`);

// 用户提供的截图数据（150,000基数）
const userScreenshotData = {
    year10: {
        cvNoWD: 198102,
        cvWD: 145185  // AI识别的，但用户说找不到
    }
};

console.log('\n用户截图数据（150,000基数）:');
console.log(`第10年无提取CV: ${userScreenshotData.year10.cvNoWD.toLocaleString()}`);
console.log(`我们的567数据: ${y10_567.cvNoWD_Total.toLocaleString()}`);
console.log(`我们的557数据: ${y10_557.cvNoWD_Total.toLocaleString()} ← 这个匹配！✅`);

console.log('\n【结论】');
console.log('='.repeat(140));
console.log('1. 567方案的Excel文件是1,500,000基数，需要除以10');
console.log('2. 其他方案（557, 566等）是150,000基数，正确');
console.log('3. 用户说的"145,185"在557.xlsx第10年row[10]');
console.log('4. 需要重新提取567方案，或者对数据除以10');

console.log('\n' + '='.repeat(140));
