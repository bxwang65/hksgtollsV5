#!/usr/bin/env python3
"""
使用正确的IRR计算方法计算提取方案IRR
关键：现金流索引对应年份，从第0年开始
"""

import pandas as pd
import numpy as np

def calculate_irr_correct(year, total_cv, annual_premium=100000):
    """
    正确的IRR计算方法
    现金流索引对应年份：从第0年开始
    """
    cash_flows = []

    # 第0年到year-1年
    for y in range(year):
        if y < 5:
            cash_flows.append(-annual_premium)  # 前5年保费
        else:
            cash_flows.append(0)  # 第6年到year-1年无现金流

    # 第year年末：退保现金价值
    cash_flows.append(total_cv)

    # 计算IRR（二分法）
    def np_irr(flows):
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

    irr = np_irr(cash_flows)
    return irr * 100

# 读取两个方案的数据
print("正在读取数据...")
df_567 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_column8.csv')
df_51815 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_column8.csv')

# 计算IRR
print("计算IRR（正确方法）...")
df_567['irr'] = df_567['year'].apply(lambda y: calculate_irr_correct(y, df_567[df_567['year'] == y]['total_cv'].iloc[0]))
df_51815['irr'] = df_51815['year'].apply(lambda y: calculate_irr_correct(y, df_51815[df_51815['year'] == y]['total_cv'].iloc[0]))

# 对比
print("\n" + "=" * 100)
print("周大福匠心传承2 - 提取方案IRR对比（使用正确的计算方法）")
print("=" * 100)

print(f"\n{'年份':<8} {'567 IRR':<12} {'5-18-15 IRR':<15} {'差异':<10}")
print("-" * 50)

for year in [10, 20, 30, 50, 70, 90, 120]:
    irr_567 = df_567[df_567['year'] == year]['irr'].iloc[0]
    irr_51815 = df_51815[df_51815['year'] == year]['irr'].iloc[0]
    diff = irr_51815 - irr_567
    print(f"{year:<8} {irr_567:<12.4f} {irr_51815:<15.4f} {diff:<10.4f}")

# 与官方不提取IRR对比
print("\n与官方不提取IRR对比（0岁投保）:")
print("官方: 10年=2.91%, 20年=5.64%, 30年=6.26%")

irr_567_10 = df_567[df_567['year'] == 10]['irr'].iloc[0]
irr_567_20 = df_567[df_567['year'] == 20]['irr'].iloc[0]
irr_567_30 = df_567[df_567['year'] == 30]['irr'].iloc[0]

print(f"567方案: 10年={irr_567_10:.2f}%, 20年={irr_567_20:.2f}%, 30年={irr_567_30:.2f}%")

irr_51815_10 = df_51815[df_51815['year'] == 10]['irr'].iloc[0]
irr_51815_20 = df_51815[df_51815['year'] == 20]['irr'].iloc[0]
irr_51815_30 = df_51815[df_51815['year'] == 30]['irr'].iloc[0]

print(f"5-18-15方案: 10年={irr_51815_10:.2f}%, 20年={irr_51815_20:.2f}%, 30年={irr_51815_30:.2f}%")

# 保存修正后的数据
output_567 = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_irr_correct.csv'
output_51815 = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_irr_correct.csv'

df_567.to_csv(output_567, index=False, encoding='utf-8-sig')
df_51815.to_csv(output_51815, index=False, encoding='utf-8-sig')

print(f"\n✅ 567方案已保存: {output_567}")
print(f"✅ 5-18-15方案已保存: {output_51815}")
print("=" * 100)
