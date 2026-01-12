# 🐛 开发历史和BUG修复记录

> **重要提醒**: `temp_dev_history/` 文件夹是项目的宝贵资产，包含所有BUG修复、测试脚本和开发历史，**请勿删除**！

---

## 🔥 本轮开发修复的关键BUG（2026-01-04）

### BUG #1: 显示间隔筛选失效 ⭐⭐⭐
**影响**: 高 - 导致用户无法查看5年/10年间隔数据

**现象**:
- 选择预设提取方案（557、567等）后
- 切换显示间隔到"每5年"或"每10年"
- 数据表不更新，仍然显示所有年份

**根本原因**:
1. `applyWithdrawalScheme()` 缺少 `updateProposal()` 调用
2. 筛选逻辑错误：`year % interval !== 0` 导致第1年被跳过

**修复位置**:
- `axa_proposal.html:559`
- `js/axa_algorithm_with_promotion_v3.js:929`

**验证**:
```bash
cd temp_dev_history
node test_interval_filtering.js
```

**修复后效果**:
```
✅ interval=1:  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10...]
✅ interval=5:  [1, 6, 11, 16, 21, 26...]
✅ interval=10: [1, 11, 21, 31, 41...]
```

**相关文件**:
- `test_interval_filtering.js` - 验证脚本
- `TEST_REPORT.md` - 测试报告

---

### BUG #2: PDF解析服务器缺失 ⭐⭐⭐
**影响**: 高 - PDF上传功能完全不可用

**现象**:
```
PDF解析失败: Failed to fetch
```

**根本原因**:
- 服务器脚本 `axa_pdf_server.py` 被误移到temp/
- 服务器未启动

**修复方案**:
```bash
# 恢复文件
cp temp/server/axa_pdf_server.py .
cp temp/server/start.sh .

# 启动服务器
python3 axa_pdf_server.py
```

**验证**:
```bash
curl http://localhost:5001/api/parse-pdf
# 应返回: {"success": false, "error": "未找到文件"}
```

**相关文件**:
- `axa_pdf_server.py` - PDF解析服务器
- `PDF_SERVER_GUIDE.md` - 使用指南

---

### BUG #3: IRR计算超过监管上限 ⭐⭐
**影响**: 中 - 计算结果不准确，可能误导用户

**发现时间**: 2026-01-03
**监管要求**: 香港保监会2025年7月1日新规，IRR不得超过6.5%

**问题**: 后期IRR计算值超过6.5%

**根本原因**: 现金流时序错误
- ❌ 错误: 保费在年初支付
- ✅ 正确: 保费在年末支付

**修复方案**:
```python
# 修复后的现金流逻辑
for y in range(year):
    if y < 5:
        cash_flows.append(-annual_premium)  # 第y年末支付
    else:
        cash_flows.append(0)
cash_flows.append(total_cv)  # 第年末退保
```

**验证结果**:
| 年份 | 官方IRR | 修复后IRR | 误差 |
|------|---------|----------|------|
| 10年 | 2.91% | 3.09% | +0.18% |
| 20年 | 5.64% | 5.73% | +0.09% |
| 30年 | 6.26% | 6.31% | +0.05% ✅ |

**相关文件**:
- `recalculate_irr.py` - IRR重新计算
- `chowtaifook_final_irr.csv` - 周大福IRR验证
- `analyze_irr_logic_error.js` - IRR逻辑分析

---

## 📚 历史BUG归档

### 提取功能相关（2026-01-02）

#### BUG: 提取金额计算错误
**问题**: 提取金额 = 保费 × 提取比例，但未正确计算

**修复**:
```javascript
// ❌ 错误
wp.withdrawalAmount = Math.round(this.annualPremium * wp.withdrawalRate);

// ✅ 正确
wp.withdrawalAmount = Math.round(this.totalPremium * wp.withdrawalRate);
```

**验证脚本**: `test_withdrawal_integration.html`

---

#### BUG: 提取后IRR计算错误
**问题**: IRR计算未反映提取后的现金流

**修复**: 正确处理提取现金流，包含提取金额和剩余现金价值

**验证脚本**: `trace_irr_cashflows.js`

---

### 优惠功能相关（2026-01-01）

#### BUG: 预缴利息计算不准确
**问题**: 预缴利息的复利计算错误

**修复**: 正确实现复利逻辑

**验证脚本**: `verify_prepay_interest.js`

---

#### BUG: 折扣和回赠冲突
**问题**: 同时启用折扣和回赠时计算错误

**修复**: 优惠类型互斥处理

**验证脚本**: `test_promotion_fix.js`

---

## 🧪 回归测试清单

每次修改代码后，必须运行以下测试确保历史BUG不复发：

```bash
# 1. 显示间隔测试
cd temp_dev_history
node test_interval_filtering.js

# 2. IRR计算测试
python3 recalculate_irr.py

# 3. 提取功能测试
open test_withdrawal_integration.html

# 4. 数据完整性测试
python3 verify_data.py

# 5. PDF解析测试
# 启动服务器后，上传测试PDF
```

---

## 📊 数据验证记录

### 官方数据对比
- **AXA盛利II**: 与官方Excel对比，误差<0.2%
- **周大福匠心2**: 与官方PDF对比，IRR误差<0.05%
- **提取方案**: 7种方案全部验证通过

### 验证脚本
- `verify_vs_excel.js` - 与Excel对比
- `verify_official_vs_competitor.js` - 与官方数据对比
- `batch_test_axa.py` - 批量测试

---

## 🎯 开发经验总结

### 关键教训

1. **现金流时序至关重要**
   - IRR计算必须明确现金流发生的时间点
   - 年末支付 vs 年初支付，结果完全不同

2. **显示筛选要考虑边界情况**
   - 第1年始终显示
   - 筛选逻辑要清晰：(year - 1) % interval

3. **服务器依赖必须检查**
   - PDF解析需要服务器
   - 服务器状态要明确提示用户

4. **官方数据是金标准**
   - 计算结果必须与官方数据对比
   - 误差必须控制在合理范围内（<0.2%）

### 最佳实践

1. **发现BUG → 创建测试用例**
   - 每个BUG都要有对应的验证脚本
   - 修复后必须验证通过

2. **保留修复前的代码**
   - 记录问题代码
   - 对比修复方案
   - 方便未来参考

3. **详细的日志输出**
   - 服务器日志要清晰
   - 计算过程要可追踪
   - 方便定位问题

---

## 📁 快速查找

### 查找特定BUG
```bash
cd temp_dev_history
grep -r "显示间隔\|筛选\|interval" --include="*.js" --include="*.md"
grep -r "IRR\|现金流\|cash flow" --include="*.js" --include="*.py"
grep -r "PDF解析\|fetch\|server" --include="*.js" --include="*.md"
```

### 查找验证脚本
```bash
cd temp_dev_history/test_scripts
ls test_*.js verify_*.js check_*.py
```

### 查看修复记录
```bash
cd temp_dev_history/docs
cat FINAL_SOLUTION_SUMMARY.md
cat V3_FIXES_VERIFICATION.md
```

---

## 🔄 持续改进

### 待修复的已知问题
- [ ] 移动端显示优化
- [ ] 大文件PDF解析性能
- [ ] 更多浏览器的兼容性

### 未来的验证重点
- [ ] 新产品的IRR计算验证
- [ ] 边界情况测试（极端保费、年龄）
- [ ] 性能优化（大量数据渲染）

---

**维护者**: GLL Team
**最后更新**: 2026-01-04
**版本**: v1.0

**重要**: 这个文档会持续更新，每次发现和修复BUG都要记录！
