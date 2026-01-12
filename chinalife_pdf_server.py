#!/usr/bin/env python3
"""
中国人寿 PDF解析服务器
智裕世代多元货币储蓄计划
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
    return send_from_directory('.', 'products/chinalife/chinalife_proposal.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)

@app.route('/api/parse-pdf', methods=['POST'])
def parse_pdf():
    """解析中国人寿PDF文件"""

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
        print(f"📄 收到中国人寿PDF文件: {file.filename}")
        print(f"文件大小: {file.content_length / 1024:.2f} KB")

        # 将文件读入内存
        pdf_bytes = file.read()
        pdf_file = io.BytesIO(pdf_bytes)

        print(f"✅ 文件已加载到内存")

        # 解析PDF
        result = parse_chinalife_pdf_from_memory(pdf_file)

        print(f"✅ PDF解析完成")
        print(f"📊 识别结果: {result['schemeDescription']}")
        print(f"📊 数据年份: {len(result['data'])}年")

        return jsonify(result)

    except Exception as e:
        import traceback
        print(f"❌ 错误: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e), 'detail': traceback.format_exc()}), 500


def parse_chinalife_pdf_from_memory(pdf_file):
    """从内存中的BytesIO对象解析中国人寿PDF"""

    try:
        with pdfplumber.open(pdf_file) as pdf:
            total_pages = len(pdf.pages)
            print(f"  📄 PDF总页数: {total_pages}")

            # ⭐ 从第1页提取投保年龄
            insured_age = None
            try:
                page_1 = pdf.pages[0]
                text_1 = page_1.extract_text()
                lines_1 = text_1.split('\n')

                for line in lines_1:
                    # 中国寿格式: "年齡 : 0" 或 "年齡： 50"
                    if '年齡' in line or '年龄' in line:
                        # 匹配"年齡 : 数字"或"年齡： 数字"格式
                        age_match = re.search(r'[年齡年龄]\s*[:：]\s*(\d+)', line)
                        if age_match:
                            age_str = age_match.group(1)
                            age_num = int(age_str)
                            # 验证年龄合理性（0-138岁）
                            if 0 <= age_num <= 138:
                                insured_age = age_num
                                print(f"  ✅ 从PDF提取投保年龄: {insured_age}岁")
                                print(f"     原文: {line.strip()}")
                                break
            except Exception as e:
                print(f"  ⚠️  无法提取投保年龄: {e}")

            result = {
                'success': True,
                'insuredAge': insured_age,
                'schemeType': None,
                'schemeDescription': '',
                'data': []
            }

            # ⭐ 检测方案类型（不提取 vs 提取）
            # 通过检查第14页是否有"现金提取"列来判断
            print(f"\n  🔍 检测方案类型...")

            scheme_type = 'none_withdrawal'  # 默认不提取

            try:
                # 检查第14页（索引13）
                print(f"  📄 PDF总页数: {total_pages}")
                if total_pages > 13:
                    check_page = pdf.pages[13]
                    check_text = check_page.extract_text()

                    # 调试：显示提取的文本片段
                    print(f"  📝 第14页文本长度: {len(check_text)}")
                    print(f"  🔍 包含'現金提取': {'現金提取' in check_text}")
                    print(f"  🔍 包含'现金提取': {'现金提取' in check_text}")

                    # 显示前500个字符用于调试
                    if check_text:
                        preview = check_text[:500].replace('\n', ' ')
                        print(f"  📄 文本预览: {preview}...")

                    # 检查繁体和简体"现金提取"
                    if '現金提取' in check_text or '现金提取' in check_text:
                        scheme_type = 'withdrawal'
                        print(f"  ✅ 检测到：提取方案")
                    else:
                        scheme_type = 'none_withdrawal'
                        print(f"  ✅ 检测到：不提取方案")
                else:
                    scheme_type = 'none_withdrawal'
                    print(f"  ⚠️  PDF页数不足，默认为不提取方案")
            except Exception as e:
                print(f"  ⚠️  方案检测失败: {e}")
                scheme_type = 'none_withdrawal'

            # ⭐ 提取数据
            if scheme_type == 'none_withdrawal':
                print(f"\n  📊 提取不提取方案数据...")
                data = extract_none_withdrawal(pdf, insured_age)
                result['schemeDescription'] = '不提取方案（官方数据）'
            else:
                print(f"\n  📊 提取提取方案数据...")
                data = extract_withdrawal(pdf, insured_age)
                result['schemeDescription'] = '提取方案（官方数据）'

            result['data'] = data

            return result

    except Exception as e:
        import traceback
        print(f"❌ 解析错误: {str(e)}")
        print(traceback.format_exc())
        raise


def extract_none_withdrawal(pdf, insured_age=None):
    """
    提取不提取方案数据

    中国寿产品特性：
    - 数据在第12-15页（索引11-14）
    - 表头：保单年度终结、缴付保费总额（A）、保证金额、非保证金额、退保发还金额总额（B）+（C）+（D）
    - 抓取列：列1（保单年度）、列2（缴付保费总额）、列5（退保发还金额总额）
    """

    data = []
    seen_years = set()  # 用于去重

    # 搜索第12-15页（索引11-14）
    page_indices = [11, 12, 13, 14]

    for page_idx in page_indices:
        if page_idx >= len(pdf.pages):
            break

        page = pdf.pages[page_idx]
        print(f"  📄 处理第{page_idx + 1}页...")

        try:
            text = page.extract_text()
            if not text:
                continue

            lines = text.split('\n')

            # 查找数据开始行
            data_start_index = -1
            for i, line in enumerate(lines):
                stripped = line.strip()
                # 查找以数字开头的数据行
                if stripped and re.match(r'^\d+\s+[\d,]+', stripped):
                    # 验证这一行是否有足够的数据（至少5列）
                    parts = stripped.split()
                    if len(parts) >= 5:
                        data_start_index = i
                        print(f"  ✅ 找到数据开始行: 第{i}行")
                        break

            if data_start_index == -1:
                print(f"  ⚠️  未找到数据行，跳过此页")
                continue

            # 从数据开始行解析
            data_lines = lines[data_start_index:]

            # 解析数据行
            for line in data_lines:
                line = line.strip()
                if not line:
                    continue

                # 跳过非数据行
                if not re.match(r'^\d+', line):
                    continue

                # ⭐ 提取8列数据
                parts = line.split()

                # 验证列数（至少5列）
                if len(parts) < 5:
                    continue

                try:
                    year = int(parts[0])  # 列1：保单年度
                    paid = int(parts[1].replace(',', ''))  # 列2：缴付保费总额
                    cv = int(parts[4].replace(',', ''))  # 列5：退保发还金额总额（B）+（C）+（D）

                    # 去重：只保留第一次出现的年度
                    if year in seen_years:
                        continue
                    seen_years.add(year)

                    # 计算年龄（如果PDF中没有年龄列）
                    if insured_age is not None:
                        age = insured_age + year
                    else:
                        age = year  # 默认值

                    # 验证数据合理性
                    if year < 1 or year > 138:  # 中国寿到138岁
                        continue

                    data.append({
                        'year': year,
                        'age': age,
                        'paid': paid,
                        'expectedCV': cv,
                        'withdrawal': 0
                    })
                except (ValueError, IndexError) as e:
                    print(f"  ⚠️  解析行失败: {line[:50]}... 错误: {e}")
                    continue

        except Exception as e:
            print(f"  ⚠️  页面处理错误: {e}")
            import traceback
            traceback.print_exc()
            continue

    # 按年份排序
    data.sort(key=lambda x: x['year'])

    print(f"  ✅ 不提取方案：提取{len(data)}年数据")

    # 验证数据完整性
    if len(data) > 0:
        print(f"     年龄范围: {data[0]['age']}岁 - {data[-1]['age']}岁")
        print(f"     年份范围: 第{data[0]['year']}年 - 第{data[-1]['year']}年")

    return data


def extract_withdrawal(pdf, insured_age=None):
    """
    提取提取方案数据

    中国寿产品特性：
    - 数据在第14-19页（索引13-18）
    - 列1包含"保单年度/年龄"（如"1/51歲"）
    - 抓取列：列1（分离年度和年龄）、列2（缴付保费）、列4（现金提取金额）、列7（退保价值总额）
    """

    data = []
    seen_years = set()  # 用于去重

    # 搜索第14-19页（索引13-18）
    page_indices = [13, 14, 15, 16, 17, 18]

    for page_idx in page_indices:
        if page_idx >= len(pdf.pages):
            break

        page = pdf.pages[page_idx]
        print(f"  📄 处理第{page_idx + 1}页...")

        try:
            text = page.extract_text()
            if not text:
                continue

            lines = text.split('\n')

            # 查找数据开始行
            data_start_index = -1
            for i, line in enumerate(lines):
                stripped = line.strip()
                # 查找包含"年度/年龄"格式的数据行
                if stripped and re.match(r'^\d+/\d+', stripped):
                    # 验证这一行是否有足够的数据（至少7列）
                    parts = stripped.split()
                    if len(parts) >= 7:
                        data_start_index = i
                        print(f"  ✅ 找到数据开始行: 第{i}行")
                        break

            if data_start_index == -1:
                print(f"  ⚠️  未找到数据行，跳过此页")
                continue

            # 从数据开始行解析
            data_lines = lines[data_start_index:]

            # 解析数据行
            for line in data_lines:
                line = line.strip()
                if not line:
                    continue

                # 跳过非数据行
                if not re.match(r'^\d+/', line):
                    continue

                # ⭐ 提取数据（列1需要分离年度和年龄）
                parts = line.split()

                # 验证列数（至少7列）
                if len(parts) < 7:
                    continue

                try:
                    # 列1: "1/51歲" → 分离年度和年龄
                    year_age = parts[0]
                    if '/' in year_age:
                        year_str, age_str = year_age.split('/')
                        year = int(year_str)
                        # age_str可能是"51歲"，需要提取数字
                        age_match = re.search(r'(\d+)', age_str)
                        if age_match:
                            age = int(age_match.group(1))
                        else:
                            age = year  # 如果无法提取，使用年度

                    paid = int(parts[1].replace(',', ''))  # 列2：缴付保费总额
                    withdrawal = int(parts[3].replace(',', ''))  # 列4：现金提取金额
                    cv = int(parts[6].replace(',', ''))  # 列7：退保发还金额总额

                    # 去重：只保留第一次出现的年度
                    if year in seen_years:
                        continue
                    seen_years.add(year)

                    # 验证数据合理性
                    if year < 1 or year > 138:  # 中国寿到138岁
                        continue

                    data.append({
                        'year': year,
                        'age': age,
                        'paid': paid,
                        'withdrawal': withdrawal,
                        'expectedCV': cv
                    })
                except (ValueError, IndexError) as e:
                    print(f"  ⚠️  解析行失败: {line[:50]}... 错误: {e}")
                    continue

        except Exception as e:
            print(f"  ⚠️  页面处理错误: {e}")
            import traceback
            traceback.print_exc()
            continue

    # 按年份排序
    data.sort(key=lambda x: x['year'])

    print(f"  ✅ 提取方案：提取{len(data)}年数据")

    # 验证数据完整性
    if len(data) > 0:
        print(f"     年龄范围: {data[0]['age']}岁 - {data[-1]['age']}岁")
        print(f"     年份范围: 第{data[0]['year']}年 - 第{data[-1]['year']}年")

    return data


if __name__ == '__main__':
    print("\n" + "="*100)
    print("🚀 中国人寿 PDF解析服务器")
    print("   产品：智裕世代多元货币储蓄计划")
    print("   端口：5008")
    print("="*100 + "\n")

    app.run(host='0.0.0.0', port=5008, debug=True)
