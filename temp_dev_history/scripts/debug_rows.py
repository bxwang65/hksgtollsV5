#!/usr/bin/env python3
"""Debug which row matches the criteria"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[6]
        tables = page.extract_tables()

        if tables:
            table = tables[0]
            print(f"表格行数: {len(table)}\n")

            # Check which rows match the criteria
            for i, row in enumerate(table):
                has_newline = row and row[0] and isinstance(row[0], str) and '\n' in row[0]
                has_numeric = False

                if has_newline:
                    # Check if it contains numeric years
                    parts = str(row[0]).split('\n')
                    if parts and parts[0].strip().isdigit():
                        has_numeric = True

                print(f"行 {i}: has_newline={has_newline}, has_numeric_first={has_numeric}")

                if has_newline:
                    if has_numeric:
                        print(f"  -> This row has numeric years, would extract data")
                        print(f"  -> First 3 years: {str(row[0]).split(chr(10))[:3]}")
                        if row[1]:
                            print(f"  -> First 3 premiums: {str(row[1]).split(chr(10))[:3]}")
                    else:
                        print(f"  -> This is the header row, should skip")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
