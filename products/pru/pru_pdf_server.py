#!/usr/bin/env python3
"""
保诚信守明天 PDF解析服务器
自动识别不提取和提取两种方案
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pdfplumber
import os
import io
from datetime import datetime
import re

app = Flask(__name__)
CORS(app)

# 静态文件服务
@app.route('/')
def index():
    return send_from_directory('.', 'products/pru/pru_proposal.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)

@app.route('/api/parse-pdf', methods=['POST'])
def parse_pdf():
    """解析保诚PDF文件"""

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
        print(f"📄 收到保诚PDF文件: {file.filename}")
        print(f"文件大小: {file.content_length / 1024:.2f} KB")

        # 将文件读入内存
        pdf_bytes = file.read()
        pdf_file = io.BytesIO(pdf_bytes)

        print(f"✅ 文件已加载到内存")

        # 解析PDF
        result = parse_pru_pdf_from_memory(pdf_file)

        print(f"✅ PDF解析完成")
        print(f"📊 识别结果: {result['schemeDescription']}")
        print(f"📊 数据年份: {len(result['data'])}年")

        return jsonify(result)

    except Exception as e:
        import traceback
        print(f"❌ 错误: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e), 'detail': traceback.format_exc()}), 500


def parse_pru_pdf_from_memory(pdf_file):
    """从内存中的BytesIO对象解析保诚信守明天 PDF"""

    try:
        with pdfplumber.open(pdf_file) as pdf:
            total_pages = len(pdf.pages)
            print(f"  📄 PDF总页数: {total_pages}")

            # ⭐ 新增：从第1页提取投保年龄
            insured_age = None
            try:
                page_1 = pdf.pages[0]
                text_1 = page_1.extract_text()
                lines_1 = text_1.split('\n')

                for line in lines_1:
                    # 查找"翌年歲"或"ANB"信息
                    # 示例: "翌年歲（ANB）： 20歲"
                    if '翌年歲' in line or 'ANB' in line:
                        # 使用正则提取年龄数字
                        import re
                        age_match = re.search(r'(\d+)\s*歲', line)
                        if age_match:
                            insured_age = int(age_match.group(1))
                            print(f"  ✅ 从PDF提取投保年龄: {insured_age}岁")
                            print(f"     原文: {line.strip()}")
                            break
            except Exception as e:
                print(f"  ⚠️  无法提取投保年龄: {e}")

            result = {
                'success': True,
                'product': '保诚信守明天多元货币计划',
                'currency': 'USD',
                'annualPremium': 0,
                'totalPremium': 0,
                'premiumPeriod': 5,
                'scheme': 'unknown',
                'schemeDescription': '',
                'withdrawalAmount': 0,
                'withdrawalStartYear': 0,
                'insuredAge': insured_age,  # ⭐ 使用提取的投保年龄
                'maxAge': 100,
                'data': []
            }

            # 🔍 步骤1: 检测PDF类型（不提取 or 提取）
            scheme_type = detect_scheme_type(pdf, total_pages)
            result['scheme'] = scheme_type

            if scheme_type == 'none':
                # 不提取方案
                print(f"  ✅ 识别为: 不提取方案")
                result['schemeDescription'] = '不提取方案（官方数据）'
                data = extract_none_withdrawal(pdf, insured_age)  # ⭐ 传递投保年龄
                result['data'] = data

                if len(data) > 0:
                    result['totalPremium'] = data[-1]['premium']
                    result['annualPremium'] = result['totalPremium'] // 5

            elif scheme_type == 'withdrawal':
                # 提取方案
                print(f"  ✅ 识别为: 提取方案")
                result['schemeDescription'] = '提取方案（官方数据）'
                data = extract_withdrawal(pdf, insured_age)  # ⭐ 传递投保年龄
                result['data'] = data

                if len(data) > 0:
                    # 查找提取金额（第一个有提取的年份）
                    for row in data:
                        if row['withdrawal'] > 0:
                            result['withdrawalAmount'] = row['withdrawal']
                            result['withdrawalStartYear'] = row['year']
                            break

                    # 总保费取最大值
                    max_premium = 0
                    for row in data:
                        if row['premium'] > max_premium:
                            max_premium = row['premium']

                    result['totalPremium'] = max_premium
                    result['annualPremium'] = result['totalPremium'] // 5

            print(f"  📊 年缴保费: ${result['annualPremium']:,}")
            print(f"  📊 总保费: ${result['totalPremium']:,}")

            # 延后计算withdrawalRate和multiple
            for item in result['data']:
                item['withdrawalRate'] = 0
                item['multiple'] = 0

            # 所有数据收集完成后统一计算
            for item in result['data']:
                if result['totalPremium'] > 0:
                    if item['withdrawal'] > 0:
                        item['withdrawalRate'] = round(item['withdrawal'] / result['totalPremium'] * 100, 2)
                    item['multiple'] = round(item['cashValue'] / result['totalPremium'], 2)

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


def detect_scheme_type(pdf, total_pages):
    """
    检测PDF类型：不提取 or 提取

    判断依据：
    - 不提取PDF：23页左右
    - 提取PDF：34页左右
    - 或者通过检查特定页面的内容特征
    """
    print(f"  🔍 检测PDF类型...")

    # 方法1: 通过总页数判断
    if total_pages <= 25:
        return 'none'
    else:
        return 'withdrawal'


def extract_none_withdrawal(pdf, insured_age=None):
    """
    提取不提取方案数据
    页面: 第2页、第4页、第12-14页、第17页（索引1、3、11-13、16）
    数据格式: 6列
    列说明：
    1. 保单年度终结
    2. 繳付保費總額
    3-5. 中间列（保證金額、累積歸原紅利、終期紅利）
    6. 退保價值總額 (A)+(B)+(C)

    参数:
        insured_age: 投保年龄（从PDF提取，如果为None则使用默认值）
    """
    print(f"\n  📋 开始提取不提取方案数据...")
    data = []

    # ⭐ 搜索所有包含数据的页面（索引1、3、11-13、16）
    page_ranges = [(1, 2), (3, 4), (11, 14), (16, 17)]  # (起始索引, 结束索引+1)

    for page_range in page_ranges:
        for page_idx in range(page_range[0], min(page_range[1], len(pdf.pages))):
            page = pdf.pages[page_idx]
            text = page.extract_text()
            lines = text.split('\n')

            # 查找表头
            header_found = False
            data_start_idx = 0

            for i, line in enumerate(lines):
                if '保單年度終結' in line and '繳付保費' in line and '退保價值' in line:
                    print(f"  → 第{page_idx + 1}页找到表头（行{i}）")
                    header_found = True

                    # 继续向下找数据行（跳过多行表头）
                    for j in range(i + 1, min(i + 15, len(lines))):
                        data_line = lines[j]
                        if data_line.strip() and data_line[0].isdigit():
                            data_start_idx = j
                            print(f"     数据从行{j}开始")
                            break
                    break

            if not header_found:
                continue

            # 提取数据
            for line_idx in range(data_start_idx, len(lines)):
                line = lines[line_idx].strip()

                if not line:
                    continue

                # 检查是否到达数据结束
                if line.startswith('備註') or line.startswith('@ANB'):
                    break

                # 使用正则表达式匹配6列数据
                # 示例: 1 100,000 0 0 0 0
                # 示例: 3 300,000 59,210 7,500 57,725 124,435
                pattern = r'^(\d+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)'
                match = re.match(pattern, line)

                if match:
                    year = int(match.group(1))
                    premium = int(match.group(2).replace(',', ''))
                    cv = int(match.group(6).replace(',', ''))

                    # 避免重复添加相同年份
                    if not any(d['year'] == year for d in data):
                        print(f"  → 第{year}年: 保费={premium:,}, 现金价值={cv:,}", flush=True)

                        # ⭐ 计算年龄：投保年龄 + 保单年度
                        # 如果没有提取到投保年龄，使用默认值1（避免age=0）
                        age = (insured_age if insured_age is not None else 1) + year

                        data.append({
                            'year': year,
                            'age': age,  # ⭐ 使用正确的投保年龄计算
                            'premium': premium,
                            'withdrawal': 0,
                            'cashValue': cv,
                            'withdrawalRate': 0,
                            'multiple': 0
                        })

    print(f"  ✅ 不提取方案提取完成: {len(data)}年")
    return data


def extract_withdrawal(pdf, insured_age=None):
    """
    提取提取方案数据
    页面: 第16-20页（索引15-19）- 需要自动检测
    数据格式: 8列
    列说明：
    1. 保单年度终结
    2. 繳付保費總額(9)
    3. 該年度提取之總額(1)(7)
    4. 現金提取後之名義金額
    5-7. 中间列（保證金額、累積歸原紅利、終期紅利）
    8. 退保價值總額 (A)+(B)+(C)

    参数:
        insured_age: 投保年龄（从PDF提取，如果为None则使用默认值）
    """
    print(f"\n  📋 开始提取提取方案数据...")
    data = []

    # 搜索第15-20页（索引14-19），自动检测包含"退保價值"的页面
    for page_idx in range(14, min(20, len(pdf.pages))):
        page = pdf.pages[page_idx]
        text = page.extract_text()
        lines = text.split('\n')

        # 查找表头 - 必须包含"退保價值"
        header_found = False
        data_start_idx = 0

        # 先检查这一页是否包含"退保價值"
        page_has_cash_value = any('退保價值' in line for line in lines)

        if not page_has_cash_value:
            continue  # 跳过不包含退保价值的页面（如身故赔偿表）

        for i, line in enumerate(lines):
            if '保單年度' in line and '繳付保費' in line and '提取之' in line and '退保價值' in line:
                print(f"  → 第{page_idx + 1}页找到表头（行{i}）")
                header_found = True

                # 继续向下找数据行（跳过多行表头）
                for j in range(i + 1, min(i + 15, len(lines))):
                    data_line = lines[j]
                    if data_line.strip() and data_line[0].isdigit():
                        data_start_idx = j
                        print(f"     数据从行{j}开始")
                        break
                break

        if not header_found:
            continue

        # 提取数据
        for line_idx in range(data_start_idx, len(lines)):
            line = lines[line_idx].strip()

            if not line:
                continue

            # 检查是否到达数据结束
            if line.startswith('備註') or line.startswith('@ANB'):
                break

            # 使用正则表达式匹配8列数据
            # 示例: 1 100,000 0 500,000 0 0 0 0
            # 示例: 6 493,764 35,000 493,764 202,507 0 139,396 341,903
            pattern = r'^(\d+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)'
            match = re.match(pattern, line)

            if match:
                year = int(match.group(1))
                premium = int(match.group(2).replace(',', ''))
                withdrawal = int(match.group(3).replace(',', ''))
                cv = int(match.group(8).replace(',', ''))

                # 避免重复添加相同年份
                if not any(d['year'] == year for d in data):
                    print(f"  → 第{year}年: 保费={premium:,}, 提取={withdrawal:,}, 现金价值={cv:,}", flush=True)

                    # ⭐ 计算年龄：投保年龄 + 保单年度
                    # 如果没有提取到投保年龄，使用默认值1（避免age=0）
                    age = (insured_age if insured_age is not None else 1) + year

                    data.append({
                        'year': year,
                        'age': age,  # ⭐ 使用正确的投保年龄计算
                        'premium': premium,
                        'withdrawal': withdrawal,
                        'cashValue': cv,
                        'withdrawalRate': 0,
                        'multiple': 0
                    })

    print(f"  ✅ 提取方案提取完成: {len(data)}年")
    return data


if __name__ == '__main__':
    print("\n" + "="*100)
    print("🚀 保诚信守明天 PDF解析服务器")
    print("📍 端口: 5006")
    print("="*100 + "\n")

    app.run(host='0.0.0.0', port=5006, debug=True)
