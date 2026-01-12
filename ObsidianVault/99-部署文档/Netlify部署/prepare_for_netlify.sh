#!/bin/bash
# Netlify部署准备脚本
# 此脚本会自动修改HTML文件，使其支持云端API

PROJECT_DIR="/Users/wangboxi/Desktop/GLL_Tools_test5"
cd "$PROJECT_DIR"

echo "=========================================="
echo "🚀 准备部署到Netlify"
echo "=========================================="
echo ""

# 创建备份目录
mkdir -p .deployment_backup

# 备份原始HTML文件
echo "📦 备份原始HTML文件..."
cp axa_proposal.html .deployment_backup/
cp aia_proposal.html .deployment_backup/
cp chowtaifook_proposal.html .deployment_backup/
cp manlife_proposal.html .deployment_backup/
echo "✅ 备份完成"
echo ""

# 修改HTML文件，在</head>前添加config.js引用
echo "🔧 修改HTML文件引用config.js..."

# 安盛AXA
sed -i '' 's|</head>|<script src="config.js"><\/script><\/head>|' axa_proposal.html
# 修改API调用
sed -i '' "s|'http://localhost:5001/api/parse-pdf'|window.PDF_API_CONFIG.axa + '/api/parse-pdf'|g" axa_proposal.html

# 友邦AIA
sed -i '' 's|</head>|<script src="config.js"><\/script><\/head>|' aia_proposal.html
sed -i '' "s|'http://localhost:5002/api/parse-pdf'|window.PDF_API_CONFIG.aia + '/api/parse-pdf'|g" aia_proposal.html

# 周大福
sed -i '' 's|</head>|<script src="config.js"><\/script><\/head>|' chowtaifook_proposal.html
sed -i '' "s|'http://localhost:5003/api/parse-pdf'|window.PDF_API_CONFIG.chowtaifook + '/api/parse-pdf'|g" chowtaifook_proposal.html

# 宏利
sed -i '' 's|</head>|<script src="config.js"><\/script><\/head>|' manlife_proposal.html
sed -i '' "s|'http://localhost:5004/api/parse-pdf'|window.PDF_API_CONFIG.manlife + '/api/parse-pdf'|g" manlife_proposal.html

echo "✅ 修改完成"
echo ""

echo "=========================================="
echo "✅ Netlify部署准备完成！"
echo "=========================================="
echo ""
echo "📝 修改内容："
echo "  1. 备份原始文件到 .deployment_backup/"
echo "  2. 在HTML中添加 config.js 引用"
echo "  3. 修改API调用使用 window.PDF_API_CONFIG"
echo ""
echo "🎯 下一步："
echo "  1. 在Netlify部署前端（当前目录）"
echo "  2. 在Render部署后端PDF服务器"
echo "  3. 修改 config.js 中的云端API地址"
echo "  4. 测试PDF上传功能"
echo ""
echo "🔄 恢复原始文件："
echo "  bash restore_from_backup.sh"
echo ""
