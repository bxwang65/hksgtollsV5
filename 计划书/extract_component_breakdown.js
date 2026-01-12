/**
 * 从截图4提取的保证现价、增额红利、终期红利数据
 * 分析各组成部分的算法
 */

console.log('='.repeat(90));
console.log('分析保证现价、增额红利、终期红利的算法结构');
console.log('='.repeat(90));

const annualPremium = 100000;
const paymentYears = 5;
const totalPremium = 500000;

// 从截图4中可见的数据（需要仔细读取）
// 退保现金价值总额 = 保证现价 + 增额红利 + 终期红利

// 已知的退保现金价值总额
const totalCV = {
    10: 660340,
    11: 707620,
    12: 761528,
    13: 813044,
    14: 873380,
    15: 946640,
    16: 1010724,
    17: 1082484,
    18: 1148080,
    19: 1260900,
    20: 1387972,
    21: 1480752,
    22: 1579712,
    23: 1686388,
    24: 1800160,
    25: 1947556,
    26: 2093060,
    30: 2925600,
    40: 5491428,
    50: 10307016,
    60: 19344028,
    70: 36306844,
    80: 68141888,
    90: 127891896,
    100: 240032908,
    110: 450503712,
    120: 845522696,
    130: 1586908952,
    138: 2625993744
};

console.log('\n【从截图4需要提取的数据】');
console.log('请帮我读取截图4中各年份的三个组成部分：');
console.log('\n格式示例：');
console.log('  第10年: 保证=XXX, 增额红利=XXX, 终期红利=XXX');
console.log('  第20年: 保证=XXX, 增额红利=XXX, 终期红利=XXX');
console.log('  第30年: 保证=XXX, 增额红利=XXX, 终期红利=XXX');

console.log('\n' + '='.repeat(90));
console.log('英式分红的特点：');
console.log('='.repeat(90));
console.log('1. 保证现价：固定增长，通常很保守');
console.log('2. 增额红利：每年宣布，一旦宣布即成为保证部分');
console.log('3. 终期红利：只在退保/理赔时支付，不确定性最大');

console.log('\n从截图可见的规律：');
console.log('- 保证现价占比逐年下降');
console.log('- 非保证部分（增额+终期）占比逐年上升');
console.log('- 长期持有时，终期红利成为主要组成部分');

console.log('\n' + '='.repeat(90));
console.log('算法推断：');
console.log('='.repeat(90));

// 推测保证现价算法（通常非常保守）
console.log('\n保证现价算法推测：');
console.log('  - 类似年金现值计算');
console.log('  - 增长率约 1-2% (非常保守)');
console.log('  - 第10年可能约为总保费的 80-90%');

// 推测增额红利算法
console.log('\n增额红利算法推测：');
console.log('  - 每年按账户价值的一定比例发放');
console.log('  - 增额红利率约 3-5%');
console.log('  - 累积的增额红利也会参与后续分红');

// 推测终期红利算法
console.log('\n终期红利算法推测：');
console.log('  - 根据持有时间调整');
console.log('  - 持有越久，终期红利比例越高');
console.log('  - 可能采用"平滑收益"机制');

console.log('\n' + '='.repeat(90));
console.log('等待用户从截图4提供具体的组成部分数据...');
console.log('='.repeat(90));

module.exports = {
    totalCV,
    policyInfo: { age: 0, annualPremium: 100000, paymentYears: 5, totalPremium: 500000 }
};
