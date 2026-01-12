#!/usr/bin/env python3
"""
周大福匠心传承2尊尚版 PDF解析服务器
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
    return send_from_directory('.', 'chowtaifook_proposal.html')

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
        result = parse_chowtaifook_pdf_from_memory(pdf_file)

        print(f"✅ PDF解析完成")

        return jsonify(result)

    except Exception as e:
        import traceback
        print(f"❌ 错误: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e), 'detail': traceback.format_exc()}), 500

def parse_chowtaifook_pdf_from_memory(pdf_file):
    """从内存中的BytesIO对象解析周大福匠心传承2尊尚版 PDF"""

    try:
        with pdfplumber.open(pdf_file) as pdf:
            result = {
                'success': True,
                'product': '周大福匠心传承2尊尚版储蓄保险',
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

            # 1. 从第2-4页提取年缴保费
            none_data = {}
            premium_found = False

            for page_idx in [1, 2, 3]:  # 第2,3,4页 - 只提取保费信息
                if page_idx >= len(pdf.pages):
                    continue

                page = pdf.pages[page_idx]

                # ⭐ 方法1：尝试表格提取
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
                                    print(f"  ✅ 从第{page_idx + 1}页（表格）提取年缴保费: ${result['annualPremium']:,}")
                                    break
                                except:
                                    pass
                    if premium_found:
                        break

                # ⭐ 方法2：如果表格提取失败，使用文本解析
                if not premium_found:
                    text = page.extract_text()
                    if text:
                        lines = text.split('\n')
                        for line in lines:
                            # 匹配格式：保单年度  年缴保费
                            # 示例：1  50,000
                            # 或：1 50,000
                            match = re.match(r'^1\s+([\d,]+)', line.strip())
                            if match:
                                try:
                                    premium_str = match.group(1).replace(',', '')
                                    result['annualPremium'] = int(premium_str)
                                    result['totalPremium'] = result['annualPremium'] * 5
                                    premium_found = True
                                    print(f"  ✅ 从第{page_idx + 1}页（文本）提取年缴保费: ${result['annualPremium']:,}")
                                    break
                                except:
                                    pass
                        if premium_found:
                            break

            # 2. 从提取页面提取所有数据（第10-12页，索引9-11）
            withdrawal_data = {}
            withdrawal_start_year = None
            withdrawal_amount = 0

            for page_idx in [43, 44, 45, 46]:  # 第44,45,46,47页（索引43-46）
                if page_idx >= len(pdf.pages):
                    continue

                print(f"\n处理第{page_idx + 1}页...")

                page = pdf.pages[page_idx]
                text = page.extract_text()

                if not text:
                    print(f"  第{page_idx + 1}页没有文本")
                    continue

                # ⭐ 使用文本解析（表格提取失败）
                lines = text.split('\n')
                page_data = {}

                for line in lines:
                    # 匹配数据行：列1=年龄 列2=保单年度 列3=缴费保费总额 列4=提取金额 列5=已提取金额总额 列6=保证现金 列7=复归红利 列8=终期分红 列9=总额(B)+(C)+(D)=(E) 列10=退保发还金额及已提取金额总额 列11=提取后之投保单位
                    # 示例1：1 1 100,000 0 0 0 699 1,944 2,643 2,643 699,301
                    # 示例2：36 36 111,594 35,001 1,085,030 115,808 0 732,340 848,148 1,933,178 156,076
                    pattern = r'^(\d+)\s+(\d+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)'
                    match = re.match(pattern, line)

                    if match:
                        try:
                            # ⭐ 列1：年龄
                            age = int(match.group(1))
                            # ⭐ 列2：保单年度
                            year = int(match.group(2))

                            # ⭐ 列3：缴费保费总额
                            premium_str = match.group(3).replace(',', '')
                            # ⭐ 列4：提取金额
                            wd_str = match.group(4).replace(',', '')
                            # ⭐ 列9：退保发还金额总额(B)+(C)+(D)=(E)
                            cv_str = match.group(9).replace(',', '')

                            if year < 1 or year > 128:
                                continue

                            premium = int(premium_str) if premium_str else 0
                            withdrawal = int(wd_str) if wd_str and wd_str != '-' and wd_str != '0' else 0
                            cv = int(cv_str) if cv_str and cv_str != '-' else 0

                            if withdrawal > 0 and withdrawal_start_year is None:
                                withdrawal_start_year = year
                                withdrawal_amount = withdrawal

                            page_data[year] = {
                                'year': year,
                                'age': age,
                                'premium': premium,
                                'withdrawal': withdrawal,
                                'cashValue': cv,
                                'withdrawalRate': round(withdrawal / result['totalPremium'] * 100, 2) if result['totalPremium'] > 0 and withdrawal > 0 else 0,  # 提取比例（%）
                                'multiple': int(cv / result['totalPremium']) if result['totalPremium'] > 0 else 0  # 回本倍数（整数）
                            }

                        except (ValueError, IndexError) as e:
                            print(f"  解析行时出错: {e}")
                            continue

                # ⭐ 合并数据
                if len(page_data) > 0:
                    print(f"  ✅ 第{page_idx + 1}页合并{len(page_data)}年数据（年份范围：{min(page_data.keys())}-{max(page_data.keys())}）")
                    withdrawal_data.update(page_data)

            # 确定提取方案
            if withdrawal_start_year and withdrawal_amount > 0:
                # ⭐ 修复：使用总保费而不是年缴保费计算比例（提取比例是相对于总保费的百分比）
                ratio = round(withdrawal_amount / result['totalPremium'] * 100, 2) if result['totalPremium'] > 0 else 0
                result['scheme'] = f'custom_{withdrawal_start_year}_{int(ratio)}'
                result['schemeDescription'] = f'第{withdrawal_start_year}年提取{ratio}%'
                result['withdrawalAmount'] = withdrawal_amount
                result['withdrawalStartYear'] = withdrawal_start_year  # ⭐ 明确返回提取开始年份
                print(f"  ✅ 识别提取方案: 第{withdrawal_start_year}年开始，每年${withdrawal_amount:,} ({ratio}%)")  # 调试输出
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
                            'withdrawalRate': 0,
                            'multiple': 0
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
    print("🚀 周大福匠心传承2尊尚版 PDF解析服务器")
    print("="*100)
    print("\n访问地址: http://localhost:5001")
    print("\n功能:")
    print("  - 上传周大福匠心传承2尊尚版官方PDF")
    print("  - 自动识别保费金额")
    print("  - 自动识别提取方案")
    print("  - 提取所有年份数据")
    print("  - 生成可视化简易计划书")
    print("\n按 Ctrl+C 停止服务器")
    print("="*100)

    app.run(host='0.0.0.0', port=5001, debug=True)
