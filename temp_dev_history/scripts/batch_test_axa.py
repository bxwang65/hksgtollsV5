#!/usr/bin/env python3
"""
批量测试AXA盛利II官方计划书
验证格式一致性和解析器准确性
"""

import pdfplumber
import json
import os
import sys
from pathlib import Path
from datetime import datetime

class AXABatchTester:
    def __init__(self):
        self.results = []
        self.comparison = {
            'formats': {},
            'differences': [],
            'common_patterns': []
        }

    def analyze_pdf(self, pdf_path):
        """分析单个PDF文件"""
        print(f"\n{'='*120}")
        print(f"📄 分析: {os.path.basename(pdf_path)}")
        print(f"{'='*120}")

        result = {
            'filename': os.path.basename(pdf_path),
            'filepath': pdf_path,
            'pages': [],
            'format_details': {},
            'errors': []
        }

        try:
            with pdfplumber.open(pdf_path) as pdf:
                result['total_pages'] = len(pdf.pages)
                result['file_size'] = os.path.getsize(pdf_path)

                print(f"✅ 总页数: {len(pdf.pages)}")
                print(f"✅ 文件大小: {result['file_size'] / 1024:.2f} KB")

                # 分析每一页
                for page_num, page in enumerate(pdf.pages, 1):
                    page_analysis = self.analyze_page(page, page_num)
                    result['pages'].append(page_analysis)

                    if page_analysis['type'] in ['不提取数据', '提取数据']:
                        print(f"  第{page_num}页: {page_analysis['type']} - {len(page_analysis.get('yearly_data', []))}年数据")

                # 提取格式特征
                self.extract_format_features(result)

        except Exception as e:
            error_msg = f"分析失败: {str(e)}"
            print(f"❌ {error_msg}")
            result['errors'].append(error_msg)

        self.results.append(result)
        return result

    def analyze_page(self, page, page_num):
        """分析单个页面"""
        text = page.extract_text() or ""
        tables = page.extract_tables()

        analysis = {
            'page_num': page_num,
            'text_length': len(text),
            'table_count': len(tables),
            'type': self.identify_page_type(text),
            'has_withdrawal': '提取款項' in text,
            'has_non_withdrawal': '沒有行使保單選項' in text
        }

        # 如果是数据页，尝试提取数据
        if analysis['type'] in ['不提取数据', '提取数据'] and tables:
            table_data = self.extract_table_data(tables[0], analysis['type'])
            analysis['yearly_data'] = table_data.get('years', [])
            analysis['table_structure'] = table_data.get('structure', {})

        return analysis

    def identify_page_type(self, text):
        """识别页面类型"""
        if '沒有行使保單選項' in text:
            if '提取款項' in text:
                return '提取数据'
            else:
                return '不提取数据'
        elif '提取款項' in text:
            return '提取数据'
        elif '盛X II 儲蓄保險' in text:
            return '封面/说明'
        return '其他'

    def extract_table_data(self, table, page_type):
        """提取表格数据"""
        if not table or len(table) < 4:
            return {'years': [], 'structure': {}}

        # 分析表格结构
        structure = {
            'header_rows': 0,
            'data_rows': 0,
            'columns': len(table[0]) if table[0] else 0,
            'has_merged_years': False
        }

        # 查找数据开始行
        data_start = -1
        for i, row in enumerate(table):
            if row and any(row):
                row_text = ' '.join([str(cell) for cell in row if cell])
                if '保單' in row_text and '年度' in row_text:
                    structure['header_rows'] = i + 3  # 3行表头
                    data_start = i + 3
                    break

        if data_start < 0 or data_start >= len(table):
            return {'years': [], 'structure': structure}

        structure['data_rows'] = len(table) - data_start

        # 提取年份数据
        years = []
        year_column = table[data_start][0]

        if year_column:
            year_list = str(year_column).split('\n')
            structure['has_merged_years'] = len(year_list) > 1

            for year_str in year_list:
                try:
                    year = int(year_str.strip())
                    if year > 0 and year <= 138:
                        years.append(year)
                except ValueError:
                    pass

        return {
            'years': years,
            'structure': structure
        }

    def extract_format_features(self, result):
        """提取格式特征"""
        # 提取不提取数据页
        non_withdrawal_pages = [p for p in result['pages'] if p['type'] == '不提取数据']
        withdrawal_pages = [p for p in result['pages'] if p['type'] == '提取数据']

        if non_withdrawal_pages:
            first_page = non_withdrawal_pages[0]
            result['format_details']['non_withdrawal'] = {
                'page_count': len(non_withdrawal_pages),
                'first_page': first_page['page_num'],
                'year_range': f"{first_page['yearly_data'][0]}-{first_page['yearly_data'][-1]}" if first_page.get('yearly_data') else 'N/A',
                'table_columns': first_page.get('table_structure', {}).get('columns', 0),
                'has_merged_years': first_page.get('table_structure', {}).get('has_merged_years', False)
            }

        if withdrawal_pages:
            first_page = withdrawal_pages[0]
            result['format_details']['withdrawal'] = {
                'page_count': len(withdrawal_pages),
                'first_page': first_page['page_num'],
                'year_range': f"{first_page['yearly_data'][0]}-{first_page['yearly_data'][-1]}" if first_page.get('yearly_data') else 'N/A',
                'table_columns': first_page.get('table_structure', {}).get('columns', 0),
                'has_merged_years': first_page.get('table_structure', {}).get('has_merged_years', False)
            }

    def compare_all_pdfs(self):
        """对比所有PDF的格式"""
        print(f"\n{'='*120}")
        print("📊 格式对比分析")
        print(f"{'='*120}")

        if len(self.results) < 2:
            print("⚠️  需要至少2个PDF才能进行对比")
            return

        # 收集所有格式特征
        all_formats = []
        for result in self.results:
            if result.get('format_details'):
                all_formats.append({
                    'filename': result['filename'],
                    'formats': result['format_details']
                })

        # 对比不提取数据格式
        print("\n【不提取数据格式对比】")
        print("-" * 120)

        non_withdrawal_formats = [f['formats'].get('non-withdrawal') for f in all_formats if f['formats'].get('non-withdrawal')]
        self.compare_format_type('不提取数据', non_withdrawal_formats, all_formats)

        # 对比提取数据格式
        print("\n【提取数据格式对比】")
        print("-" * 120)

        withdrawal_formats = [f['formats'].get('withdrawal') for f in all_formats if f['formats'].get('withdrawal')]
        self.compare_format_type('提取数据', withdrawal_formats, all_formats)

        # 生成对比报告
        self.generate_comparison_report()

    def compare_format_type(self, format_name, formats, all_formats):
        """对比特定类型的格式"""
        if not formats:
            print(f"  ❌ 没有{format_name}格式数据")
            return

        # 检查一致性
        columns = set([f.get('table_columns', 0) for f in formats])
        has_merged = set([f.get('has_merged_years', False) for f in formats])

        print(f"  ✅ PDF数量: {len(formats)}")
        print(f"  📊 列数: {', '.join(map(str, sorted(columns)))} {'✓ 一致' if len(columns) == 1 else '✗ 不一致'}")
        print(f"  🔗 合并年份单元格: {'✓ 一致' if len(has_merged) == 1 else '✗ 不一致'}")

        # 详细信息
        for i, fmt in enumerate(formats):
            source = all_formats[i]['filename'] if i < len(all_formats) else 'Unknown'
            print(f"    {source}: {fmt.get('page_count', 0)}页, 年份{fmt.get('year_range', 'N/A')}, {fmt.get('table_columns', 0)}列")

    def generate_comparison_report(self):
        """生成对比报告"""
        report = {
            'test_date': datetime.now().isoformat(),
            'total_pdfs_tested': len(self.results),
            'results': self.results,
            'summary': {
                'format_consistent': True,
                'differences_found': [],
                'recommendations': []
            }
        }

        # 检查格式一致性
        all_non_withdrawal = []
        all_withdrawal = []

        for result in self.results:
            if result.get('format_details'):
                if result['format_details'].get('non-withdrawal'):
                    all_non_withdrawal.append(result['format_details']['non-withdrawal'])
                if result['format_details'].get('withdrawal'):
                    all_withdrawal.append(result['format_details']['withdrawal'])

        # 对比列数
        if all_non_withdrawal:
            nw_columns = [f.get('table_columns', 0) for f in all_non_withdrawal]
            if len(set(nw_columns)) > 1:
                report['summary']['format_consistent'] = False
                report['summary']['differences_found'].append('不提取数据列数不一致')

        if all_withdrawal:
            w_columns = [f.get('table_columns', 0) for f in all_withdrawal]
            if len(set(w_columns)) > 1:
                report['summary']['format_consistent'] = False
                report['summary']['differences_found'].append('提取数据列数不一致')

        # 建议
        if report['summary']['format_consistent']:
            report['summary']['recommendations'].append('✅ 所有PDF格式一致，可以使用统一的解析器')
        else:
            report['summary']['recommendations'].append('⚠️  发现格式差异，需要完善解析器以处理多种格式')

        # 保存报告
        report_path = './axa_batch_test_report.json'
        with open(report_path, 'w', encoding='utf-8') as f:
            json.dump(report, f, ensure_ascii=False, indent=2)

        print(f"\n💾 对比报告已保存: {report_path}")

        return report

def main():
    print("="*120)
    print("🧪 AXA盛利II批量PDF测试工具")
    print("="*120)

    # 获取当前目录下的所有PDF文件
    current_dir = Path('.')
    pdf_files = list(current_dir.glob('*.pdf'))
    pdf_files = [f for f in pdf_files if '盛利' in f.name or '盛X' in f.name]

    if not pdf_files:
        print("\n❌ 未找到AXA盛利II PDF文件")
        print("\n请将PDF文件放到当前目录，文件名需包含'盛利'或'盛X'")
        print("\n或者手动指定PDF文件路径:")
        print("  python3 batch_test_axa.py /path/to/pdf1.pdf /path/to/pdf2.pdf")

        # 检查命令行参数
        if len(sys.argv) > 1:
            pdf_files = [Path(f) for f in sys.argv[1:]]
        else:
            return

    print(f"\n✅ 找到 {len(pdf_files)} 个PDF文件:")
    for pdf in pdf_files:
        size = pdf.stat().st_size / 1024
        print(f"  - {pdf.name} ({size:.2f} KB)")

    # 创建测试器
    tester = AXABatchTester()

    # 分析每个PDF
    for pdf_file in pdf_files:
        tester.analyze_pdf(str(pdf_file))

    # 对比所有PDF
    tester.compare_all_pdfs()

    # 总结
    print("\n" + "="*120)
    print("📋 测试总结")
    print("="*120)
    print(f"✅ 测试PDF数量: {len(tester.results)}")
    print(f"✅ 成功分析: {len([r for r in tester.results if not r['errors']])}")
    print(f"❌ 分析失败: {len([r for r in tester.results if r['errors']])}")

    print("\n" + "="*120)
    print("🎉 测试完成！")
    print("="*120)
    print("\n下一步:")
    print("1. 查看详细报告: cat axa_batch_test_report.json")
    print("2. 如果格式一致，可以放心使用统一解析器")
    print("3. 如果发现差异，我会调整解析器以支持所有格式")

if __name__ == '__main__':
    main()
