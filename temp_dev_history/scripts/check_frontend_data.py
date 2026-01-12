#!/usr/bin/env python3
"""测试前端数据接收"""

import requests
import json

pdf_path = "/Users/wangboxi/Desktop/盛利II儲蓄保險至尊(4).pdf"

try:
    with open(pdf_path, 'rb') as f:
        files = {'file': ('test.pdf', f, 'application/pdf')}
        response = requests.post('http://localhost:5001/api/parse-pdf', files=files)

        if response.status_code == 200:
            result = response.json()

            print("=" * 100)
            print("完整的API响应数据")
            print("=" * 100)

            # 打印所有关键字段
            print(f"\nsuccess: {result.get('success')}")
            print(f"product: {result.get('product')}")
            print(f"currency: {result.get('currency')}")
            print(f"annualPremium: {result.get('annualPremium')}")
            print(f"totalPremium: {result.get('totalPremium')}")
            print(f"insuredAge: {result.get('insuredAge')}")
            print(f"withdrawalStartYear: {result.get('withdrawalStartYear')}")
            print(f"withdrawalAmount: {result.get('withdrawalAmount')}")
            print(f"scheme: {result.get('scheme')}")
            print(f"schemeDescription: {result.get('schemeDescription')}")

            # 检查数据数组
            if 'data' in result and result['data']:
                data = result['data']
                print(f"\ndata数组长度: {len(data)}")

                # 显示前3年和最后1年的完整数据
                print("\n前3年的完整数据:")
                print("-" * 100)
                for item in data[:3]:
                    print(f"第{item['year']}年: age={item.get('age')}, premium=${item.get('premium', 0):,}, withdrawal=${item.get('withdrawal', 0):,}, cashValue=${item.get('cashValue', 0):,}")

                print("\n最后1年的完整数据:")
                print("-" * 100)
                last_item = data[-1]
                print(f"第{last_item['year']}年: age={last_item.get('age')}, premium=${last_item.get('premium', 0):,}, withdrawal=${last_item.get('withdrawal', 0):,}, cashValue=${last_item.get('cashValue', 0):,}")
            else:
                print("\n⚠️ data数组为空")

        else:
            print(f"❌ HTTP错误: {response.status_code}")
            print(response.text)

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
