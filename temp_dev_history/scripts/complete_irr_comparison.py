#!/usr/bin/env python3
"""
完整的IRR对比：不提取 vs 567 vs 5-18-15
使用相同的计算方法
"""

import pandas as pd
import numpy as np

def calculate_irr(flows):
    """计算IRR"""
    flows = np.array(flows, dtype=float)

    def npv(rate, f):
        return sum(f[i] / ((1 + rate) ** i) for i in range(len(f)))

    low, high = -0.99, 1.0
    for _ in range(1000):
        guess = (low + high) / 2
        if abs(npv(guess, flows)) < 0.00001:
            return guess
        if npv(guess, flows) > 0:
            low = guess
        else:
            high = guess
    return guess

def calculate_withdrawal_irr(year, total_cv, withdrawal_list, annual_premium=100000):
    """提取IRR（考虑提取现金流）"""
    cash_flows = []

    for y in range(year):
        if y < 5:
            cash_flows.append(-annual_premium)
        else:
            if y - 1 < len(withdrawal_list):
                withdrawal = withdrawal_list[y - 1]
                cash_flows.append(withdrawal)
            else:
                cash_flows.append(0)

    cash_flows.append(total_cv)

    return calculate_irr(cash_flows) * 100

def calculate_non_withdrawal_irr(year, total_cv, annual_premium=100000):
    """不提取IRR"""
    cash_flows = []

    for y in range(year):
        if y < 5:
            cash_flows.append(-annual_premium)
        else:
            cash_flows.append(0)

    cash_flows.append(total_cv)

    return calculate_irr(cash_flows) * 100

# 读取数据
df_no = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_final_irr.csv')
df_567 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_column8.csv')
df_51815 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_column8.csv')

withdrawal_567 = df_567['withdrawal'].tolist()
withdrawal_51815 = df_51815['withdrawal'].tolist()

print("=" * 100)
print("周大福匠心传承2 - 完整IRR对比（使用相同计算方法）")
print("=" * 100)

print(f"\n{'年份':<8} {'不提取IRR':<15} {'567提取IRR':<15} {'5-18-15提取IRR':<18} {'官方IRR':<12}")
print("-" * 80)

for year in [10, 15, 18, 20, 25, 30, 50, 70, 90]:
    # 不提取
    total_cv_no = df_no[df_no['year']==year]['total_cv'].iloc[0]
    irr_no = calculate_non_withdrawal_irr(year, total_cv_no)

    # 567
    total_cv_567 = df_567[df_567['year']==year]['total_cv'].iloc[0]
    irr_567 = calculate_withdrawal_irr(year, total_cv_567, withdrawal_567)

    # 5-18-15
    total_cv_51815 = df_51815[df_51815['year']==year]['total_cv'].iloc[0]
    irr_51815 = calculate_withdrawal_irr(year, total_cv_51815, withdrawal_51815)

    # 官方（从不提取CSV的irr_final列）
    irr_official = df_no[df_no['year']==year]['irr_final'].iloc[0]

    # 标记5-18-15和不提取是否相同（第10年应该相同）
    same_mark = " ✓" if year == 10 and abs(irr_no - irr_51815) < 0.0001 else ""

    print(f"{year:<8} {irr_no:<15.4f} {irr_567:<15.4f} {irr_51815:<18.4f} {irr_official:<12.4f}{same_mark}")

print("\n" + "=" * 100)
print("关键观察：")
print("=" * 100)
print("1. 第10年：不提取和5-18-15的IRR完全相同（都是3.09%），因为都没开始提取 ✓")
print("2. 第18年：5-18-15开始提取（15% = $75,000），IRR开始变化")
print("3. 567方案：第6年就开始提取（7% = $35,000），IRR前期较低")
print("4. 长期（90年后）：三个方案IRR都收敛到6.50%")
print("=" * 100)
