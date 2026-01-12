/**
 * 创建V7官方数据文件，包含"none"方案
 */

const fs = require('fs');

const allData = JSON.parse(fs.readFileSync('./all_schemes_correct_v2.json', 'utf8'));

// 从567方案生成"none"方案（使用无提取CV）
const noneData = {
    scheme: "none",
    totalPremium: 150000,
    startYear: null,
    rate: 0,
    annualAmount: 0,
    data: {}
};

// 复制567的无提取CV作为none方案的CV
for (const year in allData['567'].data) {
    const yearData = allData['567'].data[year];
    noneData.data[year] = {
        cvNoWD_Total: yearData.cvNoWD_Total,
        wdAmount: 0,
        cvWD_Total: yearData.cvNoWD_Total, // 无提取CV
        irrNoWD: yearData.irrNoWD,
        irrWD: yearData.irrNoWD, // 与无提取相同
        siNoWD: yearData.siNoWD,
        siWD: yearData.siNoWD
    };
}

allData['none'] = noneData;

// 生成JS文件
const jsContent = `/**
 * AXA盛利2储蓄保险 - 官方数据V7
 * ✅ 最终正确版本：所有方案基于150,000保费基数
 *
 * 数据来源：
 * - 557, 566, 5108, 51512, 52016: /Users/wangboxi/Downloads/*.xlsx
 * - 567: /Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx (已除以10)
 * - none: 从567的无提取CV生成
 *
 * 关键列映射（已验证）：
 * - row[4] = 无提取预期总现价
 * - row[5] = 提取金额
 * - row[11] = 提取后预期总现价
 * - row[13] = 预期IRR = 无提取IRR
 * - row[15] = 预期IRR = 提取后IRR
 * - row[17] = 预期SI = 无提取SI
 * - row[19] = 预期SI = 提取后SI
 */

const AXA_OFFICIAL_DATA_V7 = ${JSON.stringify(allData, null, 2)};

// 导出数据
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AXA_OFFICIAL_DATA_V7;
}
`;

fs.writeFileSync('./js/axa_official_data_v7.js', jsContent);
console.log('✅ V7数据已保存到 js/axa_official_data_v7.js');

// 验证
console.log('\n【验证】关键数据');
console.log('='.repeat(140));

console.log('\nnone方案（第10年）:');
console.log(`  CV: ${allData['none'].data[10].cvWD_Total.toLocaleString()}`);
console.log(`  IRR: ${allData['none'].data[10].irrWD}`);

console.log('\n567方案（第10年）:');
console.log(`  CV: ${allData['567'].data[10].cvWD_Total.toLocaleString()}`);
console.log(`  IRR: ${allData['567'].data[10].irrWD}`);

console.log('\n✅ 验证完成！');
