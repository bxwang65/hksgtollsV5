// Test script to verify display interval filtering logic

function testIntervalFiltering(maxYear = 30) {
    console.log('='.repeat(60));
    console.log('测试显示间隔筛选逻辑');
    console.log('='.repeat(60));

    const intervals = [1, 5, 10];

    intervals.forEach(interval => {
        console.log(`\n📊 interval = ${interval} (每${interval}年)`);
        console.log('-'.repeat(60));

        const filteredYears = [];
        for (let year = 1; year <= maxYear; year++) {
            // ✅ 修复后的逻辑
            if (year !== 1 && (year - 1) % interval !== 0) continue;
            filteredYears.push(year);
        }

        console.log(`显示的年份: [${filteredYears.join(', ')}]`);
        console.log(`总共显示: ${filteredYears.length} 年数据`);
        console.log(`前10年: ${filteredYears.filter(y => y <= 10).join(', ')}`);

        // 验证关键年份
        if (interval === 5) {
            console.log(`✅ 验证: 应显示年份 1, 6, 11...`);
            console.log(`   实际: ${filteredYears.slice(0, 5).join(', ')}`);
        } else if (interval === 10) {
            console.log(`✅ 验证: 应显示年份 1, 11, 21...`);
            console.log(`   实际: ${filteredYears.slice(0, 5).join(', ')}`);
        }
    });

    console.log('\n' + '='.repeat(60));
    console.log('对比修复前后的逻辑（interval = 5, maxYear = 20）');
    console.log('='.repeat(60));

    console.log('\n❌ 修复前的逻辑: if (year % interval !== 0 && year !== maxYear) continue;');
    const oldLogic = [];
    for (let year = 1; year <= 20; year++) {
        if (year % 5 !== 0 && year !== 20) continue;
        oldLogic.push(year);
    }
    console.log(`显示的年份: [${oldLogic.join(', ')}]`);
    console.log(`问题: 第1年不显示！`);

    console.log('\n✅ 修复后的逻辑: if (year !== 1 && (year - 1) % interval !== 0) continue;');
    const newLogic = [];
    for (let year = 1; year <= 20; year++) {
        if (year !== 1 && (year - 1) % 5 !== 0) continue;
        newLogic.push(year);
    }
    console.log(`显示的年份: [${newLogic.join(', ')}]`);
    console.log(`正确: 第1年始终显示！`);
}

// 运行测试
testIntervalFiltering();
