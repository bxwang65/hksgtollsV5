# GLL_Tools 项目结构说明

## 📁 根目录文件说明

### ✅ 必须保留的核心文件（程序运行必需）

```
GLL_Tools_test5/
├── axa_proposal.html                    # AXA盛利II主页面
├── index.html                           # 网站首页
├── all_withdrawal_schemes_official.json # 官方提取数据
├── logo.png, logo1.png, logo_new.png    # Logo图片
├── wechat.png                           # 微信二维码
│
├── js/                                  # JavaScript核心文件
│   ├── axa_algorithm_with_promotion_v3.js  # 盛利II核心算法（支持提取+优惠）
│   ├── axa_official_data_v7.js              # 官方数据（7种方案）
│   ├── axa_format_parser.js                 # PDF解析器
│   └── common.js                            # 公共函数
│
├── css/                                 # 样式文件
│   └── style.css
│
├── images/                              # 图片资源
│   └── (14个图片文件)
│
├── libs/                                # 第三方库
│   └── pdf.min.js                       # PDF.js库
│
├── files/                               # 用户上传的文件
│   └── (用户文件)
│
└── products/                            # 🆕 模块化产品架构（新）
    └── axa/                             # AXA盛利II产品模块
        ├── config.js                    # 产品配置
        ├── data/                        # 数据模块
        │   └── WithdrawalSchemes.js
        ├── utils/                       # 工具类（可复用）
        │   ├── IRRCalculator.js
        │   └── CVCalculator.js
        ├── core/                        # 核心算法
        │   └── AXABase.js
        └── README.md                    # 模块说明
```

### 🗑️ 可以安全删除的文件（或保留作为开发历史）

```
temp_dev_history/                       # ⚠️ 开发历史库（3.9MB，258个文件）
├── scripts/                            # 测试和分析脚本
├── test_scripts/                       # 测试脚本（重要！BUG验证）
├── analysis_scripts/                   # 分析脚本（重要！数据验证）
├── data/                               # 临时数据文件
├── json/                               # JSON数据文件
├── csv/                                # CSV数据文件
├── backups/                            # 备份文件
├── js_backup/                          # JS备份文件
├── old_html/                           # 废弃的HTML文件
├── docs/                               # 临时文档
├── logs/                               # 日志文件
├── server/                             # 服务器文件
└── README.md                           # ⭐ 开发历史说明
```

⚠️ **重要说明**:
- 这个文件夹已重命名为 `temp_dev_history/`
- **强烈建议保留**，包含：
  - ✅ 所有BUG修复记录
  - ✅ 验证和回归测试脚本
  - ✅ 数据分析记录
  - ✅ 版本备份
- 详细说明见: `temp_dev_history/README.md` 和 `DEV_HISTORY_INDEX.md`
- 是未来开发的重要参考

### 📄 其他页面文件（可选保留）

```
├── boxie-wong-profile.html             # 个人介绍页面
├── instructor-introduction.html        # 讲师介绍页面
├── macau_loan.html                     # 澳门贷款页面
└── skills/                             # 技能插件
```

---

## 🚀 快速开始

### 删除temp文件夹（释放3.9MB空间）

```bash
# 方法1: 直接删除
rm -rf temp/

# 方法2: 移动到备份位置（推荐）
mv temp/ temp_backup_$(date +%Y%m%d)/
```

**验证程序是否正常**:
1. 打开 `axa_proposal.html`
2. 检查页面是否正常加载
3. 测试核心功能（计算、提取、PDF上传等）

### 启动本地服务器

```bash
# 使用Python
python3 -m http.server 8000

# 使用Node.js
npx http-server -p 8000

# 然后访问: http://localhost:8000/axa_proposal.html
```

---

## 📊 文件统计

### 核心文件（必须保留）
- HTML: 2个
- JavaScript: 4个
- CSS: 1个
- 图片: 17个
- JSON: 1个
- **总大小: ~500KB**

### 临时文件（可删除）
- 文件数量: 258个
- 文件夹: 10个
- **总大小: 3.9MB**

---

## 🎯 项目架构

### 当前架构（生产使用）

```
┌─────────────────────────────────────┐
│     axa_proposal.html (主页面)      │
└──────────────┬──────────────────────┘
               │
               ▼
    ┌──────────────────────┐
    │ js/ (核心算法和数据)  │
    │ - axa_algorithm_*    │
    │ - axa_official_data  │
    │ - axa_format_parser  │
    └──────────────────────┘
```

### 未来架构（模块化，开发中）

```
┌─────────────────────────────────────┐
│         主页面（待更新）            │
└──────────────┬──────────────────────┘
               │
               ▼
    ┌──────────────────────┐
    │   products/axa/      │
    │                      │
    │  ├─ core/           │  核心算法
    │  ├─ data/           │  数据配置
    │  ├─ utils/          │  工具类（可复用）
    │  └─ config.js       │  产品配置
    └──────────────────────┘
               │
               ▼
    ┌──────────────────────┐
    │  products/chowtaifook/│  未来产品
    │  products/[新产品]/   │
    └──────────────────────┘
```

---

## 🔧 维护指南

### 日常开发

1. **保持核心文件不变**
   - `js/axa_algorithm_with_promotion_v3.js`
   - `js/axa_official_data_v7.js`
   - `axa_proposal.html`

2. **新功能开发**
   - 在 `products/` 文件夹中创建模块
   - 测试通过后再迁移到主目录
   - 原有文件作为备份保留

3. **临时文件管理**
   - 所有测试、分析脚本放到 `temp/`
   - 定期清理 `temp/` 文件夹
   - 不要在根目录创建临时文件

### 发布前检查

- [ ] 核心文件完整
- [ ] 功能测试通过
- [ ] temp文件夹可删除
- [ ] 文档更新
- [ ] 无console错误

### 上传服务器

```bash
# 1. 删除temp文件夹
rm -rf temp/

# 2. 删除node_modules（如果不需要）
rm -rf node_modules/

# 3. 压缩项目
zip -r GLL_Tools.zip . -x "*.zip" "temp/*"

# 4. 上传到服务器
scp GLL_Tools.zip user@server:/path/

# 5. 解压
unzip GLL_Tools.zip
```

---

## 📝 版本历史

### v1.0 (2026-01-04)
- ✅ 完成盛利II产品功能
- ✅ 清理临时文件到temp/
- ✅ 创建模块化架构
- ✅ 编写项目文档

### 未来计划
- [ ] 添加周大福匠心2产品
- [ ] 完善提取算法模块
- [ ] 迁移到模块化架构
- [ ] 多产品对比功能

---

## 🆘 常见问题

### Q: 删除temp文件夹后程序还能运行吗？
**A**: 可以！temp文件夹中的所有文件都是临时文件（测试、分析、备份），程序不依赖这些文件。

### Q: 模块化版本什么时候可以用？
**A**: 目前模块化版本是开发中状态。原有的代码完全保留并正常工作，可以继续使用。

### Q: 如何添加新产品？
**A**:
1. 复制 `products/axa/` 文件夹
2. 修改配置和算法
3. 复用工具类（IRR计算器、CV计算器）
4. 创建新的主页面或更新现有页面

### Q: 核心文件在哪里？
**A**:
- 算法: `js/axa_algorithm_with_promotion_v3.js`
- 数据: `js/axa_official_data_v7.js`
- 主页: `axa_proposal.html`

---

**文档版本**: v1.0
**最后更新**: 2026年1月4日
**维护者**: GLL Team

## ⚠️ 重要：多产品架构设计

**新增文档**: `PRODUCT_ARCHITECTURE.md`

**核心原则**: 每个保险公司的产品算法、PDF结构、数据格式都是**完全独立**的，**绝不能混用**！

### 关键差异示例

**AXA盛利II**:
- 现金价值 = GCV + 复归红利CV（2部分）
- PDF提取数据在第7-8页
- 方案命名：557、567、5108

**周大福匠心2**:
- 现金价值 = GCV + 复归红利面值 + 终期分红面值（3部分！）
- PDF提取数据在不同页面
- 终期分红在后期爆发性增长
- 回本更快（第7年 vs 第9年）

### 严格禁止

❌ 混用不同产品的算法
❌ 混用不同产品的PDF解析器
❌ 假设数据格式相同
❌ 复用产品特定的逻辑

### 可以复用

✅ IRR计算器（通用）
✅ CV计算器工具（通用）
✅ 基础数学运算

**详细说明**: 请查看 `PRODUCT_ARCHITECTURE.md`

