#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 - 567提取方案完整数据提取（修正版）
年缴: $100,000, 总保费: $500,000, 提取: $35,000/年 (7%)
"""

import pdfplumber
import pandas as pd
import numpy as np

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf"

print("=" * 100)
print("周大福匠心传承2尊尚版 - 567提取方案")
print("年缴保费: $100,000 | 总保费: $500,000 | 每年提取: $35,000 (7%)")
print("=" * 100)

# 打开PDF
pdf = pdfplumber.open(pdf_path)

# 提取44-47页
extraction_pages = [43, 44, 45, 46]

all_data = []

for page_num in extraction_pages:
    page = pdf.pages[page_num]
    tables = page.extract_tables()

    if tables and len(tables) > 1:
        table = tables[1]

        # 跳过表头行（前2行）
        for row in table[2:]:
            if len(row) >= 11:
                # 提取年份数据（每个单元格包含5年的数据）
                years_col = str(row[0]).split('\n') if row[0] else []
                paid_col = str(row[2]).split('\n') if row[2] else []
                withdrawal_col = str(row[3]).split('\n') if row[3] else []  # 提取金额*
                total_cv_col = str(row[8]).split('\n') if row[8] else []  # 退保现金价值(B+C+D)
                remaining_col = str(row[10]).split('\n') if row[10] else []  # 提取后之投保单位

                # 遍历这5年的数据
                for i in range(len(years_col)):
                    try:
                        year = int(years_col[i].strip())
                        paid_str = paid_col[i].replace(',', '').strip()
                        withdrawal_str = withdrawal_col[i].replace(',', '').strip()
                        total_cv_str = total_cv_col[i].replace(',', '').strip()
                        remaining_str = remaining_col[i].replace(',', '').strip()

                        paid = int(paid_str) if paid_str and paid_str != 'None' else 0
                        withdrawal = int(withdrawal_str) if withdrawal_str and withdrawal_str != 'None' else 0
                        total_cv = int(total_cv_str) if total_cv_str and total_cv_str != 'None' else 0
                        remaining = int(remaining_str) if remaining_str and remaining_str != 'None' else 0

                        all_data.append({
                            'year': year,
                            'paid': paid,
                            'withdrawal': withdrawal,
                            'total_cv': total_cv,  # 退保现金价值 (GCV + RB + TB)
                            'remaining': remaining  # 提取后剩余
                        })
                    except (ValueError, IndexError) as e:
                        continue

pdf.close()

# 转换为DataFrame
df = pd.DataFrame(all_data)
df = df.sort_values('year').reset_index(drop=True)

print(f"\n提取的数据行数: {len(df)}")
print(f"年份范围: {df['year'].min()} - {df['year'].max()}")

# 显示前30行
print("\n前30行数据:")
print(df.head(30).to_string(index=False))

# 计算IRR
def calculate_irr_with_withdrawal(year, df, annual_premium=100000):
    """计算指定年份的IRR（考虑提取）"""
    cash_flows = []

    for y in range(1, year + 1):
        if y <= 5:
            # 前5年：负的保费
            cash_flows.append(-annual_premium)
        else:
            cash_flows.append(0)

    # 最后一年：提取后剩余
    row = df[df['year'] == year]
    if len(row) > 0:
        remaining = row.iloc[0]['remaining']
        cash_flows.append(remaining)

    try:
        irr = np.irr(cash_flows)
        return irr * 100 if not np.isnan(irr) else 0
    except:
        return 0

# 计算关键年份的IRR
print("\n" + "=" * 100)
print("关键年份IRR计算:")
print("=" * 100)

key_years = [6, 10, 20, 30, 50, 70, 90]
print(f"{'年份':<8} {'年龄':<8} {'已交保费':<15} {'提取金额':<12} {'退保现金价值':<18} {'提取后剩余':<18} {'IRR(%)':<10}")
print("-" * 120)

age_at_entry = 35  # 35岁投保
for year in key_years:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        age = age_at_entry + year
        irr = calculate_irr_with_withdrawal(year, df)
        print(f"{year:<8} {age:<8} ${row['paid']:<14,} ${row['withdrawal']:<11,} ${row['total_cv']:<17,} ${row['remaining']:<17,} {irr:<10.4f}")

# 保存完整数据
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_final.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')

print(f"\n完整数据已保存到: {output_file}")
print(f"总数据行数: {len(df)}")
print("=" * 100)
