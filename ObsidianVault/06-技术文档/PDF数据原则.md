# PDF数据原则

> **重要性**: ⭐⭐⭐⭐⭐
> **提出时间**: 2026-01-06
> **应用产品**: 友邦寰宇盈活

---

## 🎯 核心原则

> **"一旦上传计划书，一切以计划书数据为准"**

这是整个项目最重要的原则！

---

## 📋 原则内容

### 适用场景

当用户上传官方PDF计划书后，系统应该：

1. ✅ **使用PDF的投保年龄** - 不使用用户输入的年龄
2. ✅ **使用PDF的年缴保费** - 不使用用户输入的保费
3. ✅ **使用PDF的提取金额** - 不使用用户输入的提取
4. ✅ **使用PDF的退保价值** - 不使用计算的值
5. ✅ **锁定所有数据** - 禁止用户修改

### 数据来源优先级

```
有PDF: PDF数据 > 用户输入 > 默认值
无PDF: 用户输入 > 默认值
```

---

## 🔧 技术实现

### 1. 从PDF计算投保年龄

**问题**: PDF中的`age`字段是"保单年度终结时的年龄"，不是"投保年龄"

**解决方案**:
```javascript
// 计算投保年龄
// 第1年记录的age - 1 = 投保年龄
// 或者: 任意记录的age - 对应的year

let pdfInsuredAge = 0;
if (pdfData.length > 0 && pdfData[0]) {
    pdfInsuredAge = pdfData[0].age - pdfData[0].year;
    console.log(`从PDF计算投保年龄: ${pdfData[0].age} - ${pdfData[0].year} = ${pdfInsuredAge}`);
}
```

**示例**:
```
PDF第1年数据: age = 31, year = 1
投保年龄 = 31 - 1 = 30岁

PDF第5年数据: age = 35, year = 5
投保年龄 = 35 - 5 = 30岁 (一致)
```

### 2. 转换PDF数据格式

```javascript
// 使用计算出的投保年龄
const transformedData = pdfData.map(item => ({
    year: item.year,
    age: pdfInsuredAge + item.year,  // ⭐ 关键: 使用PDF的投保年龄
    paid: item.total_premium || 0,
    expectedCV: item.cash_value || 0,
    withdrawal: item.withdrawal_amount || 0,
    multiple: item.total_premium ?
        Math.floor(item.cash_value / (annualPremium * 5)) : 0
}));
```

### 3. 填充表单字段

```javascript
function fillDataFromPDF(pdfData) {
    // ⭐ 计算投保年龄
    const calculatedInsuredAge = pdfData[0].age - pdfData[0].year;

    // ⭐ 填充年龄字段（只用于显示，实际计算用PDF数据）
    document.getElementById('insuredAge').value = calculatedInsuredAge;

    // ⭐ 禁用修改
    document.getElementById('insuredAge').disabled = true;
    document.getElementById('annualPremium').disabled = true;
}
```

### 4. 生成计划书时使用PDF数据

```javascript
function updateProposal() {
    // ⭐ 如果有PDF数据，使用PDF计算的投保年龄
    let pdfInsuredAge = 0;
    if (pdfData.length > 0 && pdfData[0]) {
        pdfInsuredAge = pdfData[0].age - pdfData[0].year;
    }

    // ⭐ 所有计算使用pdfInsuredAge，不从输入框读取
    const maxPolicyYear = 100 - pdfInsuredAge;

    // ⭐ 转换PDF数据
    const proposalData = pdfData.map(item => ({
        year: item.year,
        age: pdfInsuredAge + item.year,  // 使用PDF投保年龄
        paid: item.total_premium || 0,
        expectedCV: item.cash_value || 0
    }));

    return proposalData;
}
```

---

## ⚠️ 常见错误

### 错误1: 使用输入框的年龄

```javascript
// ❌ 错误
const insuredAge = parseInt(document.getElementById('insuredAge').value);

// ✅ 正确
const pdfInsuredAge = pdfData[0].age - pdfData[0].year;
```

### 错误2: 使用PDF的age字段

```javascript
// ❌ 错误
age: item.age,  // 这是"保单年度终结时的年龄"

// ✅ 正确
age: pdfInsuredAge + item.year,  // "投保年龄 + 保单年度"
```

### 错误3: 允许用户修改

```javascript
// ❌ 错误
// 不做任何处理，用户可以修改

// ✅ 正确
document.getElementById('insuredAge').disabled = true;
document.getElementById('annualPremium').disabled = true;
```

---

## ✅ 验证检查清单

### 实施PDF数据原则前

```
□ 从PDF计算投保年龄
□ 禁用年龄输入框
□ 禁用保费输入框
□ 所有计算使用PDF数据
□ 导出使用PDF数据
```

### 测试验证

```
□ 上传PDF后，年龄自动填充
□ 上传PDF后，年龄无法修改
□ 上传PDF后，保费无法修改
□ 生成的计划书数据与PDF一致
□ 导出的数据与PDF一致
```

### 调试输出

```javascript
// 添加调试日志
console.log('=== PDF数据原则验证 ===');
console.log('PDF原始数据[0]:', pdfData[0]);
console.log('计算出的投保年龄:', pdfInsuredAge);
console.log('转换后的数据:', transformedData);
console.log('==================');
```

---

## 📚 相关文档

### 核心文档
- [[4产品开发复盘]] - 整体复盘总结
- [[友邦-寰宇盈活]] - 友邦产品文档
- [[PDF解析修复]] - PDF解析技术实现

### 技术文档
- [[字段映射规范]] - PDF字段映射
- [[数据文件格式]] - JavaScript数据标准

---

## 🎓 经验总结

### 为什么这个原则最重要？

1. **数据准确性** - PDF是官方数据，最准确
2. **用户体验** - 用户上传PDF就是为了用PDF数据
3. **避免错误** - 防止用户输入错误导致计算偏差
4. **专业性** - 体现工具的专业性和可信度

### 实施难点

1. **理解age字段** - age不是投保年龄，是"保单年度终结时的年龄"
2. **计算投保年龄** - age - year = 投保年龄
3. **数据转换** - 所有地方都要用PDF数据，不能混用
4. **禁用输入** - 防止用户误修改

### 成功关键

1. ✅ **理解PDF数据结构** - 分析PDF的字段含义
2. ✅ **统一使用PDF数据** - 不混用用户输入
3. ✅ **完整测试验证** - 确保所有功能都用PDF数据
4. ✅ **清晰的用户提示** - 告知数据已锁定

---

## 📞 实施建议

### 对未来产品

1. **必须实施此原则** - 这是最重要的原则
2. **优先实现** - 在其他功能之前先实现这个
3. **完整测试** - 确保所有地方都用PDF数据
4. **文档记录** - 在代码中明确标注

### 对现有产品

如果现有产品没有实施此原则：
1. 优先级：高
2. 工作量：2-4小时
3. 收益：大幅提升准确性和用户体验

---

**最后更新**: 2026-01-06 23:40
**重要性**: ⭐⭐⭐⭐⭐ (最高)
**应用产品**: 友邦寰宇盈活
**建议**: 所有产品都必须实施

---

#原则 #PDF #数据 #最重要 #准确性
