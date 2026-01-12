# HK&SG Tools Suite - 产品清单

## 📦 产品总览

**更新时间**: 2026-01-06 23:13
**产品数量**: 4个
**状态**: ✅ 所有产品已统一到根目录

---

## 🏢 产品列表

| # | 产品名称 | 文件名 | 大小 | 状态 | 封装日期 |
|---|---------|--------|------|------|----------|
| 1 | 友邦寰宇盈活 | aia_proposal.html | 105K | ✅ 生产就绪 | 2026-01-06 23:00 |
| 2 | 安盛储蓄保险 | axa_proposal.html | 82K | ✅ 可用 | - |
| 3 | 周大福盛利2 | chowtaifook_proposal.html | 103K | ✅ 可用 | - |
| 4 | 宏利宏挚家 | manlife_proposal.html | 39K | ✅ 基础版本 | 2026-01-06 23:05 |

---

## 📁 文件结构

```
GLL_Tools_test5/
├── 📄 aia_proposal.html              ← 友邦产品 ✅
├── 📄 axa_proposal.html              ← 安盛产品 ✅
├── 📄 chowtaifook_proposal.html      ← 周大福产品 ✅
├── 📄 manlife_proposal.html          ← 宏利产品 ✅
├── 📄 index.html                     ← 主页
│
├── 📁 css/                           ← 共用样式
│   └── common.css
│
├── 📁 libs/                          ← 共用库文件
│   └── html2canvas.min.js
│
├── 🖼️ logo_new.png                   ← Logo
│
└── 📁 products/                      ← 产品数据文件
    ├── aia/
    │   ├── aia_pdf_server.py         ← 友邦PDF服务器
    │   ├── js/
    │   │   ├── aia_official_data.js
    │   │   ├── aia_none_data.js
    │   │   └── aia_withdrawal_data.js
    │   ├── pdfs/                     ← 测试PDF
    │   └── *.md                      ← 文档
    │
    ├── manlife/
    │   ├── js/
    │   │   ├── manlife_official_data.js
    │   │   └── manlife_withdrawal_data.js
    │   └── *.md                      ← 文档
    │
    ├── axa/                          ← 安盛完整目录
    └── chowtaifook_ct2/              ← 周大福完整目录
```

---

## ✅ 功能对比

| 功能 | 友邦 | 安盛 | 周大福 | 宏利 |
|------|:----:|:----:|:------:|:----:|
| 不提取计划书 | ✅ | ✅ | ✅ | ✅ |
| 提取计划书 | ✅ | ✅ | ✅ | ✅ |
| 自定义参数 | ✅ | ✅ | ✅ | ✅ |
| PDF上传识别 | ✅ | ✅ | ❌ | ❌ |
| PDF解析后端 | ✅ | ✅ | ❌ | ❌ |
| 数据锁定 | ✅ | ✅ | ❌ | ❌ |
| 比例缩放 | ✅ | ✅ | ✅ | ✅ |
| 预缴保费 | ✅ | ✅ | ✅ | ✅ |
| 保费折扣 | ✅ | ✅ | ✅ | ✅ |
| 保费回赠 | ✅ | ✅ | ✅ | ✅ |
| IRR计算 | ✅ | ✅ | ✅ | ✅ |
| 导出图片 | ✅ | ✅ | ✅ | ✅ |
| 导出Excel | ✅ | ✅ | ✅ | ✅ (CSV) |
| 导出PDF | ✅ | ✅ | ✅ | ✅ (打印) |

---

## 🎯 产品特点

### 1. 友邦寰宇盈活 ⭐⭐⭐⭐⭐
- **评分**: 10/10
- **状态**: 生产就绪
- **特色**:
  - 完整的PDF解析功能（支持3种不同格式）
  - PDF数据原则严格实施
  - 保障期至100岁
  - 独立PDF服务器（端口5002）
- **适用**: 需要解析客户PDF、数据锁定功能

### 2. 安盛储蓄保险 ⭐⭐⭐⭐
- **评分**: 8/10
- **状态**: 可用
- **特色**:
  - PDF上传功能
  - PDF解析后端
- **适用**: 标准计划书生成

### 3. 周大福盛利2 ⭐⭐⭐⭐
- **评分**: 8/10
- **状态**: 可用
- **特色**:
  - 功能完整
  - 代码模板（其他产品基于此开发）
  - 保障期至128岁
- **适用**: 标准计划书生成

### 4. 宏利宏挚家 ⭐⭐⭐
- **评分**: 7/10
- **状态**: 基础版本
- **特色**:
  - 简化版本（899行）
  - 无PDF解析
  - 使用JavaScript数据文件
  - 保障期至120岁
- **适用**: 快速生成计划书、离线使用

---

## 🔧 统一规范

### 路径规范
所有产品统一使用相对路径：
```html
<!-- CSS -->
<link rel="stylesheet" href="css/common.css">

<!-- Logo -->
<img src="logo_new.png" alt="HK&SG Tools">

<!-- 返回链接 -->
<a href="index.html" class="back-btn">

<!-- 本地库 -->
<script src="libs/html2canvas.min.js"></script>

<!-- 产品数据 -->
<script src="products/[产品名]/js/[数据文件].js"></script>
```

### 数据文件位置
- 友邦: `products/aia/js/`
- 宏利: `products/manlife/js/`
- 安盛: `products/axa/js/` (如有)
- 周大福: `products/chowtaifook_ct2/js/` (如有)

---

## 📊 代码统计

| 产品 | HTML行数 | Python服务器 | 主要技术 |
|------|----------|-------------|----------|
| 友邦 | 2268行 | ✅ 有 (5002端口) | Flask + pdfplumber |
| 安盛 | ~2000行 | ✅ 有 | Flask |
| 周大福 | 2241行 | ❌ 无 | 纯JavaScript |
| 宏利 | 899行 | ❌ 无 | 纯JavaScript |

---

## 🚀 访问方式

### 本地文件
```
file:///path/to/GLL_Tools_test5/[产品名]_proposal.html
```

### 通过主页
1. 打开 `index.html`
2. 选择产品
3. 进入对应页面

### PDF服务器（友邦专用）
```bash
# 启动服务器
cd /Users/wangboxi/Desktop/GLL_Tools_test5/products/aia
python3 aia_pdf_server.py

# 服务端口
http://localhost:5002
```

---

## 📝 使用建议

### 选择产品的原则

1. **需要解析客户PDF** → 使用友邦
2. **需要数据锁定功能** → 使用友邦
3. **快速生成计划书** → 使用宏利
4. **标准计划书生成** → 使用周大福或安盛

### 开发建议

1. **新增产品**: 参考周大福模板
2. **添加PDF解析**: 参考友邦实现
3. **简化版本**: 参考宏利结构

---

## ✅ 完成清单

### 结构统一
- ✅ 所有产品HTML文件在根目录
- ✅ 所有产品使用统一路径规范
- ✅ CSS文件共用
- ✅ Logo文件共用
- ✅ 库文件共用

### 功能验证
- ✅ 友邦：完整功能，已测试
- ✅ 宏利：基础功能，已测试
- ⚠️ 安盛：需要验证
- ⚠️ 周大福：需要验证

### 文档完整
- ✅ 友邦：完整文档（PRODUCT_SEALED.md）
- ✅ 宏利：完整文档（PRODUCT_SEALED.md）
- ⚠️ 安盛：需要补充
- ⚠️ 周大福：需要补充

---

## 📞 技术支持

### 服务器管理
```bash
# 友邦PDF服务器
cd /Users/wangboxi/Desktop/GLL_Tools_test5/products/aia
python3 aia_pdf_server.py

# 查看日志
tail -f /tmp/aia_server_v3.log
```

### 常见问题
1. **页面样式错误**: 检查CSS路径是否为 `css/common.css`
2. **Logo不显示**: 检查Logo路径是否为 `logo_new.png`
3. **JS数据未加载**: 检查JS路径是否为 `products/[产品]/js/`
4. **PDF解析失败**: 仅友邦支持，需启动PDF服务器

---

**最后更新**: 2026-01-06 23:13
**维护人员**: Claude Code
**项目状态**: ✅ 生产就绪
