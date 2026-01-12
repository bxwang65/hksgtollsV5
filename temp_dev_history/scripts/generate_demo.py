#!/usr/bin/env python3
"""
生成3个PDF的简易计划书演示
"""

import pdfplumber
import json
from datetime import datetime

def extract_complete_data(pdf_path, name):
    """完整提取PDF数据"""
    print(f"\n{'='*100}")
    print(f"📄 提取: {name}")
    print(f"{'='*100}")

    result = {
        'name': name,
        'product': 'AXA盛利II储蓄保险',
        'currency': 'USD',
        'annual_premium': 0,
        'premium_period': 5,
        'total_premium': 0,
        'withdrawal_scheme': '',
        'none': {},
        'withdrawal': {}
    }

    with pdfplumber.open(pdf_path) as pdf:
        # 1. 提取不提取数据（第7-9页）
        pages_7_9 = [6, 7, 8]  # 第7,8,9页
        for page_idx in pages_7_9:
            if page_idx >= len(pdf.pages):
                continue

            page = pdf.pages[page_idx]
            tables = page.extract_tables()

            if not tables:
                continue

            table = tables[0]

            # 查找数据行
            for row_idx, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = row[0].split('\n')
                    premiums = row[1].split('\n') if row[1] else []
                    cv_totals = row[5].split('\n') if row[5] and len(row) > 5 else []
                    death_totals = row[9].split('\n') if row[9] and len(row) > 9 else []

                    # 提取年缴保费
                    if len(premiums) > 2:
                        try:
                            result['annual_premium'] = int(premiums[2].replace(',', '').strip())
                            result['total_premium'] = result['annual_premium'] * 5
                        except:
                            pass

                    # 提取年度数据
                    for i in range(len(years)):
                        try:
                            year = int(years[i].strip())
                            if year < 1 or year > 138:
                                continue

                            premium = int(premiums[i].replace(',', '').strip()) if i < len(premiums) else 0
                            cv = int(cv_totals[i].replace(',', '').strip()) if i < len(cv_totals) else 0
                            death = int(death_totals[i].replace(',', '').strip()) if i < len(death_totals) else 0

                            result['none'][year] = {
                                'year': year,
                                'premium': premium,
                                'cash_value': cv,
                                'death_benefit': death,
                                'multiplier': round(cv / result['total_premium'], 2) if result['total_premium'] > 0 else 0
                            }
                        except (ValueError, IndexError):
                            pass

                    break

        # 2. 提取提取数据（第11-16页）
        pages_11_16 = [10, 11, 12, 13, 14, 15]
        withdrawal_start_year = None
        withdrawal_amount = 0

        for page_idx in pages_11_16:
            if page_idx >= len(pdf.pages):
                continue

            page = pdf.pages[page_idx]
            tables = page.extract_tables()

            if not tables:
                continue

            table = tables[0]

            for row_idx, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = row[0].split('\n')
                    premiums = row[1].split('\n') if row[1] else []
                    withdrawals = row[4].split('\n') if row[4] and len(row) > 4 else []
                    cv_totals = row[9].split('\n') if row[9] and len(row) > 9 else []

                    # 检查是否有提取
                    has_withdrawal = False
                    for w in withdrawals[:10]:  # 检查前10年
                        if w:
                            w_clean = w.replace(',', '').strip()
                            if w_clean and w_clean != '-' and w_clean.isdigit():
                                if int(w_clean) > 0:
                                    has_withdrawal = True
                                    if withdrawal_amount == 0:
                                        withdrawal_amount = int(w_clean)
                                    break

                    if has_withdrawal:
                        # 提取年度数据
                        for i in range(len(years)):
                            try:
                                year = int(years[i].strip())
                                if year < 1 or year > 138:
                                    continue

                                premium = int(premiums[i].replace(',', '').strip()) if i < len(premiums) else 0
                                wd_str = withdrawals[i].replace(',', '').strip() if i < len(withdrawals) else '0'
                                withdrawal = int(wd_str) if wd_str and wd_str != '-' else 0
                                cv = int(cv_totals[i].replace(',', '').strip()) if i < len(cv_totals) else 0

                                # 记录首次提取年份
                                if withdrawal > 0 and withdrawal_start_year is None:
                                    withdrawal_start_year = year

                                result['withdrawal'][year] = {
                                    'year': year,
                                    'premium': premium,
                                    'withdrawal': withdrawal,
                                    'cash_value': cv,
                                    'multiplier': round(cv / result['total_premium'], 2) if result['total_premium'] > 0 else 0
                                }
                            except (ValueError, IndexError):
                                pass

                        break

        # 确定提取方案
        if withdrawal_start_year == 6 and withdrawal_amount > 0:
            ratio = round(withdrawal_amount / result['annual_premium'], 2)
            if ratio == 0.07:
                result['withdrawal_scheme'] = '567'
                result['scheme_description'] = f'第{withdrawal_start_year}年提取7% (${withdrawal_amount:,}/年)'
            else:
                result['withdrawal_scheme'] = f'5{withdrawal_start_year}{int(ratio*100)}'
                result['scheme_description'] = f'第{withdrawal_start_year}年提取{int(ratio*100)}% (${withdrawal_amount:,}/年)'
        elif withdrawal_start_year:
            result['withdrawal_scheme'] = 'custom'
            result['scheme_description'] = f'第{withdrawal_start_year}年起提取 (${withdrawal_amount:,}/年)'
        else:
            result['withdrawal_scheme'] = 'none'
            result['scheme_description'] = '不提取'

    print(f"✅ 年缴保费: ${result['annual_premium']:,}")
    print(f"✅ 总保费: ${result['total_premium']:,}")
    print(f"✅ 提取方案: {result['scheme_description']}")
    print(f"✅ 不提取数据: {len(result['none'])}年")
    print(f"✅ 提取数据: {len(result['withdrawal'])}年")

    return result

# 提取3个PDF的数据
pdfs = [
    ('/Users/wangboxi/Desktop/盛利3万提取.pdf', '3万提取 - 567方案'),
    ('/Users/wangboxi/Desktop/盛利6万提取.pdf', '6万提取 - 567方案'),
    ('/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(3).pdf', '7万提取 - 自定义方案')
]

all_data = []

for pdf_path, name in pdfs:
    data = extract_complete_data(pdf_path, name)
    all_data.append(data)

# 保存完整数据
with open('./demo_data.json', 'w', encoding='utf-8') as f:
    json.dump(all_data, f, ensure_ascii=False, indent=2)

print(f"\n{'='*100}")
print("💾 数据已保存: demo_data.json")
print(f"{'='*100}")

# 生成关键年份数据对比
print(f"\n{'='*100}")
print("📊 关键年份数据对比")
print(f"{'='*100}")

key_years = [10, 20, 30, 50, 70]

print("\n【不提取方案对比】")
print("-" * 100)
print(f"{'年份':<6} {'3万方案':<20} {'6万方案':<20} {'7万方案':<20}")
print("-" * 100)

for year in key_years:
    row = [f"第{year}年"]

    for data in all_data:
        if year in data['none']:
            cv = data['none'][year]['cash_value']
            multiplier = data['none'][year]['multiplier']
            row.append(f"${cv:,} ({multiplier}x)")
        else:
            row.append("N/A")

    print(f"{row[0]:<6} {row[1]:<20} {row[2]:<20} {row[3]:<20}")

print("\n【提取方案对比】")
print("-" * 100)

for data in all_data:
    print(f"\n{data['name']}:")
    print(f"  方案: {data['scheme_description']}")

    for year in [10, 20, 30]:
        if year in data['withdrawal']:
            item = data['withdrawal'][year]
            withdrawal = item['withdrawal']
            cv = item['cash_value']
            multiplier = item['multiplier']
            print(f"  第{year}年: 提取${withdrawal:,}, CV=${cv:,}, 回本{multiplier}x")

print(f"\n{'='*100}")
print("🎉 数据提取完成！")
print(f"{'='*100}")
