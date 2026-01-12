#!/usr/bin/env python3
"""
重新提取567和5-18-15方案数据，使用正确的"剩余的退保现金价值"（列9）
"""

import pdfplumber
import pandas as pd
import numpy as np

def extract_scheme_data(pdf_path, scheme_name):
    """提取方案数据"""
    print(f"\n正在提取{scheme_name}方案...")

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
                    paid_text = str(row[2]) if row[2] else ""
                    withdrawal_text = str(row[3]) if row[3] else ""
                    total_cv_text = str(row[8]) if row[8] else ""  # 退保现金价值
                    total_cv_with_withdrawal_text = str(row[9]) if row[9] else ""  # 剩余的退保现金价值（重要！）

                    years = years_text.split('\n')
                    paid_list = paid_text.split('\n') if paid_text else []
                    withdrawal_list = withdrawal_text.split('\n') if withdrawal_text else []
                    total_cv_list = total_cv_text.split('\n') if total_cv_text else []
                    remaining_cv_list = total_cv_with_withdrawal_text.split('\n') if total_cv_with_withdrawal_text else []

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
                                'total_cv': parse_val(total_cv_list, i),
                                'total_cv_with_withdrawal': parse_val(remaining_cv_list, i)  # 剩余的退保现金价值
                            })
                        except:
                            continue

    pdf.close()

    # 去重并排序
    df = pd.DataFrame(all_data)
    df = df.drop_duplicates(subset=['year'], keep='first')
    df = df.sort_values('year').reset_index(drop=True)

    print(f"  ✅ 提取完成：{len(df)}行")
    print(f"  年份范围：{df['year'].min()} - {df['year'].max()}")

    return df

def calculate_irr(df, year):
    """计算IRR"""
    cash_flows = []

    # 前5年：负保费
    for y in range(1, 6):
        cash_flows.append(-100000)

    # 第6年到目标年：0现金流
    if year > 5:
        for y in range(6, year):
            cash_flows.append(0)

    # 最后一年：剩余的退保现金价值
    val = df[df['year'] == year]['total_cv_with_withdrawal'].iloc[0]
    cash_flows.append(val)

    # 计算IRR
    def np_irr(flows):
        flows = np.array(flows, dtype=float)

        def npv(rate, f):
            return sum(f[i] / ((1+rate)**i) for i in range(len(f)))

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

# 提取两个方案
df_567 = extract_scheme_data("/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf", "567")
df_51815 = extract_scheme_data("/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(2).pdf", "5-18-15")

# 计算IRR
print("\n计算IRR...")
df_567['irr'] = df_567['year'].apply(lambda y: calculate_irr(df_567, y))
df_51815['irr'] = df_51815['year'].apply(lambda y: calculate_irr(df_51815, y))

# 对比
print("\n" + "=" * 100)
print("周大福匠心传承2 - 提取方案IRR对比（修正版）")
print("=" * 100)

print(f"\n{'年份':<8} {'567 IRR':<12} {'5-18-15 IRR':<15} {'差异':<10}")
print("-" * 50)

for year in [10, 20, 30, 50, 70, 90, 120]:
    irr_567 = df_567[df_567['year'] == year]['irr'].iloc[0]
    irr_51815 = df_51815[df_51815['year'] == year]['irr'].iloc[0]
    diff = irr_51815 - irr_567
    print(f"{year:<8} {irr_567:<12.4f} {irr_51815:<15.4f} {diff:<10.4f}")

# 验证逐年增高
print("\n验证567方案'剩余的退保现金价值'是否逐年增高:")
print("(前30年)")
for year in range(1, 31):
    if year in df_567['year'].values:
        val = df_567[df_567['year'] == year]['total_cv_with_withdrawal'].iloc[0]
        prev_year = year - 1
        if prev_year in df_567['year'].values:
            prev_val = df_567[df_567['year'] == prev_year]['total_cv_with_withdrawal'].iloc[0]
            if val < prev_val:
                print(f"  第{year}年: ${val:,} ⚠️ 比第{prev_year}年(${prev_val:,})减少了")
            elif year % 5 == 0:
                print(f"  第{year}年: ${val:,} ✅")

# 保存
output_file_567 = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_final_correct.csv'
output_file_51815 = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_final_correct.csv'

df_567.to_csv(output_file_567, index=False, encoding='utf-8-sig')
df_51815.to_csv(output_file_51815, index=False, encoding='utf-8-sig')

print(f"\n✅ 567方案已保存: {output_file_567}")
print(f"✅ 5-18-15方案已保存: {output_file_51815}")
print("=" * 100)
