# Anthropic 官方 Skills 仓库

> **类型**: 官方资源
> **标签**: #ClaudeCode #Skills #插件 #文档处理
> **保存日期**: 2026-01-06
> **GitHub**: https://github.com/anthropics/skills
> **状态**: 🟢 推荐安装（document-skills）

---

## 📋 是什么？

**anthropics/skills** 是 **Anthropic 官方的 Agent Skills 仓库**，包含各种预构建的技能示例。

**一句话总结**：Claude 的"官方插件生态系统"，教 Claude 如何完成特定任务

**核心概念**：
```
Skills = 文件夹 + SKILL.md（指令）
   ↓
Claude 动态加载
   ↓
学会特定任务
   ↓
可重复执行
```

---

## 🎯 什么是 Skills？

**Skills（技能）** 是包含指令、脚本和资源的文件夹，Claude 可以动态加载以提高特定任务的性能。

### 技能的核心价值

**Skills 让 Claude 学会**：
- ✅ 按公司品牌指南创建文档
- ✅ 使用组织特定工作流分析数据
- ✅ 自动化个人任务
- ✅ 处理特定格式文件（PDF、Word、Excel、PPT）
- ✅ 专业化完成重复性任务

### 与普通指令的区别

| 特性 | 普通指令 | Skills |
|------|---------|--------|
| **可重用性** | 每次需要重新说 | ✅ 一次加载，重复使用 |
| **专业性** | 通用知识 | ✅ 专业知识内置 |
| **一致性** | 可能每次不同 | ✅ 结果稳定一致 |
| **学习成本** | 每次解释 | ✅ Claude 自学会 |
| **上下文** | 需要在提示词中说明 | ✅ 已内置在技能中 |

---

## 📦 仓库包含的内容

### 1. **Skill Sets（技能集）**

#### 📄 **Document Skills**（文档技能）⭐⭐⭐⭐⭐

**最重要！这些技能驱动 Claude 的文档能力**：

- **`skills/docx`** - Word 文档处理
- **`skills/pdf`** - PDF 处理和分析
- **`skills/pptx`** - PowerPoint 演示文稿
- **`skills/xlsx`** - Excel 电子表格

**注意**：这些是 **source-available**（源码可见，非开源），但作为复杂技能的参考共享。

**许可证限制**：
- ✅ 可以作为参考学习
- ✅ 可以了解实现模式
- ❌ 不能直接复制到生产环境
- ❌ 需要遵守许可证条款

#### 🎨 **Example Skills**（示例技能）

包含各种实用的示例技能：

| 类别 | 内容 |
|------|------|
| **Creative & Design** | 艺术、音乐、设计相关技能 |
| **Development & Technical** | 测试 Web 应用、生成 MCP 服务器等 |
| **Enterprise & Communication** | 企业沟通、品牌、工作流等 |

**许可证**：大部分是 **Apache 2.0（开源）**，可以自由使用和修改。

---

## 🚀 如何使用

### 在 Claude Code 中使用（推荐）⭐⭐⭐⭐⭐

#### 步骤1：添加为插件市场

```bash
# 在 Claude Code 中运行
/plugin marketplace add anthropics/skills
```

#### 步骤2：安装技能集

**方式A：通过浏览器界面**

```bash
1. 选择 "Browse and install plugins"
2. 选择 "anthropic-agent-skills"
3. 选择 "document-skills" 或 "example-skills"
4. 选择 "Install now"
```

**方式B：直接安装命令**

```bash
# 安装文档技能（推荐）
/plugin install document-skills@anthropic-agent-skills

# 安装示例技能（可选）
/plugin install example-skills@anthropic-agent-skills
```

#### 步骤3：使用技能

安装后，**只需提到技能名称**即可使用：

```bash
# 示例：使用 PDF 技能
"Use the PDF skill to extract the form fields from path/to/some-file.pdf"

# 示例：使用 Excel 技能
"Use the xlsx skill to create a report with these data"

# 示例：使用 Word 技能
"Use the docx skill to generate a product documentation"
```

### 在 Claude.ai 中使用

**付费计划已包含这些技能！**

1. 登录 Claude.ai
2. 直接使用，无需安装
3. 可以上传自定义 skills

### 在 Claude API 中使用

- 可以使用 Anthropic 的预构建 skills
- 可以上传自定义 skills
- 详见：Skills API Quickstart

---

## 💡 应用场景

### 场景1：PDF 数据提取（保险项目）⭐⭐⭐⭐⭐

**当前您的需求**：
- 提取保险计划书 PDF 中的表格数据
- 分析保单条款
- 识别提取方案

**不用 PDF 技能**：
```bash
"提取这个 PDF 中的表格数据"
# Claude 可能：
# - 不知道如何最好地处理 PDF
# - 提取格式不准确
# - 需要多次尝试
```

**使用 PDF 技能**：
```bash
"Use the PDF skill to extract the data tables from 匠心傳承儲蓄計劃2尊尚版.pdf"
# 结果：
# ✅ 专业级 PDF 处理
# ✅ 准确提取表格结构
# ✅ 保留数据格式
```

### 场景2：Excel 报表生成⭐⭐⭐⭐⭐

**您的需求**：
- 导出计划书数据到 Excel
- 生成对比报表
- 分析保单数据

**不用 Excel 技能**：
```bash
"把数据导出到 Excel"
# 可能：
# ❌ 格式不正确
# ❌ 缺少表头
# ❌ 数据类型错误
```

**使用 Excel 技能**：
```bash
"Use the xlsx skill to create a properly formatted Excel report
with columns: Year, Age, Cash Value, IRR, SI"
# 结果：
# ✅ 专业格式
# ✅ 正确的数据类型
# ✅ 美观的样式
```

### 场景3：生成产品文档⭐⭐⭐⭐

**您的需求**：
- 创建用户手册
- 编写技术规格
- 生成 README

**使用 Word 技能**：
```bash
"Use the docx skill to generate a professional user manual
for the 周大福匠心传承2 product"
```

### 场景4：产品演示⭐⭐⭐

**您的需求**：
- 制作产品演示文稿
- 创建培训材料

**使用 PowerPoint 技能**：
```bash
"Use the pptx skill to create a presentation
introducing the new insurance product"
```

---

## 🛠️ 如何创建自定义 Skill

### 基本结构

**只需一个文件夹 + SKILL.md 文件**：

```markdown
---
name: my-skill-name
description: A clear description of what this skill does and when to use it
---

# My Skill Name

[Add your instructions here that Claude will follow when this skill is active]

## Examples
- Example usage 1
- Example usage 2

## Guidelines
- Guideline 1
- Guideline 2
```

### 必需字段

**Frontmatter（YAML）**：
```yaml
---
name: my-skill-name              # 唯一标识符（小写，空格用连字符）
description: 完整描述            # 技能功能和使用时机的完整描述
---
```

**Markdown 内容**：
- 指令、示例、指南

### 示例：保险产品开发技能

```markdown
---
name: insurance-product-dev
description: 专门用于开发保险计划书生成器的技能，包括IRR/SI算法实现、PDF数据提取、前端优化
---

# 保险产品开发技能

## 专长领域
- IRR/SI 算法实现和验证
- PDF 数据提取和处理
- 前端展示优化
- 产品封装流程

## 工作流程

### 1. 需求分析
- 确认产品基本信息（公司、产品名称、缴费年期）
- 分析官方PDF结构
- 确定数据列映射

### 2. 参考现有产品
- 查阅周大福匠心传承2的实现
- 参考产品架构说明
- 复用核心算法

### 3. 修改配置
- 更新 config.json
- 调整PDF页码和列映射
- 修改HTML中的公司名称

### 4. 测试验证
- 运行数据提取脚本
- 验证IRR计算准确性
- 检查SI > IRR

## 必读文档

在开始任何任务前，先搜索知识库中的：
- `01_通用文档/IRR_SI算法文档.md`
- `01_通用文档/新产品开发流程.md`
- `00_项目总览/产品架构说明.md`

## 关键规则

- ⚠️ **不修改核心算法**：IRR和SI计算逻辑保持通用
- ⚠️ **配置与逻辑分离**：只修改配置参数
- ⚠️ **数据准确性第一**：必须验证第10年IRR
- ⚠️ **必须验证 SI > IRR**：这是算法正确的标志
- ⚠️ **测试所有功能**：不提取、PDF上传、优惠、导出

## 示例任务

### 开发新产品
```
用户: "开发安盛盛利II产品"
步骤:
1. 查阅周大福产品作为参考
2. 修改配置（PDF页码、列映射）
3. 运行extract脚本
4. 验证数据准确性
5. 测试前端功能
```

### 修复Bug
```
用户: "IRR计算显示负数"
步骤:
1. 检查现金流构建
2. 查看算法文档
3. 对比周大福实现
4. 修复并验证
```

## 质量标准

- 第10年IRR误差 < 0.01%
- SI 必须大于 IRR
- 回本年份准确
- 数据行数完整（到最大年龄）
```

---

## 📊 安装必要性分析

### 🟢 **强烈推荐：document-skills** ⭐⭐⭐⭐⭐

#### 对保险项目的价值

| 技能 | 应用场景 | 重要性 |
|------|---------|--------|
| **PDF** | 提取保险计划书数据 | ⭐⭐⭐⭐⭐ |
| **Excel** | 导出数据报表 | ⭐⭐⭐⭐⭐ |
| **Word** | 生成产品文档 | ⭐⭐⭐⭐ |
| **PowerPoint** | 制作演示文稿 | ⭐⭐⭐ |

#### 实际收益

**提升 PDF 处理能力**：
```bash
# 当前方式
"提取这个PDF的数据"
# 可能需要多次尝试，格式不准确

# 使用 PDF 技能
"Use the PDF skill to extract all data tables from the insurance proposal"
# 专业级提取，一次成功
```

**专业 Excel 导出**：
```bash
# 当前方式
"导出Excel"
# 可能格式混乱

# 使用 Excel 技能
"Use the xlsx skill to create a multi-sheet Excel report with:
- Sheet1: Summary data
- Sheet2: Year-by-year breakdown
- Sheet3: Comparison with other products"
# 专业格式，自动样式
```

#### 安装成本

- **时间**：2分钟
- **费用**：免费（官方技能）
- **复杂度**：极低（一条命令）

### 🟡 **可选：example-skills** ⭐⭐⭐

#### 价值

- 作为参考和灵感
- 学习如何创建自定义 skills
- 了解不同的实现模式

#### 安装建议

**可以稍后安装**（保险项目完成后）：
- 学习技能模式
- 创建自定义技能
- 优化工作流程

---

## 🎯 立即行动建议

### ✅ **现在就安装：document-skills**

**时间**：2分钟

**命令**：
```bash
# 1. 添加插件市场
/plugin marketplace add anthropics/skills

# 2. 安装文档技能
/plugin install document-skills@anthropic-agent-skills

# 3. 测试
"Use the PDF skill to extract data from 匠心傳承儲蓄計劃2尊尚版.pdf"
```

**预期收益**：
- ✅ 专业 PDF 处理
- ✅ Excel 专业导出
- ✅ Word 文档生成
- ✅ PowerPoint 演示制作

### ⏸️ **稍后安装：example-skills**

**时间**：保险项目完成后

**目的**：
- 学习技能创建模式
- 创建自定义保险开发技能
- 优化工作流程

---

## 📚 与其他工具的对比

| 功能 | 当前方式 | 使用 Skills |
|------|---------|------------|
| **PDF 提取** | 手动或基础提取 | 专业级提取 |
| **Excel 导出** | 代码实现 | 一句话完成 |
| **一致性** | 需要每次说明 | 自动应用规则 |
| **专业性** | 通用知识 | 专业知识内置 |
| **学习成本** | 每次解释 | 零（Claude 自学） |

---

## 💡 最佳实践

### 1. **先用官方技能**

```bash
# 使用官方文档技能
/plugin install document-skills@anthropic-agent-skills

# 测试各种场景
"Use the PDF skill to..."
"Use the xlsx skill to..."
```

### 2. **再创建自定义技能**

基于官方技能的模式，创建自己的专业技能：

```bash
# 创建保险产品开发技能
mkdir -p ~/.claude/skills/insurance-dev

# 编写 SKILL.md
# 包含您的专业工作流程和规则
```

### 3. **组合使用多个技能**

```bash
# 组合 PDF + Excel + 自定义技能
"Use the PDF skill to extract data from the proposal,
then use the xlsx skill to create a comparison report,
and apply the insurance-dev skill to verify all calculations"
```

---

## 📖 相关资源

- **GitHub 仓库**: https://github.com/anthropics/skills
- **Agent Skills 规范**: https://agentskills.io/
- **Claude Code 文档**: https://docs.anthropic.com/
- **使用指南**: Using skills in Claude
- **创建指南**: How to create custom skills

---

## 📝 决策建议

### 🟢 **立即安装：document-skills**

**理由**：
1. ✅ **直接提升当前工作效率**
   - PDF 处理更专业
   - Excel 导出更简单
   - 文档生成更快速

2. ✅ **零成本**
   - 免费
   - 2分钟安装
   - 官方支持

3. ✅ **立即可用**
   - 无需学习
   - 提到技能名即可用
   - Claude 自动加载

4. ✅ **与现有工具完美配合**
   - 不影响 Obsidian
   - 不影响 Claude Code
   - 增强现有功能

### 🟡 **稍后研究：example-skills**

**时间**：保险项目完成后

**目的**：
- 学习技能创建模式
- 创建自定义保险开发技能
- 分享给团队（如果有）

---

## 🔍 快速查阅

### 何时使用这个笔记？

1. **需要处理 PDF 时** → 使用 PDF 技能
2. **导出 Excel 报表时** → 使用 Excel 技能
3. **生成产品文档时** → 使用 Word 技能
4. **想创建自定义技能时** → 查看示例

### 技能使用示例

```bash
# PDF 提取
"Use the PDF skill to extract tables from ..."

# Excel 报表
"Use the xlsx skill to create a report with ..."

# Word 文档
"Use the docx skill to generate documentation for ..."

# PowerPoint
"Use the pptx skill to create a presentation about ..."

# 自定义技能
"Use the insurance-dev skill to help me develop ..."
```

---

## 📌 版本记录

- **V1.0** (2026-01-06): 初次记录
  - 保存官方 Skills 仓库信息
  - 详细说明 document-skills 的价值
  - 提供自定义技能示例
  - 决定：立即安装 document-skills

---

## 🚀 下一步行动

### 立即执行（2分钟）

```bash
# 1. 在 Claude Code 中运行
/plugin marketplace add anthropics/skills

# 2. 安装文档技能
/plugin install document-skills@anthropic-agent-skills

# 3. 测试（可选）
"Use the PDF skill to see what you can do"
```

### 后续行动（保险项目完成后）

1. **安装 example-skills**
   ```bash
   /plugin install example-skills@anthropic-agent-skills
   ```

2. **创建自定义技能**
   - 保险产品开发技能
   - 财务分析技能
   - 客户管理技能

3. **分享技能**（可选）
   - 提交到仓库
   - 分享给团队

---

**备注**: 这是 **Anthropic 官方仓库**，与第三方插件不同，具有以下优势：
- ✅ 官方支持和维护
- ✅ 与 Claude 完美兼容
- ✅ 持续更新改进
- ✅ 安全可靠

**安装状态**: 待安装 document-skills
**下次评估**: 安装后测试效果
