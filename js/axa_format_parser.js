/**
 * AXA盛利II储蓄保险专用OCR解析器
 * 基于官方PDF格式分析，精准提取数据
 *
 * 格式特征：
 * - 不提取页面：显示完整的保单年度、已缴保费、现金价值、身故保险赔偿
 * - 提取页面：额外显示提取款项、提取后名义金额、提取后退保发还金额
 */

class AXAFormatParser {
    /**
     * 识别是否为AXA盛利产品
     */
    static identifyProduct(ocrText) {
        const axaKeywords = [
            '盛X II 儲蓄保險',
            '盛利II儲蓄保險',
            '盛X II',
            '儲蓄保險 – 至尊'
        ];

        return axaKeywords.some(keyword => ocrText.includes(keyword));
    }

    /**
     * 识别页面类型
     * @returns 'non-withdrawal' | 'withdrawal' | 'unknown'
     */
    static identifyPageType(ocrText) {
        // 检查是否有提取款项相关列
        const withdrawalIndicators = [
            '提取款項',
            '提取款項後之',
            '名義金額'
        ];

        const hasWithdrawal = withdrawalIndicators.some(indicator => ocrText.includes(indicator));

        if (hasWithdrawal) {
            return 'withdrawal';
        }

        // 检查是否有不提取的关键词
        const nonWithdrawalIndicators = [
            '沒有行使保單選項',
            '退保發還金額',
            '身故保險賠償'
        ];

        const hasNonWithdrawal = nonWithdrawalIndicators.some(indicator => ocrText.includes(indicator));

        if (hasNonWithdrawal) {
            return 'non-withdrawal';
        }

        return 'unknown';
    }

    /**
     * 解析OCR文本
     */
    static parse(ocrText) {
        // 识别产品
        if (!this.identifyProduct(ocrText)) {
            return {
                success: false,
                error: '非AXA盛利产品格式'
            };
        }

        // 识别页面类型
        const pageType = this.identifyPageType(ocrText);

        if (pageType === 'non-withdrawal') {
            return this.parseNonWithdrawal(ocrText);
        } else if (pageType === 'withdrawal') {
            return this.parseWithdrawal(ocrText);
        } else {
            return {
                success: false,
                error: '无法识别页面类型'
            };
        }
    }

    /**
     * 解析不提取数据
     */
    static parseNonWithdrawal(ocrText) {
        try {
            const lines = ocrText.split('\n').filter(line => line.trim());

            // 找到数据开始行（通常在表头之后）
            const dataStartIndex = this.findDataStartIndex(lines, 'non-withdrawal');

            // 提取年度数据
            const yearlyData = [];

            for (let i = dataStartIndex; i < lines.length; i++) {
                const line = lines[i].trim();

                // 跳过非数据行
                if (!this.isDataRow(line)) {
                    continue;
                }

                // 尝试解析单年数据
                const yearData = this.parseNonWithdrawalLine(line);
                if (yearData) {
                    yearlyData.push(yearData);
                }
            }

            return {
                success: true,
                type: 'non-withdrawal',
                data: yearlyData
            };
        } catch (error) {
            return {
                success: false,
                error: `解析失败: ${error.message}`
            };
        }
    }

    /**
     * 解析提取数据
     */
    static parseWithdrawal(ocrText) {
        try {
            const lines = ocrText.split('\n').filter(line => line.trim());

            // 找到数据开始行
            const dataStartIndex = this.findDataStartIndex(lines, 'withdrawal');

            // 提取年度数据
            const yearlyData = [];

            for (let i = dataStartIndex; i < lines.length; i++) {
                const line = lines[i].trim();

                // 跳过非数据行
                if (!this.isDataRow(line)) {
                    continue;
                }

                // 尝试解析单年数据
                const yearData = this.parseWithdrawalLine(line);
                if (yearData) {
                    yearlyData.push(yearData);
                }
            }

            // 识别提取方案
            const scheme = this.identifyWithdrawalScheme(yearlyData);

            return {
                success: true,
                type: 'withdrawal',
                scheme: scheme,
                data: yearlyData
            };
        } catch (error) {
            return {
                success: false,
                error: `解析失败: ${error.message}`
            };
        }
    }

    /**
     * 解析不提取单行数据
     * 格式: 年度 已缴保费 现金价值总额 身故保险总额
     * 例如: "10 350,000 462,238 832,538"
     */
    static parseNonWithdrawalLine(line) {
        // 提取数字
        const numbers = line.match(/(\d{1,3}[,，]?\d{3}|\d+)/g);

        if (!numbers || numbers.length < 4) {
            return null;
        }

        // 清洗数字（去除逗号）
        const cleanNumbers = numbers.map(n => parseInt(n.replace(/[,，]/g, ''), 10));

        // 第一个数字是年份
        const year = cleanNumbers[0];

        // 验证年份范围
        if (year < 1 || year > 138) {
            return null;
        }

        return {
            year: year,
            premium: cleanNumbers[1],
            cashValue: cleanNumbers[cleanNumbers.length - 2], // 倒数第二个
            deathBenefit: cleanNumbers[cleanNumbers.length - 1] // 最后一个
        };
    }

    /**
     * 解析提取单行数据
     * 格式: 年度 已缴保费 提取金额 现金价值总额
     * 例如: "15 350,000 50,000 662,648"
     */
    static parseWithdrawalLine(line) {
        // 提取数字
        const numbers = line.match(/(\d{1,3}[,，]?\d{3}|\d+)/g);

        if (!numbers || numbers.length < 3) {
            return null;
        }

        // 清洗数字
        const cleanNumbers = numbers.map(n => parseInt(n.replace(/[,，]/g, ''), 10));

        // 第一个数字是年份
        const year = cleanNumbers[0];

        // 验证年份范围
        if (year < 1 || year > 138) {
            return null;
        }

        // 解析数据
        const result = {
            year: year,
            premium: cleanNumbers[1]
        };

        // 检查是否有提取金额（通常是较小的数字）
        if (cleanNumbers.length >= 4) {
            // 提取金额通常在1万-10万之间
            const potentialWithdrawals = cleanNumbers.slice(2, -1).filter(n => n >= 10000 && n <= 100000);
            if (potentialWithdrawals.length > 0) {
                result.withdrawal = potentialWithdrawals[0];
            }
        }

        // 最后一个数字是现金价值
        result.cashValue = cleanNumbers[cleanNumbers.length - 1];

        return result;
    }

    /**
     * 识别提取方案
     */
    static identifyWithdrawalScheme(yearlyData) {
        if (!yearlyData || yearlyData.length === 0) {
            return 'unknown';
        }

        // 统计提取模式
        const withdrawalYears = yearlyData.filter(d => d.withdrawal && d.withdrawal > 0);

        if (withdrawalYears.length === 0) {
            return 'none';
        }

        // 获取提取年份和金额
        const firstWithdrawalYear = Math.min(...withdrawalYears.map(d => d.year));
        const withdrawalAmount = withdrawalYears[0].withdrawal;

        // 分析提取模式
        const totalWithdrawalYears = withdrawalYears.length;

        // 常见方案识别
        if (withdrawalAmount === 50000 || withdrawalAmount === 49000) {
            // 7%提取 (350,000 * 0.07 = 24,500, 但实际可能显示累计)
            if (firstWithdrawalYear === 13) {
                return '5108'; // 第10年提取8%
            } else if (firstWithdrawalYear >= 6 && firstWithdrawalYear <= 8) {
                return '567'; // 第6年提取7%
            }
        } else if (withdrawalAmount === 28000 || withdrawalAmount === 24500) {
            if (firstWithdrawalYear === 6) {
                return '566';
            }
        } else if (withdrawalAmount === 17500) {
            if (firstWithdrawalYear === 5) {
                return '557';
            }
        }

        // 自定义方案
        return {
            type: 'custom',
            startYear: firstWithdrawalYear,
            amount: withdrawalAmount,
            frequency: 'annual'
        };
    }

    /**
     * 查找数据开始行
     */
    static findDataStartIndex(lines, pageType) {
        // 查找包含数字的行，且数字以1开头（第1年）
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line.match(/^1\s+\d/)) {
                return i;
            }
        }

        // 默认从第20行开始
        return Math.min(20, lines.length - 1);
    }

    /**
     * 判断是否为数据行
     */
    static isDataRow(line) {
        // 数据行特征：以数字开头，包含多个数字
        return /^\d+\s+[\d,]+/.test(line);
    }

    /**
     * 格式化输出为标准数据结构
     */
    static formatToStandard(parsedResult) {
        if (!parsedResult.success) {
            return parsedResult;
        }

        const standardData = {
            product: 'AXA盛利II',
            type: parsedResult.type,
            yearlyData: {}
        };

        if (parsedResult.type === 'withdrawal' && parsedResult.scheme) {
            standardData.scheme = parsedResult.scheme;
        }

        // 转换为以年份为key的对象
        parsedResult.data.forEach(item => {
            standardData.yearlyData[item.year] = {
                year: item.year,
                premium: item.premium,
                cashValue: item.cashValue,
                deathBenefit: item.deathBenefit,
                withdrawal: item.withdrawal || 0
            };
        });

        return {
            success: true,
            data: standardData
        };
    }

    /**
     * 从表格结构解析（适用于直接从Excel/PDF表格提取）
     */
    static parseFromTable(tableData) {
        try {
            // tableData是二维数组
            // 找到表头行
            const headerRowIndex = this.findHeaderRow(tableData);

            if (headerRowIndex === -1) {
                return {
                    success: false,
                    error: '未找到表头'
                };
            }

            const headers = tableData[headerRowIndex];
            const pageType = this.identifyPageType(headers.join(' '));

            // 找到数据开始行
            const dataStartIndex = headerRowIndex + 2; // 跳过小表头

            const yearlyData = [];

            for (let i = dataStartIndex; i < tableData.length; i++) {
                const row = tableData[i];

                if (!row || row.length === 0) {
                    continue;
                }

                // 解析每一列（可能包含多个年度）
                const yearColumn = this.parseMergedCell(row[0]);

                if (yearColumn.length === 0) {
                    continue;
                }

                // 根据页面类型解析不同列
                if (pageType === 'non-withdrawal') {
                    // 不提取：年度、保费、现金价值总额、身故保险总额
                    const premiumColumn = this.parseMergedCell(row[1]);
                    const cvColumn = this.parseMergedCell(row[5]); // 总额列
                    const deathColumn = this.parseMergedCell(row[9]);

                    yearColumn.forEach((year, idx) => {
                        yearlyData.push({
                            year: parseInt(year),
                            premium: this.parseNumber(premiumColumn[idx]),
                            cashValue: this.parseNumber(cvColumn[idx]),
                            deathBenefit: this.parseNumber(deathColumn[idx])
                        });
                    });
                } else if (pageType === 'withdrawal') {
                    // 提取：年度、保费、提取金额、现金价值总额
                    const premiumColumn = this.parseMergedCell(row[1]);
                    const withdrawalColumn = this.parseMergedCell(row[4]); // 总额列
                    const cvColumn = this.parseMergedCell(row[9]); // 总额列

                    yearColumn.forEach((year, idx) => {
                        const withdrawal = this.parseNumber(withdrawalColumn[idx]);
                        yearlyData.push({
                            year: parseInt(year),
                            premium: this.parseNumber(premiumColumn[idx]),
                            withdrawal: withdrawal && withdrawal > 0 ? withdrawal : 0,
                            cashValue: this.parseNumber(cvColumn[idx])
                        });
                    });
                }
            }

            return {
                success: true,
                type: pageType,
                data: yearlyData
            };
        } catch (error) {
            return {
                success: false,
                error: `表格解析失败: ${error.message}`
            };
        }
    }

    /**
     * 解析合并单元格（多个值用\n分隔）
     */
    static parseMergedCell(cell) {
        if (!cell) {
            return [];
        }

        if (typeof cell === 'string') {
            return cell.split('\n').filter(v => v.trim());
        }

        return [cell.toString()];
    }

    /**
     * 解析数字（处理逗号、破折号等）
     */
    static parseNumber(value) {
        if (!value) {
            return 0;
        }

        if (value === '-' || value === '—') {
            return 0;
        }

        if (typeof value === 'number') {
            return value;
        }

        // 去除逗号、空格
        const cleaned = value.toString().replace(/[,，\s]/g, '');

        const parsed = parseInt(cleaned, 10);
        return isNaN(parsed) ? 0 : parsed;
    }

    /**
     * 查找表头行
     */
    static findHeaderRow(tableData) {
        for (let i = 0; i < tableData.length; i++) {
            const row = tableData[i];
            if (row && row.join(' ').includes('保單年度')) {
                return i;
            }
        }
        return -1;
    }
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AXAFormatParser;
}
