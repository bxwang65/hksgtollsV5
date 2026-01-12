#!/usr/bin/env python3
"""
提取PDF3的所有提取方案数据并计算IRR
"""

import pdfplumber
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

def calculate_withdrawal_irr(year, total_cv, withdrawal_list, annual_premium=50000):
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

def calculate_non_withdrawal_irr(year, total_cv, annual_premium=50000):
    """不提取IRR"""
    cash_flows = []

    for y in range(year):
        if y < 5:
            cash_flows.append(-annual_premium)
        else:
            cash_flows.append(0)

    cash_flows.append(total_cv)

    return calculate_irr(cash_flows) * 100

def extract_no_withdrawal(pdf_path):
    """提取不提取方案（第2-6页）"""
    print("\n【提取不提取方案】")

    pdf = pdfplumber.open(pdf_path)
    all_data = []

    for page_num in [1, 2, 3, 4, 5]:  # 第2-6页
        page = pdf.pages[page_num]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            for row in table[3:]:  # 跳过表头
                if len(row) >= 6:
                    years_text = str(row[0]) if row[0] else ""
                    paid_text = str(row[1]) if row[1] else ""
                    gcv_text = str(row[2]) if row[2] else ""
                    rb_text = str(row[3]) if row[3] else ""
                    td_text = str(row[4]) if row[4] else ""
                    total_text = str(row[5]) if row[5] else ""

                    years = years_text.split('\n')
                    paid_list = paid_text.split('\n') if paid_text else []
                    gcv_list = gcv_text.split('\n') if gcv_text else []
                    rb_list = rb_text.split('\n') if rb_text else []
                    td_list = td_text.split('\n') if td_text else []
                    total_list = total_text.split('\n') if total_text else []

                    for i in range(len(years)):
                        try:
                            year = int(years[i].strip())

                            def parse_val(lst, idx):
                                if idx < len(lst):
                                    val = lst[idx].replace(',', '').replace('None', '0').strip()
                                    return int(float(val)) if val else 0
                                return 0

                            all_data.append({
                                'year': year,
                                'paid': parse_val(paid_list, i),
                                'guaranteed_cv': parse_val(gcv_list, i),
                                'reversionary_bonus': parse_val(rb_list, i),
                                'terminal_bonus': parse_val(td_list, i),
                                'total_cv': parse_val(total_list, i)
                            })
                        except:
                            continue

    pdf.close()

    df = pd.DataFrame(all_data)
    df = df.drop_duplicates(subset=['year'], keep='first')
    df = df.sort_values('year').reset_index(drop=True)

    print(f"  ✅ 提取完成：{len(df)}行")
    return df

def extract_withdrawal_scheme(pdf_path, pages, scheme_name):
    """提取提取方案"""
    print(f"\n【提取{scheme_name}方案】")

    pdf = pdfplumber.open(pdf_path)
    all_data = []

    for page_num in pages:
        page = pdf.pages[page_num]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            for row in table[3:]:  # 跳过表头
                if len(row) >= 11:
                    years_text = str(row[1]) if row[1] else ""
                    paid_text = str(row[2]) if row[2] else ""
                    withdrawal_text = str(row[3]) if row[3] else ""
                    total_cv_text = str(row[9]) if row[9] else ""  # 列9：退保发还总额

                    years = years_text.split('\n')
                    paid_list = paid_text.split('\n') if paid_text else []
                    withdrawal_list = withdrawal_text.split('\n') if withdrawal_text else []
                    total_cv_list = total_cv_text.split('\n') if total_cv_text else []

                    for i in range(len(years)):
                        try:
                            year = int(years[i].strip())

                            def parse_val(lst, idx):
                                if idx < len(lst):
                                    val = lst[idx].replace(',', '').replace('None', '0').strip()
                                    return int(float(val)) if val else 0
                                return 0

                            all_data.append({
                                'year': year,
                                'paid': parse_val(paid_list, i),
                                'withdrawal': parse_val(withdrawal_list, i),
                                'total_cv': parse_val(total_cv_list, i)
                            })
                        except:
                            continue

    pdf.close()

    df = pd.DataFrame(all_data)
    df = df.drop_duplicates(subset=['year'], keep='first')
    df = df.sort_values('year').reset_index(drop=True)

    print(f"  ✅ 提取完成：{len(df)}行")

    # 显示提取信息
    if len(df) > 0:
        first_withdrawal = df[df['withdrawal'] > 0]
        if len(first_withdrawal) > 0:
            start_year = first_withdrawal['year'].iloc[0]
            withdrawal_amount = first_withdrawal['withdrawal'].iloc[0]
            total_premium = 50000 * 5
            rate = withdrawal_amount / total_premium * 100
            print(f"  提取开始：第{start_year}年")
            print(f"  提取金额：${withdrawal_amount:,}")
            print(f"  提取比例：{rate:.1f}%")

    return df

# 提取所有方案
pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(3).pdf"

df_no = extract_no_withdrawal(pdf_path)
df_w1 = extract_withdrawal_scheme(pdf_path, [44, 45, 46], "方案1")  # 第45-47页
df_w2 = extract_withdrawal_scheme(pdf_path, [54, 55, 56], "方案2")  # 第55-57页
df_w3 = extract_withdrawal_scheme(pdf_path, [59, 60, 61], "方案3")  # 第60-62页

# 计算IRR
print("\n【计算IRR】")

# 不提取
df_no['irr'] = df_no['year'].apply(lambda y: calculate_non_withdrawal_irr(y, df_no[df_no['year']==y]['total_cv'].iloc[0]))

# 提取方案
df_w1['irr'] = df_w1['year'].apply(lambda y: calculate_withdrawal_irr(y, df_w1[df_w1['year']==y]['total_cv'].iloc[0], df_w1['withdrawal'].tolist()))
df_w2['irr'] = df_w2['year'].apply(lambda y: calculate_withdrawal_irr(y, df_w2[df_w2['year']==y]['total_cv'].iloc[0], df_w2['withdrawal'].tolist()))
df_w3['irr'] = df_w3['year'].apply(lambda y: calculate_withdrawal_irr(y, df_w3[df_w3['year']==y]['total_cv'].iloc[0], df_w3['withdrawal'].tolist()))

# 显示结果（每10年）
print("\n" + "=" * 100)
print("周大福匠心传承2 - PDF3所有方案IRR对比（每10年）")
print("投保年龄：0岁，年缴保费：$50,000，5年缴费")
print("=" * 100)

print(f"\n{'年份':<8} {'不提取IRR':<15} {'方案1IRR':<15} {'方案2IRR':<15} {'方案3IRR':<15}")
print("-" * 70)

for year in [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120]:
    irr_no = df_no[df_no['year']==year]['irr'].iloc[0] if year in df_no['year'].values else 0
    irr_w1 = df_w1[df_w1['year']==year]['irr'].iloc[0] if year in df_w1['year'].values else 0
    irr_w2 = df_w2[df_w2['year']==year]['irr'].iloc[0] if year in df_w2['year'].values else 0
    irr_w3 = df_w3[df_w3['year']==year]['irr'].iloc[0] if year in df_w3['year'].values else 0

    print(f"{year:<8} {irr_no:<15.4f} {irr_w1:<15.4f} {irr_w2:<15.4f} {irr_w3:<15.4f}")

print("\n" + "=" * 100)
print("方案详情：")
print("=" * 100)

for i, (df, name) in enumerate([(df_w1, "方案1"), (df_w2, "方案2"), (df_w3, "方案3")], 1):
    if len(df) > 0:
        first_w = df[df['withdrawal'] > 0]
        if len(first_w) > 0:
            start_year = first_w['year'].iloc[0]
            withdrawal = first_w['withdrawal'].iloc[0]
            total_premium = 50000 * 5
            rate = withdrawal / total_premium * 100
            print(f"\n{name}：第{start_year}年开始提取，{rate:.1f}%比例（每年${withdrawal:,}）")
        else:
            print(f"\n{name}：无提取")

print("\n" + "=" * 100)
