#!/usr/bin/env python3
"""
正确的提取IRR计算：考虑每年提取的现金流
现金流 = [-保费]×5 + [提取金额]×(year-5) + [退保现金价值]
"""

import pandas as pd
import numpy as np

def calculate_withdrawal_irr_correct(year, total_cv, withdrawal_list, annual_premium=100000):
    """
    提取IRR的正确计算方法
    考虑每年提取的现金流
    """
    cash_flows = []

    # 第0年到year-1年
    for y in range(year):
        if y < 5:
            # 前5年：负保费
            cash_flows.append(-annual_premium)
        else:
            # 第6年开始：提取金额（如果有的话）
            if y - 1 < len(withdrawal_list):
                withdrawal = withdrawal_list[y - 1]  # y-1因为索引从0开始
                cash_flows.append(withdrawal)
            else:
                cash_flows.append(0)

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

# 读取数据
print("正在读取数据...")
df_567 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_column8.csv')
df_51815 = pd.read_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_column8.csv')

# 计算IRR（考虑提取现金流）
print("计算IRR（考虑提取现金流）...")

# 567方案：提取金额列表
withdrawal_567 = df_567['withdrawal'].tolist()
df_567['irr'] = df_567['year'].apply(
    lambda y: calculate_withdrawal_irr_correct(y, df_567[df_567['year'] == y]['total_cv'].iloc[0], withdrawal_567)
)

# 5-18-15方案：提取金额列表
withdrawal_51815 = df_51815['withdrawal'].tolist()
df_51815['irr'] = df_51815['year'].apply(
    lambda y: calculate_withdrawal_irr_correct(y, df_51815[df_51815['year'] == y]['total_cv'].iloc[0], withdrawal_51815)
)

# 对比
print("\n" + "=" * 100)
print("周大福匠心传承2 - 提取方案IRR对比（考虑提取现金流）")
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
print("官方不提取: 10年=2.91%, 20年=5.64%, 30年=6.26%")

irr_567_10 = df_567[df_567['year'] == 10]['irr'].iloc[0]
irr_567_20 = df_567[df_567['year'] == 20]['irr'].iloc[0]
irr_567_30 = df_567[df_567['year'] == 30]['irr'].iloc[0]

print(f"567方案: 10年={irr_567_10:.2f}%, 20年={irr_567_20:.2f}%, 30年={irr_567_30:.2f}%")

irr_51815_10 = df_51815[df_51815['year'] == 10]['irr'].iloc[0]
irr_51815_20 = df_51815[df_51815['year'] == 20]['irr'].iloc[0]
irr_51815_30 = df_51815[df_51815['year'] == 30]['irr'].iloc[0]

print(f"5-18-15方案: 10年={irr_51815_10:.2f}%, 20年={irr_51815_20:.2f}%, 30年={irr_51815_30:.2f}%")

# 显示部分现金流验证
print("\n【现金流验证】567方案第10年：")
print("第0年：-100000（第1年保费）")
print("第1年：-100000（第2年保费）")
print("第2年：-100000（第3年保费）")
print("第3年：-100000（第4年保费）")
print("第4年：-100000（第5年保费）")
print(f"第5年：{df_567[df_567['year']==6]['withdrawal'].iloc[0]}（第6年提取）")
print(f"第6年：{df_567[df_567['year']==7]['withdrawal'].iloc[0]}（第7年提取）")
print(f"第7年：{df_567[df_567['year']==8]['withdrawal'].iloc[0]}（第8年提取）")
print(f"第8年：{df_567[df_567['year']==9]['withdrawal'].iloc[0]}（第9年提取）")
print(f"第9年：{df_567[df_567['year']==10]['withdrawal'].iloc[0]}（第10年提取）")
print(f"第10年：{df_567[df_567['year']==10]['total_cv'].iloc[0]}（第10年末退保现金价值）")
print(f"IRR = {irr_567_10:.4f}%")

# 保存
output_567 = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_with_cashflows.csv'
output_51815 = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_with_cashflows.csv'

df_567.to_csv(output_567, index=False, encoding='utf-8-sig')
df_51815.to_csv(output_51815, index=False, encoding='utf-8-sig')

print(f"\n✅ 567方案已保存: {output_567}")
print(f"✅ 5-18-15方案已保存: {output_51815}")
print("=" * 100)
