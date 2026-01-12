#!/usr/bin/env python3
"""
提取5-18-15方案数据
周大福匠心传承2尊尚版 - 5年缴费，第18年开始提取，15%提取比例
"""

import pdfplumber
import pandas as pd
import numpy as np

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(2).pdf"

print("=" * 100)
print("周大福匠心传承2尊尚版 - 5-18-15方案数据提取")
print("缴费年期: 5年 | 提取开始: 第18年 | 提取比例: 15%")
print("=" * 100)

pdf = pdfplumber.open(pdf_path)

# 提取44-47页（与567方案相同）
extraction_pages = [43, 44, 45, 46]

all_data = []

for page_idx, page_num in enumerate(extraction_pages):
    page = pdf.pages[page_num]

    tables = page.extract_tables()

    if tables:
        table = tables[1] if page_idx == 0 else tables[0]

        # 跳过前2行表头
        for row in table[2:]:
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

                        def parse_value(lst, idx):
                            if idx < len(lst):
                                val = lst[idx].replace(',', '').replace('None', '0').strip()
                                return int(float(val)) if val else 0
                            return 0

                        all_data.append({
                            'year': year,
                            'paid': parse_value(paid_list, i),
                            'withdrawal': parse_value(withdrawal_list, i),
                            'total_cv': parse_value(total_cv_list, i),
                            'remaining': parse_value(remaining_list, i)
                        })

                    except (ValueError, IndexError):
                        continue

pdf.close()

# 去重并排序
df = pd.DataFrame(all_data)
df = df.drop_duplicates(subset=['year'], keep='first')
df = df.sort_values('year').reset_index(drop=True)

print(f"\n✅ 数据提取完成！")
print(f"总行数: {len(df)}")
print(f"年份范围: {df['year'].min()} - {df['year'].max()}")

# 检查连续性
missing = []
for y in range(1, df['year'].max() + 1):
    if y not in df['year'].values:
        missing.append(y)

if missing:
    print(f"⚠️  缺失年份: {missing[:20]}...")
else:
    print(f"✅ 数据连续完整")

# 计算5-18-15的IRR（15%提取）
# 总保费 $500,000 × 15% = $75,000/年
print("\n验证提取金额:")
sample_withdrawal = df[df['year'] == 18]['withdrawal'].iloc[0] if 18 in df['year'].values else 0
expected = 500000 * 0.15
print(f"  第18年提取: ${sample_withdrawal:,}")
print(f"  期望金额(15%): ${expected:,}")
print(f"  匹配: {'✅' if abs(sample_withdrawal - expected) < 1000 else '❌'}")

# 显示关键年份数据
print("\n" + "=" * 100)
print("关键年份数据:")
print("=" * 100)
sample_years = [1, 5, 10, 15, 18, 20, 25, 30, 50, 70, 90, 120]
print(f"{'年份':<6} {'已交保费':<15} {'提取金额':<12} {'退保CV':<18} {'提取后剩余':<18}")
print("-" * 90)

for year in sample_years:
    if year in df['year'].values:
        row = df[df['year'] == year].iloc[0]
        print(f"{year:<6} ${row['paid']:<14,} ${row['withdrawal']:<11,} ${row['total_cv']:<17,} ${row['remaining']:<17,}")

# 保存
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/temp_dev_history/csv/chowtaifook_51815_all_years.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')

print(f"\n✅ 已保存: {output_file}")
print("=" * 100)
