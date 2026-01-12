#!/usr/bin/env python3
"""
提取AXA盛利II PDF所有页面，验证格式一致性
"""

import pdfplumber
import json

pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(3).pdf"

print("=" * 120)
print("📄 提取所有页面并分析格式")
print("=" * 120)

with pdfplumber.open(pdf_path) as pdf:
    print(f"\n总页数: {len(pdf.pages)}")

    analysis = {}

    for page_num, page in enumerate(pdf.pages, 1):
        print(f"\n【第{page_num}页】")
        print("-" * 120)

        # 提取文本
        text = page.extract_text() or ""

        # 识别页面类型
        page_type = "未知"
        if "沒有行使保單選項" in text or "(續)" in text:
            if "提取款項" in text:
                page_type = "提取数据"
            else:
                page_type = "不提取数据"
        elif "補充說明摘要" in text and "沒有行使保單選項" not in text:
            page_type = "提取数据（起始）"
        elif "盛X II 儲蓄保險" in text and page_num < 5:
            page_type = "封面/说明"

        # 提取表格
        tables = page.extract_tables()

        # 显示关键信息
        print(f"页面类型: {page_type}")
        print(f"文本长度: {len(text)}")
        print(f"表格数量: {len(tables)}")

        # 如果是提取数据页，尝试识别方案
        if "提取" in page_type:
            # 查找提取金额
            if "50,000" in text:
                print("✓ 发现提取金额: 50,000")
            if "24,500" in text:
                print("✓ 发现提取金额: 24,500 (7%)")

            # 尝试从表格中提取信息
            if tables and len(tables) > 0:
                table = tables[0]
                if len(table) > 3:
                    # 查看前几行
                    print("\n表头预览:")
                    for i, row in enumerate(table[:3]):
                        if row:
                            print(f"  行{i+1}: {[str(cell)[:30] if cell else '' for cell in row[:5]]}")

        # 保存分析
        analysis[page_num] = {
            "page": page_num,
            "type": page_type,
            "text_length": len(text),
            "table_count": len(tables),
            "has_withdrawal": "提取款項" in text,
            "has_non_withdrawal": "沒有行使保單選項" in text
        }

    # 保存分析
    with open('./all_pages_analysis.json', 'w', encoding='utf-8') as f:
        json.dump(analysis, f, ensure_ascii=False, indent=2)

    print("\n" + "=" * 120)
    print("📊 页面类型统计")
    print("=" * 120)

    type_count = {}
    for page_data in analysis.values():
        t = page_data['type']
        type_count[t] = type_count.get(t, 0) + 1

    for page_type, count in sorted(type_count.items()):
        print(f"{page_type}: {count}页")

    print("\n" + "=" * 120)
    print("💾 详细分析已保存: all_pages_analysis.json")
    print("=" * 120)
