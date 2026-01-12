# Netlify部署完整指南

> **部署目标**: 前端部署到Netlify，后端PDF服务器部署到云端
> **创建日期**: 2026-01-07
> **状态**: 1级封装产品

---

## 🎯 架构说明

### 当前架构（本地开发）
```
浏览器 → 前端HTML → 本地PDF服务器 (localhost:5001-5004)
```

### 部署架构（云端生产）
```
浏览器 → Netlify前端 → 云端PDF服务器 (Render/Railway/Fly.io)
```

---

## 📋 部署步骤

### 第1步：部署前端到Netlify ✅

#### 方法A：通过Git部署（推荐）

1. **推送到GitHub**
   ```bash
   cd /Users/wangboxi/Desktop/GLL_Tools_test5
   git init
   git add .
   git commit -m "准备部署到Netlify"
   git remote add origin https://github.com/你的用户名/仓库名.git
   git push -u origin main
   ```

2. **在Netlify创建站点**
   - 访问：https://app.netlify.com
   - 点击 "Add new site" → "Import an existing project"
   - 选择GitHub仓库
   - Build settings保持默认
   - 点击 "Deploy site"

3. **部署完成**
   - Netlify会自动分配一个URL：`https://xxx.netlify.app`
   - 每次git push后会自动重新部署

#### 方法B：通过拖拽部署

1. **准备部署文件**
   ```bash
   # 创建部署目录
   mkdir -p deploy
   cd deploy

   # 复制必要文件
   cp ../index.html .
   cp ../axa_proposal.html .
   cp ../aia_proposal.html .
   cp ../chowtaifook_proposal.html .
   cp ../manlife_proposal.html .
   cp ../config.js .
   cp -r ../css .
   cp -r ../libs .
   cp -r ../products .
   ```

2. **拖拽到Netlify**
   - 访问：https://app.netlify.com/drop
   - 将`deploy`文件夹拖拽到页面
   - 等待上传完成

---

### 第2步：部署后端PDF服务器到云端 ⚙️

Netlify**不能运行Python后端**，需要部署到支持Python的平台。

#### 推荐平台：Render.com（免费）

##### 1. 部署安盛AXA服务器

**创建`render.yaml`配置文件**：
```yaml
services:
  - type: web
    name: axa-pdf-server
    runtime: python
    buildCommand: "pip install -r requirements.txt"
    startCommand: "python axa_pdf_server.py"
    envVars:
      - key: PORT
        value: 5001
```

**创建`requirements.txt`**：
```text
Flask==2.0.2
Flask-Cors==3.0.10
pdfplumber==0.7.5
Pillow==9.0.1
```

**部署步骤**：
1. 创建GitHub仓库，只包含PDF服务器文件
2. 访问：https://render.com
3. 点击 "New +" → "Web Service"
4. 连接GitHub仓库
5. 配置自动部署
6. 获得URL：`https://axa-pdf-server.onrender.com`

##### 2. 重复部署其他3个服务器

为每个产品创建独立的Render服务：
- `aia-pdf-server.onrender.com` (友邦)
- `chowtaifook-pdf-server.onrender.com` (周大福)
- `manlife-pdf-server.onrender.com` (宏利)

---

### 第3步：配置云端API地址 🔧

**修改`config.js`文件**：

```javascript
const CLOUD_CONFIG = {
    // 替换为你的实际Render URL
    axa: 'https://axa-pdf-server.onrender.com',
    aia: 'https://aia-pdf-server.onrender.com',
    chowtaifook: 'https://chowtaifook-pdf-server.onrender.com',
    manlife: 'https://manlife-pdf-server.onrender.com'
};
```

**更新HTML文件引入配置**：

在每个`*_proposal.html`的`<head>`中添加：
```html
<script src="config.js"></script>
```

**修改API调用代码**：

将原来的硬编码URL：
```javascript
const response = await fetch('http://localhost:5001/api/parse-pdf', {
```

改为使用配置：
```javascript
const response = await fetch(window.PDF_API_CONFIG.axa + '/api/parse-pdf', {
```

---

### 第4步：配置CORS（跨域资源共享）🌐

**在PDF服务器中添加CORS支持**（已配置）：

```python
from flask_cors import CORS
app = Flask(__name__)
CORS(app)  # 允许所有来源的跨域请求
```

**或者限制为Netlify域名**：
```python
CORS(app, origins=['https://你的站点.netlify.app'])
```

---

## 🧪 测试验证

### 本地测试
```bash
# 确保本地服务器运行
cd /Users/wangboxi/Desktop/GLL_Tools_test5
bash start_pdf_servers_background.sh

# 访问本地前端
open index.html
```

### 云端测试
1. 访问：`https://你的站点.netlify.app`
2. 选择任意产品
3. 上传PDF文件
4. 验证数据自动填充

---

## 💰 费用说明

### Netlify（前端）
- ✅ 免费套餐：100GB带宽/月
- ✅ 自动HTTPS
- ✅ CDN加速
- ✅ 自动部署

### Render.com（后端）
- ✅ 免费套餐：
  - 750小时/月
  - 休眠策略：15分钟无活动后休眠
  - 首次请求约需30秒唤醒
- 💰 付费套餐：$7/月起（不休眠）

### 其他推荐平台
- **Railway.app**：免费$5额度/月
- **Fly.io**：免费3个小VM
- **Heroku**：免费套餐已取消（$5/月起）

---

## 🔒 环境变量管理

### 在Netlify设置环境变量

1. 访问Netlify Dashboard
2. Site settings → Environment variables
3. 添加：
   ```
   API_AXA=https://axa-pdf-server.onrender.com
   API_AIA=https://aia-pdf-server.onrender.com
   API_CHOWTAIFOOK=https://chowtaifook-pdf-server.onrender.com
   API_MANLIFE=https://manlife-pdf-server.onrender.com
   ```

### 在Render设置环境变量

1. 访问Render Dashboard
2. Service → Environment
3. 添加必要的环境变量

---

## 📊 监控和日志

### Netlify日志
- 访问：Netlify Dashboard → Deploys
- 查看构建日志
- 查看Functions日志

### Render日志
- 访问：Render Dashboard → Logs
- 实时查看服务器日志
- 监控性能指标

---

## 🚀 快速部署清单

- [ ] 推送代码到GitHub
- [ ] 在Netlify创建站点并部署前端
- [ ] 在Render创建4个PDF服务器服务
- [ ] 配置`config.js`中的云端API地址
- [ ] 修改HTML文件使用`window.PDF_API_CONFIG`
- [ ] 测试PDF上传功能
- [ ] 配置自定义域名（可选）
- [ ] 设置CDN和缓存策略（可选）

---

## 🎁 额外优化

### 1. 自定义域名
- 在Netlify绑定域名
- 在域名DNS设置CNAME记录

### 2. SEO优化
- 添加meta标签
- 生成sitemap.xml
- 配置robots.txt

### 3. 性能优化
- 启用Gzip压缩
- 配置图片优化
- 使用CDN加速

### 4. 安全性
- 配置HTTPS（Netlify自动）
- 设置CSP头
- 限制API访问频率

---

## 📞 常见问题

### Q1: PDF上传失败，提示CORS错误
**A**: 检查PDF服务器的CORS配置，确保允许Netlify域名

### Q2: 服务器响应慢
**A**: Render免费套餐会休眠，首次请求需要30秒唤醒。考虑升级到付费套餐。

### Q3: 如何知道服务器是否运行
**A**:
```bash
# 检查Render服务状态
curl https://your-server.onrender.com/api/parse-pdf
```

### Q4: 本地开发和云端开发如何切换
**A**: `config.js`会根据hostname自动选择配置

---

## 📚 相关文档

- [Netlify文档](https://docs.netlify.com/)
- [Render文档](https://render.com/docs)
- [Flask CORS文档](https://flask-cors.readthedocs.io/)

---

**最后更新**: 2026-01-07
**文档状态**: 准备部署
**封装级别**: 1级
