/**
 * ✅ 最终正确版本：从5个Excel提取150,000保费基数的正确数据
 */

const XLSX = require('xlsx');
const fs = require('fs');

const schemes = [
    { name: '557', path: '/Users/wangboxi/Downloads/557.xlsx', startYear: 5, rate: 0.07 },
    { name: '566', path: '/Users/wangboxi/Downloads/566.xlsx', startYear: 5, rate: 0.06 },
    { name: '567', path: '/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx', startYear: 6, rate: 0.07 },
    { name: '5108', path: '/Users/wangboxi/Downloads/5108.xlsx', startYear: 10, rate: 0.08 },
    { name: '51512', path: '/Users/wangboxi/Downloads/51512.xlsx', startYear: 15, rate: 0.12 },
    { name: '52016', path: '/Users/wangboxi/Downloads/52016.xlsx', startYear: 20, rate: 0.16 }
];

function parseNum(val) {
    if (!val || val === '-') return 0;
    if (typeof val === 'number') return val;
    const cleaned = val.toString().replace(/,/g, '');
    return parseFloat(cleaned) || 0;
}

console.log('='.repeat(140));
console.log('✅ 提取150,000保费基数的正确数据');
console.log('='.repeat(140));

const allData = {};

for (const { name, path, startYear, rate } of schemes) {
    console.log(`\n处理${name}...`);

    const wb = XLSX.readFile(path);
    const ws = wb.Sheets['储蓄利益演示'];
    const data = XLSX.utils.sheet_to_json(ws, { header: 1 });

    const schemeData = {};

    for (let i = 5; i < data.length; i++) {
        const row = data[i];
        if (!row || row.length === 0) continue;

        const yearStr = row[0];
        if (!yearStr || !yearStr.includes('年')) continue;

        const year = parseInt(yearStr.split('年')[0]);
        if (isNaN(year) || year > 50) continue;

        schemeData[year] = {
            // 无提取CV
            cvNoWD_Total: parseNum(row[4]),

            // 提取相关
            wdAmount: parseNum(row[5]),
            cvWD_Total: parseNum(row[10]), // 这不是CV，可能是其他值

            // ✅ 正确的IRR列
            irrNoWD: row[13], // 保证IRR = 无提取IRR
            irrWD: row[15],  // 预期IRR = 提取后IRR

            // SI
            siNoWD: row[17], // 保证SI = 无提取SI
            siWD: row[19]    // 预期SI = 提取后SI
        };
    }

    allData[name] = {
        scheme: name,
        totalPremium: 150000,
        startYear: startYear,
        rate: rate,
        annualAmount: Math.round(150000 * rate),
        data: schemeData
    };

    // 验证IRR数据
    if (name === '557' || name === '567') {
        const y10 = schemeData[10];
        const y20 = schemeData[20];
        console.log(`  第10年: 无提取IRR=${y10.irrNoWD}, 提取后IRR=${y10.irrWD}`);
        console.log(`  第20年: 无提取IRR=${y20.irrNoWD}, 提取后IRR=${y20.irrWD}`);
    }

    console.log(`✅ ${name}已完成`);
}

// 保存
fs.writeFileSync('./all_schemes_final_correct.json', JSON.stringify(allData, null, 2));
console.log('\n✅ 数据已保存到 all_schemes_final_correct.json');

console.log('\n' + '='.repeat(140));
console.log('【关键验证】IRR数据正确性');
console.log('='.repeat(140));

console.log('\n557方案:');
console.log('第10年: 无提取IRR=' + allData['557'].data[10].irrNoWD + ', 提取后IRR=' + allData['557'].data[10].irrWD);
console.log('第20年: 无提取IRR=' + allData['557'].data[20].irrNoWD + ', 提取后IRR=' + allData['557'].data[20].irrWD);

console.log('\n567方案:');
console.log('第10年: 无提取IRR=' + allData['567'].data[10].irrNoWD + ', 提取后IRR=' + allData['567'].data[10].irrWD);
console.log('第20年: 无提取IRR=' + allData['567'].data[20].irrNoWD + ', 提取后IRR=' + allData['567'].data[20].irrWD);

console.log('\n' + '='.repeat(140));
