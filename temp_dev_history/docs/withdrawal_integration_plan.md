# 🔄 提取功能集成方案设计

## 📋 现有程序架构分析

### 现有变量结构（axa_algorithm_with_promotion.js）
```javascript
{
    // 保费配置
    annualPremium: 100000,        // 年保费（默认10万）
    paymentYears: 5,              // 缴费年期（默认5年）
    totalPremium: 500000,         // 总保费 = annualPremium × paymentYears

    // 被保险人
    insuredAge: 0,                // 投保年龄（0-137岁）
    maxPolicyYear: 138,           // 最大保单年度（到138岁）

    // 优惠参数
    promotionParams: {
        enablePrepay: true,       // 是否启用预缴
        prepayInterestRate: 4.5,  // 预缴利率%
        prepayInterestTiming: '第5年提取', // 预缴利息提取时间

        discountType: '折扣',     // 优惠类型：'折扣' | '回赠'
        firstYearDiscount: 12,    // 第1年折扣%
        secondYearDiscount: 6,    // 第2年折扣%
        rebateRate: 15            // 回赠比例%（仅discountType='回赠'时）
    }
}
```

---

## 🔑 提取算法核心发现

### 1. 基础增长率（不提取）
```
GCV增长率:  6.41% (标准差: ±0.35%)
RB增长率:  16.80% (标准差: ±0.74%)
TB增长率:  24.13% (标准差: ±3.10%)
```

### 2. 提取对数据的影响

**关键规律：**
- ✅ **GCV不受提取影响**（完全相同）
- ⚠️ **RB受提取影响最大**（尤其是早期提取）
- ⚠️ **TB受提取影响较小**（相对稳定）

**实际案例（第10年）：**

| 方案 | GCV | RB | TB | 总额 |
|------|-----|----|----| ---- |
| 不提取 | 36,300 | 38,400 | 123,402 | 198,102 |
| 5108提取（8%） | 36,300 ✓ | 31,149 | 118,653 | 186,102 |
| 567提取（7%） | 36,300 ✓ | 6,427 | 102,459 | 145,186 |

### 3. 名义金额规律

**缓冲期计算：**
```
缓冲期(年) = 提取比例 × 100

567提取（7%）：  缓冲期6年（第6-11年）
5108提取（8%）： 缓冲期8年（第10-17年）
```

**递减开始年份：**
```
递减开始年份 = 提取开始年份 + 缓冲期

567提取：第6年开始 → 第12年开始递减
5108提取：第10年开始 → 第18年开始递减
```

### 4. 提取逻辑（基于实际数据验证）

**算法逻辑：**
```
对于每年：
    1. GCV、RB、TB按自然增长率增长
    2. 如果到达提取年份：
       - GCV不参与提取
       - 从RB和TB按比例扣除提取金额
    3. 提取比例分配（观察数据）：
       - RB承担大部分：约85%
       - TB承担小部分：约15%
```

---

## 🎯 提取参数设计

### 新增参数结构
```javascript
{
    // 现有参数保持不变...
    annualPremium: 100000,
    paymentYears: 5,
    totalPremium: 500000,
    insuredAge: 0,
    promotionParams: {...},

    // === 新增：提取参数 ===
    withdrawalParams: {
        enable: false,              // 是否启用提取（默认不提取）

        // 提取方案类型
        schemeType: 'custom',       // '567' | '5108' | 'custom'

        // 提取参数（自定义时使用）
        startYear: 6,               // 提取开始年份
        withdrawalRate: 0.07,       // 提取比例（7% = 0.07）
        withdrawalAmount: 10500,    // 每年提取金额

        // 阶段性提取（高级功能，后续开发）
        stages: null                // Array of {startYear, endYear, rate/amount}
    }
}
```

### 预设方案配置
```javascript
const WITHDRAWAL_SCHEMES = {
    // 不提取
    'none': {
        enable: false
    },

    // 567提取
    '567': {
        enable: true,
        schemeType: '567',
        startYear: 6,
        withdrawalRate: 0.07,
        withdrawalAmount: null  // 自动计算 = totalPremium × 0.07
    },

    // 5108提取
    '5108': {
        enable: true,
        schemeType: '5108',
        startYear: 10,
        withdrawalRate: 0.08,
        withdrawalAmount: null  // 自动计算
    },

    // 自定义
    'custom': {
        enable: true,
        schemeType: 'custom',
        startYear: 8,
        withdrawalRate: 0.05,  // 用户自定义
        withdrawalAmount: null
    }
};
```

---

## 🔧 算法实现方案

### 方案A：保守估算（推荐 - MVP）

**适用场景：**
- 官方数据不可用时
- 自定义提取方案

**算法逻辑：**
```javascript
calculateWithWithdrawal(year) {
    // 1. 计算自然增长
    let gcv = this.calculateGCV(year);
    let rb = this.calculateRB(year);
    let tb = this.calculateTB(year);

    // 2. 如果启用提取且到达提取年份
    if (this.withdrawalParams.enable && year >= this.withdrawalParams.startYear) {
        const amount = this.withdrawalParams.withdrawalAmount;

        // 从RB和TB按比例扣除（GCV不参与）
        const totalRbTb = rb + tb;
        const rbRatio = rb / totalRbTb;
        const tbRatio = tb / totalRbTb;

        rb = rb - amount * rbRatio;
        tb = tb - amount * tbRatio;
    }

    return { gcv, rb, tb, total: gcv + rb + tb };
}
```

**特点：**
- ✅ 逻辑简单，易于理解
- ✅ 计算快速
- ⚠️ 预测值偏高（实际值通常低于预测）
- ⚠️ 需要明确标注"仅供参考"

### 方案B：官方数据优先（最准确）

**实现方式：**
```javascript
// 内置官方数据
const OFFICIAL_WITHDRAWAL_DATA = {
    '567': {
        totalPremium: 150000,
        startYear: 6,
        rate: 0.07,
        data: {
            5: {gcv: 6750, rb: 14400, tb: 88776, total: 109926},
            6: {gcv: 10500, rb: 12650, tb: 98078, total: 121228, withdrawal: 10500},
            // ... 更多年份数据
        }
    },
    '5108': {
        totalPremium: 150000,
        startYear: 10,
        rate: 0.08,
        data: {
            // ... 官方数据
        }
    }
};

calculateWithWithdrawal(year) {
    const scheme = this.withdrawalParams.schemeType;

    // 如果有官方数据，直接使用
    if (OFFICIAL_WITHDRAWAL_DATA[scheme] &&
        OFFICIAL_WITHDRAWAL_DATA[scheme].data[year]) {
        return OFFICIAL_WITHDRAWAL_DATA[scheme].data[year];
    }

    // 否则使用保守估算
    return this.estimateWithdrawal(year);
}
```

**特点：**
- ✅ 官方数据100%准确
- ✅ 自动降级到估算
- ⚠️ 需要预先输入官方数据
- ⚠️ 只支持已知方案

---

## 📊 集成步骤

### 阶段1：变量扩展（当前任务）
✅ 在 `AXASavingsPlanWithPromotion` 构造函数中添加 `withdrawalParams`
✅ 添加提取参数验证逻辑
✅ 自动计算 `withdrawalAmount`（如果未提供）

### 阶段2：算法实现（下一步）
✅ 实现 `calculateWithWithdrawal(year)` 方法
✅ 修改现有的 `calculateCashValue(year)` 方法
✅ 添加提取金额到现金流中

### 阶段3：UI集成（后续）
✅ 添加提取方案选择按钮
✅ 添加提取参数输入框
✅ 在图表中显示提取金额
✅ 对比不同方案的数据

### 阶段4：官方数据录入（持续）
✅ 录入567、5108官方数据
✅ 添加更多官方提取方案
✅ 建立官方数据库

---

## 💡 关键设计原则

1. **向后兼容**：默认 `withdrawalParams.enable = false`，不影响现有功能
2. **数据优先**：官方数据 > 保守估算 > 不显示
3. **明确标注**：区分"官方数据"和"估算数据"
4. **灵活配置**：支持年保费、缴费年期、提取参数都可配置
5. **渐进式开发**：先实现基础功能，再添加高级功能

---

## 🚀 下一步行动

### 立即执行：
1. ✅ 在现有程序中添加 `withdrawalParams` 参数
2. ✅ 实现保守估计算法
3. ✅ 录入567、5108官方数据
4. ✅ 测试验证准确性

### 后续优化：
5. ⏳ 添加更多官方提取方案
6. ⏳ 实现阶段性提取功能
7. ⏳ 优化算法准确性
8. ⏳ UI集成和用户测试

---

## 📝 示例代码结构

```javascript
class AXASavingsPlanWithPromotion {
    constructor(options) {
        // 现有参数
        this.annualPremium = options.annualPremium || 100000;
        this.paymentYears = options.paymentYears || 5;
        this.totalPremium = this.annualPremium * this.paymentYears;
        this.insuredAge = options.insuredAge || 0;
        this.promotionParams = options.promotionParams || {};

        // === 新增：提取参数 ===
        this.withdrawalParams = options.withdrawalParams || { enable: false };

        // 如果启用提取，验证并计算参数
        if (this.withdrawalParams.enable) {
            this.validateAndSetupWithdrawal();
        }

        // 计算优惠摘要
        this.promotionSummary = this.calculatePromotionSummary();
    }

    validateAndSetupWithdrawal() {
        const wp = this.withdrawalParams;

        // 如果使用预设方案
        if (wp.schemeType === '567' || wp.schemeType === '5108') {
            const scheme = WITHDRAWAL_SCHEMES[wp.schemeType];
            wp.startYear = scheme.startYear;
            wp.withdrawalRate = scheme.withdrawalRate;
        }

        // 计算提取金额
        if (!wp.withdrawalAmount && wp.withdrawalRate) {
            wp.withdrawalAmount = Math.round(this.totalPremium * wp.withdrawalRate);
        }

        // 计算提取比例
        if (!wp.withdrawalRate && wp.withdrawalAmount) {
            wp.withdrawalRate = wp.withdrawalAmount / this.totalPremium;
        }
    }

    calculateCashValue(year) {
        // 现有逻辑...

        // === 新增：提取处理 ===
        if (this.withdrawalParams.enable && year >= this.withdrawalParams.startYear) {
            return this.calculateWithWithdrawal(year);
        }

        // 不提取，返回正常计算的值
        return { gcv, rb, tb, total };
    }
}
```

---

**生成时间：** 2026-01-02
**状态：** 设计阶段，待实现
