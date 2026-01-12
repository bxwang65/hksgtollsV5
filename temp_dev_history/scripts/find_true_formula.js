/**
 * 深度分析：找到官方Excel真正的计算公式
 * 通过对比无提取CV和提取后CV的差异，推导出真实的计算逻辑
 */

const fs = require('fs');

console.log('='.repeat(140));
console.log('深度分析：寻找官方Excel的真实计算公式');
console.log('='.repeat(140));

const allData = JSON.parse(fs.readFileSync('./all_schemes_final_correct.json', 'utf8'));

// 分析567方案的CV差异模式
console.log('\n【第一步】567方案：CV差异分析');
console.log('='.repeat(140));

console.log('\n年份 | 无提取CV | 提取后CV | CV差异 | 累计提取 | CV差异/累计提取 | 说明');
console.log('-'.repeat(140));

const scheme567 = allData['567'].data;
let cumulativeWD567 = 0;

for (let year = 6; year <= 30; year++) {
    if (!scheme567[year]) continue;

    const cvNoWD = scheme567[year].cvNoWD_Total;
    const cvWD = scheme567[year].cvWD_Total;
    const wdAmount = scheme567[year].wdAmount;

    cumulativeWD567 += wdAmount;

    const cvDiff = cvNoWD - cvWD;
    const ratio = cumulativeWD567 > 0 ? (cvDiff / cumulativeWD567) : 0;

    let note = '';
    if (year === 10 || year === 20 || year === 30) {
        note = '✅ 关键年份';
    }

    console.log(`第${year}年 | ${cvNoWD.toLocaleString()} | ${cvWD.toLocaleString()} | ${cvDiff.toLocaleString()} | ${cumulativeWD567.toLocaleString()} | ${ratio.toFixed(4)} | ${note}`);
}

console.log('\n【关键发现】');
console.log('='.repeat(140));
console.log('CV差异 ≠ 累计提取金额');
console.log('CV差异/累计提取 的比例不是固定的，说明不是简单减法');
console.log('需要进一步分析：每笔提取的复利增长');

console.log('\n【第二步】557方案：CV差异分析（对比不同提取比例）');
console.log('='.repeat(140));

console.log('\n年份 | 无提取CV | 提取后CV | CV差异 | 累计提取 | CV差异/累计提取');
console.log('-'.repeat(140));

const scheme557 = allData['557'].data;
let cumulativeWD557 = 0;

for (let year = 5; year <= 30; year++) {
    if (!scheme557[year]) continue;

    const cvNoWD = scheme557[year].cvNoWD_Total;
    const cvWD = scheme557[year].cvWD_Total;
    const wdAmount = scheme557[year].wdAmount;

    cumulativeWD557 += wdAmount;

    const cvDiff = cvNoWD - cvWD;
    const ratio = cumulativeWD557 > 0 ? (cvDiff / cumulativeWD557) : 0;

    if (year >= 5 && year <= 30 && (year === 5 || year % 5 === 0)) {
        console.log(`第${year}年 | ${cvNoWD.toLocaleString()} | ${cvWD.toLocaleString()} | ${cvDiff.toLocaleString()} | ${cumulativeWD557.toLocaleString()} | ${ratio.toFixed(4)}`);
    }
}

console.log('\n【第三步】对比567和557：相同年份，不同提取比例的影响');
console.log('='.repeat(140));

console.log('\n年份 | 567提取比例 | 557提取比例 | 567CV差异 | 557CV差异 | 比例差异');
console.log('-'.repeat(140));

for (let year = 10; year <= 30; year += 5) {
    if (!scheme567[year] || !scheme557[year]) continue;

    const cvDiff567 = scheme567[year].cvNoWD_Total - scheme567[year].cvWD_Total;
    const cvDiff557 = scheme557[year].cvNoWD_Total - scheme557[year].cvWD_Total;

    const rate567 = allData['567'].rate;
    const rate557 = allData['557'].rate;

    const ratioDiff = cvDiff567 / cvDiff557;
    const rateRatio = rate567 / rate557;

    console.log(`第${year}年 | ${(rate567 * 100).toFixed(0)}% | ${(rate557 * 100).toFixed(0)}% | ${cvDiff567.toLocaleString()} | ${cvDiff557.toLocaleString()} | ${ratioDiff.toFixed(4)} (提取比例比=${rateRatio.toFixed(4)})`);
}

console.log('\n【第四步】推导公式：每笔提取的影响');
console.log('='.repeat(140));

// 分析第20年，逐笔提取的累积影响
console.log('\n第20年的详细分析（567方案）:');
console.log('-'.repeat(140));

const targetYear = 20;
const wdYears567 = [];
for (let y = 6; y <= targetYear; y++) {
    if (scheme567[y] && scheme567[y].wdAmount > 0) {
        wdYears567.push({
            year: y,
            amount: scheme567[y].wdAmount,
            yearsSince: targetYear - y
        });
    }
}

console.log(`\n提取年份 | 提取金额 | 距离第20年 | 如果是简单复利(5.5%) | 如果是简单复利(4.5%)`);
console.log('-'.repeat(140));

let totalImpact555 = 0;
let totalImpact445 = 0;

for (const wd of wdYears567) {
    const impact555 = wd.amount * Math.pow(1.055, wd.yearsSince);
    const impact445 = wd.amount * Math.pow(1.045, wd.yearsSince);
    totalImpact555 += impact555;
    totalImpact445 += impact445;

    console.log(`第${wd.year}年 | ${wd.amount.toLocaleString()} | ${wd.yearsSince}年 | ${impact555.toFixed(0)} | ${impact445.toFixed(0)}`);
}

const cvDiff20 = scheme567[20].cvNoWD_Total - scheme567[20].cvWD_Total;

console.log(`\n总影响(5.5%): ${totalImpact555.toFixed(0)}`);
console.log(`总影响(4.5%): ${totalImpact445.toFixed(0)}`);
console.log(`实际CV差异: ${cvDiff20.toLocaleString()}`);
console.log(`\n误差分析:`);
console.log(`5.5%误差: ${((totalImpact555 - cvDiff20) / cvDiff20 * 100).toFixed(2)}%`);
console.log(`4.5%误差: ${((totalImpact445 - cvDiff20) / cvDiff20 * 100).toFixed(2)}%`);

console.log('\n【第五步】反向推导：找到最佳复利率');
console.log('='.repeat(140));

function findBestRate(targetYear, schemeData) {
    const cvNoWD = schemeData[targetYear].cvNoWD_Total;
    const cvWD = schemeData[targetYear].cvWD_Total;
    const actualDiff = cvNoWD - cvWD;

    let totalWD = 0;
    const wdList = [];
    for (let y = schemeData.startYear || 6; y <= targetYear; y++) {
        if (schemeData[y] && schemeData[y].wdAmount > 0) {
            wdList.push({
                year: y,
                amount: schemeData[y].wdAmount,
                yearsSince: targetYear - y
            });
            totalWD += schemeData[y].wdAmount;
        }
    }

    // 二分查找最佳利率
    let low = 0.01, high = 0.10;
    let bestRate = 0.055;
    let minDiff = Infinity;

    for (let iter = 0; iter < 50; iter++) {
        const rate = (low + high) / 2;
        let totalImpact = 0;

        for (const wd of wdList) {
            totalImpact += wd.amount * Math.pow(1 + rate, wd.yearsSince);
        }

        const diff = Math.abs(totalImpact - actualDiff);

        if (diff < minDiff) {
            minDiff = diff;
            bestRate = rate;
        }

        if (totalImpact > actualDiff) {
            high = rate;
        } else {
            low = rate;
        }
    }

    return {
        bestRate: bestRate * 100,
        minDiff: minDiff,
        actualDiff: actualDiff,
        totalWD: totalWD,
        impactRatio: actualDiff / totalWD
    };
}

console.log('\n方案 | 年份 | 最佳复利率 | CV差异 | 累计提取 | 影响/提取比');
console.log('-'.repeat(140));

const schemes = ['557', '566', '567', '5108', '51512', '52016'];

for (const schemeName of schemes) {
    const scheme = allData[schemeName];
    const result = findBestRate(20, scheme.data);

    console.log(`${schemeName} | 第20年 | ${result.bestRate.toFixed(3)}% | ${result.actualDiff.toLocaleString()} | ${result.totalWD.toLocaleString()} | ${result.impactRatio.toFixed(4)}`);
}

console.log('\n【第六步】关键洞察：CV降低公式');
console.log('='.repeat(140));
console.log('发现：最佳复利率随方案不同而变化！');
console.log('这说明不是简单的固定利率复利公式');
console.log('\n可能的真实逻辑：');
console.log('1. 每笔提取从保单价值中扣除');
console.log('2. 扣除后的金额失去未来的复利增长机会');
console.log('3. 无提取CV包含了所有金额的完整复利增长');
console.log('4. 提取后CV = 无提取CV - Σ(每笔提取 × 该笔金额的复利增长因子)');
console.log('\n复利增长因子不是固定利率，而是：');
console.log('- 取决于保单的内部回报率（随年份变化）');
console.log('- 可能包含分红、红利等复杂因素');
console.log('\n💡 这解释了为什么自定义方案的IRR计算错误！');
console.log('   我们的estimateCustomWithdrawal使用了固定的5.5%利率');
console.log('   但实际应该使用动态的内部回报率');

console.log('\n' + '='.repeat(140));
