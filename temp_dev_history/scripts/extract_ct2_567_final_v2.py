#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 - 567提取方案完整数据提取（修正版v2）
完整提取44-47页所有数据到第128岁
"""

import pdfplumber
import pandas as pd
import numpy as np

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf"

print("=" * 100)
print("周大福匠心传承2尊尚版 - 567提取方案（完整提取到第128岁）")
print("=" * 100)

pdf = pdfplumber.open(pdf_path)

# 提取44-47页
extraction_pages = [43, 44, 45, 46]  # PDF索引

all_data = []

for page_idx, page_num in enumerate(extraction_pages):
    page = pdf.pages[page_num]
    print(f"\n正在处理第{page_num + 1}页（44-47页的第{page_idx + 1}页）...")

    tables = page.extract_tables()

    if tables:
        # 第44页有2个表格，取第2个；其他页取第1个
        table = tables[1] if page_idx == 0 else tables[0]
        print(f"  表格行数: {len(table)}")

        # 跳过前2行表头
        for row_idx, row in enumerate(table[2:]):
            if len(row) >= 11:
                # 每行包含5年的数据
                years_text = str(row[0]) if row[0] else ""
                paid_text = str(row[2]) if row[2] else ""
                withdrawal_text = str(row[3]) if row[3] else ""
                total_cv_text = str(row[8]) if row[8] else ""
                remaining_text = str(row[10]) if row[10] else ""

                # 拆分数据
                years = years_text.split('\n')
                paid_list = paid_text.split('\n') if paid_text else []
                withdrawal_list = withdrawal_text.split('\n') if withdrawal_text else []
                total_cv_list = total_cv_text.split('\n') if total_cv_text else []
                remaining_list = remaining_text.split('\n') if remaining_text else []

                # 遍历5年
                for i in range(len(years)):
                    try:
                        year_str = years[i].strip()
                        if not year_str or year_str == 'None':
                            continue

                        year = int(year_str)

                        # 提取数据
                        def parse_value(lst, idx):
                            if idx < len(lst):
                                val = lst[idx].replace(',', '').replace('None', '0').strip()
                                return int(float(val)) if val else 0
                            return 0

                        paid = parse_value(paid_list, i)
                        withdrawal = parse_value(withdrawal_list, i)
                        total_cv = parse_value(total_cv_list, i)
                        remaining = parse_value(remaining_list, i)

                        all_data.append({
                            'year': year,
                            'paid': paid,
                            'withdrawal': withdrawal,
                            'total_cv': total_cv,
                            'remaining': remaining
                        })

                    except (ValueError, IndexError) as e:
                        continue

pdf.close()

# 去重并排序
df = pd.DataFrame(all_data)
df = df.drop_duplicates(subset=['year'], keep='first')
df = df.sort_values('year').reset_index(drop=True)

print(f"\n" + "=" * 100)
print(f"数据提取完成！")
print(f"总数据行数: {len(df)}")
print(f"年份范围: {df['year'].min()} - {df['year'].max()}")

# 检查连续性
missing_years = []
for y in range(1, df['year'].max() + 1):
    if y not in df['year'].values:
        missing_years.append(y)

if missing_years:
    print(f"⚠️  缺失年份: {missing_years[:20]}{'...' if len(missing_years) > 20 else ''}")
else:
    print(f"✅ 数据连续完整，无缺失年份")

# 显示关键年份
print("\n" + "=" * 100)
print("关键年份数据:")
print("=" * 100)
sample_years = [1, 5, 6, 10, 20, 30, 50, 70, 90, 120]
print(f"{'年份':<6} {'年龄':<6} {'已交保费':<15} {'提取金额':<12} {'退保CV':<18} {'提取后剩余':<18}")
print("-" * 100)

for year in sample_years:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        age = 35 + year
        print(f"{year:<6} {age:<6} ${row['paid']:<14,} ${row['withdrawal']:<11,} ${row['total_cv']:<17,} ${row['remaining']:<17,}")

# 保存
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_567_all_years.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')

print(f"\n✅ 数据已保存: {output_file}")
print(f"✅ 总行数: {len(df)}")
print("=" * 100)
