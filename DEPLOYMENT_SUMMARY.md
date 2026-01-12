# 📦 GLL_Tools 部署包创建完成

## ✅ 完成情况

已成功创建生产环境部署包！

### 部署包信息

- **位置**: `/Users/wangboxi/Desktop/GLL_Tools_deploy_20260104_152554/`
- **文件数量**: 31个文件
- **总大小**: 4.7MB
- **压缩包**:
  - `GLL_Tools_deploy_20260104_152554.tar.gz` (4.2MB)
  - `GLL_Tools_deploy_20260104_152554.zip` (4.2MB)

### 包含的文件

```
GLL_Tools_deploy_20260104_152554/
├── axa_proposal.html                    # 主页面 (81KB)
├── index.html                           # 首页 (11KB)
├── all_withdrawal_schemes_official.json # 官方数据 (14KB)
├── logo.png, logo1.png, logo_new.png    # Logo图片
├── wechat.png                           # 微信二维码 (177KB)
│
├── js/                                  # JavaScript核心文件
│   ├── axa_algorithm_with_promotion_v3.js  # 核心算法 (35KB)
│   ├── axa_official_data_v7.js              # 官方数据 (76KB)
│   ├── axa_format_parser.js                 # PDF解析器 (14KB)
│   └── common.js                            # 公共函数 (7KB)
│
├── css/                                 # 样式文件
│   └── common.css                        # 样式 (9KB)
│
├── images/                              # 图片资源 (15个文件)
│   ├── axa_logo.png, axa_poster.png
│   ├── cl_logo.png, cl_poster.png
│   ├── cpic_logo.png, cpic_poster.png
│   ├── ctf_logo.png, ctf_poster.png
│   ├── manu_logo.png, manu_poster.png
│   ├── pru_logo.png, pru_poster.png
│   └── sun_logo.png, sun_poster.png
│
├── libs/                                # 第三方库
│   └── html2canvas.min.js               # 截图库 (195KB)
│
├── files/                               # 用户上传文件目录（空）
│
├── axa_pdf_server.py                    # PDF解析服务器 (14KB)
└── start.sh                             # 服务器启动脚本 (1.7KB)
```

---

## 🚀 部署步骤

### 1. 上传到服务器

```bash
# 使用SCP上传
scp /Users/wangboxi/Desktop/GLL_Tools_deploy_20260104_152554.tar.gz user@server:/var/www/html/

# 或使用FTP工具上传压缩包
```

### 2. 在服务器上解压

```bash
# SSH登录服务器
ssh user@server

# 进入目标目录
cd /var/www/html/

# 解压
tar -xzf GLL_Tools_deploy_20260104_152554.tar.gz

# 重命名目录（可选）
mv GLL_Tools_deploy_20260104_152554 gll_tools

# 进入目录
cd gll_tools
```

### 3. 启动PDF解析服务器

```bash
# 方法1: 后台运行（简单）
nohup python3 axa_pdf_server.py > pdf_server.log 2>&1 &

# 方法2: 使用screen（推荐）
screen -S pdf_server
python3 axa_pdf_server.py
# 按 Ctrl+A+D 退出screen

# 方法3: 使用systemd（生产环境推荐）
sudo cp /path/to/gll-pdf-server.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable gll-pdf-server
sudo systemctl start gll-pdf-server
```

### 4. 验证部署

```bash
# 检查PDF服务器是否运行
curl http://localhost:5001/health

# 检查进程
ps aux | grep axa_pdf_server

# 查看日志
tail -f pdf_server.log
```

### 5. 配置Web服务器

#### Nginx配置

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html/gll_tools;
    index axa_proposal.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # PDF解析API代理
    location /api/ {
        proxy_pass http://localhost:5001/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Apache配置

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/html/gll_tools
    DirectoryIndex axa_proposal.html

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

### 6. 设置文件权限

```bash
# 设置目录权限
chmod 755 .

# 设置文件权限
chmod 644 *.html
chmod 644 js/*.js css/*.css
chmod 644 *.json

# 设置files目录可写
chmod 755 files/

# 设置服务器脚本可执行
chmod 755 axa_pdf_server.py
chmod 755 start.sh
```

---

## ✅ 部署验证清单

部署完成后，请验证：

- [ ] **主页面可访问**
  访问: `http://your-domain.com/axa_proposal.html`

- [ ] **PDF上传功能正常**
  点击上传区域，选择PDF文件

- [ ] **计算功能正常**
  输入保费、缴费年期等参数，检查计算结果

- [ ] **提取方案选择正常**
  选择不同的提取方案（557、567等）

- [ ] **优惠计算正常**
  测试预缴、折扣、回赠功能

- [ ] **PDF生成功能正常**
  点击"生成计划书"按钮

- [ ] **PDF解析服务器运行中**
  ```bash
  curl http://localhost:5001/health
  ```
  应返回: `{"status":"healthy"}`

- [ ] **文件上传目录可写**
  ```bash
  ls -la files/
  ```
  权限应为 755

---

## 📊 与原项目对比

| 项目 | 原项目 | 部署包 | 节省 |
|------|--------|--------|------|
| **文件数量** | 289个 | 31个 | **258个 (89%)** |
| **总大小** | ~8.6MB | 4.7MB | **3.9MB (45%)** |

**排除的文件**:
- ❌ `temp_dev_history/` - 开发历史（258个文件，3.9MB）
- ❌ `products/` - 模块化版本（未使用）
- ❌ `node_modules/` - 开发依赖
- ❌ `skills/` - 本地开发工具
- ❌ 文档文件（可选保留）

---

## 🔧 故障排查

### PDF解析失败

**症状**: 上传PDF后显示"PDF解析失败"

**解决方案**:
```bash
# 1. 检查PDF服务器是否运行
ps aux | grep axa_pdf_server

# 2. 查看服务器日志
tail -f pdf_server.log

# 3. 重启PDF服务器
pkill -f axa_pdf_server
nohup python3 axa_pdf_server.py > pdf_server.log 2>&1 &

# 4. 测试服务器
curl http://localhost:5001/health
```

### 页面无法访问

**症状**: 访问域名显示404或403错误

**解决方案**:
```bash
# 1. 检查Web服务器状态
sudo systemctl status nginx
# 或
sudo systemctl status apache2

# 2. 检查配置文件
sudo nginx -t
# 或
sudo apachectl configtest

# 3. 查看错误日志
sudo tail -f /var/log/nginx/error.log
# 或
sudo tail -f /var/log/apache2/error.log

# 4. 重启Web服务器
sudo systemctl restart nginx
# 或
sudo systemctl restart apache2
```

### 文件上传失败

**症状**: 选择文件后无反应或显示错误

**解决方案**:
```bash
# 1. 检查files目录权限
ls -la files/

# 2. 修改权限
chmod 755 files/
chown www-data:www-data files/

# 3. 检查磁盘空间
df -h
```

### jsPDF库加载失败

**症状**: 生成计划书时提示"jsPDF库未加载"

**原因**: jsPDF库通过CDN加载，可能网络问题

**解决方案**:
```html
<!-- 在axa_proposal.html中，将CDN链接改为本地文件 -->
<!-- 下载jsPDF库到本地 -->
wget https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js -P libs/

# 修改HTML引用
<script src="libs/jspdf.umd.min.js"></script>
```

---

## 🔐 安全建议

1. **启用HTTPS**
   ```bash
   # 使用Let's Encrypt免费证书
   sudo certbot --nginx -d your-domain.com
   ```

2. **限制PDF服务器访问**
   - 仅监听 localhost:5001
   - 通过Web服务器反向代理访问
   - 不要直接暴露到公网

3. **设置文件上传限制**
   ```nginx
   # 在nginx配置中
   client_max_body_size 10M;
   ```

4. **定期备份**
   ```bash
   # 创建备份脚本
   #!/bin/bash
   tar -czf backup_$(date +%Y%m%d).tar.gz /var/www/html/gll_tools
   ```

---

## 📝 维护建议

1. **定期清理files目录**
   ```bash
   # 删除7天前的上传文件
   find files/ -type f -mtime +7 -delete
   ```

2. **监控PDF服务器**
   ```bash
   # 添加到crontab
   */5 * * * * /usr/bin/curl -f http://localhost:5001/health || /usr/bin/python3 /var/www/html/gll_tools/axa_pdf_server.py
   ```

3. **查看日志**
   ```bash
   # PDF服务器日志
   tail -f pdf_server.log

   # Web服务器日志
   tail -f /var/log/nginx/access.log
   tail -f /var/log/nginx/error.log
   ```

---

## 📚 相关文档

- **部署指南**: `DEPLOYMENT_GUIDE.md`
- **项目结构**: `PROJECT_STRUCTURE.md`
- **架构设计**: `PRODUCT_ARCHITECTURE.md`
- **PDF服务器**: `PDF_SERVER_GUIDE.md`
- **开发历史**: `temp_dev_history/README.md`

---

## 🎯 总结

✅ **部署包已创建完成！**

**核心优势**:
- ✅ 仅包含生产必需文件（31个文件，4.7MB）
- ✅ 排除了所有开发历史和临时文件
- ✅ 压缩后仅4.2MB，便于上传
- ✅ 所有功能完整保留
- ✅ 包含详细的部署说明

**下一步**:
1. 上传 `GLL_Tools_deploy_20260104_152554.tar.gz` 到服务器
2. 解压并配置Web服务器
3. 启动PDF解析服务器
4. 验证所有功能正常

**时间估算**: 15-30分钟完成部署

---

**创建时间**: 2026-01-04 15:25:54
**部署包版本**: v1.0
**核心版本**: v3 (支持提取+优惠)

如有问题，请参考 `DEPLOYMENT_GUIDE.md` 或查看日志文件。
