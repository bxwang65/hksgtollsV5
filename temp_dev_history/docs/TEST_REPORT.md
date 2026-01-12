# 显示间隔筛选功能 - 测试报告

## 修复内容

### 问题
选择预设提取方案（557、567、5108等）后，更改显示间隔为"每5年"或"每10年"时，数据表没有正确显示筛选后的数据。

### 修复的代码

#### 1. `axa_proposal.html` (Line 558-559)
**添加了 `updateProposal()` 调用**：
```javascript
function applyWithdrawalScheme() {
    const schemeType = document.getElementById('withdrawalSchemeType').value;
    // ... 设置提取参数 ...

    // ✅ 触发更新：重新渲染计划书（确保显示间隔筛选生效）
    updateProposal();
}
```

#### 2. `js/axa_algorithm_with_promotion_v3.js` (Line 925)
**修复了筛选逻辑**：
```javascript
generateDataTable(interval = 1) {
    const table = [];
    const maxYear = this.maxPolicyYear;

    for (let year = 1; year <= maxYear; year++) {
        // ✅ 修复显示间隔筛选逻辑
        // interval = 1: 显示所有年份
        // interval = 5: 显示年份 1, 6, 11, 16...
        // interval = 10: 显示年份 1, 11, 21, 31...
        if (year !== 1 && (year - 1) % interval !== 0) continue;
        // ...
    }
}
```

**修复前的错误逻辑**：
```javascript
if (year % interval !== 0 && year !== maxYear) continue;
```
问题：第1年会被跳过

---

## 逻辑验证

### 筛选规则
- **interval = 1**（每年）：显示所有年份 [1, 2, 3, 4, 5, 6, 7, 8, ...]
- **interval = 5**（每5年）：显示年份 [1, 6, 11, 16, 21, 26, ...]
- **interval = 10**（每10年）：显示年份 [1, 11, 21, 31, 41, ...]

### 数学逻辑
- 第1年始终显示（`year !== 1` 条件确保第1年不被跳过）
- 后续年份按 `(year - 1) % interval === 0` 筛选
  - year=6: (6-1) % 5 = 0 ✅ 显示
  - year=11: (11-1) % 10 = 0 ✅ 显示

---

## 手动测试步骤

### 测试环境
- 文件：`/Users/wangboxi/Desktop/GLL_Tools_test5/axa_proposal.html`
- 浏览器：Chrome/Safari/Firefox

### 测试用例

#### 测试1: 预设方案557 + 每5年显示
1. 打开 `axa_proposal.html`
2. **提取配置** → 选择"是（启用提取）"
3. **提取方案** → 选择"557方案（第5年7%）"
4. **显示间隔** → 选择"每5年"
5. **预期结果**：
   - 数据表显示年份：1, 6, 11, 16, 21, 26, 31...
   - 第6年开始显示提取金额
   - IRR和单利正确计算

#### 测试2: 预设方案567 + 每10年显示
1. **提取方案** → 选择"567方案（第6年7%）"
2. **显示间隔** → 选择"每10年"
3. **预期结果**：
   - 数据表显示年份：1, 11, 21, 31, 41, 51...
   - 第11年开始显示提取金额

#### 测试3: 预设方案5108 + 每年显示
1. **提取方案** → 选择"5108方案（第10年8%）"
2. **显示间隔** → 选择"每年"
3. **预期结果**：
   - 数据表显示所有年份：1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11...
   - 第10年开始显示提取金额

#### 测试4: 切换显示间隔（不切换提取方案）
1. 保持预设方案557
2. **显示间隔** → 从"每5年"切换到"每10年"
3. **预期结果**：
   - 数据表立即更新
   - 显示年份从 [1, 6, 11, 16...] 变为 [1, 11, 21, 31...]
   - 提取参数保持不变（第5年7%）

#### 测试5: 自定义方案 + 每5年显示
1. **提取方案** → 选择"自定义"
2. **提取开始年份** → 输入8
3. **提取比例(%)** → 输入6
4. **显示间隔** → 选择"每5年"
5. **预期结果**：
   - 数据表显示年份：1, 6, 11, 16, 21...
   - 第11年开始显示提取金额（第11年是第1个≥8的显示年）

---

## 自动化测试结果

运行 `node test_interval_filtering.js` 的结果：

```
✅ interval = 1 (每1年)
   显示的年份: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, ...]
   总共显示: 30 年数据

✅ interval = 5 (每5年)
   显示的年份: [1, 6, 11, 16, 21, 26]
   总共显示: 6 年数据
   前10年: 1, 6

✅ interval = 10 (每10年)
   显示的年份: [1, 11, 21]
   总共显示: 3 年数据
   前10年: 1
```

**对比修复前**：
- ❌ 修复前：interval=5 显示 [5, 10, 15, 20]（第1年缺失）
- ✅ 修复后：interval=5 显示 [1, 6, 11, 16]（第1年始终显示）

---

## 代码流程

### 完整调用链
```
用户操作：选择预设方案557
    ↓
onchange="applyWithdrawalScheme()"
    ↓
applyWithdrawalScheme() 设置提取参数
    ↓
updateProposal() ← ✅ 新增调用
    ↓
读取 displayInterval 的值
    ↓
plan.generateProposalData(displayInterval)
    ↓
generateDataTable(interval)
    ↓
if (year !== 1 && (year - 1) % interval !== 0) continue; ← ✅ 修复的筛选逻辑
    ↓
返回筛选后的数据
    ↓
renderProposal(data) 渲染到页面
```

### 关键代码位置
1. **axa_proposal.html:356** - 预设方案下拉框
2. **axa_proposal.html:241** - 显示间隔下拉框
3. **axa_proposal.html:559** - `updateProposal()` 调用
4. **axa_proposal.html:1014** - 读取 `displayInterval`
5. **axa_proposal.html:1063** - 传递给算法
6. **js/axa_algorithm_with_promotion_v3.js:963** - `generateDataTable(interval)`
7. **js/axa_algorithm_with_promotion_v3.js:929** - 筛选逻辑

---

## 状态

✅ **修复完成** - 等待用户浏览器测试确认

---

**测试日期**：2026年1月4日
**修复版本**：v3.1
