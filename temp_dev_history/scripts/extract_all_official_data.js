/**
 * 系统性提取所有官方数据
 * 确保数据完整性和正确性
 */

const fs = require('fs');

console.log('='.repeat(100));
console.log('系统性提取所有官方数据');
console.log('='.repeat(100));

// 1. 加载所有数据源
const noWD = JSON.parse(fs.readFileSync('./final_complete_data.json', 'utf8')).no_withdrawal;
const wdSchemes = JSON.parse(fs.readFileSync('./all_withdrawal_schemes_official.json', 'utf8'));
const wd567_30k = JSON.parse(fs.readFileSync('./final_complete_data.json', 'utf8')).withdrawal_567_30k;
const wd5108 = JSON.parse(fs.readFileSync('./final_complete_data.json', 'utf8')).withdrawal_5108;

// 2. 定义所有7种方案
const allSchemes = {
    'none': { name: '不提取', source: 'final_complete_data.json', startYear: null, rate: 0 },
    '557': { name: '557（第5年7%）', source: 'all_withdrawal_schemes_official.json', startYear: 5, rate: 0.07 },
    '566': { name: '566（第6年6%）', source: 'all_withdrawal_schemes_official.json', startYear: 6, rate: 0.06 },
    '567': { name: '567（第6年7%）', source: 'final_complete_data.json (withdrawal_567_30k)', startYear: 6, rate: 0.07 },
    '5108': { name: '5108（第10年8%）', source: 'final_complete_data.json (withdrawal_5108)', startYear: 10, rate: 0.08 },
    '51512': { name: '51512（第15年12%）', source: 'all_withdrawal_schemes_official.json', startYear: 15, rate: 0.12 },
    '52016': { name: '52016（第20年16%）', source: 'all_withdrawal_schemes_official.json', startYear: 20, rate: 0.16 }
};

// 3. 提取每种方案的数据
const extractedData = {};

// 3.1 不提取方案
console.log('\n【1/7】提取不提取方案数据...');
extractedData['none'] = {
    scheme: 'none',
    totalPremium: 150000,
    startYear: null,
    rate: 0,
    annualAmount: 0,
    data: {}
};

for (let y = 1; y <= 50; y++) {
    const yearData = noWD[y.toString()];
    if (yearData) {
        extractedData['none'].data[y.toString()] = {
            total: yearData.total,
            gcv: yearData.gcv,
            rb: yearData.rb,
            tb: yearData.tb
        };
    }
}
console.log(`  ✅ 提取了${Object.keys(extractedData['none'].data).length}年数据`);

// 3.2 557, 566, 51512, 52016（从all_withdrawal_schemes_official.json）
for (const scheme of ['557', '566', '51512', '52016']) {
    console.log(`\n【${scheme === '557' ? '2/7' : scheme === '566' ? '3/7' : scheme === '51512' ? '5/7' : '6/7'}】提取${scheme}方案数据...`);

    const schemeData = wdSchemes[scheme];
    if (!schemeData) {
        console.log(`  ❌ ${scheme}数据不存在！`);
        continue;
    }

    extractedData[scheme] = {
        scheme: scheme,
        totalPremium: 150000,
        startYear: schemeData.startYear || parseInt(scheme.substring(1, 3)),
        rate: schemeData.rate || parseFloat('0.' + scheme.substring(3)),
        annualAmount: schemeData.annualAmount || Math.round(150000 * (schemeData.rate || parseFloat('0.' + scheme.substring(3)))),
        data: {}
    };

    // 提取cash_value和withdrawal数据
    for (let y = 1; y <= 50; y++) {
        const cvData = schemeData.cash_value[y.toString()];
        const wdAmount = schemeData.withdrawal ? schemeData.withdrawal[y.toString()] : 0;

        if (cvData) {
            const yearEntry = {
                total: cvData.total
            };
            if (cvData.gcv !== undefined) yearEntry.gcv = cvData.gcv;
            if (cvData.rb !== undefined) yearEntry.rb = cvData.rb;
            if (cvData.tb !== undefined) yearEntry.tb = cvData.tb;
            if (wdAmount > 0) yearEntry.withdrawal = wdAmount;

            extractedData[scheme].data[y.toString()] = yearEntry;
        }
    }

    console.log(`  ✅ 提取了${Object.keys(extractedData[scheme].data).length}年数据`);
}

// 3.3 567方案（从final_complete_data.json）
console.log('\n【4/7】提取567方案数据...');
extractedData['567'] = {
    scheme: '567',
    totalPremium: 150000,
    startYear: 6,
    rate: 0.07,
    annualAmount: 10500,
    data: {}
};

for (let y = 1; y <= 50; y++) {
    const cvData = wd567_30k.cash_value[y.toString()];
    const wdAmount = wd567_30k.withdrawal[y.toString()];

    if (cvData) {
        const yearEntry = { total: typeof cvData === 'object' ? cvData.total : cvData };
        if (typeof cvData === 'object' && cvData.gcv !== undefined) yearEntry.gcv = cvData.gcv;
        if (typeof cvData === 'object' && cvData.rb !== undefined) yearEntry.rb = cvData.rb;
        if (typeof cvData === 'object' && cvData.tb !== undefined) yearEntry.tb = cvData.tb;
        if (wdAmount > 0) yearEntry.withdrawal = wdAmount;

        extractedData['567'].data[y.toString()] = yearEntry;
    }
}
console.log(`  ✅ 提取了${Object.keys(extractedData['567'].data).length}年数据`);

// 3.4 5108方案（从final_complete_data.json）
console.log('\n【5.5/7】提取5108方案数据...');
extractedData['5108'] = {
    scheme: '5108',
    totalPremium: 150000,
    startYear: 10,
    rate: 0.08,
    annualAmount: 12000,
    data: {}
};

for (let y = 1; y <= 50; y++) {
    const cvData = wd5108.cash_value[y.toString()];
    const wdAmount = wd5108.withdrawal[y.toString()];

    if (cvData) {
        const yearEntry = { total: typeof cvData === 'object' ? cvData.total : cvData };
        if (typeof cvData === 'object' && cvData.gcv !== undefined) yearEntry.gcv = cvData.gcv;
        if (typeof cvData === 'object' && cvData.rb !== undefined) yearEntry.rb = cvData.rb;
        if (typeof cvData === 'object' && cvData.tb !== undefined) yearEntry.tb = cvData.tb;
        if (wdAmount > 0) yearEntry.withdrawal = wdAmount;

        extractedData['5108'].data[y.toString()] = yearEntry;
    }
}
console.log(`  ✅ 提取了${Object.keys(extractedData['5108'].data).length}年数据`);

// 4. 保存提取的数据
fs.writeFileSync('./all_schemes_complete_data.json', JSON.stringify(extractedData, null, 2));
console.log('\n✅ 所有数据已保存到 all_schemes_complete_data.json');

// 5. 验证数据
console.log('\n\n' + '='.repeat(100));
console.log('数据验证');
console.log('='.repeat(100));

console.log('\n【验证1】数据完整性检查');
for (const [scheme, info] of Object.entries(allSchemes)) {
    const schemeData = extractedData[scheme];
    if (!schemeData) {
        console.log(`  ❌ ${scheme}数据缺失`);
        continue;
    }

    const years = Object.keys(schemeData.data).map(Number).sort((a, b) => a - b);
    const minYear = years[0];
    const maxYear = years[years.length - 1];
    const count = years.length;

    console.log(`  ${scheme.padEnd(10)}: ${count}年数据 (第${minYear}-${maxYear}年)`);
}

console.log('\n【验证2】CV逐年递增检查（关键年份）');
for (const [scheme, info] of Object.entries(allSchemes)) {
    const schemeData = extractedData[scheme];
    if (!schemeData) continue;

    const checkYears = [10, 15, 20, 25, 30];
    let prevCV = 0;
    let allIncreasing = true;

    for (const y of checkYears) {
        const cv = schemeData.data[y.toString()]?.total;
        if (cv !== undefined) {
            const increasing = cv > prevCV;
            if (prevCV > 0 && !increasing) {
                allIncreasing = false;
                console.log(`  ❌ ${scheme}第${y}年CV下降：${prevCV} → ${cv}`);
            }
            prevCV = cv;
        }
    }

    if (allIncreasing) {
        console.log(`  ✅ ${scheme}CV逐年递增`);
    }
}

console.log('\n【验证3】提取开始前CV=不提取CV检查');
for (const [scheme, info] of Object.entries(allSchemes)) {
    if (scheme === 'none' || !info.startYear) continue;

    const schemeData = extractedData[scheme];
    if (!schemeData) continue;

    const yearBeforeStart = info.startYear - 1;
    const noneCV = extractedData['none'].data[yearBeforeStart.toString()]?.total;
    const schemeCV = schemeData.data[yearBeforeStart.toString()]?.total;

    if (noneCV && schemeCV) {
        const match = noneCV === schemeCV;
        console.log(`  ${scheme.padEnd(10)}第${yearBeforeStart}年: 不提取=${noneCV.toLocaleString()}, ${scheme}=${schemeCV.toLocaleString()} ${match ? '✅' : '❌'}`);
    }
}

console.log('\n【关键发现】567方案第25-30年数据对比');
console.log('  V3算法（错误）：');
console.log('    第25年: CV=290,514, WD=18,000');
console.log('    第30年: CV=285,999, WD=18,000');
console.log('  官方数据（正确）：');
const scheme567 = extractedData['567'];
for (let y = 25; y <= 30; y++) {
    const cv = scheme567.data[y.toString()]?.total;
    const wd = scheme567.data[y.toString()]?.withdrawal || 0;
    console.log(`    第${y}年: CV=${cv?.toLocaleString()}, WD=${wd?.toLocaleString()}`);
}

console.log('\n' + '='.repeat(100));
