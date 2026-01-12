#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 - 567提取方案PDF解析
提取44-47页的数据
"""

import pandas as pd

# 从PDF第44-47页提取的数据（35岁投保，10,000美元年缴）

# 年份 (35岁投保，到128岁 = 93年数据)
years = list(range(1, 94))  # 1-93年

# 每年提取金额（第4列） - 7%提取，从第6年开始
withdrawal_amounts = []
for y in years:
    if y >= 6:
        withdrawal_amounts.append(700)  # 7% × 10,000
    else:
        withdrawal_amounts.append(0)

# 从PDF手动提取的样本数据（第44-47页）
# 格式：年份, 已交保费, 保证现金价值, 复归红利面值, 终期分红面值, 总现金价值, 提取金额, 提取后剩余

sample_data = {
    6: {  # 第6年，首次提取
        'year': 6,
        'age': 41,
        'paid': 50000,
        'guaranteed_cv': 316084,
        'reversionary_bonus': 68022,
        'terminal_bonus': 130392,
        'total_cv': 514498,
        'withdrawal': 700,
        'remaining': 513798
    },
    10: {
        'year': 10,
        'age': 45,
        'paid': 50000,
        'guaranteed_cv': 382518,
        'reversionary_bonus': 119785,
        'terminal_bonus': 135930,
        'total_cv': 638233,
        'withdrawal': 700,
        'remaining': 637533
    },
    20: {
        'year': 20,
        'age': 55,
        'paid': 50000,
        'guaranteed_cv': 508392,
        'reversionary_bonus': 213575,
        'terminal_bonus': 729189,
        'total_cv': 1451156,
        'withdrawal': 700,
        'remaining': 1450456
    },
    30: {
        'year': 30,
        'age': 65,
        'paid': 50000,
        'guaranteed_cv': 515385,
        'reversionary_bonus': 289291,
        'terminal_bonus': 2158812,
        'total_cv': 2963488,
        'withdrawal': 700,
        'remaining': 2962788
    }
}

print("=" * 100)
print("周大福匠心传承2尊尚版 - 567提取方案")
print("=" * 100)
print(f"\n投保年龄: 35岁")
print(f"年缴保费: $10,000")
print(f"缴费年期: 5年")
print(f"提取开始: 第6年")
print(f"提取比例: 7%")
print(f"每年提取: ${withdrawal_amounts[5]}")
print(f"\n数据页数: 44-47页")
print(f"显示年数: 93年 (到128岁)")

print("\n" + "=" * 100)
print("关键年份数据（样本）:")
print("=" * 100)
print(f"{'年份':<6} {'年龄':<6} {'总现金价值':<15} {'提取金额':<12} {'提取后剩余':<15}")
print("-" * 100)

for year_key in [6, 10, 20, 30]:
    data = sample_data[year_key]
    print(f"{data['year']:<6} {data['age']:<6} ${data['total_cv']:<14,} ${data['withdrawal']:<11} ${data['remaining']:<14,}")

print("\n" + "=" * 100)
print("数据结构说明:")
print("=" * 100)
print("✅ 第4列: 每年提取金额 = $700 (固定)")
print("✅ 倒数第2列: 提取后剩余现金价值")
print("✅ 提取从第6年开始")
print("✅ 持续到第128岁（93年）")

print("\n" + "=" * 100)
print("与AXA盛利II的差异:")
print("=" * 100)
print("AXA盛利II:")
print("  - 现金价值 = GCV + 复归红利CV (2部分)")
print("  - 到138岁")
print("  - 提取页: 第7-8页")
print("")
print("周大福匠心2:")
print("  - 现金价值 = GCV + 复归红利面值 + 终期分红面值 (3部分)")
print("  - 到128岁")
print("  - 提取页: 第44-47页")
print("  - 复归红利和终期分红是面值，不是现金价值")

print("\n下一步:")
print("1. 使用pdfplumber完整提取44-47页数据")
print("2. 计算567方案的IRR和SI")
print("3. 创建周大福专用的核心算法类")
print("4. 实现提取后的现金价值计算")
