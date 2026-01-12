#!/usr/bin/env python3
"""
友邦寰宇盈活 PDF解析服务器
自动识别不提领和提领两种方案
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
    return send_from_directory('.', 'products/aia/aia_proposal.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)

@app.route('/api/parse-pdf', methods=['POST'])
def parse_pdf():
    """解析友邦PDF文件"""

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
        print(f"📄 收到友邦PDF文件: {file.filename}")
        print(f"文件大小: {file.content_length / 1024:.2f} KB")

        # 将文件读入内存
        pdf_bytes = file.read()
        pdf_file = io.BytesIO(pdf_bytes)

        print(f"✅ 文件已加载到内存")

        # 解析PDF
        result = parse_aia_pdf_from_memory(pdf_file)

        print(f"✅ PDF解析完成")
        print(f"📊 识别结果: {result['schemeDescription']}")
        print(f"📊 数据年份: {len(result['data'])}年")

        return jsonify(result)

    except Exception as e:
        import traceback
        print(f"❌ 错误: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e), 'detail': traceback.format_exc()}), 500


def parse_aia_pdf_from_memory(pdf_file):
    """从内存中的BytesIO对象解析友邦寰宇盈活 PDF"""

    try:
        with pdfplumber.open(pdf_file) as pdf:
            total_pages = len(pdf.pages)
            print(f"  📄 PDF总页数: {total_pages}")

            result = {
                'success': True,
                'product': '友邦寰宇盈活储蓄保险',
                'currency': 'USD',
                'annualPremium': 0,
                'totalPremium': 0,
                'premiumPeriod': 5,
                'scheme': 'unknown',
                'schemeDescription': '',
                'withdrawalAmount': 0,
                'insuredAge': None,
                'data': []
            }

            # 🔍 步骤1: 检测PDF类型（不提领 or 提领）
            scheme_type = detect_scheme_type(pdf, total_pages)
            result['scheme'] = scheme_type

            if scheme_type == 'none':
                # 不提领方案
                print(f"  ✅ 识别为: 不提领方案")
                result['schemeDescription'] = '不提取方案（官方数据）'
                data = extract_none_withdrawal(pdf)
                result['data'] = data

                if len(data) > 0:
                    result['totalPremium'] = data[-1]['total_premium']
                    result['annualPremium'] = result['totalPremium'] // 5

            elif scheme_type == 'withdrawal':
                # 提领方案
                print(f"  ✅ 识别为: 提领方案")
                result['schemeDescription'] = '提取方案（第5年开始每年提取）'
                data = extract_withdrawal(pdf)
                result['data'] = data

                if len(data) > 0:
                    # 查找提取金额
                    for row in data:
                        if row['withdrawal_amount'] > 0:
                            result['withdrawalAmount'] = row['withdrawal_amount']
                            break

                    # 总保费取最大值（第5年）
                    for row in data:
                        if row['year'] == 5:
                            result['totalPremium'] = row['total_premium']
                            result['annualPremium'] = result['totalPremium'] // 5
                            break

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


def detect_scheme_type(pdf, total_pages):
    """
    检测PDF类型：不提领 or 提领

    判断依据：
    - 不提领PDF：15页左右
    - 提领PDF：27页左右
    - 或者通过检查特定页面的内容特征
    """

    print(f"  🔍 检测方案类型...")

    # 方法1: 通过总页数判断
    if total_pages <= 20:
        print(f"  → 页数{total_pages}页，判断为不提领方案")
        return 'none'
    elif total_pages >= 25:
        print(f"  → 页数{total_pages}页，判断为提领方案")
        return 'withdrawal'

    # 方法2: 通过检查第17页内容判断
    try:
        if total_pages >= 17:
            page17 = pdf.pages[16]
            text = page17.extract_text()

            if '提取金额' in text or '提取' in text:
                print(f"  → 第17页包含'提取'字样，判断为提领方案")
                return 'withdrawal'
            else:
                print(f"  → 第17页无提取字样，判断为不提领方案")
                return 'none'
    except:
        pass

    # 默认返回不提领
    print(f"  → 默认判断为不提领方案")
    return 'none'


def extract_none_withdrawal(pdf):
    """
    提取不提领方案数据
    页面: 第12-22页（索引11-21），扩展到第22页确保抓取第20、21页数据

    友邦PDF数据分布特点：
    - 第20页（索引19）：保单年度46-69年
    - 第21页（索引20）：保单年度70-92年
    - 需要遍历所有页面并去重
    """
    data = []

    try:
        # 扩展到索引21（第22页），确保包含所有数据页
        for page_idx in [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]:
            if page_idx >= len(pdf.pages):
                break

            page = pdf.pages[page_idx]
            text = page.extract_text()
            lines = text.split('\n')

            for line in lines:
                if not line.strip() or '年龄' in line or '保单' in line or '缴付' in line or '(A)' in line:
                    continue

                parts = line.split()
                if len(parts) >= 7:
                    try:
                        age = int(parts[0])
                        year = int(parts[1])
                        total_premium = int(parts[2].replace(',', ''))
                        cash_value = int(parts[6].replace(',', ''))

                        if year > 0 and year not in [d['year'] for d in data]:
                            data.append({
                                'age': age,
                                'year': year,
                                'total_premium': total_premium,
                                'cash_value': cash_value
                            })
                    except (ValueError, TypeError, IndexError):
                        continue

        data.sort(key=lambda x: x['year'])
        print(f"  ✅ 不提领数据提取完成: {len(data)}年")
        return data

    except Exception as e:
        print(f"  ❌ 不提领数据提取失败: {e}")
        return []


def extract_withdrawal(pdf):
    """
    提取提领方案数据
    数据页: 第17-26页（索引16-25），扩展到第26页确保抓取第20、21、22页数据

    表格结构:
    - 第1列: 年龄
    - 第2列: 保单年度
    - 第3列: 缴付保费总额
    - 第4列: 现金提取金额
    - 第9列: 现金提取后退保发还金额 (A)+(B)+(C)

    检测标准:
    - 包含缴付保费关键词（确保是完整表格）
    - 包含 (A) (B) (C) (A)+(B)+(C) 标记
    """
    data = []

    try:
        # 检查第17-26页（索引16-25），扩展范围确保包含所有数据页
        for page_idx in range(16, min(26, len(pdf.pages))):
            page = pdf.pages[page_idx]
            text = page.extract_text()
            lines = text.split('\n')

            # 查找数据开始位置（通过 (A)+(B)+(C) 标记）
            data_start_line = -1

            for i in range(len(lines)):
                line = lines[i].strip()

                # 查找 (A) (B) (C) (A)+(B)+(C) 标记（可能有不同格式）
                if '(A) (B) (C) (A)+(B)+(C)' not in line:
                    continue

                # 验证前面几行是否包含4个关键词
                header_lines = lines[max(0, i-8):i]

                has_age = any('年龄' in line for line in header_lines)
                has_year = any('年度' in line or '保单年度' in line for line in header_lines)
                has_premium = any('缴付保费' in line for line in header_lines)
                has_withdrawal = any('现金提取' in line for line in header_lines)

                if has_age and has_year and has_premium and has_withdrawal:
                    data_start_line = i + 1
                    print(f"  → 第 {page_idx + 1} 页找到数据表头")
                    break

            if data_start_line == -1:
                continue

            # 从数据开始行提取数据
            for line in lines[data_start_line:]:
                if not line.strip():
                    continue

                parts = line.split()
                if len(parts) >= 9:
                    try:
                        age = int(parts[0])
                        year = int(parts[1])
                        total_premium = int(parts[2].replace(',', ''))
                        withdrawal_amount = int(parts[3].replace(',', ''))
                        cash_value = int(parts[8].replace(',', ''))

                        # 只添加有效数据（现金价值大于0）
                        if year > 0 and cash_value > 0 and year not in [d['year'] for d in data]:
                            data.append({
                                'age': age,
                                'year': year,
                                'total_premium': total_premium,
                                'withdrawal_amount': withdrawal_amount,
                                'cash_value': cash_value
                            })
                    except (ValueError, TypeError, IndexError):
                        continue

        # ⭐ 修复：删除break逻辑，让代码像不提取方案一样遍历所有页面
        # 这样才能抓取第20、21、22页的数据

        data.sort(key=lambda x: x['year'])
        print(f"  ✅ 提领数据提取完成: {len(data)}年")
        return data

    except Exception as e:
        print(f"  ❌ 提领数据提取失败: {e}")
        return []


if __name__ == '__main__':
    port = 5002
    print(f"\n{'='*100}")
    print(f"🚀 友邦寰宇盈活 PDF解析服务器")
    print(f"{'='*100}")
    print(f"\n访问地址: http://localhost:{port}")
    print(f"\n功能:")
    print(f"  - 上传友邦寰宇盈活官方PDF（不提领 or 提领）")
    print(f"  - 自动识别方案类型")
    print(f"  - 提取所有年份数据")
    print(f"  - 返回简易计划书数据")
    print(f"\n按 Ctrl+C 停止服务器")
    print(f"{'='*100}\n")

    app.run(host='0.0.0.0', port=port, debug=True)
