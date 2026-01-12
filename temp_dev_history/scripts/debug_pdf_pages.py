#!/usr/bin/env python3
"""调试：查看提取页面的表格结构"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(4).pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("检查第10-12页的表格结构")
        print("=" * 100)

        for page_idx in [9, 10, 11]:  # 第10,11,12页
            if page_idx >= len(pdf.pages):
                continue

            print(f"\n{'='*100}")
            print(f"第{page_idx + 1}页")
            print(f"{'='*100}")

            page = pdf.pages[page_idx]
            tables = page.extract_tables()

            if not tables:
                print(f"  ❌ 没有找到表格")
                continue

            table = tables[0]
            print(f"  ✅ 找到表格，共{len(table)}行")

            for row_idx, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str):
                    print(f"\n  第{row_idx}行:")
                    print(f"    列[0]类型: {type(row[0])}")
                    print(f"    列[0]长度: {len(row[0]) if row[0] else 0}")
                    if isinstance(row[0], str) and '\n' in row[0]:
                        years = row[0].split('\n')
                        print(f"    列[0]包含{len(years)}个年份")
                        print(f"    第一个年份: {years[0] if years else 'N/A'}")
                        print(f"    最后一个年份: {years[-1] if years else 'N/A'}")
                        if years and years[0].strip().isdigit():
                            print(f"    ✅ 这是数据行（包含多年份）")
                        else:
                            print(f"    ⚠️ 这是标题行")
                    else:
                        print(f"    内容: {row[0][:50] if row[0] else 'empty'}...")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
