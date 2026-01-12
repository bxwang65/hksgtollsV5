# PDF数据原则（核心原则）

## 🎯 原则声明

> **"一旦上传计划书，一切以计划书数据为准"**

---

## 📋 原则内容

### 必须从PDF提取并使用的字段：

1. **年龄** (insuredAge)
   - 从PDF数据计算：`第1年的age - 第1年的year`
   - 不使用用户输入的年龄

2. **年缴保费** (annualPremium)
   - 直接使用PDF返回的值
   - 不使用用户输入的金额

3. **总保费** (totalPremium)
   - 直接使用PDF返回的值
   - 不通过年缴保费计算

4. **提取开始年份** (withdrawalStartYear)
   - 从PDF数据中查找第一个 `withdrawal_amount > 0` 的记录
   - 不使用用户输入的年份

5. **提取金额** (withdrawalAmount)
   - 直接使用PDF返回的值
   - 不使用用户输入的金额

6. **提取比例** (withdrawalRate)
   - 通过计算：`(withdrawalAmount / totalPremium) * 100`
   - 不使用用户输入的比例

7. **所有年度数据**
   - 年龄、已缴保费、现金价值、提取金额
   - 全部使用PDF原始数据
   - 不进行任何算法计算

---

## 🔧 技术实现

### 1. PDF上传后立即填充数据
```javascript
function fillDataFromPDF(result) {
    // ⭐ 关键：从PDF数据计算投保年龄
    let calculatedInsuredAge = null;
    if (pdfData.length > 0 && pdfData[0]) {
        const firstRecord = pdfData[0];
        // 投保年龄 = age - year
        calculatedInsuredAge = firstRecord.age - firstRecord.year;
    }

    // 填充到输入框（并禁用）
    document.getElementById('insuredAge').value = calculatedInsuredAge;
    document.getElementById('annualPremium').value = result.annualPremium;

    // 禁用所有相关输入框
    disableInputsForPDF();
}
```

### 2. 生成数据时使用PDF的值
```javascript
function updateProposal() {
    if (isDataFromPDF && pdfData) {
        // ⭐ 从PDF计算投保年龄（而不是从输入框读取）
        let pdfInsuredAge = 0;
        if (pdfData.length > 0 && pdfData[0]) {
            pdfInsuredAge = pdfData[0].age - pdfData[0].year;
        }

        // 使用PDF数据生成表格
        const transformedData = pdfData.map(item => ({
            age: pdfInsuredAge + item.year,  // ⭐ 使用PDF的年龄
            paid: item.total_premium,
            expectedCV: item.cash_value,
            withdrawal: item.withdrawal_amount
        }));
    }
}
```

### 3. 导出时使用PDF的值
```javascript
// 导出图片/Excel/PDF时，所有数据都来自PDF
// 不使用用户输入的任何值
```

---

## ⚠️ 常见错误

### ❌ 错误做法1：从输入框读取年龄
```javascript
// 错误：上传PDF后仍然从输入框读取
const insuredAge = parseInt(document.getElementById('insuredAge').value);
```

### ✅ 正确做法：从PDF数据计算
```javascript
// 正确：从PDF数据计算
let pdfInsuredAge = 0;
if (pdfData.length > 0 && pdfData[0]) {
    pdfInsuredAge = pdfData[0].age - pdfData[0].year;
}
```

### ❌ 错误做法2：混合使用PDF和用户输入
```javascript
// 错误：使用用户输入的年龄 + PDF的保费
const data = {
    insuredAge: parseInt(document.getElementById('insuredAge').value),  // ❌
    annualPremium: result.annualPremium  // ✅
};
```

### ✅ 正确做法：全部使用PDF数据
```javascript
// 正确：所有数据都来自PDF
const data = {
    insuredAge: pdfInsuredAge,  // ✅
    annualPremium: result.annualPremium  // ✅
};
```

---

## 📊 验证检查清单

上传PDF后，必须验证：

- [ ] 输入框被禁用（视觉上灰色、不可编辑）
- [ ] 输入框显示PDF的值（年龄、保费、提取金额等）
- [ ] 生成的表格数据与PDF完全一致
- [ ] 导出的图片/Excel/PDF数据与输入框一致
- [ ] 控制台日志显示"PDF模式：使用计算出的投保年龄"
- [ ] 没有任何数据使用用户输入的值

---

## 🎓 为什么这个原则很重要？

1. **数据准确性**：PDF是官方计划书，是唯一真实的数据源
2. **用户体验**：用户上传PDF就是要锁定数据，不应被意外修改
3. **合规要求**：保险计划书必须与官方文件100%一致
4. **避免混淆**：防止用户输入的值覆盖PDF数据

---

## 📝 开发日志

**2026-01-06 22:40** - 发现并修复问题
- **问题**：上传PDF后，数据仍使用用户输入的年龄
- **原因**：代码从输入框读取值，而不是从PDF数据计算
- **修复**：
  1. `fillDataFromPDF()`: 从PDF数据计算投保年龄
  2. `updateProposal()`: 使用 `pdfInsuredAge` 而不是输入框的值
  3. 所有导出功能都使用PDF数据

**验证结果**：
- ✅ 上传友邦提领.pdf（第1年age=15, year=1）
- ✅ 计算出投保年龄：15 - 1 = 14岁
- ✅ 输入框显示14岁（被禁用）
- ✅ 生成的表格显示年龄14, 15, 16...
- ✅ 导出的数据也使用14岁

---

**重要提醒**：
> 🚨 **任何修改PDF数据处理的代码，都必须遵守这个原则！**
>
> 违反此原则的代码 = 严重Bug
