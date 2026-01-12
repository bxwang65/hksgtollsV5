/**
 * 正确提取Excel数据
 * 列结构：
 * 第0列: 保单年度
 * 第4列: 无提取预期总现价
 * 第5列: 提取金额
 * 第10列: 提取后预期总现价
 * 第11列: 无提取保证IRR
 * 第12列: 无提取预期IRR
 * 第13列: 提取后保证IRR
 * 第14列: 提取后预期IRR
 */

const XLSX = require('xlsx');
const fs = require('fs');

const workbook = XLSX.readFile('/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
const worksheet = workbook.Sheets['储蓄利益演示'];
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log('='.repeat(140));
console.log('官方Excel 567方案数据（第6年7%提取）');
console.log('='.repeat(140));

const extractData = [];
for (let i = 5; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;

    const yearStr = row[0];
    if (!yearStr || !yearStr.includes('年')) continue;

    const year = parseInt(yearStr.split('年')[0]);
    if (isNaN(year) || year > 50) continue;

    // 正确的列索引
    const cvNoWD = row[4];           // 第4列：无提取预期总现价
    const wdAmount = row[5];         // 第5列：提取金额
    const cvWithWD = row[10];        // 第10列：提取后预期总现价
    const irrNoWD_G = row[11];       // 第11列：无提取保证IRR
    const irrNoWD_E = row[12];       // 第12列：无提取预期IRR
    const irrWD_G = row[13];         // 第13列：提取后保证IRR
    const irrWD_E = row[14];         // 第14列：提取后预期IRR

    extractData.push({
        year,
        cvNoWD,
        wdAmount,
        cvWithWD,
        irrNoWD_G,
        irrNoWD_E,
        irrWD_G,
        irrWD_E
    });
}

// 显示关键数据
console.log('\n【官方数据】567方案（基于总保费150,000）');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 提取金额 | 提取后CV | 无提取IRR(预期) | 提取后IRR(预期) | IRR差异');
console.log('-'.repeat(140));

for (const d of extractData) {
    if (d.year >= 6 && (d.year <= 20 || d.year % 5 === 0)) {
        const cv1 = parseNumber(d.cvNoWD);
        const cv2 = parseNumber(d.cvWithWD);
        const wd = parseNumber(d.wdAmount);
        const irr1 = d.irrNoWD_E || '-';
        const irr2 = d.irrWD_E || '-';

        console.log(`第${d.year.toString().padStart(2)}年 | ${(cv1 || '-').toString().padStart(10)} | ${(wd || '-').toString().padStart(9)} | ${(cv2 || '-').toString().padStart(10)} | ${(irr1 || '-').padStart(14)} | ${(irr2 || '-').padStart(14)} | ${calculateDiff(irr1, irr2)}`);
    }
}

function parseNumber(val) {
    if (!val) return null;
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
        const cleaned = val.replace(/,/g, '').replace(/%/g, '');
        const num = parseFloat(cleaned);
        return isNaN(num) ? null : num;
    }
    return null;
}

function calculateDiff(irr1, irr2) {
    if (!irr1 || !irr2 || irr1 === '-' || irr2 === '-') return '-';
    const v1 = parseFloat(irr1.toString().replace(/%/g, ''));
    const v2 = parseFloat(irr2.toString().replace(/%/g, ''));
    if (isNaN(v1) || isNaN(v2)) return '-';
    const diff = v2 - v1;
    return (diff > 0 ? '+' : '') + diff.toFixed(2) + '%';
}

// 验证IRR逐年提升
console.log('\n' + '='.repeat(140));
console.log('【关键验证】IRR是否逐年提升？（预期IRR）');
console.log('='.repeat(140));

console.log('\n无提取方案：');
let prevIRR = -Infinity;
let allIncreasing = true;
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const irr = parseNumber(d.irrNoWD_E);
        if (irr !== null && !isNaN(irr)) {
            if (irr < prevIRR && d.year > 10) {
                allIncreasing = false;
                console.log(`  第${d.year}年IRR: ${irr.toFixed(2)}% ❌ 下降（上一年: ${prevIRR.toFixed(2)}%）`);
            }
            prevIRR = irr;
            if (d.year % 5 === 0) {
                console.log(`  第${d.year}年IRR: ${irr.toFixed(2)}%`);
            }
        }
    }
}
console.log(allIncreasing ? '  ✅ IRR逐年提升' : '  ❌ IRR未逐年提升');

console.log('\n提取后方案：');
prevIRR = -Infinity;
allIncreasing = true;
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const irr = parseNumber(d.irrWD_E);
        if (irr !== null && !isNaN(irr)) {
            if (irr < prevIRR && d.year > 10) {
                allIncreasing = false;
                console.log(`  第${d.year}年IRR: ${irr.toFixed(2)}% ❌ 下降（上一年: ${prevIRR.toFixed(2)}%）`);
            }
            prevIRR = irr;
            if (d.year % 5 === 0) {
                console.log(`  第${d.year}年IRR: ${irr.toFixed(2)}%`);
            }
        }
    }
}
console.log(allIncreasing ? '  ✅ IRR逐年提升' : '  ❌ IRR未逐年提升');

// 保存正确的数据
fs.writeFileSync('./excel_567_correct_data.json', JSON.stringify(extractData, null, 2));
console.log('\n✅ 正确的567方案数据已保存到 excel_567_correct_data.json');

console.log('\n' + '='.repeat(140));
