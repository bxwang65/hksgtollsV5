#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 - 567提取方案完整数据提取和IRR计算
"""

import pdfplumber
import pandas as pd
import numpy as np

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf"

print("=" * 100)
print("周大福匠心传承2尊尚版 - 567提取方案数据提取")
print("=" * 100)

# 打开PDF
pdf = pdfplumber.open(pdf_path)

# 提取44-47页
extraction_pages = [43, 44, 45, 46]

all_data = []

for page_num in extraction_pages:
    page = pdf.pages[page_num]
    tables = page.extract_tables()

    if tables and len(tables) > 1:  # 第2个表格是数据表格
        table = tables[1]

        # 跳过表头行（前2行）
        for row in table[2:]:
            if len(row) >= 11:
                # 提取年份数据（每个单元格包含5年的数据）
                years_col = str(row[0]).split('\n') if row[0] else []
                paid_col = str(row[2]).split('\n') if row[2] else []
                withdrawal_col = str(row[3]).split('\n') if row[3] else []
                total_withdrawn_col = str(row[4]).split('\n') if row[4] else []
                gcv_col = str(row[5]).split('\n') if row[5] else []
                rb_col = str(row[6]).split('\n') if row[6] else []
                tb_col = str(row[7]).split('\n') if row[7] else []
                total_cv_col = str(row[8]).split('\n') if row[8] else []
                total_cv_with_withdrawal_col = str(row[9]).split('\n') if row[9] else []
                remaining_col = str(row[10]).split('\n') if row[10] else []

                # 遍历这5年的数据
                for i in range(len(years_col)):
                    try:
                        year = int(years_col[i].strip())
                        paid_str = paid_col[i].replace(',', '').strip()
                        withdrawal_str = withdrawal_col[i].replace(',', '').strip()
                        remaining_str = remaining_col[i].replace(',', '').strip()

                        paid = int(paid_str) if paid_str and paid_str != 'None' else 0
                        withdrawal = int(withdrawal_str) if withdrawal_str and withdrawal_str != 'None' else 0
                        remaining = int(remaining_str) if remaining_str and remaining_str != 'None' else 0

                        all_data.append({
                            'year': year,
                            'paid': paid,
                            'withdrawal': withdrawal,
                            'remaining': remaining
                        })
                    except (ValueError, IndexError) as e:
                        continue

pdf.close()

# 转换为DataFrame
df = pd.DataFrame(all_data)

# 按年份排序
df = df.sort_values('year').reset_index(drop=True)

print(f"\n提取的数据行数: {len(df)}")
print(f"年份范围: {df['year'].min()} - {df['year'].max()}")

# 显示前20行
print("\n前20行数据:")
print(df.head(20).to_string(index=False))

# 计算IRR
def calculate_irr_with_withdrawal(year, df, annual_premium=10000):
    """计算指定年份的IRR（考虑提取）"""
    cash_flows = []

    for y in range(1, year + 1):
        if y <= 5:
            # 前5年：负的保费
            cash_flows.append(-annual_premium)
        else:
            cash_flows.append(0)

    # 最后一年：提取后剩余 + 已提取金额总额
    row = df[df['year'] == year].iloc[0] if len(df[df['year'] == year]) > 0 else None
    if row is not None:
        # 提取后剩余现金价值
        remaining = row['remaining']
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

key_years = [10, 20, 30, 50, 70, 90]
print(f"{'年份':<8} {'年龄':<8} {'已交保费':<15} {'提取总额':<15} {'提取后剩余':<18} {'IRR(%)':<10}")
print("-" * 100)

for year in key_years:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        age = 35 + year  # 35岁投保
        irr = calculate_irr_with_withdrawal(year, df)
        print(f"{year:<8} {age:<8} ${row['paid']:<14,} ${row['withdrawal'] * year:<14,} ${row['remaining']:<17,} {irr:<10.4f}")

# 保存完整数据
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_extraction.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')

print(f"\n完整数据已保存到: {output_file}")
print("=" * 100)
