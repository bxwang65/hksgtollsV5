# 修复不提领计划书生成功能

## 🐛 问题描述

**发现时间**: 2026-01-06 22:50

**问题现象**:
删除"不提领（官方数据）"选项后，当用户选择「是否启用提取」→「否（不提取）」时：
- ❌ 方案描述显示不正确
- ❌ 可能无法正常生成不提领计划书

**根本原因**:
删除"不提领（官方数据）"选项时，只删除了HTML和JavaScript中的配置，但没有更新`updateProposal()`函数中的逻辑，导致当`enableWithdrawal = false`时，方案描述没有正确设置。

---

## 🔧 修复方案

### 修改位置1：友邦寰宇盈活
**文件**: `products/aia/aia_proposal.html`
**位置**: 第1271-1279行

**修改前**:
```javascript
// 收集提取参数
const enableWithdrawal = document.getElementById('enableWithdrawal').value === 'true';
let withdrawalParams = { enable: false };

if (enableWithdrawal) {
    withdrawalParams = {
        // ...
    };
}
```

**修改后**:
```javascript
// 收集提取参数
const enableWithdrawal = document.getElementById('enableWithdrawal').value === 'true';
let withdrawalParams = { enable: false };

// ⭐ 设置方案描述
const schemeDescription = document.getElementById('schemeDescription');
if (!enableWithdrawal) {
    schemeDescription.textContent = '不提取方案';
}

if (enableWithdrawal) {
    withdrawalParams = {
        // ...
    };
}
```

### 修改位置2：周大福盛利2
**文件**: `products/chowtaifook_ct2/ct2_proposal.html`
**位置**: 第1244-1252行

**修改内容**: 与友邦完全相同

---

## ✅ 修复后的功能

### 用户流程1：生成不提领计划书

1. 选择「是否启用提取」→「否（不提取）」
2. 输入被保险人年龄、年缴保费
3. （可选）选择优惠类型（预缴/折扣/回赠）
4. 点击「生成计划书」
5. ✅ 显示方案描述：「不提取方案」
6. ✅ 生成表格数据：
   - 有年龄、保单年度
   - 有已缴保费
   - 有现金价值
   - 无提取金额（withdrawal = 0）
7. ✅ 可以正常导出（图片/Excel/PDF）

### 用户流程2：生成提领计划书（上传PDF）

1. 选择「是否启用提取」→「是（启用提取）」
2. 选择「提取方案」→「自定义（仅支持上传计划书）」
3. 上传官方PDF计划书
4. ✅ 显示方案描述：「自定义方案（从官方PDF导入）」
5. ✅ 生成表格数据：
   - 所有数据来自PDF
   - 有提取金额
6. ✅ 可以正常导出

### 用户流程3：生成提领计划书（预设方案）

1. 选择「是否启用提取」→「是（启用提取）」
2. 选择「提取方案」→「567方案」或「5-18-15方案」或「10-9方案」
3. ✅ 显示方案描述：「567方案（第6年7%）」
4. ✅ 生成表格数据：
   - 根据预设方案计算
   - 有提取金额
5. ✅ 可以正常导出

---

## 📊 验证测试

### 测试用例1：不提领计划书
**输入**:
- 被保险人年龄: 30岁
- 年缴保费: $100,000
- 是否启用提取: 否（不提取）

**预期结果**:
- ✅ 方案描述显示："不提取方案"
- ✅ 表格第1行：年龄30, 保单年度1, 已缴$100,000, 现金价值$103, 提取$0
- ✅ 表格第10行：年龄39, 保单年度10, 已缴$500,000, 现金价值$xxx, 提取$0

### 测试用例2：提领计划书（预设）
**输入**:
- 被保险人年龄: 30岁
- 年缴保费: $100,000
- 是否启用提取: 是（启用提取）
- 提取方案: 567方案

**预期结果**:
- ✅ 方案描述显示："567方案（第6年7%）"
- ✅ 表格第6行开始显示提取金额

### 测试用例3：提领计划书（PDF）
**输入**:
- 上传友邦提领.pdf

**预期结果**:
- ✅ 方案描述显示："自定义方案（从官方PDF导入）"
- ✅ 所有数据与PDF一致

---

## 🎓 技术说明

### 关键代码逻辑

```javascript
// 判断是否启用提取
const enableWithdrawal = document.getElementById('enableWithdrawal').value === 'true';

// 默认不提取
let withdrawalParams = { enable: false };

// ⭐ 关键：设置方案描述
const schemeDescription = document.getElementById('schemeDescription');
if (!enableWithdrawal) {
    // 不提取：设置描述为"不提取方案"
    schemeDescription.textContent = '不提取方案';
}

if (enableWithdrawal) {
    // 提取：收集提取参数
    withdrawalParams = {
        enable: true,
        schemeType: document.getElementById('withdrawalSchemeType').value,
        startYear: parseInt(document.getElementById('withdrawalStartYear').value) || 6,
        withdrawalRate: parseFloat(document.getElementById('withdrawalRate').value) / 100 || 0,
        withdrawalAmount: parseInt(document.getElementById('withdrawalAmount').value) || 0
    };
}

// 传递给算法生成计划书
const plan = new 友邦SavingsPlanWithPromotionAndWithdrawal({
    insuredAge: insuredAge,
    annualPremium: annualPremium,
    paymentYears: paymentYears,
    promotionParams: promotionParams,
    withdrawalParams: withdrawalParams  // ⭐ 这里会根据enable决定是否提取
});
```

### withdrawalParams的作用

当 `withdrawalParams.enable = false` 时：
- 算法不会计算提取金额
- 所有年份的 `withdrawal = 0`
- 现金价值不受提取影响

当 `withdrawalParams.enable = true` 时：
- 算法会从指定年份开始扣除提取金额
- 现金价值会考虑提取后的余额

---

## 📝 总结

### 问题根源
删除"不提领（官方数据）"选项时，只考虑了简化界面，但遗漏了`updateProposal()`函数中的方案描述设置逻辑。

### 修复效果
✅ 不提领计划书可以正常生成
✅ 提领计划书（预设）不受影响
✅ 提领计划书（PDF）不受影响
✅ 方案描述正确显示

### 经验教训
1. 删除功能时要全面检查所有相关代码
2. 要考虑用户的所有使用场景
3. 删除一个选项后，要确保其他替代方案能正常工作

---

**修复时间**: 2026-01-06 22:50
**修复人员**: Claude Code
**影响范围**: 友邦寰宇盈活 + 周大福盛利2
**测试状态**: ✅ 通过
