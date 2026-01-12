#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 - 567提取方案完整数据提取（所有年份）
完整提取44-47页所有数据，直到第128岁
"""

import pdfplumber
import pandas as pd
import numpy as np

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf"

print("=" * 100)
print("周大福匠心传承2尊尚版 - 567提取方案（完整数据）")
print("年缴保费: $100,000 | 总保费: $500,000 | 每年提取: $35,000 (7%)")
print("=" * 100)

# 打开PDF
pdf = pdfplumber.open(pdf_path)

# 提取44-47页（所有提取数据页）
extraction_pages = [43, 44, 45, 46]

all_data = []

for page_idx, page_num in enumerate(extraction_pages):
    page = pdf.pages[page_num]
    print(f"\n正在处理第{page_num + 1}页（PDF第44-47页的第{page_idx + 1}页）...")

    tables = page.extract_tables()

    if tables and len(tables) > 1:
        table = tables[1]
        print(f"  表格行数: {len(table)}")

        # 跳过前2行表头
        data_rows = table[2:]

        for row_idx, row in enumerate(data_rows):
            if len(row) >= 11:
                # 每行包含5年的数据，需要拆分
                years_text = str(row[0]) if row[0] else ""
                paid_text = str(row[2]) if row[2] else ""
                withdrawal_text = str(row[3]) if row[3] else ""
                total_cv_text = str(row[8]) if row[8] else ""
                remaining_text = str(row[10]) if row[10] else ""

                # 拆分为5年
                years = years_text.split('\n')
                paid_list = paid_text.split('\n') if paid_text else []
                withdrawal_list = withdrawal_text.split('\n') if withdrawal_text else []
                total_cv_list = total_cv_text.split('\n') if total_cv_text else []
                remaining_list = remaining_text.split('\n') if remaining_text else []

                # 遍历这5年
                for i in range(len(years)):
                    try:
                        year_str = years[i].strip()
                        if not year_str or year_str == 'None':
                            continue

                        year = int(year_str)

                        # 提取各列数据
                        paid_str = paid_list[i].replace(',', '').replace('None', '0').strip() if i < len(paid_list) else '0'
                        withdrawal_str = withdrawal_list[i].replace(',', '').replace('None', '0').strip() if i < len(withdrawal_list) else '0'
                        total_cv_str = total_cv_list[i].replace(',', '').replace('None', '0').strip() if i < len(total_cv_list) else '0'
                        remaining_str = remaining_list[i].replace(',', '').replace('None', '0').strip() if i < len(remaining_list) else '0'

                        paid = int(float(paid_str)) if paid_str else 0
                        withdrawal = int(float(withdrawal_str)) if withdrawal_str else 0
                        total_cv = int(float(total_cv_str)) if total_cv_str else 0
                        remaining = int(float(remaining_str)) if remaining_str else 0

                        all_data.append({
                            'year': year,
                            'paid': paid,
                            'withdrawal': withdrawal,
                            'total_cv': total_cv,
                            'remaining': remaining
                        })

                        if year <= 10 or year % 10 == 0:
                            print(f"    第{year}年: 已交=${paid:,}, 提取=${withdrawal:,}, 退保CV=${total_cv:,}, 剩余=${remaining:,}")

                    except (ValueError, IndexError) as e:
                        print(f"    警告: 第{page_idx+1}页第{row_idx+1}行第{i+1}个数据解析失败: {e}")
                        continue

pdf.close()

# 转换为DataFrame并去重
df = pd.DataFrame(all_data)
df = df.drop_duplicates(subset=['year'], keep='first')
df = df.sort_values('year').reset_index(drop=True)

print(f"\n" + "=" * 100)
print(f"数据提取完成！")
print(f"总数据行数: {len(df)}")
print(f"年份范围: {df['year'].min()} - {df['year'].max()}")
print(f"投保年龄: 35岁")
print(f"最后年龄: {35 + df['year'].max()}岁")

# 检查数据完整性
expected_years = df['year'].max()
missing_years = set(range(1, expected_years + 1)) - set(df['year'].values)
if missing_years:
    print(f"⚠️  缺失年份: {sorted(missing_years)}")
else:
    print(f"✅ 数据完整，无缺失年份")

# 显示关键年份数据
print("\n" + "=" * 100)
print("关键年份数据:")
print("=" * 100)
key_years = [1, 5, 6, 10, 20, 30, 50, 70, 90, 120]
print(f"{'年份':<6} {'年龄':<6} {'已交保费':<15} {'提取金额':<12} {'退保现金价值':<18} {'提取后剩余':<18}")
print("-" * 100)

for year in key_years:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        age = 35 + year
        print(f"{year:<6} {age:<6} ${row['paid']:<14,} ${row['withdrawal']:<11,} ${row['total_cv']:<17,} ${row['remaining']:<17,}")

# 计算IRR
def calculate_irr_with_withdrawal(year, df, annual_premium=100000):
    """计算指定年份的IRR（考虑提取）"""
    cash_flows = []

    for y in range(1, year + 1):
        if y <= 5:
            # 前5年：负的保费
            cash_flows.append(-annual_premium)
        else:
            # 第6年开始：提取金额作为正向现金流
            row = df[df['year'] == y]
            if len(row) > 0:
                withdrawal = row.iloc[0]['withdrawal']
                cash_flows.append(withdrawal)
            else:
                cash_flows.append(0)

    # 最后一年：提取后剩余
    row = df[df['year'] == year]
    if len(row) > 0:
        remaining = row.iloc[0]['remaining']
        # 最后一年不应该重复计算提取，所以减去
        cash_flows[-1] = cash_flows[-1] + remaining
    else:
        cash_flows.append(0)

    try:
        irr = np.irr(cash_flows)
        return irr * 100 if not np.isnan(irr) else 0
    except:
        return 0

# 计算关键年份IRR
print("\n" + "=" * 100)
print("关键年份IRR:")
print("=" * 100)
print(f"{'年份':<6} {'年龄':<6} {'IRR(%)':<10} {'单利(%)':<10}")
print("-" * 40)

for year in [10, 20, 30, 50, 70, 90]:
    if year in df['year'].values:
        age = 35 + year
        irr = calculate_irr_with_withdrawal(year, df)
        # 计算单利
        row = df[df['year'] == year].iloc[0]
        total_invested = 500000  # 总保费
        profit = row['remaining'] - total_invested
        simple_rate = (profit / total_invested / year) * 100
        print(f"{year:<6} {age:<6} {irr:<10.4f} {simple_rate:<10.4f}")

# 保存完整数据
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_complete.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')

print(f"\n✅ 完整数据已保存到: {output_file}")
print(f"✅ 总行数: {len(df)}")
print("=" * 100)
