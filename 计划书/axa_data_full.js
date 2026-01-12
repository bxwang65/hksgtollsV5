/**
 * 安盛盛利2 - 完整数据提取（年缴$20,000）
 * 从原版PDF中提取所有可见数据
 */

const policyInfo = {
    company: 'AXA',
    productName: '「盛利II储蓄保险—至尊」',
    currency: 'USD',
    paymentYears: 5,
    annualPremium: 20000,
    totalPremium: 100000
};

// 从PDF中提取的数据（第1-30年）
const cashValueTable = [
    { year: 1,  age: 36,  paid: 20000,    gcv: 0,        rbCV: 0,        totalCV: 0 },
    { year: 2,  age: 37,  paid: 40000,    gcv: 0,        rbCV: 0,        totalCV: 0 },
    { year: 3,  age: 38,  paid: 60000,    gcv: 0,        rbCV: 0,        totalCV: 0 },
    { year: 4,  age: 39,  paid: 80000,    gcv: 0,        rbCV: 0,        totalCV: 0 },
    { year: 5,  age: 40,  paid: 100000,   gcv: 20470,    rbCV: 3585,     totalCV: 24055 },
    { year: 6,  age: 41,  paid: 100000,   gcv: 21500,    rbCV: 4482,     totalCV: 25982 },
    { year: 7,  age: 42,  paid: 100000,   gcv: 22530,    rbCV: 5465,     totalCV: 27995 },
    { year: 8,  age: 43,  paid: 100000,   gcv: 23560,    rbCV: 6535,     totalCV: 30095 },
    { year: 9,  age: 44,  paid: 100000,   gcv: 24590,    rbCV: 7697,     totalCV: 32287 },
    { year: 10, age: 45,  paid: 100000,   gcv: 25620,    rbCV: 8955,     totalCV: 34575 },
    { year: 11, age: 46,  paid: 100000,   gcv: 26650,    rbCV: 10314,    totalCV: 36964 },
    { year: 12, age: 47,  paid: 100000,   gcv: 27680,    rbCV: 11785,    totalCV: 39465 },
    { year: 13, age: 48,  paid: 100000,   gcv: 28710,    rbCV: 13373,    totalCV: 42083 },
    { year: 14, age: 49,  paid: 100000,   gcv: 29740,    rbCV: 15084,    totalCV: 44824 },
    { year: 15, age: 50,  paid: 100000,   gcv: 30770,    rbCV: 16923,    totalCV: 47693 },
    { year: 16, age: 51,  paid: 100000,   gcv: 31800,    rbCV: 18897,    totalCV: 50697 },
    { year: 17, age: 52,  paid: 100100,   gcv: 32830,    rbCV: 20993,    totalCV: 53823 },
    { year: 18, age: 53,  paid: 100100,   gcv: 33860,    rbCV: 23233,    totalCV: 57093 },
    { year: 19, age: 54,  paid: 100100,   gcv: 34890,    rbCV: 25633,    totalCV: 60523 },
    { year: 20, age: 55,  paid: 100100,   gcv: 35920,    rbCV: 28216,    totalCV: 64136 },
    { year: 21, age: 56,  paid: 100100,   gcv: 36950,    rbCV: 30999,    totalCV: 67949 },
    { year: 22, age: 57,  paid: 100100,   gcv: 37980,    rbCV: 33950,    totalCV: 71930 },
    { year: 23, age: 58,  paid: 100100,   gcv: 39010,    rbCV: 37093,    totalCV: 76103 },
    { year: 24, age: 59,  paid: 100100,   gcv: 40040,    rbCV: 40438,    totalCV: 80478 },
    { year: 25, age: 60,  paid: 100100,   gcv: 41070,    rbCV: 44022,    totalCV: 85092 },
    { year: 26, age: 61,  paid: 100100,   gcv: 42100,    rbCV: 47852,    totalCV: 89952 },
    { year: 27, age: 62,  paid: 100100,   gcv: 43130,    rbCV: 51937,    totalCV: 95067 },
    { year: 28, age: 63,  paid: 100100,   gcv: 44160,    rbCV: 56299,    totalCV: 100459 },
    { year: 29, age: 64,  paid: 100100,   gcv: 45190,    rbCV: 60945,    totalCV: 106135 },
    { year: 30, age: 65,  paid: 100100,   gcv: 46220,    rbCV: 65910,    totalCV: 112130 }
];

// 检查表格长度
console.log('='.repeat(90));
console.log('安盛盛利2 - 已提取数据');
console.log('='.repeat(90));
console.log(`投保年龄: 35岁（男）`);
console.log(`年缴保费: $${policyInfo.annualPremium.toLocaleString()}`);
console.log(`缴费年期: ${policyInfo.paymentYears}年`);
console.log(`已提取数据: 第1-${cashValueTable.length}年`);
console.log('='.repeat(90));

// 显示关键数据
console.log('\n关键年度数据：');
console.log('年度 | 年龄 | 已缴保费 | 保证现价 | 红利现价 | 总现价 | 回本倍数');
console.log('-'.repeat(90));

[5, 10, 15, 20, 25, 30].forEach(year => {
    const row = cashValueTable[year - 1];
    const multiple = row.totalCV / row.paid;
    console.log(`第${year}年 | ${row.age}岁 | $${row.paid.toLocaleString()} | $${row.gcv.toLocaleString()} | $${row.rbCV.toLocaleString()} | $${row.totalCV.toLocaleString()} | ${multiple.toFixed(2)}x`);
});

module.exports = { policyInfo, cashValueTable };
