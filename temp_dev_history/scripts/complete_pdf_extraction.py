#!/usr/bin/env python3
"""
完整提取所有PDF数据并对比分析
"""

import pdfplumber
import json

print("=== 📊 完整提取并对比所有方案 ===\n")

# 文件路径
files = {
    'no_withdrawal': '/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(无提取).pdf',
    'withdrawal_5108': '/Users/wangboxi/Desktop/盛利II儲蓄保險至尊.pdf',
    'withdrawal_567_30k': '/Users/wangboxi/Desktop/盛利3万提取.pdf',  # 年保费30k
    'withdrawal_567_60k': '/Users/wangboxi/Desktop/盛利6万提取.pdf',  # 年保费60k
}

def extract_no_withdrawal():
    """提取不提取版本"""
    print("【提取不提取版本】")

    data = {}

    with pdfplumber.open(files['no_withdrawal']) as pdf:
        # 第7-11页
        for page_num in [7, 8, 9, 10, 11]:
            page = pdf.pages[page_num - 1]
            tables = page.extract_tables()

            if tables and len(tables) > 0:
                table = tables[0]

                if len(table) >= 4:
                    years_str = table[3][0]
                    gcv_str = table[3][2]
                    rb_str = table[3][3]
                    tb_str = table[3][4]
                    total_str = table[3][5]

                    years = years_str.split('\n')
                    gcv_vals = gcv_str.split('\n')
                    rb_vals = rb_str.split('\n')
                    tb_vals = tb_str.split('\n')
                    total_vals = total_str.split('\n')

                    for i, year_str in enumerate(years):
                        try:
                            year = int(year_str.strip())
                            if year not in data:
                                gcv = int(gcv_vals[i].replace(',', '')) if gcv_vals[i] != '-' else 0
                                rb = int(rb_vals[i].replace(',', '')) if rb_vals[i] != '-' else 0
                                tb = int(tb_vals[i].replace(',', '')) if tb_vals[i] != '-' else 0
                                total = int(total_vals[i].replace(',', '')) if total_vals[i] != '-' else 0

                                data[year] = {'gcv': gcv, 'rb': rb, 'tb': tb, 'total': total}
                        except:
                            pass

    print(f"  提取了{len(data)}年的数据\n")
    return data

def extract_5108_withdrawal():
    """提取5/10/8版本"""
    print("【提取5/10/8提取版本】")

    data = {'nominal_amount': {}, 'withdrawal': {}, 'cash_value': {}}

    with pdfplumber.open(files['withdrawal_5108']) as pdf:
        # 第11-13页
        for page_num in [11, 12, 13]:
            page = pdf.pages[page_num - 1]
            tables = page.extract_tables()

            if tables and len(tables) > 0:
                table = tables[0]

                if len(table) >= 4 and len(table[0]) >= 10:
                    years_str = table[3][0]
                    wd_total_str = table[3][4]
                    na_str = table[3][5]
                    cash_gcv_str = table[3][6]
                    cash_rb_str = table[3][7]
                    cash_tb_str = table[3][8]
                    cash_total_str = table[3][9]

                    years = years_str.split('\n')
                    wd_total = wd_total_str.split('\n')
                    na = na_str.split('\n')
                    cash_gcv = cash_gcv_str.split('\n')
                    cash_rb = cash_rb_str.split('\n')
                    cash_tb = cash_tb_str.split('\n')
                    cash_total = cash_total_str.split('\n')

                    for i, year_str in enumerate(years):
                        try:
                            year = int(year_str.strip())
                            if year not in data['cash_value']:
                                na_val = int(na[i].replace(',', '')) if i < len(na) and na[i] != '-' else 0
                                wd_val = int(wd_total[i].replace(',', '')) if i < len(wd_total) and wd_total[i] != '-' else 0

                                gcv = int(cash_gcv[i].replace(',', '')) if i < len(cash_gcv) and cash_gcv[i] != '-' and cash_gcv[i] else 0
                                rb = int(cash_rb[i].replace(',', '')) if i < len(cash_rb) and cash_rb[i] != '-' and cash_rb[i] else 0
                                tb = int(cash_tb[i].replace(',', '')) if i < len(cash_tb) and cash_tb[i] != '-' and cash_tb[i] else 0
                                total = int(cash_total[i].replace(',', '')) if i < len(cash_total) and cash_total[i] != '-' and cash_total[i] else 0

                                data['nominal_amount'][year] = na_val
                                data['withdrawal'][year] = wd_val
                                data['cash_value'][year] = {'gcv': gcv, 'rb': rb, 'tb': tb, 'total': total}
                        except:
                            pass

    print(f"  提取了{len(data['cash_value'])}年的数据\n")
    return data

def extract_567_withdrawal(pdf_file):
    """提取567提取版本"""
    with pdfplumber.open(pdf_file) as pdf:
        # 第11-13页
        data = {'nominal_amount': {}, 'withdrawal': {}, 'cash_value': {}}

        for page_num in [11, 12, 13]:
            page = pdf.pages[page_num - 1]
            tables = page.extract_tables()

            if tables and len(tables) > 0:
                table = tables[0]

                if len(table) >= 4 and len(table[0]) >= 10:
                    years_str = table[3][0]
                    wd_total_str = table[3][4]
                    na_str = table[3][5]
                    cash_gcv_str = table[3][6]
                    cash_rb_str = table[3][7]
                    cash_tb_str = table[3][8]
                    cash_total_str = table[3][9]

                    years = years_str.split('\n')
                    wd_total = wd_total_str.split('\n')
                    na = na_str.split('\n')
                    cash_gcv = cash_gcv_str.split('\n')
                    cash_rb = cash_rb_str.split('\n')
                    cash_tb = cash_tb_str.split('\n')
                    cash_total = cash_total_str.split('\n')

                    for i, year_str in enumerate(years):
                        try:
                            year = int(year_str.strip())
                            if year not in data['cash_value']:
                                na_val = int(na[i].replace(',', '')) if i < len(na) and na[i] != '-' else 0
                                wd_val = int(wd_total[i].replace(',', '')) if i < len(wd_total) and wd_total[i] != '-' else 0

                                gcv = int(cash_gcv[i].replace(',', '')) if i < len(cash_gcv) and cash_gcv[i] != '-' and cash_gcv[i] else 0
                                rb = int(cash_rb[i].replace(',', '')) if i < len(cash_rb) and cash_rb[i] != '-' and cash_rb[i] else 0
                                tb = int(cash_tb[i].replace(',', '')) if i < len(cash_tb) and cash_tb[i] != '-' and cash_tb[i] else 0
                                total = int(cash_total[i].replace(',', '')) if i < len(cash_total) and cash_total[i] != '-' and cash_total[i] else 0

                                data['nominal_amount'][year] = na_val
                                data['withdrawal'][year] = wd_val
                                data['cash_value'][year] = {'gcv': gcv, 'rb': rb, 'tb': tb, 'total': total}
                        except:
                            pass

        return data

# 提取所有数据
print("开始提取数据...\n")

no_withdrawal_data = extract_no_withdrawal()
withdrawal_5108_data = extract_5108_withdrawal()
withdrawal_567_30k_data = extract_567_withdrawal(files['withdrawal_567_30k'])
withdrawal_567_60k_data = extract_567_withdrawal(files['withdrawal_567_60k'])

# 打印关键数据对比
print("="*60)
print("【数据验证：第10年对比】")
print("="*60)

print("\n不提取版本（第10年）：")
d = no_withdrawal_data[10]
print(f"  GCV={d['gcv']:,}, RB={d['rb']:,}, TB={d['tb']:,}, 总额={d['total']:,}")

print("\n5/10/8提取版本（第10年）：")
na = withdrawal_5108_data['nominal_amount'][10]
wd = withdrawal_5108_data['withdrawal'][10]
d = withdrawal_5108_data['cash_value'][10]
print(f"  名义金额={na:,}, 提取={wd:,}")
print(f"  GCV={d['gcv']:,}, RB={d['rb']:,}, TB={d['tb']:,}, 总额={d['total']:,}")

print("\n567提取30k版本（第10年）：")
na = withdrawal_567_30k_data['nominal_amount'][10]
wd = withdrawal_567_30k_data['withdrawal'][10]
d = withdrawal_567_30k_data['cash_value'][10]
print(f"  名义金额={na:,}, 提取={wd:,}")
print(f"  GCV={d['gcv']:,}, RB={d['rb']:,}, TB={d['tb']:,}, 总额={d['total']:,}")

# 保存数据
all_data = {
    'no_withdrawal': no_withdrawal_data,
    'withdrawal_5108': withdrawal_5108_data,
    'withdrawal_567_30k': withdrawal_567_30k_data,
    'withdrawal_567_60k': withdrawal_567_60k_data
}

with open('/Users/wangboxi/Desktop/GLL_Tools_test5/final_complete_data.json', 'w', encoding='utf-8') as f:
    json.dump(all_data, f, ensure_ascii=False, indent=2)

print("\n✅ 所有数据已保存到 final_complete_data.json")
