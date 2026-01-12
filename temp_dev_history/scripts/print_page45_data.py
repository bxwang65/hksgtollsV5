#!/usr/bin/env python3
"""
打印第45页的数据行
"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf"

pdf = pdfplumber.open(pdf_path)

# 第45页（索引44）
page = pdf.pages[44]
tables = page.extract_tables()

if tables and len(tables) > 0:
    table = tables[0]
    print(f"第45页表格总行数: {len(table)}\n")

    # 跳过前2行表头，打印前8行数据
    print("数据行（跳过前2行表头）:")
    for row_idx, row in enumerate(table[2:8]):  # 只看前6行数据
        print(f"\n第{row_idx + 3}行:")
        for col_idx, cell in enumerate(row):
            if cell:
                cell_str = str(cell)[:200]
                print(f"  列{col_idx}: {cell_str}")

pdf.close()
