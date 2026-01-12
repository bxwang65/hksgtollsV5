#!/usr/bin/env python3
"""
分析周大福匠心传承2尊尚版PDF
提取第2-5页的保单信息和现金价值数据
"""

import pdfplumber
import pandas as pd
from datetime import datetime

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版.pdf"

print("=" * 100)
print("周大福匠心传承2尊尚版 - PDF分析")
print("=" * 100)

try:
    with pdfplumber.open(pdf_path) as pdf:
        print(f"\n总页数: {len(pdf.pages)}\n")

        # 先查看第1页，了解保单基本信息
        print("=" * 100)
        print("第1页 - 保单基本信息")
        print("=" * 100)
        page1 = pdf.pages[0]
        text1 = page1.extract_text()
        print(text1[:2000])  # 打印前2000字符

        # 分析第2-5页
        for page_num in [1, 2, 3, 4]:  # 索引1-4对应第2-5页
            if page_num >= len(pdf.pages):
                continue

            print(f"\n{'='*100}")
            print(f"第{page_num + 1}页 - 数据提取")
            print(f"{'='*100}")

            page = pdf.pages[page_num]

            # 提取文本
            text = page.extract_text()
            print(f"\n文本内容（前1500字符）:")
            print(text[:1500])

            # 提取表格
            tables = page.extract_tables()
            print(f"\n找到 {len(tables)} 个表格")

            if tables:
                for table_idx, table in enumerate(tables):
                    print(f"\n--- 表格 {table_idx + 1} ---")
                    print(f"行数: {len(table)}, 列数: {len(table[0]) if table else 0}")

                    # 打印表格结构（前5行）
                    if table:
                        print("\n前5行数据:")
                        for row_idx, row in enumerate(table[:5]):
                            print(f"  行{row_idx}: {row}")

                        # 检查是否包含数字数据
                        has_numbers = False
                        for row in table:
                            if row:
                                for cell in row:
                                    if cell and isinstance(cell, str):
                                        # 检查是否包含货币符号或数字
                                        if any(char in cell for char in ['$', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', ',']):
                                            has_numbers = True
                                            break
                                if has_numbers:
                                    break

                        if has_numbers:
                            # 尝试转换为DataFrame
                            try:
                                df = pd.DataFrame(table[1:], columns=table[0])
                                print(f"\nDataFrame预览:")
                                print(df.head(10))

                                # 保存为CSV
                                csv_file = f"/Users/wangboxi/Desktop/GLL_Tools_test5/chowtaifook_page{page_num+1}_table{table_idx+1}.csv"
                                df.to_csv(csv_file, index=False, encoding='utf-8-sig')
                                print(f"\n✅ 已保存: {csv_file}")
                            except Exception as e:
                                print(f"\n转换为DataFrame失败: {e}")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()

print("\n" + "=" * 100)
print("分析完成")
print("=" * 100)
