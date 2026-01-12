/**
 * 从5个Excel文件重新提取正确的150,000保费基数的数据
 */

const XLSX = require('xlsx');
const fs = require('fs');

const files = [
    { name: '557', path: '/Users/wangboxi/Downloads/557.xlsx' },
    { name: '566', path: '/Users/wangboxi/Downloads/566.xlsx' },
    { name: '567', path: '/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx' },
    { name: '5108', path: '/Users/wangboxi/Downloads/5108.xlsx' },
    { name: '51512', path: '/Users/wangboxi/Downloads/51512.xlsx' },
    { name: '52016', path: '/Users/wangboxi/Downloads/52016.xlsx' }
];

function parseNum(val) {
    if (!val || val === '-') return 0;
    if (typeof val === 'number') return val;
    const cleaned = val.toString().replace(/,/g, '');
    return parseFloat(cleaned) || 0;
}

console.log('='.repeat(140));
console.log('从官方Excel重新提取150,000保费基数的正确数据');
console.log('='.repeat(140));

const allData = {};

for (const { name, path } of files) {
    console.log(`\n处理${name}...`);

    try {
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
                cvNoWD_Guaranteed: parseNum(row[1]),
                cvNoWD_RB: parseNum(row[2]),
                cvNoWD_TB: parseNum(row[3]),
                cvNoWD_Total: parseNum(row[4]),

                // 提取相关
                wdAmount: parseNum(row[5]),
                cvWD_Guaranteed: parseNum(row[6]),
                cvWD_Guaranteed_WD: parseNum(row[7]),
                cvWD_RB: parseNum(row[8]),
                cvWD_TB: parseNum(row[9]),
                cvWD_RB_WD: parseNum(row[10]),
                cvWD_Total: parseNum(row[10]), // 预期总现价（提取后）

                // IRR和SI
                irrNoWD: row[11],
                irrWD: row[12],
                siNoWD: row[13],
                siWD: row[14]
            };
        }

        // 方案参数
        let startYear, rate;
        if (name === 'none') {
            startYear = null;
            rate = 0;
        } else {
            startYear = parseInt(name.substring(1, 3));
            rate = parseFloat('0.' + name.substring(3));
        }

        allData[name] = {
            scheme: name,
            totalPremium: 150000,
            startYear: startYear,
            rate: rate,
            annualAmount: Math.round(150000 * rate),
            data: schemeData
        };

        // 显示关键数据验证
        if (name === '567') {
            console.log('\n567方案关键数据（与截图对比）:');
            console.log(`  第10年无提取CV: ${schemeData[10].cvNoWD_Total.toLocaleString()} (截图: 198,102)`);
            console.log(`  第10年提取后CV: ${schemeData[10].cvWD_Total.toLocaleString()} (截图: 145,185)`);
            console.log(`  第10年提取金额: ${schemeData[10].wdAmount.toLocaleString()} (应该是10,500)`);
            console.log(`  第10年无提取IRR: ${schemeData[10].irrNoWD} (截图: 3.52%)`);
            console.log(`  第10年提取后IRR: ${schemeData[10].irrWD} (截图: 3.76%)`);
        }

        console.log(`✅ ${name}方案已提取`);

    } catch (e) {
        console.log(`❌ ${name}处理失败: ${e.message}`);
    }
}

// 保存数据
fs.writeFileSync('./all_schemes_correct_150k.json', JSON.stringify(allData, null, 2));
console.log('\n✅ 所有数据已保存到 all_schemes_correct_150k.json');

console.log('\n' + '='.repeat(140));
console.log('【关键验证】567方案数据');
console.log('='.repeat(140));

const y10 = allData['567'].data[10];
const y15 = allData['567'].data[15];

console.log('\n第10年:');
console.log(`  无提取CV: ${y10.cvNoWD_Total.toLocaleString()}`);
console.log(`  提取后CV: ${y10.cvWD_Total.toLocaleString()}`);
console.log(`  提取金额: ${y10.wdAmount.toLocaleString()}`);
console.log(`  无提取IRR: ${y10.irrNoWD}`);
console.log(`  提取后IRR: ${y10.irrWD}`);

console.log('\n第15年:');
console.log(`  无提取CV: ${y15.cvNoWD_Total.toLocaleString()}`);
console.log(`  提取后CV: ${y15.cvWD_Total.toLocaleString()}`);
console.log(`  提取金额: ${y15.wdAmount.toLocaleString()}`);
console.log(`  无提取IRR: ${y15.irrNoWD}`);
console.log(`  提取后IRR: ${y15.irrWD}`);

console.log('\n' + '='.repeat(140));
