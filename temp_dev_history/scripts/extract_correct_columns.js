/**
 * 按照用户指定的列重新提取数据
 * N列=无提取IRR, P列=提取后IRR, R列=无提取单利, T列=提取后单利
 */

const XLSX = require('xlsx');
const fs = require('fs');

const workbook = XLSX.readFile('/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
const worksheet = workbook.Sheets['储蓄利益演示'];
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log('='.repeat(140));
console.log('【按照用户指定的列】重新提取567方案数据');
console.log('N列=无提取IRR(索引13), P列=提取后IRR(索引15), R列=无提取单利(索引17), T列=提取后单利(索引19)');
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
        irrNoWD: row[13],         // N列：无提取IRR
        irrWD: row[15],           // P列：提取后IRR
        siNoWD: row[17],          // R列：无提取单利
        siWD: row[19]             // T列：提取后单利
    });
}

// 显示关键年份的完整数据
console.log('\n【关键数据汇总】567方案（第6年7%提取）');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 提取金额 | 提取后CV | 无提取IRR(N) | 提取后IRR(P) | IRR差异 | 无提取单利(R) | 提取后单利(T)');
console.log('-'.repeat(140));

for (const d of extractData) {
    if (d.year >= 6 && d.year <= 30) {
        if (d.year === 6 || d.year === 10 || d.year === 15 || d.year === 20 || d.year === 25 || d.year === 30) {
            const cv1 = formatNum(d.cvNoWD);
            const wd = formatNum(d.wdAmount);
            const cv2 = formatNum(d.cvWithWD);
            const irr1 = d.irrNoWD || '-';
            const irr2 = d.irrWD || '-';
            const si1 = d.siNoWD || '-';
            const si2 = d.siWD || '-';
            const diff = calcDiff(irr1, irr2);

            console.log(`第${d.year.toString().padStart(2)}年 | ${cv1.padStart(12)} | ${wd.padStart(10)} | ${cv2.padStart(12)} | ${irr1.toString().padStart(12)} | ${irr2.toString().padStart(12)} | ${diff.padStart(10)} | ${si1.toString().padStart(12)} | ${si2.toString().padStart(12)}`);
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

// 验证IRR逐年提升
console.log('\n' + '='.repeat(140));
console.log('【IRR趋势验证】无提取IRR（N列）');
console.log('='.repeat(140));

let prevIRR = -Infinity;
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const irr = parseFloat((d.irrNoWD || '-').toString().replace(/%/g, ''));
        if (!isNaN(irr)) {
            if (irr < prevIRR && d.year > 10) {
                console.log(`  第${d.year}年IRR: ${irr.toFixed(2)}% ❌ 下降（上一年: ${prevIRR.toFixed(2)}%）`);
            }
            prevIRR = irr;
            if (d.year % 5 === 0 || d.year === 30) {
                console.log(`  第${d.year}年IRR: ${irr.toFixed(2)}%`);
            }
        }
    }
}

console.log('\n【IRR趋势验证】提取后IRR（P列）');
console.log('='.repeat(140));

prevIRR = -Infinity;
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const irr = parseFloat((d.irrWD || '-').toString().replace(/%/g, ''));
        if (!isNaN(irr)) {
            if (irr < prevIRR && d.year > 10) {
                console.log(`  第${d.year}年IRR: ${irr.toFixed(2)}% ❌ 下降（上一年: ${prevIRR.toFixed(2)}%）`);
            }
            prevIRR = irr;
            if (d.year % 5 === 0 || d.year === 30) {
                console.log(`  第${d.year}年IRR: ${irr.toFixed(2)}%`);
            }
        }
    }
}

// 验证单利逐年提升
console.log('\n【单利趋势验证】无提取单利（R列）');
console.log('='.repeat(140));

let prevSI = -Infinity;
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const si = parseFloat((d.siNoWD || '-').toString().replace(/%/g, ''));
        if (!isNaN(si)) {
            if (si < prevSI && d.year > 10) {
                console.log(`  第${d.year}年SI: ${si.toFixed(2)}% ❌ 下降（上一年: ${prevSI.toFixed(2)}%）`);
            }
            prevSI = si;
            if (d.year % 5 === 0 || d.year === 30) {
                console.log(`  第${d.year}年SI: ${si.toFixed(2)}%`);
            }
        }
    }
}

console.log('\n【单利趋势验证】提取后单利（T列）');
console.log('='.repeat(140));

prevSI = -Infinity;
for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const si = parseFloat((d.siWD || '-').toString().replace(/%/g, ''));
        if (!isNaN(si)) {
            if (si < prevSI && d.year > 10) {
                console.log(`  第${d.year}年SI: ${si.toFixed(2)}% ❌ 下降（上一年: ${prevSI.toFixed(2)}%）`);
            }
            prevSI = si;
            if (d.year % 5 === 0 || d.year === 30) {
                console.log(`  第${d.year}年SI: ${si.toFixed(2)}%`);
            }
        }
    }
}

// 保存最终正确数据
fs.writeFileSync('./excel_567_correct_columns.json', JSON.stringify(extractData, null, 2));
console.log('\n✅ 正确的数据已保存到 excel_567_correct_columns.json');

console.log('\n' + '='.repeat(140));
