/**
 * 深度分析557.xlsx的数据结构
 */

const XLSX = require('xlsx');

console.log('='.repeat(140));
console.log('深度分析557.xlsx的数据结构');
console.log('='.repeat(140));

const wb = XLSX.readFile('/Users/wangboxi/Downloads/557.xlsx');
const ws = wb.Sheets['储蓄利益演示'];
const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

console.log('\n【前10行数据】');
console.log('='.repeat(140));

for (let i = 0; i < Math.min(15, data.length); i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;

    console.log(`\nRow ${i} (索引${i}):`);
    const rowStr = row.map((val, idx) => {
        if (val !== undefined && val !== null && val !== '') {
            return `[${idx}]:${val}`;
        }
        return null;
    }).filter(x => x).join(' | ');

    if (rowStr) {
        console.log(rowStr);
    }
}

console.log('\n【关键列定位】');
console.log('='.repeat(140));

// 找到第一个有数据的行（通常是Row 5或Row 6）
for (let i = 4; i < Math.min(10, data.length); i++) {
    const row = data[i];
    if (!row) continue;

    const yearStr = row[0];
    if (yearStr && yearStr.includes('年')) {
        console.log(`\n第${i}行 (索引${i}) - ${yearStr}:`);
        console.log(`  row[0]: ${row[0]} (年份)`);
        console.log(`  row[4]: ${row[4]} (无提取总现价?)`);
        console.log(`  row[5]: ${row[5]} (提取金额?)`);
        console.log(`  row[10]: ${row[10]} (提取后总现价?)`);
        console.log(`  row[13]: ${row[13]} (IRR?)`);
        console.log(`  row[15]: ${row[15]} (IRR?)`);
        break;
    }
}

console.log('\n【Row 3 - 列标题详细分析】');
console.log('='.repeat(140));
const headers = data[2];
for (let i = 0; i < headers.length; i++) {
    if (headers[i]) {
        console.log(`列${i}: ${headers[i]}`);
    }
}

console.log('\n' + '='.repeat(140));
