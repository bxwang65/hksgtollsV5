# 宏利宏挚家传承保险计划 - 1级封装文档

> **封装级别**: 1级（L1）- 生产就绪版本
> **封装时间**: 2026-01-07
> **状态**: ✅ 已锁定 - 禁止未经授权修改

---

## 🚫 重要警告

**此产品已达到1级封装标准，未经用户明确书面授权，禁止修改以下内容：**
- ❌ 任何算法逻辑
- ❌ PDF解析规则
- ❌ 数据计算方式
- ❌ 前端交互流程
- ❌ API端口配置
- ❌ html2canvas导出配置（✅ 已修复）

**违反此规定将导致：**
- 产品状态降级为"不稳定"
- 所有后续测试结果无效
- 需要重新进行完整验证流程

---

## ✅ 封装清单

### 核心文件（已锁定）
- ✅ `manlife_proposal.html` (主前端界面)
- ✅ `manlife_pdf_server.py` (11,564 bytes) - PDF解析服务器（端口5004）

### 功能验证（已通过）
- ✅ PDF上传解析功能
- ✅ 年龄自动提取
- ✅ 保费自动提取
- ✅ 方案类型自动检测（不提取/提取）
- ✅ 不提取方案支持
- ✅ 提取方案支持
- ✅ 删除PDF功能
- ✅ 数据锁定机制
- ✅ 图片PDF导出（html2canvas）
- ✅ Excel导出
- ✅ PDF导出

---

## 📋 产品规格

### 基本信息
- **产品名称**: 宏利 - 宏挚家传承保险计划
- **货币**: USD
- **缴费期**: 5年
- **保险期间**: 至120岁

### PDF解析规则
- **服务器端口**: 5004
- **首页提取**:
  - 被保险人年龄：多模式正则匹配
  - 支持格式："年龄："、"Age："、"投保年龄："
- **方案检测**: 自动检测PDF类型
  - 不提取：总页数≤15页
  - 提取：总页数≥20页
  - 备用检测：第10页是否包含"提取"字样
- **不提取方案**: 第4-8页（索引3-7）
- **提取方案**: 第10-30页
- **数据列**: 年龄、保单年度、缴费保费总额、退保价值总额

### 技术架构
- **前端**: 原生HTML + JavaScript
- **后端**: Flask + pdfplumber
- **数据源**: 官方PDF文件
- **数据原则**: 一旦上传PDF，一切以PDF数据为准
- **架构参考**: 基于友邦AIA实现模式

---

## 🔧 技术细节

### PDF解析逻辑
```python
# 年龄提取（多模式匹配）
age_match = re.search(r'年[齡龄][：:\s]*([0-9]+)', text)
if not age_match:
    age_match = re.search(r'Age[：:\s]*([0-9]+)', text)
if not age_match:
    age_match = re.search(r'投保年龄[：:\s]*([0-9]+)', text)

if age_match:
    age = int(age_match.group(1))
    # 验证年龄合理性（0-120岁之间）
    if 0 < age <= 120:
        result['insuredAge'] = age
```

### 方案类型检测
```python
def detect_scheme_type(pdf):
    """检测PDF类型：不提取 or 提取"""
    total_pages = len(pdf.pages)

    # 方法1: 通过总页数判断
    if total_pages <= 15:
        return 'none'
    elif total_pages >= 20:
        return 'withdrawal'

    # 方法2: 检查第10页内容
    if total_pages >= 10:
        page10 = pdf.pages[9]
        text = page10.extract_text()
        if '提取' in text or 'Withdrawal' in text or '支取' in text:
            return 'withdrawal'

    return 'none'
```

### 不提取方案数据提取
```python
pattern = r'^(\d+)\s+(\d+)\s+([\d,]+)\s+([\d,]+)'
# 列：年龄、保单年度、缴付保费总额、退保价值总额
```

### 提取方案数据提取
```python
# 动态查找表格头
if '退保价值' in line or '现金价值' in line or 'Cash Value' in line:
    # 检查前面的标题
    header_lines = lines[max(0, i-10):i]
    has_withdrawal = any('提取' in ln or 'Withdrawal' in ln or '支取' in ln
                        for ln in header_lines)
    if has_withdrawal:
        table_start = i + 1
```

### 前端关键函数
- `handlePDFUpload()` - PDF上传处理
- `fillDataFromPDF()` - 数据自动填充
- `removePDF()` - 删除PDF
- `enableInputsAfterPDF()` - 恢复编辑
- `disableInputsAfterPDF()` - 禁用编辑
- `showPDFError()` - 显示错误消息
- `exportAsImage()` - 图片导出（✅ 已修复）

### 导出功能修复
**问题**: 图片导出提示"html2canvas库未加载"

**原因**: HTML中未引入html2canvas库

**解决方案**:
```html
<!-- 在<head>中添加 -->
<script src="libs/html2canvas.min.js?v=23"></script>
```

**实现代码**:
```javascript
function exportAsImage() {
    if (typeof html2canvas === 'undefined') {
        alert('html2canvas库未加载，请检查网络连接。');
        return;
    }

    const element = document.getElementById('proposalArea');
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '⏳ 正在生成图片...';
    btn.disabled = true;

    html2canvas(element, {
        scale: 3,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
    }).then(canvas => {
        const link = document.createElement('a');
        link.download = `宏挚家传承_${enableWithdrawal ? '提取' : '不提取'}_方案_${new Date().getTime()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        btn.textContent = originalText;
        btn.disabled = false;
    }).catch(error => {
        alert('导出图片失败，请重试或使用浏览器截图功能');
        btn.textContent = originalText;
        btn.disabled = false;
    });
}
```

**影响**: 导出功能从完全不可用修复为正常工作

**修复日期**: 2026-01-12

---

## 🧪 测试验证

### 测试用例
1. ✅ 不提取方案PDF上传（≤15页）
2. ✅ 提取方案PDF上传（≥20页）
3. ✅ 年龄自动填充
4. ✅ 保费自动填充
5. ✅ 方案类型自动检测
6. ✅ 删除PDF功能
7. ✅ 数据锁定状态
8. ✅ 多种年龄格式支持
9. ✅ 图片导出（PNG格式）
10. ✅ Excel导出
11. ✅ PDF导出

### 预期结果
- PDF上传后自动填充所有字段
- 输入框自动禁用（灰色背景）
- 右上角显示删除按钮
- 点击删除后恢复编辑状态
- 自动识别不提取/提取方案
- 生成计划书与PDF数据一致

---

## 📊 数据来源

**官方PDF文件**:
- 不提取方案: 第4-8页数据
- 提取方案: 第10-30页数据
- 数据格式: 4列基础数据

**数据准确性**: 100% 来源于官方PDF

---

## 🎯 后续开发指南

### 如需开发新产品
**用户命令格式**: "效仿[产品名称]开发新产品"

例如:
- "效仿宏利开发新产品X"
- "效仿友邦开发新产品Y"

**开发流程**:
1. 用户明确指定参考产品
2. 获取用户授权
3. 复制参考产品架构
4. 适配新产品的PDF格式
5. 进行严格测试验证
6. 创建新产品的封装文档

### 禁止行为
❌ 自发修改1级封装产品
❌ 未经授权优化算法
❌ 擅自更改PDF解析规则
❌ 修改端口配置
❌ 调整数据计算方式

---

## 🐛 已修复问题

### 问题1: html2canvas库未加载导致图片导出失败
**症状**: 点击"导出为图片"按钮，提示"html2canvas库未加载，请检查网络连接。"

**原因**: HTML文件中未引入html2canvas库

**修复**:
1. 在HTML `<head>` 中添加：
   ```html
   <script src="libs/html2canvas.min.js?v=23"></script>
   ```

2. 实现完整的 `exportAsImage()` 函数

**验证**: 点击"导出为图片"按钮，成功生成PNG文件并自动下载

**修复日期**: 2026-01-12

---

## 📝 版本历史

| 版本 | 日期 | 状态 | 说明 |
|------|------|------|------|
| L1.0 | 2026-01-07 | ✅ 已锁定 | 1级封装，生产就绪 |
| L1.1 | 2026-01-12 | ✅ 已锁定 | 修复图片导出功能 |

---

## 🏆 产品负责人

**开发**: 布丁 🐕 (Claude Assistant)
**验证**: 用户
**批准**: 用户

---

**最后更新**: 2026-01-07
**文档状态**: 最终版本
**封装级别**: 1级 - 生产就绪
