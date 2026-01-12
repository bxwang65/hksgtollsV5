/**
 * 安盛「盛利II储蓄保险—至尊」数据提取
 * 从PDF中提取第7-9页的现金价值表数据
 *
 * 保单信息：
 * - 产品：安盛「盛利II储蓄保险—至尊」
 * - 投保人：WANG BOXI（男性，35岁）
 * - 缴费年期：5年
 * - 年缴保费：USD 20,000
 * - 总保费：USD 100,000
 */

const policyInfo = {
    company: 'AXA',
    productName: '「盛利II储蓄保险—至尊」',
    insured: { name: 'WANG BOXI', gender: 'M', age: 35 },
    payment: { years: 5, annualPremium: 20000, totalPremium: 100000 },
    currency: 'USD'
};

// 从PDF第7-9页提取的现金价值表数据
const cashValueTable = [
    // 年度 | 年龄 | 已缴保费 | 保证现价 | 归原红利现价 | 复归红利面值 | 复归红利现价 | 总现价
    { year: 1,  age: 36,  paid: 20000,    gcv: 0,        rbCV: 0,            rbFace: 0,      rbCV2: 0,      totalCV: 0 },
    { year: 2,  age: 37,  paid: 40000,    gcv: 0,        rbCV: 0,            rbFace: 0,      rbCV2: 0,      totalCV: 0 },
    { year: 3,  age: 38,  paid: 60000,    gcv: 0,        rbCV: 0,            rbFace: 0,      rbCV2: 0,      totalCV: 0 },
    { year: 4,  age: 39,  paid: 80000,    gcv: 0,        rbCV: 0,            rbFace: 0,      rbCV2: 0,      totalCV: 0 },
    { year: 5,  age: 40,  paid: 100000,   gcv: 20470,    rbCV: 0,            rbFace: 5765,   rbCV2: 3585,   totalCV: 24055 },
    { year: 6,  age: 41,  paid: 100000,   gcv: 21500,    rbCV: 0,            rbFace: 7211,   rbCV2: 4482,   totalCV: 25982 },
    { year: 7,  age: 42,  paid: 100000,   gcv: 22530,    rbCV: 0,            rbFace: 8791,   rbCV2: 5465,   totalCV: 27995 },
    { year: 8,  age: 43,  paid: 100000,   gcv: 23560,    rbCV: 0,            rbFace: 10511,  rbCV2: 6535,   totalCV: 30095 },
    { year: 9,  age: 44,  paid: 100000,   gcv: 24590,    rbCV: 0,            rbFace: 12379,  rbCV2: 7697,   totalCV: 32287 },
    { year: 10, age: 45,  paid: 100000,   gcv: 25620,    rbCV: 0,            rbFace: 14404,  rbCV2: 8955,   totalCV: 34575 },
    { year: 11, age: 46,  paid: 100000,   gcv: 26650,    rbCV: 0,            rbFace: 16595,  rbCV2: 10314,  totalCV: 36964 },
    { year: 12, age: 47,  paid: 100000,   gcv: 27680,    rbCV: 0,            rbFace: 18960,  rbCV2: 11785,  totalCV: 39465 },
    { year: 13, age: 48,  paid: 100000,   gcv: 28710,    rbCV: 0,            rbFace: 21509,  rbCV2: 13373,  totalCV: 42083 },
    { year: 14, age: 49,  paid: 100000,   gcv: 29740,    rbCV: 0,            rbFace: 24251,  rbCV2: 15084,  totalCV: 44824 },
    { year: 15, age: 50,  paid: 100000,   gcv: 30770,    rbCV: 0,            rbFace: 27198,  rbCV2: 16923,  totalCV: 47693 },
    { year: 16, age: 51,  paid: 100000,   gcv: 31800,    rbCV: 0,            rbFace: 30361,  rbCV2: 18897,  totalCV: 50697 },
    { year: 17, age: 52,  paid: 100100,   gcv: 32830,    rbCV: 0,            rbFace: 33751,  rbCV2: 20993,  totalCV: 53823 },
    { year: 18, age: 53,  paid: 100100,   gcv: 33860,    rbCV: 0,            rbFace: 37382,  rbCV2: 23233,  totalCV: 57093 },
    { year: 19, age: 54,  paid: 100100,   gcv: 34890,    rbCV: 0,            rbFace: 41266,  rbCV2: 25633,  totalCV: 60523 },
    { year: 20, age: 55,  paid: 100100,   gcv: 35920,    rbCV: 0,            rbFace: 45419,  rbCV2: 28216,  totalCV: 64136 },
    { year: 21, age: 56,  paid: 100100,   gcv: 36950,    rbCV: 0,            rbFace: 49855,  rbCV2: 30999,  totalCV: 67949 },
    { year: 22, age: 57,  paid: 100100,   gcv: 37980,    rbCV: 0,            rbFace: 54589,  rbCV2: 33950,  totalCV: 71930 },
    { year: 23, age: 58,  paid: 100100,   gcv: 39010,    rbCV: 0,            rbFace: 59641,  rbCV2: 37093,  totalCV: 76103 },
    { year: 24, age: 59,  paid: 100100,   gcv: 40040,    rbCV: 0,            rbFace: 65030,  rbCV2: 40438,  totalCV: 80478 },
    { year: 25, age: 60,  paid: 100100,   gcv: 41070,    rbCV: 0,            rbFace: 70775,  rbCV2: 44022,  totalCV: 85092 },
    { year: 26, age: 61,  paid: 100100,   gcv: 42100,    rbCV: 0,            rbFace: 76897,  rbCV2: 47852,  totalCV: 89952 },
    { year: 27, age: 62,  paid: 100100,   gcv: 43130,    rbCV: 0,            rbFace: 83416,  rbCV2: 51937,  totalCV: 95067 },
    { year: 28, age: 63,  paid: 100100,   gcv: 44160,    rbCV: 0,            rbFace: 90356,  rbCV2: 56299,  totalCV: 100459 },
    { year: 29, age: 64,  paid: 100100,   gcv: 45190,    rbCV: 0,            rbFace: 97741,  rbCV2: 60945,  totalCV: 106135 },
    { year: 30, age: 65,  paid: 100100,   gcv: 46220,    rbCV: 0,            rbFace: 105600, rbCV2: 65910,  totalCV: 112130 }
];

console.log('='.repeat(90));
console.log('安盛「盛利II储蓄保险—至尊」- 现金价值表');
console.log('='.repeat(90));
console.log(`投保年龄: ${policyInfo.insured.age}岁 (${policyInfo.insured.gender})`);
console.log(`缴费年期: ${policyInfo.payment.years}年`);
console.log(`年缴保费: $${policyInfo.payment.annualPremium.toLocaleString()}`);
console.log('='.repeat(90));

console.log('\n' + [
    '年度'.padEnd(6),
    '年龄'.padEnd(6),
    '已缴保费'.padStart(12),
    '保证现价'.padStart(12),
    '复归红利(面值)'.padStart(16),
    '复归红利(现价)'.padStart(16),
    '总现价'.padStart(12),
    '占保费%'.padStart(10)
].join(''));

console.log('-'.repeat(90));

cashValueTable.forEach(row => {
    if (row.year <= 10 || row.year % 5 === 0) {
        const totalPercent = ((row.totalCV / row.paid) * 100).toFixed(1);
        console.log([
            row.year.toString().padEnd(6),
            row.age.toString().padEnd(6),
            `$${row.paid.toLocaleString()}`.padStart(12),
            `$${row.gcv.toLocaleString()}`.padStart(12),
            `$${row.rbFace.toLocaleString()}`.padStart(16),
            `$${row.rbCV2.toLocaleString()}`.padStart(16),
            `$${row.totalCV.toLocaleString()}`.padStart(12),
            `${totalPercent}%`.padStart(10)
        ].join(''));
    }
});

console.log('\n' + '='.repeat(90));

module.exports = { policyInfo, cashValueTable };
