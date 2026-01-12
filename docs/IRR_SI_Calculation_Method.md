# 保险储蓄计划IRR和SI计算方法（通用版）

## 适用场景
- 所有储蓄类保险产品（分红险、万能险等）
- 适用于任何保险公司的官方计划书PDF数据提取

---

## 1. IRR（内部收益率）计算

### 1.1 核心公式
使用XIRR算法（牛顿迭代法），计算使净现值(NPV)=0的折现率。

### 1.2 现金流构建

#### **不提取方案**
```
现金流数组：[-年缴保费, -年缴保费, -年缴保费, -年缴保费, -年缴保费, 0, 0, ..., +退保发还金额]
索引对应：  t=0        t=1        t=2        t=3        t=4    t=5  t=6       t=年份

说明：
- t=0到t=4：前5年缴费期，每年投入年缴保费（负现金流）
- t=5及以后：无缴费，无现金流
- t=年份：期末退保发还金额（正现金流）
```

#### **提取方案**
```
现金流数组：[-年缴保费, -年缴保费, ..., -年缴保费+年提取金额, 年提取金额, ..., +退保发还金额]
索引对应：  t=0        t=1               t=5                  t=6           t=年份

说明：
- t=0到t=4：前5年缴费期，每年投入年缴保费（负现金流）
- t=5：缴费期结束但开始提取（-年缴保费 + 年提取金额）
- t=6及以后：只提取，不缴费（+年提取金额）
- t=年份：期末退保发还金额（正现金流）
```

### 1.3 实现代码

```python
def calculate_xirr(cash_flows):
    """
    计算XIRR (内部收益率)

    cash_flows: 现金流数组，索引0=第1年，索引1=第2年...
                  负数=支出（保费），正数=收入（提取+退保金额）
    """
    if not cash_flows or len(cash_flows) < 7:
        return None

    year = len(cash_flows) - 1  # 最后一个索引是年数

    def npv(rate):
        """计算净现值"""
        sum_value = 0
        for t in range(year + 1):
            if cash_flows[t] != 0:
                sum_value += cash_flows[t] / pow(1 + rate, t)
        return sum_value

    # 使用牛顿迭代法
    rate = 0.1  # 初始猜测10%

    for _ in range(100):
        # 计算NPV
        f = npv(rate)

        # 如果NPV足够小，返回结果
        if abs(f) < 0.01:
            return rate * 100

        # 计算导数（数值微分）
        h = 0.0001
        f_prime = (npv(rate + h) - npv(rate - h)) / (2 * h)

        if f_prime == 0:
            break

        new_rate = rate - f / f_prime

        # 收敛判断
        if abs(new_rate - rate) < 0.000001:
            return new_rate * 100

        rate = max(-0.99, min(2, new_rate))  # 限制在合理范围

    return rate * 100
```

### 1.4 构建现金流的代码

```python
# ⭐ 计算现金流
cash_flows = [0] * (year + 1)

# 1. 添加缴费期现金流（负数）
for t in range(0, min(year, 5)):  # 5年缴费期
    cash_flows[t] = -annual_premium

# 2. 提取方案：添加每年的提取金额作为正向现金流
if withdrawal_start_year:
    for t in range(withdrawal_start_year - 1, min(year, withdrawal_start_year + 20)):
        if t < year:  # 确保不超过当前年
            cash_flows[t] = (cash_flows[t] if cash_flows[t] else 0) + withdrawal_amount

# 3. 添加期末现金流（正数）
cash_flows[year] = (cash_flows[year] if cash_flows[year] else 0) + surrender_value

# 4. 计算IRR
irr = calculate_xirr(cash_flows)
```

---

## 2. SI（单利）计算

### 2.1 核心公式

#### **不提取方案**
```
SI = (退保发还金额 - 总保费) / (总保费 × 平均投入年限3年) × 100%

说明：
- 总保费 = 年缴保费 × 5（假设5年缴费期）
- 平均投入年限 = 3年（(1+2+3+4+5)/5 = 3）
- 为什么用3年：因为5年分期缴费，资金是逐步投入的
```

#### **提取方案**
```
SI = (已提取总额 + 退保发还金额 - 总保费) / (总保费 × 平均投入年限3年) × 100%

说明：
- 已提取总额 = 年提取金额 × 提取年数
- 退保发还金额 = PDF中的退保发还金额（不含提取）
- 平均投入年限 = 3年
```

### 2.2 为什么平均投入年限是3年？

**原因**：5年分期缴费，资金逐步投入
- 第1年：投入100,000（存了10年）
- 第2年：投入100,000（存了9年）
- 第3年：投入100,000（存了8年）
- 第4年：投入100,000（存了7年）
- 第5年：投入100,000（存了6年）

平均投入年限 = (1+2+3+4+5)/5 = **3年**

这样计算的单利符合保险业惯例，且 **SI > IRR** ✅

### 2.3 实现代码

```python
def calculate_si(total_premium, cv, years, is_withdrawal=False,
                 withdrawal_amount=0, withdrawal_start_year=None, current_year=None):
    """
    计算单利

    total_premium: 总保费
    cv: 退保发还金额（不含提取）
    years: 年数
    is_withdrawal: 是否提取方案
    withdrawal_amount: 年提取金额
    withdrawal_start_year: 提取开始年份
    current_year: 当前年份
    """
    if years == 0 or total_premium == 0:
        return 0

    # ⭐ 平均投入年限 = 3年（5年缴费的平均）
    avg_investment_years = 3

    # 不提取方案
    if not is_withdrawal:
        profit = cv - total_premium
        si = (profit / total_premium / avg_investment_years) * 100
        return si

    # 提取方案
    if withdrawal_start_year and current_year >= withdrawal_start_year:
        # 计算已提取总额
        withdrawal_years = current_year - withdrawal_start_year + 1
        total_withdrawal = withdrawal_amount * withdrawal_years

        # SI = (已提取总额 + 退保发还金额 - 总保费) / (总保费 × 3)
        profit = (total_withdrawal + cv) - total_premium
        si = (profit / total_premium / avg_investment_years) * 100
        return si
    else:
        # 还未到提取年份，按不提取计算
        profit = cv - total_premium
        si = (profit / total_premium / avg_investment_years) * 100
        return si
```

---

## 3. 不同保险公司的差异

### 3.1 相同部分
- **IRR计算方法**：所有公司都使用XIRR算法
- **SI计算公式**：所有公司都用平均投入年限3年
- **现金流逻辑**：不提取vs提取的逻辑相同

### 3.2 不同部分（需自定义）

| 项目 | 周大福匠心传承2 | 安盛盛利II | 其他公司 |
|------|---------------|-----------|---------|
| **PDF提取页码** | 第44-47页（索引43-46） | 需确认 | 需确认 |
| **数据列数** | 11列 | 需确认 | 需确认 |
| **列1** | 年龄 | 需确认 | 需确认 |
| **列2** | 保单年度 | 需确认 | 需确认 |
| **列3** | 缴费保费总额 | 需确认 | 需确认 |
| **列4** | 提取金额 | 需确认 | 需确认 |
| **列9** | 退保发还金额总额B+C+D=(E) | 需确认 | 需确认 |
| **列10** | 退保发还金额及已提取金额总额 | 需确认 | 需确认 |
| **最大保单年度** | 128年 | 138年 | 需确认 |
| **缴费年期** | 5年 | 可选 | 需确认 |

---

## 4. PDF数据提取要点

### 4.1 识别提取方案
```python
# 通过提取金额列识别提取方案
if withdrawal > 0 and withdrawal_start_year is None:
    withdrawal_start_year = year
    withdrawal_amount = withdrawal
    withdrawal_rate = round(withdrawal / total_premium * 100, 2)
```

### 4.2 提取关键数据列
```python
# 匹配数据行的正则表达式（11列）
pattern = r'^(\d+)\s+(\d+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)'

# 列1: 年龄
age = int(match.group(1))

# 列2: 保单年度
year = int(match.group(2))

# 列3: 缴费保费总额
premium = int(match.group(3).replace(',', ''))

# 列4: 提取金额
withdrawal = int(match.group(4).replace(',', ''))

# 列9: 退保发还金额总额（不含提取）
cv = int(match.group(9).replace(',', ''))

# 列10: 退保发还金额及已提取金额总额（含提取）
cv_with_wd = int(match.group(10).replace(',', ''))
```

### 4.3 注意事项
- ⚠️ **不要使用"缴费保费总额"（列3）作为累积已缴保费**，需重新计算
- ⚠️ **提取方案必须用cv_with_wd（列10）计算IRR**
- ⚠️ **不提取方案用cv（列9）计算IRR**
- ✅ **重新计算累积已缴保费**：`actualPaid = min(year, 5) × 年缴保费`

---

## 5. 验证计算正确性

### 5.1 IRR验证
```python
# 第10年，不提取方案
# 输入：年缴100,000，5年缴费，第10年退保638,233
# 预期IRR：约3.09%（复利）

# 第10年，567提取方案
# 输入：年缴100,000，第6年开始提取35,000/年，第10年退保449,186
# 预期IRR：约3.15%（复利）
```

### 5.2 SI验证
```python
# 第10年，不提取方案
# SI = (638,233 - 500,000) / (500,000 × 3) × 100% = 9.22%
# ✅ SI > IRR

# 第10年，567提取方案
# SI = (35,000×5 + 449,186 - 500,000) / (500,000 × 3) × 100% = 8.28%
# ✅ SI > IRR
```

### 5.3 关键验证点
- ✅ **SI必须大于IRR**（对于正收益情况）
- ✅ **IRR应该在合理范围**（0%-7%）
- ✅ **提取方案的IRR通常略低于不提取方案**
- ✅ **随年限增长，IRR趋近封顶值**（如6.5%）

---

## 6. 常见错误排查

### 6.1 IRR异常（负数或超大）
**问题**：IRR显示-95%或超过100%

**原因**：
- 现金流构建错误
- 提取方案没有加提取金额作为正向现金流
- 用了错误的cv字段（提取方案用了cv而非cv_with_wd）

**解决**：
```python
# ✅ 正确：提取方案用cv_with_wd
if withdrawal_start_year:
    final_cv = data.get('cv_with_wd', data['cv'])
else:
    final_cv = data['cv']
```

### 6.2 SI < IRR
**问题**：SI计算值小于IRR

**原因**：用了总年限（如10年）作为分母

**解决**：
```python
# ✅ 正确：用平均投入年限3年
avg_investment_years = 3
si = (profit / total_premium / avg_investment_years) * 100
```

### 6.3 累积已缴保费显示减少
**问题**：已缴保费从第7年开始减少

**原因**：直接使用了PDF中的"缴费保费总额"列

**解决**：
```python
# ✅ 正确：重新计算累积已缴保费
paidYears = Math.min(item.year, 5)  # 最多5年
actualPaid = paidYears × userAnnualPremium
```

---

## 7. 完整工作流程

### 步骤1：提取PDF数据
1. 确认PDF页码（如周大福：第44-47页）
2. 确认数据列数（如周大福：11列）
3. 提取所有年份数据（year, age, premium, withdrawal, cv, cv_with_wd）

### 步骤2：识别提取方案
1. 检查withdrawal列
2. 确定withdrawal_start_year和withdrawal_amount
3. 计算withdrawal_rate

### 步骤3：计算IRR和SI
1. 构建现金流数组
2. 调用calculate_xirr()
3. 调用calculate_si()

### 步骤4：生成官方数据文件
1. 保存为JSON
2. 转换为JS格式
3. 前端加载使用

### 步骤5：前端按比例缩放
1. 用户输入任意年缴保费
2. 计算scaleRatio = 用户保费 / 官方保费
3. 所有金额字段 × scaleRatio
4. IRR和SI保持不变（百分比）

---

## 8. 文件清单

| 文件名 | 用途 |
|--------|------|
| `extract_[company]_schemes.py` | 提取官方PDF数据，计算IRR和SI |
| `js/[company]_official_data_v*.js` | 官方数据文件（前端加载） |
| `[company]_proposal.html` | 前端展示页面 |
| `[company]_pdf_server.py` | PDF上传解析服务器 |

---

## 9. 预缴利息计算（优惠功能）

### 9.1 预缴利息的正确算法

**使用逐年递减余额法（复利累积）**

```javascript
// 输入参数
const annualPremium = 100000;  // 年缴保费
const totalPremium = annualPremium * 5;  // 总保费（5年缴费）
const prepayInterestRate = 4.5;  // 预缴利率（%）
const rate = prepayInterestRate / 100;  // 转换为小数

// ⭐ 正确计算：逐年递减余额法，利息也会累积
// 初始余额 = 总保费 - 第1年保费（即第2-5年的保费）
let balance = totalPremium - annualPremium;  // 400,000
let totalInterest = 0;

// 计算第1-4年的利息（共4年，因为第1年已缴保费）
for (let year = 1; year <= 4; year++) {
    // 1. 先计算当年的利息
    const yearInterest = balance * rate;
    totalInterest += yearInterest;

    // 2. 然后更新余额：扣除当年保费 + 加入当年利息（利息累积）
    balance = balance - annualPremium + yearInterest;
}

prepayInterest = Math.round(totalInterest);
```

### 9.2 计算示例（年缴100,000，利率4.5%）

| 年份 | 期初余额 | 当年利息 | 期末余额 = 期初 - 保费 + 利息 |
|------|---------|---------|----------------------------|
| 第1年 | 400,000 | 18,000 | 318,000 |
| 第2年 | 318,000 | 14,310 | 232,310 |
| 第3年 | 232,310 | 10,454 | 142,764 |
| 第4年 | 142,764 | 6,424 | 49,188 |

**总利息 = 18,000 + 14,310 + 10,454 + 6,424 = 49,188**

### 9.3 抵扣时间调整

```javascript
const prepayInterestTiming = document.getElementById('prepayInterestTiming').value;

// 根据抵扣时间调整
if (prepayInterestTiming === '第5年提取') {
    // 第5年提取（减半）
    prepayInterest = Math.round(prepayInterest / 2);
}
// 如果是"预缴时直接抵扣"，则使用全额
```

**示例：**
- 预缴时直接抵扣：49,188
- 第5年提取：49,188 ÷ 2 = **24,594**

### 9.4 实际支付金额计算

```javascript
const totalBenefit = prepayInterest + firstYearDiscount + secondYearDiscount + rebateAmount;
const actualPayment = totalPremium - totalBenefit;
```

### 9.5 为什么不能用简单利息？

**❌ 错误的简单算法：**
```javascript
const prepayYears = 4;
prepayInterest = Math.round(totalPremium * (prepayInterestRate / 100) * prepayYears);
// = 500,000 × 4.5% × 4 = 90,000（错误！）
```

**问题：**
- 没有考虑每年余额递减（每年缴100,000保费后，余额减少）
- 没有考虑利息累积（利息也会产生利息）

**正确结果 vs 错误结果：**
- ✅ 逐年递减余额法：49,188
- ❌ 简单利息法：90,000（几乎多了一倍！）

---

## 10. 版本记录

- **V1.1** (2026-01-05): 添加预缴利息算法
- 预缴利息使用逐年递减余额法（复利累积）
- 支持预缴时抵扣和第5年提取两种方式
- 第5年提取时利息减半

- **V1.0** (2026-01-05): 周大福匠心传承2尊尚版实现
- 支持不提取、567、5-18-15、10-9四种预设方案
- IRR使用XIRR算法，SI使用平均投入年限3年
- 官方数据包含cv和cv_with_wd字段
- 前端支持按比例缩放所有金额

---

**重要提示**：
- 本文档适用于所有储蓄类保险产品
- 不同公司只需修改PDF提取页码和数据列数
- IRR和SI计算逻辑保持不变
- 必须验证SI > IRR才能确保计算正确
