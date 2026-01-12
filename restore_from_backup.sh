#!/bin/bash
# 从备份恢复原始HTML文件

PROJECT_DIR="/Users/wangboxi/Desktop/GLL_Tools_test5"
cd "$PROJECT_DIR"

echo "=========================================="
echo "🔄 恢复原始HTML文件"
echo "=========================================="
echo ""

if [ ! -d ".deployment_backup" ]; then
    echo "❌ 备份目录不存在，无法恢复"
    exit 1
fi

echo "📦 恢复原始HTML文件..."
cp .deployment_backup/axa_proposal.html ./
cp .deployment_backup/aia_proposal.html ./
cp .deployment_backup/chowtaifook_proposal.html ./
cp .deployment_backup/manlife_proposal.html ./

echo "✅ 恢复完成"
echo ""
echo "📝 已恢复为本地开发版本"
echo "   API地址：localhost:5001-5004"
echo ""
