/**
 * 从所有Excel文件提取数据并分析提取逻辑
 */
const XLSX = require('xlsx');
const fs = require('fs');

const schemes = [
    { name: '557', path: '/Users/wangboxi/Downloads/557.xlsx', startYear: 5, rate: 0.07 },
    { name: '566', path: '/Users/wangboxi/Downloads/566.xlsx', startYear: 5, rate: 0.06 },
    { name: '5108', path: '/Users/wangboxi/Downloads/5108.xlsx', startYear: 10, rate: 0.08 },
    { name: '51512', path: '/Users/wangboxi/Downloads/51512.xlsx', startYear: 15, rate: 0.12 },
    { name: '52016', path: '/Users/wangboxi/Downloads/52016.xlsx', startYear: 20, rate: 0.16 }
];

const allData = {
    none: JSON.parse(fs.readFileSync('./js/axa_official_data_v6.js', 'utf8').match(/AXA_OFFICIAL_DATA_V6 = ({[\s\S]*?});/)[1])
};

function parseNum(val) {
    if (!val || val === '-') return 0;
    if (typeof val === 'number') return val;
    const cleaned = val.toString().replace(/,/g, '');
    return parseFloat(cleaned) || 0;
}

console.log('='.repeat(140));
console.log('从所有Excel提取完整数据');
console.log('='.repeat(140));

for (const scheme of schemes) {
    console.log(`\n处理${scheme.name}...`);
    const wb = XLSX.readFile(scheme.path);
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
            total: parseNum(row[10]),        // 提取后预期总现价
            gcv: parseNum(row[6]),           // 提取后保证现价
            rb: parseNum(row[8]),            // 提取后归原红利
            tb: parseNum(row[9]),            // 提取后终了红利
            withdrawal: parseNum(row[5])    // 提取金额
        };
    }

    allData[scheme.name] = {
        scheme: scheme.name,
        totalPremium: 150000,
        startYear: scheme.startYear,
        rate: scheme.rate,
        annualAmount: Math.round(150000 * scheme.rate),
        data: schemeData
    };

    console.log(`  ✅ 已提取${scheme.name}方案数据`);
}

// 保存所有数据
fs.writeFileSync('./all_schemes_from_excel.json', JSON.stringify(allData, null, 2));
console.log('\n✅ 所有数据已保存到 all_schemes_from_excel.json');

// 核心分析：提取对CV的影响规律
console.log('\n' + '='.repeat(140));
console.log('【核心分析】提取对CV影响的量化规律');
console.log('='.repeat(140));

console.log('\n对比所有方案第20年的数据:');
console.log('-'.repeat(140));
console.log('方案 | 无提取CV | 提取后CV | CV差异 | 累计提取 | 影响系数');
console.log('-'.repeat(140));

for (const scheme of schemes) {
    const s = allData[scheme.name];
    const noneCV = allData.none.data[20].total;
    const wdCV = s.data[20].total;

    // 计算累计提取（从startYear到第20年）
    let totalWD = 0;
    if (20 >= s.startYear) {
        totalWD = s.annualAmount * (20 - s.startYear + 1);
    }

    const diff = noneCV - wdCV;
    const ratio = totalWD > 0 ? (diff / totalWD) : 0;

    console.log(`${scheme.name} | ${noneCV.toLocaleString()} | ${wdCV.toLocaleString()} | ${diff.toLocaleString()} | ${totalWD.toLocaleString()} | ${ratio.toFixed(3)}`);
}

// 验证关键原则
console.log('\n' + '='.repeat(140));
console.log('【验证】提取开始前CV = 无提取CV');
console.log('='.repeat(140));

for (const scheme of schemes) {
    const s = allData[scheme.name];
    const yearBefore = s.startYear - 1;

    const noneCV = allData.none.data[yearBefore]?.total || 0;
    const wdCV = s.data[yearBefore]?.total || 0;

    const match = Math.abs(noneCV - wdCV) < 1 ? '✅' : '❌';
    console.log(`${match} ${scheme.name} 第${yearBefore}年: 无提取=${noneCV.toLocaleString()}, 提取=${wdCV.toLocaleString()}`);
}

// 关键发现：CV降低与累计提取的关系
console.log('\n' + '='.repeat(140));
console.log('【关键发现】');
console.log('='.repeat(140));

console.log('\n分析CV降低与累计提取的关系（第20年）:');
for (const scheme of schemes) {
    const s = allData[scheme.name];
    const noneCV = allData.none.data[20].total;
    const wdCV = s.data[20].total;
    const diff = noneCV - wdCV;

    let totalWD = 0;
    let growth = 0; // 复利增长
    if (20 >= s.startYear) {
        const years = 20 - s.startYear + 1;
        totalWD = s.annualAmount * years;

        // 计算如果这笔钱不提取，到第20年的复利增长
        for (let y = s.startYear; y <= 20; y++) {
            const yearsOfGrowth = 20 - y + 1;
            // 假设5.5%增长率
            growth += s.annualAmount * (Math.pow(1.055, yearsOfGrowth) - 1);
        }
    }

    const totalImpact = totalWD + growth;
    const match = Math.abs(diff - totalImpact) < 1000 ? '✅' : '❌';

    console.log(`\n${scheme.name}:`);
    console.log(`  CV降低: ${diff.toLocaleString()}`);
    console.log(`  累计提取: ${totalWD.toLocaleString()}`);
    console.log(`  失去增长: ${growth.toLocaleString()}`);
    console.log(`  总影响: ${totalImpact.toLocaleString()}`);
    console.log(`  匹配: ${match} (误差${Math.abs(diff - totalImpact).toLocaleString()})`);
}

console.log('\n' + '='.repeat(140));
