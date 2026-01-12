#!/usr/bin/env python3
"""
通用提取算法数学模型
基于统计分析建立可预测任意提取方案的模型
"""

import numpy as np
from scipy.optimize import curve_fit
from scipy import stats

print("=== 🧮 通用提取算法数学模型 ===\n")

# ============================================================
# 第一部分：基础数据集
# ============================================================

print("【数据集准备】\n")

# 不提取基准数据
no_withdrawal = {
    5: {'gcv': 76898, 'rb': 33699, 'tb': 5637, 'total': 116234},
    6: {'gcv': 82232, 'rb': 39734, 'tb': 7325, 'total': 129291},
    7: {'gcv': 87695, 'rb': 46602, 'tb': 9104, 'total': 143401},
    8: {'gcv': 93292, 'rb': 54390, 'tb': 11225, 'total': 158907},
    9: {'gcv': 99030, 'rb': 63223, 'tb': 13690, 'total': 175943},
    10: {'gcv': 104916, 'rb': 73238, 'tb': 16590, 'total': 194744},
    20: {'gcv': 171475, 'rb': 259124, 'tb': 66918, 'total': 497517},
    30: {'gcv': 214964, 'rb': 773761, 'tb': 91857, 'total': 1080582}
}

# 567提取数据（7%提取，第6年开始）
withdrawal_567 = {
    'startYear': 6,
    'rate': 0.07,
    'amount': 10500,
    'bufferYears': 6,
    'data': {
        5: {'gcv': 10500, 'rb': 10584, 'tb': 88078, 'total': 109162},
        6: {'gcv': 10500, 'rb': 12650, 'tb': 98078, 'total': 121228},
        7: {'gcv': 10500, 'rb': 14798, 'tb': 108776, 'total': 134074},
        10: {'gcv': 10500, 'rb': 21747, 'tb': 146082, 'total': 178329},
        20: {'gcv': 10500, 'rb': 45993, 'tb': 357905, 'total': 414398},
        30: {'gcv': 10500, 'rb': 74239, 'tb': 680269, 'total': 765008}
    },
    'nominalAmount': {
        5: 150000,
        6: 150000,
        7: 150000,
        8: 150000,
        9: 150000,
        10: 150000,
        11: 150000,  # 缓冲期结束
        12: 148014,  # 首次递减：-1,986 (-1.32%)
        13: 142204,  # 递减：-5,810 (-3.92%)
        14: 136299,  # 递减：-5,905 (-4.15%)
        20: 98481,
        30: 24981
    }
}

# 5108提取数据（8%提取，第10年开始）
withdrawal_5108 = {
    'startYear': 10,
    'rate': 0.08,
    'amount': 12000,
    'bufferYears': 8,
    'data': {
        9: {'total': 182958},
        10: {'total': 186102},
        11: {'total': 188177},
        17: {'total': 219495},
        18: {'total': 225069},
        19: {'total': 240465},
        20: {'total': 258055}
    },
    'nominalAmount': {
        9: 150000,
        10: 150000,
        11: 150000,
        17: 150000,
        18: 146912,  # 首次递减：-3,088 (-2.06%)
        19: 142709,  # 递减：-4,203 (-2.86%)
        20: 138963   # 递减：-3,746 (-2.62%)
    }
}

# ============================================================
# 第二部分：增长率分析
# ============================================================

print("【增长率分析】\n")

# 计算不提取的增长率
years = [5, 6, 7, 8, 9, 10]
gcv_rates = []
rb_rates = []
tb_rates = []

for i in range(len(years)-1):
    gcv_rate = (no_withdrawal[years[i+1]]['gcv'] / no_withdrawal[years[i]]['gcv'] - 1) * 100
    rb_rate = (no_withdrawal[years[i+1]]['rb'] / no_withdrawal[years[i]]['rb'] - 1) * 100
    tb_rate = (no_withdrawal[years[i+1]]['tb'] / no_withdrawal[years[i]]['tb'] - 1) * 100

    gcv_rates.append(gcv_rate)
    rb_rates.append(rb_rate)
    tb_rates.append(tb_rate)

print("基础增长率（不提取）：")
print(f"  GCV增长率：{np.mean(gcv_rates):.2f}% ± {np.std(gcv_rates):.2f}%")
print(f"  RB增长率：{np.mean(rb_rates):.2f}% ± {np.std(rb_rates):.2f}%")
print(f"  TB增长率：{np.mean(tb_rates):.2f}% ± {np.std(tb_rates):.2f}%")

# 计算不同方案的增长率
no_rate_9_10 = (no_withdrawal[10]['total'] / no_withdrawal[9]['total'] - 1) * 100
w567_rate_7_10 = (withdrawal_567['data'][10]['total'] / withdrawal_567['data'][7]['total'] - 1) * 100
w5108_rate_9_10 = (withdrawal_5108['data'][10]['total'] / withdrawal_5108['data'][9]['total'] - 1) * 100

# 计算567提取的年均增长率（第7-10年，3年）
w567_annual_rate = (withdrawal_567['data'][10]['total'] / withdrawal_567['data'][7]['total']) ** (1/3) - 1
w567_annual_rate_pct = w567_annual_rate * 100

print(f"\n增长率对比：")
print(f"  不提取（第9-10年）：{no_rate_9_10:.2f}%")
print(f"  567提取（第7-10年均）：{w567_annual_rate_pct:.2f}%")
print(f"  5108提取（第9-10年）：{w5108_rate_9_10:.2f}%")

# ============================================================
# 第三部分：建立数学模型
# ============================================================

print("\n【数学模型建立】\n")

# 模型1：缓冲期计算
print("模型1：缓冲期计算")
buffer_data = [
    {'rate': 0.07, 'buffer': 6},
    {'rate': 0.08, 'buffer': 8}
]

rates = np.array([d['rate'] for d in buffer_data])
buffers = np.array([d['buffer'] for d in buffer_data])

# 线性回归
slope, intercept, r_value, p_value, std_err = stats.linregress(rates, buffers)
print(f"  缓冲期(年) = {slope:.0f} × 提取比例 + {intercept:.0f}")
print(f"  R² = {r_value**2:.4f}")
print(f"  简化公式：缓冲期 = round(提取比例 × 100)")

# 模型2：增长率衰减
print("\n模型2：增长率衰减")
growth_data = [
    {'startYear': 0, 'rate': 0, 'growth': no_rate_9_10},
    {'startYear': 6, 'rate': 0.07, 'growth': w567_annual_rate_pct},
    {'startYear': 10, 'rate': 0.08, 'growth': w5108_rate_9_10}
]

# 多元线性回归
X = np.array([[d['startYear'], d['rate']*100] for d in growth_data])
y = np.array([d['growth'] for d in growth_data])

# 添加常数项
X_with_const = np.column_stack([np.ones(len(X)), X])

# 最小二乘法
coefficients, residuals, rank, singular_values = np.linalg.lstsq(X_with_const, y, rcond=None)

print(f"  增长率 = {coefficients[0]:.2f} + {coefficients[1]:.2f}×开始年份 + {coefficients[2]:.2f}×提取比例×100")
print(f"  解释：")
print(f"    - 基础增长率：{coefficients[0]:.2f}%")
print(f"    - 开始年份影响：{coefficients[1]:.3f}% 每年")
print(f"    - 提取比例影响：{coefficients[2]:.2f}% 每1%")

# 模型3：名义金额递减比例
print("\n模型3：名义金额递减比例")

# 567提取的平均递减
na_567 = [150000, 148014, 142204, 136299]
decreases_567 = [na_567[i] - na_567[i+1] for i in range(len(na_567)-1)]
avg_decrease_567 = np.mean(decreases_567[1:])  # 跳过第一个（从缓冲期结束）
ratio_567 = avg_decrease_567 / withdrawal_567['amount']

print(f"  567提取（7%）：")
print(f"    平均递减额：{avg_decrease_567:,.0f}")
print(f"    提取额：{withdrawal_567['amount']:,}")
print(f"    递减比例：{ratio_567:.2%}")

# 5108提取的平均递减
na_5108 = [150000, 146912, 142709, 138963]
decreases_5108 = [na_5108[i] - na_5108[i+1] for i in range(len(na_5108)-1)]
avg_decrease_5108 = np.mean(decreases_5108)
ratio_5108 = avg_decrease_5108 / withdrawal_5108['amount']

print(f"\n  5108提取（8%）：")
print(f"    平均递减额：{avg_decrease_5108:,.0f}")
print(f"    提取额：{withdrawal_5108['amount']:,}")
print(f"    递减比例：{ratio_5108:.2%}")

# 递减比例模型
decrease_ratios = np.array([ratio_567, ratio_5108])
withdrawal_rates = np.array([withdrawal_567['rate'], withdrawal_5108['rate']])

slope, intercept, r_value, _, _ = stats.linregress(withdrawal_rates, decrease_ratios)
print(f"\n  递减比例 = {slope:.2f} × 提取比例 + {intercept:.2f}")
print(f"  R² = {r_value**2:.4f}")

# ============================================================
# 第四部分：通用算法实现
# ============================================================

print("\n【通用算法实现】\n")

def calculate_withdrawal(start_year, withdrawal_rate, total_premium=150000):
    """
    计算任意提取方案的关键参数

    参数：
        start_year: 提取开始年份
        withdrawal_rate: 提取比例（如0.07表示7%）
        total_premium: 总保费

    返回：
        dict: 包含缓冲期、递减开始年份、递减比例等
    """
    # 1. 提取金额
    withdrawal_amount = total_premium * withdrawal_rate

    # 2. 缓冲期
    buffer_years = round(withdrawal_rate * 100)

    # 3. 递减开始年份
    decrease_start_year = start_year + buffer_years

    # 4. 递减比例
    decrease_ratio = slope * withdrawal_rate + intercept

    # 5. 年均递减额
    annual_decrease = withdrawal_amount * decrease_ratio

    # 6. 基础增长率
    base_growth_rate = {
        'gcv': 0.064,
        'rb': 0.168,
        'tb': 0.241
    }

    # 7. 增长率衰减
    growth_reduction = {
        'startYear': coefficients[1] * start_year,
        'rate': coefficients[2] * (withdrawal_rate * 100)
    }

    return {
        'withdrawalAmount': withdrawal_amount,
        'bufferYears': buffer_years,
        'decreaseStartYear': decrease_start_year,
        'decreaseRatio': decrease_ratio,
        'annualDecrease': annual_decrease,
        'baseGrowthRate': base_growth_rate,
        'growthReduction': growth_reduction
    }

# 测试：567和5108提取
print("测试1：567提取（7%，第6年开始）")
result_567 = calculate_withdrawal(6, 0.07)
print(f"  提取金额：{result_567['withdrawalAmount']:,.0f}")
print(f"  缓冲期：{result_567['bufferYears']}年")
print(f"  递减开始年份：第{result_567['decreaseStartYear']}年")
print(f"  递减比例：{result_567['decreaseRatio']:.2%}")
print(f"  年均递减额：{result_567['annualDecrease']:,.0f}")

print("\n测试2：5108提取（8%，第10年开始）")
result_5108 = calculate_withdrawal(10, 0.08)
print(f"  提取金额：{result_5108['withdrawalAmount']:,.0f}")
print(f"  缓冲期：{result_5108['bufferYears']}年")
print(f"  递减开始年份：第{result_5108['decreaseStartYear']}年")
print(f"  递减比例：{result_5108['decreaseRatio']:.2%}")
print(f"  年均递减额：{result_5108['annualDecrease']:,.0f}")

# 测试3：新的提取方案
print("\n测试3：5%提取，第8年开始")
result_new = calculate_withdrawal(8, 0.05)
print(f"  提取金额：{result_new['withdrawalAmount']:,.0f}")
print(f"  缓冲期：{result_new['bufferYears']}年")
print(f"  递减开始年份：第{result_new['decreaseStartYear']}年")
print(f"  递减比例：{result_new['decreaseRatio']:.2%}")
print(f"  年均递减额：{result_new['annualDecrease']:,.0f}")

print("\n测试4：10%提取，第15年开始")
result_new2 = calculate_withdrawal(15, 0.10)
print(f"  提取金额：{result_new2['withdrawalAmount']:,.0f}")
print(f"  缓冲期：{result_new2['bufferYears']}年")
print(f"  递减开始年份：第{result_new2['decreaseStartYear']}年")
print(f"  递减比例：{result_new2['decreaseRatio']:.2%}")
print(f"  年均递减额：{result_new2['annualDecrease']:,.0f}")

# ============================================================
# 第五部分：完整现金流预测算法
# ============================================================

print("\n【完整现金流预测算法】\n")

print("""
def predictCashValue(options):
    '''
    预测任意提取方案的现金价值

    参数：
        startYear: 提取开始年份
        withdrawalRate: 提取比例（如0.07表示7%）
        totalPremium: 总保费
        targetYear: 目标预测年份

    返回：
        targetYear的现金价值（GCV + RB + TB）
    '''

    # 1. 计算参数
    params = calculate_withdrawal(startYear, withdrawalRate, totalPremium)

    # 2. 初始化
    gcv = 10500  # 第5年GCV
    rb = 33699   # 第5年RB
    tb = 5637    # 第5年TB
    nominalAmount = totalPremium

    # 3. 逐年计算
    for year in range(6, targetYear + 1):
        # 计算基础增长
        gcv *= (1 + params['baseGrowthRate']['gcv'])
        rb *= (1 + params['baseGrowthRate']['rb'])
        tb *= (1 + params['baseGrowthRate']['tb'])

        # 调整增长率（提取影响）
        if year >= startYear:
            gcv *= (1 - params['growthReduction']['rate'] * 0.01)
            rb *= (1 - params['growthReduction']['rate'] * 0.01)
            tb *= (1 - params['growthReduction']['rate'] * 0.01)

        # 名义金额递减
        if year >= params['decreaseStartYear']:
            nominalAmount -= params['annualDecrease']

        # 提取现金
        if year >= startYear:
            withdrawalAmount = params['withdrawalAmount']

            # 从三部分按比例扣除
            total = gcv + rb + tb
            gcv -= withdrawalAmount * (gcv / total)
            rb -= withdrawalAmount * (rb / total)
            tb -= withdrawalAmount * (tb / total)

    # 4. 返回总额
    return {
        'gcv': round(gcv),
        'rb': round(rb),
        'tb': round(tb),
        'total': round(gcv + rb + tb),
        'nominalAmount': round(nominalAmount)
    }
""")

# ============================================================
# 第六部分：模型局限性
# ============================================================

print("【模型局限性和改进方向】\n")

limitations = [
    "1. 数据点不足：仅2个提取方案（567和5108），需要更多验证",
    "2. 线性假设：递减比例和增长率衰减假设线性关系，可能实际非线性",
    "3. 缺少早期年份数据：5108缺少第12-16年数据，影响模型准确度",
    "4. 未考虑复利效应：名义金额递减对后续年份的复利影响未完全建模",
    "5. 增长率衰减模型：基于3个数据点，需要更多验证"
]

for limitation in limitations:
    print(f"  {limitation}")

print("\n改进方向：")
improvements = [
    "1. 收集更多提取方案数据（5%、6%、9%、10%等）",
    "2. 获取完整年份数据（每年数据，而非间断数据）",
    "3. 使用非线性模型（多项式回归、指数模型）",
    "4. 加入蒙特卡洛模拟预测不确定性",
    "5. 验证预测准确度，反向调整模型参数"
]

for direction in improvements:
    print(f"  {direction}")

print("\n【结论】")
print("✓ 已建立基础数学模型框架")
print("✓ 可预测任意提取方案的关键参数")
print("⚠ 需要更多数据验证和提高准确度")
print("⚠ 当前模型适用于近似估算，精确计算需要完整精算模型")
