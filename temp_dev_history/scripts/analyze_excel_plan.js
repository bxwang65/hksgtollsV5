/**
 * 分析官方Excel计划书
 * 提取所有方案的CV和IRR数据
 */

const XLSX = require('xlsx');
const fs = require('fs');

const workbook = XLSX.readFile('/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
const sheetNames = workbook.SheetNames;

console.log('='.repeat(100));
console.log('官方Excel计划书分析');
console.log('='.repeat(100));
console.log('\n工作表列表:', sheetNames.join(', '));

// 读取所有工作表数据
const allData = {};
for (const sheetName of sheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    allData[sheetName] = data;

    console.log(`\n【${sheetName}】数据行数: ${data.length}`);
}

// 保存为JSON以便详细分析
fs.writeFileSync('./excel_data_analysis.json', JSON.stringify(allData, null, 2));
console.log('\n✅ 数据已保存到 excel_data_analysis.json');

// 分析主要工作表（通常是第一个）
const mainSheet = sheetNames[0];
const mainData = allData[mainSheet];

console.log('\n\n' + '='.repeat(100));
console.log(`主要工作表【${mainSheet}】前20行数据：`);
console.log('='.repeat(100));

for (let i = 0; i < Math.min(20, mainData.length); i++) {
    const row = mainData[i];
    console.log(`\n第${i}行:`, row);
}

console.log('\n\n' + '='.repeat(100));
console.log('寻找关键数据列（年份、CV、IRR、提取金额）...');
console.log('='.repeat(100));

// 查找包含关键字的行
const keywords = ['保单年度', '现金价值', '内部收益率', 'IRR', '提取', '退保'];
for (let i = 0; i < Math.min(50, mainData.length); i++) {
    const row = mainData[i];
    const rowStr = JSON.stringify(row);
    let found = false;
    for (const kw of keywords) {
        if (rowStr.includes(kw)) {
            found = true;
            break;
        }
    }
    if (found) {
        console.log(`\n第${i}行包含关键字:`, row);
    }
}

console.log('\n' + '='.repeat(100));
