#!/usr/bin/env python3
"""查看第6-15年的提取数据"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第11页 (提取数据) - 第6-15年的数据:")
        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        print(f"\n数据行 {i}:")
                        print("-" * 100)

                        # 获取第6-15年
                        year_values = str(row[0]).split('\n')[5:15]  # 第6-15年
                        print(f"年份: {year_values}")

                        # 显示列[2]、[3]、[4]的对应数据
                        for col_idx in [2, 3, 4, 5, 6, 9]:
                            if row[col_idx]:
                                values = str(row[col_idx]).split('\n')[5:15]
                                print(f"列[{col_idx}]: {values}")

                        break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
