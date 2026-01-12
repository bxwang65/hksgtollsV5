#!/bin/bash
# PDF服务器后台启动脚本（使用nohup，关闭窗口不影响）

PROJECT_DIR="/Users/wangboxi/Desktop/GLL_Tools_test5"
cd "$PROJECT_DIR"

echo "=========================================="
echo "🚀 后台启动PDF解析服务器"
echo "=========================================="
echo ""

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

# 创建日志目录
mkdir -p logs

# 后台启动安盛服务器（端口5001）
echo "🚀 后台启动安盛PDF服务器（端口5001）..."
nohup python3 axa_pdf_server.py > logs/axa_server.log 2>&1 &
echo $! > logs/axa_server.pid
echo "✅ 安盛服务器已启动，PID: $(cat logs/axa_server.pid)"

# 后台启动友邦服务器（端口5002）
echo "🚀 后台启动友邦PDF服务器（端口5002）..."
nohup python3 aia_pdf_server.py > logs/aia_server.log 2>&1 &
echo $! > logs/aia_server.pid
echo "✅ 友邦服务器已启动，PID: $(cat logs/aia_server.pid)"

# 后台启动周大福服务器（端口5003）
echo "🚀 后台启动周大福PDF服务器（端口5003）..."
nohup python3 chowtaifook_pdf_server.py > logs/chowtaifook_server.log 2>&1 &
echo $! > logs/chowtaifook_server.pid
echo "✅ 周大福服务器已启动，PID: $(cat logs/chowtaifook_server.pid)"

# 后台启动宏利服务器（端口5004）
echo "🚀 后台启动宏利PDF服务器（端口5004）..."
nohup python3 manlife_pdf_server.py > logs/manlife_server.log 2>&1 &
echo $! > logs/manlife_server.pid
echo "✅ 宏利服务器已启动，PID: $(cat logs/manlife_server.pid)"

echo ""
echo "=========================================="
echo "✅ PDF服务器后台启动完成！"
echo "=========================================="
echo ""
echo "📊 服务器信息："
echo "  安盛:   http://localhost:5001"
echo "  友邦:   http://localhost:5002"
echo "  周大福: http://localhost:5003"
echo "  宏利:   http://localhost:5004"
echo ""
echo "📝 日志文件："
echo "  logs/axa_server.log"
echo "  logs/aia_server.log"
echo "  logs/chowtaifook_server.log"
echo "  logs/manlife_server.log"
echo ""
echo "✨ 现在可以关闭Terminal窗口，服务器会继续运行！"
echo ""
echo "🛑 停止服务器: bash stop_pdf_servers.sh"
echo "📋 查看日志: tail -f logs/axa_server.log"
echo ""
