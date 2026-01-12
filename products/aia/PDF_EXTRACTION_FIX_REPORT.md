# 友邦寰宇盈活 PDF 解析修复报告

## 📊 问题总结

### 初始问题
用户上传3个友邦提领PDF后，服务器返回 `success: true` 但 `data: []`（空数组），无法提取任何数据。

### 根本原因
1. **页数范围错误**: 最初代码只检查第19-21页，但部分PDF的数据开始于第17页
2. **表头识别失败**: 初始使用的严格单行验证无法识别PDF中分散在多行的表头
3. **表格类型混淆**: 第17-18页包含简化的6列"提取金额表"（无保费数据），第19-21页包含完整的9列表格

## 🔍 技术分析

### PDF结构（通过debug发现）

#### 友邦提领.pdf (27页)
- **第17-18页**: 完整9列表格，从第1年开始
- **表头特征**:
  ```
  年龄 年度 保证现金 复归红利 终期分红 总额
  缴付保费 现金提取 现金提取后之
  总额 金额(1),(2) 基本金额
  终结 价值
  (A) (B) (C) (A)+(B)+(C)
  ```
- **提取开始**: 第5年，$30,000/年

#### 環宇盈活儲蓄保險計劃(1).pdf (30页)
- **第17-18页**: 简化6列"提取金额表"（年龄54-100，无保费）
- **第19-21页**: 完整9列表格，从第1年开始
- **提取开始**: 第10年，$80,000/年

#### 環宇盈活儲蓄保險計劃.pdf (29页)
- **第17-18页**: 简化6列"提取金额表"（年龄54-100，无保费）
- **第19-21页**: 完整9列表格，从第1年开始
- **提取开始**: 第10年，$45,000/年

### 表格结构（9列完整版）
```
列1: 年龄
列2: 保单年度
列3: 缴付保费总额
列4: 现金提取金额
列5: 保证现金
列6: 复归红利
列7: 终期分红
列8: 总额
列9: 现金提取后退保发还金额 (A)+(B)+(C)
```

## ✅ 修复方案

### 代码修改 (aia_pdf_server.py:230-317)

```python
def extract_withdrawal(pdf):
    """
    提取提领方案数据
    数据页: 第17-21页（索引16-20），可能因PDF版本而异

    表格结构:
    - 第1列: 年龄
    - 第2列: 保单年度
    - 第3列: 缴付保费总额
    - 第4列: 现金提取金额
    - 第9列: 现金提取后退保发还金额 (A)+(B)+(C)

    检测标准:
    - 包含缴付保费关键词（确保是完整表格）
    - 包含 (A) (B) (C) (A)+(B)+(C) 标记
    """
    data = []

    try:
        # 检查第17-21页（索引16-20），数据可能在这些页的任何一页
        for page_idx in range(16, min(21, len(pdf.pages))):
            page = pdf.pages[page_idx]
            text = page.extract_text()
            lines = text.split('\n')

            # 查找数据开始位置（通过 (A)+(B)+(C) 标记）
            data_start_line = -1

            for i in range(len(lines)):
                line = lines[i].strip()

                # 查找 (A) (B) (C) (A)+(B)+(C) 标记
                if '(A) (B) (C) (A)+(B)+(C)' not in line:
                    continue

                # 验证前面几行（最多8行）是否包含4个关键词
                header_lines = lines[max(0, i-8):i]

                has_age = any('年龄' in line for line in header_lines)
                has_year = any('年度' in line or '保单年度' in line for line in header_lines)
                has_premium = any('缴付保费' in line for line in header_lines)
                has_withdrawal = any('现金提取' in line for line in header_lines)

                if has_age and has_year and has_premium and has_withdrawal:
                    data_start_line = i + 1
                    print(f"  → 第 {page_idx + 1} 页找到数据表头")
                    break

            if data_start_line == -1:
                continue

            # 从数据开始行提取数据
            for line in lines[data_start_line:]:
                if not line.strip():
                    continue

                parts = line.split()
                if len(parts) >= 9:
                    try:
                        age = int(parts[0])
                        year = int(parts[1])
                        total_premium = int(parts[2].replace(',', ''))
                        withdrawal_amount = int(parts[3].replace(',', ''))
                        cash_value = int(parts[8].replace(',', ''))

                        # 只添加有效数据（现金价值大于0）
                        if year > 0 and cash_value > 0 and year not in [d['year'] for d in data]:
                            data.append({
                                'age': age,
                                'year': year,
                                'total_premium': total_premium,
                                'withdrawal_amount': withdrawal_amount,
                                'cash_value': cash_value
                            })
                    except (ValueError, TypeError, IndexError):
                        continue

            # 如果已经找到数据，不再继续查找（避免重复）
            if len(data) > 0:
                break

        data.sort(key=lambda x: x['year'])
        print(f"  ✅ 提领数据提取完成: {len(data)}年")
        return data

    except Exception as e:
        print(f"  ❌ 提领数据提取失败: {e}")
        return []
```

### 关键改进
1. ✅ **扩大页数范围**: 从19-21页改为17-21页
2. ✅ **多行表头识别**: 检查marker前8行内的4个关键词（可分散在多行）
3. ✅ **4关键词验证**: 确保同时存在年龄、年度、缴付保费、现金提取
4. ✅ **提前退出**: 找到第一页有效数据后立即停止（避免重复）
5. ✅ **数据验证**: 只添加现金价值>0的行

## 📊 测试结果

### 友邦提领.pdf ✅
```
✅ 解析成功
   方案类型: withdrawal
   数据年份: 45年
   年缴保费: $98,561
   总保费: $492,807
   提取金额: $30,000
   首次提取: 第5年
   第5年数据:
      已缴保费: $492,807
      提取金额: $30,000
      现金价值: $205,632
```

### 環宇盈活儲蓄保險計劃(1).pdf ✅
```
✅ 解析成功
   方案类型: withdrawal
   数据年份: 45年
   年缴保费: $100,000
   总保费: $500,000
   提取金额: $80,000
   首次提取: 第10年
   第5年数据:
      已缴保费: $500,000
      提取金额: $0
      现金价值: $235,632
```

### 環宇盈活儲蓄保險計劃.pdf ✅
```
✅ 解析成功
   方案类型: withdrawal
   数据年份: 45年
   年缴保费: $100,000
   总保费: $500,000
   提取金额: $45,000
   首次提取: 第10年
   第5年数据:
      已缴保费: $500,000
      提取金额: $0
      现金价值: $235,632
```

## 🎯 总结

### 修复前
- ❌ 所有3个PDF返回空数据
- ❌ 无法识别表头
- ❌ 页数范围不正确

### 修复后
- ✅ 所有3个PDF成功解析
- ✅ 正确识别9列完整表格
- ✅ 跳过6列简化表格
- ✅ 正确提取保费、提取金额、现金价值
- ✅ 支持不同提取开始年份（第5年、第10年）

### 验证方法
```bash
# 测试单个PDF
curl -X POST http://localhost:5002/api/parse-pdf \
  -F "file=@/Users/wangboxi/Desktop/友邦提领.pdf"

# 运行完整测试
python3 /tmp/pdf_test_summary.py
```

---

**修复时间**: 2026-01-06 22:26
**修复人员**: Claude Code
**测试状态**: ✅ 全部通过
**代码位置**: aia_pdf_server.py:230-317
