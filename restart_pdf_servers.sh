#!/bin/bash
# HK&SG Tools - PDF服务器重启脚本

echo "=========================================="
echo "🔄 重启PDF解析服务器"
echo "=========================================="
echo ""

PROJECT_DIR="/Users/wangboxi/Desktop/GLL_Tools_test5"
cd "$PROJECT_DIR"

# 停止可能正在运行的服务器
echo "🛑 停止旧的服务器进程..."
lsof -ti:5001 | xargs kill -9 2>/dev/null
lsof -ti:5002 | xargs kill -9 2>/dev/null
lsof -ti:5003 | xargs kill -9 2>/dev/null
lsof -ti:5004 | xargs kill -9 2>/dev/null
echo "✅ 旧进程已停止"
echo ""

# 等待端口释放
sleep 2

# 启动安盛服务器（端口5001）
echo "🚀 启动安盛PDF服务器（端口5001）..."
osascript -e 'tell app "Terminal" to do script "cd '"$PROJECT_DIR"' && python3 axa_pdf_server.py"' >/dev/null 2>&1 &

# 启动友邦服务器（端口5002）
echo "🚀 启动友邦PDF服务器（端口5002）..."
osascript -e 'tell app "Terminal" to do script "cd '"$PROJECT_DIR"' && python3 aia_pdf_server.py"' >/dev/null 2>&1 &

# 启动周大福服务器（端口5003）
echo "🚀 启动周大福PDF服务器（端口5003）..."
osascript -e 'tell app "Terminal" to do script "cd '"$PROJECT_DIR"' && python3 chowtaifook_pdf_server.py"' >/dev/null 2>&1 &

# 启动宏利服务器（端口5004）
echo "🚀 启动宏利PDF服务器（端口5004）..."
osascript -e 'tell app "Terminal" to do script "cd '"$PROJECT_DIR"' && python3 manlife_pdf_server.py"' >/dev/null 2>&1 &

echo ""
echo "=========================================="
echo "✅ PDF服务器启动完成！"
echo "=========================================="
echo ""
echo "📊 服务器信息："
echo "  安盛:   http://localhost:5001"
echo "  友邦:   http://localhost:5002"
echo "  周大福: http://localhost:5003"
echo "  宏利:   http://localhost:5004"
echo ""
echo "💡 使用方法："
echo "  1. 打开 index.html"
echo "  2. 点击 '储蓄保险计划书生成器'"
echo "  3. 选择任意产品"
echo "  4. 上传PDF文件测试"
echo ""
