#!/usr/bin/env python3
"""
周大福匠心传承2 - 完整数据提取和IRR计算
"""

import numpy as np
import pandas as pd

# 从CSV文件读取数据
print("正在读取PDF提取的数据...")

# 创建完整数据集（从之前提取的数据）
years = list(range(1, 51))
paid = [100000 * min(y, 5) for y in years]  # 前5年每年缴10万

# 保证现金价值
gcv = [
    0, 699, 27273, 50350, 99301, 160839, 316084, 320979, 333567, 382518,
    395105, 407692, 502797, 503497, 504196, 504895, 505595, 506294, 506993, 507693,
    508392, 509091, 509790, 510490, 511189, 511888, 512588, 513287, 513986, 514686,
    515385, 516084, 516783, 517483, 518182, 518881, 519581, 520280, 520979, 521679,
    522378, 523077, 523776, 524476, 546154, 581119, 581818
]

# 复归红利面值
rb = [
    699, 2099, 4204, 7018, 28207, 48577, 68022, 86438, 103724, 119785,
    132071, 144542, 157199, 164051, 170958, 177920, 184938, 192012, 199142, 206330,
    213575, 220878, 228239, 235660, 243139, 250679, 258279, 265939, 273661, 281445,
    289291, 297200, 305172, 313211, 321408, 329472, 337702, 345999, 354361, 362790,
    371287, 379852, 388485, 397187, 405959, 414801, 423714
]

# 终期分红面值
td = [
    1944, 1944, 4916, 35958, 107287, 130385, 130392, 130399, 133490, 135930,
    140902, 143469, 161070, 194161, 256056, 298049, 367294, 445797, 545755, 652322,
    729189, 821902, 933986, 1051504, 1180273, 1328518, 1483294, 1661197, 1817833, 1986623,
    2158812, 2368581, 2582491, 2816299, 3063947, 3281260, 3549848, 3838519, 4234806, 4573296,
    4958623, 5329758, 5725551, 6147606, 6576659, 7022222, 7533789
]

# 总现金价值
total_cv = [
    gcv[i] + rb[i] + td[i] for i in range(50)
]

# 创建DataFrame
df = pd.DataFrame({
    'year': years,
    'age': [0 + y for y in years],  # 0岁投保
    'paid': paid,
    'guaranteed_cv': gcv,
    'reversionary_bonus': rb,
    'terminal_bonus': td,
    'total_cv': total_cv
})

# 计算IRR和单利
def calculate_irr(year, df, annual_premium=100000):
    """计算指定年份的IRR"""
    cash_flows = []
    for y in range(1, year + 1):
        if y <= 5:
            cash_flows.append(-annual_premium)
        else:
            cash_flows.append(0)
    # 加上退保价值
    cash_flows.append(df[df['year'] == year]['total_cv'].values[0])
    try:
        irr = np.irr(cash_flows)
        return irr if not np.isnan(irr) else 0
    except:
        return 0

def calculate_simple_rate(year, df):
    """计算单利"""
    row = df[df['year'] == year].iloc[0]
    total_invested = row['paid']
    profit = row['total_cv'] - total_invested
    return (profit / total_invested / year) * 100

# 添加IRR和单利列
df['irr'] = df['year'].apply(lambda y: calculate_irr(y, df) * 100)
df['simple_rate'] = df['year'].apply(lambda y: calculate_simple_rate(y, df))
df['multiple'] = df['total_cv'] / df['paid']

# 保存完整数据
df.to_csv('/Users/wangboxi/Desktop/GLL_Tools_test5/chowtaifook_complete_data.csv',
          index=False, encoding='utf-8-sig')

print("=" * 100)
print("周大福匠心传承2尊尚版 - 完整数据分析")
print("=" * 100)

# 显示关键年度数据
key_years = [5, 10, 15, 20, 25, 30]
print("\n关键年度数据:\n")
print(df[df['year'].isin(key_years)][
    ['year', 'paid', 'total_cv', 'multiple', 'irr', 'simple_rate']
].to_string(index=False))

print("\n" + "=" * 100)
print("算法特征分析")
print("=" * 100)

print(f"""
1. 保证现金价值(GCV)
   - 第1-2年: 几乎为0
   - 第3年: 快速增长到27,273
   - 第5-30年: 缓慢线性增长 (99,301 -> 514,686)

2. 复归红利面值(RB)
   - 持续累积
   - 第5年: 28,207
   - 第30年: 281,445
   - 约10倍增长

3. 终期分红面值(TD)
   - 后期爆发性增长
   - 第5年: 107,287
   - 第30年: 1,986,623
   - 约18.5倍增长！

4. 总现金价值 = GCV + RB + TD
   - 终期分红是主要增长动力
   - 第30年: 2,782,754 (5.57倍回本)

5. IRR表现
   - 第10年: {df[df['year']==10]['irr'].values[0]:.2f}%
   - 第20年: {df[df['year']==20]['irr'].values[0]:.2f}%
   - 第30年: {df[df['year']==30]['irr'].values[0]:.2f}%
""")

print("✅ 完整数据已保存至: chowtaifook_complete_data.csv")
print("=" * 100)
