# Netlify部署 - 快速参考卡

> **目标**: 前端部署到Netlify，后端部署到Render
> **状态**: 准备就绪

---

## 🎯 架构

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│  用户浏览器 │ ───────>│  Netlify前端 │ ───────>│ Render后端  │
│             │         │  (静态HTML)   │         │ (PDF服务器) │
└─────────────┘         └──────────────┘         └─────────────┘
```

---

## 📋 部署清单

### ✅ 第1步：准备前端文件
```bash
cd /Users/wangboxi/Desktop/GLL_Tools_test5
bash prepare_for_netlify.sh
```

### ✅ 第2步：部署前端到Netlify
1. 访问：https://app.netlify.com/drop
2. 拖拽当前目录到页面
3. 等待部署完成
4. 记录分配的URL

### ⚙️ 第3步：部署后端到Render
需要为每个产品创建独立服务：
- AXA (5001)
- AIA (5002)
- 周大福 (5003)
- 宏利 (5004)

详见：`NETLIFY_DEPLOYMENT_GUIDE.md`

### 🔧 第4步：配置云端API地址
编辑 `config.js`：
```javascript
const CLOUD_CONFIG = {
    axa: 'https://你的axa服务器.onrender.com',
    aia: 'https://你的aia服务器.onrender.com',
    chowtaifook: 'https://你的周大福服务器.onrender.com',
    manlife: 'https://你的宏利服务器.onrender.com'
};
```

### 🧪 第5步：测试
1. 访问Netlify URL
2. 选择任意产品
3. 上传PDF测试
4. 验证数据自动填充

---

## 🔄 恢复本地开发

```bash
bash restore_from_backup.sh
```

---

## 📁 创建的文件

✅ `netlify.toml` - Netlify配置
✅ `config.js` - API配置文件
✅ `prepare_for_netlify.sh` - 部署准备脚本
✅ `restore_from_backup.sh` - 恢复脚本
✅ `NETLIFY_DEPLOYMENT_GUIDE.md` - 详细部署指南
✅ `NETLIFY_QUICK_REFERENCE.md` - 本文档

---

## ⚠️ 重要提示

### 1级封装产品保护
- ✅ 原始HTML文件已自动备份到 `.deployment_backup/`
- ✅ 随时可以恢复
- ✅ 不会影响1级封装状态

### 本地开发 vs 云端部署
- **本地开发**: 使用 `localhost:5001-5004`
- **云端部署**: 使用 `config.js` 自动切换
- **无需手动修改**: 自动识别环境

---

## 💰 费用

- Netlify: **免费** ✓
- Render: **免费**（有休眠限制）✓
- 总成本: **$0/月**

---

## 📞 需要帮助？

查看详细指南：`NETLIFY_DEPLOYMENT_GUIDE.md`

---

**状态**: ✅ 准备就绪
**日期**: 2026-01-07
