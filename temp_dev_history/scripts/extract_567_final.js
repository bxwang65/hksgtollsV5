/**
 * 最终修正：正确提取Excel所有列数据
 */

const XLSX = require('xlsx');
const fs = require('fs');

const workbook = XLSX.readFile('/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
const worksheet = workbook.Sheets['储蓄利益演示'];
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

// 根据第3行的列标题确定索引：
// 第0列: 保单年度
// 第4列: 无提取-预期总现价
// 第5列: 提取金额
// 第10列: 提取后-预期总现价
// 第11列: 无提取-保证IRR
// 第12列: 无提取-预期IRR
// 第13列: 提取后-保证IRR
// 第14列: 提取后-预期IRR

console.log('='.repeat(140));
console.log('【官方Excel 567方案】正确数据（第6年开始7%提取）');
console.log('保费基数: 1,500,000（约是我们150,000的10倍）');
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
        cvNoWD: row[4],           // 无提取预期总现价
        wdAmount: row[5],         // 提取金额
        cvWithWD: row[10],        // 提取后预期总现价
        irrNoWD_G: row[11],       // 无提取保证IRR
        irrNoWD_E: row[12],       // 无提取预期IRR
        irrWD_G: row[13],         // 提取后保证IRR
        irrWD_E: row[14]          // 提取后预期IRR
    });
}

// 显示关键年份的数据
console.log('\n【关键数据】（第6-30年）');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 提取金额 | 提取后CV | 无提取IRR(预期) | 提取后IRR(预期) | IRR差异');
console.log('-'.repeat(140));

for (const d of extractData) {
    if (d.year >= 6 && d.year <= 30) {
        if (d.year === 6 || d.year === 10 || d.year === 15 || d.year === 20 || d.year === 25 || d.year === 30) {
            const cv1 = d.cvNoWD || '-';
            const wd = d.wdAmount || '-';
            const cv2 = d.cvWithWD || '-';
            const irr1 = d.irrNoWD_E || '-';
            const irr2 = d.irrWD_E || '-';

            console.log(`第${d.year.toString().padStart(2)}年 | ${formatNum(cv1).padStart(12)} | ${formatNum(wd).padStart(10)} | ${formatNum(cv2).padStart(12)} | ${irr1.toString().padStart(14)} | ${irr2.toString().padStart(14)} | ${calcDiff(irr1, irr2)}`);
        }
    }
}

function formatNum(val) {
    if (!val || val === '-') return '-';
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString().replace(/,/g, '');
}

function calcDiff(irr1, irr2) {
    if (!irr1 || !irr2 || irr1 === '-' || irr2 === '-') return '-';
    const v1 = parseFloat(irr1.toString().replace(/%/g, ''));
    const v2 = parseFloat(irr2.toString().replace(/%/g, ''));
    if (isNaN(v1) || isNaN(v2)) return '-';
    const diff = v2 - v1;
    return (diff > 0 ? '+' : '') + diff.toFixed(2) + '%';
}

// 分析IRR趋势
console.log('\n\n' + '='.repeat(140));
console.log('【IRR趋势验证】（预期IRR）');
console.log('='.repeat(140));

console.log('\n无提取方案（第10-30年）：');
let prevIRR = -Infinity;
let incCount = 0, decCount = 0;
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const irr = parseFloat((d.irrNoWD_E || '-').toString().replace(/%/g, ''));
        if (!isNaN(irr)) {
            if (irr >= prevIRR && d.year > 10) incCount++;
            else if (irr < prevIRR && d.year > 10) decCount++;
            prevIRR = irr;

            if (d.year % 5 === 0) {
                console.log(`  第${d.year}年: ${irr.toFixed(2)}%`);
            }
        }
    }
}
console.log(`  → 提升${incCount}次，下降${decCount}次`);

console.log('\n提取后方案（第10-30年）：');
prevIRR = -Infinity;
incCount = 0; decCount = 0;
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const irr = parseFloat((d.irrWD_E || '-').toString().replace(/%/g, ''));
        if (!isNaN(irr)) {
            if (irr >= prevIRR && d.year > 10) incCount++;
            else if (irr < prevIRR && d.year > 10) decCount++;
            prevIRR = irr;

            if (d.year % 5 === 0) {
                console.log(`  第${d.year}年: ${irr.toFixed(2)}%`);
            }
        }
    }
}
console.log(`  → 提升${incCount}次，下降${decCount}次`);

// 保存完整数据
fs.writeFileSync('./excel_567_final.json', JSON.stringify(extractData, null, 2));
console.log('\n✅ 完整数据已保存到 excel_567_final.json');

console.log('\n' + '='.repeat(140));
