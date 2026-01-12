/**
 * AXA盛利II - 基础算法类（不含提取功能）
 * 这是核心算法的精简模块化版本
 */

import { IRRCalculator } from '../utils/IRRCalculator.js';
import { CVCalculator } from '../utils/CVCalculator.js';
import { getSchemeConfig } from '../data/WithdrawalSchemes.js';

export class AXABasePlan {
    constructor(options) {
        // 保费配置
        this.annualPremium = options.annualPremium || 100000;
        this.paymentYears = options.paymentYears || 5;
        this.totalPremium = this.annualPremium * this.paymentYears;

        // 被保险人年龄
        this.insuredAge = options.insuredAge || 0;

        // 计算最大保单年度（到138岁为止）
        this.maxPolicyYear = 138 - this.insuredAge;

        // 优惠参数
        this.promotionParams = options.promotionParams || {};

        // 基准数据
        this.baseAnnualPremium = 100000;
        this.baseTotalPremium = 500000;
        this.baseYear10CV = 660340;
        this.premiumRatio = this.totalPremium / this.baseTotalPremium;

        // 初始化计算器
        this.irrCalculator = new IRRCalculator();
        this.cvCalculator = new CVCalculator({
            baseAnnualPremium: this.baseAnnualPremium,
            baseTotalPremium: this.baseTotalPremium,
            year10CV: this.baseYear10CV
        });

        // 计算优惠摘要
        this.promotionSummary = this.calculatePromotionSummary();

        // 加载官方数据
        this.loadOfficialData();
    }

    /**
     * 加载官方数据（由子类实现具体数据源）
     */
    loadOfficialData() {
        // 在HTML中通过<script>标签加载的数据
        if (typeof AXA_OFFICIAL_DATA_V7 !== 'undefined') {
            this.officialData = AXA_OFFICIAL_DATA_V7;
        } else {
            this.officialData = {};
            console.warn('⚠️ 官方数据未加载');
        }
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
        if (summary.hasPrepay) {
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

        // 计算实际支出
        summary.actualPayment = Math.round(
            this.totalPremium - summary.totalBenefit +
            (this.promotionParams.enablePrepay &&
             this.promotionParams.prepayInterestTiming === '第5年提取' ?
             summary.prepayInterest : 0)
        );

        return summary;
    }

    /**
     * 生成现金流（用于优惠计算）
     */
    generateCashFlow(summary) {
        const cashFlow = [];

        for (let year = 1; year <= this.paymentYears; year++) {
            let payment = this.annualPremium;

            // 应用折扣
            if (summary.hasDiscount) {
                if (year === 1) {
                    payment -= summary.firstYearDiscount;
                } else if (year === 2) {
                    payment -= summary.secondYearDiscount;
                }
            }

            // 预缴：首年支付所有保费
            if (summary.hasPrepay && year === 1) {
                payment = this.totalPremium - summary.totalBenefit;
            }

            cashFlow.push({
                year,
                payment: Math.round(payment)
            });
        }

        return cashFlow;
    }

    /**
     * 计算已缴保费
     */
    calculatePaidPremium(year) {
        if (year <= this.paymentYears) {
            return this.annualPremium * year;
        }
        return this.totalPremium;
    }

    /**
     * 计算无提取时的现金价值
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
     * 计算任意年份的现金价值（由子类重写以支持提取）
     */
    calculateCashValue(year) {
        return this.calculateCashValueWithoutWithdrawal(year);
    }

    /**
     * 从官方数据获取值
     */
    getOfficialDataValue(schemeType, year) {
        if (!this.officialData || !this.officialData[schemeType]) {
            return null;
        }

        const schemeData = this.officialData[schemeType];
        const rowData = schemeData.find(row => row[0] === year);

        if (!rowData) {
            return null;
        }

        // 根据保费比例调整
        const baseCV = rowData[2]; // 第3列是现金价值
        return Math.round(baseCV * this.premiumRatio);
    }

    /**
     * 计算回本倍数
     */
    calculateMultiple(year) {
        const cv = this.calculateCashValue(year);
        return this.cvCalculator.calculateMultiple(cv, this.totalPremium);
    }

    /**
     * 计算IRR
     */
    calculateIRR(year) {
        const cashFlows = [];

        // 保费支出（负现金流）
        for (let y = 0; y < year; y++) {
            if (y < this.paymentYears) {
                // 应用折扣后的保费
                let premium = this.annualPremium;

                if (this.promotionSummary.hasDiscount) {
                    if (y === 0) {
                        premium -= this.promotionSummary.firstYearDiscount;
                    } else if (y === 1) {
                        premium -= this.promotionSummary.secondYearDiscount;
                    }
                }

                cashFlows.push(-premium);
            } else {
                cashFlows.push(0);
            }
        }

        // 退保现金价值（正现金流）
        const cv = this.calculateCashValue(year);
        cashFlows.push(cv);

        // 使用IRR计算器
        const irr = this.irrCalculator.solve(cashFlows);
        return irr !== null ? irr * 100 : null; // 转换为百分比
    }

    /**
     * 计算单利
     */
    calculateSimpleRate(year) {
        const cv = this.calculateCashValue(year);
        return this.cvCalculator.calculateSimpleRate(cv, this.totalPremium, year);
    }

    /**
     * 生成数据表
     */
    generateDataTable(interval = 1) {
        const table = [];

        for (let year = 1; year <= this.maxPolicyYear; year++) {
            // 显示间隔筛选
            if (year !== 1 && (year - 1) % interval !== 0) continue;

            const age = this.insuredAge + year;
            const paid = this.calculatePaidPremium(year);
            const cv = this.calculateCashValue(year);
            const multiple = this.calculateMultiple(year);
            const irr = this.calculateIRR(year);
            const simpleRate = this.calculateSimpleRate(year);

            table.push({
                year,
                age,
                paid,
                expectedCV: cv,
                withdrawal: null,
                multiple: Number(multiple.toFixed(2)),
                irr: irr !== null ? Number(irr.toFixed(2)) : null,
                simpleRate: simpleRate !== null ? Number(simpleRate.toFixed(2)) : null
            });
        }

        return table;
    }

    /**
     * 生成计划书数据
     */
    generateProposalData(displayInterval = '1') {
        const interval = parseInt(displayInterval) || 1;
        const table = this.generateDataTable(interval);

        return {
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
    }
}

export default AXABasePlan;
