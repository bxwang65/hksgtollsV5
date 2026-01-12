/**
 * 提取SI（单利）数据
 * 可能6.49%是指单利而不是IRR
 */

const XLSX = require('xlsx');

const workbook = XLSX.readFile('/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
const worksheet = workbook.Sheets['储蓄利益演示'];
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log('='.repeat(140));
console.log('【官方Excel】SI（单利）数据提取');
console.log('='.repeat(140));

const extractData = [];
for (let i = 5; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;

    const yearStr = row[0];
    if (!yearStr || !yearStr.includes('年')) continue;

    const year = parseInt(yearStr.split('年')[0]);
    if (isNaN(year) || year > 50) continue;

    extractData.push({
        year,
        cvNoWD: row[4],
        wdAmount: row[5],
        cvWithWD: row[10],
        irrNoWD_G: row[11],
        irrNoWD_E: row[12],
        irrWD_G: row[13],
        irrWD_E: row[14],
        siNoWD_G: row[15],
        siNoWD_E: row[16],
        siWD_G: row[17],
        siWD_E: row[18]
    });
}

console.log('\n【关键数据】单利SI vs 复利IRR');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 无提取IRR | 无提取SI(预期) | 提取后CV | 提取后IRR | 提取后SI(预期)');
console.log('-'.repeat(140));

for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30 && d.year % 5 === 0) {
        const cv1 = d.cvNoWD || '-';
        const irr1 = d.irrNoWD_E || '-';
        const si1 = d.siNoWD_E || '-';
        const cv2 = d.cvWithWD || '-';
        const irr2 = d.irrWD_E || '-';
        const si2 = d.siWD_E || '-';

        console.log(`第${d.year}年 | ${formatNum(cv1).padStart(12)} | ${irr1.toString().padStart(12)} | ${si1.toString().padStart(14)} | ${formatNum(cv2).padStart(12)} | ${irr2.toString().padStart(12)} | ${si2.toString().padStart(14)}`);
    }
}

function formatNum(val) {
    if (!val || val === '-') return '-';
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString().replace(/,/g, '');
}

// 分析单利趋势
console.log('\n' + '='.repeat(140));
console.log('【单利SI趋势分析】');
console.log('='.repeat(140));

console.log('\n无提取方案SI：');
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30 && d.year % 5 === 0) {
        const si = d.siNoWD_E;
        console.log(`  第${d.year}年: ${si}`);
    }
}

console.log('\n提取后方案SI：');
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30 && d.year % 5 === 0) {
        const si = d.siWD_E;
        console.log(`  第${d.year}年: ${si}`);
    }
}

console.log('\n' + '='.repeat(140));
