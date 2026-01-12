#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
读取AXA盛利II储蓄保险PDF计划书
分析页面结构，区分不提领和提领的数据
"""

import sys
import re

def extract_pdf_with_ocr_pdf(pdf_path):
    """使用在线OCR工具提取PDF文本"""
    print("=" * 100)
    print("正在读取PDF文件...")
    print("=" * 100)

    # 由于本地没有PDF库，建议使用以下方案：
    print("\n【方案1】使用在线OCR工具")
    print("1. 访问 https://www.ilovepdf.com/zh-cn/pdf_word")
    print("2. 上传PDF文件")
    print("3. 转换后复制文本内容")

    print("\n【方案2】使用macOS预览工具")
    print("1. 打开PDF文件")
    print("2. 在预览中选择 '文件' > '导出'")
    print("3. 选择 'PDF到文本'")

    print("\n【方案3】手动提供页面样本")
    print("请您：")
    print("1. 打开PDF文件")
    print("2. 截图不提领数据页面（如第10年、第20年、第30年的数据）")
    print("3. 截图提领数据页面（如567方案的数据）")
    print("4. 保存截图，我可以分析图片内容")

    return None

def analyze_pdf_structure(text):
    """分析PDF文本结构"""
    print("\n" + "=" * 100)
    print("分析PDF结构")
    print("=" * 100)

    lines = text.split('\n')

    # 查找关键信息
    print("\n【关键信息识别】")
    print("-" * 100)

    for i, line in enumerate(lines[:50]):  # 只显示前50行
        line = line.strip()
        if len(line) > 0:
            print(f"{i+1:3d}: {line}")

    # 查找表格数据
    print("\n【查找表格数据】")
    print("-" * 100)

    table_pattern = re.compile(r'第?\d+[年\s].*\d+.*%?')
    tables = []

    for line in lines:
        if table_pattern.search(line):
            tables.append(line)

    print(f"找到 {len(tables)} 行可能的表格数据")

    for i, table in enumerate(tables[:10]):  # 显示前10个
        print(f"{i+1}. {table}")

def main():
    pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊.pdf"

    print("📄 AXA盛利II储蓄保险PDF分析工具")
    print()

    # 尝试提取PDF
    result = extract_pdf_with_ocr_pdf(pdf_path)

    if result:
        analyze_pdf_structure(result)
    else:
        print("\n" + "=" * 100)
        print("【替代方案】")
        print("=" * 100)
        print("为了更好地理解PDF结构，您可以：")
        print()
        print("1️⃣ 使用截图工具:")
        print("   - 打开PDF文件")
        print("   - 截图包含年份数据的页面")
        print("   - 发送给我分析")
        print()
        print("2️⃣ 手动输入示例数据:")
        print("   - 告诉我第10年、第20年、第30年的数据")
        print("   - 我可以据此理解数据结构")
        print()
        print("3️⃣ 提供页面描述:")
        print("   - 描述不提领页面有哪些数据")
        print("   - 描述提领页面有哪些数据")
        print("   - 我可以据此设计OCR解析逻辑")

if __name__ == "__main__":
    main()
