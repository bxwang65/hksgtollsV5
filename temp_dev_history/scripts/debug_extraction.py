#!/usr/bin/env python3
"""调试实际提取的数据"""

import pdfplumber
import io

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

print("=" * 100)
print("调试数据提取过程:")
print("=" * 100)

try:
    with pdfplumber.open(pdf_path) as pdf:
        # 提取第11页数据
        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            for i, row in enumerate(table):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    years = str(row[0]).split('\n')
                    if years and years[0].strip().isdigit():
                        years = str(row[0]).split('\n')
                        premiums = str(row[1]).split('\n') if row[1] else []
                        withdrawals = str(row[4]).split('\n') if row[4] else []
                        cv_totals = str(row[9]).split('\n') if row[9] else []

                        print("\n提取前10年的数据:")
                        for j in range(min(10, len(years))):
                            try:
                                year = int(years[j].strip())
                                premium = int(premiums[j].replace(',', '').strip()) if j < len(premiums) else 0
                                wd_str = withdrawals[j].replace(',', '').strip() if j < len(withdrawals) else '0'
                                withdrawal = int(wd_str) if wd_str and wd_str != '-' else 0
                                cv_str = cv_totals[j].replace(',', '').strip() if j < len(cv_totals) else '0'
                                cv = int(cv_str) if cv_str and cv_str != '-' else 0

                                print(f"第{year}年: 保费=${premium:,}, 提取=${withdrawal:,}, 现金价值=${cv:,}")
                            except (ValueError, IndexError) as e:
                                print(f"第{j}年: 错误 - {e}")

                        break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
