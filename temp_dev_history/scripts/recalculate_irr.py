#!/usr/bin/env python3
"""
手动实现IRR计算并重新分析周大福数据
"""

import pandas as pd
from scipy.optimize import fsolve

def calculate_irr_manual(cash_flows):
    """手动计算IRR"""
    def npv(irr):
        return sum([cf / (1 + irr) ** i for i, cf in enumerate(cash_flows)])

    try:
        # 初始猜测5%
        irr_guess = 0.05
        irr_solution = fsolve(lambda r: npv(r) - sum(cash_flows), irr_guess)
        return irr_solution[0]
    except:
        return 0

# 读取CSV数据
df = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/chowtaifook_data_complete.csv')

def calculate_year_irr(year, df, annual_premium=100000):
    """计算指定年份的IRR"""
    cash_flows = []
    for y in range(1, year + 1):
        if y <= 5:
            cash_flows.append(-annual_premium)
        else:
            cash_flows.append(0)
    # 加上退保价值
    final_cv = df[df['year'] == year]['total_cv'].values[0]
    cash_flows.append(final_cv)

    irr = calculate_irr_manual(cash_flows)
    return irr * 100

# 重新计算IRR
print("重新计算IRR...")
df['irr'] = df['year'].apply(lambda y: calculate_year_irr(y, df))

# 保存更新后的数据
df.to_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/chowtaifook_data_with_irr.csv',
          index=False, encoding='utf-8-sig')

# 显示关键年度
key_years = [5, 10, 15, 20, 25, 30]
print("\n" + "=" * 100)
print("周大福匠心传承2 - 关键年度IRR和单利")
print("=" * 100)

for year in key_years:
    row = df[df['year'] == year].iloc[0]
    print(f"\n第{year}年:")
    print(f"  总现金价值: ${row['total_cv']:,.0f}")
    print(f"  回本倍数: {row['multiple']:.2f}x")
    print(f"  IRR: {row['irr']:.2f}%")
    print(f"  单利: {row['simple_rate']:.2f}%")

print("\n✅ IRR计算完成！")
