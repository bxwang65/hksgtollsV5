# PDF解析服务器使用指南

## 🚀 快速启动

### 方法1: 自动启动脚本（推荐）
```bash
./start.sh
```

### 方法2: 手动启动
```bash
# 1. 确保已安装依赖
pip3 install flask flask-cors pdfplumber

# 2. 启动服务器
python3 axa_pdf_server.py
```

## ✅ 服务器状态确认

服务器启动后会显示：
```
* Running on http://127.0.0.1:5001
* Debugger is active!
```

测试服务器是否正常：
```bash
curl http://localhost:5001/api/parse-pdf
# 应返回: {"success": false, "error": "未找到文件"}
```

## 📄 使用PDF解析功能

### 在axa_proposal.html中使用

1. **启动服务器**
   ```bash
   python3 axa_pdf_server.py
   ```

2. **打开主页面**
   - 在浏览器中打开 `axa_proposal.html`

3. **上传PDF**
   - 点击"上传官方计划书"按钮
   - 选择AXA盛利II的PDF文件
   - 等待解析完成

4. **自动识别**
   - ✅ 年缴保费
   - ✅ 缴费年期
   - ✅ 被保险人年龄
   - ✅ 提取方案（567、557等）
   - ✅ 提取金额
   - ✅ 所有年份数据

## 🔧 故障排除

### 问题1: "Failed to fetch"
**原因**: 服务器未启动

**解决**:
```bash
# 检查服务器是否运行
ps aux | grep axa_pdf_server

# 如果没有，启动服务器
python3 axa_pdf_server.py
```

### 问题2: 依赖缺失
**错误**: `ModuleNotFoundError: No module named 'flask'`

**解决**:
```bash
pip3 install flask flask-cors pdfplumber
```

### 问题3: 端口被占用
**错误**: `Address already in use`

**解决**:
```bash
# 查找占用端口的进程
lsof -i :5001

# 杀掉进程
kill -9 <PID>

# 或修改端口
# 编辑 axa_pdf_server.py 最后一行
# app.run(host='0.0.0.0', port=5002, debug=True)
```

### 问题4: PDF解析失败
**可能原因**:
1. PDF格式不正确（必须是AXA盛利II官方PDF）
2. PDF文件损坏
3. PDF版本不兼容

**解决**:
- 检查PDF是否为AXA盛利II官方计划书
- 尝试重新下载PDF
- 查看服务器日志输出

## 📊 服务器日志

服务器会输出详细日志：
```
📄 收到PDF文件: example.pdf
文件大小: 123.45 KB
✅ 文件已加载到内存
✅ 从首页提取被保险人年龄: 30岁
✅ 识别提取方案: 567方案
✅ PDF解析完成
```

## 🛑 停止服务器

在运行服务器的终端按 `Ctrl+C`

或查找并杀掉进程：
```bash
ps aux | grep axa_pdf_server
kill <PID>
```

## 📝 技术细节

### API端点
- **URL**: `http://localhost:5001/api/parse-pdf`
- **方法**: POST
- **Content-Type**: multipart/form-data

### 请求格式
```javascript
const formData = new FormData();
formData.append('file', pdfFile);

const response = await fetch('http://localhost:5001/api/parse-pdf', {
    method: 'POST',
    body: formData
});
```

### 响应格式
```json
{
  "success": true,
  "product": "AXA盛利II储蓄保险",
  "currency": "USD",
  "annualPremium": 100000,
  "totalPremium": 500000,
  "premiumPeriod": 5,
  "scheme": "567",
  "schemeDescription": "第6年提取7%",
  "withdrawalAmount": 35000,
  "insuredAge": 30,
  "data": [
    {
      "year": 1,
      "paid": 100000,
      "cv": 0,
      "withdrawal": 0,
      "irr": null
    },
    ...
  ]
}
```

## 📦 依赖包

- **Flask**: Web框架
- **Flask-CORS**: 跨域支持
- **pdfplumber**: PDF解析

## 🔗 相关文件

- `axa_pdf_server.py` - 服务器主程序
- `start.sh` - 启动脚本
- `axa_proposal.html` - 主页面（调用API）
- `js/axa_format_parser.js` - 客户端解析器（备用）

---

**最后更新**: 2026-01-04
**版本**: v1.0
