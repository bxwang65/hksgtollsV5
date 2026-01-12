#!/usr/bin/env python3
"""检查所有列，不限制数量"""

import pdfplumber

pdf_path = "/Users/wangboxi/Desktop/盛利3万提取.pdf"

try:
    with pdfplumber.open(pdf_path) as pdf:
        print("=" * 100)
        print("第11页 (提取数据) - 所有列:")
        page = pdf.pages[10]
        tables = page.extract_tables()

        if tables:
            table = tables[0]

            print(f"\n表格总共有 {len(table[0])} 列")
            print("=" * 100)

            # 显示所有列表头
            print("\n所有列的表头:")
            print("-" * 100)
            for col_idx in range(len(table[0])):
                cell = table[0][col_idx]
                if cell:
                    content = str(cell).replace('\n', ' ')
                    if '总额' in content:
                        print(f"列[{col_idx:2d}]: ⭐ {content} ⭐ (含有'总额')")
                    else:
                        print(f"列[{col_idx:2d}]: {content}")
                else:
                    print(f"列[{col_idx:2d}]: [空]")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
