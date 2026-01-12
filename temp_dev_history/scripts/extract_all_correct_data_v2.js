/**
 * ✅ 最终正确版本：从6个Excel提取正确的150,000保费基数数据
 * 关键发现：
 * 1. row[4] = 无提取预期总现价
 * 2. row[5] = 提取金额
 * 3. row[11] = 提取后预期总现价
 * 4. row[13] = 预期IRR = 无提取IRR
 * 5. row[15] = 预期IRR = 提取后IRR
 * 6. 567方案的Excel是1,500,000基数，需要除以10！
 */

const XLSX = require('xlsx');
const fs = require('fs');

const schemes = [
    { name: '557', path: '/Users/wangboxi/Downloads/557.xlsx', startYear: 5, rate: 0.07, scale: 1 },
    { name: '566', path: '/Users/wangboxi/Downloads/566.xlsx', startYear: 5, rate: 0.06, scale: 1 },
    { name: '567', path: '/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx', startYear: 6, rate: 0.07, scale: 0.1 },
    { name: '5108', path: '/Users/wangboxi/Downloads/5108.xlsx', startYear: 10, rate: 0.08, scale: 1 },
    { name: '51512', path: '/Users/wangboxi/Downloads/51512.xlsx', startYear: 15, rate: 0.12, scale: 1 },
    { name: '52016', path: '/Users/wangboxi/Downloads/52016.xlsx', startYear: 20, rate: 0.16, scale: 1 }
];

function parseNum(val) {
    if (!val || val === '-') return 0;
    if (typeof val === 'number') return val;
    const cleaned = val.toString().replace(/,/g, '');
    return parseFloat(cleaned) || 0;
}

console.log('='.repeat(140));
console.log('✅ 提取正确的150,000保费基数数据');
console.log('='.repeat(140));

const allData = {};

for (const { name, path, startYear, rate, scale } of schemes) {
    console.log(`\n处理${name} (缩放比例: ${scale})...`);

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

        // ✅ 正确的列映射（经过验证）
        schemeData[year] = {
            cvNoWD_Total: Math.round(parseNum(row[4]) * scale),
            wdAmount: Math.round(parseNum(row[5]) * scale),
            cvWD_Total: Math.round(parseNum(row[11]) * scale),
            irrNoWD: row[13],
            irrWD: row[15],
            siNoWD: row[17],
            siWD: row[19]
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

    // 验证关键数据
    if (name === '557' || name === '567') {
        const y10 = schemeData[10];
        const y20 = schemeData[20];
        console.log(`  第10年: CV无提取=${y10.cvNoWD_Total.toLocaleString()}, CV提取后=${y10.cvWD_Total.toLocaleString()}, IRR=${y10.irrWD}`);
        console.log(`  第20年: CV无提取=${y20.cvNoWD_Total.toLocaleString()}, CV提取后=${y20.cvWD_Total.toLocaleString()}, IRR=${y20.irrWD}`);
    }

    console.log(`✅ ${name}已完成`);
}

// 保存
fs.writeFileSync('./all_schemes_correct_v2.json', JSON.stringify(allData, null, 2));
console.log('\n✅ 数据已保存到 all_schemes_correct_v2.json');

console.log('\n' + '='.repeat(140));
console.log('【关键验证】所有方案数据一致性（第10年）');
console.log('='.repeat(140));

console.log('\n方案 | 无提取CV | 提取后CV | CV差异 | 提取金额 | IRR');
console.log('-'.repeat(140));

for (const name of ['557', '566', '567', '5108', '51512', '52016']) {
    const y10 = allData[name].data[10];
    const cvDiff = y10.cvNoWD_Total - y10.cvWD_Total;
    console.log(`${name} | ${y10.cvNoWD_Total.toLocaleString()} | ${y10.cvWD_Total.toLocaleString()} | ${cvDiff.toLocaleString()} | ${y10.wdAmount.toLocaleString()} | ${y10.irrWD}`);
}

console.log('\n【验证】567方案应该是150,000基数:');
console.log(`567第10年CV: ${allData['567'].data[10].cvNoWD_Total.toLocaleString()}`);
console.log('557第10年CV: ' + allData['557'].data[10].cvNoWD_Total.toLocaleString() + ' ← 应该接近！');

console.log('\n' + '='.repeat(140));
