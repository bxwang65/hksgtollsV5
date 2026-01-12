#!/usr/bin/env python3
"""
提取567提取数据并完整对比所有方案
"""

import pdfplumber
import json

print("=== 📋 提取567提取数据 ===\n")

# 读取567提取版本
file_567 = '/Users/wangboxi/Desktop/盛利3万提取.pdf'

def extract_567_withdrawal_data():
    """提取567提取版本数据"""
    print("【提取567提取版本数据】\n")

    data = {
        'nominal_amount': {},
        'withdrawal': {},
        'cash_value': {}
    }

    with pdfplumber.open(file_567) as pdf:
        # 567提取版本在第7-9页有详细数据（4行×10列）
        for page_num in [7, 8, 9]:
            page = pdf.pages[page_num - 1]
            tables = page.extract_tables()

            if tables and len(tables) > 0:
                table = tables[0]

                # 检查表格列数和行数
                if len(table) >= 4 and len(table[0]) >= 10:
                    # 有提取数据的表格（10列）
                    # 行3是数据行
                    years_str = table[3][0] if len(table[3]) > 0 else ''
                    withdrawal_total_str = table[3][4] if len(table[3]) > 4 else ''
                    nominal_amount_str = table[3][5] if len(table[3]) > 5 else ''
                    cash_gcv_str = table[3][6] if len(table[3]) > 6 else ''
                    cash_rb_str = table[3][7] if len(table[3]) > 7 else ''
                    cash_tb_str = table[3][8] if len(table[3]) > 8 else ''
                    cash_total_str = table[3][9] if len(table[3]) > 9 else ''

                    # 分割并存储
                    if years_str and '\n' in years_str:
                        years = years_str.split('\n')
                        withdrawal_total = withdrawal_total_str.split('\n') if withdrawal_total_str else []
                        nominal_amount = nominal_amount_str.split('\n') if nominal_amount_str else []
                        cash_gcv = cash_gcv_str.split('\n') if cash_gcv_str else []
                        cash_rb = cash_rb_str.split('\n') if cash_rb_str else []
                        cash_tb = cash_tb_str.split('\n') if cash_tb_str else []
                        cash_total = cash_total_str.split('\n') if cash_total_str else []

                        for i, year_str in enumerate(years):
                            try:
                                year = int(year_str.strip())
                                if year not in data['cash_value']:
                                    # 名义金额
                                    na = int(nominal_amount[i].replace(',', '')) if i < len(nominal_amount) and nominal_amount[i] != '-' else 0
                                    data['nominal_amount'][year] = na

                                    # 提取款项
                                    wd = int(withdrawal_total[i].replace(',', '')) if i < len(withdrawal_total) and withdrawal_total[i] != '-' else 0
                                    data['withdrawal'][year] = wd

                                    # 退保发还金额
                                    gcv = int(cash_gcv[i].replace(',', '')) if i < len(cash_gcv) and cash_gcv[i] != '-' and cash_gcv[i] else 0
                                    rb = int(cash_rb[i].replace(',', '')) if i < len(cash_rb) and cash_rb[i] != '-' and cash_rb[i] else 0
                                    tb = int(cash_tb[i].replace(',', '')) if i < len(cash_tb) and cash_tb[i] != '-' and cash_tb[i] else 0
                                    total = int(cash_total[i].replace(',', '')) if i < len(cash_total) and cash_total[i] != '-' and cash_total[i] else 0

                                    data['cash_value'][year] = {
                                        'gcv': gcv,
                                        'rb': rb,
                                        'tb': tb,
                                        'total': total
                                    }
                            except (ValueError, IndexError):
                                pass

                elif len(table[0]) < 10:
                    # 无提取表格（用于早期年份）
                    # 行3是数据行
                    years_str = table[3][0] if table[3][0] else ''
                    cash_gcv_str = table[3][2] if len(table[3]) > 2 else ''
                    cash_rb_str = table[3][3] if len(table[3]) > 3 else ''
                    cash_tb_str = table[3][4] if len(table[3]) > 4 else ''
                    cash_total_str = table[3][5] if len(table[3]) > 5 else ''

                    if years_str and '\n' in years_str:
                        years = years_str.split('\n')
                        cash_gcv = cash_gcv_str.split('\n') if cash_gcv_str else []
                        cash_rb = cash_rb_str.split('\n') if cash_rb_str else []
                        cash_tb = cash_tb_str.split('\n') if cash_tb_str else []
                        cash_total = cash_total_str.split('\n') if cash_total_str else []

                        for i, year_str in enumerate(years):
                            try:
                                year = int(year_str.strip())
                                if year not in data['cash_value']:
                                    gcv = int(cash_gcv[i].replace(',', '')) if i < len(cash_gcv) and cash_gcv[i] != '-' else 0
                                    rb = int(cash_rb[i].replace(',', '')) if i < len(cash_rb) and cash_rb[i] != '-' else 0
                                    tb = int(cash_tb[i].replace(',', '')) if i < len(cash_tb) and cash_tb[i] != '-' else 0
                                    total = int(cash_total[i].replace(',', '')) if i < len(cash_total) and cash_total[i] != '-' else 0

                                    data['cash_value'][year] = {
                                        'gcv': gcv,
                                        'rb': rb,
                                        'tb': tb,
                                        'total': total
                                    }
                                    data['withdrawal'][year] = 0
                                    data['nominal_amount'][year] = 150000  # 初始名义金额
                            except (ValueError, IndexError):
                                pass

    return data

# 提取567数据
withdrawal_567_data = extract_567_withdrawal_data()

print("\n【567提取版本数据验证】")
print("第5-12年名义金额：")
for year in range(5, 13):
    if year in withdrawal_567_data['nominal_amount']:
        na = withdrawal_567_data['nominal_amount'][year]
        print(f"  第{year}年：{na:,}")

print("\n第5-12年退保发还总额：")
for year in range(5, 12):
    if year in withdrawal_567_data['cash_value']:
        total = withdrawal_567_data['cash_value'][year]['total']
        wd = withdrawal_567_data['withdrawal'][year]
        print(f"  第{year}年：总额={total:,}, 提取={wd:,}")

# 读取之前提取的数据
with open('/Users/wangboxi/Desktop/GLL_Tools_test5/extracted_data.json', 'r', encoding='utf-8') as f:
    existing_data = json.load(f)
    no_withdrawal = existing_data['no_withdrawal']
    withdrawal_5108 = existing_data['withdrawal_5108']

# 添加567数据
existing_data['withdrawal_567'] = withdrawal_567_data

# 保存完整数据
with open('/Users/wangboxi/Desktop/GLL_Tools_test5/complete_extracted_data.json', 'w', encoding='utf-8') as f:
    json.dump(existing_data, f, ensure_ascii=False, indent=2)

print("\n✅ 完整数据已保存到 complete_extracted_data.json")
