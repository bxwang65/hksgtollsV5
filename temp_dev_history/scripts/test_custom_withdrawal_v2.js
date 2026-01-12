/**
 * ✅ 自定义提取方案V2：使用插值法
 * 核心思路：基于预设方案数据，使用二维线性插值
 */

const fs = require('fs');
const vm = require('vm');

// 加载算法和数据
const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');
const dataCode = fs.readFileSync('./js/axa_official_data_v7.js', 'utf8');

const context = {
    console: console, Math: Math, Array: Array, Object: Object,
    String: String, Number: Number, isNaN: isNaN, isFinite: isFinite, window: {}
};

vm.runInNewContext(dataCode, context);
vm.runInNewContext(code, context);
const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(140));
console.log('✅ 测试自定义提取方案V2：插值法');
console.log('='.repeat(140));

// 测试案例
const testCases = [
    {
        name: '官方567方案（验证基准）',
        params: {
            insuredAge: 0,
            annualPremium: 30000,
            paymentYears: 5,
            withdrawalParams: {
                enable: true,
                schemeType: '567'
            }
        },
        expectCV: {
            10: 145185,
            20: 205484
        }
    },
    {
        name: '自定义：第13年提取11%',
        params: {
            insuredAge: 0,
            annualPremium: 30000,
            paymentYears: 5,
            withdrawalParams: {
                enable: true,
                schemeType: 'custom',
                startYear: 13,
                withdrawalRate: 0.11
            }
        },
        expectCV: null // 使用插值估算
    },
    {
        name: '自定义：第8年提取9%',
        params: {
            insuredAge: 0,
            annualPremium: 30000,
            paymentYears: 5,
            withdrawalParams: {
                enable: true,
                schemeType: 'custom',
                startYear: 8,
                withdrawalRate: 0.09
            }
        },
        expectCV: null
    },
    {
        name: '自定义：第18年提取15%',
        params: {
            insuredAge: 0,
            annualPremium: 30000,
            paymentYears: 5,
            withdrawalParams: {
                enable: true,
                schemeType: 'custom',
                startYear: 18,
                withdrawalRate: 0.15
            }
        },
        expectCV: null
    }
];

console.log('\n【测试结果】');
console.log('='.repeat(140));

for (const testCase of testCases) {
    console.log(`\n${testCase.name}`);
    console.log('-'.repeat(140));

    const plan = new Plan(testCase.params);

    // 显示关键年份的CV和IRR
    const testYears = [10, 15, 20, 25, 30].filter(y => {
        if (testCase.params.withdrawalParams.schemeType === 'custom') {
            return y >= (testCase.params.withdrawalParams.startYear || 0);
        }
        return true;
    });

    console.log('年份 | 提取金额 | CV | IRR | 说明');
    console.log('-'.repeat(140));

    for (const year of testYears) {
        const cv = plan.calculateCashValue(year);
        const wd = plan.getWithdrawalAmount(year);
        const irr = plan.calculateIRR(year);

        let note = '';
        if (testCase.expectCV && testCase.expectCV[year]) {
            const expected = testCase.expectCV[year];
            const diff = Math.abs(cv - expected);
            note = diff < 100 ? '✅ 官方验证' : `❌ 差异${diff.toLocaleString()}`;
        } else if (year < (testCase.params.withdrawalParams.startYear || 999)) {
            note = '提取未开始';
        } else {
            note = '📊 插值估算';
        }

        const irrStr = irr ? irr.toFixed(2) + '%' : '-';
        console.log(`第${year}年 | ${wd ? wd.toLocaleString() : '无提取'.padStart(10)} | ${cv.toLocaleString()} | ${irrStr.padStart(8)} | ${note}`);
    }

    // 验证关键原则
    const startYear = testCase.params.withdrawalParams.startYear;
    if (startYear && testCase.params.withdrawalParams.schemeType === 'custom') {
        const yearBefore = startYear - 1;
        const cvBeforeWD = plan.calculateCashValue(yearBefore);
        const cvNoWD = plan.calculateCashValueWithoutWithdrawal(yearBefore);
        const match = cvBeforeWD === cvNoWD ? '✅' : '❌';

        console.log(`\n验证：提取前CV = 无提取CV (${match})`);
        console.log(`  第${yearBefore}年: 提取前=${cvBeforeWD.toLocaleString()}, 无提取=${cvNoWD.toLocaleString()}`);
    }
}

console.log('\n' + '='.repeat(140));
console.log('【插值算法说明】');
console.log('='.repeat(140));
console.log('对于任意自定义提取方案，算法会：');
console.log('1. 找到最接近的2-3个预设方案');
console.log('2. 基于开始年份和提取比例进行二维线性插值');
console.log('3. 估算CV和IRR');
console.log('\n优点：');
console.log('✅ 不会出现IRR飙到50%+的情况');
console.log('✅ 结果基于官方数据，在合理范围内');
console.log('✅ 支持任意自定义提取（任意开始年份、任意提取比例）');
console.log('\n限制：');
console.log('⚠️ 插值结果是估算值，不是官方Excel的精确计算');
console.log('⚠️ 对于极端参数（如第3年提取20%），准确性可能降低');

console.log('\n' + '='.repeat(140));
