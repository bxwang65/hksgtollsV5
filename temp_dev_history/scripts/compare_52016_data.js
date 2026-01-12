/**
 * 对比52016方案的官方数据 vs V3算法数据
 */

const fs = require('fs');

const officialJSON = JSON.parse(fs.readFileSync('./all_withdrawal_schemes_official.json', 'utf8'));
const v3Code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');

// 提取V3算法中的52016数据
const match = v3Code.match(/"52016":\s*\{[\s\S]*?"data":\s*\{([\s\S]*?)\s*\}\s*\}/);
if (!match) {
    console.log('无法找到V3算法中的52016数据');
    process.exit(1);
}

const v3DataStr = match[1];
const v3DataMatches = v3DataStr.match(/"(\d+)":\s*\{[^}*"total":\s*(\d+)[^}]*\}/g);

const v3Data = {};
if (v3DataMatches) {
    for (const m of v3DataMatches) {
        const yearMatch = m.match(/"(\d+)":/);
        const totalMatch = m.match(/"total":\s*(\d+)/);
        if (yearMatch && totalMatch) {
            v3Data[yearMatch[1]] = parseInt(totalMatch[1]);
        }
    }
}

console.log('='.repeat(100));
console.log('52016方案数据对比：官方JSON vs V3算法');
console.log('='.repeat(100));

console.log('\n关键年份对比（150,000总保费）：');
console.log('-'.repeat(100));

for (const year of ['10', '15', '18', '19', '20', '25', '30']) {
    const official = officialJSON['52016'].cash_value[year].total;
    const v3 = v3Data[year];
    const diff = official - v3;
    const diffPct = (diff / official * 100).toFixed(2);

    console.log(`第${year}年:`);
    console.log(`  官方JSON: ${official.toLocaleString()}`);
    console.log(`  V3算法:  ${v3 ? v3.toLocaleString() : 'N/A'}`);
    console.log(`  差异:    ${diff.toLocaleString()} (${diffPct}%)`);
    console.log('');
}

// 检查第19年特别问题
console.log('\n【关键问题】第19年数据');
console.log('-'.repeat(100));
const official_y19 = officialJSON['52016'].cash_value['19'].total;
const v3_y19 = v3Data['19'];
const official_y20 = officialJSON['52016'].cash_value['20'].total;

console.log('官方数据:');
console.log(`  第19年CV: ${official_y19.toLocaleString()}`);
console.log(`  第20年CV: ${official_y20.toLocaleString()}`);
console.log(`  第20年提取开始: ${officialJSON['52016'].withdrawal['20'].toLocaleString()}`);

console.log('\nV3算法:');
console.log(`  第19年CV: ${v3_y19.toLocaleString()}`);

console.log('\n友商截图（需推算保费规模）:');
console.log(`  第19年CV: 361,764`);

// 推算友商使用的保费
const ratio = 361764 / official_y19;
console.log(`  推算总保费: ${(150000 * ratio).toLocaleString()} (${(ratio * 100).toFixed(2)}% of 官方基准)`);

// 推算V3算法第19年应该是什么
const v3Ratio = v3_y19 / official_y19;
console.log(`\nV3算法比例: ${v3Data['19'] ? (v3Ratio * 100).toFixed(2) + '%' : 'N/A'}`);

if (v3Data['19']) {
    console.log(`  如果用友商保费比例，V3应该输出: ${(official_y19 * ratio).toLocaleString()}`);
}
