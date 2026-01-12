#!/usr/bin/env python3
"""
检查PDF第45-47页的表格内容
"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf"

pdf = pdfplumber.open(pdf_path)

# 检查第45-47页（索引44-46）
for page_num in [44, 45, 46]:
    print(f"\n{'='*100}")
    print(f"第{page_num + 1}页:")
    print('='*100)

    page = pdf.pages[page_num]
    tables = page.extract_tables()

    print(f"找到 {len(tables)} 个表格\n")

    if tables:
        for table_idx, table in enumerate(tables):
            print(f"表格 {table_idx + 1}:")
            print(f"  行数: {len(table)}")
            print(f"  列数: {len(table[0]) if table else 0}\n")

            # 打印前3行
            if table and len(table) > 0:
                print("  前3行内容:")
                for row_idx, row in enumerate(table[:3]):
                    print(f"  第{row_idx + 1}行:")
                    for col_idx, cell in enumerate(row):
                        if cell:
                            cell_str = str(cell)[:100]  # 只显示前100字符
                            if len(cell_str) > 50:  # 如果内容太长，截断显示
                                cell_str = cell_str[:50] + "..."
                            print(f"    列{col_idx}: {cell_str}")
                    print()

pdf.close()
