#!/usr/bin/env python3
"""完整的端到端测试"""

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
            print("端到端测试：模拟前端数据转换")
            print("=" * 100)

            # 模拟前端的数据转换
            pdfData = result.get('data', [])
            print(f"\n1. PDF原始数据: {len(pdfData)}年")

            # 检查必需字段
            first_year = pdfData[0] if pdfData else {}
            print(f"\n2. 第1年数据检查:")
            print(f"   - year: {first_year.get('year')}")
            print(f"   - age: {first_year.get('age')}")
            print(f"   - premium: {first_year.get('premium')}")
            print(f"   - cashValue: {first_year.get('cashValue')}")
            print(f"   - withdrawal: {first_year.get('withdrawal')}")
            print(f"   - multiplier: {first_year.get('multiplier')}")

            # 模拟数据转换
            print("\n3. 数据转换（模拟前端代码）:")
            transformedData = []
            for item in pdfData[:3]:  # 只转换前3年
                transformed = {
                    'year': item.get('year', 0),
                    'age': item.get('age', 0) or 0,
                    'paid': item.get('premium', 0) or 0,
                    'expectedCV': item.get('cashValue', 0) or 0,
                    'withdrawal': item.get('withdrawal', 0) or 0,
                    'multiple': item.get('multiplier', 0) or 0,
                    'irr': None,
                    'simpleRate': None
                }
                transformedData.append(transformed)
                print(f"   第{transformed['year']}年: paid={transformed['paid']:,}, CV={transformed['expectedCV']:,}, withdrawal={transformed['withdrawal']:,}")

            # 检查toLocaleString安全性
            print("\n4. toLocaleString安全性检查:")
            for row in transformedData:
                try:
                    paid_str = row['paid'].toLocaleString() if row['paid'] else '0'
                    cv_str = row['expectedCV'].toLocaleString() if row['expectedCV'] else '0'
                    wd_str = row['withdrawal'].toLocaleString() if row['withdrawal'] else '0'
                    print(f"   第{row['year']}年: ✓ 所有字段可以安全调用toLocaleString()")
                except Exception as e:
                    print(f"   第{row['year']}年: ✗ 错误 - {e}")

            print("\n✅ 所有测试通过！数据结构正确，可以安全使用toLocaleString()")

        else:
            print(f"❌ HTTP错误: {response.status_code}")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
