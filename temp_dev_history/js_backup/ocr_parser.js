/**
 * OCR数据解析器
 * 用于解析保险公司计划书的OCR识别结果
 */

class OCRProposalParser {
    /**
     * 解析OCR文本，提取年度数据
     * @param {string} ocrText - OCR识别的文本
     * @returns {object|null} - 解析后的数据对象
     */
    static parseOCRText(ocrText) {
        if (!ocrText || ocrText.trim().length === 0) {
            return null;
        }

        const lines = ocrText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        const result = {
            product: '',
            annualPremium: 0,
            paymentYears: 0,
            withdrawalInfo: null,
            yearlyData: []
        };

        // 模式1: 尝试识别表格格式（多列）
        const tableData = this.tryParseTable(lines);
        if (tableData && tableData.length > 0) {
            result.yearlyData = tableData;
            this.extractMetadata(lines, result);
            return result;
        }

        // 模式2: 尝试识别文本格式（逐行）
        const textData = this.tryParseTextLines(lines);
        if (textData && textData.length > 0) {
            result.yearlyData = textData;
            this.extractMetadata(lines, result);
            return result;
        }

        return null;
    }

    /**
     * 尝试解析表格格式
     */
    static tryParseTable(lines) {
        const data = [];

        for (const line of lines) {
            // 匹配包含年份的行
            // 支持多种格式：
            // "第10年 198,102 3.52%"
            // "Year 10: $198,102 IRR 3.52%"
            // "10 | 198,102 | 3.52%"

            const row = this.parseTableRow(line);
            if (row) {
                data.push(row);
            }
        }

        return data.length > 0 ? data : null;
    }

    /**
     * 解析单行表格数据
     */
    static parseTableRow(line) {
        // 移除多余空格
        line = line.replace(/\s+/g, ' ').trim();

        // 尝试多种匹配模式
        const patterns = [
            // 模式1: "第10年 198,102 3.52%"
            /第?(\d+)[年\s].*?(\d[\d,]+).*?(\d+\.?\d*)%/,
            // 模式2: "Year 10: 198,102 IRR 3.52%"
            /(?:Year|年)\s*(\d+).*?(\d[\d,]+).*?(?:IRR|irr).*?(\d+\.?\d*)/,
            // 模式3: "10 | 198,102 | 3.52"
            /^(\d+)\s*\|\s*(\d[\d,]+)\s*\|\s*(\d+\.?\d*)/,
            // 模式4: "10 198102 3.52" (无分隔符，靠位置)
            /^(\d{2})\s+(\d{5,})\s+(\d+\.?\d*)/
        ];

        for (const pattern of patterns) {
            const match = line.match(pattern);
            if (match) {
                const year = parseInt(match[1]);
                const cv = parseInt(match[2].replace(/,/g, ''));
                const irr = parseFloat(match[3]);

                // 验证数据合理性
                if (year >= 1 && year <= 138 && cv >= 0 && irr >= 0 && irr <= 20) {
                    return { year, cv, irr };
                }
            }
        }

        return null;
    }

    /**
     * 尝试解析文本格式（跨多行）
     */
    static tryParseTextLines(lines) {
        const data = [];
        let currentYear = null;
        let currentCV = null;
        let currentIRR = null;

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];

            // 识别年份
            const yearMatch = line.match(/第?(\d+)[年\s]/);
            if (yearMatch) {
                currentYear = parseInt(yearMatch[1]);
            }

            // 识别现金价值
            const cvMatch = line.match(/(?:现金价值|退保价值|CV|Cash Value)[:\s]*(\d[\d,]+)/);
            if (cvMatch) {
                currentCV = parseInt(cvMatch[1].replace(/,/g, ''));
            }

            // 识别IRR
            const irrMatch = line.match(/(?:IRR|irr|内部回报率)[:\s]*(\d+\.?\d*)%?/);
            if (irrMatch) {
                currentIRR = parseFloat(irrMatch[1]);
            }

            // 当收集到完整数据时，保存
            if (currentYear && currentCV !== null && currentIRR !== null) {
                // 验证数据合理性
                if (currentYear >= 1 && currentYear <= 138 && currentCV >= 0 && currentIRR >= 0 && currentIRR <= 20) {
                    data.push({
                        year: currentYear,
                        cv: currentCV,
                        irr: currentIRR
                    });
                }

                // 重置
                currentYear = null;
                currentCV = null;
                currentIRR = null;
            }
        }

        return data.length > 0 ? data : null;
    }

    /**
     * 提取元数据（产品名称、保费等）
     */
    static extractMetadata(lines, result) {
        for (const line of lines) {
            // 识别产品名称
            if (line.includes('AXA') || line.includes('安盛') || line.includes('盛利')) {
                result.product = line.substring(0, 50);
            }

            // 识别年缴保费
            const premiumMatch = line.match(/(?:年缴|Annual Premium)[:\s]*\$?(\d[\d,]+)/);
            if (premiumMatch) {
                result.annualPremium = parseInt(premiumMatch[1].replace(/,/g, ''));
            }

            // 识别缴费年限
            const yearsMatch = line.match(/(?:缴费期|Payment Period)[:\s]*(\d+)\s*年/);
            if (yearsMatch) {
                result.paymentYears = parseInt(yearsMatch[1]);
            }
        }
    }

    /**
     * 验证解析结果
     */
    static validateData(data) {
        if (!data || !data.yearlyData || data.yearlyData.length === 0) {
            return false;
        }

        // 检查是否有合理的年份数据
        const years = data.yearlyData.map(d => d.year);
        const minYear = Math.min(...years);
        const maxYear = Math.max(...years);

        if (minYear < 1 || maxYear > 138) {
            return false;
        }

        // 检查CV是否合理递增
        for (let i = 1; i < data.yearlyData.length; i++) {
            if (data.yearlyData[i].cv < data.yearlyData[i-1].cv * 0.5) {
                // CV不应该突然大幅下降（除非提取）
                // 但这里我们暂时不做严格检查，因为可能有提取
            }
        }

        return true;
    }

    /**
     * 格式化数据用于显示
     */
    static formatForDisplay(data) {
        if (!data) return '';

        let output = `产品: ${data.product || '未知'}\n`;
        output += `年缴保费: ${data.annualPremium?.toLocaleString() || '未知'}\n`;
        output += `缴费年限: ${data.paymentYears || '未知'}年\n`;
        output += '\n年度数据:\n';
        output += '─────┬──────────────┬─────────\n';
        output += ' 年份 │   现金价值   │   IRR   \n';
        output += '─────┼──────────────┼─────────\n';

        data.yearlyData.forEach(row => {
            output += `第${String(row.year).padStart(3)}年│ ${row.cv.toLocaleString().padStart(12)} │ ${row.irr.toFixed(2).padStart(7)}%\n`;
        });

        return output;
    }
}

// 导出到全局（用于浏览器环境）
if (typeof window !== 'undefined') {
    window.OCRProposalParser = OCRProposalParser;
}

// 导出到Node.js模块（用于测试）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OCRProposalParser;
}
