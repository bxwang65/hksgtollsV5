#!/usr/bin/env python3
"""
Extract specific pages from AXA盛利II PDF to understand the format
"""

import pdfplumber
import json
import sys

pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(3).pdf"

print("=" * 120)
print("📄 AXA盛利II储蓄保险PDF格式分析")
print("=" * 120)

try:
    with pdfplumber.open(pdf_path) as pdf:
        print(f"\n✅ 成功打开PDF文件")
        print(f"总页数: {len(pdf.pages)}")
        print(f"文件大小: {337} KB")

        # Extract pages 7-9 (non-withdrawal) and 11-13 (withdrawal)
        target_pages = {
            '不提取_第7页': 6,  # 0-indexed
            '不提取_第8页': 7,
            '不提取_第9页': 8,
            '提取_第11页': 10,
            '提取_第12页': 11,
            '提取_第13页': 12,
        }

        print("\n" + "=" * 120)
        print("📊 提取关键页面")
        print("=" * 120)

        extracted_data = {}

        for page_name, page_num in target_pages.items():
            if page_num < len(pdf.pages):
                page = pdf.pages[page_num]

                print(f"\n【{page_name}】")
                print("-" * 120)

                # Extract text
                text = page.extract_text()
                print(f"文本长度: {len(text)} 字符")
                print(f"文本预览:\n{text[:500]}")

                # Extract tables
                tables = page.extract_tables()
                print(f"\n检测到 {len(tables)} 个表格")

                if tables:
                    for i, table in enumerate(tables):
                        print(f"\n表格 {i+1}:")
                        print(f"  行数: {len(table)}")
                        if table:
                            print(f"  列数: {len(table[0]) if table[0] else 0}")

                            # Show first few rows
                            print(f"  前5行数据:")
                            for row_idx, row in enumerate(table[:5]):
                                print(f"    行{row_idx+1}: {row}")

                # Save to structure
                extracted_data[page_name] = {
                    'page_number': page_num + 1,
                    'text': text,
                    'tables': tables,
                    'table_count': len(tables)
                }

        # Save to JSON
        print("\n" + "=" * 120)
        print("💾 保存提取数据")
        print("=" * 120)

        # Convert unserializable objects
        serializable_data = {}
        for key, value in extracted_data.items():
            serializable_data[key] = {
                'page_number': value['page_number'],
                'text': value['text'],
                'table_count': value['table_count'],
                'tables': value['tables']
            }

        with open('./pdf_pages_extracted.json', 'w', encoding='utf-8') as f:
            json.dump(serializable_data, f, ensure_ascii=False, indent=2)

        print("✅ 数据已保存到: pdf_pages_extracted.json")

        # Generate readable report
        print("\n" + "=" * 120)
        print("📋 生成可读报告")
        print("=" * 120)

        with open('./pdf_pages_readable.txt', 'w', encoding='utf-8') as f:
            f.write("=" * 120 + "\n")
            f.write("AXA盛利II储蓄保险PDF页面分析报告\n")
            f.write("=" * 120 + "\n\n")

            for page_name, data in extracted_data.items():
                f.write("-" * 120 + "\n")
                f.write(f"{page_name} (第{data['page_number']}页)\n")
                f.write("-" * 120 + "\n\n")

                f.write("【完整文本】\n")
                f.write(data['text'] + "\n\n")

                f.write("【表格结构】\n")
                if data['tables']:
                    for i, table in enumerate(data['tables']):
                        f.write(f"\n表格 {i+1}:\n")
                        for row_idx, row in enumerate(table):
                            f.write(f"  行{row_idx+1}: {row}\n")
                else:
                    f.write("未检测到表格\n")

                f.write("\n" + "=" * 120 + "\n\n")

        print("✅ 可读报告已保存到: pdf_pages_readable.txt")

        print("\n" + "=" * 120)
        print("🎉 提取完成！")
        print("=" * 120)

except Exception as e:
    print(f"\n❌ 错误: {e}")
    import traceback
    traceback.print_exc()
