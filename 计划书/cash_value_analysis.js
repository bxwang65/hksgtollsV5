/**
 * 周大福飞跃·盛世储蓄寿险计划 - 现金价值分析
 * 保单信息：
 * - 投保年龄：35岁（男）
 * - 缴费期：5年
 * - 年缴保费：USD 20,000
 * - 总保费：USD 100,000
 */

const policyData = {
    insured: { gender: 'M', age: 35 },
    payment: { years: 5, annualPremium: 20000, totalPremium: 100000 },
    currency: 'USD'
};

// 从原版计划书提取的现金价值数据（前30年）
const cashValueTable = [
    { year: 1,  age: 36,  paid: 20000,    gcv: 0,        rb: 0,        rbFace: 0,      rbCV: 0,       divCV: 0,      totalCV: 0,        totalPercent: 0 },
    { year: 2,  age: 37,  paid: 40000,    gcv: 0,        rb: 0,        rbFace: 0,      rbCV: 0,       divCV: 0,      totalCV: 0,        totalPercent: 0 },
    { year: 3,  age: 38,  paid: 60000,    gcv: 0,        rb: 0,        rbFace: 0,      rbCV: 0,       divCV: 0,      totalCV: 0,        totalPercent: 0 },
    { year: 4,  age: 39,  paid: 80000,    gcv: 0,        rb: 0,        rbFace: 0,      rbCV: 0,       divCV: 0,      totalCV: 0,        totalPercent: 0 },
    { year: 5,  age: 40,  paid: 100000,   gcv: 20000,    rb: 0,        rbFace: 5064,   rbCV: 2977,    divCV: 2977,    totalCV: 22977,    totalPercent: 22.98 },
    { year: 6,  age: 41,  paid: 100000,   gcv: 21000,    rb: 0,        rbFace: 6244,   rbCV: 3678,    divCV: 3678,    totalCV: 24678,    totalPercent: 24.68 },
    { year: 7,  age: 42,  paid: 100000,   gcv: 22000,    rb: 0,        rbFace: 7541,   rbCV: 4442,    divCV: 4442,    totalCV: 26442,    totalPercent: 26.44 },
    { year: 8,  age: 43,  paid: 100000,   gcv: 23000,    rb: 0,        rbFace: 8961,   rbCV: 5278,    divCV: 5278,    totalCV: 28278,    totalPercent: 28.28 },
    { year: 9,  age: 44,  paid: 100000,   gcv: 24000,    rb: 0,        rbFace: 10510,  rbCV: 6189,    divCV: 6189,    totalCV: 30189,    totalPercent: 30.19 },
    { year: 10, age: 45,  paid: 100000,   gcv: 25000,    rb: 0,        rbFace: 12191,  rbCV: 7181,    divCV: 7181,    totalCV: 32181,    totalPercent: 32.18 },
    { year: 11, age: 46,  paid: 100000,   gcv: 26000,    rb: 0,        rbFace: 14010,  rbCV: 8251,    divCV: 8251,    totalCV: 34251,    totalPercent: 34.25 },
    { year: 12, age: 47,  paid: 100000,   gcv: 27000,    rb: 0,        rbFace: 15973,  rbCV: 9408,    divCV: 9408,    totalCV: 36408,    totalPercent: 36.41 },
    { year: 13, age: 48,  paid: 100000,   gcv: 28000,    rb: 0,        rbFace: 18087,  rbCV: 10652,   divCV: 10652,   totalCV: 38652,   totalPercent: 38.65 },
    { year: 14, age: 49,  paid: 100000,   gcv: 29000,    rb: 0,        rbFace: 20359,  rbCV: 11994,   divCV: 11994,   totalCV: 40994,   totalPercent: 40.99 },
    { year: 15, age: 50,  paid: 100000,   gcv: 30000,    rb: 0,        rbFace: 22796,  rbCV: 13435,   divCV: 13435,   totalCV: 43435,   totalPercent: 43.44 },
    { year: 16, age: 51,  paid: 100000,   gcv: 31000,    rb: 0,        rbFace: 25406,  rbCV: 14970,   divCV: 14970,   totalCV: 45970,   totalPercent: 45.97 },
    { year: 17, age: 52,  paid: 100100,   gcv: 32000,    rb: 0,        rbFace: 28196,  rbCV: 16617,   divCV: 16617,   totalCV: 48617,   totalPercent: 48.57 },
    { year: 18, age: 53,  paid: 100100,   gcv: 33000,    rb: 0,        rbFace: 31175,  rbCV: 18383,   divCV: 18383,   totalCV: 51383,   totalPercent: 51.33 },
    { year: 19, age: 54,  paid: 100100,   gcv: 34000,    rb: 0,        rbFace: 34351,  rbCV: 20272,   divCV: 20272,   totalCV: 54272,   totalPercent: 54.22 },
    { year: 20, age: 55,  paid: 100100,   gcv: 35000,    rb: 0,        rbFace: 37735,  rbCV: 22291,   divCV: 22291,   totalCV: 57291,   totalPercent: 57.23 },
    { year: 21, age: 56,  paid: 100100,   gcv: 36000,    rb: 0,        rbFace: 41336,  rbCV: 24448,   divCV: 24448,   totalCV: 60448,   totalPercent: 60.38 },
    { year: 22, age: 57,  paid: 100100,   gcv: 37000,    rb: 0,        rbFace: 45164,  rbCV: 26751,   divCV: 26751,   totalCV: 63751,   totalPercent: 63.68 },
    { year: 23, age: 58,  paid: 100100,   gcv: 38000,    rb: 0,        rbFace: 49229,  rbCV: 29208,   divCV: 29208,   totalCV: 67208,   totalPercent: 67.13 },
    { year: 24, age: 59,  paid: 100100,   gcv: 39000,    rb: 0,        rbFace: 53542,  rbCV: 31827,   divCV: 31827,   totalCV: 70827,   totalPercent: 70.75 },
    { year: 25, age: 60,  paid: 100100,   gcv: 40000,    rb: 0,        rbFace: 58116,  rbCV: 34616,   divCV: 34616,   totalCV: 74616,   totalPercent: 74.53 },
    { year: 26, age: 61,  paid: 100100,   gcv: 41000,    rb: 0,        rbFace: 62963,  rbCV: 37589,   divCV: 37589,   totalCV: 78589,   totalPercent: 78.50 },
    { year: 27, age: 62,  paid: 100100,   gcv: 42000,    rb: 0,        rbFace: 68096,  rbCV: 40746,   divCV: 40746,   totalCV: 82746,   totalPercent: 82.66 },
    { year: 28, age: 63,  paid: 100100,   gcv: 43000,    rb: 0,        rbFace: 73529,  rbCV: 44098,   divCV: 44098,   totalCV: 87098,   totalPercent: 87.01 },
    { year: 29, age: 64,  paid: 100100,   gcv: 44000,    rb: 0,        rbFace: 79277,  rbCV: 47655,   divCV: 47655,   totalCV: 91655,   totalPercent: 91.57 },
    { year: 30, age: 65,  paid: 100100,   gcv: 45000,    rb: 0,        rbFace: 85356,  rbCV: 51428,   divCV: 51428,   totalCV: 96428,   totalPercent: 96.33 }
];

// 字段说明：
// year: 保单年度
// age: 年龄
// paid: 已缴保费总额
// gcv: 保证现金价值 (Guaranteed Cash Value)
// rb: 归原红利 (Reversionary Bonus) - 本产品为0
// rbFace: 复归红利面值
// rbCV: 复归红利现金价值
// divCV: 红利现金价值 = rbCV (因为归原红利为0)
// totalCV: 总现金价值 = gcv + divCV
// totalPercent: 总现金价值占已缴保费的百分比

module.exports = { policyData, cashValueTable };
