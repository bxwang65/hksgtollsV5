#!/usr/bin/env python3
"""检查第10页的提取数据"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(4).pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第10页 - 提取款目")
        print("=" * 100)

        page = pdf.pages[9]  # 第10页，索引9
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            for row_idx, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if not years or not years[0].strip().isdigit():
                        continue

                    # 提取款项 列[2] + 列[3]
                    wd1 = row[2].split('\n') if row[2] and len(row) > 2 else []
                    wd2 = row[3].split('\n') if row[3] and len(row) > 3 else []

                    print(f"\n第10页第{row_idx}行（包含{len(years)}年）:")
                    print("-" * 100)

                    # 显示所有年份的提取金额
                    for i in range(len(years)):
                        year = int(years[i].strip())
                        if year < 1 or year > 138:
                            continue

                        w1_str = wd1[i].replace(',', '').strip() if i < len(wd1) else '0'
                        w2_str = wd2[i].replace(',', '').strip() if i < len(wd2) else '0'
                        w1 = int(w1_str) if w1_str and w1_str != '-' else 0
                        w2 = int(w2_str) if w2_str and w2_str != '-' else 0
                        total = w1 + w2

                        if total > 0:
                            print(f"第{year:3d}年: 提取 ${total:,} ←")
                        else:
                            print(f"第{year:3d}年: 无提取")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
