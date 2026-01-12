#!/usr/bin/env python3
"""测试年龄提取功能"""

import pdfplumber
import re

pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(4).pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("测试从首页提取年龄")
        print("=" * 100)

        # 提取首页文本
        first_page = pdf.pages[0]
        text = first_page.extract_text()

        print("\n首页文本（前500字符）：")
        print("-" * 100)
        print(text[:500] if text else "无法提取文本")

        # 查找年龄
        if text:
            age_match = re.search(r'年[齡龄][：:\s]*([0-9]+)', text)
            if age_match:
                age = int(age_match.group(1))
                print(f"\n✅ 成功提取年龄: {age}岁")
                print(f"   匹配的完整文本: '{age_match.group(0)}'")
            else:
                print(f"\n❌ 未找到年龄信息")

                # 尝试显示更多文本来调试
                print("\n搜索 '年齡' 出现的位置：")
                for i, line in enumerate(text.split('\n')):
                    if '年齡' in line or '年龄' in line:
                        print(f"  行{i}: {line}")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
