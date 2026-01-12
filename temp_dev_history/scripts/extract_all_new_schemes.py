#!/usr/bin/env python3
"""
谨慎提取所有新的提取计划书数据
基于已理解的列结构
"""

import pdfplumber
import json
import re

print("=== 📊 提取所有新的提取计划书 ===\n")

pdf_files = {
    '557': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊557.pdf',
    '51512': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 51512.pdf',
    '52016': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 52016.pdf',
    '566': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 566.pdf'
}

def extract_withdrawal_data(pdf_path, scheme_name):
    """提取单个PDF的数据"""
    print(f"\n{'='*70}")
    print(f"【提取 {scheme_name} 数据】")
    print(f"{'='*70}\n")

    data = {
        'scheme': scheme_name,
        'nominal_amount': {},
        'withdrawal': {},
        'cash_value': {},
        'components': {}  # GCV, RB, TB
    }

    with pdfplumber.open(pdf_path) as pdf:
        # 提取数据通常在第2页开始
        for page_num in range(1, min(10, len(pdf.pages) + 1)):
            page = pdf.pages[page_num - 1]
            tables = page.extract_tables()

            if tables and len(tables) > 0:
                table = tables[0]

                # 检查是否是15列的提取数据表
                if len(table) >= 4 and len(table[0]) >= 11:
                    # 行3通常是数据行
                    if len(table) >= 4:
                        years_str = table[3][0] if table[3][0] else ''
                        withdrawal_gcv_str = table[3][3] if len(table[3]) > 3 else ''
                        withdrawal_rb_str = table[3][4] if len(table[3]) > 4 else ''
                        withdrawal_total_str = table[3][5] if len(table[3]) > 5 else ''
                        nominal_amount_str = table[3][6] if len(table[3]) > 6 else ''
                        cash_gcv_str = table[3][7] if len(table[3]) > 7 else ''
                        cash_rb_str = table[3][8] if len(table[3]) > 8 else ''
                        cash_tb_str = table[3][9] if len(table[3]) > 9 else ''
                        cash_total_str = table[3][10] if len(table[3]) > 10 else ''

                        if years_str and '\n' in years_str:
                            years = years_str.split('\n')

                            # 检查第一个年份是否是数字
                            if years and years[0].isdigit():
                                print(f"第{page_num}页: 找到数据，{len(years)}年")

                                # 提取前5年数据验证
                                print(f"\n前5年数据:")
                                for i in range(min(5, len(years))):
                                    year = int(years[i].strip())
                                    wd_total = int(withdrawal_total_str.split('\n')[i].replace(',', '')) if i < len(withdrawal_total_str.split('\n')) and withdrawal_total_str.split('\n')[i] != '-' else 0
                                    na = int(nominal_amount_str.split('\n')[i].replace(',', '')) if i < len(nominal_amount_str.split('\n')) and nominal_amount_str.split('\n')[i] != '-' else 0
                                    cash_total = int(cash_total_str.split('\n')[i].replace(',', '')) if i < len(cash_total_str.split('\n')) and cash_total_str.split('\n')[i] != '-' else 0

                                    print(f"  第{year}年: 提取={wd_total:,}, 名义={na:,}, 总额={cash_total:,}")

                                # 提取所有数据
                                withdrawals_all = withdrawal_total_str.split('\n')
                                nominal_all = nominal_amount_str.split('\n')
                                cash_gcv_all = cash_gcv_str.split('\n')
                                cash_rb_all = cash_rb_str.split('\n')
                                cash_tb_all = cash_tb_str.split('\n')
                                cash_total_all = cash_total_str.split('\n')

                                for i, year_str in enumerate(years):
                                    try:
                                        year = int(year_str.strip())
                                        if year not in data['cash_value']:
                                            # 名义金额
                                            na = int(nominal_all[i].replace(',', '')) if i < len(nominal_all) and nominal_all[i] != '-' else 0
                                            data['nominal_amount'][year] = na

                                            # 提取总额
                                            wd = int(withdrawals_all[i].replace(',', '')) if i < len(withdrawals_all) and withdrawals_all[i] != '-' else 0
                                            data['withdrawal'][year] = wd

                                            # 退保发还金额各部分
                                            gcv = int(cash_gcv_all[i].replace(',', '')) if i < len(cash_gcv_all) and cash_gcv_all[i] != '-' and cash_gcv_all[i] else 0
                                            rb = int(cash_rb_all[i].replace(',', '')) if i < len(cash_rb_all) and cash_rb_all[i] != '-' and cash_rb_all[i] else 0
                                            tb = int(cash_tb_all[i].replace(',', '')) if i < len(cash_tb_all) and cash_tb_all[i] != '-' and cash_tb_all[i] else 0
                                            total = int(cash_total_all[i].replace(',', '')) if i < len(cash_total_all) and cash_total_all[i] != '-' and cash_total_all[i] else 0

                                            data['components'][year] = {
                                                'gcv': gcv,
                                                'rb': rb,
                                                'tb': tb
                                            }
                                            data['cash_value'][year] = {
                                                'gcv': gcv,
                                                'rb': rb,
                                                'tb': tb,
                                                'total': total
                                            }
                                    except Exception as e:
                                        pass

                                print(f"✓ 提取完成: {len(data['cash_value'])}年数据")
                                break

    return data

# 提取所有方案
all_schemes = {}

for scheme_name, pdf_path in pdf_files.items():
    try:
        scheme_data = extract_withdrawal_data(pdf_path, scheme_name)
        all_schemes[scheme_name] = scheme_data

        # 显示关键年份对比
        print(f"\n{scheme_name} - 关键年份:")
        for year in [1, 11, 22, 33]:
            if year in scheme_data['cash_value']:
                d = scheme_data['cash_value'][year]
                na = scheme_data['nominal_amount'].get(year, 'N/A')
                wd = scheme_data['withdrawal'].get(year, 'N/A')
                print(f"  第{year}年: 名义={na}, 提取={wd}, 总额={d['total']:,}")
    except Exception as e:
        print(f"❌ {scheme_name} 提取失败: {e}")

# 保存数据
with open('/Users/wangboxi/Desktop/GLL_Tools_test5/new_withdrawal_schemes_data.json', 'w', encoding='utf-8') as f:
    json.dump(all_schemes, f, ensure_ascii=False, indent=2)

print(f"\n✅ 所有数据已保存到 new_withdrawal_schemes_data.json")

# 对比分析
print(f"\n{'='*70}")
print("【方案对比分析】")
print(f"{'='*70}\n")

# 提取方案参数对比
print("提取方案参数:")
for scheme_name, data in all_schemes.items():
    if data['withdrawal']:
        # 找第一个非零的提取金额
        for year, amount in data['withdrawal'].items():
            if amount > 0:
                total_premium = 150000  # 假设都是5年缴30,000
                rate = amount / total_premium
                print(f"  {scheme_name}: 提取开始年份=第{year}年, 提取金额={amount:,}, 提取比例={rate:.1%}")
                break
