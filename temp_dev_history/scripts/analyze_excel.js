/**
 * AXA盛利II储蓄保险PDF（Excel版）分析工具
 * 用于分析ilovepdf.com转换后的Excel文件
 */

const fs = require('fs');
const path = require('path');

console.log('='.repeat(100));
console.log('📊 AXA盛利II储蓄保险Excel分析工具');
console.log('='.repeat(100));

console.log('\n【使用说明】');
console.log('1. 访问 https://www.ilovepdf.com/pdf_to_excel');
console.log('2. 上传盛利II儲蓄保險至尊.pdf');
console.log('3. 转换后下载Excel文件');
console.log('4. 将Excel文件放到当前目录，命名为：盛利II儲蓄保險至尊.xlsx');
console.log('5. 运行本工具：node analyze_excel.js');

console.log('\n【检查Excel文件】');
console.log('-'.repeat(100));

const excelPath = './盛利II儲蓄保險至尊.xlsx';

if (!fs.existsSync(excelPath)) {
    console.log('❌ 未找到Excel文件：' + excelPath);
    console.log('\n请先转换PDF文件！');
    console.log('\n快速步骤：');
    console.log('1. 打开 https://www.ilovepdf.com/pdf_to_excel');
    console.log('2. 上传 ~/Desktop/盛利II儲蓄保險至尊.pdf');
    console.log('3. 下载Excel到当前目录');
    process.exit(1);
}

console.log('✅ 找到Excel文件：' + excelPath);
console.log('文件大小：' + (fs.statSync(excelPath).size / 1024).toFixed(2) + ' KB');

console.log('\n【准备分析Excel】');
console.log('-'.repeat(100));
console.log('需要安装Excel读取库...');

console.log('\n请运行以下命令安装依赖：');
console.log('');
console.log('npm install xlsx');

console.log('\n然后创建分析脚本...');
console.log('');

const analysisScript = `
const XLSX = require('xlsx');
const path = require('path');

const excelPath = './盛利II儲蓄保險至尊.xlsx';
const workbook = XLSX.readFile(excelPath);

console.log('='.repeat(100));
console.log('📊 Excel文件分析报告');
console.log('='.repeat(100));

console.log('\\n【Sheet列表】');
console.log('-'.repeat(100));
workbook.SheetNames.forEach((name, index) => {
    const sheet = workbook.Sheets[name];
    const range = XLSX.utils.decode_range(sheet['!ref']);
    console.log(\`\${index + 1}. \${name}\`);
    console.log(\`   范围: \${sheet['!ref']}\`);
    console.log(\`   行数: \${range.e.r - range.s.r + 1}\`);
    console.log(\`   列数: \${range.e.c - range.s.c + 1}\`);
});

console.log('\\n【详细分析每个Sheet】');
console.log('-'.repeat(100));

workbook.SheetNames.forEach((name, index) => {
    console.log(\`\\n【Sheet \${index + 1}: \${name}】\`);
    console.log('-'.repeat(100));

    const sheet = workbook.Sheets[name];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    if (data.length === 0) {
        console.log('   (空表格)');
        return;
    }

    // 显示前5行
    console.log('   前5行数据：');
    data.slice(0, 5).forEach((row, i) => {
        console.log(\`   第\${i + 1}行: \${JSON.stringify(row)}\`);
    });

    // 分析列结构
    if (data.length > 0) {
        const headers = data[0];
        console.log(\`   列数: \${headers.length}\`);
        console.log('   列名:', headers.map(h => \`"\${h}"\`).join(', '));

        // 检测数据类型
        console.log('   数据示例:');
        if (data.length > 1) {
            const sampleRow = data[1];
            headers.forEach((header, i) => {
                const value = sampleRow[i];
                const type = value === undefined || value === null ? '空' :
                            typeof value === 'number' ? '数字' :
                            typeof value;
                console.log(\`      \${header}: \${value} (\${type})\`);
            });
        }
    }
});

console.log('\\n【保存分析结果】');
console.log('-'.repeat(100));

// 保存分析结果
const report = {
    sheets: workbook.SheetNames.map((name, index) => {
        const sheet = workbook.Sheets[name];
        const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        return {
            index: index + 1,
            name: name,
            range: sheet['!ref'],
            rowCount: data.length,
            columns: data.length > 0 ? data[0] : [],
            sampleData: data.slice(0, 3)
        };
    })
};

fs.writeFileSync('./excel_analysis_report.json', JSON.stringify(report, null, 2), 'utf8');
console.log('✅ 分析报告已保存到：excel_analysis_report.json');

console.log('\\n' + '='.repeat(100));
console.log('✅ 分析完成！');
console.log('='.repeat(100));
`;

// 保存分析脚本
fs.writeFileSync('./analyze_excel_detail.js', analysisScript, 'utf8');

console.log('✅ 分析脚本已创建：analyze_excel_detail.js');

console.log('\n【下一步】');
console.log('-'.repeat(100));
console.log('安装依赖后，运行：');
console.log('  node analyze_excel_detail.js');
console.log('');
console.log('这将生成详细的分析报告，包括：');
console.log('  - 每个Sheet的名称和用途');
console.log('  - 表格结构（行数、列数）');
console.log('  - 列名和数据类型');
console.log('  - 前5行数据样本');
