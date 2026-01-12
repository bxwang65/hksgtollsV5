# oh-my-opencode - OpenCode 超级插件

> **类型**: 工具推荐
> **标签**: #OpenCode #AI编程 #多模型
> **保存日期**: 2026-01-06
> **GitHub**: https://github.com/code-yeongyu/oh-my-opencode

---

## 📋 是什么？

**oh-my-opencode** 是 OpenCode 的超级插件，相当于给 OpenCode 装上了"火箭推进器"。

**一句话总结**：如果 OpenCode 是 Linux，那 oh-my-opencode 就是 Ubuntu（开箱即用，功能强大）

---

## 🎯 核心功能

### 1. 多模型协作
- **Claude Opus 4.5**: 总指挥（架构设计）
- **GPT-5.2**: 调试专家（代码审查）
- **Gemini 3 Pro**: 前端UI开发
- **Claude Sonnet 4.5**: 文档查阅

### 2. 异步代理系统
- 前端和后台同时开发
- Gemini 写前端（后台运行）+ Claude 写后端（前台运行）
- 遇到问题自动调用 GPT 调试

### 3. LSP 工具支持
- 跳转到定义
- 查找引用
- 代码重命名
- 代码重构

### 4. Claude Code 完全兼容
- 支持 Hooks
- 支持 Skills
- 支持 Commands
- 支持 MCP
- 配置文件通用

---

## ✨ 优势

| 特性 | Claude Code | OpenCode + oh-my-opencode |
|------|-------------|---------------------------|
| **模型支持** | 仅 Claude | Claude + GPT + Gemini |
| **代理系统** | ✅ 有 | ✅ 更强大（异步、并行） |
| **LSP 支持** | ❌ 无 | ✅ 有 |
| **知识管理** | ❌ 无 | ⚠️ 部分有 |
| **易用性** | ⭐⭐⭐⭐⭐ 开箱即用 | ⭐⭐⭐ 需要配置 |
| **费用** | Claude订阅 | 需要多个订阅 |

---

## 💰 成本

### 需要的订阅
- **Anthropic Claude**: Pro/Max（$20/月）
- **OpenAI ChatGPT**: Plus/Pro（$20/月）
- **Google Gemini**: 免费（有限额）或订阅

**总计**: 约 $40-60/月（如果使用全部功能）

---

## 🤔 什么时候应该安装？

### ✅ 适合安装的情况

1. **重度AI编程用户**
   - 每天用AI写代码8小时+
   - 需要极限性能

2. **多模型订阅用户**
   - 同时拥有 Claude + GPT + Gemini
   - 想让它们各司其职

3. **高级技术用户**
   - 不怕复杂配置
   - 喜欢折腾工具

4. **专业开发团队**
   - 需要多模型协作
   - 需要异步任务处理

### ❌ 不适合安装的情况（当前）

1. ✅ **已经有 Claude Code** - 功能够用
2. ✅ **已经有 Obsidian** - 知识管理完善
3. ✅ **主要用 Claude** - 不需要多模型
4. ✅ **保险项目开发** - 不需要太复杂
5. ✅ **不想多花订阅费** - 成本考虑

---

## 📊 用户评价

> "如果 Claude Code 7天完成人类3个月的工作，Sisyphus（oh-my-opencode的主代理）1小时就能完成。" — 量化研究员 B

> "一天解决了 8000 个 eslint 警告" — Jacob Ferrari

> "一晚上将 45k 行 tauri 应用转换为 SaaS Web 应用" — James Hargis

---

## 🚀 安装方法

### 前提条件
1. 安装 OpenCode: https://opencode.ai/docs
2. 拥有相关 AI 订阅

### 安装步骤

```bash
# 方法1：自动安装（推荐）
bunx oh-my-opencode install
# 或
npx oh-my-opencode install

# 方法2：让 Claude Code 帮你安装
# 粘贴到 OpenCode 会话：
Install and configure by following the instructions here
https://raw.githubusercontent.com/code-yeongyu/oh-my-opencode/refs/heads/master/README.md
```

### 配置认证

```bash
# Claude
opencode auth login
# 选择 Anthropic → Claude Pro/Max

# ChatGPT（需要额外插件）
opencode auth login
# 选择 OpenAI → ChatGPT Plus/Pro

# Gemini（需要额外插件）
opencode auth login
# 选择 Google → OAuth with Google
```

---

## 💡 使用技巧

### 魔法关键词：`ultrawork` 或 `ulw`

在提示词中加入这个关键词，会自动激活所有高级功能：
- 并行代理
- 后台任务
- 深度探索
- 持续执行直到完成

**示例**：
```bash
# 使用 ultrawork 模式开发新功能
"用 ultrawork 模式为周大福产品添加多币种支持"
```

### 专业代理调用

```bash
# 让 oracle 审查架构
Ask @oracle to review this design and propose an architecture

# 让 librarian 查找实现
Ask @librarian how this is implemented

# 让 explore 搜索代码
Ask @explore for the policy on this feature
```

---

## 📚 相关资源

- **GitHub 仓库**: https://github.com/code-yeongyu/oh-my-opencode
- **OpenCode 官网**: https://opencode.ai/docs
- **Discord 社区**: https://discord.gg/...
- **作者 X 账号**: @justsisyphus

---

## 🎯 与现有工具的对比

### 当前工具栈
```
Obsidian (知识库) + Claude Code (AI编程)
```

### 如果安装 oh-my-opencode
```
Obsidian (知识库) + OpenCode + oh-my-opencode (超级AI编程)
```

### 效率对比

| 场景 | 当前方案 | oh-my-opencode |
|------|---------|---------------|
| 简单功能开发 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 复杂架构设计 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 前后端同时开发 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 大规模重构 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| 快速查阅文档 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |

---

## 📝 决策建议

### 当前状态：暂不安装 ✅

**理由**：
1. 您的 **Obsidian + Claude Code** 组合已经很好
2. oh-my-opencode 主要优势是"多模型协作"，但您只用Claude
3. 增加复杂度，收益有限
4. 需要额外的 AI 订阅费用
5. 学习成本较高

### 未来可以考虑安装的情况

当您满足以下 **2个或以上** 条件时：
- [ ] 每天使用 AI 编程 4 小时以上
- [ ] 购买了多个 AI 订阅（Claude + GPT + Gemini）
- [ ] 需要频繁进行大规模代码重构
- [ ] 需要前后端并行开发
- [ ] 愿意花时间学习和配置复杂工具

### 建议的评估时间

**3个月后**（2026-04-06）重新评估：
- 回顾过去3个月的开发模式
- 评估是否有 oh-my-opencode 能解决的痛点
- 衡量投资回报率

---

## 🔍 快速查阅

### 何时查看这个笔记？

1. **觉得 Claude Code 不够用时**
2. **购买了多个 AI 订阅时**
3. **需要大规模重构代码时**
4. **想提升 AI 编程效率时**

### 决策流程图

```
开始
  ↓
每天用AI编程 > 4小时？
  ↓ 是          ↓ 否
有多个AI订阅？
  ↓ 是          ↓ 否
←────────────────→→ 暂不安装
需要大规模重构？
  ↓ 是          ↓ 否
  考虑安装      → 暂不安装
```

---

## 📌 版本记录

- **V1.0** (2026-01-06): 初次记录
  - 保存项目信息
  - 记录功能和优势
  - 分析适用场景
  - 决定暂不安装

---

**备注**: 这个笔记会在以下情况自动提醒：
- 当您询问关于提升 AI 编程效率时
- 当您提到购买了多个 AI 订阅时
- 当您遇到 Claude Code 无法解决的复杂任务时

**最后评估**: 暂不安装（2026-01-06）
**下次评估**: 2026-04-06（3个月后）
