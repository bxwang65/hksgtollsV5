/**
 * 深度分析：提取对现金价值的影响逻辑
 * 目标：找出提取方案影响CV的底层计算方法
 */

const fs = require('fs');

// 加载官方数据
const officialData = JSON.parse(fs.readFileSync('./all_withdrawal_schemes_official.json', 'utf8'));

console.log('='.repeat(100));
console.log('提取对现金价值影响的深度分析');
console.log('='.repeat(100));

// 1. 对比不提取vs各种提取方案在第19年的数据
console.log('\n【关键年份分析】第19年（52016方案：提取还没开始）');
console.log('-'.repeat(100));

const schemes = ['none', '557', '566', '567', '5108', '51512', '52016'];
const year19 = {};

for (const scheme of schemes) {
    if (scheme === 'none') {
        const data = JSON.parse(fs.readFileSync('./final_complete_data.json', 'utf8'));
        year19['none'] = data.no_withdrawal['19'].total;
        console.log('不提取 (none):');
        console.log(`  第19年CV: ${year19['none'].toLocaleString()}`);
    } else {
        const cv = officialData[scheme].cash_value['19'].total;
        const wd = officialData[scheme].withdrawal['19'];
        year19[scheme] = { cv, wd };

        const schemeInfo = {
            '557': { start: 5, rate: 0.07 },
            '566': { start: 6, rate: 0.06 },
            '567': { start: 6, rate: 0.07 },
            '5108': { start: 10, rate: 0.08 },
            '51512': { start: 15, rate: 0.12 },
            '52016': { start: 20, rate: 0.16 }
        }[scheme];

        console.log(`\n${scheme}方案 (第${schemeInfo.start}年开始${(schemeInfo.rate*100).toFixed(0)}%提取):`);
        console.log(`  第19年CV: ${cv.toLocaleString()}`);
        console.log(`  第19年提取: ${wd.toLocaleString()}`);
        console.log(`  与不提取CV差异: ${(year19['none'] - cv).toLocaleString()} (${((year19['none'] - cv) / year19['none'] * 100).toFixed(2)}%)`);
    }
}

// 2. 分析第19年的特别之处
console.log('\n\n【关键发现】52016方案第19年的异常');
console.log('-'.repeat(100));
const cv52016_y19 = officialData['52016'].cash_value['19'].total;
const cvNone_y19 = year19['none'];
const diff_y19 = cvNone_y19 - cv52016_y19;

console.log(`不提取第19年CV: ${cvNone_y19.toLocaleString()}`);
console.log(`52016第19年CV: ${cv52016_y19.toLocaleString()}`);
console.log(`差异: ${diff_y19.toLocaleString()} (${(diff_y19 / cvNone_y19 * 100).toFixed(2)}%)`);
console.log(`\n问题：52016第20年才开始提取，为什么第19年CV就已经降低了？`);

// 3. 分析所有年份的CV变化模式
console.log('\n\n【年份变化模式】52016方案的CV年度变化');
console.log('-'.repeat(100));

const noneData = JSON.parse(fs.readFileSync('./final_complete_data.json', 'utf8'));
for (let y = 10; y <= 25; y += 5) {
    const cvNone = noneData.no_withdrawal[y.toString()].total;
    const cv52016 = officialData['52016'].cash_value[y.toString()].total;
    const wd = officialData['52016'].withdrawal[y.toString()];

    console.log(`第${y}年:`);
    console.log(`  不提取CV: ${cvNone.toLocaleString()}`);
    console.log(`  52016 CV: ${cv52016.toLocaleString()}`);
    console.log(`  差异: ${(cvNone - cv52016).toLocaleString()} (${((cvNone - cv52016) / cvNone * 100).toFixed(2)}%)`);
    console.log(`  提取金额: ${wd.toLocaleString()}`);
    console.log('');
}

// 4. 深度分析：提取对GCV/RB/TB的影响
console.log('\n\n【组件分析】52016方案第20年的GCV/RB/TB分解');
console.log('-'.repeat(100));

const y20_52016 = officialData['52016'].cash_value['20'];
const y20_none = noneData.no_withdrawal['20'];

console.log('不提取第20年:');
console.log(`  GCV: ${y20_none.gcv.toLocaleString()}`);
console.log(`  RB: ${y20_none.rb.toLocaleString()}`);
console.log(`  TB: ${y20_none.tb.toLocaleString()}`);
console.log(`  总额: ${y20_none.total.toLocaleString()}`);

console.log('\n52016第20年:');
console.log(`  GCV: ${y20_52016.gcv.toLocaleString()}`);
console.log(`  RB: ${y20_52016.rb.toLocaleString()}`);
console.log(`  TB: ${y20_52016.tb.toLocaleString()}`);
console.log(`  总额: ${y20_52016.total.toLocaleString()}`);
console.log(`  提取: ${officialData['52016'].withdrawal['20'].toLocaleString()}`);

console.log('\n组件差异:');
console.log(`  GCV差异: ${(y20_none.gcv - y20_52016.gcv).toLocaleString()}`);
console.log(`  RB差异: ${(y20_none.rb - y20_52016.rb).toLocaleString()}`);
console.log(`  TB差异: ${(y20_none.tb - y20_52016.tb).toLocaleString()}`);

// 5. 寻找计算规律
console.log('\n\n【寻找规律】累计提取 vs CV降低');
console.log('-'.repeat(100));

for (const scheme of ['557', '567', '52016']) {
    const startYear = parseInt(scheme.substring(1, 3));
    const rate = parseFloat('0.' + scheme.substring(3));

    console.log(`\n${scheme}方案（第${startYear}年开始${(rate*100).toFixed(0)}%）:`);

    let totalWD = 0;
    let maxYear = 25;

    for (let y = startYear; y <= maxYear; y++) {
        totalWD += officialData[scheme].withdrawal[y.toString()];
    }

    const cvNone = noneData.no_withdrawal[maxYear.toString()].total;
    const cvScheme = officialData[scheme].cash_value[maxYear.toString()].total;
    const cvDiff = cvNone - cvScheme;

    console.log(`  第${maxYear}年:`);
    console.log(`    累计提取: ${totalWD.toLocaleString()}`);
    console.log(`    CV降低: ${cvDiff.toLocaleString()}`);
    console.log(`    比例: ${(cvDiff / totalWD * 100).toFixed(2)}% (CV降低/累计提取)`);
}

console.log('\n' + '='.repeat(100));
