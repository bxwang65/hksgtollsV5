#!/usr/bin/env python3
"""
正确提取PDF计划书数据
仔细理解每一列的含义
"""

import pdfplumber
import pandas as pd
import json

print("=== 📋 读取并理解安盛盛利2计划书表格 ===\n")

# 文件路径
files = {
    'no_withdrawal': '/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(无提取).pdf',
    'withdrawal_5108': '/Users/wangboxi/Desktop/盛利II儲蓄保險至尊.pdf',
    'withdrawal_567_a': '/Users/wangboxi/Desktop/盛利3万提取.pdf',
    'withdrawal_567_b': '/Users/wangboxi/Desktop/盛利6万提取.pdf'
}

def extract_tables_from_pdf(pdf_path, page_range=None):
    """从PDF提取表格"""
    print(f"\n{'='*60}")
    print(f"读取文件: {pdf_path.split('/')[-1]}")
    print(f"{'='*60}\n")

    tables_data = []

    with pdfplumber.open(pdf_path) as pdf:
        # 如果指定页码范围
        pages = pdf.pages
        if page_range:
            start, end = page_range
            pages = pdf.pages[start-1:end]

        for i, page in enumerate(pages, 1):
            tables = page.extract_tables()

            if tables:
                for j, table in enumerate(tables):
                    if table and len(table) > 0:
                        print(f"第{i}页，表格{j+1}:")
                        print(f"行数: {len(table)}, 列数: {len(table[0]) if table else 0}")

                        # 打印前几行以理解结构
                        print("\n表头和前3行数据:")
                        for row_idx, row in enumerate(table[:min(4, len(table))]):
                            print(f"  行{row_idx}: {row}")

                        tables_data.append({
                            'page': i,
                            'table_num': j+1,
                            'data': table
                        })

                        print("\n" + "-"*60 + "\n")

    return tables_data

# ===================================================================
# 1. 读取不提取版本
# ===================================================================
print("\n【第一部分：不提取版本】")
no_withdrawal_tables = extract_tables_from_pdf(files['no_withdrawal'], page_range=(7, 11))

# 2. 读取5/10/8提取版本
print("\n【第二部分：5/10/8提取版本】")
withdrawal_5108_tables = extract_tables_from_pdf(files['withdrawal_5108'], page_range=(11, 14))

# 3. 读取567提取版本（3万和6万）
print("\n【第三部分：567提取版本 - 3万】")
withdrawal_567_a_tables = extract_tables_from_pdf(files['withdrawal_567_a'])

print("\n【第三部分：567提取版本 - 6万】")
withdrawal_567_b_tables = extract_tables_from_pdf(files['withdrawal_567_b'])

# ===================================================================
# 分析表格结构
# ===================================================================
print("\n" + "="*60)
print("【表格结构分析】")
print("="*60 + "\n")

def analyze_table_structure(tables, name):
    """分析表格结构，找出列的含义"""
    print(f"\n{name}的表格结构:\n")

    if not tables:
        print("  ❌ 没有找到表格")
        return None

    # 取第一个有数据的表格
    main_table = tables[0]['data']

    # 打印表头
    if len(main_table) > 0:
        headers = main_table[0]
        print(f"  表头（{len(headers)}列）:")
        for col_idx, header in enumerate(headers):
            if header:
                print(f"    列{col_idx+1}: {header}")

    # 打印第一行数据（通常是第5年或第1年）
    if len(main_table) > 1:
        first_data_row = main_table[1]
        print(f"\n  第一行数据（通常是第5年）:")
        for col_idx, value in enumerate(first_data_row):
            if value:
                print(f"    列{col_idx+1}: {value}")

    return main_table

# 分析每种方案
no_withdrawal_structure = analyze_table_structure(no_withdrawal_tables, "不提取版本")
withdrawal_5108_structure = analyze_table_structure(withdrawal_5108_tables, "5108提取版本")
withdrawal_567_structure = analyze_table_structure(withdrawal_567_a_tables, "567提取版本")

print("\n" + "="*60)
print("【数据提取完成】")
print("="*60)
