#!/bin/bash
# 清理临时文件到temp文件夹

cd /Users/wangboxi/Desktop/GLL_Tools_test5

# 1. 移动所有测试和分析脚本（.py 和 .js）
mkdir -p temp/scripts temp/test_scripts temp/analysis_scripts

# Python分析脚本
for file in analyze_*.py test_*.py check_*.py debug_*.py verify_*.py extract_*.py compare_*.py parse_*.py recalculate_*.py; do
    [ -f "$file" ] && mv "$file" temp/scripts/
done

# JavaScript分析脚本
for file in analyze_*.js test_*.js check_*.js debug_*.js verify_*.js extract_*.js compare_*.js correct_*.js create_*.js deep_*.js find_*.js merge_*.js rebuild_*.js trace_*.js understand_*.js universal_*.js nominal_*.js decrease_*.js growth_*.js comprehensive_*.js actuarial_*.js careful_*.js breakthrough_*.js; do
    [ -f "$file" ] && mv "$file" temp/scripts/
done

# 特殊脚本文件
[ -f "simple_withdrawal_algorithm.js" ] && mv simple_withdrawal_algorithm.js temp/scripts/
[ -f "universal_withdrawal_algorithm.js" ] && mv universal_withdrawal_algorithm.js temp/scripts/
[ -f "withdrawal_algorithm_final_analysis.js" ] && mv withdrawal_algorithm_final_analysis.js temp/scripts/

# 2. 移动临时数据文件
mkdir -p temp/data temp/json temp/csv

# JSON数据文件
for file in *_data.json extracted_*.json excel_*.json all_schemes_*.json final_complete_data.json detailed_comparison.json new_withdrawal_schemes_data.json withdrawal_schemes_summary.json pdf_pages_*.json complete_extracted_data.json; do
    [ -f "$file" ] && mv "$file" temp/data/
done

# CSV数据文件
for file in chowtaifook_*.csv; do
    [ -f "$file" ] && mv "$file" temp/csv/
done

# 3. 移动备份文件
mkdir -p temp/backups
[ -d "backup_2025_01_01_基础版本" ] && mv backup_2025_01_01_基础版本 temp/backups/
[ -d "backups" ] && mv backups temp/backups/
[ -f "axa_proposal_backup_20260102.html" ] && mv axa_proposal_backup_20260102.html temp/backups/

# 4. 移动文档文件
mkdir -p temp/docs
for file in *_SUMMARY.md *_DOCUMENTATION.md *_GUIDE.md *_ANALYSIS.md DEV_LOG.md OCR_SOLUTION_README.md DELIVERY_SUMMARY.md FINAL_SOLUTION_SUMMARY.md FIXES_SUMMARY.md PDF_STRUCTURE_GUIDE.md PDF_TO_EXCEL_WORKFLOW.md USAGE_GUIDE.md V2_UPGRADE_SUMMARY.md V3_FIXES_VERIFICATION.md WEIGHTED_AVERAGING_IMPLEMENTATION.md withdrawal_*.md scientific_skills_installation.md; do
    [ -f "$file" ] && mv "$file" temp/docs/
done

# 5. 移动废弃的HTML文件
mkdir -p temp/old_html
for file in boc_loan.html boc_report.html demo_comparison.html ocr_proposal_reader.html quick_pdf_analyzer.html withdrawal_calculator.html test_withdrawal_integration.html test_withdrawal_v2.html test_v3_fixes.html test_pdf_upload.html axa_proposal_generator.html index1.html database.html detail.html savings.html sg_iul.html pf_stress.html poster*.html; do
    [ -f "$file" ] && mv "$file" temp/old_html/
done

# 6. 移动Python模型和统计文件
[ -f "universal_withdrawal_model.py" ] && mv universal_withdrawal_model.py temp/scripts/
[ -f "statistical_analysis.py" ] && mv statistical_analysis.py temp/scripts/
[ -f "validate_algorithm_logic.py" ] && mv validate_algorithm_logic.py temp/scripts/
[ -f "deep_statistical_analysis.py" ] && mv deep_statistical_analysis.py temp/scripts/
[ -f "complete_pdf_extraction.py" ] && mv complete_pdf_extraction.py temp/scripts/
[ -f "extract_all_data_correctly.py" ] && mv extract_all_data_correctly.py temp/scripts/
[ -f "extract_all_schemes_correctly.py" ] && mv extract_all_schemes_correctly.py temp/scripts/
[ -f "extract_all_new_schemes.py" ] && mv extract_all_new_schemes.py temp/scripts/
[ -f "extract_new_withdrawals_carefully.py" ] && mv extract_new_withdrawals_carefully.py temp/scripts/
[ -f "extract_567_and_compare.py" ] && mv extract_567_and_compare.py temp/scripts/
[ -f "complete_comparison_analysis.py" ] && mv complete_comparison_analysis.py temp/scripts/
[ -f "visualize_withdrawal_comparison.py" ] && mv visualize_withdrawal_comparison.py temp/scripts/
[ -f "analyze_all_withdrawal_schemes.py" ] && mv analyze_all_withdrawal_schemes.py temp/scripts/
[ -f "analyze_actual_growth_rates.py" ] && mv analyze_actual_growth_rates.py temp/scripts/
[ -f "generate_demo.py" ] && mv generate_demo.py temp/scripts/
[ -f "batch_test_axa.py" ] && mv batch_test_axa.py temp/scripts/
[ -f "extract_and_compare_pdfs.py" ] && mv extract_and_compare_pdfs.py temp/scripts/
[ -f "extract_all_pages.py" ] && mv extract_all_pages.py temp/scripts/

# 7. 移动其他临时文件
mkdir -p temp/logs temp/server
[ -f "server.log" ] && mv server.log temp/logs/
[ -f "axa_pdf_server.py" ] && mv axa_pdf_server.py temp/server/
[ -f "start.sh" ] && mv start.sh temp/server/
[ -f "TEST_REPORT.md" ] && mv TEST_REPORT.md temp/docs/
[ -f "FINAL_TEST_REPORT.md" ] && mv FINAL_TEST_REPORT.md temp/docs/
[ -f "TESTING_GUIDE.md" ] && mv TESTING_GUIDE.md temp/docs/
[ -f "test_plan.md" ] && mv test_plan.md temp/docs/
[ -f "withdrawal_integration_plan.md" ] && mv withdrawal_integration_plan.md temp/docs/
[ -f "withdrawal_patterns_analysis.md" ] && mv withdrawal_patterns_analysis.md temp/docs/
[ -f "withdrawal_algorithm_analysis_report.md" ] && mv withdrawal_algorithm_analysis_report.md temp/docs/

# 8. 清理系统文件
[ -d "__pycache__" ] && mv __pycache__ temp/
[ -f ".DS_Store" ] && mv .DS_Store temp/

# 9. 移动其他废弃文件
[ -f "axa_standard_format.json" ] && mv axa_standard_format.json temp/data/
[ -f "axa_batch_test_report.json" ] && mv axa_batch_test_report.json temp/data/
[ -f "all_pages_analysis.json" ] && mv all_pages_analysis.json temp/data/
[ -f "pdf_pages_readable.txt" ] && mv pdf_pages_readable.txt temp/data/
[ -f "data.js" ] && mv data.js temp/old_html/

echo "✅ 清理完成！临时文件已移动到temp文件夹"
echo ""
echo "目录结构："
echo "temp/"
echo "  ├── scripts/      # 所有测试和分析脚本"
echo "  ├── data/         # 临时JSON和CSV数据"
echo "  ├── backups/      # 备份文件"
echo "  ├── docs/         # 文档和报告"
echo "  ├── old_html/     # 废弃的HTML文件"
echo "  ├── logs/         # 日志文件"
echo "  └── server/       # 服务器相关文件"
