#!/usr/bin/env python3
"""Debug PDF to see table structure"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

print(f"Debug: {pdf_path}")
print("="*100)

try:
    with pdfplumber.open(pdf_path) as pdf:
        # Check page 7 (index 6)
        print("第7页 (索引6):")
        page = pdf.pages[6]
        tables = page.extract_tables()

        if tables:
            table = tables[0]
            print(f"✅ 表格行数: {len(table)}\n")

            # Show all rows
            for i, row in enumerate(table):
                print(f"\n--- 行 {i} ---")
                if row and row[0]:
                    print(f"列[0] 长度: {len(str(row[0]))} 字符")
                    if len(str(row[0])) > 100:
                        print(f"列[0] 前150字符: {str(row[0])[:150]}")
                        # Check if it has merged cells (newline characters)
                        if '\n' in str(row[0]):
                            years = str(row[0]).split('\n')
                            print(f"  -> 分割后 {len(years)} 项")
                            print(f"  -> 前3项: {years[:3]}")
                    else:
                        print(f"列[0]: {row[0]}")
                else:
                    print(f"列[0]: None or empty")

                if row and len(row) > 1 and row[1]:
                    print(f"列[1] 前150字符: {str(row[1])[:150]}")
                    if '\n' in str(row[1]):
                        premiums = str(row[1]).split('\n')
                        print(f"  -> 分割后 {len(premiums)} 项")
                        print(f"  -> 前5项: {premiums[:5]}")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
