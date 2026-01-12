#!/usr/bin/env python3
"""
太平洋保险 PDF解析服务器
世代悦享2储蓄产品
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
    return send_from_directory('.', 'products/yflife/yflife_proposal.html')

@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)

@app.route('/api/parse-pdf', methods=['POST'])
def parse_pdf():
    """解析太平洋保险PDF文件"""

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
        print(f"📄 收到太平洋保险PDF文件: {file.filename}")
        print(f"文件大小: {file.content_length / 1024:.2f} KB")

        # 将文件读入内存
        pdf_bytes = file.read()
        pdf_file = io.BytesIO(pdf_bytes)

        print(f"✅ 文件已加载到内存")

        # 解析PDF
        result = parse_cpic_pdf_from_memory(pdf_file)

        print(f"✅ PDF解析完成")
        print(f"📊 识别结果: {result['schemeDescription']}")
        print(f"📊 数据年份: {len(result['data'])}年")

        return jsonify(result)

    except Exception as e:
        import traceback
        print(f"❌ 错误: {str(e)}")
        print(traceback.format_exc())
        return jsonify({'success': False, 'error': str(e), 'detail': traceback.format_exc()}), 500


def parse_cpic_pdf_from_memory(pdf_file):
    """从内存中的BytesIO对象解析太平洋保险PDF"""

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
                    # 查找年龄信息（多种格式）
                    # 太平洋保险格式: "年齡： 1" 或 "年龄： 1"
                    # 其他格式: "年龄：1歲", "Age: 1", "投保年齡：1", "1歲" 等
                    if '年齡' in line or '年龄' in line or 'Age' in line.lower():
                        # 优先匹配"年齡/年龄： 数字"格式（太平洋保险）
                        age_match = re.search(r'[年齡年龄]\s*[:：]\s*(\d+)', line)
                        if not age_match:
                            # 尝试匹配"数字歲/岁"格式
                            age_match = re.search(r'(\d+)\s*[歲岁]', line)
                        if not age_match:
                            # 尝试匹配"Age: 数字"格式
                            age_match = re.search(r'[Aa]ge\s*[:：]?\s*(\d+)', line)

                        if age_match:
                            age_str = age_match.group(1)
                            # 验证年龄合理性（1-130岁，太平洋保险到130岁）
                            age_num = int(age_str)
                            if 1 <= age_num <= 130:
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
            # 太平洋保险产品：不提取和提取方案表头相同，都需要检查实际数据中的提取金额列

            print(f"\n  🔍 检测方案类型...")

            scheme_type = 'none_withdrawal'  # 默认不提取

            try:
                # 先提取数据并检查是否有提取金额
                test_data = extract_data_with_withdrawal_check(pdf, insured_age)

                # 检查数据中是否有非零的提取金额
                has_withdrawal = False
                if test_data and len(test_data) > 0:
                    # 检查所有年份的提取金额
                    for item in test_data:
                        if item.get('withdrawal', 0) > 0:
                            has_withdrawal = True
                            break

                if has_withdrawal:
                    scheme_type = 'withdrawal'
                    print(f"  ✅ 检测到：提取方案（发现非零提取金额）")
                    result['schemeDescription'] = '提取方案（官方数据）'
                else:
                    scheme_type = 'none_withdrawal'
                    print(f"  ✅ 检测到：不提取方案（所有提取金额为0）")
                    result['schemeDescription'] = '不提取方案（官方数据）'

                data = test_data

            except Exception as e:
                print(f"  ⚠️  方案检测失败: {e}")
                import traceback
                traceback.print_exc()
                print(f"  ⚠️  使用默认不提取方案")
                data = extract_data_generic(pdf, insured_age, include_withdrawal=False)
                result['schemeDescription'] = '不提取方案（官方数据）'
                scheme_type = 'none_withdrawal'

            result['data'] = data

            return result

    except Exception as e:
        import traceback
        print(f"❌ 解析错误: {str(e)}")
        print(traceback.format_exc())
        raise


def extract_data_generic(pdf, insured_age=None, include_withdrawal=True):
    """
    通用数据提取函数（太平洋保险产品）

    参数:
    - pdf: PDF对象
    - insured_age: 投保年龄
    - include_withdrawal: 是否包含提取金额列

    返回:
    - 数据列表
    """

    data = []
    seen_years = set()  # 用于去重

    # 搜索第7-9页（索引6-8）
    page_indices = [6, 7, 8]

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

            # 查找数据开始行（包含数字且以数字开头）
            data_start_index = -1
            for i, line in enumerate(lines):
                stripped = line.strip()
                # 查找以数字开头的数据行（如 "2 1 100,000 0..."）
                if stripped and re.match(r'^\d+\s+\d+', stripped):
                    # 验证这一行是否有足够的数据（至少8个数字字段）
                    parts = stripped.split()
                    if len(parts) >= 8:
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

                # ⭐ 提取11列数据
                # 格式: 年龄 年度 缴费 提取(A) 保证(B) 累积(C) 终期(D) 退保总额(E) 已提取(F) 名义(G)
                parts = line.split()

                # 验证列数
                if len(parts) < 8:
                    continue

                try:
                    age = int(parts[0])
                    year = int(parts[1])
                    paid = int(parts[2].replace(',', ''))
                    withdrawal = int(parts[3].replace(',', '')) if include_withdrawal else 0  # 列4是提取金额
                    cv = int(parts[7].replace(',', ''))  # 列8是退保价值总额

                    # 去重：只保留第一次出现的年度
                    if year in seen_years:
                        continue
                    seen_years.add(year)

                    # 验证数据合理性
                    if year < 1 or year > 130:  # 太平洋保险到130岁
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

    print(f"  ✅ 提取数据：{len(data)}年")

    # 验证数据完整性
    if len(data) > 0:
        print(f"     年龄范围: {data[0]['age']}岁 - {data[-1]['age']}岁")
        print(f"     年份范围: 第{data[0]['year']}年 - 第{data[-1]['year']}年")

    return data


def extract_data_with_withdrawal_check(pdf, insured_age=None):
    """提取数据并包含提取金额列（用于方案类型检测）"""
    return extract_data_generic(pdf, insured_age, include_withdrawal=True)


def extract_none_withdrawal(pdf, insured_age=None):
    """
    提取不提取方案数据

    太平洋保险产品特性：
    - 数据在第7-9页（索引6-8）
    - 表头分散在多行
    - 数据格式：年龄 保单年度 缴付保费 提取 保证(A) 累积红利(B) 终期红利(C) 退保总额(D) 已提取总额 名义金额
    - 抓取列：列1（年龄）、列2（保单年度）、列3（缴付保费）、列8（退保价值总额）
    """

    data = []
    seen_years = set()  # 用于去重

    # 搜索第7-9页（索引6-8）
    page_indices = [6, 7, 8]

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

            # 查找数据开始行（包含数字且以数字开头）
            data_start_index = -1
            for i, line in enumerate(lines):
                stripped = line.strip()
                # 查找以数字开头的数据行（如 "2 1 100,000 0..."）
                if stripped and re.match(r'^\d+\s+\d+', stripped):
                    # 验证这一行是否有足够的数据（至少8个数字字段）
                    parts = stripped.split()
                    if len(parts) >= 8:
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

                # ⭐ 使用正则表达式提取11列数据
                # 格式: 年龄 年度 缴费 提取(A) 保证(B) 累积(C) 终期(D) 退保总额(E) 已提取(F) 名义(G)
                # 不提取方案只需要：列1(年龄)、列2(年度)、列3(缴费)、列8(退保总额)
                parts = line.split()

                # 验证列数
                if len(parts) < 8:
                    continue

                try:
                    age = int(parts[0])
                    year = int(parts[1])
                    paid = int(parts[2].replace(',', ''))
                    cv = int(parts[7].replace(',', ''))  # 列8是退保价值总额

                    # 去重：只保留第一次出现的年度
                    if year in seen_years:
                        continue
                    seen_years.add(year)

                    # 验证数据合理性
                    if year < 1 or year > 130:  # 太平洋保险到130岁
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

    太平洋保险产品特性：
    - 数据在第7-9页（索引6-8）
    - 表头分散在多行
    - 数据格式：年龄 保单年度 缴付保费 提取 保证(A) 累积红利(B) 终期红利(C) 退保总额(D) 已提取总额 名义金额
    - 抓取列：列1（年龄）、列2（保单年度）、列3（缴付保费）、列4（提取金额）、列8（退保价值总额）
    """

    data = []
    seen_years = set()  # 用于去重

    # 搜索第7-9页（索引6-8）
    page_indices = [6, 7, 8]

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

            # 查找数据开始行（包含数字且以数字开头）
            data_start_index = -1
            for i, line in enumerate(lines):
                stripped = line.strip()
                # 查找以数字开头的数据行（如 "2 1 100,000 0..."）
                if stripped and re.match(r'^\d+\s+\d+', stripped):
                    # 验证这一行是否有足够的数据（至少8个数字字段）
                    parts = stripped.split()
                    if len(parts) >= 8:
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

                # ⭐ 提取11列数据
                # 格式: 年龄 年度 缴费 提取(A) 保证(B) 累积(C) 终期(D) 退保总额(E) 已提取(F) 名义(G)
                # 提取方案需要：列1(年龄)、列2(年度)、列3(缴费)、列4(提取)、列8(退保总额)
                parts = line.split()

                # 验证列数
                if len(parts) < 8:
                    continue

                try:
                    age = int(parts[0])
                    year = int(parts[1])
                    paid = int(parts[2].replace(',', ''))
                    withdrawal = int(parts[3].replace(',', ''))  # 列4是提取金额
                    cv = int(parts[7].replace(',', ''))  # 列8是退保价值总额

                    # 去重：只保留第一次出现的年度
                    if year in seen_years:
                        continue
                    seen_years.add(year)

                    # 验证数据合理性
                    if year < 1 or year > 130:  # 太平洋保险到130岁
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
    print("🚀 太平洋保险 PDF解析服务器")
    print("   产品：太平洋世代悦享储蓄计划2")
    print("   端口：5007")
    print("="*100 + "\n")

    app.run(host='0.0.0.0', port=5007, debug=True)
