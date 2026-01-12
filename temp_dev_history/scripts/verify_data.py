#!/usr/bin/env python3
"""验证数据准确性"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

print("=" * 100)
print("原始PDF数据（第11页 - 提取页面）:")
print("=" * 100)

try:
    with pdfplumber.open(pdf_path) as pdf:
        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        print("\n第6-10年的原始数据:")
                        print("-" * 100)

                        year_values = str(row[0]).split('\n')[5:10]
                        premiums = str(row[1]).split('\n')[5:10] if row[1] else []
                        withdrawals = str(row[4]).split('\n')[5:10] if row[4] else []
                        cv_totals = str(row[9]).split('\n')[5:10] if row[9] else []

                        for j in range(5):
                            print(f"第{year_values[j]}年: 保费=\${premiums[j]}, 提取=\${withdrawals[j]}, 现金价值=\${cv_totals[j]}")

                        print("\n第11-15年的原始数据:")
                        print("-" * 100)

                        year_values = str(row[0]).split('\n')[10:15]
                        premiums = str(row[1]).split('\n')[10:15] if row[1] else []
                        withdrawals = str(row[4]).split('\n')[10:15] if row[4] else []
                        cv_totals = str(row[9]).split('\n')[10:15] if row[9] else []

                        for j in range(5):
                            print(f"第{year_values[j]}年: 保费=\${premiums[j]}, 提取=\${withdrawals[j]}, 现金价值=\${cv_totals[j]}")

                        break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
