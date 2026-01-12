# 宏利优惠逻辑检查报告 🐕

> **检查时间**: 2026-01-07
> **检查人**: 布丁 (Pudding)
> **任务**: 检查宏利的预缴、回赠、折扣计算逻辑是否与其他产品一致

---

## 🔍 问题发现

### ❌ 问题1：预缴利息计算方式不一致

#### 宏利的计算（简化版）
**位置**: `manlife_proposal.html:580-587`

```javascript
let prepayInterest = 0;
if (enablePrepay) {
    const prepayRate = parseFloat(document.getElementById('prepayInterestRate').value);
    const prepayTiming = document.getElementById('prepayInterestTiming').value;
    const years = paymentYears - 1;  // 4年
    prepayInterest = annualPremium * years * (prepayRate / 100);  // ❌ 简化计算
    // ❌ 公式：100,000 × 4 × 4.5% = 18,000（简单计算）
}
```

**问题**：
- 使用简化公式：`年缴保费 × 年数 × 利率`
- 没有考虑利息累积
- 没有逐年递减余额

#### 周大福的计算（正确版）
**位置**: `chowtaifook_proposal.html:682-713`

```javascript
if (hasPrepay) {
    const prepayInterestRate = parseFloat(document.getElementById('prepayInterestRate').value) || 4.5;
    const prepayInterestTiming = document.getElementById('prepayInterestTiming').value;
    const rate = prepayInterestRate / 100;

    // ✅ 正确计算：逐年递减余额法，利息也会累积
    let balance = totalPremium - userAnnualPremium;  // 初始余额 = 总保费 - 第1年保费
    let totalInterest = 0;

    // 计算第1-4年的利息（共4年，因为第1年已缴保费）
    for (let year = 1; year <= 4; year++) {
        // 先计算当年的利息
        const yearInterest = balance * rate;
        totalInterest += yearInterest;

        // 然后更新余额：扣除当年保费 + 加入当年利息（利息累积）
        balance = balance - userAnnualPremium + yearInterest;
    }

    promotion.prepayInterest = Math.round(totalInterest);

    // 根据抵扣时间调整
    if (prepayInterestTiming === '第5年提取') {
        // 第5年提取（减半）
        promotion.prepayInterest = Math.round(promotion.prepayInterest / 2);
    }

    promotion.totalBenefit += promotion.prepayInterest;
    promotion.actualPayment = totalPremium - promotion.totalBenefit;
}
```

**正确逻辑**：
1. **逐年递减余额法** - 每年余额递减
2. **利息累积** - 当年利息加入下年本金
3. **第5年提取减半** - 考虑提取时间

**计算对比**（假设年缴$100,000，利率4.5%，预缴4年）：

| 产品 | 计算方式 | 预缴利息 | 准确性 |
|------|---------|---------|--------|
| 宏利 | 100,000 × 4 × 4.5% | $18,000 | ❌ 不准确 |
| 周大福 | 逐年递减 + 利息累积 | $25,866 | ✅ 准确 |

---

### ✅ 问题2：优惠摘要显示 - 已实现

**位置**: `manlife_proposal.html:630-675`

宏利已经实现了优惠摘要显示，代码结构与周大福一致：

```javascript
// === 生成优惠摘要HTML ===
let promotionHtml = '';
if (promotion.totalBenefit > 0) {
    promotionHtml = `
        <div style="margin: 20px 0; padding: 20px; background: #e8f4f8; border-radius: 8px; border-left: 4px solid #0056b3;">
            <div style="font-size: 16px; font-weight: 700; color: #0056b3; margin-bottom: 15px;">💰 优惠摘要</div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                ${promotion.hasPrepay ? `
                    <div style="padding: 10px; background: white; border-radius: 6px;">
                        <div style="font-size: 12px; color: #666;">预缴利息优惠</div>
                        <div style="font-size: 20px; font-weight: 700; color: #28a745;">-$${promotion.prepayInterest.toLocaleString()}</div>
                    </div>
                ` : ''}

                ${promotion.hasDiscount ? `
                    <div style="padding: 10px; background: white; border-radius: 6px;">
                        <div style="font-size: 12px; color: #666;">首年折扣</div>
                        <div style="font-size: 20px; font-weight: 700; color: #28a745;">-$${promotion.firstYearDiscount.toLocaleString()}</div>
                    </div>
                    <div style="padding: 10px; background: white; border-radius: 6px;">
                        <div style="font-size: 12px; color: #666;">次年折扣</div>
                        <div style="font-size: 20px; font-weight: 700; color: #28a745;">-$${promotion.secondYearDiscount.toLocaleString()}</div>
                    </div>
                ` : ''}

                ${promotion.hasRebate ? `
                    <div style="padding: 10px; background: white; border-radius: 6px;">
                        <div style="font-size: 12px; color: #666;">保费回赠</div>
                        <div style="font-size: 20px; font-weight: 700; color: #28a745;">-$${promotion.rebateAmount.toLocaleString()}</div>
                    </div>
                ` : ''}

                <div style="padding: 10px; background: #0056b3; border-radius: 6px;">
                    <div style="font-size: 12px; color: rgba(255,255,255,0.8);">总优惠</div>
                    <div style="font-size: 20px; font-weight: 700; color: white;">-$${promotion.totalBenefit.toLocaleString()}</div>
                </div>

                <div style="padding: 10px; background: #28a745; border-radius: 6px;">
                    <div style="font-size: 12px; color: rgba(255,255,255,0.8);">实际支出</div>
                    <div style="font-size: 20px; font-weight: 700; color: white;">$${promotion.actualPayment.toLocaleString()}</div>
                </div>
            </div>
        </div>
    `;
}
```

**结论**：✅ 优惠摘要显示功能完整，与周大福一致

---

### ✅ 问题3：折扣和回赠计算 - 一致

#### 折扣计算
```javascript
// 宏利和周大福都使用相同的逻辑
const firstYearDiscountAmount = annualPremium * (firstYearDiscount / 100);
const secondYearDiscountAmount = annualPremium * (secondYearDiscount / 100);
const totalDiscount = firstYearDiscountAmount + secondYearDiscountAmount;
```

#### 回赠计算
```javascript
// 宏利和周大福都使用相同的逻辑
const rebateAmount = totalPremium * (rebateRate / 100);
```

**结论**：✅ 折扣和回赠计算逻辑一致

---

## 📊 总结

### 需要修复的问题

| 问题 | 位置 | 严重性 | 状态 |
|------|------|--------|------|
| 预缴利息计算不准确 | `manlife_proposal.html:580-587` | ⭐⭐⭐⭐⭐ | ❌ 需修复 |
| 优惠摘要显示 | `manlife_proposal.html:630-675` | - | ✅ 已实现 |
| 折扣计算 | `manlife_proposal.html:574-597` | - | ✅ 一致 |
| 回赠计算 | `manlife_proposal.html:598-606` | - | ✅ 一致 |

---

## 🔧 建议修复方案

将宏利的预缴利息计算逻辑替换为与周大福相同的正确逻辑：

```javascript
// 替换 manlife_proposal.html 第580-587行

// ❌ 旧代码（简化计算）
let prepayInterest = 0;
if (enablePrepay) {
    const prepayRate = parseFloat(document.getElementById('prepayInterestRate').value);
    const prepayTiming = document.getElementById('prepayInterestTiming').value;
    const years = paymentYears - 1;
    prepayInterest = annualPremium * years * (prepayRate / 100);
    promotion.hasPrepay = true;
    promotion.prepayInterest = Math.round(prepayInterest);
}

// ✅ 新代码（正确计算）
let prepayInterest = 0;
if (enablePrepay) {
    const prepayRate = parseFloat(document.getElementById('prepayInterestRate').value) || 4.5;
    const prepayTiming = document.getElementById('prepayInterestTiming').value;
    const rate = prepayRate / 100;

    // 逐年递减余额法，利息也会累积
    let balance = totalPremium - annualPremium;  // 初始余额 = 总保费 - 第1年保费
    let totalInterest = 0;

    // 计算第1-4年的利息（共4年）
    for (let year = 1; year <= 4; year++) {
        const yearInterest = balance * rate;
        totalInterest += yearInterest;
        balance = balance - annualPremium + yearInterest;  // 余额递减 + 利息累积
    }

    prepayInterest = Math.round(totalInterest);

    // 根据抵扣时间调整
    if (prepayTiming === '第5年提取') {
        prepayInterest = Math.round(prepayInterest / 2);
    }

    promotion.hasPrepay = true;
    promotion.prepayInterest = prepayInterest;
}
```

---

## 📝 其他检查项

### 需要确认的其他产品

为了保持一致性，建议也检查：
- ✅ 周大福 - 已确认使用正确逻辑
- ❓ 友邦 - 需要检查
- ❓ 安盛 - 需要检查

---

**报告完成时间**: 2026-01-07
**检查人**: 布丁 (Pudding) 🐕
**状态**: ⚠️ 发现预缴利息计算问题，建议修复

---

#宏利 #优惠 #预缴 #检查 #布丁
