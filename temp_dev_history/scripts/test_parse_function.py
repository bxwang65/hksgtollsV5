#!/usr/bin/env python3
"""直接测试解析函数"""

import sys
import pdfplumber
import io

# 导入解析函数
sys.path.insert(0, '/Users/wangboxi/Desktop/GLL_Tools_test5')

pdf_path = '/Users/wangboxi/Desktop/盛利3万提取.pdf'

print("=" * 100)
print("直接测试解析函数:")
print("=" * 100)

try:
    # 读取PDF文件到内存
    with open(pdf_path, 'rb') as f:
        pdf_bytes = f.read()

    pdf_file = io.BytesIO(pdf_bytes)

    # 调用解析函数
    from axa_pdf_server import parse_axa_pdf_from_memory
    result = parse_axa_pdf_from_memory(pdf_file)

    if result.get('success'):
        print(f"\n✅ 解析成功!")
        print(f"年缴保费: ${result.get('annualPremium', 0):,}")
        print(f"总保费: ${result.get('totalPremium', 0):,}")
        print(f"提取方案: {result.get('scheme')}")
        print(f"提取金额: ${result.get('withdrawalAmount', 0):,}/年")
        print(f"\n前10年现金价值:")
        for d in result.get('data', [])[:10]:
            print(f"  第{d['year']}年: ${d['cashValue']:,}")
    else:
        print(f"\n❌ 解析失败: {result.get('error')}")

except Exception as e:
    print(f"❌ 错误: {e}")
    import traceback
    traceback.print_exc()
