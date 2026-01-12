# 宏挚家传承保险计划

## 产品信息
- **公司**: 宏利
- **产品**: 宏挚家传承保险计划
- **货币**: USD (美元)
- **缴费期**: 5年
- **名义金额**: $500,000
- **年缴保费**: $100,000

## 数据文件
- `manlife_base_data.json` - 基础数据（保额$500,000）
- `manlife_official_data.json` - 官方数据（含元数据）
- `js/manlife_official_data.js` - 前端JS数据文件
- `scaling_examples.json` - 缩放示例

## 核心功能：按比例缩放

### 功能说明
支持用户输入任意保额，按比例生成简易计划书。

### 缩放公式
```
scaled_value = base_value × (user_sum_assured / 500,000)
```

### 使用示例

```javascript
// 前端使用
const customData = scaleManlifeData(1000000);  // 保额$1,000,000
```

```python
# Python后端使用
import json
with open('manlife_base_data.json') as f:
    base_data = json.load(f)

def scale_data(user_sum_assured):
    BASE_SUM_ASSURED = 500000
    ratio = user_sum_assured / BASE_SUM_ASSURED
    return [{k: int(v * ratio) if k != 'year' else v 
             for k, v in row.items()} 
            for row in base_data]
```

## 数据验证
- **回本年份**: 第6年
- **第10年退保价值**: $664,349（保额$500,000）

## 文件结构
```
manlife/
├── config.json                      # 产品配置
├── manlife_base_data.json            # 基础数据
├── manlife_official_data.json        # 官方数据（含元数据）
├── validation_results.json           # 验证结果
├── scaling_examples.json             # 缩放示例
├── raw_data_pages4-8.json            # 原始PDF提取数据
├── parsed_data_base.json             # 解析后的基础数据
└── js/
    └── manlife_official_data.js      # 前端JS数据文件
```

## 参考产品
- 基于周大福匠心传承2尊尚版结构
- 路径: `../chowtaifook_ct2/`
