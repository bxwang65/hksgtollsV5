# 快速参考 - 1级封装产品

> **最后更新**: 2026-01-07

---

## 🚨 核心规则

**未经用户明确授权，禁止修改任何已封装产品**

---

## 📊 产品速查表

| # | 产品 | 端口 | 状态 | 文档位置 |
|---|------|------|------|----------|
| 1 | 安盛 AXA | 5001 | ✅ | `products/axa/SEALED_LEVEL_1.md` |
| 2 | 友邦 AIA | 5002 | ✅ | `products/aia/SEALED_LEVEL_1.md` |
| 3 | 周大福 | 5003 | ✅ | `products/chowtaifook_ct2/SEALED_LEVEL_1.md` |
| 4 | 宏利 | 5004 | ✅ | `products/manlife/SEALED_LEVEL_1.md` |

---

## 🚀 快速启动

```bash
cd /Users/wangboxi/Desktop/GLL_Tools_test5
bash restart_pdf_servers.sh
```

---

## 📁 关键文件

**运行版本**（根目录）:
- `axa_proposal.html` + `axa_pdf_server.py`
- `aia_proposal.html` + `aia_pdf_server.py`
- `chowtaifook_proposal.html` + `chowtaifook_pdf_server.py`
- `manlife_proposal.html` + `manlife_pdf_server.py`

**封装备份**（products目录）:
- `*_LEVEL_1.html` - 前端备份
- `*_LEVEL_1.py` - 服务器备份
- `SEALED_LEVEL_1.md` - 封装文档

---

## 📝 后续开发

**用户指令格式**:
```
"效仿[产品名]开发新产品X"
```

**示例**:
- "效仿友邦开发新产品X"
- "效仿周大福开发新产品Y"

---

## ⚠️ 禁止行为

❌ 修改任何已封装产品的代码
❌ 未经授权优化算法
❌ 擅自更改PDF解析规则
❌ 修改端口配置
❌ 调整数据计算方式

---

## ✅ 封装完成清单

- [x] 友邦 AIA - 1级封装
- [x] 安盛 AXA - 1级封装
- [x] 周大福 - 1级封装
- [x] 宏利 - 1级封装
- [x] 创建备份文件
- [x] 创建封装文档
- [x] 创建总体清单

---

**状态**: ✅ 全部完成
**日期**: 2026-01-07
