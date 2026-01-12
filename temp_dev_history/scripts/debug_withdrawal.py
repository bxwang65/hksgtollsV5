#!/usr/bin/env python3
"""Debug withdrawal data"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        # Check pages 11-16 (indices 10-15)
        for page_num in [10, 11, 12, 13, 14, 15]:
            if page_num >= len(pdf.pages):
                break

            print(f"\n{'='*100}")
            print(f"第{page_num+1}页 (索引{page_num}):")
            page = pdf.pages[page_num]
            tables = page.extract_tables()

            if not tables:
                print("  没有表格")
                continue

            table = tables[0]
            print(f"  表格行数: {len(table)}")

            # Show all rows
            for i, row in enumerate(table):
                if row and row[0] and len(str(row[0])) > 50 and '\n' in str(row[0]):
                    print(f"\n  行 {i} - 找到合并单元格")
                    print(f"    列[0] 前5年: {str(row[0]).split(chr(10))[:5]}")

                    # Check columns 3-6 for withdrawal data
                    for col_idx in [3, 4, 5, 6]:
                        if col_idx < len(row) and row[col_idx]:
                            content = str(row[col_idx])
                            print(f"    列[{col_idx}] 前100字符: {content[:100]}")
                            if '\n' in content:
                                values = content.split('\n')
                                print(f"      -> 分割后 {len(values)} 项")
                                print(f"      -> 前10项: {values[:10]}")

                    break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
