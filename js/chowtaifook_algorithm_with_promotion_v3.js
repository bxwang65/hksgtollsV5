/**
 * 周大福「盛利II储蓄保险—至尊」算法实现（支持优惠 + 提取 V3）
 * 修复两个致命错误：
 * 1. 提取金额计算错误
 * 2. IRR计算需要正确反映提取后的现金流
 */

class ChowTaiFookSavingsPlanWithPromotionAndWithdrawal {
    constructor(options) {
        // 保费配置
        this.annualPremium = options.annualPremium || 100000;
        this.paymentYears = options.paymentYears || 5;
        this.totalPremium = this.annualPremium * this.paymentYears;

        // 被保险人年龄
        this.insuredAge = options.insuredAge || 0;

        // 计算最大保单年度（到128岁为止）
        this.maxPolicyYear = 128 - this.insuredAge;

        // 优惠参数
        this.promotionParams = options.promotionParams || {};

        // === 新增：提取参数 ===
        this.withdrawalParams = options.withdrawalParams || { enable: false };

        // 基准数据（年缴100,000，5年缴费）
        this.baseAnnualPremium = 100000;
        this.baseTotalPremium = 500000;
        this.premiumRatio = this.totalPremium / this.baseTotalPremium;

        // 第10年基准数据
        this.baseYear10CV = 660340;

        // 初始化提取参数
        if (this.withdrawalParams.enable) {
            this.validateAndSetupWithdrawal();
        }

        // 计算优惠摘要
        this.promotionSummary = this.calculatePromotionSummary();

        // 加载官方提取数据
        this.officialData = null;
        this.loadOfficialData();
    }

    /**
     * ✅ V5修复：加载官方提取数据（从官方Excel直接提取）
     * 数据来源：js/axa_official_data_v5.js
     * 优点：数据与算法分离，便于维护和验证
     * V5修复：直接从官方Excel提取CV数据，确保准确性
     */
    loadOfficialData() {
        // ✅ V8修复：使用chowtaifookOfficialData（周大福官方数据）
        // 数据在HTML中通过<script src="js/chowtaifook_official_data_v8.js">加载
        if (typeof chowtaifookOfficialData !== 'undefined') {
            this.officialData = chowtaifookOfficialData;
            console.log('✅ V8: 使用周大福官方数据（共' +
                Object.keys(chowtaifookOfficialData).length + '种方案）');
        } else if (typeof chowtaifookData !== 'undefined') {
            this.officialData = chowtaifookData;
            console.log('✅ V7: 使用正确150,000基数数据（7种方案，共' +
                Object.keys(chowtaifookData).length + '种）');
        } else if (typeof AXA_OFFICIAL_DATA_V6 !== 'undefined') {
            this.officialData = AXA_OFFICIAL_DATA_V6;
            console.log('⚠️ 使用V6数据（建议升级到V8）');
        } else if (typeof AXA_OFFICIAL_DATA_V5 !== 'undefined') {
            // 兼容旧版本（仅567方案准确）
            this.officialData = AXA_OFFICIAL_DATA_V5;
            console.log('⚠️ 使用V5数据（仅567方案准确，建议升级到V8）');
        } else if (typeof AXA_OFFICIAL_DATA_V4 !== 'undefined') {
            // 兼容旧版本
            this.officialData = AXA_OFFICIAL_DATA_V4;
            console.log('⚠️ 使用V4数据（数据可能有误，建议升级到V8）');
        } else {
            console.error('❌ 错误：官方数据未定义！请确保在HTML中先加载数据文件');
            this.officialData = {};
        }
    }

    /**
     * 验证并设置提取参数
     */
    validateAndSetupWithdrawal() {
        const wp = this.withdrawalParams;

        // 如果使用预设方案，应用方案参数
        if (wp.schemeType && wp.schemeType !== 'custom') {
            const schemeConfig = this.getOfficialSchemeConfig(wp.schemeType);
            if (schemeConfig) {
                wp.startYear = schemeConfig.startYear;
                wp.withdrawalRate = schemeConfig.rate;
            }
        }

        // ✅ 修复：正确计算提取金额 = 总保费 × 提取比例
        if (wp.withdrawalRate && !wp.withdrawalAmount) {
            wp.withdrawalAmount = Math.round(this.totalPremium * wp.withdrawalRate);
        }

        // ✅ 修复：根据提取金额反推提取比例
        if (wp.withdrawalAmount && !wp.withdrawalRate) {
            wp.withdrawalRate = wp.withdrawalAmount / this.totalPremium;
        }

        // 确保开始年份有效
        if (!wp.startYear || wp.startYear < 1) {
            wp.startYear = 6;
        }
    }

    /**
     * 获取官方方案配置
     */
    getOfficialSchemeConfig(schemeType) {
        const schemes = {
            '557': { startYear: 5, rate: 0.07 },
            '566': { startYear: 6, rate: 0.06 },
            '567': { startYear: 6, rate: 0.07 },
            '5108': { startYear: 10, rate: 0.08 },
            '51512': { startYear: 15, rate: 0.12 },
            '52016': { startYear: 20, rate: 0.16 }
        };

        return schemes[schemeType] || null;
    }

    /**
     * ✅ 修复：获取某年的提取金额
     * 正确逻辑：提取金额 = 总保费 × 提取比例
     */
    getWithdrawalAmount(year) {
        if (!this.withdrawalParams.enable) {
            return 0;
        }

        const wp = this.withdrawalParams;

        // 如果还没到提取年份
        if (year < wp.startYear) {
            return 0;
        }

        // ✅ 直接返回已计算的提取金额，不要再乘以任何比例
        return wp.withdrawalAmount || Math.round(this.totalPremium * wp.withdrawalRate);
    }

    /**
     * ✅ 通用算法：从官方数据获取现金价值或使用通用计算方法
     *
     * 优先级：
     * 1. 不提取方案：直接使用none数据
     * 2. 预设方案：如果有官方数据则使用，否则用通用算法
     * 3. 自定义方案：使用通用算法（支持任意提取参数）
     */
    getCashValueFromOfficialData(year) {
        if (!this.withdrawalParams.enable) {
            // 不提取，使用none方案数据
            return this.getOfficialDataValue('none', year);
        }

        const schemeType = this.withdrawalParams.schemeType;

        // ✅ 优先使用通用算法（支持所有方案，包括预设和自定义）
        // 这样可以确保计算逻辑的一致性，并支持任意提取方案
        if (schemeType === 'custom') {
            // 自定义方案：使用通用算法
            return this.estimateCustomWithdrawal(year);
        } else {
            // 预设方案：优先使用官方数据（如果存在且准确），否则使用通用算法
            if (this.officialData[schemeType] && this.officialData[schemeType].data[year]) {
                // 使用官方验证过的数据
                return this.getOfficialDataValue(schemeType, year);
            } else {
                // 官方数据缺失或不可用，使用通用算法
                return this.estimateCustomWithdrawal(year);
            }
        }
    }

    /**
     * 获取官方数据中某年的值（按保费比例调整）
     */
    getOfficialDataValue(schemeType, year) {
        const scheme = this.officialData[schemeType];
        if (!scheme || !scheme.data[year]) {
            return null;
        }

        const yearData = scheme.data[year];

        // ✅ V8修复：支持多种字段名格式
        // V8数据结构：cv（现金价值）, withdrawal（提取金额）
        // V7数据结构：cvWD_Total（提取后CV）, cvNoWD_Total（无提取CV）
        let officialTotal;
        if (schemeType === 'none') {
            // none方案：读取无提取CV
            if (yearData.cv !== undefined) {
                // V8格式：直接使用cv字段
                officialTotal = yearData.cv;
            } else if (yearData.cvNoWD_Total !== undefined) {
                // V7格式
                officialTotal = yearData.cvNoWD_Total;
            } else if (yearData.cvWD_Total !== undefined) {
                // V7的none方案，cvWD_Total = cvNoWD_Total
                officialTotal = yearData.cvWD_Total;
            } else if (yearData.total !== undefined) {
                // 旧版本数据格式
                officialTotal = yearData.total;
            } else {
                return null;
            }
        } else {
            // 其他方案：读取提取后CV
            if (yearData.cv !== undefined) {
                // V8格式：直接使用cv字段
                officialTotal = yearData.cv;
            } else if (yearData.cvWD_Total !== undefined) {
                // V7格式
                officialTotal = yearData.cvWD_Total;
            } else if (yearData.total !== undefined) {
                // 旧版本数据格式
                officialTotal = yearData.total;
            } else {
                return null;
            }
        }

        // ✅ 按保费比例调整
        const premiumRatio = this.totalPremium / scheme.totalPremium;

        return Math.round(officialTotal * premiumRatio);
    }

    /**
     * ✅ 基于加权平均的自定义方案算法（V6 - 持续衰减逻辑）
     *
     * 核心逻辑：使用多个最接近的预设方案进行加权平均估算
     *
     * 关键原则：
     * 1. CV差异主要取决于提取金额，但开始年份也有影响
     * 2. 开始年份越晚，CV降低越小（因为复利时间短）
     * 3. 必须保证IRR不超过无提取IRR（6.5%）
     * 4. 使用加权平均可以更准确地估算，特别是只有少量预设方案数据时
     * 5. **提取强度检查**：567是可持续极限，提取强度超过567会导致CV快速耗尽
     * 6. **持续衰减**：一旦触发衰减，即使后期累计提取比例下降，CV也继续衰减
     *
     * 支持任意自定义方案（任意开始年份、任意提取比例）
     */
    estimateCustomWithdrawal(year) {
        const wp = this.withdrawalParams;

        // 获取无提取CV作为基准
        const noneCV = this.calculateCashValueWithoutWithdrawal(year);

        if (!wp.enable || year < wp.startYear) {
            // 提取未开始，CV等于无提取CV
            return noneCV;
        }

        // ✅ 关键改进：检查历史年份是否已经触发衰减
        // 如果历史任何一年累计提取比例超过40%，说明已经触发衰减
        // 当前年份也应该继续衰减，不能恢复
        let hasTriggeredDecay = false;
        for (let y = wp.startYear; y < year; y++) {
            const yNoneCV = this.calculateCashValueWithoutWithdrawal(y);
            const yWD = this.getWithdrawalAmount(y);
            const yYearsOfWD = y - wp.startYear + 1;
            const yTotalWD = yWD * yYearsOfWD;
            const yTotalWDRatio = yTotalWD / yNoneCV;

            if (yTotalWDRatio > 0.4) {
                hasTriggeredDecay = true;
                break;
            }
        }

        // ✅ 计算提取强度：累计提取 / 无提取CV
        const yearsOfWithdrawal = year - wp.startYear + 1;
        const totalWD = this.getWithdrawalAmount(wp.startYear) * yearsOfWithdrawal;
        const totalWDRatio = totalWD / noneCV;

        // ✅ 参考567方案（可持续极限）：第30年累计提取29.9%
        // 如果累计提取比例超过40%，或者历史已触发衰减，说明提取强度过高
        if (hasTriggeredDecay || totalWDRatio > 0.4) {
            // ✅ 持续衰减逻辑：基于累计提取的绝对金额而非比例
            // 因为即使比例下降，绝对提取金额仍在增加
            const wdImpact = totalWD / 150000; // 相对于总保费的影响
            const cvRatio = Math.max(0, 1 - wdImpact * 2); // 乘以2加速衰减
            return Math.round(noneCV * cvRatio);
        }

        // ✅ 使用加权平均法：找到最接近的3个预设方案
        const closestSchemes = this.findClosestSchemes(wp.startYear, wp.withdrawalRate, 3);

        if (!closestSchemes || closestSchemes.length === 0) {
            // 如果没有接近的预设方案，使用保守估算
            return noneCV;
        }

        // 计算加权平均的CV降低比例
        let totalWeight = 0;
        let weightedCVDiffRatio = 0;

        for (const { scheme, distance, schemeData } of closestSchemes) {
            // 获取该方案的CV
            const closestCV = this.getOfficialDataValue(scheme, year);

            if (closestCV === null) {
                // 官方数据缺失，跳过该方案
                continue;
            }

            // 计算CV降低比例
            const closestNoneCV = this.getOfficialDataValue('none', year);
            const closestCVDiff = closestNoneCV - closestCV;
            const closestCVDiffRatio = closestCVDiff / closestNoneCV;

            // ✅ 计算调整因子
            // 因子1：提取金额比例
            const currentWDAmount = this.getWithdrawalAmount(wp.startYear);
            const wdRatio = currentWDAmount / schemeData.annualAmount;

            // 因子2：开始年份影响（开始年份越晚，影响越小）
            const startYearDiff = wp.startYear - schemeData.startYear;
            const startYearFactor = Math.pow(0.9, Math.abs(startYearDiff));

            // ✅ 综合调整后的CV降低比例
            const adjustedCVDiffRatio = closestCVDiffRatio * wdRatio * startYearFactor;

            // ✅ 计算权重：距离越近，权重越大
            // 使用指数衰减：weight = e^(-distance)
            const weight = Math.exp(-distance / 50); // 除以50是为了平滑权重

            weightedCVDiffRatio += adjustedCVDiffRatio * weight;
            totalWeight += weight;
        }

        if (totalWeight === 0) {
            // 没有有效数据，返回无提取CV
            return noneCV;
        }

        // 计算加权平均的CV降低比例
        const avgCVDiffRatio = weightedCVDiffRatio / totalWeight;

        // 应用到无提取CV
        let estimatedCV = noneCV * (1 - avgCVDiffRatio);

        // ✅ 安全检查：确保CV在合理范围内
        // 1. CV不能超过无提取CV
        // 2. CV不能为负数
        return Math.round(Math.max(0, Math.min(estimatedCV, noneCV)));
    }

    /**
     * 找到所有接近的官方方案（按距离排序）
     *
     * 返回：[{scheme, distance}, ...]
     */
    findClosestSchemes(startYear, rate, maxCount = 3) {
        const schemes = ['557', '566', '567', '5108', '51512', '52016'];
        const distances = [];

        for (const scheme of schemes) {
            const schemeData = this.officialData[scheme];
            if (!schemeData) continue;

            // 计算距离
            const startYearDiff = Math.abs(schemeData.startYear - startYear);
            const rateDiff = Math.abs(schemeData.rate - rate);
            const distance = startYearDiff + rateDiff * 100;

            distances.push({
                scheme,
                distance,
                schemeData
            });
        }

        // 按距离排序
        distances.sort((a, b) => a.distance - b.distance);

        // 返回最接近的maxCount个方案
        return distances.slice(0, maxCount);
    }

    /**
     * ✅ 基于加权平均的IRR估算（用于自定义方案）
     *
     * 核心原则：自定义方案的IRR不应该超过无提取IRR（6.5%）
     * 解决方案：使用多个最接近预设方案的IRR进行加权平均
     *
     * 优势：
     * 1. 当只有少量预设方案数据时，加权平均可以提供更准确的估算
     * 2. 确保IRR永远不会超过无提取IRR（6.5%）
     * 3. 基于官方验证的数据，结果更可靠
     */
    getInterpolatedIRR(year) {
        const wp = this.withdrawalParams;

        if (!wp.enable) {
            // 无提取，计算正常IRR
            return null; // 让calculateIRR正常计算
        }

        // ✅ 使用加权平均法：找到最接近的3个预设方案
        const closestSchemes = this.findClosestSchemes(wp.startYear, wp.withdrawalRate, 3);

        if (!closestSchemes || closestSchemes.length === 0) {
            // 无法找到接近方案，返回null让calculateIRR正常计算
            return null;
        }

        // 计算加权平均的IRR
        let totalWeight = 0;
        let weightedIRR = 0;

        for (const { scheme, distance, schemeData } of closestSchemes) {
            const yearData = schemeData.data[year];

            if (!yearData) {
                // 数据缺失，跳过该方案
                continue;
            }

            // ✅ 从预设方案读取IRR字符串（如"6.50%"）
            const irrStr = yearData.irrWD;

            if (!irrStr || irrStr === '-') {
                // IRR数据缺失，跳过该方案
                continue;
            }

            // 转换为数字
            const irrValue = parseFloat(irrStr.replace(/%/g, ''));

            if (isNaN(irrValue)) {
                continue;
            }

            // ✅ 计算权重：距离越近，权重越大
            // 使用指数衰减：weight = e^(-distance)
            const weight = Math.exp(-distance / 50); // 除以50是为了平滑权重

            weightedIRR += irrValue * weight;
            totalWeight += weight;
        }

        if (totalWeight === 0) {
            // 没有有效IRR数据，返回null
            return null;
        }

        // 计算加权平均的IRR
        const avgIRR = weightedIRR / totalWeight;

        // ✅ 关键安全检查：确保IRR不超过无提取IRR
        // 根据精算原则，提取后IRR不应该超过无提取IRR
        const noneIRR = this.getNoneWithdrawalIRR(year);
        if (noneIRR !== null && avgIRR > noneIRR) {
            return noneIRR;
        }

        return avgIRR;
    }

    /**
     * 获取无提取方案的IRR（用于比较）
     */
    getNoneWithdrawalIRR(year) {
        const noneScheme = this.officialData['none'];
        if (!noneScheme || !noneScheme.data[year]) {
            return null;
        }

        const irrStr = noneScheme.data[year].irrNoWD || noneScheme.data[year].irrWD;

        if (!irrStr || irrStr === '-') {
            return null;
        }

        const irrValue = parseFloat(irrStr.replace(/%/g, ''));

        if (isNaN(irrValue)) {
            return null;
        }

        return irrValue;
    }

    /**
     * 计算任意年份的退保现金价值（不含提取）
     */
    calculateCashValueWithoutWithdrawal(year) {
        // 使用官方不提取数据
        const officialCV = this.getOfficialDataValue('none', year);

        if (officialCV !== null) {
            return officialCV;
        }

        // 前10年实际数据（基于年缴100,000）
        const actualData = {
            1: 0,
            2: 0,
            3: 30820,
            4: 57428,
            5: 366420,
            6: 439092,
            7: 508100,
            8: 569188,
            9: 609860,
            10: 660340
        };

        // 前10年使用实际数据（按保费比例调整）
        if (year <= 10 && actualData[year] !== undefined) {
            return Math.round(actualData[year] * this.premiumRatio);
        }

        // 计算第10年的基准值（根据保费比例调整）
        const year10CV = this.baseYear10CV * this.premiumRatio;

        let cv;

        if (year <= 30) {
            // 10-30年: 快速增长期 (7.7%)
            cv = year10CV * Math.pow(1.077, year - 10);
        } else {
            // 30年后: 稳定增长期 (6.5%)
            const year30CV = year10CV * Math.pow(1.077, 20);
            cv = year30CV * Math.pow(1.065, year - 30);
        }

        return Math.round(cv);
    }

    /**
     * 计算任意年份的退保现金价值
     * 优先使用官方数据
     */
    calculateCashValue(year) {
        // 优先从官方数据获取
        const officialCV = this.getCashValueFromOfficialData(year);

        if (officialCV !== null && officialCV >= 0) {
            return officialCV;
        }

        // 如果没有官方数据，使用无提取数据作为基础
        return this.calculateCashValueWithoutWithdrawal(year);
    }

    /**
     * 计算预缴利息
     */
    calculatePrepayInterest() {
        if (!this.promotionParams.enablePrepay) {
            return 0;
        }

        const rate = this.promotionParams.prepayInterestRate / 100;
        let balance = this.totalPremium - this.annualPremium;
        let totalInterest = 0;

        for (let year = 1; year <= 4; year++) {
            const yearInterest = balance * rate;
            totalInterest += yearInterest;
            balance = balance - this.annualPremium + yearInterest;
        }

        return Math.round(totalInterest);
    }

    /**
     * 计算优惠摘要
     */
    calculatePromotionSummary() {
        const summary = {
            hasPrepay: this.promotionParams.enablePrepay || false,
            prepayInterest: 0,
            hasDiscount: false,
            firstYearDiscount: 0,
            secondYearDiscount: 0,
            hasRebate: false,
            rebateAmount: 0,
            totalBenefit: 0,
            actualPayment: this.totalPremium,
            cashFlow: []
        };

        // 计算预缴利息
        if (summary.hasPrepay) {
            summary.prepayInterest = this.calculatePrepayInterest();
        }

        // 计算折扣金额
        if (this.promotionParams.discountType === '折扣') {
            summary.hasDiscount = true;
            summary.firstYearDiscount = Math.round(
                this.annualPremium * (this.promotionParams.firstYearDiscount / 100)
            );
            summary.secondYearDiscount = Math.round(
                this.annualPremium * (this.promotionParams.secondYearDiscount / 100)
            );
        }

        // 计算回赠金额
        if (this.promotionParams.discountType === '回赠') {
            summary.hasRebate = true;
            summary.rebateAmount = Math.round(
                this.annualPremium * (this.promotionParams.rebateRate / 100)
            );
        }

        // 计算总优惠
        let totalDiscount = 0;
        if (this.promotionParams.enablePrepay) {
            totalDiscount += summary.prepayInterest;
        }
        if (summary.hasDiscount) {
            totalDiscount += summary.firstYearDiscount + summary.secondYearDiscount;
        }
        if (summary.hasRebate) {
            totalDiscount += summary.rebateAmount;
        }

        summary.totalBenefit = totalDiscount;
        summary.cashFlow = this.generateCashFlow(summary);

        // ✅ 计算实际支出 = 总保费 - 总优惠（包括预缴、折扣或回赠）
        summary.actualPayment = Math.round(
            this.totalPremium - summary.totalBenefit
        );

        return summary;
    }

    /**
     * 生成优惠后的现金流
     */
    generateCashFlow(summary) {
        const cashFlow = [];
        const enablePrepay = this.promotionParams.enablePrepay;
        const discountType = this.promotionParams.discountType;

        if (enablePrepay) {
            let firstYearPayment = this.totalPremium;

            if (this.promotionParams.prepayInterestTiming === '预缴时抵扣') {
                firstYearPayment -= summary.prepayInterest;
            }

            if (discountType === '折扣' && this.promotionParams.discountTiming === '预缴时抵扣') {
                firstYearPayment -= summary.firstYearDiscount;
                firstYearPayment -= summary.secondYearDiscount;
            }

            if (discountType === '回赠' && this.promotionParams.rebateTiming === '次年回赠') {
                firstYearPayment -= summary.rebateAmount;
            }

            cashFlow[0] = -Math.round(firstYearPayment);

            for (let i = 1; i < this.paymentYears; i++) {
                cashFlow[i] = 0;
            }

            if (this.promotionParams.prepayInterestTiming === '第5年提取') {
                cashFlow[this.paymentYears - 1] += summary.prepayInterest;
            }

            if (discountType === '回赠' && this.promotionParams.rebateTiming === '第5年回赠') {
                cashFlow[this.paymentYears - 1] += summary.rebateAmount;
            }

        } else {
            let firstYearPayment = this.annualPremium;
            if (discountType === '折扣') {
                firstYearPayment -= summary.firstYearDiscount;
            }
            cashFlow[0] = -Math.round(firstYearPayment);

            for (let i = 1; i < this.paymentYears; i++) {
                let payment = this.annualPremium;

                if (i === 1) {
                    if (discountType === '折扣') {
                        payment -= summary.secondYearDiscount;
                    } else if (discountType === '回赠' && this.promotionParams.rebateTiming === '次年回赠') {
                        payment -= summary.rebateAmount;
                    }
                }

                cashFlow[i] = -Math.round(payment);
            }

            if (discountType === '回赠' && this.promotionParams.rebateTiming === '第5年回赠') {
                cashFlow[this.paymentYears - 1] += summary.rebateAmount;
            }
        }

        return cashFlow;
    }

    /**
     * 计算已缴保费总额
     */
    calculatePaidPremium(year) {
        if (year >= this.paymentYears) {
            return this.totalPremium;
        }
        return this.annualPremium * year;
    }

    /**
     * 计算回本倍数
     */
    calculateMultiple(year) {
        const cv = this.calculateCashValue(year);
        return cv / this.promotionSummary.actualPayment;
    }

    /**
     * ✅ V4最终修复：计算IRR（与官方Excel一致）
     * 正确逻辑：
     * 1. 负向：保费支出
     * 2. 正向：提取金额流入（保单持有人实际拿到手的现金）
     * 3. 正向：期末退保价值
     *
     * 关键：提取金额虽然降低了CV，但它是正向现金流流入
     * 这与官方Excel的计算方法一致
     */
    calculateIRR(year) {
        const cv = this.calculateCashValue(year);

        if (year < 7) {
            return null;
        }

        // ✅ 优先使用插值IRR（对于自定义提取方案）
        if (this.withdrawalParams.enable && this.withdrawalParams.schemeType === 'custom') {
            const interpolatedIRR = this.getInterpolatedIRR(year);
            if (interpolatedIRR !== null) {
                // 使用插值的IRR，确保不会超过无提取IRR
                return interpolatedIRR;
            }
        }

        const cashFlows = new Array(year + 1).fill(0);

        // 添加缴费期现金流（负数）
        for (let t = 0; t < Math.min(year, this.paymentYears); t++) {
            if (t < this.promotionSummary.cashFlow.length) {
                cashFlows[t] = this.promotionSummary.cashFlow[t];
            } else {
                cashFlows[t] = -this.annualPremium;
            }
        }

        // ✅ 添加提取现金流（正数，作为流入）
        // 这是官方Excel的计算方法：提取金额是保单持有人实际拿到手的现金
        if (this.withdrawalParams.enable) {
            for (let t = this.withdrawalParams.startYear; t <= year; t++) {
                const wd = this.getWithdrawalAmount(t);
                if (wd > 0) {
                    // 如果该年已有缴费现金流（负数），则加上提取金额
                    cashFlows[t] = (cashFlows[t] || 0) + wd;
                }
            }
        }

        // 添加期末退保价值（正数）
        // ✅ 修复：使用 += 而不是 =，避免覆盖提取金额
        cashFlows[year] = (cashFlows[year] || 0) + cv;

        // 检查现金流有效性
        let totalOutflow = 0;
        for (let t = 0; t < year; t++) {
            if (cashFlows[t] < 0) totalOutflow += Math.abs(cashFlows[t]);
        }

        if (totalOutflow === 0 || cv <= 0) {
            return null;
        }

        // Newton-Raphson方法求解IRR
        let rate = 0.035;

        for (let iter = 0; iter < 1000; iter++) {
            let npv = 0;
            let dnpv = 0;

            for (let t = 0; t <= year; t++) {
                const cf = cashFlows[t];
                if (cf !== 0 && !isNaN(cf) && isFinite(cf)) {
                    const discountFactor = Math.pow(1 + rate, t);
                    npv += cf / discountFactor;
                    if (discountFactor !== 0 && isFinite(discountFactor)) {
                        dnpv -= t * cf / Math.pow(1 + rate, t + 1);
                    }
                }
            }

            if (!isFinite(npv) || !isFinite(dnpv)) {
                break;
            }

            if (Math.abs(npv) < 0.0001) {
                return Number((rate * 100).toFixed(4));  // ✅ 提高精度到4位小数
            }

            if (Math.abs(dnpv) < 1e-10) {
                break;
            }

            const newRate = rate - npv / dnpv;

            if (!isFinite(newRate) || Math.abs(newRate) > 1) {
                break;
            }

            if (Math.abs(newRate - rate) < 0.000001) {
                return Number((newRate * 100).toFixed(4));  // ✅ 提高精度到4位小数
            }

            rate = Math.max(-0.99, Math.min(2, newRate));
        }

        return this.calculateIRRBisection(cashFlows, year);
    }

    /**
     * 使用二分法计算IRR（备用方法）
     */
    calculateIRRBisection(cashFlows, year) {
        const npv = (rate) => {
            let sum = 0;
            for (let t = 0; t <= year; t++) {
                if (cashFlows[t] !== 0) {
                    sum += cashFlows[t] / Math.pow(1 + rate, t);
                }
            }
            return sum;
        };

        let low = -0.9;
        let high = 2.0;

        for (let i = 0; i < 100; i++) {
            const mid = (low + high) / 2;
            const npvMid = npv(mid);

            if (Math.abs(npvMid) < 0.0001) {
                return Number((mid * 100).toFixed(4));  // ✅ 提高精度到4位小数
            }

            if (npvMid > 0) {
                low = mid;
            } else {
                high = mid;
            }

            if (high - low < 0.00001) {
                break;
            }
        }

        const finalRate = (low + high) / 2;
        return Number((finalRate * 100).toFixed(4));  // ✅ 提高精度到4位小数
    }

    /**
     * 计算单利
     */
    calculateSimpleRate(year) {
        const cv = this.calculateCashValue(year);

        if (year < 7) {
            return null;
        }

        const actualPayment = this.promotionSummary.actualPayment;

        if (cv <= 0 || actualPayment <= 0) {
            return null;
        }

        let totalWeightedTime = 0;
        let totalPayment = 0;

        for (let t = 0; t < Math.min(year, this.paymentYears); t++) {
            if (t < this.promotionSummary.cashFlow.length) {
                const payment = Math.abs(this.promotionSummary.cashFlow[t]);
                if (payment > 0 && isFinite(payment)) {
                    const yearsHeld = year - t;
                    totalWeightedTime += payment * yearsHeld;
                    totalPayment += payment;
                }
            }
        }

        if (totalPayment === 0 || !isFinite(totalPayment)) {
            return null;
        }

        const avgDuration = totalWeightedTime / totalPayment;

        if (avgDuration <= 0 || !isFinite(avgDuration)) {
            return null;
        }

        const simpleRate = ((cv / actualPayment - 1) / avgDuration) * 100;

        if (!isFinite(simpleRate)) {
            return null;
        }

        return Number(simpleRate.toFixed(2));
    }

    /**
     * 生成完整的数据表
     */
    generateDataTable(interval = 1) {
        const table = [];
        const maxYear = this.maxPolicyYear;

        for (let year = 1; year <= maxYear; year++) {
            // ✅ 修复显示间隔筛选逻辑
            // interval = 1: 显示所有年份
            // interval = 5: 显示年份 1, 6, 11, 16...
            // interval = 10: 显示年份 1, 11, 21, 31...
            if (year !== 1 && (year - 1) % interval !== 0) continue;

            const age = this.insuredAge + year;
            const paid = this.calculatePaidPremium(year);
            const cv = this.calculateCashValue(year);
            const withdrawal = this.getWithdrawalAmount(year);
            const multiple = this.calculateMultiple(year);
            const irr = this.calculateIRR(year);
            const simpleRate = this.calculateSimpleRate(year);

            // ✅ 显示修复：当提取后CV≤0或提取金额≥CV时，提取金额显示"-"
            // 这表示提取金额过高，已经把保单价值全部领完
            const displayWithdrawal = (cv <= 0 || cv === null || (withdrawal > 0 && cv <= withdrawal)) ? null : withdrawal;

            table.push({
                year,
                age,
                paid,
                expectedCV: cv,
                withdrawal: displayWithdrawal,
                multiple: Number(multiple.toFixed(2)),
                irr: irr !== null ? Number(irr.toFixed(2)) : null,
                simpleRate: simpleRate !== null ? Number(simpleRate.toFixed(2)) : null
            });
        }

        return table;
    }

    /**
     * 生成计划书数据（用于前端渲染）
     */
    generateProposalData(displayInterval = '1') {
        const interval = parseInt(displayInterval) || 1;
        const table = this.generateDataTable(interval);

        const proposalData = {
            product: {
                company: 'AXA',
                name: '「盛利II储蓄保险—至尊」',
                insuredAge: this.insuredAge,
                maxPolicyYear: this.maxPolicyYear,
                paymentYears: this.paymentYears,
                annualPremium: this.annualPremium,
                totalPremium: this.totalPremium,
                currency: 'USD'
            },
            promotion: this.promotionSummary,
            displayInterval: interval,
            data: table
        };

        // 添加提取信息
        if (this.withdrawalParams.enable) {
            proposalData.withdrawal = {
                enable: true,
                schemeType: this.withdrawalParams.schemeType || 'custom',
                startYear: this.withdrawalParams.startYear,
                withdrawalRate: this.withdrawalParams.withdrawalRate,
                withdrawalAmount: this.withdrawalParams.withdrawalAmount,
                totalWithdrawal: this.calculateTotalWithdrawal(),
                useOfficialData: this.withdrawalParams.schemeType !== 'custom'
            };
        } else {
            proposalData.withdrawal = {
                enable: false
            };
        }

        return proposalData;
    }

    /**
     * 计算累计提取金额
     */
    calculateTotalWithdrawal() {
        if (!this.withdrawalParams.enable) {
            return 0;
        }

        let total = 0;
        const maxYear = Math.min(this.maxPolicyYear, 30);

        for (let year = this.withdrawalParams.startYear; year <= maxYear; year++) {
            total += this.getWithdrawalAmount(year);
        }

        return total;
    }

    /**
     * 导出为CSV格式
     */
    exportToCSV(displayInterval = '1') {
        const table = this.generateDataTable(parseInt(displayInterval) || 1);

        let csv = '保单年度,年龄,已缴保费,预期现金价值,提取金额,回本倍数,IRR(%),单利(%)\n';

        table.forEach(row => {
            csv += `${row.year},${row.age},${row.paid},${row.expectedCV},${row.withdrawal},${row.multiple},${row.irr},${row.simpleRate}\n`;
        });

        return csv;
    }
}

// 导出到全局作用域
window.ChowTaiFookSavingsPlanWithPromotionAndWithdrawal = ChowTaiFookSavingsPlanWithPromotionAndWithdrawal;

// 同时保持向后兼容
window.AXASavingsPlanWithPromotion = ChowTaiFookSavingsPlanWithPromotionAndWithdrawal;
