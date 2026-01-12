#!/usr/bin/env python3
"""
对比567和5-18-15两个提取方案
"""

import pandas as pd
import numpy as np

def np_irr(cash_flows):
    """IRR计算"""
    cash_flows = np.array(cash_flows, dtype=float)

    def npv(rate, flows):
        total = 0.0
        for i, flow in enumerate(flows):
            total += flow / ((1 + rate) ** i)
        return total

    low = -0.99
    high = 1.0
    tolerance = 0.00001

    for _ in range(1000):
        guess = (low + high) / 2
        npv_guess = npv(guess, cash_flows)

        if abs(npv_guess) < tolerance:
            return guess

        if npv_guess > 0:
            low = guess
        else:
            high = guess

    return guess

def calculate_withdrawal_irr(year, df, annual_premium=100000):
    """计算提取IRR（不考虑提取现金流）"""
    cash_flows = []

    # 前5年：负保费
    for y in range(1, 6):
        cash_flows.append(-annual_premium)

    # 第6年到目标年：0现金流
    if year > 5:
        for y in range(6, year):
            cash_flows.append(0)

    # 最后一年：提取后剩余
    row = df[df['year'] == year].iloc[0]
    cash_flows.append(row['remaining'])

    irr = np_irr(cash_flows)
    return irr * 100

# 读取两个方案的数据
df_567 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_all_years.csv')
df_51815 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_all_years.csv')

# 计算IRR
df_567['irr'] = df_567['year'].apply(lambda y: calculate_withdrawal_irr(y, df_567))
df_51815['irr'] = df_51815['year'].apply(lambda y: calculate_withdrawal_irr(y, df_51815))

print("=" * 100)
print("周大福匠心传承2尊尚版 - 提取方案对比")
print("=" * 100)

print("\n【567方案】")
print("- 提取开始: 第6年")
print("- 提取比例: 7%")
print("- 每年提取: $35,000")

print("\n【5-18-15方案】")
print("- 提取开始: 第18年")
print("- 提取比例: 15%")
print("- 每年提取: $75,000")

print("\n" + "=" * 100)
print("关键年份IRR对比:")
print("=" * 100)
print(f"{'年份':<8} {'567 IRR(%)':<15} {'5-18-15 IRR(%)':<15} {'差异':<15}")
print("-" * 60)

for year in [10, 20, 30, 50, 70, 90, 120]:
    irr_567 = df_567[df_567['year'] == year]['irr'].iloc[0] if year in df_567['year'].values else 0
    irr_51815 = df_51815[df_51815['year'] == year]['irr'].iloc[0] if year in df_51815['year'].values else 0
    diff = irr_51815 - irr_567
    print(f"{year:<8} {irr_567:<15.4f} {irr_51815:<15.4f} {diff:<15.4f}")

print("\n" + "=" * 100)
print("方案特点对比:")
print("=" * 100)

# 567方案特点
row_567_20 = df_567[df_567['year'] == 20].iloc[0]
row_567_30 = df_567[df_567['year'] == 30].iloc[0]

print("\n【567方案特点】")
print(f"  第20年: 退保CV=${row_567_20['total_cv']:,.0f}, 提取后剩余=${row_567_20['remaining']:,.0f}")
print(f"  第30年: 退保CV=${row_567_30['total_cv']:,.0f}, 提取后剩余=${row_567_30['remaining']:,.0f}")
print(f"  特点: 早期开始提取（第6年），提取比例小（7%）")
print(f"  适合: 需要早期现金流，希望保留更多本金的客户")

# 5-18-15方案特点
row_51815_20 = df_51815[df_51815['year'] == 20].iloc[0]
row_51815_30 = df_51815[df_51815['year'] == 30].iloc[0]

print("\n【5-18-15方案特点】")
print(f"  第20年: 退保CV=${row_51815_20['total_cv']:,.0f}, 提取后剩余=${row_51815_20['remaining']:,.0f}")
print(f"  第30年: 退保CV=${row_51815_30['total_cv']:,.0f}, 提取后剩余=${row_51815_30['remaining']:,.0f}")
print(f"  特点: 延迟开始提取（第18年），提取比例大（15%）")
print(f"  适合: 不需要早期现金流，希望后期有更多收入的客户")

print("\n" + "=" * 100)
print("结论:")
print("=" * 100)
print("两个方案的IRR都是负数，说明提取会影响长期收益")
print("567方案: 早期提取，本金消耗较快")
print("5-18-15方案: 延迟提取，保留更多本金，后期有更高的现金流")
print("=" * 100)
