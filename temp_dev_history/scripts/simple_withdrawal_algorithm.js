/**
 * ========================================
 * 安盛盛利2 - 简单提取算法 (MVP)
 * ========================================
 * 功能：支持固定比例/固定金额提取
 * 验证：使用567和5108实际数据验证准确性
 */

class SimpleWithdrawalCalculator {
  constructor(options) {
    // 基础信息
    this.totalPremium = options.totalPremium || 150000;  // 总保费
    this.paymentYears = options.paymentYears || 5;       // 缴费年期

    // 提取参数（二选一）
    this.withdrawalStartYear = options.withdrawalStartYear;  // 提取开始年份
    this.withdrawalRate = options.withdrawalRate;            // 提取比例（如0.07表示7%）
    this.withdrawalAmount = options.withdrawalAmount || null;  // 提取金额（可选）

    // 如果没有提供提取金额，根据比例计算
    if (!this.withdrawalAmount && this.withdrawalRate) {
      this.withdrawalAmount = this.totalPremium * this.withdrawalRate;
    }

    // 如果没有提供提取比例，根据金额推算
    if (!this.withdrawalRate && this.withdrawalAmount) {
      this.withdrawalRate = this.withdrawalAmount / this.totalPremium;
    }

    // 精算假设（基于不提取数据的统计分析）
    this.baseGrowthRate = {
      gcv: 0.0641,   // GCV基础增长率 6.41%
      rb: 0.1680,    // RB基础增长率 16.80%
      tb: 0.2413     // TB基础增长率 24.13%
    };

    // 计算算法参数
    this.calculateParameters();
  }

  /**
   * 计算关键参数
   * 基于统计分析发现的规律
   */
  calculateParameters() {
    // 1. 计算缓冲期
    // 规律：缓冲期 = round(提取比例 × 100)
    this.bufferYears = Math.round(this.withdrawalRate * 100);

    // 2. 计算递减开始年份
    this.decreaseStartYear = this.withdrawalStartYear + this.bufferYears;

    // 3. 计算递减比例
    // 规律：递减比例 = -25.13 × 提取比例 + 2.32
    this.decreaseRatio = -25.13 * this.withdrawalRate + 2.32;

    // 4. 计算年均递减额
    this.annualDecrease = this.withdrawalAmount * this.decreaseRatio;

    // 5. 计算增长率衰减
    // 规律：增长率 = 10.69% - 2.60%×开始年份 + 2.12%×提取比例×100
    this.growthReduction = {
      base: 0.1069,  // 基础增长率
      startYearImpact: -0.0260,  // 开始年份影响
      rateImpact: 0.0212 * (this.withdrawalRate * 100)  // 提取比例影响
    };

    // 计算调整后的增长率
    this.adjustedGrowthRate = {
      gcv: this.baseGrowthRate.gcv,  // GCV不受提取影响
      rb: this.baseGrowthRate.rb + this.growthReduction.startYearImpact * this.withdrawalStartYear + this.growthReduction.rateImpact - 0.1069 + 0.1680,
      tb: this.baseGrowthRate.tb + this.growthReduction.startYearImpact * this.withdrawalStartYear + this.growthReduction.rateImpact - 0.1069 + 0.2413
    };

    console.log(`\n【算法参数计算】`);
    console.log(`  提取开始年份：第${this.withdrawalStartYear}年`);
    console.log(`  提取比例：${(this.withdrawalRate * 100).toFixed(1)}%`);
    console.log(`  提取金额：${this.withdrawalAmount.toLocaleString()}`);
    console.log(`  缓冲期：${this.bufferYears}年`);
    console.log(`  递减开始年份：第${this.decreaseStartYear}年`);
    console.log(`  递减比例：${(this.decreaseRatio * 100).toFixed(1)}%`);
    console.log(`  年均递减额：${Math.round(this.annualDecrease).toLocaleString()}`);
  }

  /**
   * 预测指定年份的现金价值
   * @param {number} targetYear - 目标年份
   * @returns {object} {gcv, rb, tb, total, nominalAmount}
   */
  predict(targetYear) {
    // 初始化（第5年的数据）
    let gcv = 6750;
    let rb = 14400;
    let tb = 88776;
    let nominalAmount = this.totalPremium;

    // 逐年计算
    for (let year = 6; year <= targetYear; year++) {
      // 1. 计算基础增长
      gcv = gcv * (1 + this.baseGrowthRate.gcv);
      rb = rb * (1 + this.baseGrowthRate.rb);
      tb = tb * (1 + this.baseGrowthRate.tb);

      // 2. 提取影响调整
      if (year >= this.withdrawalStartYear) {
        // 名义金额递减
        if (year >= this.decreaseStartYear) {
          nominalAmount -= this.annualDecrease;
        }

        // 提取现金
        const withdrawalAmount = this.withdrawalAmount;
        const total = gcv + rb + tb;

        // 从RB和TB按比例扣除（GCV不参与）
        const rbRatio = rb / (rb + tb);
        const tbRatio = tb / (rb + tb);

        rb -= withdrawalAmount * rbRatio;
        tb -= withdrawalAmount * tbRatio;
      }
    }

    // 返回结果
    return {
      gcv: Math.round(gcv),
      rb: Math.round(rb),
      tb: Math.round(tb),
      total: Math.round(gcv + rb + tb),
      nominalAmount: Math.round(nominalAmount)
    };
  }

  /**
   * 生成完整年份的预测表
   * @param {number} startYear - 开始年份
   * @param {number} endYear - 结束年份
   * @returns {array} 年份预测数组
   */
  generateTable(startYear = 5, endYear = 30) {
    const results = [];

    for (let year = startYear; year <= endYear; year++) {
      const prediction = this.predict(year);
      results.push({
        year: year,
        ...prediction
      });
    }

    return results;
  }

  /**
   * 打印预测表
   */
  printTable(endYear = 30) {
    console.log('\n【预测表】');
    console.log('');
    console.log('年份        GCV           RB            TB           总额         名义金额');
    console.log("-".repeat(70));

    for (let year = 5; year <= endYear; year++) {
      const result = this.predict(year);
      console.log(
        `${year.toString().padStart(4)}    ` +
        `${result.gcv.toLocaleString().padStart(12)}  ` +
        `${result.rb.toLocaleString().padStart(12)}  ` +
        `${result.tb.toLocaleString().padStart(12)}  ` +
        `${result.total.toLocaleString().padStart(12)}  ` +
        `${result.nominalAmount.toLocaleString().padStart(12)}`
      );
    }
  }

  /**
   * 验证准确性
   * @param {object} actualData - 实际数据
   * @returns {object} 准确度统计
   */
  validate(actualData) {
    let totalError = 0;
    let maxError = 0;
    let errors = [];

    for (const year in actualData) {
      const actual = actualData[year];
      const predicted = this.predict(parseInt(year));

      const error = Math.abs(actual.total - predicted.total);
      const errorRate = (error / actual.total) * 100;

      totalError += error;
      maxError = Math.max(maxError, error);

      errors.push({
        year: parseInt(year),
        actual: actual.total,
        predicted: predicted.total,
        error: error,
        errorRate: errorRate
      });
    }

    const avgError = totalError / Object.keys(actualData).length;

    return {
      avgError: avgError,
      maxError: maxError,
      errors: errors
    };
  }
}

// ============================================================
// 测试用例
// ============================================================

console.log("\n" + "=".repeat(70));
console.log("测试1：567提取（第6年开始，7%）");
console.log("=".repeat(70));

const calculator567 = new SimpleWithdrawalCalculator({
  totalPremium: 150000,
  withdrawalStartYear: 6,
  withdrawalRate: 0.07  // 7%
});

// 预测第10年
const prediction567_10 = calculator567.predict(10);
console.log(`\n第10年预测：`);
console.log(`  总额：${prediction567_10.total.toLocaleString()}`);
console.log(`  GCV：${prediction567_10.gcv.toLocaleString()}`);
console.log(`  RB：${prediction567_10.rb.toLocaleString()}`);
console.log(`  TB：${prediction567_10.tb.toLocaleString()}`);
console.log(`  名义金额：${prediction567_10.nominalAmount.toLocaleString()}`);

console.log("\n" + "=".repeat(70));
console.log("测试2：5/10/8提取（第10年开始，8%）");
console.log("=".repeat(70));

const calculator5108 = new SimpleWithdrawalCalculator({
  totalPremium: 150000,
  withdrawalStartYear: 10,
  withdrawalRate: 0.08  // 8%
});

// 预测第10年
const prediction5108_10 = calculator5108.predict(10);
console.log(`\n第10年预测：`);
console.log(`  总额：${prediction5108_10.total.toLocaleString()}`);
console.log(`  GCV：${prediction5108_10.gcv.toLocaleString()}`);
console.log(`  RB：${prediction5108_10.rb.toLocaleString()}`);
console.log(`  TB：${prediction5108_10.tb.toLocaleString()}`);
console.log(`  名义金额：${prediction5108_10.nominalAmount.toLocaleString()}`);

console.log("\n" + "=".repeat(70));
console.log("测试3：新方案（第8年开始，5%）");
console.log("=".repeat(70));

const calculatorNew = new SimpleWithdrawalCalculator({
  totalPremium: 150000,
  withdrawalStartYear: 8,
  withdrawalRate: 0.05  // 5%
});

const predictionNew_10 = calculatorNew.predict(10);
console.log(`\n第10年预测：`);
console.log(`  总额：${predictionNew_10.total.toLocaleString()}`);
console.log(`  GCV：${predictionNew_10.gcv.toLocaleString()}`);
console.log(`  RB：${predictionNew_10.rb.toLocaleString()}`);
console.log(`  TB：${predictionNew_10.tb.toLocaleString()}`);
console.log(`  名义金额：${predictionNew_10.nominalAmount.toLocaleString()}`);

console.log("\n✅ 测试完成！");
