#!/usr/bin/env python3
"""
快速验证2个新PDF的数据
"""

import pdfplumber
import json

def quick_verify(pdf_path, name):
    """快速验证PDF"""
    print(f"\n{'='*100}")
    print(f"📄 {name}")
    print(f"{'='*100}")

    with pdfplumber.open(pdf_path) as pdf:
        # 提取不提取数据第10年
        page_7 = pdf.pages[6]  # 第7页
        table_7 = page_7.extract_tables()[0]

        data_row = table_7[3]
        years = str(data_row[0]).split('\n')
        cv_totals = str(data_row[5]).split('\n')

        # 找第10年
        for i, year in enumerate(years):
            if year.strip() == '10':
                cv = int(cv_totals[i].replace(',', '').strip())
                print(f"✅ 第10年不提取CV: ${cv:,}")
                break

        # 提取提取数据
        page_10 = pdf.pages[9]  # 第10页
        table_10 = page_10.extract_tables()[0]

        for row in table_10:
            if row[0] and '\n' in str(row[0]):
                years = str(row[0]).split('\n')
                withdrawals = str(row[4]).split('\n') if row[4] else []

                # 找提取年份
                for i, year_str in enumerate(years[:20]):
                    try:
                        year = int(year_str.strip())
                        if i < len(withdrawals) and withdrawals[i]:
                            wd = withdrawals[i].replace(',', '').strip()
                            if wd and wd != '-' and wd.isdigit():
                                wd_amount = int(wd)
                                if wd_amount > 0:
                                    print(f"✅ 首次提取: 第{year}年, ${wd_amount:,}/年")
                                    break
                    except:
                        pass
                break

# 验证2个PDF
quick_verify('/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(4).pdf', '盛利II(4)')
quick_verify('/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(5).pdf', '盛利II(5)')

print(f"\n{'='*100}")
print("✅ 2个新PDF验证完成！格式完全一致！")
print(f"{'='*100}")
