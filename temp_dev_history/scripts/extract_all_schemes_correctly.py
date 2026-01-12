#!/usr/bin/env python3
"""
正确提取所有新的提取计划书
理解年度编号规律后提取
"""

import pdfplumber
import json

print("=== 📊 正确提取所有新提取方案 ===\n")

pdf_files = {
    '557': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊557.pdf',
    '51512': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 51512.pdf',
    '52016': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 52016.pdf',
    '566': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 566.pdf'
}

def extract_scheme(pdf_path, scheme_name):
    """提取单个方案"""
    print(f"\n{'='*70}")
    print(f"【{scheme_name}】")
    print(f"{'='*70}\n")

    data = {
        'scheme': scheme_name,
        'nominal_amount': {},
        'withdrawal': {},
        'cash_value': {}
    }

    with pdfplumber.open(pdf_path) as pdf:
        # 从第1页开始，找到所有表格
        for page_num in range(1, len(pdf.pages) + 1):
            page = pdf.pages[page_num - 1]
            tables = page.extract_tables()

            if tables and len(tables) > 0:
                table = tables[0]

                if len(table) >= 4 and len(table[0]) >= 11:
                    # 行3开始是数据
                    for row_idx in range(3, len(table)):
                        row = table[row_idx]

                        # 列0: 年度编号
                        # 列1: 年龄
                        # 列3: 提取款项-保证1
                        # 列4: 提取款项-非保证2
                        # 列5: 提取款项总额
                        # 列6: 名义金额
                        # 列10: 退保总额

                        year_code = row[0] if row[0] else ''
                        age = row[1] if len(row) > 1 else ''
                        wd_total = row[5] if len(row) > 5 else ''
                        nominal_amount = row[6] if len(row) > 6 else ''
                        cash_total = row[10] if len(row) > 10 else ''

                        if year_code and str(year_code).isdigit():
                            year_code_int = int(year_code)

                            # 推算保单年度
                            # 从数据看：年度55对应年龄15岁，年度11对应年龄11岁
                            # 假设0岁投保，年龄 = 保单年度 + 投保年龄
                            # 所以：保单年度 = 年龄 - 投保年龄
                            # 年度编号 = 保单年度 + 10

                            # 实际上，从数据推断：
                            # 年度11，年龄11 → 第1年
                            # 年度55，年龄15 → 第5年（开始提取）
                            # 所以：保单年度 = 年龄 - 10

                            policy_year = int(age) - 10 if age else 0

                            # 提取金额
                            wd = int(wd_total.replace(',', '')) if wd_total and wd_total != '-' else 0

                            # 名义金额
                            na = int(nominal_amount.replace(',', '')) if nominal_amount and nominal_amount != '-' else 0

                            # 退保总额
                            total = int(cash_total.replace(',', '')) if cash_total and cash_total != '-' else 0

                            if policy_year not in data['cash_value']:
                                data['nominal_amount'][policy_year] = na
                                data['withdrawal'][policy_year] = wd
                                data['cash_value'][policy_year] = {'total': total}

                    # 提取完一页就检查
                    if len(data['cash_value']) >= 20:
                        print(f"第{page_num}页: 已提取{len(data['cash_value'])}年数据")
                        break

    # 显示关键年份
    print(f"\n关键年份数据:")
    for year in [1, 5, 10, 15, 20]:
        if year in data['cash_value']:
            na = data['nominal_amount'].get(year, 'N/A')
            wd = data['withdrawal'].get(year, 'N/A')
            total = data['cash_value'][year]['total']
            print(f"  第{year}年: 名义={na:,}, 提取={wd:,}, 总额={total:,}")

    return data

# 提取所有方案
all_data = {}

for scheme_name, pdf_path in pdf_files.items():
    try:
        scheme_data = extract_scheme(pdf_path, scheme_name)
        all_data[scheme_name] = scheme_data
    except Exception as e:
        print(f"❌ {scheme_name} 提取失败: {e}")
        import traceback
        traceback.print_exc()

# 保存
with open('/Users/wangboxi/Desktop/GLL_Tools_test5/all_withdrawal_schemes_official.json', 'w', encoding='utf-8') as f:
    json.dump(all_data, f, ensure_ascii=False, indent=2)

print(f"\n✅ 数据已保存到 all_withdrawal_schemes_official.json")

# 对比分析
print(f"\n{'='*70}")
print("【方案对比】")
print(f"{'='*70}\n")

for scheme_name, data in all_data.items():
    if data['withdrawal']:
        # 找第一个提取年份
        for year, amount in data['withdrawal'].items():
            if amount > 0:
                print(f"{scheme_name}:")
                print(f"  提取开始年份: 第{year}年")
                print(f"  年提取金额: {amount:,}")
                print(f"  提取比例: {amount/150000:.2%}")
                break
