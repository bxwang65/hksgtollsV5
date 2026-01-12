#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 - 完整提取567方案PDF数据（44-47页）
"""

import pdfplumber
import pandas as pd

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf"

print("正在读取PDF文件...")
pdf = pdfplumber.open(pdf_path)

print(f"PDF总页数: {len(pdf.pages)}")

# 提取44-47页（索引43-46，因为从0开始）
extraction_pages = [43, 44, 45, 46]  # 对应PDF的第44-47页

all_data = []

for page_num in extraction_pages:
    page = pdf.pages[page_num]
    print(f"\n正在处理第{page_num + 1}页...")

    # 提取表格
    tables = page.extract_tables()

    if tables:
        print(f"  找到 {len(tables)} 个表格")

        for table_idx, table in enumerate(tables):
            print(f"  表格 {table_idx + 1}:")
            print(f"    行数: {len(table)}")
            print(f"    列数: {len(table[0]) if table else 0}")

            # 打印前几行以了解结构
            if table and len(table) > 0:
                print("\n    表头:")
                for i, cell in enumerate(table[0]):
                    print(f"      列{i}: {cell}")

                # 打印前5行数据
                if len(table) > 1:
                    print("\n    前5行数据:")
                    for row in table[1:min(6, len(table))]:
                        print(f"      {row}")

pdf.close()

print("\n" + "=" * 100)
print("数据提取完成！")
