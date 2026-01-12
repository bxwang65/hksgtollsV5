#!/bin/bash

echo "=== 保诚信守明天前端验证报告 ==="
echo ""

echo "1️⃣  文件大小对比:"
wc -l aia_proposal.html fwd_proposal.html pru_proposal.html | grep -v total
echo ""

echo "2️⃣ 颜色主题检查:"
echo "   蓝色 (#003087): $(grep -c '#003087' pru_proposal.html)处"
echo "   橙色残留 (#FF6C00): $(grep -c '#FF6C00' pru_proposal.html)处"
echo ""

echo "3️⃣ 功能模块检查:"
echo "   预缴选项: $(grep -c 'enablePrepay' pru_proposal.html)处"
echo "   折扣选项: $(grep -c 'enableDiscount' pru_proposal.html)处"
echo "   回赠选项: $(grep -c 'hasRebate' pru_proposal.html)处"
echo "   提取配置: $(grep -c 'enableWithdrawal' pru_proposal.html)处"
echo ""

echo "4️⃣ PDF上传功能检查:"
echo "   PDF input: $(grep -c 'pdfFileInput' pru_proposal.html)处"
echo "   accept属性: $(grep -c 'accept.*\.pdf' pru_proposal.html)处"
echo "   端口5006: $(grep -c 'localhost:5006' pru_proposal.html)处"
echo ""

echo "5️⃣ 产品特定参数:"
echo "   最大年龄100: $(grep -c 'max="100"' pru_proposal.html)处"
echo "   年龄计算100: $(grep -c '100 - insuredAge' pru_proposal.html)处"
echo "   保诚产品名: $(grep -c '保诚信守明天' pru_proposal.html)处"
echo ""

echo "6️⃣ LOGO检查:"
grep -n 'logo_new.png' pru_proposal.html | head -1
echo ""

echo "7️⃣ 服务器状态:"
if lsof -i :5006 > /dev/null 2>&1; then
    echo "   ✅ 保诚PDF服务器运行中（端口5006）"
else
    echo "   ❌ 保诚PDF服务器未运行"
fi
echo ""

echo "=== 验证完成 ==="
