#!/usr/bin/env python3
"""
宏利宏挚家传承保险计划 PDF解析服务器
基于友邦AIA的实现，针对宏利PDF格式调整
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
    return send_from_directory('.', 'manlife_proposal.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)

@app.route('/api/parse-pdf', methods=['POST'])
def parse_pdf():
    """解析宏利PDF文件"""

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
        print(f"📄 收到宏利PDF文件: {file.filename}")
        print(f"文件大小: {file.content_length / 1024:.2f} KB")

        # 将文件读入内存
        pdf_bytes = file.read()
        pdf_file = io.BytesIO(pdf_bytes)

        print(f"✅ 文件已加载到内存")

        # 解析PDF
        result = parse_manlife_pdf_from_memory(pdf_file)

        print(f"✅ PDF解析完成")

        return jsonify(result)

    except Exception as e:
        import traceback
        print(f"❌ 错误: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e), 'detail': traceback.format_exc()}), 500


def parse_manlife_pdf_from_memory(pdf_file):
    """从内存中的BytesIO对象解析宏利宏挚家传承保险计划 PDF"""

    try:
        with pdfplumber.open(pdf_file) as pdf:
            result = {
                'success': True,
                'product': '宏利宏挚家传承保险计划',
                'currency': 'USD',
                'annualPremium': 0,
                'totalPremium': 0,
                'premiumPeriod': 5,
                'scheme': 'unknown',
                'schemeDescription': '',
                'withdrawalAmount': 0,
                'withdrawalStartYear': None,
                'insuredAge': None,
                'data': []
            }

            # 0. 从首页提取被保险人年龄
            try:
                first_page = pdf.pages[0]
                text = first_page.extract_text()
                if text:
                    # 匹配 "年齡：" 或 "年龄：" 或 "投保年龄" 后面的数字
                    age_match = re.search(r'年[齡龄][：:\s]*([0-9]+)', text)
                    if not age_match:
                        age_match = re.search(r'Age[：:\s]*([0-9]+)', text)
                    if not age_match:
                        age_match = re.search(r'投保年龄[：:\s]*([0-9]+)', text)

                    if age_match:
                        age = int(age_match.group(1))
                        if 0 < age <= 120:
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

    判断依据：
    - 检查PDF总页数
    - 检查特定页面的内容特征
    """
    print(f"  🔍 检测方案类型...")

    total_pages = len(pdf.pages)
    
    # 方法1: 通过总页数判断
    if total_pages <= 15:
        print(f"  → 页数{total_pages}页，判断为不提取方案")
        return 'none'
    elif total_pages >= 20:
        print(f"  → 页数{total_pages}页，判断为提取方案")
        return 'withdrawal'

    # 方法2: 检查第10页内容
    try:
        if total_pages >= 10:
            page10 = pdf.pages[9]
            text = page10.extract_text()

            if '提取' in text or 'Withdrawal' in text or '支取' in text:
                print(f"  → 第10页包含'提取'字样，判断为提取方案")
                return 'withdrawal'
            else:
                print(f"  → 第10页无提取字样，判断为不提取方案")
                return 'none'
    except:
        pass

    # 默认返回不提取
    print(f"  → 默认判断为不提取方案")
    return 'none'


def extract_none_withdrawal(pdf, result):
    """
    提取不提取方案数据
    页面: 第4-8页（索引3-7）
    """
    data = []

    try:
        # 搜索第4-8页，查找不提取数据表
        for page_idx in range(3, min(8, len(pdf.pages))):
            page = pdf.pages[page_idx]
            text = page.extract_text()
            lines = text.split('\n')

            for line in lines:
                # 匹配数据行：年龄 保单年度 缴付保费总额 退保价值总额
                # 示例：30 1 100,000 0
                pattern = r'^(\d+)\s+(\d+)\s+([\d,]+)\s+([\d,]+)'
                match = re.match(pattern, line)

                if match:
                    try:
                        age = int(match.group(1))
                        year = int(match.group(2))
                        premium = int(match.group(3).replace(',', ''))
                        cv = int(match.group(4).replace(',', ''))

                        if year > 0 and year <= 120:
                            data.append({
                                'age': age,
                                'year': year,
                                'premium': premium if year <= 5 else result['totalPremium'],
                                'withdrawal': 0,
                                'cashValue': cv,
                                'withdrawalRate': 0,
                                'multiple': round(cv / result['totalPremium'], 2) if result['totalPremium'] > 0 else 0
                            })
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
    页面: 根据PDF格式动态查找
    """
    data = []

    try:
        # 搜索第10-30页，查找提取数据表
        for page_idx in range(9, min(30, len(pdf.pages))):
            page = pdf.pages[page_idx]
            text = page.extract_text()
            lines = text.split('\n')

            # 查找表格头标记
            table_start = -1
            for i, line in enumerate(lines):
                if '退保价值' in line or '现金价值' in line or 'Cash Value' in line:
                    # 检查前面的标题
                    header_lines = lines[max(0, i-10):i]

                    has_withdrawal = any('提取' in ln or 'Withdrawal' in ln or '支取' in ln 
                                        for ln in header_lines)

                    if has_withdrawal:
                        table_start = i + 1
                        print(f"  → 第 {page_idx + 1} 页找到提取数据表头")
                        break

            if table_start == -1:
                continue

            # 提取数据
            for line in lines[table_start:]:
                if not line.strip():
                    continue

                parts = line.split()
                if len(parts) >= 5:
                    try:
                        year = None
                        for i, part in enumerate(parts):
                            if part.isdigit() and 1 <= int(part) <= 120:
                                year = int(part)
                                break

                        if year:
                            cv = 0
                            withdrawal = 0

                            for part in parts:
                                part_clean = part.replace(',', '').replace('$', '').replace('-', '').strip()
                                if part_clean and part_clean.replace('.', '').isdigit():
                                    value = int(float(part_clean))
                                    if value > 0 and cv == 0:
                                        cv = value
                                    elif withdrawal == 0 and cv > 0:
                                        withdrawal = value

                            data.append({
                                'age': year + (result.get('insuredAge') or 30),
                                'year': year,
                                'premium': result['annualPremium'] if year <= 5 else result['totalPremium'],
                                'withdrawal': withdrawal,
                                'cashValue': cv,
                                'withdrawalRate': round(withdrawal / result['totalPremium'] * 100, 2) if result['totalPremium'] > 0 else 0,
                                'multiple': round(cv / result['totalPremium'], 2) if result['totalPremium'] > 0 else 0
                            })
                    except (ValueError, TypeError):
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
    port = 5004
    print(f"\n{'='*100}")
    print(f"🚀 宏利宏挚家传承保险计划 PDF解析服务器")
    print(f"{'='*100}")
    print(f"\n访问地址: http://localhost:{port}")
    print(f"\n功能:")
    print(f"  - 上传宏利宏挚家传承保险计划官方PDF")
    print(f"  - 自动识别方案类型（不提取/提取）")
    print(f"  - 提取所有年份数据")
    print(f"  - 返回简易计划书数据")
    print(f"\n按 Ctrl+C 停止服务器")
    print(f"{'='*100}\n")

    app.run(host='0.0.0.0', port=port, debug=True)
