#!/usr/bin/env python3
"""Debug cash value extraction"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        # Page 7 (non-withdrawal)
        print("=" * 100)
        print("第7页 (不提取数据):")
        page = pdf.pages[6]
        tables = page.extract_tables()

        if tables:
            table = tables[0]
            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        print(f"行 {i} - 数据行")
                        print(f"  年份前5项: {years[:5]}")

                        if len(row) > 5 and row[5]:
                            cv_totals = str(row[5]).split('\n')
                            print(f"  现金价值(列5)前5项: {cv_totals[:5]}")
                        break

        # Page 11 (withdrawal)
        print("\n" + "=" * 100)
        print("第11页 (提取数据):")
        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]
            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        print(f"行 {i} - 数据行")
                        print(f"  年份前5项: {years[:5]}")

                        if len(row) > 3 and row[3]:
                            withdrawals = str(row[3]).split('\n')
                            print(f"  提取(列3)前10项: {withdrawals[:10]}")

                        if len(row) > 5 and row[5]:
                            cv_totals = str(row[5]).split('\n')
                            print(f"  现金价值(列5)前5项: {cv_totals[:5]}")
                        break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
