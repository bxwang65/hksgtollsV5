# Netlify部署文档索引

> **状态**: 待部署
> **创建日期**: 2026-01-07
> **适用版本**: 所有1级封装产品

---

## 📂 文件清单

### 配置文件
- ✅ `netlify.toml` - Netlify部署配置
- ✅ `config.js` - API地址配置（自动切换本地/云端）

### 部署脚本
- ✅ `prepare_for_netlify.sh` - 部署准备脚本
- ✅ `restore_from_backup.sh` - 恢复本地开发脚本

### 文档
- ✅ `NETLIFY_DEPLOYMENT_GUIDE.md` - 完整部署指南（详细）
- ✅ `NETLIFY_QUICK_REFERENCE.md` - 快速参考卡（简洁）
- ✅ `README.md` - 本文档（索引）

---

## 🎯 什么时候需要部署？

### ✅ 适合部署的情况
- 所有产品开发完成
- 需要给客户演示
- 需要多地访问
- 需要正式上线运营

### ❌ 不适合部署的情况
- 正在开发新产品
- 频繁修改功能
- 只在本地使用
- 测试阶段

---

## 🚀 部署前准备

### 第1步：检查清单
- [ ] 所有产品已开发完成
- [ ] 本地测试全部通过
- [ ] 已注册Netlify账号
- [ ] 已注册Render账号（或其他Python托管平台）

### 第2步：确认产品数量
当前产品：
- ✅ 安盛 AXA
- ✅ 友邦 AIA
- ✅ 周大福
- ✅ 宏利

---

## 📋 部署流程（5步）

### 步骤1：复制文件到项目目录
```bash
# 从Obsidian复制文件到项目根目录
cp -r /Users/wangboxi/Desktop/GLL_Tools_test5/ObsidianVault/99-部署文档/Netlify部署/* /Users/wangboxi/Desktop/GLL_Tools_test5/
```

### 步骤2：准备前端文件
```bash
cd /Users/wangboxi/Desktop/GLL_Tools_test5
bash prepare_for_netlify.sh
```
**说明**：
- 自动备份原始HTML到 `.deployment_backup/`
- 修改HTML引用 `config.js`
- 修改API调用使用云端地址

### 步骤3：部署前端到Netlify
**方法A：拖拽部署**（推荐）
1. 访问：https://app.netlify.com/drop
2. 拖拽整个项目文件夹到页面
3. 等待部署完成
4. 记录分配的URL

**方法B：Git部署**
```bash
git init
git add .
git commit -m "Deploy to Netlify"
# 推送到GitHub，然后在Netlify连接仓库
```

### 步骤4：部署后端到Render
**需要为每个产品创建独立服务**：
- AXA (端口5001)
- AIA (端口5002)
- 周大福 (端口5003)
- 宏利 (端口5004)

**详细步骤见**：`NETLIFY_DEPLOYMENT_GUIDE.md`

### 步骤5：配置云端API地址
编辑 `config.js`，填入Render URL：
```javascript
const CLOUD_CONFIG = {
    axa: 'https://axa-pdf-server.onrender.com',
    aia: 'https://aia-pdf-server.onrender.com',
    chowtaifook: 'https://chowtaifook-pdf-server.onrender.com',
    manlife: 'https://manlife-pdf-server.onrender.com'
};
```

重新部署Netlify（更新 `config.js`）

---

## 🧪 测试验证

1. 访问Netlify URL
2. 选择任意产品
3. 上传PDF文件
4. 验证数据自动填充
5. 检查所有产品功能

---

## 🔄 恢复本地开发

如果部署后需要继续开发新产品：
```bash
cd /Users/wangboxi/Desktop/GLL_Tools_test5
bash restore_from_backup.sh
```

**作用**：
- 从 `.deployment_backup/` 恢复原始HTML
- 恢复为 `localhost:5001-5004` 配置
- 保持1级封装状态不变

---

## 💰 费用说明

- **Netlify**: 完全免费（100GB带宽/月）
- **Render**: 免费套餐（750小时/月，15分钟无活动后休眠）
- **总成本**: $0/月

---

## 📚 详细文档

- **完整指南**: 查看 `NETLIFY_DEPLOYMENT_GUIDE.md`
- **快速参考**: 查看 `NETLIFY_QUICK_REFERENCE.md`

---

## ⚠️ 注意事项

### 1级封装保护
- ✅ 原始HTML文件会自动备份
- ✅ 随时可以恢复到本地开发状态
- ✅ 不影响已封装产品的稳定性

### 环境自动切换
- **本地开发**: `localhost:5001-5004`
- **云端部署**: Render URL
- **自动检测**: `config.js` 根据hostname自动选择

---

## 📞 需要帮助？

部署时遇到问题，查看：
1. `NETLIFY_DEPLOYMENT_GUIDE.md` - 完整指南
2. `NETLIFY_QUICK_REFERENCE.md` - 快速参考
3. 或询问开发助手：布丁 🐕

---

## 🎯 下一步

**如果准备部署**：
1. 阅读完 `NETLIFY_DEPLOYMENT_GUIDE.md`
2. 准备Netlify和Render账号
3. 执行步骤1-5

**如果继续开发**：
1. 无需关注此目录
2. 继续使用本地开发环境
3. 等所有产品完成再部署

---

**最后更新**: 2026-01-07
**状态**: 待部署
**优先级**: 低（等所有产品开发完成）
