#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 - 567方案IRR计算（修正版）
使用正确的IRR计算方法
"""

import pandas as pd
import numpy as np

# 读取数据
csv_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_all_years.csv'
df = pd.read_csv(csv_file)

def calculate_irr(cash_flows):
    """计算IRR"""
    # 转换为numpy array
    cash_flows = np.array(cash_flows, dtype=float)

    # 使用numpy的irr函数（如果存在）
    try:
        # 尝试使用numpy_financial
        from numpy_financial import irr
        return irr(cash_flows)
    except ImportError:
        # 如果没有numpy_financial，手动实现
        return np_irr(cash_flows)

def np_irr(cash_flows):
    """手动实现IRR计算（二分法）"""
    cash_flows = np.array(cash_flows, dtype=float)

    # 简单的二分法求解IRR
    # IRR是使NPV=0的折现率

    def npv(rate, flows):
        total = 0.0
        for i, flow in enumerate(flows):
            total += flow / ((1 + rate) ** i)
        return total

    # 搜索范围：-1到1（-100%到100%）
    low = -0.99
    high = 1.0
    tolerance = 0.00001
    max_iterations = 1000

    # 检查是否有正负现金流交替
    has_positive = any(f > 0 for f in cash_flows)
    has_negative = any(f < 0 for f in cash_flows)

    if not has_positive or not has_negative:
        return 0.0

    # 二分法求解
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

def calculate_irr_with_withdrawal(year, df, annual_premium=100000):
    """计算提取方案的IRR"""
    cash_flows = []

    for y in range(1, year + 1):
        if y <= 5:
            # 前5年：负保费
            cash_flows.append(-annual_premium)
        else:
            # 第6年开始：提取金额
            row = df[df['year'] == y]
            if len(row) > 0:
                withdrawal = row.iloc[0]['withdrawal']
                cash_flows.append(withdrawal)
            else:
                cash_flows.append(0)

    # 最后一年：加上提取后剩余（替换最后一年的提取）
    row = df[df['year'] == year]
    if len(row) > 0:
        remaining = row.iloc[0]['remaining']
        cash_flows[-1] = cash_flows[-1] + remaining

    try:
        irr = calculate_irr(cash_flows)
        return irr * 100 if not np.isnan(irr) else 0
    except:
        return 0

def calculate_simple_rate(year, df):
    """计算单利"""
    row = df[df['year'] == year].iloc[0]
    total_invested = 500000
    profit = row['remaining'] - total_invested
    return (profit / total_invested / year) * 100

# 计算所有年份的IRR
print("正在计算IRR...")
df['irr'] = df['year'].apply(lambda y: calculate_irr_with_withdrawal(y, df))
df['simple_rate'] = df['year'].apply(lambda y: calculate_simple_rate(y, df))
df['age'] = 35 + df['year']
df['multiple'] = df['remaining'] / 500000

print("=" * 100)
print("周大福匠心传承2尊尚版 - 567方案IRR计算结果")
print("=" * 100)

# 显示关键年份
key_years = [5, 6, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 120, 128]
print(f"{'年份':<6} {'年龄':<6} {'退保CV':<18} {'提取后剩余':<18} {'IRR(%)':<10} {'单利(%)':<10} {'回本倍数':<10}")
print("-" * 100)

for year in key_years:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        print(f"{row['year']:<6} {row['age']:<6} ${row['total_cv']:<17,} ${row['remaining']:<17,} {row['irr']:<10.4f} {row['simple_rate']:<10.4f} {row['multiple']:<10.4f}")

# 找回本年份
breakeven = df[df['remaining'] >= 500000].iloc[0] if len(df[df['remaining'] >= 500000]) > 0 else None

print("\n" + "=" * 100)
print("关键指标:")
print("=" * 100)
if breakeven is not None:
    print(f"✅ 回本年份: 第{int(breakeven['year'])}年 (年龄{int(breakeven['age'])}岁)")
    print(f"   回本倍数: {breakeven['multiple']:.4f}")
print(f"\n长期IRR:")
for year in [20, 30, 50, 70, 90, 120]:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        print(f"  第{year}年 (年龄{int(row['age'])}岁): IRR = {row['irr']:.4f}%")

# 保存
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_final.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')
print(f"\n✅ 最终数据已保存: {output_file}")
print("=" * 100)
