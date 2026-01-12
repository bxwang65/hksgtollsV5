# GLL_Tools 快速参考

## ⚡ 快速命令

### 验证项目完整性
```bash
./verify_integrity.sh
```

### 删除temp文件夹
```bash
rm -rf temp/
```

### 启动本地服务器
```bash
python3 -m http.server 8000
# 访问: http://localhost:8000/axa_proposal.html
```

---

## 📁 核心文件位置

| 文件类型 | 路径 |
|---------|------|
| 主页面 | `axa_proposal.html` |
| 核心算法 | `js/axa_algorithm_with_promotion_v3.js` |
| 官方数据 | `js/axa_official_data_v7.js` |
| PDF解析 | `js/axa_format_parser.js` |
| 提取数据 | `all_withdrawal_schemes_official.json` |

---

## 🔑 关键功能

### 1. 预设提取方案
- **557**: 第5年提取7%
- **567**: 第6年提取7%
- **5108**: 第10年提取8%
- **51512**: 第15年提取12%
- **52016**: 第20年提取16%

### 2. 优惠类型
- 预缴利息
- 保费折扣
- 保费回赠

### 3. 显示间隔
- 每年
- 每5年
- 每10年

---

## 📊 项目统计

- **核心文件**: 14个
- **临时文件**: 258个（可删除）
- **释放空间**: 3.9MB
- **模块化组件**: 6个

---

## 🆘 遇到问题？

### 删除temp后程序无法运行？
```bash
# 恢复temp文件夹（如果有备份）
mv temp_backup_*/ temp/

# 或重新验证
./verify_integrity.sh
```

### 找不到某个功能？
查看文档：
- `PROJECT_STRUCTURE.md` - 项目结构
- `products/axa/README.md` - 模块化架构
- `axa_proposal.html` - 主页面（注释详细）

---

## 📝 版本信息

- **当前版本**: v1.0
- **最后更新**: 2026-01-04
- **状态**: ✅ 生产就绪

---

**快速查看**: `cat QUICK_REF.md`
