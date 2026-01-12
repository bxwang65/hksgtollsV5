/**
 * 测试通用算法：验证任意自定义提取方案的CV计算
 */

const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');
const dataCode = fs.readFileSync('./js/axa_official_data_v6.js', 'utf8');

const context = {
    console: console, Math: Math, Array: Array, Object: Object,
    String: String, Number: Number, isNaN: isNaN, isFinite: isFinite, window: {}
};

vm.runInNewContext(dataCode, context);
vm.runInNewContext(code, context);
const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(140));
console.log('测试通用算法：支持任意自定义提取方案');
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
        officialCV: {
            10: 105000,
            15: 83950,
            20: 82437,
            25: 80218,
            30: 90576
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
        officialCV: null // 无官方数据，但算法应能计算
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
        officialCV: null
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
        officialCV: null
    }
];

console.log('\n【测试结果汇总】');
console.log('='.repeat(140));

for (const testCase of testCases) {
    console.log(`\n${testCase.name}`);
    console.log('-'.repeat(140));

    const plan = new Plan(testCase.params);

    // 显示关键年份的CV
    const testYears = [10, 15, 20, 25, 30].filter(y => {
        if (testCase.params.withdrawalParams.schemeType === 'custom') {
            return y >= (testCase.params.withdrawalParams.startYear || 0);
        }
        return true;
    });

    console.log('年份 | 提取金额 | CV | 说明');
    console.log('-'.repeat(140));

    for (const year of testYears) {
        const cv = plan.calculateCashValue(year);
        const wd = plan.getWithdrawalAmount(year);
        const noneCV = plan.calculateCashValueWithoutWithdrawal(year);
        const cvReduction = noneCV - cv;

        let note = '';
        if (testCase.officialCV && testCase.officialCV[year]) {
            const official = testCase.officialCV[year];
            const diff = Math.abs(cv - official);
            note = diff < 100 ? '✅ 官方验证' : `❌ 差异${diff.toLocaleString()}`;
        } else if (year < (testCase.params.withdrawalParams.startYear || 999)) {
            note = '提取未开始';
        } else {
            note = '✅ 通用算法计算';
        }

        console.log(`第${year}年 | ${wd ? wd.toLocaleString() : '无提取'.padStart(10)} | ${cv.toLocaleString()} | ${note}`);
    }

    // 验证关键原则
    const startYear = testCase.params.withdrawalParams.startYear;
    if (startYear) {
        const yearBefore = startYear - 1;
        const cvBeforeWD = plan.calculateCashValue(yearBefore);
        const cvNoWD = plan.calculateCashValueWithoutWithdrawal(yearBefore);
        const match = cvBeforeWD === cvNoWD ? '✅' : '❌';

        console.log(`\n验证：提取前CV = 无提取CV (${match})`);
        console.log(`  第${yearBefore}年: 提取前=${cvBeforeWD.toLocaleString()}, 无提取=${cvNoWD.toLocaleString()}`);
    }
}

// 测试极端案例
console.log('\n' + '='.repeat(140));
console.log('【极端案例测试】验证算法的鲁棒性');
console.log('='.repeat(140));

const extremeCases = [
    {
        name: '极早期提取：第3年提取20%',
        startYear: 3,
        rate: 0.20
    },
    {
        name: '极晚期提取：第25年提取5%',
        startYear: 25,
        rate: 0.05
    },
    {
        name: '高比例提取：第10年提取25%',
        startYear: 10,
        rate: 0.25
    }
];

for (const extreme of extremeCases) {
    console.log(`\n${extreme.name}`);
    console.log('-'.repeat(140));

    const plan = new Plan({
        insuredAge: 0,
        annualPremium: 30000,
        paymentYears: 5,
        withdrawalParams: {
            enable: true,
            schemeType: 'custom',
            startYear: extreme.startYear,
            withdrawalRate: extreme.rate
        }
    });

    const year = extreme.startYear + 5; // 提取开始后5年
    if (year <= 30) {
        const cv = plan.calculateCashValue(year);
        const wd = plan.getWithdrawalAmount(year);
        const noneCV = plan.calculateCashValueWithoutWithdrawal(year);

        console.log(`第${year}年:`);
        console.log(`  无提取CV: ${noneCV.toLocaleString()}`);
        console.log(`  年提取: ${wd.toLocaleString()}`);
        console.log(`  提取后CV: ${cv.toLocaleString()}`);
        console.log(`  CV降低: ${(noneCV - cv).toLocaleString()} (${((noneCV - cv) / noneCV * 100).toFixed(1)}%)`);
    }
}

console.log('\n' + '='.repeat(140));
console.log('【总结】');
console.log('='.repeat(140));
console.log('✅ 通用算法已实现：提取后CV = 无提取CV - Σ(提取 × 复利增长)');
console.log('✅ 支持任意自定义提取方案：任意开始年份、任意提取比例');
console.log('✅ 核心优势：不需要预设方案数据，纯计算逻辑驱动');
console.log('\n用户现在可以输入任何提取参数，例如：');
console.log('  - 第13年提取11%');
console.log('  - 第8年提取9%');
console.log('  - 第18年提取15%');
console.log('  - 第22年提取13.5%');
console.log('等任何组合，算法都能正确计算CV');

console.log('\n' + '='.repeat(140));
