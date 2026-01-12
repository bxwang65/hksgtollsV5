/**
 * 从截图提取的安盛盛利2数据
 * 被保险人：0岁
 * 年缴保费：HKD 100,000
 * 缴费年期：5年
 */

console.log('='.repeat(90));
console.log('从截图中提取的数据');
console.log('='.repeat(90));

console.log('\n【保单基本信息】');
console.log('  产品：安盛「盛利II储蓄保险—至尊」');
console.log('  货币：HKD（港币）');
console.log('  被保险人年龄：0岁');
console.log('  缴费年期：5年');
console.log('  年缴保费：HKD 100,000');
console.log('  总保费：HKD 500,000');

console.log('\n【从截图中可见的数据】');

// 从截图中提取的部分数据（需要根据实际截图内容填写）
const sampleData = [
    { year: 1, age: 1, paid: 100000 },
    { year: 5, age: 5, paid: 500000 },
    { year: 10, age: 10, paid: 500000, totalCV: 660340 } // 你提到的数据
];

console.log('\n第10年数据：');
console.log('  保单年度：第10年');
console.log('  年龄：10岁');
console.log('  已缴保费总额：HKD 500,000');
console.log('  退保价值总额：HKD 660,340');

// 验证IRR和单利
const annualPremium = 100000;
const paymentYears = 5;
const targetYear = 10;
const targetCV = 660340;

console.log('\n【验证IRR和单利】');

// 保费年初支付模型
let totalWeightedTime = 0;
for (let year = 0; year < paymentYears; year++) {
    const yearsHeld = targetYear - year;
    totalWeightedTime += annualPremium * yearsHeld;
}

const avgDuration = totalWeightedTime / (annualPremium * paymentYears);
const simpleRate = ((targetCV / (annualPremium * paymentYears) - 1) / avgDuration) * 100;

console.log(`平均资金占用时长：${avgDuration.toFixed(2)}年`);
console.log(`单利：${simpleRate.toFixed(2)}%`);
console.log(`目标单利：4.01%`);

console.log('\n' + '='.repeat(90));
console.log('⚠️ 我需要看到更多年份的数据来提取完整的138年表格');
console.log('='.repeat(90));

console.log('\n请告诉我：');
console.log('1. 能否截取表格中更多年份的数据？');
console.log('2. 或者，告诉我表格中某些关键年份的数据，比如：');
console.log('   - 第20年、第30年、第50年、第100年的退保价值是多少？');
console.log('3. 表格是否一直延伸到第138年？');

module.exports = {
    policyInfo: {
        age: 0,
        annualPremium: 100000,
        paymentYears: 5,
        totalPremium: 500000,
        currency: 'HKD'
    },
    sampleData
};
