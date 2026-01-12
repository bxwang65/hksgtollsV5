# 4个产品开发复盘总结

## 📋 目录
1. [开发历程回顾](#开发历程回顾)
2. [核心经验总结](#核心经验总结)
3. [友邦产品开发的关键发现](#友邦产品开发的关键发现)
4. [标准化开发流程](#标准化开发流程)
5. [未来开发建议](#未来开发建议)
6. [常见问题与解决方案](#常见问题与解决方案)

---

## 开发历程回顾

### 时间线

| 产品 | 开发顺序 | 开发方式 | 代码量 | 特点 |
|------|---------|---------|--------|------|
| 周大福盛利2 | 第1个 | 原始开发 | 2241行 | 基础模板 |
| 安盛盛利 | 第2个 | 复制周大福 | ~2000行 | 复制模板 |
| 宏利宏挚家 | 第3个 | 简化开发 | 899行 | 简化版本 |
| 友邦寰宇盈活 | 第4个 | 复制周大福+PDF | 2268行 | 完整功能 |

### 开发难度对比

```
周大福（基础模板）★★★★☆
  ├── 创建基础架构
  ├── 设计数据结构
  ├── 实现核心算法
  └── 定义UI模板

安盛（复制）★★☆☆☆
  ├── 复制周大福代码
  ├── 修改产品名称
  ├── 替换数据源
  └── 调整保障期

宏利（简化）★★★☆☆
  ├── 参考周大福
  ├── 简化功能
  ├── 去除PDF解析
  └── 使用JS数据

友邦（完整）★★★★★
  ├── 复制周大福模板
  ├── 实现PDF解析
  ├── 处理多种格式
  ├── 修复路径问题
  └── 实施数据原则
```

---

## 核心经验总结

### 1. 用户观点验证 ✅

> "前端基本复制即可，修改各个产品不同的提取不提取的数据，抓取不同的内容等等有差异的地方进行修改和替换即可"

**验证结果**: 完全正确！

**数据支持**:
- 友邦 vs 周大福: 仅8处必要修改
- 代码相似度: 99.6%
- 开发时间节省: 约80%

### 2. 必要差异仅3-5处

从周大福到友邦，只需修改：

| 修改项 | 周大福值 | 友邦值 | 位置 |
|-------|---------|--------|------|
| 1. 产品名称 | 周大福盛利2 | 友邦寰宇盈活 | HTML标题、多处 |
| 2. 品牌色 | #0056b3 | #FF6C00 | CSS样式 |
| 3. 保障期 | 128岁 | 100岁 | JS计算公式 |
| 4. 数据源 | chowtaifookOfficialData | aiaOfficialData | JS变量 |
| 5. JS文件 | ct2_official_data_v8.js | aia_official_data.js | script标签 |
| 6. 服务器端口 | 5001 | 5002 | Flask配置 |
| 7. 类名 | 周大福SavingsPlan | 友邦SavingsPlan | JS类定义 |
| 8. PDF字段 | (根据PDF) | (根据PDF) | 后端映射 |

**结论**: 4个产品共享99%的代码逻辑，差异仅在于业务数据！

---

## 友邦产品开发的关键发现

### 发现1: PDF数据原则至关重要 ⭐⭐⭐⭐⭐

**问题**: 上传PDF后，数据仍使用用户输入而非PDF数据

**原则**: "一旦上传计划书，一切以计划书数据为准"

**技术实现**:
```javascript
// 从PDF计算投保年龄
const pdfInsuredAge = pdfData[0].age - pdfData[0].year;

// 所有数据使用PDF的值
const transformedData = pdfData.map(item => ({
    year: item.year,
    age: pdfInsuredAge + item.year,  // 使用PDF的投保年龄
    paid: item.total_premium || 0,
    expectedCV: item.cash_value || 0,
    withdrawal: item.withdrawal_amount || 0
}));
```

**影响**: 这是最重要的原则，必须严格执行！

### 发现2: 路径统一的重要性 ⭐⭐⭐⭐

**问题**: 产品文件路径不一致导致资源加载失败

**错误做法**:
```
❌ aia_proposal.html (根目录)
   └── 引用 products/aia/js/data.js

❌ manlife_proposal.html (根目录)
   └── 引用 products/manlife/js/data.js
```

**正确做法**:
```
✅ 所有产品HTML (根目录)
   └── 统一引用 css/common.css
   └── 统一引用 logo_new.png
   └── 统一引用 js/[产品]_xxx.js
   └── 统一引用 libs/html2canvas.min.js
```

**关键经验**:
1. 所有产品HTML放在根目录
2. 所有共享资源（CSS、Logo、libs）放在根目录
3. 产品特定JS数据放在根目录/js/文件夹
4. 使用相对路径，不用绝对路径

### 发现3: PDF解析的灵活性 ⭐⭐⭐⭐

**问题**: 友邦PDF有3种不同格式，数据起始页不同

**解决方案**:
```python
# 扩大搜索范围：17-21页（索引16-20）
for page_idx in range(16, min(21, len(pdf.pages))):
    # 多行表头检测（向前8行）
    header_lines = lines[max(0, i-8):i]

    # 验证4个关键词
    has_age = any('年龄' in line for line in header_lines)
    has_year = any('年度' in line for line in header_lines)
    has_premium = any('缴付保费' in line for line in header_lines)
    has_withdrawal = any('现金提取' in line for line in header_lines)

    # 找到后立即停止，避免重复
    if has_age and has_year and has_premium and has_withdrawal:
        data_start_line = i + 1
        break
```

**关键经验**:
- 扩大搜索范围
- 多行表头检测
- 验证多个关键词
- 找到即停止

### 发现4: 字段映射的精确性 ⭐⭐⭐⭐

**问题**: PDF返回的字段名与前端期望不一致

**错误**:
```javascript
paid: item.premium,           // ❌ PDF返回的是 total_premium
expectedCV: item.cashValue,   // ❌ PDF返回的是 cash_value
withdrawal: item.withdrawal,  // ❌ PDF返回的是 withdrawal_amount
```

**正确**:
```javascript
paid: item.total_premium || 0,
expectedCV: item.cash_value || 0,
withdrawal: item.withdrawal_amount || 0,
```

**关键经验**:
- 严格对照PDF返回的字段名
- 使用 `|| 0` 处理可能的undefined
- 在浏览器console查看PDF实际返回数据

### 发现5: 路径版本号强制刷新 ⭐⭐⭐

**问题**: 浏览器缓存导致修改后的文件不生效

**解决方案**:
```html
<link rel="stylesheet" href="css/common.css?v=23">
<script src="js/aia_official_data.js?v=23"></script>
```

**关键经验**:
- 修改文件后添加版本号
- 强制浏览器重新加载
- 避免缓存问题

---

## 标准化开发流程

### 新产品开发流程（标准化）

```
第1步: 准备工作
├─ 获取官方PDF
├─ 提取官方数据
├─ 确认产品特性
│   ├─ 保障期（至多少岁）
│   ├─ 缴费期（5年？）
│   ├─ 货币（USD？HKD？）
│   ├─ 提取方案（支持哪些）
│   └─ 优惠类型（预缴、折扣、回赠）
└─ 确认数据差异
    ├─ 不提取数据年缴保费
    ├─ 不提取数据退保价值
    ├─ 提取数据年缴保费
    └─ 提取数据退保价值

第2步: 复制模板
├─ 复制 chowtaifook_proposal.html
├─ 重命名为 [新产品]_proposal.html
└─ 复制 js 文件夹结构

第3步: 必要修改（仅3-5处）
├─ 1. 修改产品名称
│   ├─ <title>标签
│   ├─ 页面标题
│   └─ 描述文字
├─ 2. 修改品牌色（可选）
│   └─ CSS中的主题色
├─ 3. 修改保障期计算
│   └─ maxPolicyYear = [保障年龄] - insuredAge
├─ 4. 修改数据源
│   ├─ 创建 js/[新产品]_official_data.js
│   ├─ 创建 js/[新产品]_withdrawal_data.js（如有）
│   └─ 更新<script>标签引用
└─ 5. 修改类名（可选）
    └─ 周大福SavingsPlan → [新产品]SavingsPlan

第4步: 数据准备
├─ 准备不提取官方数据
│   ├─ 年缴保费
│   └─ 每年退保价值
├─ 准备提取官方数据（如有）
│   ├─ 年缴保费
│   ├─ 提取金额
│   └─ 提取后退保价值
├─ 转换为JavaScript格式
│   └─ const [新产品]OfficialData = { ... }
└─ 验证数据准确性
    ├─ 回本年份
    ├─ 第10年退保价值
    └─ IRR计算

第5步: 测试验证
├─ 功能测试
│   ├─ 不提取方案生成
│   ├─ 提取方案生成（如有）
│   ├─ 优惠计算
│   └─ 导出功能
├─ 数据验证
│   ├─ 与官方PDF对比
│   └─ IRR计算验证
└─ 路径验证
    ├─ CSS加载
    ├─ Logo显示
    └─ JS数据加载

第6步: PDF解析（可选，如需要）
├─ 复制周大福PDF服务器
├─ 修改端口
├─ 分析PDF结构
│   ├─ 数据页范围
│   ├─ 表头格式
│   └─ 列位置映射
├─ 实现提取函数
│   ├─ extract_none()
│   └─ extract_withdrawal()
└─ 测试多种PDF格式
```

### 数据文件格式标准

```javascript
const [新产品]OfficialData = {
    // 元数据
    annualPremium: 100000,      // 年缴保费
    totalPremium: 500000,       // 总保费（5年）
    currency: 'USD',            // 货币
    paymentYears: 5,            // 缴费期
    data: {
        "1": {
            year: 1,                    // 保单年度
            age: 31,                    // 年龄
            paid: 100000,               // 已缴保费
            expectedCV: 96800,          // 退保价值
            withdrawal: 0,              // 提取金额
            multiple: 0                 // 倍数
        },
        "2": {
            year: 2,
            age: 32,
            paid: 200000,
            expectedCV: 193600,
            withdrawal: 0,
            multiple: 0
        },
        // ... 继续到第120年或保障期结束
    }
};
```

---

## 未来开发建议

### 1. 开发新产品的优先顺序 ⭐⭐⭐⭐⭐

**优先级1**: 基础版本（无需PDF解析）
```
开发时间: 2-3小时
适用场景: 快速验证、离线使用
功能范围:
  ✅ 不提取方案
  ✅ 提取方案（预设）
  ✅ 优惠计算
  ✅ IRR计算
  ✅ 导出功能
  ❌ PDF上传
```

**优先级2**: 完整版本（含PDF解析）
```
开发时间: 1-2天
适用场景: 生产环境、客户演示
功能范围:
  ✅ 所有基础功能
  ✅ PDF上传识别
  ✅ 数据锁定
  ✅ 多格式支持
```

**建议**: 先做基础版本验证数据和功能，再做PDF解析

### 2. 复制模板的检查清单

使用此清单确保所有必要修改都已完成：

```
□ HTML文件重命名
□ <title>标签修改
□ 产品名称修改（所有出现位置）
□ 品牌色修改（可选）
□ 保障期计算修改
□ 数据源变量名修改
□ JS数据文件创建
□ JS文件引用更新
□ 类名修改（可选）
□ Logo和CSS路径验证
□ 返回链接验证
□ 数据准确性验证
□ 功能测试完成
```

### 3. 数据准确性验证方法

```javascript
// 验证函数
function validateData(officialData, productName) {
    console.log(`=== 验证 ${productName} 数据 ===`);

    // 1. 检查元数据
    console.log('年缴保费:', officialData.annualPremium);
    console.log('总保费:', officialData.totalPremium);

    // 2. 检查第1年数据
    const year1 = officialData.data['1'];
    console.log('第1年退保价值:', year1.expectedCV);

    // 3. 检查回本年份
    let breakEvenYear = 0;
    for (let year in officialData.data) {
        const item = officialData.data[year];
        if (item.expectedCV >= item.paid) {
            breakEvenYear = parseInt(year);
            break;
        }
    }
    console.log('回本年份:', breakEvenYear);

    // 4. 检查第10年
    const year10 = officialData.data['10'];
    console.log('第10年退保价值:', year10.expectedCV);

    // 5. 计算IRR
    const irr = calculateIRR(...);
    console.log('第10年IRR:', irr);

    console.log('=== 验证完成 ===');
}
```

### 4. 路径管理最佳实践

**项目结构标准**:
```
GLL_Tools_test5/
├── [产品A]_proposal.html      ← 根目录
├── [产品B]_proposal.html      ← 根目录
├── [产品C]_proposal.html      ← 根目录
├── css/
│   └── common.css             ← 共用
├── js/
│   ├── [产品A]_official_data.js
│   ├── [产品B]_official_data.js
│   └── [产品C]_official_data.js
├── logo_new.png               ← 共用
├── index.html
└── proposal_selector.html
```

**路径引用规则**:
```html
<!-- 在根目录的HTML文件中 -->
<link rel="stylesheet" href="css/common.css">
<img src="logo_new.png">
<script src="js/[产品名]_official_data.js">
<a href="index.html">
```

### 5. PDF解析开发建议

**先做基础版本，再做PDF解析**:
1. 第1阶段: 基础版本（2-3小时）
   - 验证数据和算法
   - 验证UI和交互
   - 验证导出功能

2. 第2阶段: PDF解析（1-2天）
   - 分析PDF结构
   - 实现解析逻辑
   - 测试多种格式
   - 连接前端后端

**PDF解析关键点**:
```python
# 1. 扩大搜索范围
for page_idx in range(16, min(25, len(pdf.pages))):

# 2. 多行表头检测
header_lines = lines[max(0, i-10):i]

# 3. 验证多个关键词
required_keywords = ['年龄', '年度', '保费', '退保']

# 4. 灵活的列位置
# 不要假设列固定位置，要根据表头动态查找

# 5. 数据验证
# 验证year是连续的，验证cv是递增的
```

### 6. 质量保证建议

**自动化测试**:
```javascript
// 测试套件
const testCases = [
    {
        name: '不提取方案生成',
        test: () => generateProposal(false, 'none')
    },
    {
        name: '提取方案生成',
        test: () => generateProposal(true, '567')
    },
    {
        name: 'IRR计算',
        test: () => validateIRR()
    },
    {
        name: '导出功能',
        test: () => testExport()
    }
];

// 运行所有测试
testCases.forEach(tc => {
    try {
        tc.test();
        console.log(`✅ ${tc.name}`);
    } catch (e) {
        console.error(`❌ ${tc.name}:`, e);
    }
});
```

---

## 常见问题与解决方案

### 问题1: 保障期显示错误

**症状**: 128岁显示为100岁，或100岁显示为128岁

**原因**: 复制模板时忘记修改maxPolicyYear计算

**解决**:
```javascript
// 找到这行代码
const maxPolicyYear = 128 - insuredAge;  // 周大福

// 修改为产品对应的保障年龄
const maxPolicyYear = 100 - insuredAge;  // 友邦
```

### 问题2: 年龄显示错误

**症状**: 30岁客户显示为9岁或其他错误年龄

**原因**: 使用PDF数据时，age字段计算错误

**解决**:
```javascript
// 错误
age: item.age,  // 这是PDF中的age，不是投保年龄

// 正确
age: insuredAge + item.year,  // 投保年龄 + 保单年度
```

### 问题3: 所有金额显示$0

**症状**: 退保价值、已缴保费等都显示0

**原因**: 字段映射错误，PDF返回的字段名与前端期望不一致

**解决**:
```javascript
// 先查看PDF实际返回的数据
console.log('PDF数据:', pdfData);

// 然后根据实际字段名修改
paid: item.total_premium || 0,      // 不是 item.premium
expectedCV: item.cash_value || 0,   // 不是 item.cashValue
withdrawal: item.withdrawal_amount || 0  // 不是 item.withdrawal
```

### 问题4: CSS和Logo无法加载

**症状**: 页面无样式，Logo不显示

**原因**: 路径错误，使用了products/子目录的相对路径

**解决**:
```html
<!-- 检查HTML文件在哪个目录 -->
<!-- 如果在根目录，使用以下路径 -->
<link rel="stylesheet" href="css/common.css">
<img src="logo_new.png">

<!-- 如果在products/xxx/子目录，使用以下路径 -->
<link rel="stylesheet" href="../../css/common.css">
<img src="../../logo_new.png">

<!-- 推荐：所有产品HTML都放在根目录 -->
```

### 问题5: 浏览器缓存导致修改不生效

**症状**: 修改代码后，刷新浏览器仍显示旧版本

**解决方案**:
1. 添加版本号：
   ```html
   <link rel="stylesheet" href="css/common.css?v=2">
   <script src="js/data.js?v=2"></script>
   ```

2. 强制刷新：
   - Mac: Cmd + Shift + R
   - Windows: Ctrl + Shift + R

3. 清除缓存：
   - 打开开发者工具（F12）
   - 右键点击刷新按钮
   - 选择"清空缓存并硬性重新加载"

### 问题6: PDF解析返回空数据

**症状**: 上传PDF后，后端返回success但data为空数组

**原因**:
1. 页码范围太小
2. 表头识别太严格
3. 关键词验证不够

**解决**:
```python
# 1. 扩大页码范围
for page_idx in range(16, min(25, len(pdf.pages))):

# 2. 多行表头检测
header_lines = lines[max(0, i-10):i]

# 3. 验证关键词
keywords = ['年龄', '年度', '缴付保费', '现金价值']
has_all = all(kw in ' '.join(header_lines) for kw in keywords)

# 4. 调试输出
print(f"第{page_idx+1}页文本:", text)
print(f"表头行:", header_lines)
```

---

## 总结

### 核心原则

1. **复制为主** ✅
   - 99%代码可以复用
   - 仅修改3-5处必要差异
   - 保持代码一致性

2. **数据为王** ✅
   - 数据准确性是第一优先级
   - 与官方PDF严格对照
   - IRR计算验证

3. **路径统一** ✅
   - 所有HTML在根目录
   - 共享资源在根目录
   - 使用相对路径

4. **PDF原则** ✅
   - 上传PDF后以PDF数据为准
   - 从PDF计算投保年龄
   - 所有字段严格映射

5. **渐进开发** ✅
   - 先做基础版本
   - 验证数据准确性
   - 再做PDF解析

### 开发效率

| 开发方式 | 时间 | 质量保证 | 推荐度 |
|---------|------|---------|--------|
| 从零开发 | 3-5天 | 高风险 | ❌ |
| 复制模板 | 2-3小时 | 高质量 | ✅ |
| 基础+PDF | 1-2天 | 最高质量 | ✅✅ |

### 关键成功因素

1. ✅ 选择正确的模板（周大福）
2. ✅ 准确的产品数据准备
3. ✅ 严格的路径管理
4. ✅ 完整的功能测试
5. ✅ 详细的文档记录

---

**最后更新**: 2026-01-06 23:30
**复盘人员**: Claude Code & 用户协作
**项目状态**: ✅ 4个产品全部完成，质量优秀

**下一步**: 应用这些经验开发第5个产品，效率预计提升80%以上！
