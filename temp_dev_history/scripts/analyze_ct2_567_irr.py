#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 - 567方案完整分析和IRR计算
"""

import pandas as pd
import numpy as np

# 读取提取的数据
csv_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_all_years.csv'
df = pd.read_csv(csv_file)

print("=" * 100)
print("周大福匠心传承2尊尚版 - 567方案IRR计算")
print("=" * 100)
print(f"\n投保年龄: 35岁")
print(f"年缴保费: $100,000")
print(f"缴费年期: 5年")
print(f"总保费: $500,000")
print(f"提取开始: 第6年")
print(f"每年提取: $35,000 (7% of $500,000)")
print(f"数据范围: 第1-128年")

# 计算IRR
def calculate_irr_with_withdrawal(year, df, annual_premium=100000):
    """计算提取方案的IRR"""
    cash_flows = []

    for y in range(1, year + 1):
        if y <= 5:
            # 前5年：负保费
            cash_flows.append(-annual_premium)
        else:
            # 第6年开始：提取金额作为正向现金流
            row = df[df['year'] == y]
            if len(row) > 0:
                withdrawal = row.iloc[0]['withdrawal']
                cash_flows.append(withdrawal)
            else:
                cash_flows.append(0)

    # 最后一年：加上提取后剩余
    row = df[df['year'] == year]
    if len(row) > 0:
        remaining = row.iloc[0]['remaining']
        # 最后一年既有提取又有剩余
        cash_flows[-1] = cash_flows[-1] + remaining

    try:
        irr = np.irr(cash_flows)
        return irr * 100 if not np.isnan(irr) else 0
    except:
        return 0

def calculate_simple_rate(year, df):
    """计算单利"""
    row = df[df['year'] == year].iloc[0]
    total_invested = 500000  # 总保费
    profit = row['remaining'] - total_invested
    return (profit / total_invested / year) * 100

# 计算所有年份的IRR
df['irr'] = df['year'].apply(lambda y: calculate_irr_with_withdrawal(y, df))
df['simple_rate'] = df['year'].apply(lambda y: calculate_simple_rate(y, df))
df['age'] = 35 + df['year']
df['multiple'] = df['remaining'] / 500000

print("\n" + "=" * 100)
print("关键年份数据:")
print("=" * 100)
print(f"{'年份':<6} {'年龄':<6} {'已交保费':<15} {'提取金额':<12} {'退保CV':<18} {'提取后剩余':<18} {'IRR(%)':<10} {'单利(%)':<10} {'回本倍数':<10}")
print("-" * 130)

key_years = [5, 6, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 120, 128]
for year in key_years:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        print(f"{row['year']:<6} {row['age']:<6} ${row['paid']:<14,} ${row['withdrawal']:<11,} ${row['total_cv']:<17,} ${row['remaining']:<17,} {row['irr']:<10.4f} {row['simple_rate']:<10.4f} {row['multiple']:<10.4f}")

# 找回本年份
breakeven_year = df[df['remaining'] >= 500000].iloc[0]['year'] if len(df[df['remaining'] >= 500000]) > 0 else None

print("\n" + "=" * 100)
print("关键指标:")
print("=" * 100)
print(f"回本年份: 第{breakeven_year}年 (年龄{35 + breakeven_year}岁)" if breakeven_year else "回本年份: 未在128年内回本")

# 显示长期IRR
print(f"\n长期IRR:")
for year in [20, 30, 50, 70, 90, 120]:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        print(f"  第{year}年 (年龄{row['age']}岁): IRR = {row['irr']:.4f}%")

# 保存完整数据
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_with_irr.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')

print(f"\n✅ 完整数据（含IRR）已保存: {output_file}")
print("=" * 100)
