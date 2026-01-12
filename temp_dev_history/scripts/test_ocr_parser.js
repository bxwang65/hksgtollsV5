/**
 * OCR解析器测试
 */

const fs = require('fs');
const code = fs.readFileSync('./js/ocr_parser.js', 'utf8');

// 在Node.js环境中执行代码并提取类
eval(code);

const OCRProposalParser = global.OCRProposalParser;

console.log('='.repeat(100));
console.log('OCR解析器测试');
console.log('='.repeat(100));

// 测试1: 模拟识别出的文本（格式1）
const testText1 = `
第10年 现金价值 198,102 IRR 3.52%
第15年 现金价值 283,992 IRR 4.89%
第20年 现金价值 416,392 IRR 5.69%
第25年 现金价值 584,267 IRR 6.07%
第30年 现金价值 877,680 IRR 6.50%
`;

console.log('\n【测试1】格式1：年份数据在同一行');
console.log('-'.repeat(100));
const result1 = OCRProposalParser.parseOCRText(testText1);
if (result1) {
    console.log(OCRProposalParser.formatForDisplay(result1));
    console.log('✅ 解析成功');
} else {
    console.log('❌ 解析失败');
}

// 测试2: 模拟识别出的文本（格式2）
const testText2 = `
Year 10: $198,102 IRR 3.52%
Year 15: $283,992 IRR 4.89%
Year 20: $416,392 IRR 5.69%
Year 25: $584,267 IRR 6.07%
Year 30: $877,680 IRR 6.50%
`;

console.log('\n【测试2】格式2：英文格式');
console.log('-'.repeat(100));
const result2 = OCRProposalParser.parseOCRText(testText2);
if (result2) {
    console.log(OCRProposalParser.formatForDisplay(result2));
    console.log('✅ 解析成功');
} else {
    console.log('❌ 解析失败');
}

// 测试3: 模拟识别出的文本（格式3）
const testText3 = `
10 | 198,102 | 3.52
15 | 283,992 | 4.89
20 | 416,392 | 5.69
25 | 584,267 | 6.07
30 | 877,680 | 6.50
`;

console.log('\n【测试3】格式3：管道符分隔');
console.log('-'.repeat(100));
const result3 = OCRProposalParser.parseOCRText(testText3);
if (result3) {
    console.log(OCRProposalParser.formatForDisplay(result3));
    console.log('✅ 解析成功');
} else {
    console.log('❌ 解析失败');
}

// 测试4: 模拟识别出的文本（格式4 - 跨行）
const testText4 = `
第10年
现金价值: 198,102
IRR: 3.52%

第15年
现金价值: 283,992
IRR: 4.89%

第20年
现金价值: 416,392
IRR: 5.69%
`;

console.log('\n【测试4】格式4：跨行格式');
console.log('-'.repeat(100));
const result4 = OCRProposalParser.parseOCRText(testText4);
if (result4) {
    console.log(OCRProposalParser.formatForDisplay(result4));
    console.log('✅ 解析成功');
} else {
    console.log('❌ 解析失败');
}

console.log('\n' + '='.repeat(100));
console.log('测试完成');
console.log('='.repeat(100));
