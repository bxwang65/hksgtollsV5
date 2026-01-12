# AXA盛利II产品模块化封装

## 📁 目录结构

```
products/axa/
├── config.js              # 产品配置
├── data/                  # 数据模块
│   └── WithdrawalSchemes.js  # 提取方案配置
├── utils/                 # 工具类
│   ├── IRRCalculator.js   # IRR计算器
│   └── CVCalculator.js    # 现金价值计算器
├── core/                  # 核心算法
│   ├── AXABase.js         # 基础算法类（无提取）
│   └── AXAWithdrawal.js   # 提取算法类（待实现）
└── README.md              # 本文档
```

## 🎯 设计原则

1. **模块化**: 将大算法类拆分成可维护的小模块
2. **可复用**: 工具类可在其他产品中复用
3. **可扩展**: 基础类和提取类分离，便于扩展
4. **向后兼容**: 保留原有文件，确保程序稳定运行

## 📦 模块说明

### 1. config.js - 产品配置

包含所有产品相关的配置信息：
- 产品基本信息
- 保费配置
- 预设提取方案
- IRR计算配置

### 2. data/WithdrawalSchemes.js - 提取方案

管理所有提取方案配置：
- 预设方案（557、567、5108等）
- 方案参数验证
- 提取金额计算

### 3. utils/IRRCalculator.js - IRR计算器

独立的IRR计算工具类：
- 二分法求解IRR
- NPV计算
- 格式化输出

**可复用于其他保险产品**

### 4. utils/CVCalculator.js - 现金价值计算器

现金价值相关计算：
- 保费比例计算
- 回本倍数
- 单利计算
- 优惠调整
- 提取调整

**可复用于其他保险产品**

### 5. core/AXABase.js - 基础算法类

不含提取功能的核心算法：
- 现金价值计算
- IRR计算
- 优惠处理
- 数据生成

**基础功能，不依赖提取模块**

## 🚀 使用方法

### 方法1: 使用原有代码（推荐，当前在用）

当前程序使用的是根目录的原始文件：
- `js/axa_algorithm_with_promotion_v3.js` - 完整算法（支持提取）
- `js/axa_official_data_v7.js` - 官方数据
- `axa_proposal.html` - 主页面

这些文件完全保留，程序正常运行。

### 方法2: 使用模块化版本（开发中）

未来可以逐步迁移到新的模块化版本：

```javascript
// 导入基础算法类
import { AXABasePlan } from './products/axa/core/AXABase.js';

// 创建实例
const plan = new AXABasePlan({
    annualPremium: 100000,
    paymentYears: 5,
    insuredAge: 0,
    promotionParams: {
        enablePrepay: false,
        discountType: 'none'
    }
});

// 生成计划书数据
const data = plan.generateProposalData('5'); // 每5年显示
console.log(data);
```

## 🔄 迁移计划

### 阶段1: 保持原样 ✅
- 保留所有原有文件
- temp文件夹可安全删除
- 程序正常运行

### 阶段2: 逐步迁移（未来）
1. 创建完整的提取算法类（AXAWithdrawal.js）
2. 创建统一导出文件（core/index.js）
3. 更新主页面引用
4. 测试验证
5. 移除旧文件

### 阶段3: 多产品扩展（未来）
基于模块化架构，添加新产品：
- 周大福匠心2
- 其他产品

## 🛠️ 开发指南

### 添加新的提取方案

编辑 `data/WithdrawalSchemes.js`：

```javascript
export const WITHDRAWAL_SCHEMES = {
    // ... 现有方案 ...

    '52520': {  // 新方案
        name: '52520方案',
        description: '第25年开始，每年提取20%',
        startYear: 25,
        rate: 0.20,
        enable: true
    }
};
```

### 创建新的产品模块

1. 复制 `products/axa/` 文件夹
2. 重命名为新产品名（如 `products/chowtaifook/`）
3. 修改配置和算法
4. 复用工具类（IRR计算器、CV计算器）

## 📌 注意事项

1. **temp文件夹可以安全删除** - 所有文件都是临时文件
2. **原有代码保持不变** - 确保程序稳定运行
3. **模块化版本逐步完善** - 未来可平滑迁移
4. **工具类高度可复用** - 可用于其他产品

## 🔗 相关文件

- 原始算法: `js/axa_algorithm_with_promotion_v3.js`
- 官方数据: `js/axa_official_data_v7.js`
- 主页面: `axa_proposal.html`
- 临时文件: `temp/` (可删除)

---

**版本**: v1.0
**创建日期**: 2026年1月4日
**状态**: ✅ 基础架构完成，待完善提取功能
