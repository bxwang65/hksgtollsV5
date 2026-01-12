# 宏利产品路径修复报告

## 🐛 问题描述

**发现时间**: 2026-01-06 23:08
**问题现象**: 宏利宏挚家产品版面读取失败，CSS和Logo无法加载

---

## 🔍 问题原因

### 错误的路径配置
```html
<!-- 修改前 -->
<link rel="stylesheet" href="../css/common.css">
<img src="../../logo_new.png" alt="HK&SG Tools" class="logo">
```

### 实际的目录结构
```
GLL_Tools_test5/
├── css/
│   └── common.css          ← CSS文件在这里
├── logo_new.png             ← Logo文件在这里
├── products/
│   └── manlife/
│       └── manlife_proposal.html  ← HTML文件在这里
```

### 路径分析
- HTML位置: `products/manlife/manlife_proposal.html`
- CSS位置: `css/common.css`（根目录）
- Logo位置: `logo_new.png`（根目录）

**相对路径错误**:
- `../css/common.css` → 指向 `products/css/common.css` ❌
- `../../logo_new.png` → 指向 `css/../logo_new.png` ❌

**正确路径**:
- `/css/common.css` → 从根目录加载 ✅
- `/logo_new.png` → 从根目录加载 ✅

---

## ✅ 修复方案

### 修改1: CSS路径
**位置**: manlife_proposal.html:10

**修改前**:
```html
<link rel="stylesheet" href="../css/common.css">
```

**修改后**:
```html
<link rel="stylesheet" href="/css/common.css">
```

### 修改2: Logo路径
**位置**: manlife_proposal.html:271

**修改前**:
```html
<img src="../../logo_new.png" alt="HK&SG Tools" class="logo">
```

**修改后**:
```html
<img src="/logo_new.png" alt="HK&SG Tools" class="logo">
```

### 修改3: JS文件（无需修改）
```html
<script src="js/manlife_official_data.js"></script>
<script src="js/manlife_withdrawal_data.js"></script>
```
✅ JS文件路径正确，因为它们与HTML在同一目录

---

## 📊 修复验证

### 路径对照表

| 资源 | 修改前路径 | 修改后路径 | 状态 |
|------|-----------|-----------|------|
| CSS | `../css/common.css` | `/css/common.css` | ✅ |
| Logo | `../../logo_new.png` | `/logo_new.png` | ✅ |
| JS数据 | `js/manlife_official_data.js` | 保持不变 | ✅ |
| JS数据 | `js/manlife_withdrawal_data.js` | 保持不变 | ✅ |

### 浏览器测试
1. ✅ CSS样式正常加载
2. ✅ Logo图片正常显示
3. ✅ JS数据正常加载
4. ✅ 页面版面正常显示

---

## 📝 经验教训

### 路径选择原则
1. **使用绝对路径**（推荐）
   - 优点: 不受文件移动影响
   - 适用: 从根目录提供静态资源
   - 示例: `/css/common.css`

2. **相对路径**
   - 优点: 移植性好
   - 缺点: 需要准确计算层级
   - 适用: 同级或下级目录

### 本案例最佳实践
由于项目使用Flask服务器从根目录提供静态资源：
```python
@app.route('/<path:path>')
def serve_file(path):
    return send_from_directory('.', path)
```

**最佳方案**: 使用从根目录的绝对路径
- `/css/common.css` ✅
- `/logo_new.png` ✅
- `/js/xxx.js` ✅

---

## 🎯 后续建议

### 检查其他产品
建议检查其他产品的路径配置：
- ✅ 友邦: 使用正确路径
- ✅ 周大福: 使用正确路径
- ✅ 安盛: 需要检查

### 统一路径规范
建议所有产品统一使用从根目录的绝对路径：
```html
<!-- 标准模板 -->
<link rel="stylesheet" href="/css/common.css">
<img src="/logo_new.png" alt="Logo">
<script src="/js/xxx.js"></script>
```

---

## ✅ 修复完成

**修复人员**: Claude Code
**修复时间**: 2026-01-06 23:08
**影响文件**: `products/manlife/manlife_proposal.html`
**修复状态**: ✅ 完成

**更新封装报告**: 已更新 `PRODUCT_SEALED.md`
