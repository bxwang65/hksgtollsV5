# 周大福匠心传承2尊尚版 - 开发文档

## 产品基本信息

- **产品名称**: 周大福匠心传承2尊尚版
- **保险公司**: 周大福
- **投保年龄**: 0岁（可配置）
- **年缴保费**: $50,000/$100,000（可配置）
- **缴费年期**: 5年
- **总保费**: 年缴保费 × 5
- **最大年龄**: 128岁（vs AXA 138岁）

## 与AXA盛利II的主要区别

### 1. 现金价值组成
**AXA盛利II**: GCV + 复归红利现金价值（2部分）
**周大福CT2**: GCV + 复归红利面值 + 终期分红面值（3部分）

### 2. 产品期限
**AXA盛利II**: 到138岁
**周大福CT2**: 到128岁

### 3. IRR计算方法
**完全相同**: 现金流 = [-保费]×5 + [提取金额]×(year-5) + [退保现金价值]

## PDF数据提取规范

### 关键原则（绝对不能违反）

1. **一切以计划书为准** - 直接从PDF提取数据，不要推导或计算
2. **验证提取开始年份** - 必须是合理时间（10/15/18/20年等）
3. **使用正确的列** - 列8：退保现金价值（总额B+C+D=E）
4. **IRR验证** - 提取IRR ≤ 不提取IRR

### PDF表格结构（提取方案页面）

| 列号 | 名称 | 说明 | 是否用于IRR |
|------|------|------|-------------|
| 0 | 年龄 | - | - |
| 1 | 保单年度终结 | 年份 | ✓ |
| 2 | 缴付保费总额 | - | - |
| 3 | 提取金额* | 每年提取金额 | ✓（现金流） |
| 4 | 已提取金额总额(A) | 累计提取 | - |
| 5 | 保证现金价值(B) | GCV | - |
| 6 | 复归红利@(C) | 面值 | - |
| 7 | 终期分红@(D) | 面值 | - |
| 8 | **总额(B)+(C)+(D)=(E)** | **退保现金价值** | ✓✓✓ **正确列** |
| 9 | 退保发还金额及已提取金额总额(A)+(E) | 列8+列4 | ✗ **不能用** |
| 10 | 提取后之投保单位 | 剩余单位 | ✗ **不能用** |

### PDF提取常见问题

#### 问题1：表格提取不完整
**现象**: `extract_tables()` 提取的表格从中间年份开始（如第36年）
**原因**: PDF表格结构复杂，第一行可能是合并单元格（36-40岁）
**解决**: 先用 `extract_text()` 文本预览，查看完整数据范围

#### 问题2：用错列
**错误**: 用列9（956,503）= 退保发还金额及已提取金额总额
**正确**: 用列8（483,986）= 退保现金价值总额
**验证**: 列9 = 列8 + 已提取金额总额

#### 问题3：IRR异常
**现象**: 提取IRR > 不提取IRR（如7.76% > 6.31%）
**原因**: 用错了列或提取数据错误
**验证**: 提取IRR应该 ≤ 不提取IRR

## PDF解析流程（标准步骤）

```python
# 步骤1：文本预览，验证提取开始年份
page = pdf.pages[43]  # 第44页
text = page.extract_text()
lines = text.split('\n')

for line in lines:
    if '提取' in line:
        # 找第一次提取的年份
        if '22,500' in line or '75,000' in line:
            print(f"第一次提取：{line}")

# 步骤2：提取数据
for line in lines:
    parts = line.split()
    if len(parts) >= 10 and parts[0].isdigit():
        year = int(parts[0])
        withdrawal = int(parts[3].replace(',', ''))  # 列3：提取金额
        total_cv = int(parts[8].replace(',', ''))     # 列8：退保现金价值 ✓

# 步骤3：验证IRR
# 提取IRR应该 ≤ 不提取IRR
# 第10年提取方案的IRR应该 = 不提取IRR（因为还没开始提取）
```

## 预设提取方案

### 方案1：不提取
- 不提取任何金额
- 账户持续复利增长至128岁

### 方案2：567
- 第6年开始提取
- 提取比例：7%总保费
- 提取金额：$17,500/年（50k年缴）或 $35,000/年（100k年缴）
- 持续提取至128岁

### 方案3：5-18-15
- 第18年开始提取
- 提取比例：15%总保费
- 提取金额：$37,500/年（50k年缴）或 $75,000/年（100k年缴）
- 持续提取至128岁

### 方案4：10-9
- 第10年开始提取
- 提取比例：9%总保费
- 提取金额：$22,500/年（50k年缴）或 $45,000/年（100k年缴）
- 持续提取至128岁

## IRR计算核心逻辑

```javascript
// 现金流索引从0开始（不是1）
for (let y = 0; y < year; y++) {
    if (y < 5) {
        // 前5年：负保费
        cashFlows.push(-annualPremium);
    } else {
        // 第6年开始：提取金额
        const withdrawalYear = y + 1;
        const withdrawalData = scheme.data.find(d => d.year === withdrawalYear);
        const withdrawal = withdrawalData ? (withdrawalData.withdrawal || 0) : 0;
        cashFlows.push(withdrawal);
    }
}

// 第year年末：退保现金价值
cashFlows.push(total_cv);

// 计算IRR
const irr = irrCalculator.solve(cashFlows);
```

## 数据文件

### CSV文件路径
- `/Users/wangboxi/Desktop/GLL_Tools_test5/products/chowtaifook/data/chowtaifook_all_schemes_50k.csv`
  - 包含所有预设方案的完整数据（50k年缴）
  - 列：year, scheme, withdrawal, total_cv, irr

### 临时CSV文件（测试用）
- `/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_final_irr.csv` - 不提取
- `/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_with_cashflows.csv` - 567
- `/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_with_cashflows.csv` - 5-18-15
- `/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_10_9_column8.csv` - 10-9

## 核心算法类

### CT2Base.js
路径：`/Users/wangboxi/Desktop/GLL_Tools_test5/products/chowtaifook/core/CT2Base.js`

**关键方法**:
```javascript
class CT2BasePlan {
    // 计算不提取现金价值
    calculateCashValue(year) {
        const data = this.officialData.find(d => d.year === year);
        // 现金价值 = GCV + 复归红利面值 + 终期分红面值
        return data.guaranteed_cv + data.reversionary_bonus + data.terminal_bonus;
    }

    // 计算提取后现金价值
    calculateWithdrawalRemaining(year) {
        const scheme = this.withdrawalSchemes[this.currentScheme];
        const data = scheme.data.find(d => d.year === year);
        // 返回列8：退保现金价值（与不提取使用相同的列名）
        return data ? (data.total_cv || 0) : this.calculateCashValue(year);
    }

    // 计算不提取IRR
    calculateIRR(year) {
        const cashFlows = [];
        for (let y = 0; y < year; y++) {
            if (y < this.paymentYears) {
                cashFlows.push(-this.annualPremium);
            } else {
                cashFlows.push(0);
            }
        }
        cashFlows.push(this.calculateCashValue(year));
        return this.irrCalculator.solve(cashFlows) * 100;
    }

    // 计算提取IRR（考虑提取现金流）
    calculateWithdrawalIRR(year) {
        const cashFlows = [];
        const scheme = this.withdrawalSchemes[this.currentScheme];

        for (let y = 0; y < year; y++) {
            if (y < this.paymentYears) {
                cashFlows.push(-this.annualPremium);
            } else {
                const withdrawalYear = y + 1;
                const withdrawalData = scheme.data.find(d => d.year === withdrawalYear);
                const withdrawal = withdrawalData ? (withdrawalData.withdrawal || 0) : 0;
                cashFlows.push(withdrawal);
            }
        }

        cashFlows.push(this.calculateWithdrawalRemaining(year));
        return this.irrCalculator.solve(cashFlows) * 100;
    }
}
```

## 测试验证清单

### PDF解析验证
- [ ] 提取开始年份是否合理（10/15/18/20年）
- [ ] 使用的列是否正确（列8：退保现金价值）
- [ ] 提取金额是否正确（提取比例 × 总保费）

### IRR计算验证
- [ ] 第10年：不提取IRR = 提取IRR（如果还没开始提取）
- [ ] 提取IRR ≤ 不提取IRR（所有年份）
- [ ] 长期IRR收敛到6.5%左右

### 数据完整性
- [ ] 是否提取了完整128年数据
- [ ] 4个预设方案数据是否齐全
- [ ] CSV数据格式是否正确

## 常见错误及解决方案

### 错误1：识别错提取开始年份
**错误**: 把第10年开始识别成第36年开始
**原因**: 盲目使用 `extract_tables()`，表格从第36年开始显示
**解决**: 先用 `extract_text()` 文本预览，验证提取开始年份

### 错误2：用错列
**错误**: 使用列9（退保发还金额及已提取金额总额）
**原因**: 列9包含已提取金额，数值更大
**解决**: 必须使用列8（退保现金价值总额）
**验证**: 列9 = 列8 + 已提取金额总额

### 错误3：IRR异常
**错误**: 提取IRR 7.76% > 不提取IRR 6.31%
**原因**: 用了列9，导致退保现金价值虚高
**解决**: 使用列8，重新计算

### 错误4：现金流索引错误
**错误**: 使用 `for y in range(1, 6)` 从1开始
**正确**: 使用 `for y in range(year)` 从0开始
**验证**: 第10年IRR应该与官方数据接近

## 待完成事项

### 目录结构
- [ ] 创建 `utils/` 目录（共用AXA的，或独立）
- [ ] 创建 `data/` 目录（已有CSV）
- [ ] 创建 `config.js` 配置文件
- [ ] 创建 `WithdrawalSchemes.js` 提取方案数据

### 前端页面
- [ ] 简易计划书页面（类似AXA盛利II）
- [ ] PDF上传和解析功能
- [ ] 方案对比功能
- [ ] IRR展示功能

### 数据准备
- [x] 不提取方案数据（128年）
- [x] 567方案数据（128年）
- [x] 5-18-15方案数据（128年）
- [x] 10-9方案数据（128年）
- [ ] 其他保费档位（如100k年缴）

## 开发进度

- [x] 核心算法类（CT2Base.js）
- [x] PDF数据提取和验证
- [x] IRR计算验证
- [x] 4个预设方案数据
- [ ] 前端页面开发
- [ ] PDF自动解析功能
- [ ] 优惠/预缴功能

## 注意事项

1. **一次错误 = 失去客户信任**
   - 准确性 > 速度
   - 必须验证数据
   - 宁可多花时间验证，也不能输出错误信息

2. **一切以计划书为准**
   - 不要推导或计算
   - 直接从PDF提取数据
   - 验证数据合理性

3. **验证原则**
   - 提取IRR ≤ 不提取IRR
   - 第10年提取方案IRR应该 = 不提取IRR（如果还没开始提取）
   - 长期IRR应该收敛到相似水平

4. **客户体验**
   - 第一次展示就必须准确
   - 不会给第二次解释机会
   - 专业性体现在准确性

---

最后更新：2026-01-04
测试状态：所有4个预设方案验证通过✓
