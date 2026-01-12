/**
 * 验证算法是否能复现官方Excel的IRR数据
 */

const fs = require('fs');
const vm = require('vm');

const code = fs.readFileSync('./js/axa_algorithm_with_promotion_v3.js', 'utf8');
const dataCode = fs.readFileSync('./js/axa_official_data_v5.js', 'utf8');

const context = {
    console: console, Math: Math, Array: Array, Object: Object,
    String: String, Number: Number, isNaN: isNaN, isFinite: isFinite, window: {}
};

vm.runInNewContext(dataCode, context);
vm.runInNewContext(code, context);
const Plan = context.window.AXASavingsPlanWithPromotionAndWithdrawal;

console.log('='.repeat(100));
console.log('验证算法 vs 官方Excel IRR数据');
console.log('='.repeat(100));

// 官方Excel数据（从excel_567_correct_columns.json）
const officialData = JSON.parse(fs.readFileSync('./excel_567_correct_columns.json', 'utf8'));

console.log('\n【567方案对比】总保费150,000（官方Excel基数1,500,000 ÷ 10）');
console.log('-'.repeat(100));
console.log('年份 | 官方IRR | 算法IRR | CV(官方) | CV(算法) | 差异');
console.log('-'.repeat(100));

for (const row of officialData) {
    if (row.year >= 10 && row.year <= 30 && row.year % 5 === 0) {
        // 创建测试方案（使用150,000总保费，与官方数据一致）
        const plan = new Plan({
            insuredAge: 0,
            annualPremium: 30000,
            paymentYears: 5,
            withdrawalParams: {
                enable: true,
                schemeType: '567'
            }
        });

        const cv = plan.calculateCashValue(row.year);
        const irr = plan.calculateIRR(row.year);

        // 官方数据（V5数据已基于150,000总保费，无需再调整）
        const officialCV = parseNum(row.cvWithWD);
        const officialIRR = row.irrWD;

        const cvDiff = Math.abs(cv - officialCV);
        const irrDiff = Math.abs(irr - parseFloat(officialIRR));

        console.log(`第${row.year}年 | ${(officialIRR || '-').toString().padStart(10)} | ${(irr ? irr.toFixed(2) + '%' : '-').padStart(10)} | ${officialCV.toLocaleString().padStart(12)} | ${cv.toLocaleString().padStart(12)} | CV差异:${cvDiff.toLocaleString()} IRR差异:${irrDiff < 0.1 ? '✅' : '❌'}`);
    }
}

function parseNum(val) {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    const cleaned = val.toString().replace(/,/g, '');
    return parseFloat(cleaned) || 0;
}

console.log('\n' + '='.repeat(100));
console.log('验证结果：');
console.log('如果CV差异很小（<5%）且IRR差异很小（<0.5%），说明算法正确！');
console.log('='.repeat(100));
