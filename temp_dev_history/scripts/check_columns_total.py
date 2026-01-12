#!/usr/bin/env python3
"""检查所有列，找到包含"总额"的列"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第11页 (提取数据) - 检查所有列的表头:")
        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            # 显示表头
            print("\n表头行 (查找'总额'):")
            print("-" * 100)
            for col_idx, cell in enumerate(table[0]):
                if cell:
                    content = str(cell).replace('\n', ' ')
                    # 高亮显示含有"总额"的列
                    if '总额' in content:
                        print(f"列[{col_idx:2d}]: ⭐ {content} ⭐")
                    else:
                        print(f"列[{col_idx:2d}]: {content}")

            print("\n" + "=" * 100)
            print("数据行 - 显示前5年所有列的数据:")
            print("=" * 100)

            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        # 显示所有列
                        for col_idx in range(len(row)):
                            if row[col_idx] is not None:
                                values = str(row[col_idx]).split('\n')[:5]
                                # 高亮显示含有"总额"的列
                                header = str(table[0][col_idx]).replace('\n', ' ') if col_idx < len(table[0]) else ''
                                if '总额' in header:
                                    print(f"⭐ 列[{col_idx:2d}] (含'总额'): {values}")
                                else:
                                    print(f"  列[{col_idx:2d}]: {values}")
                        break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
