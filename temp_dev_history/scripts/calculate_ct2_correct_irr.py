#!/usr/bin/env python3
"""
周大福匠心传承2 - 用正确的IRR计算方法重新计算
提取IRR：不考虑每年提取现金流，和不提取计算方法相同
"""

import pandas as pd
import numpy as np

def np_irr(cash_flows):
    """手动实现IRR计算"""
    cash_flows = np.array(cash_flows, dtype=float)

    def npv(rate, flows):
        total = 0.0
        for i, flow in enumerate(flows):
            total += flow / ((1 + rate) ** i)
        return total

    low = -0.99
    high = 1.0
    tolerance = 0.00001
    max_iterations = 1000

    has_positive = any(f > 0 for f in cash_flows)
    has_negative = any(f < 0 for f in cash_flows)

    if not has_positive or not has_negative:
        return 0.0

    for _ in range(max_iterations):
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
    """
    计算提取IRR（正确方法：不考虑提取现金流）

    现金流 = [-100000]×5 + [0]×(year-5) + [提取后剩余]

    与不提取IRR计算方法完全相同！
    """
    cash_flows = []

    # 前5年：负保费
    for y in range(1, 6):
        cash_flows.append(-annual_premium)

    # 第6年到目标年：0现金流（不考虑提取！）
    if year > 5:
        for y in range(6, year):
            cash_flows.append(0)

    # 最后一年：提取后剩余
    row = df[df['year'] == year].iloc[0]
    cash_flows.append(row['remaining'])

    # 计算IRR
    irr = np_irr(cash_flows)
    return irr * 100

# 读取567方案数据
df = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_all_years.csv')

# 重新计算IRR
print("=" * 100)
print("周大福匠心传承2 - 567方案IRR计算（正确方法）")
print("=" * 100)
print("\n重要说明：")
print("- 提取IRR不考虑每年提取的现金流")
print("- 与不提取IRR计算方法相同")
print("- 唯一区别：最后用'提取后剩余'而非'退保现金价值'\n")

df['irr_correct'] = df['year'].apply(lambda y: calculate_withdrawal_irr(y, df))
df['age'] = 35 + df['year']

# 显示关键年份
key_years = [10, 20, 30, 50, 70, 90, 120]
print(f"{'年份':<6} {'年龄':<6} {'退保CV':<18} {'提取后剩余':<18} {'IRR(%)':<10}")
print("-" * 70)

for year in key_years:
    row = df[df['year'] == year].iloc[0]
    print(f"{row['year']:<6} {row['age']:<6} ${row['total_cv']:<17,} ${row['remaining']:<17,} {row['irr_correct']:<10.4f}")

print("\n长期IRR:")
for year in [20, 30, 50, 70, 90, 120]:
    row = df[df['year'] == year].iloc[0]
    print(f"  第{year}年: {row['irr_correct']:.4f}%")

# 保存
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_correct_irr.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')

print(f"\n✅ 已保存: {output_file}")
print("=" * 100)
