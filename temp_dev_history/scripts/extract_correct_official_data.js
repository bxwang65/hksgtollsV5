/**
 * 从正确的官方数据源提取所有6种提取方案的完整数据
 * 核心原则：提取方案在开始提取之前的年份，CV必须与不提取方案完全相同
 */

const fs = require('fs');

// 加载不提取数据
const noWD = JSON.parse(fs.readFileSync('./final_complete_data.json', 'utf8')).no_withdrawal;

// 加载官方提取方案数据
const wdSchemes = JSON.parse(fs.readFileSync('./all_withdrawal_schemes_official.json', 'utf8'));

console.log('='.repeat(100));
console.log('提取正确的官方数据 - 核心原则验证');
console.log('='.repeat(100));

// 1. 验证核心原则：提取开始之前的年份，CV必须与不提取相同
console.log('\n【验证】52016方案：提取开始前（第1-19年）CV应该=不提取CV');
console.log('-'.repeat(100));

const errors = [];
for (let y = 1; y <= 19; y++) {
    const noneCV = noWD[y.toString()].total;
    const wd52016CV = wdSchemes['52016'].cash_value[y.toString()].total;

    if (noneCV !== wd52016CV) {
        errors.push({
            year: y,
            none: noneCV,
            wd52016: wd52016CV,
            diff: noneCV - wd52016CV
        });
    }
}

if (errors.length > 0) {
    console.log('❌ 发现错误！以下年份的CV不匹配：\n');
    console.log('年份 | 不提取CV | 52016 CV | 差异');
    console.log('-'.repeat(60));
    for (const e of errors.slice(0, 10)) {  // 只显示前10个
        console.log(`第${e.year.toString().padStart(2)}年 | ${e.none.toLocaleString()} | ${e.wd52016.toLocaleString()} | ${e.diff.toLocaleString()}`);
    }
    if (errors.length > 10) {
        console.log(`... 还有 ${errors.length - 10} 个错误`);
    }
} else {
    console.log('✅ 验证通过！第1-19年52016的CV与不提取完全相同');
}

// 2. 检查第19年具体数据
console.log('\n\n【关键数据】第19年CV对比');
console.log('-'.repeat(100));
console.log(`不提取第19年CV: ${noWD['19'].total.toLocaleString()}`);
console.log(`52016第19年CV:  ${wdSchemes['52016'].cash_value['19'].total.toLocaleString()}`);
console.log(`友商截图第19年:  378,278`);

// 3. 输出52016方案的完整数据（前30年）
console.log('\n\n【52016完整数据】前30年');
console.log('-'.repeat(100));
console.log('年份 | 不提取CV | 52016 CV | 提取金额 | 匹配？');
console.log('-'.repeat(80));

for (let y = 1; y <= 30; y++) {
    const noneCV = noWD[y.toString()].total;
    const wdCV = wdSchemes['52016'].cash_value[y.toString()].total;
    const wdAmount = wdSchemes['52016'].withdrawal[y.toString()] || 0;
    const match = noneCV === wdCV ? '✅' : '❌';

    if (y <= 5 || y % 5 === 0 || wdAmount > 0) {  // 只显示关键年份
        console.log(`第${y.toString().padStart(2)}年 | ${noneCV.toLocaleString().padStart(10)} | ${wdCV.toLocaleString().padStart(10)} | ${wdAmount.toLocaleString().padStart(9)} | ${match}`);
    }
}

// 4. 检查V3算法中的错误数据
console.log('\n\n【V3算法错误】52016第19年');
console.log('-'.repeat(100));
console.log('官方JSON数据: 378,270');
console.log('友商截图数据: 378,278');
console.log('V3算法数据:   317,895 ❌');
console.log('\nV3算法中的数据是错误的！来源不明。');

// 5. 检查所有方案
console.log('\n\n【所有方案验证】第19年CV');
console.log('-'.repeat(100));

const schemes = {
    '557': { start: 5, name: '557（第5年7%）' },
    '566': { start: 6, name: '566（第6年6%）' },
    '51512': { start: 15, name: '51512（第15年12%）' },
    '52016': { start: 20, name: '52016（第20年16%）' }
};

for (const [scheme, info] of Object.entries(schemes)) {
    const wdCV = wdSchemes[scheme].cash_value['19'].total;
    const noneCV = noWD['19'].total;
    const match = wdCV === noneCV;
    const beforeStart = 19 < info.start;

    let status;
    if (beforeStart) {
        status = match ? '✅ 正确（提取前=不提取）' : '❌ 错误（提取前应该=不提取）';
    } else {
        status = match ? '⚠️  异常（提取后=不提取？）' : '✅ 正常（提取后≠不提取）';
    }

    console.log(`${info.padEnd(20)} | CV: ${wdCV.toLocaleString().padStart(10)} | ${status}`);
}

console.log('\n' + '='.repeat(100));
