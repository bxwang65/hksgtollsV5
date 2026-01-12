/**
 * 合并所有数据源创建完整的V6数据文件
 * 数据来源：
 * 1. V5: 567方案（从官方Excel提取）
 * 2. all_withdrawal_schemes_official.json: 557, 566, 51512, 52016
 * 3. final_complete_data.json: 5108, none
 */

const fs = require('fs');
const vm = require('vm');
const XLSX = require('xlsx');

console.log('='.repeat(100));
console.log('合并所有数据源创建完整的V6官方数据');
console.log('='.repeat(100));

// 加载V5数据（567方案是正确的）
const v5Code = fs.readFileSync('./js/axa_official_data_v5.js', 'utf8');
const v5Context = {
    console: console,
    Object: Object,
    Array: Array,
    JSON: JSON,
    Math: Math,
    String: String,
    Number: Number,
    module: { exports: {} }
};
vm.runInNewContext(v5Code, v5Context);
const v5Data = v5Context.AXA_OFFICIAL_DATA_V5 || v5Context.module.exports;

// 加载all_withdrawal_schemes数据
const allSchemesData = JSON.parse(fs.readFileSync('./all_withdrawal_schemes_official.json', 'utf8'));

// 加载final_complete_data
const finalCompleteData = JSON.parse(fs.readFileSync('./final_complete_data.json', 'utf8'));

// 从Excel重新提取none方案的数据
const workbook = XLSX.readFile('/Users/wangboxi/Desktop/安S盛L2储蓄保险计划-至尊1767355572726.xlsx');
const worksheet = workbook.Sheets['储蓄利益演示'];
const excelData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

function parseNum(val) {
    if (!val || val === '-') return 0;
    if (typeof val === 'number') return val;
    const cleaned = val.toString().replace(/,/g, '');
    return parseFloat(cleaned) || 0;
}

// 提取none方案数据
const noneData = {};
for (let i = 5; i < excelData.length; i++) {
    const row = excelData[i];
    if (!row || row.length === 0) continue;

    const yearStr = row[0];
    if (!yearStr || !yearStr.includes('年')) continue;

    const year = parseInt(yearStr.split('年')[0]);
    if (isNaN(year) || year > 50) continue;

    noneData[year] = {
        total: parseNum(row[4]),      // 无提取预期总现价
        gcv: parseNum(row[1]),        // 保证现价
        rb: parseNum(row[2]),         // 归原红利
        tb: parseNum(row[3])          // 终了红利
    };
}

// 创建完整的V6数据
const v6Data = {
    none: {
        scheme: 'none',
        totalPremium: 150000,
        startYear: null,
        rate: 0,
        annualAmount: 0,
        data: noneData
    },
    567: v5Data['567']  // V5的567数据是正确的
};

// 从all_withdrawal_schemes添加557, 566, 51512, 52016
for (const schemeKey of ['557', '566', '51512', '52016']) {
    const source = allSchemesData[schemeKey];
    if (!source) {
        console.log(`⚠️  ${schemeKey}方案数据未找到`);
        continue;
    }

    const schemeData = {};
    for (let year = 1; year <= 50; year++) {
        const yearStr = year.toString();
        if (!source.cash_value[yearStr]) continue;

        const cv = source.cash_value[yearStr];
        schemeData[year] = {
            total: cv.total || 0,
            gcv: cv.gcv || 0,
            rb: cv.rb || 0,
            tb: cv.tb || 0,
            withdrawal: source.withdrawal[yearStr] || 0
        };
    }

    v6Data[schemeKey] = {
        scheme: schemeKey,
        totalPremium: 150000,
        startYear: parseInt(schemeKey.substring(1, 2)),
        rate: parseFloat('0.' + schemeKey.substring(2)),
        annualAmount: Math.round(150000 * parseFloat('0.' + schemeKey.substring(2))),
        data: schemeData
    };

    console.log(`✅ 已添加${schemeKey}方案数据`);
}

// 从final_complete_data添加5108方案
if (finalCompleteData['withdrawal_5108']) {
    const source = finalCompleteData['withdrawal_5108'];
    const schemeData = {};

    for (let year = 1; year <= 50; year++) {
        const yearStr = year.toString();
        if (source.cash_value[yearStr]) {
            const cv = source.cash_value[yearStr];
            schemeData[year] = {
                total: cv.total || 0,
                gcv: cv.gcv || 0,
                rb: cv.rb || 0,
                tb: cv.tb || 0,
                withdrawal: source.withdrawal[yearStr] || 0
            };
        }
    }

    v6Data['5108'] = {
        scheme: '5108',
        totalPremium: 150000,
        startYear: 10,
        rate: 0.08,
        annualAmount: 12000,
        data: schemeData
    };

    console.log(`✅ 已添加5108方案数据`);
}

// 验证数据完整性
console.log('\n' + '='.repeat(100));
console.log('【数据验证】');
console.log('='.repeat(100));

for (const [key, scheme] of Object.entries(v6Data)) {
    const y20 = scheme.data[20];
    const y10 = scheme.data[10];

    console.log(`\n${key}:`);
    console.log(`  第10年CV: ${(y10?.total || 0).toLocaleString()}`);
    console.log(`  第20年CV: ${(y20?.total || 0).toLocaleString()}`);
}

// 验证提取开始前CV = 不提取CV
console.log('\n' + '='.repeat(100));
console.log('【关键验证】提取开始前CV应该等于不提取CV');
console.log('='.repeat(100));

for (const [key, scheme] of Object.entries(v6Data)) {
    if (key === 'none') continue;

    const yearBefore = scheme.startYear - 1;
    const schemeCV = scheme.data[yearBefore]?.total || 0;
    const noneCV = v6Data['none'].data[yearBefore]?.total || 0;

    const match = schemeCV === noneCV ? '✅' : '❌';
    console.log(`${match} ${key} 第${yearBefore}年: 方案CV=${schemeCV.toLocaleString()}, 无提取CV=${noneCV.toLocaleString()}`);
}

// 保存V6数据
const outputContent = `/**
 * AXA盛利2官方数据 V6
 * 合并所有数据源的完整数据
 * 包含所有7种方案：none, 557, 566, 567, 5108, 51512, 52016
 * 生成时间：${new Date().toLocaleString('zh-CN')}
 *
 * 数据来源：
 * - none: 从官方Excel提取
 * - 567: 从官方Excel提取（V5）
 * - 557, 566, 51512, 52016: all_withdrawal_schemes_official.json
 * - 5108: final_complete_data.json
 */

const AXA_OFFICIAL_DATA_V6 = ${JSON.stringify(v6Data, null, 2)};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AXA_OFFICIAL_DATA_V6;
}
`;

fs.writeFileSync('./js/axa_official_data_v6.js', outputContent);
console.log('\n✅ V6数据已保存到 js/axa_official_data_v6.js');

console.log('\n' + '='.repeat(100));
