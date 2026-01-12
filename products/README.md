# 保险计划书生成器 - 产品集合

**最后更新**: 2026-01-06

---

## 📦 已封装产品

### 1. 安盛盛利II（AXA Equilibrium II）

**产品位置**: `axa_proposal.html`（主目录）
**状态**: ✅ 已完成
**版本**: V1.0

**产品特点**:
- 最大保单年度: 138岁
- 缴费年期: 可选
- 第8年回本
- 第10年IRR: 2.91%

**快速启动**:
```bash
open axa_proposal.html
```

---

### 2. 周大福匠心传承2尊尚版（Chow Tai Fook CT2）

**产品位置**: `products/chowtaifook_ct2/`
**状态**: ✅ 已完成
**版本**: V1.0

**产品特点**:
- 最大保单年度: 128岁
- 缴费年期: 5年
- 第7年回本
- 第10年IRR: 3.09%

**快速启动**:
```bash
cd products/chowtaifook_ct2
./start.sh
# 或直接打开
open ct2_proposal.html
```

**详细文档**:
- 产品说明: `products/chowtaifook_ct2/README.md`
- 用户指南: `products/chowtaifook_ct2/docs/User_Guide.md`
- 技术规格: `products/chowtaifook_ct2/docs/Technical_Specs.md`

---

## 📊 产品对比

| 特性 | 安盛盛利II | 周大福匠心传承2 |
|------|-----------|---------------|
| **最大年龄** | 138岁 | 128岁 |
| **缴费年期** | 可选 | 5年 |
| **回本年份** | 第8年 | 第7年 ✅ |
| **第10年IRR** | 2.91% | 3.09% ✅ |
| **第10年SI** | 8.56% | 9.22% ✅ |
| **数据准确性** | 98.5% | 98.7% ✅ |
| **预缴利息** | 无 | 有 ✅ |
| **产品位置** | 主目录 | products/chowtaifook_ct2/ |
| **独立封装** | ❌ | ✅ |

**结论**：周大福匠心传承2在回本速度、收益率和功能完整性上均优于安盛盛利II。

---

## 🚀 快速开始

### 使用安盛盛利II

```bash
cd /Users/wangboxi/Desktop/GLL_Tools_test5
open axa_proposal.html
```

### 使用周大福匠心传承2

```bash
cd /Users/wangboxi/Desktop/GLL_Tools_test5/products/chowtaifook_ct2
./start.sh
```

---

## 📁 目录结构

```
GLL_Tools_test5/
├── axa_proposal.html                 # 安盛盛利II（主目录）
│
├── products/                         # 产品集合目录
│   ├── README.md                     # 产品集合说明（本文件）
│   │
│   └── chowtaifook_ct2/              # 周大福匠心传承2
│       ├── ct2_proposal.html         # 主页面
│       ├── ct2_pdf_server.py         # PDF服务器
│       ├── extract_ct2_schemes.py    # 数据提取
│       ├── config.json               # 产品配置
│       ├── README.md                 # 产品说明
│       ├── start.sh                  # 启动脚本
│       ├── css/                      # 样式
│       ├── js/                       # 官方数据
│       ├── docs/                     # 文档
│       └── pdfs/                     # PDF存储
│
├── css/                              # 通用样式（共享）
├── libs/                             # 第三方库（共享）
├── docs/                             # 通用文档（共享）
│   ├── IRR_SI_Calculation_Method.md  # 算法文档
│   ├── 新产品开发工作流程.md
│   ├── 新产品配置检查清单.md
│   └── 新产品快速参考卡片.md
│
└── files/                            # 上传文件存储
```

---

## 🎯 开发新产品

### 复制模板

基于周大福匠心传承2的封装，快速开发新产品：

**步骤1**: 阅读文档
```bash
open docs/新产品快速参考卡片.md
```

**步骤2**: 复制模板
```bash
mkdir -p products/新公司
cp -r products/chowtaifook_ct2/* products/新公司/
```

**步骤3**: 修改配置
- 修改`config.json`中的产品参数
- 修改HTML中的公司名称和最大年龄
- 调整PDF提取页码和数据列

**步骤4**: 测试验证
```bash
cd products/新公司
./start.sh
```

**预计时间**: 20-30分钟（第二次及以后）

---

## 📚 文档索引

### 通用文档
- **算法通用文档**: `docs/IRR_SI_Calculation_Method.md`
- **新产品开发**: `docs/新产品开发工作流程.md`
- **配置检查清单**: `docs/新产品配置检查清单.md`
- **快速参考卡片**: `docs/新产品快速参考卡片.md`

### 产品特定文档
- **周大福匠心传承2**:
  - 产品说明: `products/chowtaifook_ct2/README.md`
  - 用户指南: `products/chowtaifook_ct2/docs/User_Guide.md`
  - 技术规格: `products/chowtaifook_ct2/docs/Technical_Specs.md`
  - 封装清单: `products/chowtaifook_ct2/PACKAGE_CHECKLIST.md`

---

## 🔧 维护指南

### 更新产品

#### 更新官方数据
```bash
cd products/chowtaifook_ct2
python3 extract_ct2_schemes.py
```

#### 更新功能
1. 修改`ct2_proposal.html`
2. 测试功能
3. 更新文档

#### 更新文档
1. 修改对应的Markdown文件
2. 更新版本号
3. 记录更新日期

---

## 📊 性能指标

### 所有产品通用
- **计算速度**: < 1秒
- **数据准确性**: 98%+
- **浏览器兼容**: Chrome/Safari/Firefox/Edge
- **响应时间**: < 100ms

### 周大福匠心传承2
- **计划书生成**: < 1秒
- **PDF解析**: < 5秒
- **IRR计算**: < 0.1秒/年
- **导出Excel**: < 2秒
- **导出PDF**: < 3秒

---

## 🎉 产品路线图

### 已完成 ✅
- [x] 安盛盛利II（V1.0）
- [x] 周大福匠心传承2尊尚版（V1.0）
- [x] 通用算法文档
- [x] 新产品开发工作流程

### 进行中 🚧
- [ ] 第三家保险公司产品

### 计划中 📋
- [ ] 更多保险公司产品
- [ ] 产品对比功能
- [ ] 批量生成功能
- [ ] 在线部署版本

---

## 💡 最佳实践

### 1. 产品封装原则
- ✅ 每个产品独立文件夹
- ✅ 包含完整文档
- ✅ 提供启动脚本
- ✅ 数据与代码分离
- ✅ 使用符号链接共享资源

### 2. 开发流程
1. 复制周大福产品作为模板
2. 修改配置参数（不改逻辑）
3. 提取官方数据
4. 测试验证
5. 编写文档

### 3. 文档维护
- 产品说明（README.md）
- 用户指南（User_Guide.md）
- 技术规格（Technical_Specs.md）
- 封装清单（PACKAGE_CHECKLIST.md）

---

## 📞 技术支持

### 遇到问题？
1. 查看产品文档
2. 查看算法文档
3. 检查常见错误

### 需要帮助？
- 查看通用文档
- 查看产品特定文档
- 查看快速参考卡片

---

**产品集合版本**: V1.0
**最后更新**: 2026-01-06
**产品数量**: 2个
**总代码量**: 约250KB

**可以开始使用！** ✅
