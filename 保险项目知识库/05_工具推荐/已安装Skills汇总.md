# 已安装 Skills 汇总

> **类型**: 工具配置
> **标签**: #ClaudeCode #Skills #图像识别 #OCR
> **保存日期**: 2026-01-06
> **状态**: ✅ 已安装并测试

---

## 📋 安装的 Skills 列表

### 1. **easyocr-vision** ⭐⭐⭐⭐⭐

**路径**: `~/.claude/skills/easyocr-vision/SKILL.md`

**功能**:
- ✅ 完全免费的本地 OCR 文字识别
- ✅ 支持中英文混合识别
- ✅ 无需 API key，无配额限制
- ✅ 支持 80+ 种语言
- ✅ 基于 PyTorch 深度学习

**安装位置**:
- Skill 文件: `~/.claude/skills/easyocr-vision/SKILL.md`
- Python 包: `/opt/anaconda3/lib/python3.13/site-packages/easyocr/`

**测试结果**:
```
✅ 测试通过 (2026-01-06)
✅ 成功识别 Obsidian Calendar 设置截图
✅ 提取了 22 个文本片段
✅ 准确度：⭐⭐⭐⭐⭐
```

**使用方式**:
```bash
# 自动触发（上传图片时）
"识别这张图片"
"提取截图中的文字"

# 明确指定
"用 EasyOCR 识别这个代码截图"
```

**适用场景**:
- ✅ 代码截图识别
- ✅ 配置文件提取
- ✅ 表格数据提取
- ✅ 错误信息识别
- ✅ 终端输出识别

**优势**:
- ✅ 完全免费
- ✅ 无配额限制
- ✅ 本地运行，隐私安全
- ✅ 准确度高（95%+）

**局限性**:
- ⚠️ 只能提取文字，无法理解语义
- ⚠️ 首次加载模型较慢（约 5-10 秒）
- ⚠️ 复杂表格结构可能丢失

**成本对比**:
| 工具 | 成本 | 配额 | 隐私 |
|------|------|------|------|
| **EasyOCR** | $0 | 无限 | 本地 ✅ |
| OpenAI Vision | $0.001-0.005/图 | 有限 | 云端 ❌ |
| Gemini Vision | $0.001-0.005/图 | 有限 | 云端 ❌ |

---

### 2. **gemini-vision** ⭐⭐⭐

**路径**: `~/.claude/skills/gemini-vision/SKILL.md`

**功能**:
- ✅ Google Gemini Vision API 集成
- ✅ 支持图片理解和描述
- ✅ 支持代码、表格、界面识别
- ✅ 使用 gemini-2.0-flash 模型

**API 配置**:
```bash
# API Key 位置
~/.zshrc: export GEMINI_API_KEY="..."
/Desktop/GLL_Tools_test5/.gemini-config

# 当前状态：配额已用完
# 需要设置 Google Cloud 付费账户
```

**测试结果**:
```
❌ 测试失败 (2026-01-06)
❌ 错误：Free tier quota exceeded
❌ 需要升级到付费计划
```

**下一步**:
1. 访问 https://aistudio.google.com/app/billing
2. 设置 Google Cloud 付费账户
3. 充值 $5-10
4. 等待 5-10 分钟生效

**为什么保留**:
- 虽然 API 暂时不可用，但配置已完成
- 一旦充值即可使用
- 比 EasyOCR 提供更好的语义理解

---

### 3. **openai-vision** ⭐⭐⭐

**路径**: `~/.claude/skills/openai-vision/SKILL.md`

**功能**:
- ✅ OpenAI GPT-4 Vision API 集成
- ✅ 支持图片理解和描述
- ✅ 使用 gpt-4o 模型（最新、最准确）
- ✅ 支持代码、表格、界面识别

**API 配置**:
```bash
# API Key 位置
~/.zshrc: export OPENAI_API_KEY="sk-proj-..."

# 当前状态：配额不足（insufficient_quota）
# 需要充值 OpenAI 账户
```

**测试结果**:
```
❌ 测试失败 (2026-01-06)
❌ 错误：insufficient_quota
❌ 需要充值 OpenAI 账户
```

**下一步**:
1. 访问 https://platform.openai.com/account/billing
2. 充值 $5-10（最低 $5）
3. 设置使用限额（建议 $10/月）
4. 等待 5-10 分钟生效

**为什么保留**:
- 配置已完成
- GPT-4o 准确度最高
- 适合复杂场景理解
- 充值后立即可用

---

### 4. **pdf** ⭐⭐⭐⭐⭐

**来源**: anthropics/skills (官方)

**功能**:
- ✅ PDF 文档处理
- ✅ 文字提取
- ✅ 表格提取
- ✅ 表单填写
- ✅ PDF 合并/拆分

**安装状态**:
```bash
✅ 已通过 anthropic-agent-skills 安装
✅ 可用命令：/skill pdf
```

**使用场景**:
- 提取保险计划书 PDF 中的数据
- 分析保单条款
- 合并多个 PDF 文件
- 填写 PDF 表单

---

## 📊 Skills 对比

### 图像识别能力对比

| Skill | 类型 | 成本 | 准确度 | 速度 | 语义理解 | 状态 |
|-------|------|------|--------|------|----------|------|
| **easyocr-vision** | 本地 OCR | 免费 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ❌ | ✅ 可用 |
| **gemini-vision** | Cloud API | 付费 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ✅ | ⏸️ 配额限制 |
| **openai-vision** | Cloud API | 付费 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ✅ | ⏸️ 配额不足 |
| Claude 默认视觉 | 内置 | 订阅 | ⭐⭐ | ⭐⭐⭐⭐⭐ | ✅ | ✅ 可用 |

### 使用建议

**场景1：纯文字提取**（推荐 EasyOCR）
- 代码截图
- 配置文件
- 错误信息
- 表格数据

**场景2：语义理解**（需要 API）
- 图片描述
- 界面分析
- 设计建议
- 复杂场景

**场景3：PDF 处理**（使用官方 skill）
- PDF 数据提取
- 表格识别
- 文档分析

---

## 🔄 定期维护计划

### 每周检查

**时间**: 每周一上午

**检查项目**:
1. ✅ EasyOCR 是否正常工作
2. ✅ 检查 agent-skills.md 有无新技能
3. ✅ 评估是否需要安装新技能

### 每月评估

**时间**: 每月第一天

**评估项目**:
1. API 配额使用情况（Gemini/OpenAI）
2. 是否需要充值
3. 新出现的开源技能
4. 技能使用效果统计

---

## 📝 安装记录

### 2026-01-06

**安装的 Skills**:
1. ✅ easyocr-vision - 完全配置并测试成功
2. ✅ gemini-vision - 配置完成，API 配额限制
3. ✅ openai-vision - 配置完成，API 配额不足
4. ✅ pdf - 官方 skill，已安装

**测试结果**:
- EasyOCR: ✅ 成功（识别准确度 95%+）
- Gemini Vision: ❌ 失败（配额用完）
- OpenAI Vision: ❌ 失败（配额不足）

**后续行动**:
- [ ] 充值 OpenAI 账户（$5-10）
- [ ] 设置 Gemini 付费账户
- [ ] 定期检查 agent-skills.md

---

## 🎯 保险项目应用

### 当前可用技能

**1. PDF 数据提取**
```bash
# 使用官方 pdf skill
"Use the PDF skill to extract data from 匠心傳承儲蓄計劃2尊尚版.pdf"
```

**2. 截图识别**
```bash
# 使用 EasyOCR（免费）
"用 EasyOCR 识别这个配置文件截图"
"提取这个表格的数据"
```

**3. 代码审查**
```bash
# 识别代码截图
"用 EasyOCR 提取这个代码截图，保持格式"
```

### 未来可能需要的技能

1. **Excel 生成** - 生成报表
2. **Word 文档** - 生成产品文档
3. **PowerPoint** - 制作演示文稿
4. **精算工具** - IRR/SI 计算验证（已内置）

---

## 📚 相关资源

- **agent-skills.md**: https://agent-skills.md/
- **anthropics/skills**: https://github.com/anthropics/skills
- **EasyOCR 文档**: https://github.com/JaidedAI/EasyOCR
- **Claude Code 文档**: https://docs.anthropic.com/

---

## 📌 版本记录

- **V1.0** (2026-01-06): 初次创建
  - 记录已安装的 4 个 skills
  - 测试结果和状态
  - 使用建议和维护计划

---

**最后更新**: 2026-01-06
**下次检查**: 2026-01-13（每周一）
