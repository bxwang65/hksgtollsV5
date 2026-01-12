/**
 * ========================================
 * 安盛盛利2 - 简单提取算法 v2 (修正版)
 * ========================================
 * 基于实际数据分析的准确算法
 *
 * 关键发现：
 * 1. GCV不受提取影响，完全按自然增长率增长
 * 2. 提取只影响RB和TB
 * 3. 提取逻辑：先增长，后提取
 * 4. 从RB和TB按比例扣除提取金额
 */

class SimpleWithdrawalCalculator {
  constructor(options) {
    // 基础信息
    this.totalPremium = options.totalPremium || 150000;
    this.paymentYears = options.paymentYears || 5;

    // 提取参数
    this.withdrawalStartYear = options.withdrawalStartYear;
    this.withdrawalRate = options.withdrawalRate;
    this.withdrawalAmount = options.withdrawalAmount || null;

    // 计算提取金额或比例
    if (!this.withdrawalAmount && this.withdrawalRate) {
      this.withdrawalAmount = this.totalPremium * this.withdrawalRate;
    }
    if (!this.withdrawalRate && this.withdrawalAmount) {
      this.withdrawalRate = this.withdrawalAmount / this.totalPremium;
    }

    // 自然增长率（基于不提取数据的统计分析）
    this.naturalGrowthRate = {
      gcv: 0.0641,   // GCV自然增长率 6.41%
      rb: 0.1680,    // RB自然增长率 16.80%
      tb: 0.2413     // TB自然增长率 24.13%
    };

    console.log(`\n【算法配置】`);
    console.log(`  总保费：${this.totalPremium.toLocaleString()}`);
    console.log(`  提取开始年份：第${this.withdrawalStartYear}年`);
    console.log(`  提取比例：${(this.withdrawalRate * 100).toFixed(1)}%`);
    console.log(`  提取金额：${this.withdrawalAmount.toLocaleString()}`);
  }

  /**
   * 预测指定年份的现金价值
   * @param {number} targetYear - 目标年份
   * @returns {object} {gcv, rb, tb, total, withdrawal}
   */
  predict(targetYear) {
    // 初始化（第5年的数据）
    let gcv = 6750;
    let rb = 14400;
    let tb = 88776;

    // 逐年计算
    for (let year = 6; year <= targetYear; year++) {
      // 步骤1：先按自然增长率增长
      gcv = gcv * (1 + this.naturalGrowthRate.gcv);
      rb = rb * (1 + this.naturalGrowthRate.rb);
      tb = tb * (1 + this.naturalGrowthRate.tb);

      // 步骤2：如果到提取年份，从RB和TB按比例扣除
      if (year >= this.withdrawalStartYear) {
        const withdrawalAmount = this.withdrawalAmount;

        // 从RB和TB按比例扣除（GCV不参与）
        const totalRbTb = rb + tb;
        const rbRatio = rb / totalRbTb;
        const tbRatio = tb / totalRbTb;

        rb = rb - withdrawalAmount * rbRatio;
        tb = tb - withdrawalAmount * tbRatio;
      }
    }

    // 返回结果
    return {
      gcv: Math.round(gcv),
      rb: Math.round(rb),
      tb: Math.round(tb),
      total: Math.round(gcv + rb + tb),
      withdrawal: (targetYear >= this.withdrawalStartYear) ? this.withdrawalAmount : 0
    };
  }

  /**
   * 生成预测表
   */
  printTable(endYear = 20) {
    console.log(`\n【预测表（至第${endYear}年）】`);
    console.log('');
    console.log('年份        GCV           RB            TB           总额         提取');
    console.log("-".repeat(70));

    for (let year = 5; year <= endYear; year++) {
      const result = this.predict(year);
      console.log(
        `${year.toString().padStart(4)}    ` +
        `${result.gcv.toLocaleString().padStart(12)}  ` +
        `${result.rb.toLocaleString().padStart(12)}  ` +
        `${result.tb.toLocaleString().padStart(12)}  ` +
        `${result.total.toLocaleString().padStart(12)}  ` +
        `${(result.withdrawal > 0 ? result.withdrawal.toLocaleString() : '-').padStart(12)}`
      );
    }
  }

  /**
   * 验证准确性
   */
  validate(actualData) {
    console.log(`\n【准确性验证】`);
    console.log('');
    console.log('年份        实际总额      预测总额      误差        误差率');
    console.log("-".repeat(60));

    let totalError = 0;
    let count = 0;

    for (const yearStr in actualData) {
      const year = parseInt(yearStr);
      const actual = actualData[yearStr];
      const predicted = this.predict(year);

      const error = actual.total - predicted.total;
      const errorRate = (Math.abs(error) / actual.total) * 100;

      console.log(
        `${year.toString().padStart(4)}    ` +
        `${actual.total.toLocaleString().padStart(12)}  ` +
        `${predicted.total.toLocaleString().padStart(12)}  ` +
        `${error.toLocaleString().padStart(10)}  ` +
        `${errorRate.toFixed(2).padStart(8)}%`
      );

      totalError += Math.abs(error);
      count++;
    }

    const avgError = totalError / count;
    console.log('');
    console.log(`平均误差：${avgError.toFixed(0).toLocaleString()} (${(avgError / 150000 * 100).toFixed(2)}%)`);
  }
}

// ============================================================
// 测试：567提取（第6年开始，7%）
// ============================================================

console.log("\n" + "=".repeat(70));
console.log("测试1：567提取（第6年开始，每年提取10,500）");
console.log("=".repeat(70));

const calc567 = new SimpleWithdrawalCalculator({
  totalPremium: 150000,
  withdrawalStartYear: 6,
  withdrawalRate: 0.07
});

// 读取实际数据
const fs = require('fs');
const data = JSON.parse(fs.readFileSync('final_complete_data.json', 'utf8'));
const w567Actual = {};
for (const key in data.withdrawal_567_30k.cash_value) {
  w567Actual[key] = data.withdrawal_567_30k.cash_value[key];
}

// 验证第5-12年
const w567TestYears = {};
for (let y = 5; y <= 12; y++) {
  if (w567Actual[y]) {
    w567TestYears[y] = w567Actual[y];
  }
}

calc567.validate(w567TestYears);

// ============================================================
// 测试2：5/10/8提取（第10年开始，8%）
// ============================================================

console.log("\n" + "=".repeat(70));
console.log("测试2：5/10/8提取（第10年开始，每年提取12,000）");
console.log("=".repeat(70));

const calc5108 = new SimpleWithdrawalCalculator({
  totalPremium: 150000,
  withdrawalStartYear: 10,
  withdrawalRate: 0.08
});

// 读取实际数据
const w5108Actual = {};
for (const key in data.withdrawal_5108.cash_value) {
  w5108Actual[key] = data.withdrawal_5108.cash_value[key];
}

// 验证第9-12年
const w5108TestYears = {};
for (let y = 9; y <= 12; y++) {
  if (w5108Actual[y]) {
    w5108TestYears[y] = w5108Actual[y];
  }
}

calc5108.validate(w5108TestYears);

// ============================================================
// 测试3：新方案（第8年开始，5%）
// ============================================================

console.log("\n" + "=".repeat(70));
console.log("测试3：新方案（第8年开始，每年提取7,500）");
console.log("=".repeat(70));

const calcNew = new SimpleWithdrawalCalculator({
  totalPremium: 150000,
  withdrawalStartYear: 8,
  withdrawalRate: 0.05
});

calcNew.printTable(15);

console.log("\n✅ 测试完成！");
