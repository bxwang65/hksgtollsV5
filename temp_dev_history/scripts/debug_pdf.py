#!/usr/bin/env python3
"""Debug PDF to see table structure"""

import pdfplumber
import io

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

print(f"Debug: {pdf_path}")
print("="*100)

try:
    with pdfplumber.open(pdf_path) as pdf:
        print(f"✅ 总页数: {len(pdf.pages)}\n")

        # Check page 7 (index 6)
        print("第7页 (索引6):")
        page = pdf.pages[6]
        tables = page.extract_tables()

        if tables:
            table = tables[0]
            print(f"✅ 表格行数: {len(table)}\n")

            # Look for rows with merged cells
            for i, row in enumerate(table[:10]):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    print(f"\n行 {i} (有合并单元格):")
                    print(f"  [0] 年份: {row[0][:100]}...")
                    if row[1]:
                        print(f"  [1] 保费: {row[1][:100]}...")
                    if row[5]:
                        print(f"  [5] 现金价值: {row[5][:100]}...")

                    # Split to see individual values
                    years = row[0].split('\n')
                    premiums = row[1].split('\n') if row[1] else []
                    cv_totals = row[5].split('\n') if row[5] else []

                    print(f"\n  年份个数: {len(years)}")
                    print(f"  保费个数: {len(premiums)}")
                    print(f"  现金价值个数: {len(cv_totals)}")

                    if len(years) > 0:
                        print(f"\n  前5年数据:")
                        for j in range(min(5, len(years))):
                            print(f"    第{j+1}项: Year={years[j] if j < len(years) else 'N/A'}, Premium={premiums[j] if j < len(premiums) else 'N/A'}")

                    break

        # Check page 11 (index 10) for withdrawal data
        print("\n" + "="*100)
        print("第11页 (索引10) - 提取数据:")
        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]
            print(f"✅ 表格行数: {len(table)}\n")

            # Look for rows with merged cells
            for i, row in enumerate(table[:10]):
                if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                    print(f"\n行 {i} (有合并单元格):")
                    if row[4]:
                        print(f"  [4] 提取: {row[4][:200]}...")

                    # Split to see individual values
                    withdrawals = row[4].split('\n') if row[4] else []

                    print(f"\n  提取个数: {len(withdrawals)}")
                    print(f"  前10项提取数据:")
                    for j in range(min(10, len(withdrawals))):
                        w = withdrawals[j]
                        if w:
                            w_clean = w.replace(',', '').strip()
                            print(f"    第{j+1}项: '{w}' -> cleaned='{w_clean}' -> is_digit={w_clean.isdigit() if w_clean else False} -> value={int(w_clean) if w_clean and w_clean.isdigit() else 'N/A'}")

                    break

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
