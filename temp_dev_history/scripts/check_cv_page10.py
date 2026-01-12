#!/usr/bin/env python3
"""检查第10页的现金价值提取"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(4).pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第10页 - 退保现金价值（列[6] + 列[7] + 列[8]）")
        print("=" * 100)

        page = pdf.pages[9]  # 第10页
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            for row_idx, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if not years or not years[0].strip().isdigit():
                        continue

                    # 退保现金价值 列[6] + 列[7] + 列[8]
                    cv_part1 = row[6].split('\n') if row[6] and len(row) > 6 else []
                    cv_part2 = row[7].split('\n') if row[7] and len(row) > 7 else []
                    cv_part3 = row[8].split('\n') if row[8] and len(row) > 8 else []

                    print(f"\n第10页第{row_idx}行（包含{len(years)}年）:")
                    print("-" * 100)

                    # 显示前15年的现金价值
                    for i in range(min(len(years), 15)):
                        year = int(years[i].strip())

                        cv1_str = cv_part1[i].replace(',', '').strip() if i < len(cv_part1) else '0'
                        cv2_str = cv_part2[i].replace(',', '').strip() if i < len(cv_part2) else '0'
                        cv3_str = cv_part3[i].replace(',', '').strip() if i < len(cv_part3) else '0'

                        cv1 = int(cv1_str) if cv1_str and cv1_str != '-' else 0
                        cv2 = int(cv2_str) if cv2_str and cv2_str != '-' else 0
                        cv3 = int(cv3_str) if cv3_str and cv3_str != '-' else 0
                        cv = cv1 + cv2 + cv3

                        print(f"第{year:3d}年: 现金价值=${cv:,}")

                    break  # 只显示第一行数据

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
