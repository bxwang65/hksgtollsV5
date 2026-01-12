# Agent-Skills.md 市场调研

> **类型**: 工具推荐
> **标签**: #ClaudeCode #Skills #Marketplace #资源汇总
> **保存日期**: 2026-01-06
> **市场地址**: https://agent-skills.md/
> **状态**: 🟢 活跃（215+ Skills 可用）

---

## 📋 是什么？

**Agent-Skills.md** 是一个**社区驱动的 Agent Skills 市场目录网站**，不是插件本身。

**一句话总结**：Skills 的"应用商店"，帮你发现和安装各种 Claude Code 技能。

**核心概念**：
```
agent-skills.md (目录网站)
   ↓
列出各种 Skills
   ↓
点击跳转到 GitHub 仓库
   ↓
安装到 Claude Code
```

---

## 🎯 官方 Skills 仓库

### 1. **anthropics/skills** ⭐⭐⭐⭐⭐

**GitHub**: https://github.com/anthropics/skills

**状态**: ✅ **已安装** (document-skills)

**包含内容**:

#### 📄 **Document Skills** (文档技能套件)

**安装命令**:
```bash
/plugin install document-skills@anthropic-agent-skills
```

**包含技能**:
1. **pdf** - PDF 处理
   - ✅ 文字提取
   - ✅ 表格提取
   - ✅ 表单填写
   - ✅ PDF 合并/拆分

2. **xlsx** - Excel 电子表格
   - ✅ 生成报表
   - ✅ 数据格式化
   - ✅ 多工作表处理
   - ✅ 公式和图表

3. **docx** - Word 文档
   - ✅ 创建专业文档
   - ✅ 格式化输出
   - ✅ 模板使用

4. **pptx** - PowerPoint 演示文稿
   - ✅ 生成演示文稿
   - ✅ 幻灯片设计
   - ✅ 动画和过渡

**对保险项目的价值**:
| Skill | 应用场景 | 重要性 |
|-------|---------|--------|
| **PDF** | 提取计划书数据 | ⭐⭐⭐⭐⭐ |
| **XLSX** | 导出对比报表 | ⭐⭐⭐⭐⭐ |
| **DOCX** | 生成产品文档 | ⭐⭐⭐⭐ |
| **PPTX** | 制作演示文稿 | ⭐⭐⭐ |

#### 🎨 **Example Skills** (示例技能)

**安装命令**:
```bash
/plugin install example-skills@anthropic-agent-skills
```

**内容**:
- Creative & Design 技能
- Development & Technical 技能
- Enterprise & Communication 技能

---

## 🌟 社区 Awesome 列表

### 2. **VoltAgent/awesome-claude-skills**

**GitHub**: https://github.com/VoltAgent/awesome-claude-skills

**描述**: Curated list of awesome Claude Skills, resources, and tools

**类别**:
- 50+ 可定制技能
- 资源和工具
- 最佳实践

### 3. **skillmatic-ai/awesome-agent-skills**

**GitHub**: https://github.com/skillmatic-ai/awesome-agent-skills

**最后更新**: 2025-12-23

**描述**: 模块化、标准化的 SKILL.md 包

**特点**:
- 标准化技能格式
- 按需加载能力
- 社区贡献

### 4. **ComposioHQ/awesome-claude-skills**

**GitHub**: https://github.com/ComposioHQ/awesome-claude-skills

**类别**:
- **Document Processing** - 文档处理
- **Development & Code Tools** - 开发工具
- **Data & Analysis** - 数据分析
- **Business & Marketing** - 商业营销
- **Communication & Writing** - 沟通写作
- **Creative & Media** - 创意媒体

---

## 🔍 搜索结果：精算/财务相关技能

### ❌ 未找到专门的精算技能

**搜索关键词**:
- "actuarial"
- "financial calculation"
- "insurance math"
- "statistics"

**结果**: agent-skills.md 上**目前没有**专门的精算类技能

**原因分析**:
1. Agent Skills 主要用于**工作流自动化**
2. 精算计算更适合**直接编写代码**
3. 您的保险项目已内置 IRR/SI 算法

**替代方案**:
- ✅ 使用 Python 直接实现精算公式
- ✅ 利用已验证的 IRR/SI 算法
- ✅ 参考知识库中的算法文档

---

## 🎨 搜索结果：PDF 美化相关技能

### ✅ 找到相关技能

#### **Document Skills** (已包含)

**1. xlsx - Excel 美化**
- ✅ 专业格式化
- ✅ 自动样式应用
- ✅ 图表生成
- ✅ 条件格式

**使用示例**:
```bash
# 使用 xlsx skill 生成美化报表
"Use the xlsx skill to create a professional report with:
- Header row with bold formatting
- Alternating row colors
- Conditional formatting for IRR values
- Charts for cash value trends"
```

**2. pptx - PowerPoint 美化**
- ✅ 专业设计模板
- ✅ 一致配色方案
- ✅ 动画和过渡
- ✅ 品牌元素

**使用示例**:
```bash
# 使用 pptx skill 生成演示文稿
"Use the pptx skill to create a presentation
with professional design and company branding"
```

**3. docx - Word 文档美化**
- ✅ 样式和格式
- ✅ 页眉页脚
- ✅ 目录生成
- ✅ 专业排版

**使用示例**:
```bash
# 使用 docx skill 生成文档
"Use the docx skill to generate a professional
product documentation with consistent styling"
```

### 📌 PDF 美化建议

**对于保险计划书 PDF**：

**方案1：使用 HTML 生成** ⭐⭐⭐⭐⭐
- 您当前使用的 HTML 格式已经很好
- 可以通过 CSS 进一步美化
- 优势：灵活、可维护、易更新

**方案2：使用 XLSX skill** ⭐⭐⭐⭐
- 导出数据到 Excel
- 利用 Excel 的美化功能
- 优势：专业、用户可编辑

**方案3：使用 DOCX skill** ⭐⭐⭐
- 生成 Word 文档
- 用户可以进一步编辑
- 优势：熟悉度高

**方案4：使用 PPTX skill** ⭐⭐⭐
- 生成演示文稿
- 适合展示和培训
- 优势：视觉冲击力强

---

## 📊 有价值的 Skills 推荐优先级

### 🟢 **高优先级**（立即安装）

1. **document-skills** (已安装)
   - ✅ PDF 提取
   - ✅ Excel 报表
   - ✅ Word 文档
   - ✅ PowerPoint

### 🟡 **中优先级**（按需安装）

2. **frontend-design** (from agent-skills.md)
   - 网页界面设计
   - React 组件开发
   - UI 美化

3. **skill-creator**
   - 创建自定义技能
   - 技能模板生成

### 🔴 **低优先级**（暂不需要）

4. **example-skills**
   - 作为参考和灵感
   - 学习技能创建模式

---

## 🔄 定期检查机制

### 每周检查（推荐）

**时间**: 每周一上午

**检查项**:
1. ✅ 访问 https://agent-skills.md/
2. ✅ 查看 "New" 或 "Trending" 技能
3. ✅ 评估是否有符合保险项目需求的新技能
4. ✅ 记录到知识库

**命令**:
```bash
# 创建每周检查脚本
cat > ~/weekly-skills-check.sh << 'EOF'
#!/bin/bash
echo "📅 $(date) - Skills 市场检查"
echo "访问: https://agent-skills.md/"
echo "========================================="
echo "新增技能："
echo "热门技能："
echo "推荐关注："
EOF

chmod +x ~/weekly-skills-check.sh
```

### 每月评估

**时间**: 每月第一天

**评估内容**:
1. 上月新增技能统计
2. 已安装技能使用情况
3. 是否需要升级或卸载
4. 下月技能需求规划

### 开发困难时检查

**触发条件**:
- 遇到技术难题
- 需要特定功能
- 想提升效率
- 发现新的工作流程需求

**检查步骤**:
1. 搜索相关技能
2. 阅读文档和示例
3. 评估适用性
4. 小规模测试
5. 决定是否安装

---

## 🎯 保险项目特定需求

### 当前满足的需求

| 需求 | 解决方案 | 状态 |
|------|---------|------|
| **PDF 数据提取** | PDF skill (官方) | ✅ 已安装 |
| **Excel 报表** | XLSX skill (官方) | ✅ 已安装 |
| **图像识别** | EasyOCR (自定义) | ✅ 已安装 |
| **精算计算** | 内置算法 | ✅ 已实现 |
| **Word 文档** | DOCX skill (官方) | ✅ 已安装 |

### 未来可能的需求

| 需求 | 候选技能 | 优先级 |
|------|---------|--------|
| **演示文稿** | PPTX skill (官方) | ⭐⭐⭐ |
| **前端美化** | frontend-design | ⭐⭐⭐ |
| **数据分析** | data-analysis skills | ⭐⭐ |
| **API 集成** | API skills | ⭐⭐ |
| **自动化测试** | testing skills | ⭐⭐ |

---

## 📚 相关资源

### 官方资源
- **Agent-Skills.md**: https://agent-skills.md/
- **Anthropic Skills**: https://github.com/anthropics/skills
- **Claude Code Docs**: https://code.claude.com/docs/en/skills

### 社区资源
- **VoltAgent Awesome List**: https://github.com/VoltAgent/awesome-claude-skills
- **Skillmatic AI**: https://github.com/skillmatic-ai/awesome-agent-skills
- **ComposioHQ**: https://github.com/ComposioHQ/awesome-claude-skills

### 学习资源
- **Claude Skills 完整指南**: https://www.cursor-ide.com/blog/claude-code-skills
- **Agent Skills 深度解析**: https://apframework.com/blog/essay/2025-12-14-Claude-Agent-Skills

---

## 📝 快速查阅

### 何时查看这个笔记？

1. **每周一**：检查市场更新
2. **遇到开发困难**：寻找解决方案
3. **需要新功能**：评估技能可用性
4. **定期维护**：每月评估

### 检查清单

**每周检查** (⏰ 每周一):
- [ ] 访问 agent-skills.md
- [ ] 查看 New/Trending 技能
- [ ] 记录有价值的技能
- [ ] 评估是否需要安装

**每月评估** (⏰ 每月1日):
- [ ] 统计新增技能
- [ ] 评估已安装技能使用情况
- [ ] 规划下月技能需求

**开发困难时**:
- [ ] 描述遇到的问题
- [ ] 搜索相关技能
- [ ] 小规模测试
- [ ] 决定是否安装

---

## 📌 版本记录

- **V1.0** (2026-01-06): 初次调研
  - 记录 agent-skills.md 市场信息
  - 分析官方和社区 skills 仓库
  - 评估精算和 PDF 美化需求
  - 建立定期检查机制
  - 确认 document-skills 已安装
  - 找到 PDF/Excel/Word/PPTX 解决方案

---

## 🎯 下一步行动

### 立即可用
- ✅ Document skills 已安装 (PDF, Excel, Word, PPT)
- ✅ EasyOCR 已配置
- ✅ 精算算法已实现

### 后续行动
- [ ] 每周一检查 agent-skills.md
- [ ] 遇到困难时主动搜索
- [ ] 每月评估技能使用情况

---

**最后更新**: 2026-01-06
**下次检查**: 2026-01-13（每周一）
**市场状态**: 🟢 活跃（215+ Skills）

---

## 💡 总结

**关键发现**:
1. ✅ **没有专门的精算技能** - 但您的项目已实现
2. ✅ **PDF 美化已有方案** - XLSX/DOCX/PPTX skills
3. ✅ **官方 skills 最可靠** - anthropics/skills
4. ✅ **定期检查很有价值** - 每周一次

**核心建议**:
- 优先使用官方 skills (anthropics/skills)
- 不需要专门寻找精算技能（已内置）
- PDF 美化使用 XLSX skill 最实用
- 建立每周检查机制

**Sources**:
- [Agent-Skills.md Marketplace](https://agent-skills.md/)
- [Anthropic Skills Repository](https://github.com/anthropics/skills)
- [VoltAgent Awesome List](https://github.com/VoltAgent/awesome-claude-skills)
- [Claude Code Skills Documentation](https://code.claude.com/docs/en/skills)
