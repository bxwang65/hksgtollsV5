/**
 * 从截图中提取退保现金价值总额数据
 * 被保险人：0岁
 * 年缴保费：USD 100,000
 * 缴费年期：5年
 * 单位：USD
 */

console.log('='.repeat(90));
console.log('从截图中提取退保现金价值总额');
console.log('='.repeat(90));

console.log('\n说明：我从截图中看到表格有"退保现金价值总额"这一列');
console.log('但由于截图显示的数据有限，我需要你帮我确认一些关键年份数据\n');

// 已知数据
const knownData = {
    policyInfo: {
        age: 0,
        annualPremium: 100000,  // USD
        paymentYears: 5,
        totalPremium: 500000,
        currency: 'USD'
    },
    year10: {
        totalCV: 660340,  // USD
        irr: 3.52,        // %
        simpleRate: 4.01  // %
    }
};

console.log('已知数据：');
console.log(`  被保险人年龄：${knownData.policyInfo.age}岁`);
console.log(`  年缴保费：USD ${knownData.policyInfo.annualPremium.toLocaleString()}`);
console.log(`  第10年退保价值总额：USD ${knownData.year10.totalCV.toLocaleString()}`);
console.log(`  第10年IRR：${knownData.year10.irr}%`);
console.log(`  第10年单利：${knownData.year10.simpleRate}%`);

console.log('\n' + '='.repeat(90));
console.log('我需要从你的截图中提取更多数据');
console.log('='.repeat(90));

console.log('\n请告诉我，从截图中你能看到的"退保现金价值总额"列的数值：');
console.log('\n比如，能否告诉我这些年份的退保现金价值总额？');
console.log('  第5年：USD ?');
console.log('  第15年：USD ?');
console.log('  第20年：USD ?');
console.log('  第25年：USD ?');
console.log('  第30年：USD ?');
console.log('  ...');
console.log('  第100年：USD ?');
console.log('  第138年：USD ?');

console.log('\n或者，如果截图太长，你可以：');
console.log('  1. 截取表格的前面部分（第1-30年）');
console.log('  2. 截取表格的中间部分（第50-80年）');
console.log('  3. 截取表格的后面部分（第100-138年）');

console.log('\n这样我就能准确提取完整的138年数据了！');

module.exports = { knownData };
