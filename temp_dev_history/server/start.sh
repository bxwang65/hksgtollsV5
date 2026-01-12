#!/bin/bash

echo "========================================================================================================"
echo "🚀 启动AXA盛利II简易计划书生成器"
echo "========================================================================================================"

# 检查Python
if ! command -v python3 &> /dev/null; then
    echo "❌ 未找到Python3，请先安装"
    exit 1
fi

echo "✅ Python3: $(python3 --version)"

# 检查依赖
echo ""
echo "📦 检查依赖..."

python3 -c "import flask" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "⚠️  Flask未安装，正在安装..."
    pip3 install flask flask-cors pdfplumber
fi

python3 -c "import pdfplumber" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "⚠️  pdfplumber未安装，正在安装..."
    pip3 install pdfplumber
fi

echo "✅ 所有依赖已就绪"

# 检查文件
echo ""
echo "📁 检查文件..."

if [ ! -f "axa_pdf_server.py" ]; then
    echo "❌ 未找到 axa_pdf_server.py"
    exit 1
fi

if [ ! -f "axa_proposal_generator.html" ]; then
    echo "❌ 未找到 axa_proposal_generator.html"
    exit 1
fi

echo "✅ 所有文件就绪"

# 启动服务器
echo ""
echo "========================================================================================================"
echo "🎉 正在启动服务器..."
echo "========================================================================================================"
echo ""
echo "📍 访问地址: http://localhost:5000"
echo "📱 使用说明: 打开浏览器，上传AXA盛利II官方PDF"
echo "🛑 停止服务器: 按 Ctrl+C"
echo ""
echo "========================================================================================================"

python3 axa_pdf_server.py
