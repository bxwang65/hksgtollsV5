#!/usr/bin/env python3
"""
友邦寰宇盈活 PDF数据提取脚本
提取不提领和提领方案的数据
"""

import pdfplumber
import json
import re
from datetime import datetime

class AIADataExtractor:
    def __init__(self, pdf_path):
        self.pdf_path = pdf_path
        self.data = []

    def extract_non_withdrawal(self):
        """
        提取不提领方案数据
        PDF页面: 第12-14页（索引11-13）
        使用文本模式提取，因为表格识别有问题
        """
        print("开始提取不提领方案数据...")

        with pdfplumber.open(self.pdf_path) as pdf:
            # 第12-14页（索引11-13）
            for page_idx in [11, 12, 13]:
                page = pdf.pages[page_idx]

                # 使用文本提取
                text = page.extract_text()
                lines = text.split('\n')

                for line in lines:
                    # 跳过表头行
                    if not line.strip() or '年龄' in line or '保单' in line or '缴付' in line or '终结' in line or '(A)' in line:
                        continue

                    # 尝试解析数据行
                    parts = line.split()

                    if len(parts) >= 7:
                        try:
                            age = int(parts[0])
                            year = int(parts[1])
                            total_premium = int(parts[2].replace(',', ''))

                            # 找到现金价值（第7列，索引6）
                            cash_value_str = parts[6].replace(',', '')
                            cash_value = int(cash_value_str)

                            # 验证数据有效性
                            if year > 0 and year not in [d['year'] for d in self.data]:
                                self.data.append({
                                    'age': age,
                                    'year': year,
                                    'total_premium': total_premium,
                                    'cash_value': cash_value
                                })
                                print(f"✅ 第{year}年: 年龄={age}, 保费={total_premium:,}, 现金价值={cash_value:,}")

                        except (ValueError, TypeError, IndexError) as e:
                            continue

        # 按年份排序
        self.data.sort(key=lambda x: x['year'])

        print(f"\n✅ 不提领方案提取完成: 共{len(self.data)}年数据")
        return self.data

    def extract_withdrawal(self):
        """
        提取提领方案数据
        PDF页面: 第17-22页（索引16-21）
        PDF路径: files/aia_withdrawal.pdf
        """
        print("开始提取提领方案数据...")

        withdrawal_pdf_path = "files/aia_withdrawal.pdf"

        try:
            with pdfplumber.open(withdrawal_pdf_path) as pdf:
                # 第17-22页（索引16-21）
                for page_idx in [16, 17, 18, 19, 20, 21]:
                    page = pdf.pages[page_idx]

                    # 使用文本提取
                    text = page.extract_text()
                    lines = text.split('\n')

                    for line in lines:
                        # 跳过表头行
                        if not line.strip() or '年龄' in line or '保单' in line or '缴付' in line or '(A)' in line:
                            continue

                        # 尝试解析数据行
                        parts = line.split()

                        if len(parts) >= 9:
                            try:
                                age = int(parts[0])
                                year = int(parts[1])
                                total_premium = int(parts[2].replace(',', ''))

                                # 提取金额（第4列，索引3）
                                withdrawal_amount = int(parts[3].replace(',', ''))

                                # 现金价值（第9列，索引8）
                                cash_value_str = parts[8].replace(',', '')
                                cash_value = int(cash_value_str)

                                # 验证数据有效性
                                if year > 0 and year not in [d['year'] for d in self.data]:
                                    self.data.append({
                                        'age': age,
                                        'year': year,
                                        'total_premium': total_premium,
                                        'withdrawal_amount': withdrawal_amount,
                                        'cash_value': cash_value
                                    })
                                    print(f"✅ 第{year}年: 年龄={age}, 保费={total_premium:,}, 提取={withdrawal_amount:,}, 现金价值={cash_value:,}")

                            except (ValueError, TypeError, IndexError) as e:
                                continue

            # 按年份排序
            self.data.sort(key=lambda x: x['year'])

            print(f"\n✅ 提领方案提取完成: 共{len(self.data)}年数据")
            return self.data

        except FileNotFoundError:
            print(f"❌ 错误: 找不到提领PDF文件 {withdrawal_pdf_path}")
            return []
        except Exception as e:
            print(f"❌ 提取失败: {e}")
            return []

    def save_to_json(self, output_path):
        """保存数据到JSON文件"""
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(self.data, f, ensure_ascii=False, indent=2)
        print(f"✅ 数据已保存到: {output_path}")

    def save_to_js(self, output_path, variable_name='aiaOfficialData'):
        """保存数据到JS文件"""
        js_content = f"const {variable_name} = {json.dumps(self.data, ensure_ascii=False, indent=2)};\n\nexport default {variable_name};"

        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(js_content)
        print(f"✅ 数据已保存到: {output_path}")

    def print_summary(self):
        """打印数据摘要"""
        if not self.data:
            print("⚠️  无数据可显示")
            return

        print("\n=== 数据摘要 ===")
        print(f"总年数: {len(self.data)}")

        if len(self.data) > 0:
            first = self.data[0]
            last = self.data[-1]

            print(f"第1年: 年龄={first['age']}, 保费={first['total_premium']}, 现金价值={first['cash_value']}")
            print(f"第{last['year']}年: 年龄={last['age']}, 保费={last['total_premium']}, 现金价值={last['cash_value']}")

            # 计算回本年份
            for row in self.data:
                if row['cash_value'] >= row['total_premium']:
                    print(f"回本年份: 第{row['year']}年")
                    break


def main():
    print("=" * 80)
    print("友邦寰宇盈活 PDF数据提取工具")
    print("=" * 80)

    # 提取不提领方案
    print("\n【1/2】提取不提领方案...")
    pdf_path = "files/aia_none.pdf"
    extractor_none = AIADataExtractor(pdf_path)
    data_none = extractor_none.extract_non_withdrawal()

    if data_none:
        extractor_none.print_summary()
        base_dir = "products/aia"
        extractor_none.save_to_json(f"{base_dir}/aia_none_raw.json")
        extractor_none.save_to_js(f"{base_dir}/js/aia_none_data.js")

    # 提取提领方案
    print("\n" + "=" * 80)
    print("\n【2/2】提取提领方案...")
    extractor_wd = AIADataExtractor("")  # 路径在函数内部指定
    data_wd = extractor_wd.extract_withdrawal()

    if data_wd:
        base_dir = "products/aia"
        extractor_wd.save_to_json(f"{base_dir}/aia_withdrawal_raw.json")
        extractor_wd.save_to_js(f"{base_dir}/js/aia_withdrawal_data.js", "aiaWithdrawalData")

    print("\n" + "=" * 80)
    print("✅ 提取完成！")
    print("=" * 80)


if __name__ == "__main__":
    main()
