#!/usr/bin/env python3
"""
正确提取所有PDF计划书数据并对比
"""

import pdfplumber
import pandas as pd
import json

print("=== 📊 提取并对比安盛盛利2所有提取方案 ===\n")

# 文件路径
files = {
    'no_withdrawal': '/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(无提取).pdf',
    'withdrawal_5108': '/Users/wangboxi/Desktop/盛利II儲蓄保險至尊.pdf',
}

def extract_no_withdrawal_data():
    """提取不提取版本数据"""
    print("【提取不提取版本数据】\n")

    data = {}

    with pdfplumber.open(files['no_withdrawal']) as pdf:
        # 读取第7-11页的表格
        for page_num in [7, 8, 9, 10, 11]:
            page = pdf.pages[page_num - 1]
            tables = page.extract_tables()

            if tables and len(tables) > 0:
                table = tables[0]

                # 跳过表头（前3行是表头）
                # 行3是数据行，包含所有年份
                years_str = table[3][0]  # 列0：保单年度
                gcv_str = table[3][2]    # 列2：保证金额现金价值
                rb_str = table[3][3]     # 列3：保额增值红利
                tb_str = table[3][4]     # 列4：终期红利
                total_str = table[3][5]  # 列5：总额

                # 分割字符串
                years = years_str.split('\n')
                gcv_values = gcv_str.split('\n')
                rb_values = rb_str.split('\n')
                tb_values = tb_str.split('\n')
                total_values = total_str.split('\n')

                # 存储数据
                for i, year_str in enumerate(years):
                    year = int(year_str.strip())
                    if year not in data:  # 避免重复
                        try:
                            gcv = int(gcv_values[i].replace(',', '').strip()) if gcv_values[i] != '-' else 0
                            rb = int(rb_values[i].replace(',', '').strip()) if rb_values[i] != '-' else 0
                            tb = int(tb_values[i].replace(',', '').strip()) if tb_values[i] != '-' else 0
                            total = int(total_values[i].replace(',', '').strip()) if total_values[i] != '-' else 0

                            data[year] = {
                                'gcv': gcv,
                                'rb': rb,
                                'tb': tb,
                                'total': total
                            }
                        except (ValueError, IndexError) as e:
                            pass

    return data

def extract_5108_withdrawal_data():
    """提取5/10/8提取版本数据"""
    print("【提取5/10/8提取版本数据】\n")

    data = {
        'nominal_amount': {},  # 名义金额
        'withdrawal': {},      # 提取款项总额
        'cash_value': {}       # 退保发还金额
    }

    with pdfplumber.open(files['withdrawal_5108']) as pdf:
        # 读取第11-13页的表格
        for page_num in [11, 12, 13]:
            page = pdf.pages[page_num - 1]
            tables = page.extract_tables()

            if tables and len(tables) > 0:
                table = tables[0]

                # 行3是数据行
                years_str = table[3][0]           # 列0：保单年度
                withdrawal_gcv_str = table[3][2]  # 列2：提取款项-保证金额
                withdrawal_rb_str = table[3][3]   # 列3：提取款项-非保证金额
                withdrawal_total_str = table[3][4] # 列4：提取款项总额
                nominal_amount_str = table[3][5]   # 列5：提取款项后之名义金额
                cash_gcv_str = table[3][6]        # 列6：退保发还-保证金额
                cash_rb_str = table[3][7]          # 列7：退保发还-保额增值红利
                cash_tb_str = table[3][8]          # 列8：退保发还-终期红利
                cash_total_str = table[3][9]       # 列9：退保发还总额

                # 分割字符串
                years = years_str.split('\n')
                withdrawal_gcv = withdrawal_gcv_str.split('\n')
                withdrawal_rb = withdrawal_rb_str.split('\n')
                withdrawal_total = withdrawal_total_str.split('\n')
                nominal_amount = nominal_amount_str.split('\n')
                cash_gcv = cash_gcv_str.split('\n')
                cash_rb = cash_rb_str.split('\n')
                cash_tb = cash_tb_str.split('\n')
                cash_total = cash_total_str.split('\n')

                # 存储数据
                for i, year_str in enumerate(years):
                    year = int(year_str.strip())
                    if year not in data['cash_value']:
                        try:
                            # 名义金额
                            na = int(nominal_amount[i].replace(',', '').strip()) if nominal_amount[i] != '-' else 0
                            data['nominal_amount'][year] = na

                            # 提取款项
                            wd_total = int(withdrawal_total[i].replace(',', '').strip()) if withdrawal_total[i] != '-' else 0
                            data['withdrawal'][year] = wd_total

                            # 退保发还金额
                            gcv = int(cash_gcv[i].replace(',', '').strip()) if cash_gcv[i] != '-' and cash_gcv[i] else 0
                            rb = int(cash_rb[i].replace(',', '').strip()) if cash_rb[i] != '-' and cash_rb[i] else 0
                            tb = int(cash_tb[i].replace(',', '').strip()) if cash_tb[i] != '-' and cash_tb[i] else 0
                            total = int(cash_total[i].replace(',', '').strip()) if cash_total[i] != '-' and cash_total[i] else 0

                            data['cash_value'][year] = {
                                'gcv': gcv,
                                'rb': rb,
                                'tb': tb,
                                'total': total
                            }
                        except (ValueError, IndexError) as e:
                            pass

    return data

# 提取数据
no_withdrawal_data = extract_no_withdrawal_data()
withdrawal_5108_data = extract_5108_withdrawal_data()

# 打印部分数据验证
print("\n【不提取版本数据验证】")
print("第5-10年：")
for year in [5, 6, 7, 8, 9, 10]:
    if year in no_withdrawal_data:
        d = no_withdrawal_data[year]
        print(f"  第{year}年：GCV={d['gcv']:,}, RB={d['rb']:,}, TB={d['tb']:,}, 总额={d['total']:,}")

print("\n【5/10/8提取版本数据验证】")
print("第9-20年名义金额：")
for year in [9, 10, 11, 17, 18, 19, 20]:
    if year in withdrawal_5108_data['nominal_amount']:
        na = withdrawal_5108_data['nominal_amount'][year]
        print(f"  第{year}年：{na:,}")

print("\n第9-20年退保发还总额：")
for year in [9, 10, 11, 17, 18, 19, 20]:
    if year in withdrawal_5108_data['cash_value']:
        total = withdrawal_5108_data['cash_value'][year]['total']
        print(f"  第{year}年：{total:,}")

# 保存到JSON
output = {
    'no_withdrawal': no_withdrawal_data,
    'withdrawal_5108': withdrawal_5108_data
}

with open('/Users/wangboxi/Desktop/GLL_Tools_test5/extracted_data.json', 'w', encoding='utf-8') as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

print("\n✅ 数据已保存到 extracted_data.json")
