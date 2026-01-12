#!/usr/bin/env python3
"""
直接测试PDF解析
"""

import pdfplumber
import sys

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

print(f"测试解析: {pdf_path}")
print("="*100)

try:
    with pdfplumber.open(pdf_path) as pdf:
        print(f"✅ 成功打开PDF")
        print(f"总页数: {len(pdf.pages)}")

        # 测试第7页
        page = pdf.pages[6]  # 第7页
        print(f"\n测试第7页...")

        tables = page.extract_tables()
        print(f"✅ 提取到 {len(tables)} 个表格")

        if tables:
            table = tables[0]
            print(f"✅ 表格有 {len(table)} 行")

            # 查看前几行
            print("\n前5行:")
            for i, row in enumerate(table[:5]):
                print(f"  行{i}: {row}")

        print("\n✅ PDF解析成功！")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
