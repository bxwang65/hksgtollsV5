#!/bin/bash
# 验证项目完整性 - 删除temp前运行此脚本

echo "======================================"
echo "  GLL_Tools 项目完整性验证"
echo "======================================"
echo ""

SUCCESS_COUNT=0
FAIL_COUNT=0

# 检查函数
check_file() {
    if [ -f "$1" ]; then
        echo "✅ $1"
        ((SUCCESS_COUNT++))
        return 0
    else
        echo "❌ $1 缺失！"
        ((FAIL_COUNT++))
        return 1
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo "✅ $1/ ($(ls $1 2>/dev/null | wc -l | tr -d ' ') 个文件)"
        ((SUCCESS_COUNT++))
        return 0
    else
        echo "❌ $1/ 缺失！"
        ((FAIL_COUNT++))
        return 1
    fi
}

echo "=== 检查核心HTML文件 ==="
check_file "axa_proposal.html"
check_file "index.html"
echo ""

echo "=== 检查核心JavaScript文件 ==="
check_file "js/axa_algorithm_with_promotion_v3.js"
check_file "js/axa_official_data_v7.js"
check_file "js/axa_format_parser.js"
check_file "js/common.js"
echo ""

echo "=== 检查数据文件 ==="
check_file "all_withdrawal_schemes_official.json"
echo ""

echo "=== 检查资源文件夹 ==="
check_dir "css"
check_dir "images"
check_dir "libs"
check_dir "files"
echo ""

echo "=== 检查PDF解析服务器（必需） ==="
check_file "axa_pdf_server.py"
check_file "start.sh"
echo ""

echo "=== 检查模块化架构（可选） ==="
if [ -d "products" ]; then
    echo "✅ products/ (模块化架构)"
    ((SUCCESS_COUNT++))

    if [ -f "products/axa/config.js" ]; then
        echo "  ✅ products/axa/config.js"
        ((SUCCESS_COUNT++))
    fi

    if [ -f "products/axa/README.md" ]; then
        echo "  ✅ products/axa/README.md"
        ((SUCCESS_COUNT++))
    fi
else
    echo "⚠️  products/ 不存在（可选）"
fi
echo ""

echo "=== 检查temp文件夹 ==="
if [ -d "temp" ]; then
    TEMP_SIZE=$(du -sh temp | cut -f1)
    TEMP_FILES=$(find temp -type f | wc -l | tr -d ' ')
    echo "📦 temp/ 存在 (${TEMP_SIZE}, ${TEMP_FILES} 个文件)"
    echo ""
    echo "  建议: 可以安全删除temp文件夹"
    echo "  命令: rm -rf temp/"
else
    echo "✅ temp/ 不存在（已清理）"
    ((SUCCESS_COUNT++))
fi
echo ""

echo "======================================"
echo "  验证结果"
echo "======================================"
echo "✅ 通过: ${SUCCESS_COUNT} 项"
echo "❌ 失败: ${FAIL_COUNT} 项"
echo ""

if [ $FAIL_COUNT -eq 0 ]; then
    echo "🎉 所有核心文件完整！"
    echo ""
    echo "可以安全执行以下操作："
    echo "1. 删除temp文件夹: rm -rf temp/"
    echo "2. 上传到服务器"
    echo "3. 正常运行程序"
    exit 0
else
    echo "⚠️  发现 ${FAIL_COUNT} 个问题！"
    echo "请检查缺失的文件后再删除temp文件夹"
    exit 1
fi
