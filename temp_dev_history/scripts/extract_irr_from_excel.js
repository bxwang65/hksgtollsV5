/**
 * 提取Excel中的关键数据
 * 年份、CV、IRR（无提取vs提取后）
 */

const XLSX = require('xlsx');
const fs = require('fs');

const workbook = XLSX.readFile('/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
const worksheet = workbook.Sheets['储蓄利益演示'];
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log('='.repeat(100));
console.log('关键数据提取：年份、CV、IRR');
console.log('='.repeat(100));

// 跳过前5行（标题行），从第6行开始是数据
const extractData = [];
for (let i = 5; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;

    // 第0列：保单年度（例如"1年/11岁"）
    const yearStr = row[0];
    if (!yearStr || !yearStr.includes('年')) continue;

    const year = parseInt(yearStr.split('年')[0]);
    if (isNaN(year)) continue;

    // 第4列：无提取预期总现价
    const cvNoWD = row[4];
    // 第5列：提取金额
    const wdAmount = row[5];
    // 第9列：提取后预期总现价
    const cvWithWD = row[9];
    // 第10列：无提取保证IRR
    const irrNoWD_Guaranteed = row[10];
    // 第11列：无提取预期IRR
    const irrNoWD_Expected = row[11];
    // 第12列：提取后保证IRR
    const irrWithWD_Guaranteed = row[12];
    // 第13列：提取后预期IRR
    const irrWithWD_Expected = row[13];

    extractData.push({
        year,
        cvNoWD: cvNoWD,
        wdAmount: wdAmount,
        cvWithWD: cvWithWD,
        irrNoWD_Guaranteed,
        irrNoWD_Expected,
        irrWithWD_Guaranteed,
        irrWithWD_Expected
    });
}

// 显示关键年份的数据
console.log('\n【关键数据汇总】');
console.log('-'.repeat(140));
console.log('年份 | 无提取CV | 提取金额 | 提取后CV | 无提取IRR(预期) | 提取后IRR(预期) | IRR差异');
console.log('-'.repeat(140));

for (const d of extractData) {
    if (d.year >= 10 && d.year <= 30) {
        const cv1 = d.cvNoWD ? d.cvNoWD.toString().replace(/,/g, '') : '-';
        const cv2 = d.cvWithWD ? d.cvWithWD.toString().replace(/,/g, '') : '-';
        const wd = d.wdAmount ? d.wdAmount.toString().replace(/,/g, '') : '-';
        const irr1 = d.irrNoWD_Expected || '-';
        const irr2 = d.irrWithWD_Expected || '-';

        console.log(`第${d.year.toString().padStart(2)}年 | ${(cv1 || '-').padStart(10)} | ${(wd || '-').padStart(9)} | ${(cv2 || '-').padStart(10)} | ${(irr1 || '-').padStart(14)} | ${(irr2 || '-').padStart(14)} | ${calculateDiff(irr1, irr2)}`);
    }
}

function calculateDiff(irr1, irr2) {
    if (!irr1 || !irr2 || irr1 === '-' || irr2 === '-') return '-';
    const v1 = parseFloat(irr1);
    const v2 = parseFloat(irr2);
    if (isNaN(v1) || isNaN(v2)) return '-';
    const diff = v2 - v1;
    return (diff > 0 ? '+' : '') + diff.toFixed(2) + '%';
}

// 分析IRR趋势
console.log('\n\n' + '='.repeat(100));
console.log('IRR趋势分析（预期IRR）');
console.log('='.repeat(100));

const irrTrend = extractData.filter(d => d.year >= 10 && d.year <= 30);
console.log('\n【无提取方案】IRR趋势：');
let prevIRR = -Infinity;
let allIncreasing = true;
for (const d of irrTrend) {
    const irr = d.irrNoWD_Expected;
    if (irr && irr !== '-') {
        const val = parseFloat(irr);
        if (val < prevIRR && prevIRR > -Infinity) {
            allIncreasing = false;
            console.log(`  第${d.year}年: ${irr.padStart(10)} ❌ 下降（上一年: ${(prevIRR*100).toFixed(2)}%）`);
        }
        prevIRR = val;
    }
}
if (allIncreasing) {
    console.log('  ✅ IRR逐年提升');
}

console.log('\n【提取后方案】IRR趋势：');
prevIRR = -Infinity;
allIncreasing = true;
for (const d of irrTrend) {
    const irr = d.irrWithWD_Expected;
    if (irr && irr !== '-') {
        const val = parseFloat(irr);
        if (val < prevIRR && prevIRR > -Infinity) {
            allIncreasing = false;
            console.log(`  第${d.year}年: ${irr.padStart(10)} ❌ 下降（上一年: ${(prevIRR*100).toFixed(2)}%）`);
        }
        prevIRR = val;
    }
}
if (allIncreasing) {
    console.log('  ✅ IRR逐年提升');
}

// 保存数据供后续使用
fs.writeFileSync('./excel_irr_data.json', JSON.stringify(extractData, null, 2));
console.log('\n✅ IRR数据已保存到 excel_irr_data.json');

console.log('\n' + '='.repeat(100));
