#!/usr/bin/env python3
"""
提取周大福匠心传承2尊尚版4个官方方案的数据
"""

import pdfplumber
import json
import numpy as np
from datetime import datetime

def calculate_xirr(cash_flows):
    """
    计算XIRR (内部收益率) - 与前端JavaScript实现一致

    cash_flows: 现金流数组，索引0=第1年，索引1=第2年...
                  负数=支出（保费），正数=收入（提取+CV）
    """
    if not cash_flows or len(cash_flows) < 7:
        return None

    year = len(cash_flows) - 1  # 最后一个索引是年数

    def npv(rate):
        """计算净现值"""
        sum_value = 0
        for t in range(year + 1):
            if cash_flows[t] != 0:
                sum_value += cash_flows[t] / pow(1 + rate, t)
        return sum_value

    # 使用牛顿迭代法
    rate = 0.1  # 初始猜测10%

    for _ in range(100):
        # 计算NPV
        f = npv(rate)

        # 如果NPV足够小，返回结果
        if abs(f) < 0.01:
            return rate * 100

        # 计算导数（数值微分）
        h = 0.0001
        f_prime = (npv(rate + h) - npv(rate - h)) / (2 * h)

        if f_prime == 0:
            break

        new_rate = rate - f / f_prime

        # 收敛判断
        if abs(new_rate - rate) < 0.000001:
            return new_rate * 100

        rate = max(-0.99, min(2, new_rate))  # 限制在合理范围

    return rate * 100

# 辅助函数
def Math_pow(base, exp):
    """Python的pow函数"""
    return pow(base, exp)

def calculate_si(total_premium, cv, years, is_withdrawal=False, withdrawal_amount=0, withdrawal_start_year=None, current_year=None):
    """
    计算单利

    total_premium: 总保费
    cv: 现金价值
    years: 年数
    is_withdrawal: 是否提取方案
    withdrawal_amount: 年提取金额
    withdrawal_start_year: 提取开始年份
    current_year: 当前年份
    """
    if years == 0 or total_premium == 0:
        return 0

    # ⭐ 不提取方案：使用平均投入年限（(1+2+3+4+5)/5 = 3年）
    # SI = (CV - 总保费) / (总保费 × 3) × 100%
    if not is_withdrawal:
        avg_investment_years = 3  # 5年缴费的平均投入年限
        profit = cv - total_premium
        si = (profit / total_premium / avg_investment_years) * 100
        return si

    # ⭐ 提取方案：SI = (已提取总额 + CV - 总保费) / (总保费 × 平均投入年限) × 100%
    # 年份达到提取年份后，分子包含已提取金额
    if withdrawal_start_year and current_year >= withdrawal_start_year:
        # 计算已提取总额
        withdrawal_years = current_year - withdrawal_start_year + 1
        total_withdrawal = withdrawal_amount * withdrawal_years

        # 使用cv_with_wd（含已提取金额）
        # 但这里传入的是cv（不含提取），所以要自己加
        profit = (total_withdrawal + cv) - total_premium

        avg_investment_years = 3  # 5年缴费的平均投入年限
        si = (profit / total_premium / avg_investment_years) * 100
        return si
    else:
        # 还未到提取年份，按不提取计算
        avg_investment_years = 3
        profit = cv - total_premium
        si = (profit / total_premium / avg_investment_years) * 100
        return si

def parse_pdf(pdf_path, scheme_name, scheme_type):
    """
    解析周大福PDF

    scheme_name: 方案名称
    scheme_type: 方案类型 (none, 567, 5-18-15, 10-9)
    """
    print(f"\n{'='*100}")
    print(f"📄 解析PDF: {scheme_name} ({scheme_type})")
    print(f"文件: {pdf_path}")
    print(f"{'='*100}")

    result = {
        'scheme': scheme_type,
        'schemeName': scheme_name,
        'totalPremium': 0,
        'annualPremium': 0,
        'premiumPeriod': 5,
        'withdrawalStartYear': None,
        'withdrawalRate': 0,
        'withdrawalAmount': 0,
        'data': {}
    }

    with pdfplumber.open(pdf_path) as pdf:
        # 1. 从第2页提取年缴保费
        premium_found = False
        try:
            page = pdf.pages[1]  # 第2页

            # ⭐ 方法1：表格提取
            tables = page.extract_tables()
            if tables:
                table = tables[0]
                for row in table:
                    if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                        years = row[0].split('\n')
                        if not years or not years[0].strip().isdigit():
                            continue

                        premiums = row[1].split('\n') if row[1] else []

                        if len(premiums) > 0 and result['annualPremium'] == 0:
                            try:
                                result['annualPremium'] = int(premiums[0].replace(',', '').strip())
                                result['totalPremium'] = result['annualPremium'] * 5
                                premium_found = True
                                print(f"✅ 年缴保费(表格): ${result['annualPremium']:,}")
                                print(f"✅ 总保费: ${result['totalPremium']:,}")
                                break
                            except:
                                pass

            # ⭐ 方法2：文本解析（如果表格提取失败）
            if not premium_found:
                text = page.extract_text()
                if text:
                    import re
                    lines = text.split('\n')
                    for line in lines:
                        # 匹配格式：保单年度  年缴保费
                        # 示例：1  50,000
                        match = re.match(r'^1\s+([\d,]+)', line.strip())
                        if match:
                            try:
                                premium_str = match.group(1).replace(',', '')
                                result['annualPremium'] = int(premium_str)
                                result['totalPremium'] = result['annualPremium'] * 5
                                premium_found = True
                                print(f"✅ 年缴保费(文本): ${result['annualPremium']:,}")
                                print(f"✅ 总保费: ${result['totalPremium']:,}")
                                break
                            except:
                                pass

            if not premium_found:
                print(f"⚠️ 未能提取年缴保费")

        except Exception as e:
            print(f"⚠️ 提取保费失败: {e}")

        # 2. 提取现金价值数据
        # ⭐ 不提取方案：第2-6页（表格形式）
        # ⭐ 提取方案：第44-47页（文本形式）

        if scheme_type == 'none':
            # 不提取方案：从第2-6页提取文本
            print(f"  📊 从第2-6页提取不提取数据...")
            for page_idx in [1, 2, 3, 4, 5]:  # 第2-6页
                if page_idx >= len(pdf.pages):
                    continue

                page = pdf.pages[page_idx]
                text = page.extract_text()

                if not text:
                    continue

                lines = text.split('\n')

                for line in lines:
                    # 匹配格式：保单年度  缴付保费  保证金额  复归红利  终期分红  总额
                    # 示例：1  100,000  0  699  1,944  2,643
                    import re
                    pattern = r'^(\d+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)'
                    match = re.match(pattern, line)

                    if match:
                        try:
                            year = int(match.group(1))
                            paid_str = match.group(2).replace(',', '')
                            cv_str = match.group(6).replace(',', '')

                            if year < 1 or year > 128:
                                continue

                            paid = int(paid_str) if paid_str else 0
                            cv = int(cv_str) if cv_str else 0

                            # 估算年龄（假设被保险人0岁）
                            age = year

                            result['data'][str(year)] = {
                                'year': year,
                                'age': age,
                                'paid': paid,
                                'cv': cv,
                                'withdrawal': 0
                            }
                        except Exception as e:
                            continue

            print(f"  ✅ 提取了{len(result['data'])}年数据")

        else:
            # 提取方案：从第44-47页提取文本
            print(f"  📊 从第44-47页提取提取数据...")
            for page_idx in [43, 44, 45, 46]:  # 第44-47页
                if page_idx >= len(pdf.pages):
                    continue

                page = pdf.pages[page_idx]
                text = page.extract_text()

                if not text:
                    continue

                lines = text.split('\n')

                for line in lines:
                    # 匹配数据行
                    import re
                    pattern = r'^(\d+)\s+(\d+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)'
                    match = re.match(pattern, line)

                    if match:
                        try:
                            age = int(match.group(1))
                            year = int(match.group(2))
                            premium_str = match.group(3).replace(',', '')
                            wd_str = match.group(4).replace(',', '')
                            cv_str = match.group(9).replace(',', '')  # 退保发还金额（不含提取）
                            cv_with_wd_str = match.group(10).replace(',', '')  # 退保发还金额及已提取金额总额（含提取）

                            if year < 1 or year > 128:
                                continue

                            premium = int(premium_str) if premium_str else 0
                            withdrawal = int(wd_str) if wd_str and wd_str != '-' and wd_str != '0' else 0
                            cv = int(cv_str) if cv_str and cv_str != '-' else 0
                            cv_with_wd = int(cv_with_wd_str) if cv_with_wd_str and cv_with_wd_str != '-' else 0

                            # 识别提取方案
                            if withdrawal > 0 and result['withdrawalStartYear'] is None:
                                result['withdrawalStartYear'] = year
                                result['withdrawalAmount'] = withdrawal
                                result['withdrawalRate'] = round(withdrawal / result['totalPremium'] * 100, 2)
                                print(f"✅ 识别提取方案: 第{year}年开始，${withdrawal:,}/年 ({result['withdrawalRate']}%)")

                            result['data'][str(year)] = {
                                'year': year,
                                'age': age,
                                'paid': premium,
                                'cv': cv,  # 退保发还金额（不含提取）
                                'cv_with_wd': cv_with_wd,  # 退保发还金额及已提取金额总额（含提取）
                                'withdrawal': withdrawal
                            }
                        except Exception as e:
                            print(f"⚠️ 解析行出错: {e}")
                            continue

        # 3. 计算IRR和SI
        print(f"\n📊 计算IRR和SI...")

        for year_key in result['data']:
            year = int(year_key)  # ⭐ 转换为整数
            data = result['data'][year_key]

            # ⭐ 计算现金流（正确逻辑）
            cash_flows = new_array(year + 1, 0)

            # 添加缴费期现金流（负数）
            # t=0对应第1年，t=4对应第5年
            for t in range(0, min(year, 5)):  # 5年缴费期
                cash_flows[t] = -result['annualPremium']

            # ⭐ 提取期：添加每年的提取金额作为正向现金流
            if result['withdrawalStartYear']:
                # startYear=6 → t=5开始提取（第6年对应索引5）
                for t in range(result['withdrawalStartYear'] - 1, min(year, result['withdrawalStartYear'] + 20)):
                    if t < year:  # 确保不超过当前年
                        cash_flows[t] = (cash_flows[t] if cash_flows[t] else 0) + result['withdrawalAmount']

            # ⭐ 添加期末现金流（正数）
            # 不提取方案：用cv（退保发还金额）
            # 提取方案：用cv（退保发还金额，不含提取）
            # 注意：如果上面已经加了提取金额，这里只加cv即可
            cash_flows[year] = (cash_flows[year] if cash_flows[year] else 0) + data['cv']

            # 计算IRR
            try:
                irr = calculate_xirr(cash_flows)
                if irr is None:
                    data['irr'] = '-'
                elif irr > 100 or irr < -100:
                    data['irr'] = '-'
                else:
                    data['irr'] = round(irr, 4)
            except Exception as e:
                # 调试：打印第一个10年的错误
                if year == 10:
                    print(f"    ⚠️ 第10年IRR计算失败: {e}")
                    print(f"    现金流: {cash_flows[:11]}")
                data['irr'] = '-'

            # ⭐ 计算SI（正确逻辑）
            try:
                # 不提取方案：SI = (CV - 总保费) / (总保费 × 平均投入年限3年)
                # 提取方案：SI = (已提取总额 + CV - 总保费) / (总保费 × 平均投入年限3年)
                if result['withdrawalStartYear']:
                    # 提取方案
                    si = calculate_si(
                        result['totalPremium'],
                        data['cv'],
                        year,
                        is_withdrawal=True,
                        withdrawal_amount=result['withdrawalAmount'],
                        withdrawal_start_year=result['withdrawalStartYear'],
                        current_year=year
                    )
                else:
                    # 不提取方案
                    si = calculate_si(result['totalPremium'], data['cv'], year)

                data['si'] = round(si, 2)
            except:
                data['si'] = 0

            # 每隔10年打印
            if year % 10 == 0:
                print(f"  第{year:3d}年: CV=${data['cv']:>10,} | IRR={data['irr']:>7}% | SI={data['si']:>5}%")

    return result

def new_array(size, fill_value=0):
    """创建数组，类似JavaScript的new Array(size).fill(0)"""
    return [fill_value] * size

def main():
    """主函数"""
    # 4个PDF文件
    pdf_files = [
        {
            'path': '/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版.pdf',
            'name': '不提取计划书',
            'type': 'none'
        },
        {
            'path': '/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(1).pdf',
            'name': '567提取计划书',
            'type': '567'
        },
        {
            'path': '/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(2).pdf',
            'name': '5-18-15提取计划书',
            'type': '5-18-15'
        },
        {
            'path': '/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版(3).pdf',
            'name': '10-9提取计划书',
            'type': '10-9'
        }
    ]

    all_schemes = {}

    # 解析每个PDF
    for pdf_info in pdf_files:
        try:
            scheme_data = parse_pdf(pdf_info['path'], pdf_info['name'], pdf_info['type'])
            all_schemes[pdf_info['type']] = scheme_data
        except Exception as e:
            print(f"❌ 解析失败: {e}")
            import traceback
            traceback.print_exc()

    # 保存为JSON
    output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/chowtaifook_official_data_raw.json'
    with open(output_file, 'w', encoding='utf-8') as f:
        json.dump(all_schemes, f, ensure_ascii=False, indent=2)

    print(f"\n{'='*100}")
    print(f"✅ 数据已保存到: {output_file}")
    print(f"{'='*100}")

    # 生成JS格式
    generate_js_format(all_schemes)

def generate_js_format(all_schemes):
    """生成JS格式的官方数据"""
    js_content = "/**\n"
    js_content += " * 周大福匠心传承2尊尚版 - 官方数据\n"
    js_content += f" * 生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n"
    js_content += " * 数据来源: 官方PDF文件提取\n"
    js_content += " */\n\n"
    js_content += "const chowtaifookOfficialData = {\n"

    for scheme_type, scheme_data in all_schemes.items():
        js_content += f"  \"{scheme_type}\": {{\n"
        js_content += f"    \"scheme\": \"{scheme_data['scheme']}\",\n"
        js_content += f"    \"schemeName\": \"{scheme_data['schemeName']}\",\n"
        js_content += f"    \"totalPremium\": {scheme_data['totalPremium']},\n"
        js_content += f"    \"annualPremium\": {scheme_data['annualPremium']},\n"
        js_content += f"    \"premiumPeriod\": {scheme_data['premiumPeriod']},\n"

        if scheme_data['withdrawalStartYear']:
            js_content += f"    \"withdrawalStartYear\": {scheme_data['withdrawalStartYear']},\n"
            js_content += f"    \"withdrawalRate\": {scheme_data['withdrawalRate']},\n"
            js_content += f"    \"withdrawalAmount\": {scheme_data['withdrawalAmount']},\n"

        js_content += "    \"data\": {\n"

        # 按年份排序
        sorted_years = sorted([int(y) for y in scheme_data['data'].keys()])

        for i, year in enumerate(sorted_years):
            year_data = scheme_data['data'][str(year)]
            js_content += f"      \"{year}\": {{\n"
            js_content += f"        \"year\": {year_data['year']},\n"
            js_content += f"        \"age\": {year_data['age']},\n"
            js_content += f"        \"paid\": {year_data['paid']},\n"
            js_content += f"        \"cv\": {year_data['cv']},\n"
            # ⭐ 添加cv_with_wd字段（提取方案需要）
            if 'cv_with_wd' in year_data and year_data['cv_with_wd']:
                js_content += f"        \"cv_with_wd\": {year_data['cv_with_wd']},\n"
            js_content += f"        \"withdrawal\": {year_data['withdrawal']},\n"
            js_content += f"        \"irr\": \"{year_data['irr']}\",\n"
            js_content += f"        \"si\": {year_data['si']}\n"
            js_content += f"      }}{',' if i < len(sorted_years) - 1 else ''}\n"

        js_content += "    }\n"
        js_content += "  },\n"

    js_content += "};\n"

    # 保存JS文件
    js_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/js/chowtaifook_official_data_v8.js'
    with open(js_file, 'w', encoding='utf-8') as f:
        f.write(js_content)

    print(f"✅ JS文件已保存到: {js_file}")

if __name__ == '__main__':
    main()
