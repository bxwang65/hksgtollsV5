#!/usr/bin/env python3
"""验证提取的数据是否与PDF匹配"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第11页 - 列9（剩余现金价值总额）的所有数据:")
        print("=" * 100)

        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            all_data = {}

            for row in table:
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if not years or not years[0].strip().isdigit():
                        continue

                    cv_totals = row[9].split('\n') if row[9] and len(row) > 9 else []

                    # 提取年度数据
                    for i in range(len(years)):
                        try:
                            year = int(years[i].strip())
                            if year < 1 or year > 138:
                                continue

                            cv_str = cv_totals[i].replace(',', '').strip() if i < len(cv_totals) else '0'
                            cv = int(cv_str) if cv_str and cv_str != '-' else 0

                            all_data[year] = cv
                        except (ValueError, IndexError):
                            pass

            # 按年份排序并显示
            sorted_years = sorted(all_data.keys())
            print(f"\n总共提取了 {len(sorted_years)} 年的数据\n")
            print("前15年的现金价值:")
            print("-" * 100)
            for year in sorted_years[:15]:
                print(f"第{year:3d}年: ${all_data[year]:,}")

            if len(sorted_years) > 15:
                print(f"\n... (省略第{16}年到第{sorted_years[-2]-1}年) ...\n")
                print(f"最后3年的现金价值:")
                for year in sorted_years[-3:]:
                    print(f"第{year:3d}年: ${all_data[year]:,}")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
