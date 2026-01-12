#!/usr/bin/env python3
"""
谨慎提取新的提取计划书数据
先理解表格结构，再提取数据
"""

import pdfplumber
import json

print("=== 🔍 仔细检查新的提取计划书 ===\n")

pdf_files = {
    '557': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊557.pdf',
    '51512': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 51512.pdf',
    '52016': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 52016.pdf',
    '566': '/Users/wangboxi/Downloads/安S盛L2储蓄保险计划-至尊 566.pdf'
}

# 先检查第一个文件（557提取）
print("="*70)
print("【第一步：检查557提取计划书】")
print("="*70)

with pdfplumber.open(pdf_files['557']) as pdf:
    print(f"总页数: {len(pdf.pages)}\n")

    # 查找包含"提取"或"退保"的页面
    for page_num in range(1, min(15, len(pdf.pages) + 1)):
        page = pdf.pages[page_num - 1]
        tables = page.extract_tables()

        if tables:
            print(f"\n第{page_num}页: {len(tables)}个表格")

            for i, table in enumerate(tables):
                print(f"\n  表格{i+1}: {len(table)}行 × {len(table[0]) if table else 0}列")

                # 打印表头（前3行）
                print(f"  表头和前3行:")
                for row_idx in range(min(4, len(table))):
                    row = table[row_idx]
                    if row and any(row):
                        # 显示每一列的前50个字符
                        cols_info = []
                        for col_idx, cell in enumerate(row[:10]):  # 只看前10列
                            if cell:
                                cell_str = str(cell).replace('\n', ' ')[:50]
                                cols_info.append(f"列{col_idx}: {cell_str}")
                        if cols_info:
                            print(f"    行{row_idx}: " + " | ".join(cols_info))

                # 如果是10列以上的表格，可能是提取数据表
                if table and len(table[0]) >= 10:
                    print(f"    ⭐ 可能是提取数据表（{len(table[0])}列）")

                    # 显示完整表头（行0）
                    if len(table) > 0:
                        headers = table[0]
                        print(f"\n    完整表头（{len(headers)}列）:")
                        for col_idx, header in enumerate(headers):
                            if header:
                                print(f"      列{col_idx}: {header}")

print("\n" + "="*70)
print("【第二步：理解列含义】")
print("="*70)

print("""
基于之前提取567、5108的经验，提取版本表格通常有10列：
  列0: 保单年度
  列1: 已缴保费总额
  列2-4: 提取款项
    列2: 保证金额(1)
    列3: 非保证金额(2)
    列4: 总额(1)+(2)
  列5: 提取款项后之名义金额 ← 重要！
  列6-9: 退保发还金额
    列6: 保证现金价值(3)
    列7: 保额增值红利(4)
    列8: 终期红利(5)
    列9: 总额(3)+(4)+(5) ← 最重要！退保发还金额总额
  列10: 其他（可能是身故赔偿等）

关键数据：
  ✓ 列5: 名义金额
  ✓ 列4: 提取款项总额
  ✓ 列9: 退保发还金额总额
""")

print("\n" + "="*70)
print("【第三步：提取557数据】")
print("="*70)

# 提取557的数据
with pdfplumber.open(pdf_files['557']) as pdf:
    data_557 = {
        'nominal_amount': {},
        'withdrawal': {},
        'cash_value': {}
    }

    # 通常提取数据在第7-13页
    for page_num in range(7, 14):
        page = pdf.pages[page_num - 1]
        tables = page.extract_tables()

        if tables and len(tables) > 0:
            table = tables[0]

            # 检查是否有10列
            if len(table) >= 4 and len(table[0]) >= 10:
                print(f"\n第{page_num}页: 找到10列表格")

                # 行3通常是数据行
                if len(table) >= 4:
                    years_str = table[3][0] if table[3][0] else ''
                    withdrawal_total_str = table[3][4] if len(table[3]) > 4 else ''
                    nominal_amount_str = table[3][5] if len(table[3]) > 5 else ''
                    cash_total_str = table[3][9] if len(table[3]) > 9 else ''

                    if years_str and '\n' in years_str:
                        print(f"  年份字符串包含{len(years_str.split('\n'))}个数据")

                        # 打印前5个年份，看看是否正确
                        years = years_str.split('\n')[:5]
                        print(f"  前5个年份: {years}")

                        # 打印对应的提取金额和名义金额
                        if withdrawal_total_str:
                            withdrawals = withdrawal_total_str.split('\n')[:5]
                            print(f"  前5个提取: {withdrawals}")

                        if nominal_amount_str:
                            nominal_amounts = nominal_amount_str.split('\n')[:5]
                            print(f"  前5个名义金额: {nominal_amounts}")

                        if cash_total_str:
                            cash_totals = cash_total_str.split('\n')[:5]
                            print(f"  前5个退保总额: {cash_totals}")

                        # 如果数据看起来正确，继续提取全部
                        if len(years) > 10:  # 至少有10个数据点
                            print(f"  ✓ 数据充足，开始提取全部数据...")

                            years_all = years_str.split('\n')
                            withdrawals_all = withdrawal_total_str.split('\n')
                            nominal_all = nominal_amount_str.split('\n')
                            cash_all = cash_total_str.split('\n')

                            for i, year_str in enumerate(years_all):
                                try:
                                    year = int(year_str.strip())
                                    if year not in data_557['cash_value']:
                                        # 名义金额
                                        na = int(nominal_all[i].replace(',', '')) if i < len(nominal_all) and nominal_all[i] != '-' else 0
                                        data_557['nominal_amount'][year] = na

                                        # 提取金额
                                        wd = int(withdrawals_all[i].replace(',', '')) if i < len(withdrawals_all) and withdrawals_all[i] != '-' else 0
                                        data_557['withdrawal'][year] = wd

                                        # 退保总额
                                        total = int(cash_all[i].replace(',', '')) if i < len(cash_all) and cash_all[i] != '-' else 0
                                        data_557['cash_value'][year] = {'total': total}
                                except:
                                    pass

                            print(f"  ✓ 提取完成: {len(data_557['cash_value'])}年数据")
                            break

    # 显示提取的关键数据
    print("\n557提取 - 关键年份验证:")
    for year in [5, 6, 7, 10]:
        if year in data_557['cash_value']:
            na = data_557['nominal_amount'].get(year, 'N/A')
            wd = data_557['withdrawal'].get(year, 'N/A')
            total = data_557['cash_value'][year]['total']
            print(f"  第{year}年: 名义={na}, 提取={wd}, 总额={total:,}")

print("\n✅ 557提取检查完成")
