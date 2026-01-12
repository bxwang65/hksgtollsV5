#!/usr/bin/env python3
"""Debug all columns on withdrawal page"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第11页 (提取数据) - 所有列:")
        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            # First, show header row
            print("\n表头 (行0):")
            for col_idx, cell in enumerate(table[0]):
                if cell:
                    print(f"  列[{col_idx}]: {str(cell)[:100]}")

            # Then show data row
            print("\n数据 (行3) - 前10年的数据:")
            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        print(f"\n找到数据行 {i}:")

                        # Show first 10 columns
                        for col_idx in range(min(10, len(row))):
                            if row[col_idx]:
                                content = str(row[col_idx]).split('\n')[:10]
                                print(f"  列[{col_idx}]: {content}")
                        break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
