#!/usr/bin/env python3
"""测试服务器返回的PDF数据"""

import requests
import pdfplumber

# 读取PDF文件
pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(4).pdf"

with open(pdf_path, 'rb') as f:
    files = {'file': ('test.pdf', f, 'application/pdf')}
    response = requests.post('http://localhost:5001/api/parse-pdf', files=files)

    if response.status_code == 200:
        data = response.json()

        print("=" * 100)
        print("服务器返回的提取金额数据")
        print("=" * 100)

        if data.get('success'):
            print(f"\n年缴保费: ${data.get('annualPremium', 0):,}")
            print(f"总保费: ${data.get('totalPremium', 0):,}")
            print(f"提取开始年份: 第{data.get('withdrawalStartYear', 'N/A')}年")
            print(f"年提取金额: ${data.get('withdrawalAmount', 0):,}\n")

            # 检查前40年的提取金额
            print("前40年的提取金额:")
            print("-" * 100)

            for item in data.get('data', []):
                if item['year'] <= 40:
                    withdrawal = item.get('withdrawal', 0)
                    if withdrawal > 0:
                        print(f"第{item['year']:3d}年: 提取 ${withdrawal:,}")
                    else:
                        print(f"第{item['year']:3d}年: 无提取")
        else:
            print(f"错误: {data.get('error')}")
    else:
        print(f"HTTP错误: {response.status_code}")
