# 🚀 GLL_Tools 部署指南

## 📦 生产环境部署清单

### ✅ 必须上传的文件（核心运行文件）

```
GLL_Tools_test5/
├── axa_proposal.html                    # 主页面
├── index.html                           # 首页（可选）
├── all_withdrawal_schemes_official.json # 官方数据
├── logo.png, logo1.png, logo_new.png    # Logo图片
├── wechat.png                           # 微信二维码
│
├── js/                                  # 核心算法文件
│   ├── axa_algorithm_with_promotion_v3.js  # ⭐ 核心算法
│   ├── axa_official_data_v7.js              # ⭐ 官方数据
│   ├── axa_format_parser.js                 # ⭐ PDF解析器
│   └── common.js                            # 公共函数
│
├── css/                                 # 样式文件
│   └── common.css
│
├── images/                              # 图片资源（14个文件）
│
├── libs/                                # 第三方库
│   └── html2canvas.min.js               # 截图库（PDF生成使用）
# 注：jsPDF库通过CDN加载（见axa_proposal.html第450-451行）
│
├── files/                               # 用户上传文件目录（空目录即可）
│
└── axa_pdf_server.py                    # PDF解析服务器
└── start.sh                             # 服务器启动脚本
```

**核心文件统计**:
- HTML文件: 1个 (axa_proposal.html)
- JavaScript文件: 4个
- CSS文件: 1个
- 图片文件: 17个
- JSON文件: 1个
- Python脚本: 1个
- **总大小: 约 500KB - 1MB**

---

### ❌ 不需要上传的文件

```
❌ temp_dev_history/                    # 开发历史（3.9MB，258个文件）
❌ products/                             # 模块化版本（开发中，暂未使用）
❌ boxie-wong-profile.html               # 个人介绍页面（可选）
❌ instructor-introduction.html          # 讲师介绍页面（可选）
❌ macau_loan.html                       # 澳门贷款页面（可选）
❌ skills/                               # 技能插件（本地开发用）
❌ node_modules/                         # Node模块（开发用）
❌ *.md                                  # 文档文件（可选保留）
```

---

## 🚀 快速部署方法

### 方法1: 直接上传最小文件集

```bash
# 1. 在服务器上创建目录
mkdir -p /var/www/html/gll_tools
cd /var/www/html/gll_tools

# 2. 创建必要的目录结构
mkdir -p js css images libs files

# 3. 上传核心文件（使用SCP或FTP）
# 从本地上传以下文件：
# - axa_proposal.html
# - js/*.js
# - css/*.css
# - images/*
# - libs/*.js
# - all_withdrawal_schemes_official.json
# - logo*.png, wechat.png
```

### 方法2: 创建部署包（推荐）

```bash
# 在本地执行
cd /Users/wangboxi/Desktop/

# 1. 创建干净的部署包
mkdir -p GLL_Tools_deploy
cd GLL_Tools_deploy

# 2. 复制核心文件
cp ../GLL_Tools_test5/axa_proposal.html .
cp ../GLL_Tools_test5/index.html .
cp -r ../GLL_Tools_test5/js .
cp -r ../GLL_Tools_test5/css .
cp -r ../GLL_Tools_test5/images .
cp -r ../GLL_Tools_test5/libs .
cp -r ../GLL_Tools_test5/files .
cp ../GLL_Tools_test5/all_withdrawal_schemes_official.json .
cp ../GLL_Tools_test5/logo*.png .
cp ../GLL_Tools_test5/wechat.png .
cp ../GLL_Tools_test5/axa_pdf_server.py .
cp ../GLL_Tools_test5/start.sh .

# 3. 验证完整性
ls -lh

# 4. 打包
cd ..
tar -czf GLL_Tools_deploy.tar.gz GLL_Tools_deploy/
# 或
zip -r GLL_Tools_deploy.zip GLL_Tools_deploy/

# 5. 上传到服务器
scp GLL_Tools_deploy.tar.gz user@server:/path/to/destination/
```

### 方法3: 使用rsync同步（最佳）

```bash
# 直接同步核心文件到服务器，排除不需要的文件
rsync -avz --exclude='temp_dev_history/' \
          --exclude='products/' \
          --exclude='node_modules/' \
          --exclude='skills/' \
          --exclude='*.md' \
          --exclude='boxie-wong-profile.html' \
          --exclude='instructor-introduction.html' \
          --exclude='macau_loan.html' \
          /Users/wangboxi/Desktop/GLL_Tools_test5/ \
          user@server:/var/www/html/gll_tools/
```

---

## 🔧 服务器配置

### 1. 启动PDF解析服务器

```bash
# SSH登录到服务器后
cd /var/www/html/gll_tools

# 启动PDF解析服务器（后台运行）
nohup python3 axa_pdf_server.py > pdf_server.log 2>&1 &

# 或使用screen/tmux
screen -S pdf_server
python3 axa_pdf_server.py
# Ctrl+A+D 退出screen

# 验证服务器是否运行
curl http://localhost:5001/health
```

### 2. 配置开机自启动（可选）

创建systemd服务：

```bash
sudo nano /etc/systemd/system/gll-pdf-server.service
```

内容：
```ini
[Unit]
Description=GLL PDF Parsing Server
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/html/gll_tools
ExecStart=/usr/bin/python3 /var/www/html/gll_tools/axa_pdf_server.py
Restart=always

[Install]
WantedBy=multi-user.target
```

启用服务：
```bash
sudo systemctl daemon-reload
sudo systemctl enable gll-pdf-server
sudo systemctl start gll-pdf-server
sudo systemctl status gll-pdf-server
```

### 3. 配置Web服务器

#### Nginx配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html/gll_tools;
    index axa_proposal.html index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # PDF解析API代理
    location /api/ {
        proxy_pass http://localhost:5001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # 文件上传大小限制
    client_max_body_size 10M;
}
```

#### Apache配置示例

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/html/gll_tools
    DirectoryIndex axa_proposal.html index.html

    <Directory /var/www/html/gll_tools>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    # PDF解析API代理
    ProxyPass /api/ http://localhost:5001/api/
    ProxyPassReverse /api/ http://localhost:5001/api/
</VirtualHost>
```

---

## ✅ 部署验证清单

部署后请验证：

- [ ] 主页面可以访问: `http://your-domain.com/axa_proposal.html`
- [ ] PDF上传功能正常
- [ ] 计算功能正常
- [ ] 提取方案选择正常
- [ ] 优惠计算正常
- [ ] PDF解析服务器运行中: `curl http://localhost:5001/health`
- [ ] 文件上传目录可写: `files/` 目录权限 755
- [ ] 图片资源加载正常

---

## 📊 文件大小对比

| 类型 | 文件数 | 大小 | 是否上传 |
|------|-------|------|---------|
| 核心文件 | 24 | ~500KB - 1MB | ✅ 必须 |
| 临时文件 | 258 | 3.9MB | ❌ 不需要 |
| 文档文件 | 7 | ~50KB | ❌ 可选 |
| **总计** | **289** | **~4.5MB** | **仅上传核心文件** |

**部署后大小**: ~1MB（不含用户上传文件）

---

## 🔐 安全建议

1. **文件权限**
   ```bash
   # 设置适当的权限
   chmod 644 axa_proposal.html
   chmod 644 js/*.js css/*.css
   chmod 755 files/
   chmod 600 axa_pdf_server.py  # 如果包含敏感信息
   ```

2. **PDF解析服务器**
   - 仅监听 localhost:5001
   - 通过Web服务器反向代理访问
   - 不要直接暴露到公网

3. **文件上传**
   - 限制上传文件大小（10MB）
   - 只允许PDF文件
   - 定期清理files/目录

4. **HTTPS**
   - 使用Let's Encrypt免费证书
   - 强制HTTPS重定向

---

## 🆘 故障排查

### PDF解析失败

```bash
# 检查PDF服务器是否运行
ps aux | grep axa_pdf_server

# 查看服务器日志
tail -f pdf_server.log

# 测试服务器
curl http://localhost:5001/health
```

### 文件上传失败

```bash
# 检查目录权限
ls -la files/

# 修改权限
chmod 755 files/
chown www-data:www-data files/
```

### 页面无法访问

```bash
# 检查Web服务器状态
sudo systemctl status nginx
# 或
sudo systemctl status apache2

# 查看错误日志
sudo tail -f /var/log/nginx/error.log
```

---

## 📝 版本信息

- **文档版本**: v1.0
- **最后更新**: 2026-01-04
- **适用项目**: GLL_Tools_test5 (AXA盛利II)
- **核心版本**: v3 (支持提取+优惠)

---

## 🎯 总结

**最小化部署**:
- ✅ 仅上传核心文件（~1MB）
- ✅ 启动PDF解析服务器
- ✅ 配置Web服务器
- ✅ 验证功能正常

**不建议上传**:
- ❌ temp_dev_history/ (开发历史)
- ❌ products/ (未使用的模块化版本)
- ❌ node_modules/ (开发依赖)
- ❌ 文档文件（可选保留）

**部署后验证**:
- ✅ 所有核心功能正常
- ✅ PDF解析正常
- ✅ 文件上传正常
- ✅ 计算结果准确

---

如有问题，请参考:
- `PROJECT_STRUCTURE.md` - 项目结构说明
- `PDF_SERVER_GUIDE.md` - PDF解析服务器指南
- `DEV_HISTORY_INDEX.md` - 开发历史记录
