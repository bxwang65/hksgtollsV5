#!/bin/bash
# PDF服务器停止脚本

PROJECT_DIR="/Users/wangboxi/Desktop/GLL_Tools_test5"
cd "$PROJECT_DIR"

echo "=========================================="
echo "🛑 停止PDF解析服务器"
echo "=========================================="
echo ""

# 方法1：通过PID文件停止
if [ -d logs ]; then
    for pidfile in logs/*_server.pid; do
        if [ -f "$pidfile" ]; then
            pid=$(cat "$pidfile")
            if ps -p $pid > /dev/null 2>&1; then
                echo "🛑 停止进程 $pid ($(basename $pidfile .pid))..."
                kill $pid 2>/dev/null
            fi
            rm -f "$pidfile"
        fi
    done
fi

# 方法2：通过端口停止（备用）
echo "🛑 通过端口停止进程..."
lsof -ti:5001 | xargs kill -9 2>/dev/null
lsof -ti:5002 | xargs kill -9 2>/dev/null
lsof -ti:5003 | xargs kill -9 2>/dev/null
lsof -ti:5004 | xargs kill -9 2>/dev/null

echo ""
echo "✅ 所有PDF服务器已停止"
echo ""
echo "🚀 重新启动: bash start_pdf_servers_background.sh"
echo ""
