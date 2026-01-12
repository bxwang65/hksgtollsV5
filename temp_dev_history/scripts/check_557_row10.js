/**
 * 检查557.xlsx第10年的数据
 */

const XLSX = require('xlsx');

console.log('='.repeat(140));
console.log('检查557.xlsx第10年数据');
console.log('='.repeat(140));

const wb = XLSX.readFile('/Users/wangboxi/Downloads/557.xlsx');
const ws = wb.Sheets['储蓄利益演示'];
const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

console.log('\nRow 3 (列标题):');
console.log('-'.repeat(140));
const headers = data[2];
headers.forEach((h, i) => {
    if (h) console.log(`row[${i}]: ${h}`);
});

console.log('\n第10年数据 (Row 14, 索引13):');
console.log('-'.repeat(140));
const row10 = data[13]; // 第5行是索引4，所以第10年是索引13
row10.forEach((val, i) => {
    if (val !== undefined && val !== null && val !== '') {
        console.log(`row[${i}]: ${val}`);
    }
});

console.log('\n【关键列】');
console.log('-'.repeat(140));
console.log(`row[4] (无提取总现价): ${row10[4]}`);
console.log(`row[5] (提取金额): ${row10[5]}`);
console.log(`row[10] (提取后总现价?): ${row10[10]}`);
console.log(`row[13] (无提取IRR): ${row10[13]}`);
console.log(`row[15] (提取后IRR): ${row10[15]}`);

console.log('\n' + '='.repeat(140));
