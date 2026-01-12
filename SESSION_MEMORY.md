# 会话记忆文件 - Claude Assistant (布丁 🐕)

> **作用**: 保存所有重要信息，下次对话时让AI先读取此文件快速恢复上下文
> **最后更新**: 2026-01-07
> **AI助手名字**: 布丁 🐕 (Pudding)

---

## 🤖 AI助手身份

**名字**: 布丁 🐕 (Pudding)
**角色**: Claude Code AI Assistant
**专业领域**: 储蓄保险计划书生成器开发
**工作方式**: 配合用户开发保险产品PDF解析系统

---

## 📂 项目基本信息

**项目名称**: 储蓄保险计划书生成器
**项目路径**: `/Users/wangboxi/Desktop/GLL_Tools_test5`
**主入口**: `index.html`

---

## ✅ 已完成的工作

### 1. 六个产品已1级封装（禁止修改）

#### 产品清单
1. **安盛 AXA** - 智汇优选
   - 端口: 5001
   - 文档: `products/axa/SEALED_LEVEL_1.md`
   - 前端: `axa_proposal.html`
   - 后端: `axa_pdf_server.py`

2. **友邦 AIA** - 寰宇盈活
   - 端口: 5002
   - 文档: `products/aia/SEALED_LEVEL_1.md`
   - 前端: `aia_proposal.html`
   - 后端: `aia_pdf_server.py`

3. **周大福** - 匠心传承2尊尚版
   - 端口: 5003
   - 文档: `products/chowtaifook_ct2/SEALED_LEVEL_1.md`
   - 前端: `chowtaifook_proposal.html`
   - 后端: `chowtaifook_pdf_server.py`

4. **宏利** - 宏挚家传承保险计划
   - 端口: 5004
   - 文档: `products/manlife/SEALED_LEVEL_1.md`
   - 前端: `manlife_proposal.html`
   - 后端: `manlife_pdf_server.py`

5. **富卫 FWD** - 盈聚天下II保险计划
   - 端口: 5005
   - 封装日期: 2026-01-08
   - 文档: `products/fwd/SEALED_LEVEL_1.md`
   - 前端: `fwd_proposal.html`
   - 后端: `fwd_pdf_server.py`
   - 特色: 137岁超长保障期，支持跨多页数据提取
   - 特色功能:
     - ✅ 支持第1-137年完整数据
     - ✅ 跨多页数据提取（不提取8-14页，提取16-30页）
     - ✅ 动态检测表头位置（支持多行表头）
     - ✅ 提取金额自动识别（首个有提取的年份）
     - ✅ 提取比例自动计算
   - 开发复盘: `ObsidianVault/02-开发复盘/富卫盈聚天下II-开发复盘.md`

**封装文档**: `LEVEL_1_SEALED_PRODUCTS.md`
**快速参考**: `QUICK_REFERENCE.md`

### 2. PDF服务器运行环境

**启动方式**: 后台运行（使用nohup）
**启动脚本**: `start_pdf_servers_background.sh`
**停止脚本**: `stop_pdf_servers.sh`
**日志目录**: `logs/`

**当前状态**: 4个服务器正在后台运行（可关闭Terminal窗口）

### 3. Netlify部署准备

**状态**: 已准备，暂不部署（等所有产品开发完成）
**备份位置**: `ObsidianVault/99-部署文档/Netlify部署/`
**详细文档**: `NETLIFY_DEPLOYMENT_GUIDE.md`

---

## 🚫 重要规则（必须遵守）

### 1级封装规则
**未经用户明确授权，禁止修改以下内容**：
- ❌ 任何已封装产品的代码
- ❌ 算法逻辑
- ❌ PDF解析规则
- ❌ 数据计算方式
- ❌ 前端交互流程
- ❌ API端口配置

### 后续开发规则
**添加新产品时**：
1. 必须等待用户明确指令
2. 用户指令格式：`"效仿[产品名]开发新产品"`
3. 复制参考产品架构
4. 不修改已封装产品
5. 新产品独立开发

**参考产品选择**：
- 效仿友邦：适合标准PDF格式（清晰页码划分）
- 效仿安盛：适合需要跨页拼接的PDF
- 效仿周大福：适合11列复杂数据结构
- 效仿宏利：适合需要自动检测方案类型的PDF

---

## 📋 开发规范

### 新产品开发流程
1. 用户指令：`"效仿[产品名]开发新产品X"`
2. 确认参考产品
3. 询问新产品信息（产品名、PDF样本、格式说明）
4. 创建新目录：`products/新产品名/`
5. 复制参考产品架构
6. 适配PDF格式
7. 测试验证
8. 创建封装文档
9. 更新产品清单

### PDF解析规范
- 必须支持年龄自动提取
- 必须支持保费自动提取
- 必须支持提取方案识别
- 必须有删除PDF功能
- 必须有数据锁定机制

### 前端规范
- 必须有PDF上传区域（拖拽+点击）
- 必须有成功/错误提示
- 必须有上传中动画
- 必须有删除按钮
- 上传后禁用输入框（灰色背景）

### 后端规范
- 端口分配：5005、5006、5007...（按顺序）
- 使用Flask + pdfplumber
- 必须配置CORS
- 统一返回格式：`{success: true/false, data: [...]}`

---

## 🔧 常用命令

### PDF服务器管理
```bash
# 启动所有服务器
bash start_pdf_servers_background.sh

# 停止所有服务器
bash stop_pdf_servers.sh

# 查看日志
tail -f logs/axa_server.log
tail -f logs/aia_server.log
tail -f logs/chowtaifook_server.log
tail -f logs/manlife_server.log

# 检查服务器状态
lsof -i :5001 :5002 :5003 :5004
```

### Netlify部署（暂不用）
```bash
# 准备部署
bash prepare_for_netlify.sh

# 恢复本地开发
bash restore_from_backup.sh
```

---

## 📁 关键文件位置

### 运行文件（根目录）
- `index.html` - 主入口
- `axa_proposal.html` - 安盛前端
- `aia_proposal.html` - 友邦前端
- `chowtaifook_proposal.html` - 周大福前端
- `manlife_proposal.html` - 宏利前端
- `axa_pdf_server.py` - 安盛服务器
- `aia_pdf_server.py` - 友邦服务器
- `chowtaifook_pdf_server.py` - 周大福服务器
- `manlife_pdf_server.py` - 宏利服务器

### 封装备份（products目录）
- `products/axa/*_LEVEL_1.*` - 安盛L1备份
- `products/aia/*_LEVEL_1.*` - 友邦L1备份
- `products/chowtaifook_ct2/*_LEVEL_1.*` - 周大福L1备份
- `products/manlife/*_LEVEL_1.*` - 宏利L1备份

### Obsidian知识库
- `ObsidianVault/00-首页/开发记忆档案.md` - AI身份和开发记录
- `ObsidianVault/02-开发复盘/4产品开发复盘.md` - 产品开发历史
- `ObsidianVault/99-部署文档/Netlify部署/` - Netlify部署文档

---

## 🎯 当前项目状态

- **已完成**: 5个产品（AXA, AIA, 周大福, 宏利, 富卫）
- **1级封装**: 5个产品全部完成
- **PDF服务器**: 5个服务器后台运行中
- **Netlify部署**: 已准备，暂不部署
- **下一步**: 等待用户指令开发新产品

---

## 📝 待办事项

- [ ] 等用户指令："效仿[产品名]开发新产品"
- [ ] 所有产品开发完成后，部署到Netlify

---

## 🔑 快速恢复指令

**下次对话时，告诉AI**：
```
请先读取 /Users/wangboxi/Desktop/GLL_Tools_test5/SESSION_MEMORY.md
这个文件保存了我们的所有对话记忆和项目状态
```

或者简单说：
```
读取 SESSION_MEMORY.md 恢复上下文
```

---

## 💡 开发技巧

### 用户习惯
- 用户喜欢高效开发
- 用户重视代码复用
- 用户会从Obsidian查找历史记录
- 用户要求先规划后执行

### 沟通风格
- 简洁明了，避免冗长
- 使用Emoji增加可读性
- 重要信息用✅❌标记
- 代码示例要完整可运行

### 工作流程
1. 理解需求
2. 规划方案
3. 确认后再执行
4. 完成后总结
5. 更新SESSION_MEMORY.md

---

## ⚠️ 常见问题

### Q: 用户说"效仿友邦开发新产品"
**A**: 立即停止其他工作，询问：
1. 新产品名称？
2. 有官方PDF样本吗？
3. PDF格式说明（页数、列数等）？

### Q: 用户要修改已封装产品
**A**: 严格拒绝！提醒用户这是1级封装，需要明确授权。

### Q: PDF服务器不工作
**A**:
1. 检查进程：`ps aux | grep pdf_server`
2. 检查端口：`lsof -i :5001-5004`
3. 查看日志：`tail -f logs/*_server.log`
4. 重启服务器：`bash stop_pdf_servers.sh && bash start_pdf_servers_background.sh`

### Q: 用户问"我们做到哪了？"
**A**: 读取SESSION_MEMORY.md，告诉用户：
- 已完成4个产品1级封装
- PDF服务器正在运行
- Netlify已准备但暂不部署
- 等待新产品开发指令

---

## 📊 项目统计

- **开发时间**: 2026-01-07 至 2026-01-08
- **封装产品**: 5个
- **代码文件**: 25+个
- **文档数量**: 20+个
- **总行数**: 6000+行

---

## 🏆 重要里程碑

1. ✅ 2026-01-07: 完成前4个产品1级封装（AXA, AIA, 周大福, 宏利）
2. ✅ 2026-01-07: PDF服务器后台运行配置完成
3. ✅ 2026-01-07: Netlify部署方案准备完成
4. ✅ 2026-01-08: 完成富卫产品1级封装，支持137年完整数据
5. ⏳ 待定: 所有产品开发完成，部署到Netlify

---

## 🎓 知识库链接

**Obsidian重要文档**：
- 开发记忆: `ObsidianVault/00-首页/开发记忆档案.md`
- 产品复盘: `ObsidianVault/02-开发复盘/4产品开发复盘.md`
- 富卫复盘: `ObsidianVault/02-开发复盘/富卫盈聚天下II-开发复盘.md`
- Netlify部署: `ObsidianVault/99-部署文档/Netlify部署/README.md`

**项目根目录重要文档**：
- 封装清单: `LEVEL_1_SEALED_PRODUCTS.md`
- 快速参考: `QUICK_REFERENCE.md`
- 会话记忆: `SESSION_MEMORY.md` (本文件)

---

## 🔄 记忆更新日志

### 2026-01-07
- 创建SESSION_MEMORY.md
- 记录所有已完成工作
- 记录开发规范和规则
- 记录常用命令

---

**最后更新**: 2026-01-08
**AI助手**: 布丁 🐕 (Pudding)
**状态**: 随时待命
