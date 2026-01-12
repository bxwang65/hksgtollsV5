#!/usr/bin/env python3
"""
修正IRR计算 - 使用正确的"剩余的退保现金价值"
应该用"退保发还金额及已提取金额总额(A)+(E)"（列9）
"""

import pandas as pd
import numpy as np
import pdfplumber

def np_irr(cash_flows):
    """IRR计算"""
    cash_flows = np.array(cash_flows, dtype=float)

    def npv(rate, flows):
        total = 0.0
        for i, flow in enumerate(flows):
            total += flow / ((1 + rate) ** i)
        return total

    low = -0.99
    high = 1.0
    tolerance = 0.00001

    for _ in range(1000):
        guess = (low + high) / 2
        npv_guess = npv(guess, cash_flows)

        if abs(npv_guess) < tolerance:
            return guess

        if npv_guess > 0:
            low = guess
        else:
            high = guess

    return guess

def calculate_irr_correct(year, remaining_cv, annual_premium=100000):
    """
    计算IRR（使用剩余的退保现金价值）

    现金流 = [-100000]×5 + [0]×(year-5) + [剩余的退保现金价值]

    其中"剩余的退保现金价值"应该逐年增高
    """
    cash_flows = []

    # 前5年：负保费
    for y in range(1, 6):
        cash_flows.append(-annual_premium)

    # 第6年到目标年：0现金流
    if year > 5:
        for y in range(6, year):
            cash_flows.append(0)

    # 最后一年：剩余的退保现金价值（应该是逐年增高的）
    cash_flows.append(remaining_cv)

    irr = np_irr(cash_flows)
    return irr * 100

# 重新从PDF提取，这次提取列9（退保发还金额及已提取金额总额）
pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf"
pdf = pdfplumber.open(pdf_path)

extraction_pages = [43, 44, 45, 46]
all_data = []

for page_idx, page_num in enumerate(extraction_pages):
    page = pdf.pages[page_num]
    tables = page.extract_tables()

    if tables:
        table = tables[1] if page_idx == 0 else tables[0]

        for row in table[2:]:
            if len(row) >= 11:
                years_text = str(row[0]) if row[0] else ""
                total_cv_with_withdrawal_text = str(row[9]) if row[9] else ""  # 列9：退保发还金额及已提取金额总额

                years = years_text.split('\n')
                total_cv_list = total_cv_with_withdrawal_text.split('\n') if total_cv_with_withdrawal_text else []

                for i in range(len(years)):
                    try:
                        year = int(years[i].strip())
                        val = total_cv_list[i].replace(',', '').strip() if i < len(total_cv_list) else '0'
                        total_cv = int(float(val)) if val else 0

                        all_data.append({
                            'year': year,
                            'remaining_cv': total_cv  # 这是剩余的退保现金价值
                        })
                    except:
                        continue

pdf.close()

# 转换为DataFrame
df = pd.DataFrame(all_data)
df = df.drop_duplicates(subset=['year'], keep='first')
df = df.sort_values('year').reset_index(drop=True)

# 计算IRR
df['irr'] = df['year'].apply(lambda y: calculate_irr_correct(y, df.loc[df['year'] == y, 'remaining_cv'].iloc[0] if len(df[df['year'] == y]) > 0 else 0))

print("=" * 100)
print("周大福匠心传承2 - 567方案IRR（修正版）")
print("使用'剩余的退保现金价值'（列9：退保发还金额及已提取金额总额）")
print("=" * 100)

print("\n关键年份数据:")
print(f"{'年份':<8} {'剩余的退保CV':<18} {'IRR(%)':<10}")
print("-" * 40)

for year in [10, 20, 30, 50, 70, 90, 120]:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        print(f"{year:<8} ${row['remaining_cv']:<17,} {row['irr']:<10.4f}")

print("\n验证是否逐年增高:")
prev = 0
for year in range(1, 31):
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        curr = row['remaining_cv']
        if curr < prev:
            print(f"  第{year}年: ${curr:,} ⚠️  减少了！")
        prev = curr
