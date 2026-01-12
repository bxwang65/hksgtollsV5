#!/usr/bin/env python3
"""检查第7页（不提取页面）的列结构"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第7页 (不提取数据) - 完整表格结构:")
        page = pdf.pages[6]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            # 显示表头
            print("\n表头行:")
            print("-" * 100)
            for col_idx, cell in enumerate(table[0]):
                if cell:
                    content = str(cell).replace('\n', ' ')
                    print(f"列[{col_idx:2d}]: {content}")

            # 显示数据
            print("\n" + "=" * 100)
            print("数据行 - 显示所有列的前5年数据:")
            print("=" * 100)

            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        print(f"\n找到数据行 {i}:")
                        print("-" * 100)

                        # 显示所有列
                        for col_idx in range(len(row)):
                            if row[col_idx] is not None:
                                values = str(row[col_idx]).split('\n')[:5]
                                print(f"列[{col_idx:2d}]: {values}")

                        break

            print("\n" + "=" * 100)
            print("第6-10年数据 (验证现金价值列):")
            print("=" * 100)

            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        year_values = str(row[0]).split('\n')[5:10]

                        # 检查列5和列9
                        for col_idx in [5, 9]:
                            if col_idx < len(row) and row[col_idx]:
                                values = str(row[col_idx]).split('\n')[5:10]
                                print(f"列[{col_idx}] 现金价值: {values}")

                        break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
