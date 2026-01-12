#!/usr/bin/env python3
"""详细分析提取页面的所有列，找到正确的现金价值列"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第11页 (提取数据) - 详细分析所有列:")
        print("=" * 100)

        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            print(f"\n表格总共有 {len(table[0])} 列")
            print("=" * 100)

            # 找到第一个数据行
            data_row = None
            for row in table:
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        data_row = row
                        break

            if data_row:
                print("\n数据行的所有列 (第1-5年的数据):")
                print("-" * 100)

                for col_idx in range(len(data_row)):
                    if data_row[col_idx] is not None:
                        values = str(data_row[col_idx]).split('\n')[:5]
                        print(f"列[{col_idx:2d}]: {values}")

                print("\n" + "=" * 100)
                print("\n根据数据特征分析:")
                print("-" * 100)

                # 分析每一列的特征
                for col_idx in range(len(data_row)):
                    if data_row[col_idx] is not None:
                        values = str(data_row[col_idx]).split('\n')[:5]

                        # 检查是否包含大额数字（可能是现金价值）
                        has_large_numbers = False
                        for v in values:
                            if v and v != '-':
                                try:
                                    if int(v.replace(',', '')) > 10000:
                                        has_large_numbers = True
                                        break
                                except:
                                    pass

                        # 检查前几年是否为0（提取前的现金价值特征）
                        early_zeros = 0
                        for v in values[:3]:
                            if v and (v == '-' or v.strip() == ''):
                                early_zeros += 1

                        if has_large_numbers:
                            print(f"列[{col_idx:2d}]: 包含大额数字")
                            if early_zeros >= 2:
                                print(f"        -> 前几年为空或'-'，可能是'提取后剩余现金价值' ⭐")
                            else:
                                print(f"        -> 前几年有数据，可能是'提取前剩余现金价值'")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
