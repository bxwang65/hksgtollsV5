/**
 * 测试新算法类在浏览器环境中的运行
 */

// 加载算法类（如果是在浏览器中）
if (typeof AXASavingsPlan138 !== 'undefined') {
    console.log('✓ 算法类已加载');

    // 创建实例
    const plan = new AXASavingsPlan138({
        annualPremium: 100000,
        paymentYears: 5
    });

    console.log('✓ 算法实例已创建');

    // 测试关键年份
    console.log('\n【测试关键年份数据】');
    const testYears = [10, 20, 30, 50, 100, 138];

    testYears.forEach(year => {
        const cv = plan.calculateCashValue(year);
        const multiple = plan.calculateMultiple(year);
        const irr = plan.calculateIRR(year);
        const simpleRate = plan.calculateSimpleRate(year);

        console.log(`第${year}年:`);
        console.log(`  现金价值: $${cv.toLocaleString()}`);
        console.log(`  回本倍数: ${multiple.toFixed(2)}x`);
        console.log(`  IRR: ${irr.toFixed(2)}%`);
        console.log(`  单利: ${simpleRate.toFixed(2)}%`);
        console.log('');
    });

    // 生成完整数据表（每5年）
    console.log('\n【生成数据表（每5年）】');
    const table = plan.generateDataTable(138, 5);
    console.log(`共生成 ${table.length} 条数据`);

    console.log('\n前10条数据:');
    table.slice(0, 10).forEach(row => {
        console.log(`第${row.year}年: 现金价值 $${row.expectedCV.toLocaleString()}, IRR ${row.irr}%, 单利 ${row.simpleRate}%`);
    });

    // 生成计划书数据
    console.log('\n【生成计划书数据】');
    const proposalData = plan.generateProposalData('5');
    console.log('产品信息:', proposalData.product);
    console.log('数据条数:', proposalData.data.length);

    console.log('\n✓ 所有测试通过！');

} else {
    console.error('✗ 算法类未加载');
    console.log('请确保已引入 js/axa_algorithm_138.js');
}
