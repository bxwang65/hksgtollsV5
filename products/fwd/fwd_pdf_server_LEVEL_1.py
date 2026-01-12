#!/usr/bin/env python3
"""
富卫盈聚天下II保险计划 PDF解析服务器
自动识别不提领和提领两种方案
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pdfplumber
import os
import io
import re
from datetime import datetime

app = Flask(__name__)
CORS(app)

# 静态文件服务
@app.route('/')
def index():
    return send_from_directory('.', 'fwd_proposal.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)

@app.route('/api/parse-pdf', methods=['POST'])
def parse_pdf():
    """解析富卫PDF文件"""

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
        print(f"📄 收到富卫PDF文件: {file.filename}")
        print(f"文件大小: {file.content_length / 1024:.2f} KB")

        # 将文件读入内存
        pdf_bytes = file.read()
        pdf_file = io.BytesIO(pdf_bytes)

        print(f"✅ 文件已加载到内存")

        # 解析PDF
        result = parse_fwd_pdf_from_memory(pdf_file)

        print(f"✅ PDF解析完成")

        return jsonify(result)

    except Exception as e:
        import traceback
        print(f"❌ 错误: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e), 'detail': traceback.format_exc()}), 500


def parse_fwd_pdf_from_memory(pdf_file):
    """从内存中的BytesIO对象解析富卫盈聚天下II PDF"""

    try:
        with pdfplumber.open(pdf_file) as pdf:
            result = {
                'success': True,
                'product': '富卫盈聚天下II保险计划',
                'currency': 'USD',
                'annualPremium': 0,
                'totalPremium': 0,
                'premiumPeriod': 5,
                'scheme': 'unknown',
                'schemeDescription': '',
                'withdrawalAmount': 0,
                'withdrawalStartYear': None,
                'insuredAge': None,
                'maxAge': 137,  # 富卫受保年龄到137岁
                'data': []
            }

            # 0. 从首页提取被保险人年龄
            try:
                first_page = pdf.pages[0]
                text = first_page.extract_text()
                if text:
                    # 匹配 "年龄：" 或 "Age" 后面的数字
                    age_match = re.search(r'年[齡龄][：:\s]*([0-9]+)', text)
                    if not age_match:
                        age_match = re.search(r'Age[：:\s]*([0-9]+)', text)
                    if not age_match:
                        age_match = re.search(r'投保年龄[：:\s]*([0-9]+)', text)

                    if age_match:
                        age = int(age_match.group(1))
                        if 0 < age <= 137:
                            result['insuredAge'] = age
                            print(f"  ✅ 从首页提取被保险人年龄: {result['insuredAge']}岁")
            except Exception as e:
                print(f"  ⚠️ 提取年龄时出错: {e}")

            # 1. 检测PDF类型（不提取 or 提取）
            scheme_type = detect_scheme_type(pdf)
            result['scheme'] = scheme_type

            if scheme_type == 'none':
                # 不提取方案
                print(f"  ✅ 识别为: 不提取方案")
                result['schemeDescription'] = '不提取方案（官方数据）'
                data = extract_none_withdrawal(pdf, result)
                result['data'] = data

            elif scheme_type == 'withdrawal':
                # 提取方案
                print(f"  ✅ 识别为: 提取方案")
                result['schemeDescription'] = '提取方案（官方数据）'
                data = extract_withdrawal(pdf, result)
                result['data'] = data

            print(f"  📊 年缴保费: ${result['annualPremium']:,}")
            print(f"  📊 总保费: ${result['totalPremium']:,}")

            return result

    except Exception as e:
        import traceback
        print(f"  ❌ 解析失败: {e}")
        print(traceback.format_exc())
        return {
            'success': False,
            'error': str(e),
            'detail': traceback.format_exc()
        }


def detect_scheme_type(pdf):
    """
    检测PDF类型：不提取 or 提取

    富卫判断依据：
    - 不提取：总页数 <= 25页
    - 提取：总页数 > 25页
    """
    print(f"  🔍 检测方案类型...")

    total_pages = len(pdf.pages)
    print(f"  → PDF总页数: {total_pages}页")

    # 方法1: 通过总页数判断
    if total_pages <= 25:
        print(f"  → 页数{total_pages}页，判断为不提取方案")
        return 'none'
    else:
        print(f"  → 页数{total_pages}页，判断为提取方案")
        return 'withdrawal'


def extract_none_withdrawal(pdf, result):
    """
    提取不提取方案数据
    页面: 第8-14页（索引7-13）
    数据格式: 7列
    列1: 保单年度终结
    列2: 年龄
    列3: 缴付保费总额
    列4-6: 中间列（保证现金价值、非保证金额、归原红利现金价值）
    列7: 退保价值总额
    """
    data = []

    try:
        # 搜索第8-14页，查找不提取数据表
        for page_idx in range(7, min(14, len(pdf.pages))):
            page = pdf.pages[page_idx]
            text = page.extract_text()

            if not text:
                continue

            lines = text.split('\n')

            # 查找表头
            header_found = False
            for line in lines:
                if '保单年度终结' in line and '年龄' in line and '缴付保费总额' in line:
                    header_found = True
                    print(f"  → 第{page_idx + 1}页找到不提取数据表头")
                    break

            if not header_found:
                continue

            # 提取数据
            for line in lines:
                # 匹配7列数据行
                # 示例：26 27 500,000 513,875 319,023 1,442,600 2,275,498
                pattern = r'^(\d+)\s+(\d+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)'
                match = re.match(pattern, line)

                if match:
                    try:
                        year = int(match.group(1))
                        age = int(match.group(2))
                        premium = int(match.group(3).replace(',', ''))
                        cv = int(match.group(7).replace(',', ''))  # 第7列是退保价值总额

                        if year > 0 and year <= 137:
                            data.append({
                                'age': age,
                                'year': year,
                                'premium': premium if year <= 5 else result['totalPremium'],
                                'withdrawal': 0,
                                'cashValue': cv,
                                'withdrawalRate': 0,
                                'multiple': round(cv / result['totalPremium'], 2) if result['totalPremium'] > 0 else 0
                            })

                            # 提取年缴保费（第1年）
                            if year == 1 and result['annualPremium'] == 0:
                                result['annualPremium'] = premium
                                result['totalPremium'] = premium * 5

                    except (ValueError, IndexError):
                        continue

            if len(data) > 10:
                break

        data.sort(key=lambda x: x['year'])
        print(f"  ✅ 不提取数据提取完成: {len(data)}年")
        return data

    except Exception as e:
        print(f"  ❌ 不提取数据提取失败: {e}")
        return []


def extract_withdrawal(pdf, result):
    """
    提取提取方案数据
    页面: 第20-27页（索引19-26）
    数据格式: 10列
    列1: 保单年度终结
    列2: 年龄
    列3: 缴付保费总额
    列4: 提款
    列5-9: 中间列
    列10: 退保价值总额
    """
    data = []

    try:
        # 搜索第20-27页，查找提取数据表
        for page_idx in range(19, min(27, len(pdf.pages))):
            page = pdf.pages[page_idx]
            text = page.extract_text()

            if not text:
                continue

            lines = text.split('\n')

            # 查找表头
            header_found = False
            for line in lines:
                if '保单年度' in line and '年龄' in line and '缴付保费总额' in line and '提款' in line:
                    header_found = True
                    print(f"  → 第{page_idx + 1}页找到提取数据表头")
                    break

            if not header_found:
                continue

            # 提取数据
            for line in lines:
                # 匹配10列数据行
                # 示例：1 2 50,000 0 50,000 0 0 0 0 0
                pattern = r'^(\d+)\s+(\d+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)'
                match = re.match(pattern, line)

                if match:
                    try:
                        year = int(match.group(1))
                        age = int(match.group(2))
                        premium = int(match.group(3).replace(',', ''))
                        withdrawal = int(match.group(4).replace(',', ''))  # 第4列是提款
                        cv = int(match.group(10).replace(',', ''))  # 第10列是退保价值总额

                        if year > 0 and year <= 137:
                            data.append({
                                'age': age,
                                'year': year,
                                'premium': premium if year <= 5 else result['totalPremium'],
                                'withdrawal': withdrawal,
                                'cashValue': cv,
                                'withdrawalRate': round(withdrawal / result['totalPremium'] * 100, 2) if result['totalPremium'] > 0 and withdrawal > 0 else 0,
                                'multiple': round(cv / result['totalPremium'], 2) if result['totalPremium'] > 0 else 0
                            })

                            # 提取年缴保费和提取金额（第1年）
                            if year == 1:
                                if result['annualPremium'] == 0:
                                    result['annualPremium'] = premium
                                    result['totalPremium'] = premium * 5
                                if withdrawal > 0 and result['withdrawalAmount'] == 0:
                                    result['withdrawalAmount'] = withdrawal
                                    result['withdrawalStartYear'] = year

                    except (ValueError, IndexError):
                        continue

            if len(data) > 10:
                break

        data.sort(key=lambda x: x['year'])
        print(f"  ✅ 提取数据提取完成: {len(data)}年")
        return data

    except Exception as e:
        print(f"  ❌ 提取数据提取失败: {e}")
        return []


if __name__ == '__main__':
    port = 5005
    print(f"\n{'='*100}")
    print(f"🚀 富卫盈聚天下II保险计划 PDF解析服务器")
    print(f"{'='*100}")
    print(f"\n访问地址: http://localhost:{port}")
    print(f"\n功能:")
    print(f"  - 上传富卫盈聚天下II官方PDF")
    print(f"  - 自动识别方案类型（不提取/提取）")
    print(f"  - 提取所有年份数据")
    print(f"  - 返回简易计划书数据")
    print(f"  - 受保年龄: 0-137岁")
    print(f"\n按 Ctrl+C 停止服务器")
    print(f"{'='*100}\n")

    app.run(host='0.0.0.0', port=port, debug=True)
