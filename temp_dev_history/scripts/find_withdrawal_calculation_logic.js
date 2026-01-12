/**
 * 寻找提取方案CV的底层计算逻辑
 * 核心问题：提取还没开始，CV就已经不同了
 */

const fs = require('fs');

const officialData = JSON.parse(fs.readFileSync('./all_withdrawal_schemes_official.json', 'utf8'));
const noWithdrawalData = JSON.parse(fs.readFileSync('./final_complete_data.json', 'utf8));

console.log('='.repeat(100));
console.log('提取方案CV底层计算逻辑分析');
console.log('='.repeat(100));

// 1. 对比所有方案第19年的数据
console.log('\n【关键发现】第19年数据对比（提取还没开始的方案）');
console.log('-'.repeat(100));

const schemes = ['none', '567', '5108', '51512', '52016'];
const year19Data = {};

schemes.forEach(scheme => {
    let cv;
    if (scheme === 'none') {
        cv = noWithdrawalData.no_withdrawal['19'].total;
        console.log(`不提取 (none):`);
        console.log(`  第19年CV: ${cv.toLocaleString()}`);
        year19Data.none = cv;
    } else {
        cv = officialData[scheme].cash_value['19'].total;
        const info = {
            '567': { start: 6, rate: '7%' },
            '5108': { start: 10, rate: '8%' },
            '51512': { start: 15, rate: '12%' },
            '52016': { start: 20, rate: '16%' }
        }[scheme];

        console.log(`\n${scheme} (第${info.start}年开始${info.rate}提取):`);
        console.log(`  第19年CV: ${cv.toLocaleString()}`);
        console.log(`  与不提取差异: ${(year19Data.none - cv).toLocaleString()} (${((year19Data.none - cv) / year19Data.none * 100).toFixed(2)}%)`);
        year19Data[scheme] = cv;
    }
});

// 2. 分析第19年的CV模式
console.log('\n\n【规律分析】第19年CV与提取参数的关系');
console.log('-'.repeat(100));

console.log('\n观察：即使提取还没开始，CV就已经降低了！');
console.log('原因：保单生效时就已经确定了提取计划，资金管理策略不同\n');

// 3. 分析GCV/RB/TB的差异
console.log('\n【组件分解】不提取 vs 52016 第19年的GCV/RB/TB');
console.log('-'.repeat(100));

const none19 = noWithdrawalData.no_withdrawal['19'];
const wd52016_19 = officialData['52016'].cash_value['19'];

console.log('不提取第19年:');
console.log(`  GCV: ${none19.gcv.toLocaleString()}`);
console.log(`  RB:  ${none19.rb.toLocaleString()}`);
console.log(`  TB:  ${none19.tb.toLocaleString()}`);
console.log(`  总额: ${none19.total.toLocaleString()}`);

if (wd52016_19.gcv !== undefined) {
    console.log('\n52016第19年:');
    console.log(`  GCV: ${wd52016_19.gcv.toLocaleString()}`);
    console.log(`  RB:  ${wd52016_19.rb ? wd52016_19.rb.toLocaleString() : 'N/A'}`);
    console.log(`  TB:  ${wd52016_19.tb ? wd52016_19.tb.toLocaleString() : 'N/A'}`);
    console.log(`  总额: ${wd52016_19.total.toLocaleString()}`);

    console.log('\n差异:');
    console.log(`  GCV差异: ${(none19.gcv - wd52016_19.gcv).toLocaleString()}`);
    if (wd52016_19.rb) {
        console.log(`  RB差异:  ${(none19.rb - wd52016_19.rb).toLocaleString()}`);
    }
    if (wd52016_19.tb) {
        console.log(`  TB差异:  ${(none19.tb - wd52016_19.tb).toLocaleString()}`);
    }
} else {
    console.log('\n52016官方JSON中第19年没有GCV/RB/TB分解数据');
}

// 4. 寻找计算规律：累计未来提取现值
console.log('\n\n【假设1】CV降低 = 未来所有提取的现值？');
console.log('-'.repeat(100));

const analyzeScheme = (scheme, startYear, rate, discountRate = 0.03) => {
    console.log(`\n${scheme}方案 (第${startYear}年开始${rate}%):`);

    // 计算累计提取总额
    let totalWD = 0;
    for (let y = startYear; y <= 30; y++) {
        totalWD += officialData[scheme].withdrawal[y.toString()] || 0;
    }

    // 计算未来提取在第19年的现值（假设3%折现率）
    let pvAt19 = 0;
    for (let y = Math.max(startYear, 19); y <= 30; y++) {
        const wd = officialData[scheme].withdrawal[y.toString()] || 0;
        if (wd > 0) {
            const yearsFrom19 = y - 19;
            pvAt19 += wd / Math.pow(1 + discountRate, yearsFrom19);
        }
    }

    const cvDiff = year19Data.none - year19Data[scheme];

    console.log(`  未来累计提取: ${totalWD.toLocaleString()}`);
    console.log(`  提取在第19年现值(${(discountRate*100).toFixed(0)}%折现): ${pvAt19.toLocaleString()}`);
    console.log(`  实际CV降低: ${cvDiff.toLocaleString()}`);
    console.log(`  比例: ${(cvDiff / pvAt19 * 100).toFixed(2)}%`);
};

analyzeScheme('51512', 15, '12%');
analyzeScheme('52016', 20, '16%');

// 5. 另一个假设：CV降低与提取金额成正比
console.log('\n\n【假设2】CV降低 ∝ 提取比例？');
console.log('-'.repeat(100));

const rates = {
    'none': 0,
    '567': 0.07,
    '5108': 0.08,
    '51512': 0.12,
    '52016': 0.16
};

console.log('\n提取比例 vs CV降低:');
for (const scheme of ['567', '5108', '51512', '52016']) {
    const rate = rates[scheme];
    const cvDiff = year19Data.none - year19Data[scheme];
    const cvDiffPerRate = cvDiff / rate;

    console.log(`  ${scheme} (${(rate*100).toFixed(0)}%): CV降低=${cvDiff.toLocaleString()}, 每1%=${cvDiffPerRate.toLocaleString()}`);
}

console.log('\n' + '='.repeat(100));
