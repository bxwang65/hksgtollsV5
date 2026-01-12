#!/usr/bin/env python3
"""
AXA盛利II PDF解析服务器
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pdfplumber
import os
import io
from datetime import datetime

app = Flask(__name__)
CORS(app)

# 静态文件服务
@app.route('/')
def index():
    return send_from_directory('.', 'axa_proposal_generator.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)

@app.route('/api/parse-pdf', methods=['POST'])
def parse_pdf():
    """解析PDF文件"""

    # 检查文件
    if 'file' not in request.files:
        return jsonify({'success': False, 'error': '未找到文件'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'success': False, 'error': '未选择文件'}), 400

    if not file.filename.lower().endswith('.pdf'):
        return jsonify({'success': False, 'error': '只支持PDF文件'}), 400

    try:
        print(f"\n{'='*100}")
        print(f"📄 收到PDF文件: {file.filename}")
        print(f"文件大小: {file.content_length / 1024:.2f} KB")

        # 将文件读入内存
        pdf_bytes = file.read()
        pdf_file = io.BytesIO(pdf_bytes)

        print(f"✅ 文件已加载到内存")

        # 解析PDF
        result = parse_axa_pdf_from_memory(pdf_file)

        print(f"✅ PDF解析完成")

        return jsonify(result)

    except Exception as e:
        import traceback
        print(f"❌ 错误: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e), 'detail': traceback.format_exc()}), 500

def parse_axa_pdf_from_memory(pdf_file):
    """从内存中的BytesIO对象解析AXA盛利II PDF"""

    try:
        with pdfplumber.open(pdf_file) as pdf:
            result = {
                'success': True,
                'product': 'AXA盛利II储蓄保险',
                'currency': 'USD',
                'annualPremium': 0,
                'totalPremium': 0,
                'premiumPeriod': 5,
                'scheme': 'unknown',
                'schemeDescription': '',
                'withdrawalAmount': 0,
                'insuredAge': None,  # ⭐ 新增：被保险人年龄
                'data': []
            }

            # ⭐ 0. 从首页提取被保险人年龄
            try:
                first_page = pdf.pages[0]
                text = first_page.extract_text()
                if text:
                    # 查找年龄信息 - 格式："被保人姓名： VIP 年齡： 55"
                    import re
                    # 匹配 "年齡：" 或 "年龄：" 后面的数字
                    age_match = re.search(r'年[齡龄][：:\s]*([0-9]+)', text)
                    if age_match:
                        result['insuredAge'] = int(age_match.group(1))
                        print(f"  ✅ 从首页提取被保险人年龄: {result['insuredAge']}岁")
                    else:
                        print(f"  ⚠️ 未在首页找到年龄信息")
            except Exception as e:
                print(f"  ⚠️ 提取年龄时出错: {e}")

            # 1. 只从不提取页面提取年缴保费（第2-4页）
            none_data = {}
            for page_idx in [1, 2, 3]:  # 第2,3,4页 - 只提取保费信息
                if page_idx >= len(pdf.pages):
                    continue

                page = pdf.pages[page_idx]
                tables = page.extract_tables()

                if not tables:
                    continue

                table = tables[0]

                for row in table:
                    if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                        years = row[0].split('\n')
                        if not years or not years[0].strip().isdigit():
                            continue

                        premiums = row[1].split('\n') if row[1] else []

                        # 只提取年缴保费，不提取现金价值数据
                        if len(premiums) > 0 and result['annualPremium'] == 0:
                            try:
                                result['annualPremium'] = int(premiums[0].replace(',', '').strip())
                                result['totalPremium'] = result['annualPremium'] * 5
                                print(f"  从第{page_idx + 1}页提取年缴保费: ${result['annualPremium']:,}")
                            except:
                                pass
                        break
                break

            # 2. 从提取页面提取所有数据（第10-12页，索引9-11）
            withdrawal_data = {}
            withdrawal_start_year = None
            withdrawal_amount = 0

            for page_idx in [9, 10, 11]:  # 第10,11,12页（索引9,10,11）- 提取页面
                if page_idx >= len(pdf.pages):
                    continue

                print(f"\n处理第{page_idx + 1}页...")  # 调试输出

                page = pdf.pages[page_idx]
                tables = page.extract_tables()

                if not tables:
                    print(f"  第{page_idx + 1}页没有表格")  # 调试输出
                    continue

                table = tables[0]
                print(f"  第{page_idx + 1}页有{len(table)}行")  # 调试输出

                for row_idx, row in enumerate(table):
                    if row and row[0] and isinstance(row[0], str) and '\n' in row[0]:
                        # Split and check if first value is a number (skip header rows)
                        years = row[0].split('\n')
                        if not years or not years[0].strip().isdigit():
                            continue  # Skip header rows

                        print(f"  第{page_idx + 1}页第{row_idx}行: 找到数据行，包含{len(years)}年")  # 调试输出

                        premiums = row[1].split('\n') if row[1] else []
                        withdrawals_part1 = row[2].split('\n') if row[2] and len(row) > 2 else []  # 列[2]=提取款項(1)
                        withdrawals_part2 = row[3].split('\n') if row[3] and len(row) > 3 else []  # 列[3]=提取款項(2)
                        cv_part1 = row[6].split('\n') if row[6] and len(row) > 6 else []  # 列[6]=退保發還金額(1)
                        cv_part2 = row[7].split('\n') if row[7] and len(row) > 7 else []  # 列[7]=退保發還金額(2)
                        cv_part3 = row[8].split('\n') if row[8] and len(row) > 8 else []  # 列[8]=退保發還金額(3)

                        # 提取所有年度数据（不管是否有提取）
                        print(f"  提取第{page_idx + 1}页的所有数据...")  # 调试输出

                        page_data = {}  # 临时存储这一页的数据

                        for i in range(len(years)):
                            try:
                                year = int(years[i].strip())
                                if year < 1 or year > 138:
                                    continue

                                premium = int(premiums[i].replace(',', '').strip()) if i < len(premiums) else 0

                                # 提取 = 列[2] + 列[3]
                                wd1_str = withdrawals_part1[i].replace(',', '').strip() if i < len(withdrawals_part1) else '0'
                                wd2_str = withdrawals_part2[i].replace(',', '').strip() if i < len(withdrawals_part2) else '0'
                                wd1 = int(wd1_str) if wd1_str and wd1_str != '-' else 0
                                wd2 = int(wd2_str) if wd2_str and wd2_str != '-' else 0
                                withdrawal = wd1 + wd2

                                # 退保现金价值 = 列[6] + 列[7] + 列[8]
                                cv1_str = cv_part1[i].replace(',', '').strip() if i < len(cv_part1) else '0'
                                cv2_str = cv_part2[i].replace(',', '').strip() if i < len(cv_part2) else '0'
                                cv3_str = cv_part3[i].replace(',', '').strip() if i < len(cv_part3) else '0'
                                cv1 = int(cv1_str) if cv1_str and cv1_str != '-' else 0
                                cv2 = int(cv2_str) if cv2_str and cv2_str != '-' else 0
                                cv3 = int(cv3_str) if cv3_str and cv3_str != '-' else 0
                                cv = cv1 + cv2 + cv3

                                if withdrawal > 0 and withdrawal_start_year is None:
                                    withdrawal_start_year = year
                                    withdrawal_amount = withdrawal  # ⭐ 记录年提取金额

                                page_data[year] = {
                                    'year': year,
                                    'age': year + (result['insuredAge'] if result['insuredAge'] else 30) - 1,  # ⭐ 使用首页提取的实际年龄
                                    'premium': premium,
                                    'withdrawal': withdrawal,
                                    'cashValue': cv,
                                    'multiplier': round(cv / result['totalPremium'], 2) if result['totalPremium'] > 0 else 0
                                }
                            except (ValueError, IndexError):
                                pass

                        # ⭐ 验证列结构并合并数据
                        if len(page_data) > 0:
                            # 如果有第1年和第2年数据，验证是否是身故赔偿
                            if 1 in page_data and 2 in page_data:
                                year1_cv = page_data[1]['cashValue']
                                year2_cv = page_data[2]['cashValue']
                                year1_premium = page_data[1]['premium']
                                year2_premium = page_data[2]['premium']

                                print(f"  第{page_idx + 1}页验证：")
                                print(f"    第1年：现金价值=${year1_cv:,}, 已缴保费=${year1_premium:,}")
                                print(f"    第2年：现金价值=${year2_cv:,}, 已缴保费=${year2_premium:,}")

                                # 如果第1年或第2年的现金价值等于已缴保费，说明抓取的是身故赔偿
                                if year1_cv == year1_premium or year2_cv == year2_premium:
                                    print(f"  ❌ 前两年现金价值等于已缴保费，这是身故赔偿，跳过此页！")
                                    continue  # 跳过这一页，处理下一页

                            print(f"  ✅ 第{page_idx + 1}页验证通过，合并{len(page_data)}年数据")
                            withdrawal_data.update(page_data)  # ⭐ 合并此页的数据到总数据
                            print(f"  ✅ 第{page_idx + 1}页数据已合并（年份范围：{min(page_data.keys())}-{max(page_data.keys())}）")

                        # 处理完一行后继续处理下一行
                        pass

            # 确定提取方案
            if withdrawal_start_year and withdrawal_amount > 0:
                ratio = round(withdrawal_amount / result['annualPremium'], 2) if result['annualPremium'] > 0 else 0
                result['scheme'] = f'custom_{withdrawal_start_year}_{int(ratio*100)}'
                result['schemeDescription'] = f'第{withdrawal_start_year}年提取{int(ratio*100)}%'
                result['withdrawalAmount'] = withdrawal_amount
                result['withdrawalStartYear'] = withdrawal_start_year  # ⭐ 明确返回提取开始年份
                print(f"  ✅ 识别提取方案: 第{withdrawal_start_year}年开始，每年${withdrawal_amount:,} ({int(ratio*100)}%)")  # 调试输出
            elif withdrawal_start_year:
                result['scheme'] = 'custom'
                result['schemeDescription'] = f'第{withdrawal_start_year}年起提取'
                result['withdrawalAmount'] = withdrawal_amount
                result['withdrawalStartYear'] = withdrawal_start_year  # ⭐ 明确返回提取开始年份
                print(f"  ✅ 识别提取方案: 第{withdrawal_start_year}年起提取")  # 调试输出
            else:
                result['scheme'] = 'none'
                result['schemeDescription'] = '不提取'
                result['withdrawalStartYear'] = None
                print(f"  ℹ️ 无提取方案")  # 调试输出

            # 合并数据
            # 如果有提取，只使用提取数据；如果没有提取，使用不提取数据
            if withdrawal_data:
                # 有提取：完全使用提取页面的数据
                result['data'] = list(withdrawal_data.values())
            else:
                # 没有提取：使用不提取页面的数据
                result['data'] = list(none_data.values())

            # 填充缺失年份
            if result['data']:
                max_year = max(item['year'] for item in result['data'])
                for year in range(1, max_year + 1):
                    if year not in [item['year'] for item in result['data']]:
                        result['data'].append({
                            'year': year,
                            'age': year + 30,
                            'premium': result['totalPremium'],
                            'withdrawal': 0,
                            'cashValue': 0,
                            'multiplier': 0
                        })

            # 排序
            result['data'].sort(key=lambda x: x['year'])

            return result

    except Exception as e:
        import traceback
        error_msg = f"PDF解析错误: {str(e)}\n{traceback.format_exc()}"
        print(f"❌ {error_msg}")
        return {
            'success': False,
            'error': str(e),
            'detail': traceback.format_exc()
        }

if __name__ == '__main__':
    print("="*100)
    print("🚀 AXA盛利II PDF解析服务器")
    print("="*100)
    print("\n访问地址: http://localhost:5001")
    print("\n功能:")
    print("  - 上传AXA盛利II官方PDF")
    print("  - 自动识别保费金额")
    print("  - 自动识别提取方案")
    print("  - 提取所有年份数据")
    print("  - 生成可视化简易计划书")
    print("\n按 Ctrl+C 停止服务器")
    print("="*100)

    app.run(host='0.0.0.0', port=5001, debug=True)
