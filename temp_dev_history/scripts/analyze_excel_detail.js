/**
 * AXA盛利II储蓄保险Excel详细分析工具
 * 用于分析ilovepdf.com转换后的Excel文件
 */

const XLSX = require('xlsx');
const fs = require('fs');

console.log('='.repeat(120));
console.log('📊 AXA盛利II储蓄保险Excel详细分析工具');
console.log('='.repeat(120));

const excelPath = './盛利II儲蓄保險至尊.xlsx';

// 检查文件是否存在
if (!fs.existsSync(excelPath)) {
    console.log('\n❌ 未找到Excel文件：' + excelPath);
    console.log('\n请先转换PDF文件！');
    console.log('\n📝 转换步骤：');
    console.log('   1. 已打开ilovepdf.com网站');
    console.log('   2. 拖入PDF文件：~/Desktop/盛利II儲蓄保險至尊.pdf');
    console.log('   3. 点击转换按钮');
    console.log('   4. 下载Excel文件到当前目录');
    console.log('   5. 命名为：盛利II儲蓄保險至尊.xlsx');
    console.log('   6. 重新运行此脚本');
    console.log('\n💡 提示：转换完成后，将Excel文件移动到：');
    console.log('   ' + __dirname);
    console.log('   或者在当前目录运行：');
    console.log('   mv ~/Desktop/盛利II儲蓄保險至尊.xlsx ./盛利II儲蓄保險至尊.xlsx');
    process.exit(1);
}

try {
    const workbook = XLSX.readFile(excelPath);

    console.log('\n✅ 成功读取Excel文件');
    console.log('文件大小：' + (fs.statSync(excelPath).size / 1024).toFixed(2) + ' KB');

    console.log('\n' + '='.repeat(120));
    console.log('📋 Excel文件结构分析');
    console.log('='.repeat(120));

    // 分析每个Sheet
    const analysis = [];

    workbook.SheetNames.forEach((sheetName, index) => {
        console.log(`\n【Sheet ${index + 1}: ${sheetName}】`);
        console.log('-'.repeat(120));

        const sheet = workbook.Sheets[sheetName];
        const range = XLSX.utils.decode_range(sheet['!ref']);

        // 读取数据
        const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null });

        if (data.length === 0) {
            console.log('   ⚠️  空表格');
            return;
        }

        console.log(`   📊 数据范围: ${sheet['!ref']}`);
        console.log(`   📏 行数: ${range.e.r - range.s.r + 1}`);
        console.log(`   📐 列数: ${range.e.c - range.s.c + 1}`);

        // 显示前10行数据
        console.log('\n   前10行数据：');
        console.log('   ' + '-'.repeat(116));

        data.slice(0, Math.min(10, data.length)).forEach((row, i) => {
            const rowText = JSON.stringify(row);
            console.log(`   第${(i + 1).toString().padStart(2)}行: ${rowText.substring(0, 113)}${rowText.length > 113 ? '...' : ''}`);
        });

        // 分析列结构
        if (data.length > 0) {
            const headers = data[0];
            console.log(`\n   📌 列结构（共${headers.length}列）：`);

            headers.forEach((header, colIndex) => {
                const colLetter = String.fromCharCode(65 + colIndex);
                console.log(`      ${colLetter}列: "${header || '(空)'}"`);
            });

            // 数据类型分析
            console.log('\n   🔍 数据类型分析（基于第2行）：');
            if (data.length > 1) {
                const sampleRow = data[1];
                headers.forEach((header, colIndex) => {
                    const value = sampleRow[colIndex];
                    let type = '空';
                    let example = '';

                    if (value !== undefined && value !== null) {
                        if (typeof value === 'number') {
                            type = '数字';
                            example = value.toLocaleString();
                        } else if (typeof value === 'string') {
                            type = '文本';
                            example = value.length > 20 ? value.substring(0, 20) + '...' : value;
                        }
                    }

                    console.log(`      ${header}: ${type.padEnd(6)} 示例: ${example}`);
                });
            }

            // 统计信息
            console.log('\n   📈 统计信息：');
            console.log(`      总行数: ${data.length}`);

            // 查找关键数据模式
            let hasYear = 0;
            let hasAge = 0;
            let hasCV = 0;
            let hasIRR = 0;
            let hasWithdrawal = 0;

            data.slice(0, 20).forEach(row => {
                row.forEach(cell => {
                    if (typeof cell === 'string') {
                        if (/第?\d+[年岁]/.test(cell)) hasYear++;
                        if (/\d+%/.test(cell)) hasIRR++;
                        if (/年?\s*\d/.test(cell)) hasWithdrawal++;
                    } else if (typeof cell === 'number') {
                        if (cell > 1000 && cell < 10000000) hasCV++;
                    }
                });
            });

            console.log(`      包含年份数据: ${hasYear > 0 ? '✅' : '❌'}`);
            console.log(`      包含年龄数据: ${hasAge > 0 ? '✅' : '❌'}`);
            console.log(`      包含现金价值: ${hasCV > 0 ? '✅' : '❌'}`);
            console.log(`      包含IRR: ${hasIRR > 0 ? '✅' : '❌'}`);
            console.log(`      包含提取金额: ${hasWithdrawal > 0 ? '✅' : '❌'}`);

            // 判断Sheet类型
            let sheetType = '未知';
            if (hasWithdrawal > 0) {
                sheetType = '✅ 提取方案数据';
            } else if (hasCV > 0 && hasIRR > 0) {
                sheetType = '✅ 不提取方案数据';
            }

            console.log(`\n   🎯 Sheet类型: ${sheetType}`);
        }

        // 保存分析数据
        analysis.push({
            index: index + 1,
            name: sheetName,
            range: sheet['!ref'],
            rowCount: data.length,
            colCount: range.e.c - range.s.c + 1,
            columns: data.length > 0 ? data[0] : [],
            sampleData: data.slice(0, 5),
            type: sheetType
        });
    });

    // 保存完整分析报告
    console.log('\n' + '='.repeat(120));
    console.log('💾 保存分析报告');
    console.log('='.repeat(120));

    const report = {
        fileName: excelPath,
        fileSize: fs.statSync(excelPath).size,
        sheetCount: workbook.SheetNames.length,
        sheetNames: workbook.SheetNames,
        analysis: analysis,
        generatedAt: new Date().toISOString()
    };

    fs.writeFileSync('./excel_analysis_report.json', JSON.stringify(report, null, 2), 'utf8');
    console.log('✅ 完整报告已保存：excel_analysis_report.json');

    // 保存人类可读的报告
    const readableReport = generateReadableReport(report);
    fs.writeFileSync('./excel_analysis_readable.txt', readableReport, 'utf8');
    console.log('✅ 可读报告已保存：excel_analysis_readable.txt');

    console.log('\n' + '='.repeat(120));
    console.log('🎉 分析完成！');
    console.log('='.repeat(120));

    console.log('\n【下一步】');
    console.log('-'.repeat(120));
    console.log('查看详细报告：');
    console.log('  cat excel_analysis_readable.txt');
    console.log('');
    console.log('基于分析结果，我将：');
    console.log('  1. 设计OCR解析规则');
    console.log('  2. 创建自动识别工具');
    console.log('  3. 集成到计划书生成器');

} catch (error) {
    console.error('\n❌ 分析失败：', error.message);
    console.error('\n可能的原因：');
    console.error('  1. Excel文件损坏或不完整');
    console.error('  2. Excel格式不兼容');
    console.error('  3. 文件正在被其他程序占用');
    console.error('\n建议：');
    console.error('  - 重新转换PDF文件');
    console.error('  - 确保Excel文件已完全下载');
    console.error('  - 关闭Excel后重试');
    process.exit(1);
}

function generateReadableReport(report) {
    let output = '';
    output += '='.repeat(120) + '\n';
    output += '📊 AXA盛利II储蓄保险Excel分析报告\n';
    output += '='.repeat(120) + '\n';
    output += `文件名: ${report.fileName}\n`;
    output += `文件大小: ${(report.fileSize / 1024).toFixed(2)} KB\n`;
    output += `Sheet数量: ${report.sheetCount}\n`;
    output += `分析时间: ${report.generatedAt}\n`;

    report.analysis.forEach(sheet => {
        output += '\n' + '-'.repeat(120) + '\n';
        output += `【Sheet ${sheet.index}: ${sheet.name}】\n`;
        output += `类型: ${sheet.type}\n`;
        output += `数据范围: ${sheet.range}\n`;
        output += `行数: ${sheet.rowCount}, 列数: ${sheet.colCount}\n`;

        if (sheet.columns && sheet.columns.length > 0) {
            output += `\n列名:\n`;
            sheet.columns.forEach((col, i) => {
                output += `  ${String.fromCharCode(65 + i)}列: ${col}\n`;
            });
        }

        output += `\n前5行数据:\n`;
        sheet.sampleData.forEach((row, i) => {
            output += `  第${i + 1}行: ${JSON.stringify(row)}\n`;
        });
    });

    return output;
}
