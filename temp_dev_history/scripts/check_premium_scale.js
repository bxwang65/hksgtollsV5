/**
 * 检查友商截图的保费规模
 */

const fs = require('fs');

// 友商截图显示第19年CV = 361,764
const competitorYear19 = 361764;

// 官方数据（150,000总保费）
const officialData = JSON.parse(fs.readFileSync('./all_withdrawal_schemes_official.json', 'utf8'));
const official52016_y19 = officialData['52016'].cash_value['19'].total;

console.log('友商截图数据：');
console.log(`  52016方案第19年CV: ${competitorYear19.toLocaleString()}`);

console.log('\n官方数据（150,000总保费）：');
console.log(`  52016方案第19年CV: ${official52016_y19.toLocaleString()}`);

// 推算友商使用的保费规模
const ratio = competitorYear19 / official52016_y19;
const estimatedPremium = 150000 * ratio;

console.log('\n推算友商保费规模：');
console.log(`  比例: ${(ratio * 100).toFixed(2)}%`);
console.log(`  推算总保费: ${estimatedPremium.toLocaleString()}`);

// 如果是30,000年缴，5年缴费 = 150,000
// 如果是50,000年缴，5年缴费 = 250,000
// 如果是100,000年缴，5年缴费 = 500,000

console.log('\n可能的缴费方案：');
console.log(`  30,000/年 × 5年 = 150,000 (官方基准)`);
console.log(`  50,000/年 × 5年 = 250,000`);
console.log(`  100,000/年 × 5年 = 500,000`);

// 计算您的系统输出的261,819对应的保费
const myYear19 = 261819;
const myRatio = myYear19 / official52016_y19;
const myPremium = 150000 * myRatio;

console.log('\n\n您的系统输出：');
console.log(`  52016方案第19年CV: ${myYear19.toLocaleString()}`);
console.log(`  比例: ${(myRatio * 100).toFixed(2)}%`);
console.log(`  对应总保费: ${myPremium.toLocaleString()}`);
console.log(`  可能是: ${(myPremium / 5).toLocaleString()}/年 × 5年`);
