/**
 * 从官方Excel提取完整的567方案数据
 * 包括：年份、无提取CV、提取金额、提取后CV、无提取IRR、提取后IRR
 */

const XLSX = require('xlsx');
const fs = require('fs');

const workbook = XLSX.readFile('/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
const worksheet = workbook.Sheets['储蓄利益演示'];
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log('='.repeat(100));
console.log('从官方Excel提取567方案完整数据（用于替换算法中的错误数据）');
console.log('='.repeat(100));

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
        cvNoWD_Guaranteed: row[1],     // 无提取-保证现价
        cvNoWD_Nonguaranteed: row[2],   // 无提取-非保证现价
        cvNoWD_Total: row[4],           // 无提取-预期总现价
        wdAmount: row[5],               // 提取金额
        cvWD_Guaranteed: row[6],       // 提取后-保证现价
        cvWD_Nonguaranteed_Base: row[8], // 提取后-非保证现价（基础）
        cvWD_Nonguaranteed_WD: row[9],  // 提取后-非保证现价（提取影响）
        cvWD_Total: row[10],            // 提取后-预期总现价
        irrNoWD_Guaranteed: row[11],    // 无提取-保证IRR（列L）
        irrNoWD_Expected: row[12],     // 无提取-预期IRR（列M）
        irrWD_Guaranteed: row[13],     // 提取后-保证IRR（列N）
        irrWD_Expected: row[14],       // 提取后-预期IRR（列O）
        siNoWD_Guaranteed: row[15],    // 无提取-保证SI
        siNoWD_Expected: row[16],      // 无提取-预期SI（列Q）
        siWD_Guaranteed: row[17],      // 提取后-保证SI
        siWD_Expected: row[18]         // 提取后-预期SI（列S）
    });
}

// 按照用户指定的列重新组织数据
// N列=索引14（提取后-预期IRR），P列=索引15（提取后-保证IRR？需要再确认）
// 用户说：N列=无提取IRR，P列=提取后IRR，R列=无提取单利，T列=提取后单利

console.log('\n【提取后方案数据】（按照官方Excel）');
console.log('-'.repeat(140));
console.log('年份 | 提取金额 | 提取后CV(保证) | 提取后CV(非保证) | 提取后CV(预期) | 提取后IRR(预期) | 提取后单利(预期)');
console.log('-'.repeat(140));

for (const d of extractData) {
    if (d.year >= 6 && d.year <= 30 && (d.year === 6 || d.year === 10 || d.year === 20 || d.year === 30)) {
        const wd = formatNum(d.wdAmount);
        const cvG = formatNum(d.cvWD_Guaranteed);
        const cvNG = formatNum(d.cvWD_Nonguaranteed_WD);
        const cvT = formatNum(d.cvWD_Total);
        const irr = d.irrWD_Expected || '-';
        const si = d.siWD_Expected || '-';

        console.log(`第${d.year}年 | ${wd.padStart(11)} | ${cvG.padStart(14)} | ${cvNG.padStart(14)} | ${cvT.padStart(14)} | ${irr.toString().padStart(14)} | ${si.toString().padStart(14)}`);
    }
}

function formatNum(val) {
    if (!val || val === '-') return '-';
    if (typeof val === 'number') return val.toLocaleString();
    return val.toString().replace(/,/g, '');
}

// 保存提取的数据供后续使用
fs.writeFileSync('./excel_567_full_data.json', JSON.stringify(extractData, null, 2));
console.log('\n✅ 完整数据已保存到 excel_567_full_data.json');

console.log('\n' + '='.repeat(100));
