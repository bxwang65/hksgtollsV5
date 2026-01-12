# GLL_Tools 文件清单

## ✅ 核心文件清单（生产环境必需）

### 📄 HTML文件
- [ ] `axa_proposal.html` - AXA盛利II主页面（必需）
- [ ] `index.html` - 网站首页（可选）

### 📜 JavaScript文件
- [ ] `js/axa_algorithm_with_promotion_v3.js` - 核心算法（必需）
- [ ] `js/axa_official_data_v7.js` - 官方数据（必需）
- [ ] `js/axa_format_parser.js` - PDF解析器（必需）
- [ ] `js/common.js` - 公共函数（必需）

### 📊 数据文件
- [ ] `all_withdrawal_schemes_official.json` - 官方提取数据（必需）

### 🎨 资源文件
- [ ] `css/` 文件夹 - 样式文件
- [ ] `images/` 文件夹 - 图片资源
- [ ] `libs/` 文件夹 - 第三方库（pdf.min.js）
- [ ] `files/` 文件夹 - 用户上传文件

### 🖼️ 图片文件
- [ ] `logo.png`
- [ ] `logo1.png`
- [ ] `logo_new.png`
- [ ] `wechat.png`

### 📚 文档文件（可选但推荐）
- [ ] `PROJECT_STRUCTURE.md` - 项目结构说明
- [ ] `QUICK_REF.md` - 快速参考
- [ ] `FILES_CHECKLIST.md` - 本文件
- [ ] `verify_integrity.sh` - 完整性验证脚本

### 🆕 模块化架构（可选，未来使用）
- [ ] `products/axa/config.js` - 产品配置
- [ ] `products/axa/data/WithdrawalSchemes.js` - 提取方案
- [ ] `products/axa/utils/IRRCalculator.js` - IRR计算器
- [ ] `products/axa/utils/CVCalculator.js` - CV计算器
- [ ] `products/axa/core/AXABase.js` - 基础算法
- [ ] `products/axa/README.md` - 模块说明

---

## 🗑️ 可删除文件

### ❌ temp/ 文件夹（整个文件夹可删除）
包含258个临时文件（3.9MB）：
- 测试脚本 (test_*.py/js)
- 分析脚本 (analyze_*.py/js)
- 调试脚本 (debug_*.py/js)
- 备份文件 (backup_*/)
- 临时数据 (*_data.json, extracted_*.json)
- 废弃HTML (old_html/)
- 临时文档 (docs/)
- 日志文件 (logs/)

**删除命令**: `rm -rf temp/`

---

## ✅ 上传服务器前检查清单

### 1. 文件完整性
- [ ] 运行 `./verify_integrity.sh` 确认核心文件完整
- [ ] 删除 `temp/` 文件夹
- [ ] 检查无 `node_modules/`（如果有也可删除）

### 2. 功能测试
- [ ] 打开 `axa_proposal.html` 确认页面加载正常
- [ ] 测试计算功能（无提取）
- [ ] 测试提取功能（567方案）
- [ ] 测试优惠功能（预缴/折扣/回赠）
- [ ] 测试PDF上传功能
- [ ] 测试显示间隔（1年/5年/10年）

### 3. 浏览器兼容性
- [ ] Chrome 测试
- [ ] Safari 测试
- [ ] Firefox 测试（可选）
- [ ] Edge 测试（可选）

### 4. 性能优化
- [ ] 压缩图片（可选）
- [ ] 压缩JavaScript（可选）
- [ ] 启用Gzip压缩（服务器配置）

### 5. 安全检查
- [ ] 移除console.log（可选）
- [ ] 检查敏感信息
- [ ] 设置适当的文件权限

---

## 📦 推荐上传内容

### 最小化上传（仅核心文件）
```bash
# 必须上传的文件
axa_proposal.html
js/axa_algorithm_with_promotion_v3.js
js/axa_official_data_v7.js
js/axa_format_parser.js
js/common.js
all_withdrawal_schemes_official.json
css/
images/
libs/
```

### 完整上传（包含文档）
```bash
# 最小化内容 + 文档
+ PROJECT_STRUCTURE.md
+ QUICK_REF.md
+ verify_integrity.sh
```

### 开发版上传（包含模块化架构）
```bash
# 完整内容 + 模块化架构
+ products/
```

---

## 🔗 相关文档

- **项目结构**: `PROJECT_STRUCTURE.md`
- **快速参考**: `QUICK_REF.md`
- **模块化架构**: `products/axa/README.md`
- **完整性验证**: `./verify_integrity.sh`

---

**更新日期**: 2026-01-04
**版本**: v1.0
