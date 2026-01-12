# 🚀 Railway 部署指南

> **安全说明**: 所有部署文件不影响本地开发

## 📋 已添加的部署文件

1. `requirements.txt` - Python 依赖列表
2. `railway.json` - Railway 配置文件
3. `start_railway.py` - Railway 启动脚本
4. `.railwayignore` - 部署时忽略的文件

## 🚀 快速部署步骤

### 1. 准备工作
✅ 代码已推送到 GitHub: https://github.com/bxwang65/hksgtoolsV5

### 2. 部署到 Railway

#### 步骤 A：创建 Railway 账户
1. 访问：https://railway.app
2. 点击 "Login" → 使用 GitHub 登录
3. **免费额度**：$5/月（足够开发使用）

#### 步骤 B：创建新项目
1. 登录后点击 "New Project"
2. 选择 "Deploy from GitHub repo"
3. 授权 Railway 访问你的 GitHub
4. 选择 `hksgtoolsV5` 仓库

#### 步骤 C：配置项目
1. Railway 会自动检测 Python 项目
2. 确认以下设置：
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `python start_railway.py`
3. 点击 "Deploy"

#### 步骤 D：等待部署
- 首次部署需要 3-5 分钟
- Railway 会自动安装依赖
- 部署成功后会显示公网 URL

### 3. 获取部署 URL

部署成功后，Railway 会提供：
```
https://你的项目名.up.railway.app
```

### 4. 验证部署

访问你的 Railway URL，确认：
- ✅ 主页能打开
- ✅ 8个产品都能访问
- ✅ PDF 上传功能正常

## 🔧 常见问题

### Q: 本地开发受影响吗？
**A**: 完全不受影响。所有部署文件都是新增的。

### Q: 如何更新部署？
**A**:
```bash
git add .
git commit -m "更新内容"
git push
```
Railway 会自动检测并重新部署。

### Q: 如何查看部署日志？
**A**: 在 Railway 项目页面 → "View Logs"

### Q: 免费额度够用吗？
**A**:
- 免费额度：$5/月
- 包含：512MB RAM，一定流量
- 适合开发和测试

## 📊 部署架构

```
Railway 服务器
├── 主 Web 服务器 (端口 8080)
│   ├── index.html
│   └── 静态文件服务
│
└── PDF 解析服务器 (后台)
    ├── axa_pdf_server.py (5001)
    ├── aia_pdf_server.py (5002)
    ├── chowtaifook_pdf_server.py (5003)
    ├── manlife_pdf_server.py (5004)
    ├── fwd_pdf_server.py (5005)
    ├── pru_pdf_server.py (5006)
    ├── yflife_pdf_server.py (5007)
    └── chinalife_pdf_server.py (5008)
```

## 🎯 下一步

部署成功后，你可以：
1. 分享链接给客户测试
2. 配置自定义域名（可选）
3. 监控使用情况
4. 设置自动备份

---

**最后更新**: 2026-01-12
**部署状态**: 准备就绪
