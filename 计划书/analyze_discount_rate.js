/**
 * 分析原版数据中的实际折现系数
 */

const { cashValueTable } = require('./cash_value_analysis.js');

console.log('【复归红利实际折现系数分析】\n');

console.log('年份 | 复归红利面值 | 复归红利现金价值 | 实际折现率');
console.log('-'.repeat(65));

const actualDiscountRates = [];

for (let i = 5; i <= 30; i++) {
    const row = cashValueTable[i - 1];
    const actualRate = row.rbFace > 0 ? (row.rbCV / row.rbFace) : 0;

    actualDiscountRates.push({ year: i, rate: actualRate });

    if (i % 5 === 0 || i <= 10) {
        console.log(`第${i.toString().padEnd(3)}年 | $${row.rbFace.toString().padStart(9)} | $${row.rbCV.toString().padStart(13)} | ${(actualRate * 100).toFixed(2)}%`);
    }
}

// 分析折现系数的增长模式
console.log('\n【折现系数增长模式】\n');
console.log('年份 | 折现系数  | 年增长');
console.log('-'.repeat(35));

const discountRates = [];
for (let i = 5; i <= 30; i++) {
    const row = cashValueTable[i - 1];
    const rate = row.rbCV / row.rbFace;
    discountRates.push({ year: i, rate: rate });

    if (i > 5) {
        const prevRate = discountRates[i - 6].rate;
        const increase = rate - prevRate;
        console.log(`第${i}年: ${(rate * 100).toFixed(2)}% (+${(increase * 100).toFixed(3)}%)`);
    }
}

// 尝试用多项式拟合折现系数
console.log('\n【折现系数拟合】\n');

// 使用二次多项式拟合: y = ax² + bx + c
// 其中 y 是折现系数，x 是年份

// 计算回归系数
const n = discountRates.length;
let sumX = 0, sumX2 = 0, sumX3 = 0, sumX4 = 0;
let sumY = 0, sumXY = 0, sumX2Y = 0;

discountRates.forEach(({ year, rate }) => {
    const x = year;
    const y = rate;

    sumX += x;
    sumX2 += x * x;
    sumX3 += x * x * x;
    sumX4 += x * x * x * x;
    sumY += y;
    sumXY += x * y;
    sumX2Y += x * x * y;
});

// 解正规方程组求系数
const matrix = [
    [n, sumX, sumX2, sumY],
    [sumX, sumX2, sumX3, sumXY],
    [sumX2, sumX3, sumX4, sumX2Y]
];

// 高斯消元法
function solveLinearSystem(A) {
    const n = A.length;

    for (let i = 0; i < n; i++) {
        // 选主元
        let maxRow = i;
        for (let k = i + 1; k < n; k++) {
            if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) {
                maxRow = k;
            }
        }

        // 交换行
        [A[i], A[maxRow]] = [A[maxRow], A[i]];

        // 消元
        for (let k = i + 1; k < n; k++) {
            const factor = A[k][i] / A[i][i];
            for (let j = i; j < n + 1; j++) {
                A[k][j] -= factor * A[i][j];
            }
        }
    }

    // 回代
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
        x[i] = A[i][n];
        for (let j = i + 1; j < n; j++) {
            x[i] -= A[i][j] * x[j];
        }
        x[i] /= A[i][i];
    }

    return x;
}

const coefficients = solveLinearSystem(matrix);
const [c, b, a] = coefficients;

console.log(`二次拟合公式: 折现系数 = ${a.toFixed(8)} × 年份² + ${b.toFixed(8)} × 年份 + ${c.toFixed(8)}`);

// 验证拟合精度
console.log('\n【拟合验证】\n');
console.log('年份 | 实际折现率 | 拟合折现率 | 误差');
console.log('-'.repeat(50));

let maxError = 0;
for (let i = 5; i <= 30; i++) {
    const actual = discountRates[i - 5].rate;
    const fitted = a * i * i + b * i + c;
    const error = Math.abs(actual - fitted);

    if (error > maxError) maxError = error;

    if (i % 5 === 0 || i <= 10) {
        console.log(`第${i}年: ${(actual * 100).toFixed(2)}% | ${(fitted * 100).toFixed(2)}% | ${(error * 100).toFixed(3)}%`);
    }
}

console.log(`\n最大误差: ${(maxError * 100).toFixed(3)}%`);

// 导出拟合系数
console.log('\n【优化后的折现系数计算公式】');
console.log(`discountRate(year) = ${a.toFixed(10)} * year² + ${b.toFixed(10)} * year + ${c.toFixed(10)}`);

module.exports = { a, b, c };
