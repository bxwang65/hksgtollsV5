#!/bin/bash
# 周大福匠心传承2 - 快速启动脚本

echo "================================"
echo "周大福匠心传承2尊尚版"
echo "计划书生成器"
echo "================================"
echo ""

# 检查是否在产品目录
if [ ! -f "ct2_proposal.html" ]; then
    echo "❌ 错误：请在产品目录中运行此脚本"
    echo "   cd products/chowtaifook_ct2"
    echo "   ./start.sh"
    exit 1
fi

# 获取父目录路径
PARENT_DIR=$(dirname $(dirname $(pwd)))

echo "🚀 启动选项："
echo ""
echo "1. 直接打开页面（推荐，无需服务器）"
echo "2. 启动HTTP服务器（支持PDF上传）"
echo ""
read -p "请选择 (1/2): " choice

case $choice in
    1)
        echo ""
        echo "✅ 打开页面..."
        open ct2_proposal.html
        echo ""
        echo "📱 页面已在浏览器中打开"
        echo ""
        echo "💡 提示："
        echo "   - 直接打开不支持PDF上传功能"
        echo "   - 如需上传PDF，请选择选项2"
        ;;
    2)
        echo ""
        echo "✅ 启动HTTP服务器..."
        echo ""

        # 检查端口8000是否被占用
        if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null ; then
            echo "⚠️  端口8000已被占用"
            read -p "是否关闭现有服务器并重启？(y/n): " restart
            if [ "$restart" = "y" ]; then
                lsof -ti:8000 | xargs kill -9
                echo "✅ 已关闭现有服务器"
            else
                echo "❌ 取消启动"
                exit 1
            fi
        fi

        # 启动服务器
        cd "$PARENT_DIR"
        python3 -m http.server 8000 > /dev/null 2>&1 &
        SERVER_PID=$!
        sleep 2

        if ps -p $SERVER_PID > /dev/null; then
            echo "✅ 服务器已启动 (PID: $SERVER_PID)"
            echo ""
            echo "📱 访问地址："
            echo "   http://localhost:8000/products/chowtaifook_ct2/ct2_proposal.html"
            echo ""
            open http://localhost:8000/products/chowtaifook_ct2/ct2_proposal.html
            echo ""
            echo "💡 提示："
            echo "   - 服务器运行在后台"
            echo "   - 关闭终端不会停止服务器"
            echo "   - 要停止服务器，运行: kill $SERVER_PID"
        else
            echo "❌ 服务器启动失败"
            exit 1
        fi
        ;;
    *)
        echo "❌ 无效选择"
        exit 1
        ;;
esac

echo ""
echo "================================"
echo "✅ 启动完成！"
echo "================================"
echo ""
echo "📚 文档："
echo "   - 产品说明: README.md"
echo "   - 用户指南: docs/User_Guide.md"
echo "   - 技术规格: docs/Technical_Specs.md"
echo ""
