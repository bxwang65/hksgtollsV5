#!/usr/bin/env python3
"""
重新计算4个官方方案的IRR和SI
确保现金流计算正确
"""

import json

def calculate_xirr(cash_flows):
    """计算XIRR"""
    if not cash_flows or len(cash_flows) < 7:
        return None

    year = len(cash_flows) - 1

    def npv(rate):
        sum_value = 0
        for t in range(year + 1):
            if cash_flows[t] != 0:
                sum_value += cash_flows[t] / pow(1 + rate, t)
        return sum_value

    rate = 0.1
    for _ in range(100):
        f = npv(rate)
        if abs(f) < 0.01:
            return rate * 100

        h = 0.0001
        f_prime = (npv(rate + h) - npv(rate - h)) / (2 * h)

        if f_prime == 0:
            break

        new_rate = rate - f / f_prime
        if abs(new_rate - rate) < 0.000001:
            return new_rate * 100

        rate = max(-0.99, min(2, new_rate))

    return rate * 100

def calculate_si(total_premium, cv, years):
    """计算单利"""
    if years == 0 or total_premium == 0:
        return 0
    profit = cv - total_premium
    si = (profit / total_premium / years) * 100
    return si

def recalculate_scheme(scheme_data, scheme_name):
    """重新计算一个方案的IRR和SI"""
    print(f"\n{'='*100}")
    print(f"📊 {scheme_name}")
    print(f"{'='*100}")
    print(f"总保费: ${scheme_data['totalPremium']:,}")
    print(f"年缴保费: ${scheme_data['annualPremium']:,}")

    if scheme_data['withdrawalStartYear']:
        print(f"提取开始年份: 第{scheme_data['withdrawalStartYear']}年")
        print(f"提取金额: ${scheme_data['withdrawalAmount']:,}/年")
        print(f"提取比例: {scheme_data['withdrawalRate']}%")

    print(f"\n📈 IRR和SI结果（每隔5年）:")
    print(f"{'年度':>6} | {'CV':>12} | {'IRR':>8} | {'SI':>8} | {'现金流检查'}")
    print("-" * 100)

    for year_key in sorted(scheme_data['data'].keys(), key=int):
        year = int(year_key)
        data = scheme_data['data'][year_key]

        if year % 5 != 0 and year != 10 and year != 20 and year != 30:
            continue

        # ⭐ 计算现金流（正确逻辑）
        cash_flows = [0] * (year + 1)

        # 缴费期：前5年
        for t in range(0, min(year, 5)):
            cash_flows[t] = -scheme_data['annualPremium']

        # 提取期：提取金额是正向现金流
        if scheme_data['withdrawalStartYear']:
            # startYear=6 → t=5开始提取（第6年对应索引5）
            # ⭐ 关键：只在year之前添加提取，不包括year本身
            # 因为year年的CV已经考虑了提取后的余额
            for t in range(scheme_data['withdrawalStartYear'] - 1, min(year, scheme_data['withdrawalStartYear'] + 10)):
                if t < year:  # 确保不超过当前年
                    cash_flows[t] = (cash_flows[t] if cash_flows[t] else 0) + scheme_data['withdrawalAmount']

        # 期末：退保发还金额（正向现金流）
        # ⭐ 如果year年也有提取，不应该再加提取金额，因为CV已经扣除了
        cash_flows[year] = (cash_flows[year] if cash_flows[year] else 0) + data['cv']

        # 计算IRR
        try:
            irr = calculate_xirr(cash_flows)
            if irr is None or irr > 100 or irr < -100:
                irr_str = '-'
            else:
                irr_str = f"{irr:.4f}%"
        except:
            irr_str = '-'

        # 计算SI
        try:
            si = calculate_si(scheme_data['totalPremium'], data['cv'], year)
            si_str = f"{si:.2f}%"
        except:
            si_str = "0.00%"

        # 现金流检查（前6年和最后一年）
        if year == 10:
            cf_check = f"CF[0..5]={cash_flows[0:6]}, CF[10]={cash_flows[10]:,.0f}"
        elif year == 20:
            cf_check = f"... CF[15]={cash_flows[15]:,.0f}, CF[20]={cash_flows[20]:,.0f}"
        elif year == 30:
            cf_check = f"... CF[25]={cash_flows[25]:,.0f}, CF[30]={cash_flows[30]:,.0f}"
        else:
            cf_check = ""

        print(f"{year:>6} | ${data['cv']:>10,} | {irr_str:>8} | {si_str:>8} | {cf_check}")

        # 更新数据
        if irr_str != '-':
            data['irr'] = float(irr_str.rstrip('%'))
        else:
            data['irr'] = '-'

        data['si'] = float(si_str.rstrip('%'))

    return scheme_data

def main():
    # 读取原始数据
    with open('chowtaifook_official_data_raw.json', 'r', encoding='utf-8') as f:
        all_schemes = json.load(f)

    # 重新计算每个方案
    for scheme_type in ['none', '567', '5-18-15', '10-9']:
        if scheme_type in all_schemes:
            scheme_names = {
                'none': '不提取方案',
                '567': '567提取方案',
                '5-18-15': '5-18-15提取方案',
                '10-9': '10-9提取方案'
            }
            all_schemes[scheme_type] = recalculate_scheme(
                all_schemes[scheme_type],
                scheme_names[scheme_type]
            )

    # 保存更新后的数据
    with open('chowtaifook_official_data_raw.json', 'w', encoding='utf-8') as f:
        json.dump(all_schemes, f, ensure_ascii=False, indent=2)

    print(f"\n{'='*100}")
    print(f"✅ 数据已更新并保存到: chowtaifook_official_data_raw.json")
    print(f"{'='*100}")

    # 生成对比表格
    print(f"\n📊 IRR对比表：")
    print(f"{'方案':>15} | {'10年':>8} | {'20年':>8} | {'30年':>8} | {'40年':>8} | {'50年':>8}")
    print("-" * 100)

    for scheme_type in ['none', '567', '5-18-15', '10-9']:
        scheme = all_schemes[scheme_type]
        scheme_names = {
            'none': '不提取',
            '567': '567',
            '5-18-15': '5-18-15',
            '10-9': '10-9'
        }

        irr_10 = scheme['data'].get('10', {}).get('irr', '-')
        irr_20 = scheme['data'].get('20', {}).get('irr', '-')
        irr_30 = scheme['data'].get('30', {}).get('irr', '-')
        irr_40 = scheme['data'].get('40', {}).get('irr', '-')
        irr_50 = scheme['data'].get('50', {}).get('irr', '-')

        def fmt(val):
            if val == '-':
                return '-'
            return f"{val:.2f}%"

        print(f"{scheme_names[scheme_type]:>15} | {fmt(irr_10):>8} | {fmt(irr_20):>8} | {fmt(irr_30):>8} | {fmt(irr_40):>8} | {fmt(irr_50):>8}")

if __name__ == '__main__':
    main()
