#!/usr/bin/env python3
"""
验证不提取和5-18-15在第10年的IRR应该相同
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
df_51815 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_column8.csv')

print("=" * 100)
print("验证不提取和5-18-15第10年IRR是否相同")
print("=" * 100)

# 第10年数据
year = 10
total_cv_no = df_no[df_no['year']==year]['total_cv'].iloc[0]
total_cv_51815 = df_51815[df_51815['year']==year]['total_cv'].iloc[0]
withdrawal_51815 = df_51815['withdrawal'].tolist()

print(f"\n第10年退保现金价值：")
print(f"  不提取: ${total_cv_no:,}")
print(f"  5-18-15: ${total_cv_51815:,}")
print(f"  相同: {total_cv_no == total_cv_51815}")

print(f"\n第1-10年提取金额（5-18-15）：")
for y in range(1, 11):
    w = withdrawal_51815[y-1]
    print(f"  第{y}年: ${w:,}")

# 计算IRR
irr_no = calculate_non_withdrawal_irr(year, total_cv_no)
irr_51815 = calculate_withdrawal_irr(year, total_cv_51815, withdrawal_51815)

print(f"\n第10年IRR：")
print(f"  不提取: {irr_no:.6f}%")
print(f"  5-18-15: {irr_51815:.6f}%")
print(f"  差异: {abs(irr_no - irr_51815):.6f}%")
print(f"  相同: {irr_no == irr_51815}")

# 现金流验证
print(f"\n【现金流验证】")
print("不提取第10年现金流:")
flows_no = []
for y in range(year):
    if y < 5:
        flows_no.append(-100000)
    else:
        flows_no.append(0)
flows_no.append(total_cv_no)
print(f"  {flows_no}")

print("\n5-18-15第10年现金流:")
flows_51815 = []
for y in range(year):
    if y < 5:
        flows_51815.append(-100000)
    else:
        w = withdrawal_51815[y-1] if y-1 < len(withdrawal_51815) else 0
        flows_51815.append(w)
flows_51815.append(total_cv_51815)
print(f"  {flows_51815}")

print(f"\n  现金流相同: {flows_no == flows_51815}")
