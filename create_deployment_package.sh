#!/bin/bash

###############################################################################
# GLL_Tools 部署包创建脚本
#
# 功能：创建最小化的部署包，仅包含生产环境必需的文件
# 使用方法：./create_deployment_package.sh
###############################################################################

set -e  # 遇到错误立即退出

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
PROJECT_DIR="/Users/wangboxi/Desktop/GLL_Tools_test5"
DEPLOY_DIR="/Users/wangboxi/Desktop/GLL_Tools_deploy_$(date +%Y%m%d_%H%M%S)"
LOG_FILE="deployment_$(date +%Y%m%d_%H%M%S).log"

echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}  GLL_Tools 部署包创建脚本${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""

# 记录日志
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

# 创建部署目录
log "创建部署目录: $DEPLOY_DIR"
mkdir -p "$DEPLOY_DIR"
cd "$DEPLOY_DIR"

# 创建目录结构
log "创建目录结构..."
mkdir -p js css images libs files

# 复制核心文件
log "复制核心文件..."

# HTML文件
log "  - 复制HTML文件..."
cp "$PROJECT_DIR/axa_proposal.html" .
cp "$PROJECT_DIR/index.html" .

# JavaScript文件
log "  - 复制JavaScript文件..."
cp "$PROJECT_DIR/js/axa_algorithm_with_promotion_v3.js" js/
cp "$PROJECT_DIR/js/axa_official_data_v7.js" js/
cp "$PROJECT_DIR/js/axa_format_parser.js" js/
cp "$PROJECT_DIR/js/common.js" js/

# CSS文件
log "  - 复制CSS文件..."
cp "$PROJECT_DIR/css/common.css" css/

# 图片文件
log "  - 复制图片文件..."
cp "$PROJECT_DIR"/logo*.png .
cp "$PROJECT_DIR/wechat.png" .
cp -r "$PROJECT_DIR/images"/* images/

# 库文件
log "  - 复制库文件..."
cp "$PROJECT_DIR/libs/html2canvas.min.js" libs/

# JSON数据
log "  - 复制JSON数据..."
cp "$PROJECT_DIR/all_withdrawal_schemes_official.json" .

# 服务器脚本
log "  - 复制服务器脚本..."
cp "$PROJECT_DIR/axa_pdf_server.py" .
cp "$PROJECT_DIR/start.sh" .

# 创建空的files目录
log "  - 创建files目录..."
touch files/.gitkeep

# 计算大小
log "计算文件大小..."
TOTAL_SIZE=$(du -sh "$DEPLOY_DIR" | cut -f1)
FILE_COUNT=$(find "$DEPLOY_DIR" -type f | wc -l)

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}  部署包创建完成！${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo -e "${YELLOW}部署信息:${NC}"
echo -e "  位置:     ${GREEN}$DEPLOY_DIR${NC}"
echo -e "  大小:     ${GREEN}$TOTAL_SIZE${NC}"
echo -e "  文件数:   ${GREEN}$FILE_COUNT${NC}"
echo ""
echo -e "${YELLOW}日志文件:${NC}"
echo -e "  $LOG_FILE"
echo ""

# 创建打包文件
log "创建压缩包..."
cd /Users/wangboxi/Desktop/

# tar.gz格式
tar -czf "$(basename $DEPLOY_DIR).tar.gz" "$(basename $DEPLOY_DIR)"
log "  - 创建 $(basename $DEPLOY_DIR).tar.gz"

# zip格式
zip -rq "$(basename $DEPLOY_DIR).zip" "$(basename $DEPLOY_DIR)"
log "  - 创建 $(basename $DEPLOY_DIR).zip"

# 计算压缩包大小
TAR_SIZE=$(du -h "$(basename $DEPLOY_DIR).tar.gz" | cut -f1)
ZIP_SIZE=$(du -h "$(basename $DEPLOY_DIR).zip" | cut -f1)

echo ""
echo -e "${GREEN}压缩包信息:${NC}"
echo -e "  tar.gz:   ${GREEN}$(basename $DEPLOY_DIR).tar.gz ($TAR_SIZE)${NC}"
echo -e "  zip:      ${GREEN}$(basename $DEPLOY_DIR).zip ($ZIP_SIZE)${NC}"
echo ""

# 验证完整性
log "验证完整性..."
echo -e "${YELLOW}文件列表:${NC}"
ls -lh "$DEPLOY_DIR"

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}  下一步操作${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""
echo -e "1. ${YELLOW}上传到服务器:${NC}"
echo -e "   scp $(basename $DEPLOY_DIR).tar.gz user@server:/path/"
echo ""
echo -e "2. ${YELLOW}在服务器上解压:${NC}"
echo -e "   tar -xzf $(basename $DEPLOY_DIR).tar.gz"
echo -e "   cd $(basename $DEPLOY_DIR)"
echo ""
echo -e "3. ${YELLOW}启动PDF解析服务器:${NC}"
echo -e "   nohup python3 axa_pdf_server.py > pdf_server.log 2>&1 &"
echo ""
echo -e "4. ${YELLOW}验证服务状态:${NC}"
echo -e "   curl http://localhost:5001/health"
echo ""
echo -e "${GREEN}完成！${NC}"
echo ""
