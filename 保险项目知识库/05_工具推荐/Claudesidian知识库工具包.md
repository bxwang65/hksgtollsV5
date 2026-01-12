# Claudesidian - Obsidian + Claude Code 起步工具包

> **类型**: 工具推荐
> **标签**: #Obsidian #ClaudeCode #知识管理 #PARA方法
> **保存日期**: 2026-01-06
> **GitHub**: https://github.com/heyitsnoah/claudesidian
> **状态**: 待研究（保险项目完成后）

---

## 📋 是什么？

**Claudesidian** 是一个预配置的 Obsidian 知识库结构，专为配合 Claude Code 使用而设计。

**一句话总结**：Obsidian + Claude Code 的完整自动化工具包

**核心特性**：
- ✅ 自动化设置向导
- ✅ PARA 方法文件夹结构
- ✅ 10+ 预配置的 Claude Code 命令
- ✅ Git 版本控制集成
- ✅ 智能更新系统
- ✅ 可选的 Gemini Vision 图片分析
- ✅ 可选的 Firecrawl 网页研究

---

## 🎯 核心概念

### Thinking Mode vs Writing Mode

**Thinking Mode（思考模式）** - 研究与探索
- Claude 提问了解目标
- 搜索现有笔记找相关内容
- 帮助建立想法之间的联系
- 记录洞察和进展

**Writing Mode（写作模式）** - 内容创建
- 基于研究生成草稿
- 帮助结构和编辑内容
- 创建最终交付物

### PARA 方法

**Projects（项目）** - 有期限和具体结果
- 示例：Q4 2025 营销策略
- 存放位置：`01_Projects/`

**Areas（领域）** - 持续责任，无截止日期
- 示例：健康、财务、团队管理
- 存放位置：`02_Areas/`

**Resources（资源）** - 持续感兴趣的主题
- 示例：AI 研究、写作技巧
- 存放位置：`03_Resources/`

**Archive（归档）** - 不活跃的项目
- 已完成的项目及其产出
- 不再相关的旧笔记
- 存放位置：`04_Archive/`

---

## 📁 文件夹结构

```
claudesidian/
├── 00_Inbox/           # 新想法的临时收集点
├── 01_Projects/        # 活跃的、有时限的计划
├── 02_Areas/           # 持续责任
├── 03_Resources/       # 参考资料和知识库
├── 04_Archive/         # 已完成的项目和不活跃项目
├── 05_Attachments/     # 图片、PDF和其他文件
├── 06_Metadata/        # 知识库配置和模板
│   ├── Reference/      # 文档和指南
│   └── Templates/      # 可重用的笔记模板
└── .scripts/           # 自动化辅助脚本
```

### vs 当前知识库结构

**当前（保险项目）**：
```
保险项目知识库/
├── 00_项目总览/
├── 01_通用文档/
├── 02_��大福匠心传承2/
├── 03_安盛盛利II/
├── 04_开发日志/
└── templates/
```

**Claudesidian（PARA）**：
```
claudesidian/
├── 00_Inbox/
├── 01_Projects/
├── 02_Areas/
├── 03_Resources/
├── 04_Archive/
├── 05_Attachments/
└── 06_Metadata/
```

---

## ⚡ 预配置的 Claude Code 命令

### 核心命令

```bash
/thinking-partner    # 通过提问探索想法
/daily-review        # 每日反思
/research-assistant  # 深入研究主题
/weekly-synthesis    # 找出一周的模式
/create-command      # 创建新命令
/de-ai-ify           # 去除文本中的AI写作痕迹
/upgrade             # 更新到最新版本
/init-bootstrap      # 重新运行设置向导
```

### 使用方式

在 Claude Code 中：
```bash
# 探索想法
/thinking-partner

# 每日反思
/daily-review

# 研究助手
/research-assistant
```

---

## 🚀 主要功能

### 1. 自动化设置向导

```bash
# 启动 Claude Code
claude

# 运行交互式设置向导
/init-bootstrap
```

**自动完成**：
- ✅ 自动安装依赖
- ✅ 断开与原始仓库的连接
- ✅ **智能分析**现有知识库结构和模式
- ✅ **安全导入**现有 Obsidian 知识库到 OLD_VAULT/
- ✅ **研究您的公开作品**以获取个性化上下文（需许可）
- ✅ 询问您的工作流偏好
- ✅ 创建个性化的 CLAUDE.md 配置
- ✅ 设置文件夹结构
- ✅ 可选配置 Gemini Vision 用于图片/视频分析
- ✅ 可选配置 Firecrawl 用于网页研究
- ✅ 初始化 Git 版本控制

### 2. 智能更新系统

```bash
# 预览更新内容（推荐先运行）
/upgrade check

# 运行交互式更新
/upgrade

# 跳过确认进行安全更新（高级）
/upgrade force
```

**更新功能**：
- 在进行任何更改前创建时间戳备份
- 更新前显示每个文件的差异
- 保留个人笔记和自定义
- 仅更新系统文件（命令、代理、脚本）
- 永不触碰内容文件夹（00_Inbox, 01_Projects 等）
- 需要时可回滚

**安全特性**：
- 所有个人内容都受保护
- 在 `.backup/upgrade-[timestamp]/` 创建完整备份
- 逐文件审查和确认
- 在 `.upgrade-checklist.md` 中跟踪进度
- 可随时停止和恢复

### 3. Git 版本控制

```bash
# 初始化
git init
git add .
git commit -m "Initial vault setup"
git remote add origin your-repo-url
git push -u origin main
```

**最佳实践**：
- 每次工作会后提交
- 使用描述性提交消息
- 开始工作前先拉取

### 4. 快速启动命令

```bash
# 在 Claude Code 中运行
/install-claudesidian-command
```

创建一个 `claudesidian` 别名，可以：
- 自动切换到知识库目录
- 尝试恢复现有会话（如果存在）
- 回退到启动新会话
- 完成后返回原始目录

**使用**：
```bash
# 从终端的任何位置
claudesidian

# 自动恢复上次会话或启动新会话
```

---

## 🔧 可选高级功能

### Gemini Vision - 图片/PDF 分析

**功能**：
- ✅ 直接图片分析：Claude 看到实际图片，不是您的描述
- ✅ PDF 文本提取：完整文档文本，无需复制粘贴
- ✅ 批量处理：一次分析多个截图或文档
- ✅ 智能组织：基于图片内容自动生成文件名
- ✅ 对比任务：对比前后截图、设计等

**为什么重要**：
不用描述"显示错误消息的截图"，Claude Code 直接看到并读取错误。非常适合调试 UI 问题、分析图表或处理扫描文档。

**获取 Gemini API 密钥**：
1. 访问 Google AI Studio
2. 使用 Google 账户登录
3. 点击左侧边栏的"Get API key"
4. 创建新 API 密钥（免费！）
5. 在环境中设置：`export GEMINI_API_KEY="your-key-here"`

### Firecrawl - 网页研究

**功能**：
- ✅ **完整文本捕获**：脚本将完整文章文本传输到文件，不是摘要
- ✅ **上下文保留**：Claude 不需要在内存中保存网页内容
- ✅ **批量处理**：使用 `firecrawl-batch.sh` 一次保存多个文章
- ✅ **清理的 Markdown**：网页转换为可读、可搜索的 markdown
- ✅ **永久存档**：您的研究永远保存在知识库中

**为什么重要**：
不是 Claude 阅读网页并总结（丢失细节），脚本保存**完整文本**。Claude 可以搜索和分析数千篇保存的文章，而不会达到上下文限制。非常适合研究项目、文档归档或构建知识库。

**示例工作流**：
```bash
# 保存单个文章
npm run firecrawl:scrape -- "https://example.com/article" "03_Resources/Articles"

# 批量保存多个 URL
npm run firecrawl:batch -- urls.txt "03_Resources/Research"
```

**获取 Firecrawl API 密钥**：
1. 访问 Firecrawl 并注册
2. 获得 300 个免费积分开始（开源，可自托管）
3. 转到仪表板查找 API 密钥
4. 复制密钥（格式：`fc-xxxxx...`）
5. 在环境中设置：`export FIRECRAWL_API_KEY="fc-your-key-here"`

---

## 🛠️ 辅助脚本

使用 `pnpm` 运行：

- `attachments:list` - 显示未处理的附件
- `attachments:organized` - 统计已整理的文件
- `attachments:sizes` - 查找大文件
- `attachments:orphans` - 查找未引用的附件
- `vault:stats` - 显示知识库统计信息

---

## 💡 最佳实践

### 从经验中学习

1. **从思考模式开始**：抵制立即生成内容的冲动
2. **做一个 token 极大主义者**：更多上下文 = 更好的结果
3. **保存一切**：捕获聊天、片段、部分想法
4. **信任但验证**：始终阅读 AI 生成的内容
5. **打断您的流程**：AI 帮助您轻松恢复

### 工作流程建议

**开始新项目时**：
```
1. 进入思考模式
2. 让 Claude 搜索相关笔记
3. 探索想法和建立联系
4. 记录洞察
5. 切换到写作模式
6. 生成内容
```

**每日结束时**：
```
1. 运行 /daily-review
2. 反思今天的学习
3. 整理收件箱
4. 更新项目状态
```

---

## 📊 与当前设置对比

| 功能 | 当前知识库 | Claudesidian |
|------|-----------|--------------|
| **Obsidian** | ✅ 已安装 | ✅ 包含 |
| **Claude Code** | ✅ 已使用 | ✅ 集成 |
| **文件夹结构** | ✅ 自定义（产品分类） | ✅ PARA 方法（通用） |
| **模板** | ✅ 4个实用模板 | ✅ 多个预配置模板 |
| **设置向导** | ❌ 手动配置 | ✅ 自动化 |
| **Git 集成** | ❌ 未配置 | ✅ 自动初始化 |
| **Claude Code 命令** | ❌ 无 | ✅ 10+ 预配置命令 |
| **更新系统** | ❌ 无 | ✅ 自动更新和合并 |
| **移动端支持** | ❌ 无 | ✅ 指南配置 |
| **图片/PDF 分析** | ❌ 无 | ✅ Gemini Vision 集成 |

---

## ❓ 需要安装吗？

### 🔴 **当前建议：暂不安装（保险项目完成后研究）**

### 原因分析

#### ✅ **保持现状的理由**：

1. **已有完整的知识库**
   - 5个文件夹结构清晰
   - 4个实用模板
   - 工作流程文档完善

2. **结构更适合当前场景**
   - 按产品分类（周大福、安盛）
   - 有通用文档区
   - 有专门的开发日志
   - **专为保险产品开发设计**

3. **PARA 方法是通用的**
   - 适合一般知识管理
   - 但不适合**专业垂直领域**
   - 产品分类更适合您的工作

4. **避免重构成本**
   - 文件夹结构完全不同
   - 需要迁移所有文件
   - 可能打乱现有工作流

#### ✅ **值得借鉴的功能**：

1. **Claude Code 命令** ⭐⭐⭐⭐⭐
   - `/thinking-partner` - 探索想法
   - `/daily-review` - 每日反思
   - `/research-assistant` - 研究助手

2. **Thinking Mode 概念** ⭐⭐⭐⭐⭐
   - 先思考再写作
   - 让 AI 提问理解目标
   - 搜索相关笔记

3. **自动化脚本** ⭐⭐⭐⭐
   - 附件管理
   - 知识库统计
   - Git 集成

---

## 🎯 保险项目完成后的研究方向

### 第一阶段：添加命令（1-2天）

**不安装 Claudesidian，而是手动添加命令**：

1. **创建 `.claude/commands/` 文件夹**
2. **添加最有用的命令**：
   - `thinking-partner.md` - 思考伙伴
   - `daily-review.md` - 每日反思
   - `research-assistant.md` - 研究助手

**优势**：
- ✅ 零学习成本
- ✅ 保持现有结构
- ✅ 获得核心功能

### 第二阶段：实验（1周）

**创建实验知识库**：

```bash
# 在测试目录创建
cd ~/Desktop/Test_Vaults/
git clone https://github.com/heyitsnoah/claudesidian.git test-claudesidian
cd test-claudesidian
claude
/init-bootstrap
```

**目标**：
- 体验 PARA 方法
- 测试预配置命令
- 尝试 Thinking Mode
- 评估是否适合

**决策**：
- 如果喜欢 → 考虑迁移
- 如果不适应 → 保持现状

### 第三阶段：评估决策

**评估清单**：

- [ ] PARA 方法是否适合我的工作方式？
- [ ] Thinking Mode 是否提升效率？
- [ ] 预配置命令是否有用？
- [ ] 愿意花时间重构知识库吗？
- [ ] 产品分类 vs PARA 方法，哪个更好？

**决策树**：
```
实验满意？
  ↓ 是
愿意重构？
  ↓ 是        ↓ 否
采用 PARA     部分采用
  ↓
迁移知识库
```

---

## 📅 时间规划

### 当前阶段（2026-01-06）

**状态**：保险项目开发中

**行动**：
- ✅ 保存 Claudesidian 信息
- ✅ 了解核心概念
- ✅ 规划研究方向
- ❌ **不安装，不重构**

### 下一阶段（保险项目完成后）

**预计时间**：2026-02 或 2026-03

**行动**：
1. **第一周**：手动添加 3 个核心命令
2. **第二周**：创建实验知识库
3. **第三周**：试用和评估
4. **第四周**：做出决策

---

## 🚀 快速开始（未来使用）

### 安装步骤

```bash
# 选项 A：使用 Git 克隆
git clone https://github.com/heyitsnoah/claudesidian.git my-vault
cd my-vault

# 选项 B：下载 ZIP（不需要 Git）
# 1. 在 GitHub 上点击 "Code" → "Download ZIP"
# 2. 解压到所需位置
# 3. 在 Claude Code 中打开文件夹

# 运行设置向导
claude
/init-bootstrap

# 在 Obsidian 中打开（可选但推荐）
```

### 第一次使用

```bash
# 告诉 Claude Code
I'm starting a new project about [topic].
I'm in thinking mode, not writing mode.
Please search my vault for any relevant existing notes,
then help me explore this topic by asking questions.

# 或使用预配置命令
/thinking-partner
```

---

## 📚 相关资源

- **GitHub 仓库**: https://github.com/heyitsnoah/claudesidian
- **Obsidian 文档**: https://help.obsidian.md/
- **PARA 方法**: https://fortelabs.co/bas/
- **Claude Code 文档**: https://docs.anthropic.com/

### 灵感来源

- 如何将 Claude Code 用作第二大脑 - Noah Brier 对 Dan Shipper 的采访
- 由 Alephic 团队构建 - 帮助组织通过定制 AI 系统解决复杂挑战的 AI 优先战略和软件合作伙伴

---

## 📌 版本记录

- **V1.0** (2026-01-06): 初次记录
  - 保存项目信息
  - 记录核心功能和概念
  - 对比当前设置
  - 决定：保险项目完成后研究
  - 规划三个阶段的研究路线

---

## 💡 备注

**这个笔记会在以下情况自动提醒**：

- 当保险项目完成时
- 当您询问关于知识库优化时
- 当您提到想尝试 PARA 方法时
- 当您觉得当前结构不够用时

**最后评估**: 暂不安装（2026-01-06）
**下次研究**: 保险项目完成后（预计 2026-02/03）
**研究方式**: 手动添加命令 → 实验知识库 → 评估决策

---

**记住：自行车一开始会摇摇晃晃，然后你会忘记它曾经很难。**
