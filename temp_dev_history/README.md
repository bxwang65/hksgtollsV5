# 开发历史和验证库

## 📚 价值说明

这个文件夹**不是临时垃圾**，而是项目的**宝贵资产**！

记录了整个开发过程中：
- ✅ 发现的所有BUG
- ✅ 修复方案和验证
- ✅ 测试脚本和用例
- ✅ 数据分析记录
- ✅ 版本备份

**⚠️ 请勿删除！未来开发的重要参考。**

---

## 🐛 关键BUG修复记录

### BUG #1: 显示间隔筛选失效
**发现时间**: 2026-01-04
**问题**: 预设提取方案（557、567等）选择后，切换显示间隔到5年或10年，数据表不更新

**根本原因**:
1. `applyWithdrawalScheme()` 没有调用 `updateProposal()` 重新渲染
2. `generateDataTable()` 筛选逻辑错误：`if (year % interval !== 0 && year !== maxYear)`

**修复方案**:
```javascript
// axa_proposal.html:559
function applyWithdrawalScheme() {
    // ... 设置参数 ...
    updateProposal(); // ✅ 新增调用
}

// js/axa_algorithm_with_promotion_v3.js:929
// ❌ 修复前: if (year % interval !== 0 && year !== maxYear) continue;
// ✅ 修复后:
if (year !== 1 && (year - 1) % interval !== 0) continue;
```

**验证脚本**: `test_interval_filtering.js`

**修复后结果**:
- interval=1: 显示所有年份 [1,2,3,4,5...]
- interval=5: 显示年份 [1,6,11,16,21...]
- interval=10: 显示年份 [1,11,21,31...]

---

### BUG #2: IRR计算超过香港监管上限
**发现时间**: 2026-01-03
**问题**: 长期IRR计算值超过6.5%（香港2025年7月1日新规上限）

**根本原因**: 现金流时序错误，使用了年初支付保费而非年末

**修复方案**:
```python
# 修复前：保费在年初支付
cash_flows.append(-annual_premium)  # 第0年

# 修复后：保费在年末支付
for y in range(year):
    if y < 5:
        cash_flows.append(-annual_premium)  # 第y年末
    else:
        cash_flows.append(0)
cash_flows.append(total_cv)  # 第年末退保
```

**验证结果**:
| 年份 | 修复前IRR | 官方IRR | 修复后IRR | 误差 |
|------|----------|---------|----------|------|
| 10年 | 3.53% | 2.91% | 3.09% | +0.18% |
| 20年 | 6.25% | 5.64% | 5.73% | +0.09% |
| 30年 | 6.88% | 6.26% | 6.31% | +0.05% |

**验证脚本**: `recalculate_irr.py`

---

### BUG #3: PDF解析服务器缺失
**发现时间**: 2026-01-04
**问题**: "PDF解析失败: Failed to fetch"

**根本原因**: 服务器脚本被误移到temp/，服务器未启动

**修复方案**:
```bash
# 恢复文件
cp temp/server/axa_pdf_server.py .
cp temp/server/start.sh .

# 启动服务器
python3 axa_pdf_server.py
```

**验证**: `curl http://localhost:5001/api/parse-pdf`

---

## 🧪 测试脚本分类

### 功能测试
- `test_interval_filtering.js` - 显示间隔筛选
- `test_v3_verification.js` - V3算法验证
- `test_withdrawal_integration.html` - 提取功能集成测试

### 数据验证
- `verify_irr_calculation.js` - IRR计算验证
- `verify_data.py` - 数据完整性检查
- `verify_vs_excel.js` - 与官方Excel对比

### 回归测试
- `test_v3_fixes.html` - V3版本修复验证
- `test_end_to_end.py` - 端到端测试
- `batch_test_axa.py` - 批量测试

---

## 📊 数据分析记录

### PDF数据提取
- `parse_chowtaifook_pdf.py` - 周大福PDF解析
- `extract_all_pages.py` - 全页面提取
- `analyze_all_withdrawal_schemes.py` - 全方案分析

### IRR计算研究
- `deep_analysis_irr.js` - IRR深度分析
- `trace_irr_cashflows.js` - 现金流追踪
- `diagnose_irr_issue.js` - IRR问题诊断

### 官方数据对比
- `compare_567_vs_5108.js` - 方案对比
- `compare_52016_data.js` - 52016方案验证
- `analyze_excel_detail.js` - Excel详细分析

---

## 💾 版本备份

### 算法版本
- `js_backup/axa_algorithm_with_promotion_v3.js.backup` - V3备份
- `js_backup/axa_algorithm_with_promotion_v2.js` - V2版本
- `js_backup/axa_official_data_v[4-7].js` - 官方数据各版本

### HTML备份
- `backups/` - 各时间点备份
- `backup_2025_01_01_基础版本/` - 基础版本存档

---

## 🎯 使用指南

### 查找历史BUG
```bash
cd temp_dev_history
grep -r "BUG\|修复\|fix" docs/ --include="*.md"
```

### 运行回归测试
```bash
cd temp_dev_history/test_scripts
node test_interval_filtering.js
python3 verify_irr_calculation.js
```

### 查看数据分析
```bash
cd temp_dev_history/analysis_scripts
cat CHOWTAIFOOK_ANALYSIS.md
```

### 恢复历史版本
```bash
cd temp_dev_history/js_backup
cp axa_algorithm_with_promotion_v2.js ../../js/
```

---

## 📂 文件夹结构

```
temp_dev_history/
├── 🐛 BUG修复记录/
│   ├── scripts/          # 修复前的代码
│   └── test_scripts/     # 验证脚本
│
├── 🧪 测试脚本/
│   ├── test_scripts/     # 功能测试
│   ├── analysis_scripts/ # 分析脚本
│   └── debug_*.py/js     # 调试脚本
│
├── 📊 数据文件/
│   ├── data/            # JSON数据
│   ├── json/            # JSON提取结果
│   └── csv/             # CSV导出
│
├── 💾 备份/
│   ├── js_backup/       # JS备份
│   ├── backups/         # 完整备份
│   └── old_html/        # 旧版HTML
│
└── 📝 文档/
    ├── docs/            # 技术文档
    └── *.md             # 分析报告
```

---

## 🔍 关键文件索引

### BUG修复验证
- `test_interval_filtering.js` - 显示间隔BUG
- `recalculate_irr.py` - IRR计算BUG
- `verify_data.py` - 数据验证

### 官方数据验证
- `all_withdrawal_schemes_official.json` - 官方提取数据
- `chowtaifook_final_irr.csv` - 周大福IRR
- `axa_standard_format.json` - AXA标准格式

### 重要分析
- `CHOWTAIFOOK_ANALYSIS.md` - 周大福产品分析
- `FINAL_SOLUTION_SUMMARY.md` - 最终解决方案
- `DEV_LOG.md` - 开发日志

---

## ⚡ 快速参考

### 本轮开发（2026-01-04）修复的BUG
1. ✅ 显示间隔筛选失效
2. ✅ PDF解析服务器缺失

### 关键验证脚本
```bash
# 测试1: 显示间隔
node test_interval_filtering.js

# 测试2: IRR计算
python3 recalculate_irr.py

# 测试3: 数据完整性
python3 verify_data.py
```

### 重要的历史文档
- `FINAL_SOLUTION_SUMMARY.md` - 提取功能最终方案
- `V3_FIXES_VERIFICATION.md` - V3版本修复验证
- `WEIGHTED_AVERAGING_IMPLEMENTATION.md` - 加权平均实现

---

**维护说明**:
- 每次发现新BUG，在此README中记录
- 保留修复前的代码作为参考
- 添加验证脚本用于回归测试
- 定期运行测试确保历史BUG不复发

**更新日期**: 2026-01-04
**版本**: v1.0
