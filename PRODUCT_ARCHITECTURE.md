# 多产品架构设计原则

## ⚠️ 核心原则：产品间相互独立

**关键规则**：每个保险公司的产品算法、PDF结构、数据格式都是**完全独立**的，**绝不能混用**！

---

## 🔥 产品差异对比

### 1. AXA 盛利II

**核心算法结构**:
```
现金价值 = 保证现金价值 + 复归红利现金价值
```

**特点**:
- 只有2个组成部分
- 复归红利已经是现金价值（非面值）
- 增长相对温和

**PDF结构**:
- 提取数据在第7-8页
- 表格格式相对固定
- 列数：约15-20列

**提取方案命名**:
- 557、567、5108、51512、52016
- 格式：缴费年期 + 提取开始年份 + 提取比例

**官方数据文件**:
- `js/axa_official_data_v7.js`
- 7种方案（无提取 + 6种提取方案）

---

### 2. 周大福 匠心传承2

**核心算法结构**:
```
总现金价值 = 保证现金价值(GCV) + 复归红利面值(RB) + 终期分红面值(TB)
```

**特点**:
- **3个组成部分**（比AXA多一个终期分红）
- 复归红利和终期分红是**面值**，需要转换为现金价值
- **终期分红在后期爆发性增长**（15年后快速增长）
- 回本更快（第7年 vs AXA第9年）
- 长期收益更高

**PDF结构**:
- 提取数据在特定页面（位置与AXA不同）
- 表格列数不同
- 术语不同（使用"终期分红"而非AXA的术语）

**提取方案**:
- 可能使用不同的命名方式
- 需要根据实际PDF确定

**官方数据文件**:
- `chowtaifook_final_irr.csv`（128年数据）
- 包含3个组成部分的详细数据

---

## 📋 关键差异总结表

| 特征 | AXA盛利II | 周大福匠心2 | 其他产品 |
|------|----------|------------|---------|
| **现金价值组成** | 2部分<br/>GCV + RB CV | 3部分<br/>GCV + RB面值 + TB面值 | 待定 |
| **复归红利** | 现金价值 | 面值 | 待定 |
| **特殊红利** | 无 | **终期分红**（后期爆发） | 可能有其他 |
| **回本时间** | 第9年 | 第7年 | 待定 |
| **长期收益** | 较低 | 较高 | 待定 |
| **PDF提取页** | 第7-8页 | 位置不同 | 待定 |
| **表格列数** | 15-20列 | 不同 | 待定 |
| **方案命名** | 557/567/5108 | 待定 | 待定 |
| **数据格式** | JSON | CSV | 待定 |

---

## 🏗️ 架构设计

### ✅ 可以复用的组件（通用工具）

```javascript
// 工具类 - 纯计算，与产品无关
products/
└── utils/
    ├── IRRCalculator.js         // ✅ 通用IRR计算
    ├── CVCalculator.js          // ✅ 通用CV计算工具
    └── PromotionCalculator.js   // ✅ 通用优惠计算（预缴/折扣/回赠）
```

**可复用原因**:

#### 1. IRR计算器
- 纯数学计算（现金流折现）
- 所有产品IRR定义相同
- 不依赖产品特性

#### 2. CV计算器工具
- 回本倍数计算（通用）
- 单利计算（通用）
- 保费比例计算（通用）
- 优惠调整（通用框架）

#### 3. 优惠计算器（预缴/折扣/回赠）⭐
**用户的正确观点**：这些是保险公司的**通用营销手段**，算法逻辑相同！

**预缴利息计算**（通用）:
- 一次性预交所有保费
- 未到期保费产生利息
- 利息可每年返还或第5年一次性返还
- 算法：复利计算，与产品无关

**保费折扣计算**（通用）:
- 首年折扣：年缴保费 × 折扣比例
- 次年折扣：年缴保费 × 折扣比例
- 算法：简单百分比计算，与产品无关

**保费回赠计算**（通用）:
- 回赠金额：年缴保费 × 回赠比例
- 回赠方式：抵扣保费 或 返还账户
- 算法：简单百分比计算，与产品无关

**为什么可以复用**:
- 这些都是**保费调整**，不涉及现金价值计算
- 所有保险公司的营销手段逻辑相同
- 只是优惠比例和时机不同
- **不影响产品核心算法**

### ❌ 必须独立的组件

```javascript
// 每个产品必须独立
products/
├── axa/
│   ├── core/
│   │   └── AXABase.js           // ❌ AXA专用算法
│   ├── data/
│   │   └── WithdrawalSchemes.js // ❌ AXA专用方案
│   ├── parser/
│   │   └── AXAPDFParser.js      // ❌ AXA专用PDF解析
│   └── config.js                 // ❌ AXA专用配置
│
└── chowtaifook/                  // 未来
    ├── core/
    │   └── CT2Base.js            // ❌ 周大福专用算法
    ├── data/
    │   └── Schemes.js            // ❌ 周大福专用方案
    ├── parser/
    │   └── CT2PDFParser.js       // ❌ 周大福专用PDF解析
    └── config.js                 // ❌ 周大福专用配置
```

**必须独立原因**:
1. **算法逻辑完全不同**
   - AXA: 2部分相加
   - 周大福: 3部分相加，且终期分红有特殊增长模式

2. **PDF结构完全不同**
   - 页面位置不同
   - 表格列数不同
   - 数据格式不同
   - 术语不同

3. **数据结构完全不同**
   - AXA: JSON格式，7种方案
   - 周大福: CSV格式，3个组成部分

4. **提取方案命名不同**
   - 不能假设所有产品都用557/567命名

---

## 📝 产品开发清单

### 添加新产品时的步骤

#### 1. 创建产品独立目录
```bash
mkdir -p products/[product_name]/{core,data,parser}
```

#### 2. 实现核心算法（独立开发）
```javascript
// products/[product_name]/core/[Product]Base.js
export class [Product]BasePlan {
    constructor(options) {
        // ⚠️ 使用产品特定的参数
        // ⚠️ 不要引用其他产品的算法
    }

    // ⚠️ 实现产品特定的现金价值计算
    calculateCashValue(year) {
        // 根据产品特性计算
        // 例如：周大福需要3部分相加
    }
}
```

#### 3. 创建PDF解析器（独立开发）
```python
# products/[product_name]/parser/[product]_pdf_parser.py
def parse_[product]_pdf(pdf_file):
    """
    ⚠️ 针对该产品的PDF结构专门开发
    ⚠️ 确定提取数据在哪些页面
    ⚠️ 确定表格列数和格式
    ⚠️ 使用产品特定的术语
    """
    pass
```

#### 4. 准备官方数据（独立收集）
```javascript
// products/[product_name]/data/[product]_official_data.js
export const [PRODUCT]_OFFICIAL_DATA = {
    // ⚠️ 根据产品实际数据格式
    // ⚠️ 可能是JSON/CSV/其他格式
    // ⚠️ 包含产品特定的字段
};
```

#### 5. 复用通用工具
```javascript
// ✅ 可以复用
import { IRRCalculator } from '../../utils/IRRCalculator.js';
import { CVCalculator } from '../../utils/CVCalculator.js';

class [Product]BasePlan {
    constructor(options) {
        // ✅ 使用通用工具
        this.irrCalculator = new IRRCalculator();
        this.cvCalculator = new CVCalculator();
    }

    calculateIRR(year) {
        // ✅ 使用通用IRR计算
        const cashFlows = this.getProductSpecificCashFlows(year);
        return this.irrCalculator.solve(cashFlows);
    }
}
```

---

### 📊 复用性对比表

| 功能模块 | 可复用 | 原因 | 依赖产品 |
|---------|-------|------|---------|
| **IRR计算** | ✅ | 纯数学，现金流折现 | ❌ 否 |
| **回本倍数** | ✅ | CV / 总保费 | ❌ 否 |
| **单利计算** | ✅ | 公式计算 | ❌ 否 |
| **保费比例** | ✅ | 总保费 / 基准保费 | ❌ 否 |
| **预缴利息** | ✅ | 通用营销手段 | ❌ 否 |
| **保费折扣** | ✅ | 通用营销手段 | ❌ 否 |
| **保费回赠** | ✅ | 通用营销手段 | ❌ 否 |
| **现金价值计算** | ❌ | 产品核心算法 | ✅ 是 |
| **红利计算** | ❌ | 产品特定逻辑 | ✅ 是 |
| **PDF解析** | ❌ | 格式完全不同 | ✅ 是 |
| **数据结构** | ❌ | 格式完全不同 | ✅ 是 |

**总结**:
- ✅ **可复用**: 通用计算工具 + 优惠计算（8个模块）
- ❌ **必须独立**: 核心算法 + PDF解析 + 数据结构

---

## 🚫 严格禁止的操作

### ❌ 错误示例1: 混用算法
```javascript
// ❌ 错误！不能用周大福的算法计算AXA
import { CT2BasePlan } from '../chowtaifook/core/CT2Base.js';
class AXAPlan extends CT2BasePlan {  // ❌ 错误！
    // AXA和周大福算法完全不同
}
```

### ❌ 错误示例2: 混用PDF解析
```python
# ❌ 错误！不能用AXA的解析器解析周大福PDF
from products.axa.parser.AXAPDFParser import parse_axa_pdf
chowtaifook_data = parse_axa_pdf(chowtaifook_pdf)  # ❌ 错误！
```

### ❌ 错误示例3: 假设数据格式相同
```javascript
// ❌ 错误！不能假设所有产品都用相同的数据结构
const data = OFFICIAL_DATA[schemeType];  // ⚠️ 周大福可能不是这种格式
```

---

## ✅ 正确的做法

### ✅ 正确示例1: 独立开发算法
```javascript
// products/axa/core/AXABase.js
export class AXABasePlan {
    calculateCashValue(year) {
        // AXA特定的算法：2部分相加
        const gcv = this.calculateGCV(year);
        const rbCV = this.calculateRB_CV(year);
        return gcv + rbCV;
    }
}

// products/chowtaifook/core/CT2Base.js
export class CT2BasePlan {
    calculateCashValue(year) {
        // 周大福特定的算法：3部分相加
        const gcv = this.calculateGCV(year);
        const rbFace = this.calculateRBFaceValue(year);
        const tbFace = this.calculateTBFaceValue(year);
        return gcv + rbFace + tbFace;  // ⚠️ 注意：这里简化了，实际需要转换
    }
}
```

### ✅ 正确示例2: 独立PDF解析
```python
# products/axa/parser/axa_pdf_parser.py
def parse_axa_pdf(pdf_file):
    # AXA特定：第7-8页，15-20列
    page = pdf.pages[6]  # 第7页
    table = page.extract_table()
    # ... AXA特定逻辑

# products/chowtaifook/parser/ct2_pdf_parser.py
def parse_ct2_pdf(pdf_file):
    # 周大福特定：不同页面，不同列数
    page = find_withdrawal_page(pdf)  # 查找提取页面
    table = page.extract_table()
    # ... 周大福特定逻辑
```

### ✅ 正确示例3: 复用通用工具
```javascript
// ✅ 正确！所有产品都可以使用IRR计算器
import { IRRCalculator } from '../../utils/IRRCalculator.js';

// AXA使用
class AXABasePlan {
    calculateIRR(year) {
        const axaCashFlows = this.getAXACashFlows(year);
        return this.irrCalculator.solve(axaCashFlows);
    }
}

// 周大福使用
class CT2BasePlan {
    calculateIRR(year) {
        const ct2CashFlows = this.getCT2CashFlows(year);
        return this.irrCalculator.solve(ct2CashFlows);
    }
}
```

### ✅ 正确示例4: 复用优惠计算器（预缴/折扣/回赠）⭐
```javascript
// ✅ 正确！所有产品都可以使用相同的优惠计算器
import { PromotionCalculator } from '../../utils/PromotionCalculator.js';

// AXA使用优惠计算器
class AXABasePlan {
    constructor(options) {
        // ... 其他初始化 ...

        // ✅ 复用优惠计算器（预缴/折扣/回赠）
        this.promotionCalculator = new PromotionCalculator({
            annualPremium: this.annualPremium,
            paymentYears: this.paymentYears
        });
    }

    calculatePromotionSummary() {
        const promotionParams = this.promotionParams;

        // ✅ 使用通用的优惠计算器
        return this.promotionCalculator.calculateActualPayment(promotionParams);
    }

    calculateIRRWithPromotion(year, cashValue) {
        // ✅ 使用优惠计算器计算IRR
        return this.promotionCalculator.calculateIRRWithPromotion(
            year,
            cashValue,
            this.promotionParams,
            this.irrCalculator
        );
    }
}

// 周大福也使用相同的优惠计算器
class CT2BasePlan {
    constructor(options) {
        // ... 其他初始化 ...

        // ✅ 复用相同的优惠计算器
        this.promotionCalculator = new PromotionCalculator({
            annualPremium: this.annualPremium,
            paymentYears: this.paymentYears
        });
    }

    // 同样的优惠计算逻辑！
    calculatePromotionSummary() {
        return this.promotionCalculator.calculateActualPayment(this.promotionParams);
    }
}
```

**为什么可以复用优惠计算器**:
- 预缴利息算法相同（复利计算）
- 折扣算法相同（百分比计算）
- 回赠算法相同（百分比计算）
- 这些都是**保费调整**，不涉及现金价值
- **所有保险公司的营销手段逻辑相同**

---

## 🎯 产品开发检查清单

添加新产品时，必须确认：

**必须独立开发**:
- [ ] 创建了独立的产品目录
- [ ] 实现了产品特定的核心算法（现金价值计算）
- [ ] 实现了产品特定的PDF解析器
- [ ] 准备了产品特定的官方数据
- [ ] 确定了PDF提取数据的页面位置
- [ ] 确定了表格的列数和格式
- [ ] 确定了产品特定的术语
- [ ] 确定了提取方案的命名方式

**可以复用的通用工具**:
- [ ] ✅ 复用了IRR计算器
- [ ] ✅ 复用了CV计算器工具
- [ ] ✅ 复用了优惠计算器（预缴/折扣/回赠）⭐

**严格禁止**:
- [ ] **没有引用其他产品的算法**
- [ ] **没有混用其他产品的PDF解析器**
- [ ] **没有假设数据格式相同**

---

## 📚 相关文档

- **AXA产品**: `products/axa/README.md`
- **周大福产品**: `CHOWTAIFOOK_ANALYSIS.md`（待创建）
- **通用工具**: `products/axa/utils/README.md`（待创建）
- **开发历史**: `temp_dev_history/README.md`

---

**核心原则**: **每个产品都是独立的！绝不能混用算法、解析器和数据！**

**最后更新**: 2026-01-04
**版本**: v1.0
