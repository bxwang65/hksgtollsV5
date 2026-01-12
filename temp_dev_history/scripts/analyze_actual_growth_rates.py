#!/usr/bin/env python3
"""
深入分析：提取后的实际增长率
"""

import json

print("=== 🔍 深入分析：提取后的实际增长率 ===\n")

# 读取数据
with open('/Users/wangboxi/Desktop/GLL_Tools_test5/final_complete_data.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

no_w = {int(k): v for k, v in data['no_withdrawal'].items()}
w567 = {int(k): v for k, v in data['withdrawal_567_30k']['cash_value'].items()}
w5108 = {int(k): v for k, v in data['withdrawal_5108']['cash_value'].items()}

# ============================================================
# 对比：第9-10年各部分的实际增长率
# ============================================================

print("="*70)
print("【第9-10年各部分增长率对比】")
print("="*70)

print("\n不提取版本：")
gcv_growth = (no_w[10]['gcv'] / no_w[9]['gcv'] - 1) * 100
rb_growth = (no_w[10]['rb'] / no_w[9]['rb'] - 1) * 100
tb_growth = (no_w[10]['tb'] / no_w[9]['tb'] - 1) * 100
total_growth = (no_w[10]['total'] / no_w[9]['total'] - 1) * 100

print(f"  GCV: {no_w[9]['gcv']:,} → {no_w[10]['gcv']:,} ({gcv_growth:+.2f}%)")
print(f"  RB:  {no_w[9]['rb']:,} → {no_w[10]['rb']:,} ({rb_growth:+.2f}%)")
print(f"  TB:  {no_w[9]['tb']:,} → {no_w[10]['tb']:,} ({tb_growth:+.2f}%)")
print(f"  总额: {no_w[9]['total']:,} → {no_w[10]['total']:,} ({total_growth:+.2f}%)")

print("\n5/10/8提取版本（第10年首次提取）：")
print(f"  第9年：GCV={w5108[9]['gcv']:,}, RB={w5108[9]['rb']:,}, TB={w5108[9]['tb']:,}, 总额={w5108[9]['total']:,}")
print(f"  第10年：GCV={w5108[10]['gcv']:,}, RB={w5108[10]['rb']:,}, TB={w5108[10]['tb']:,}, 总额={w5108[10]['total']:,}")

# 计算如果第10年不提取，应该增长到多少
gcv_natural = w5108[9]['gcv'] * (1 + gcv_growth / 100)
rb_natural = w5108[9]['rb'] * (1 + rb_growth / 100)
tb_natural = w5108[9]['tb'] * (1 + tb_growth / 100)
total_natural = gcv_natural + rb_natural + tb_natural

print(f"\n  如果不提取（按不提取增长率增长）：")
print(f"    GCV={gcv_natural:,.0f}, RB={rb_natural:,.0f}, TB={tb_natural:,.0f}, 总额={total_natural:,.0f}")

# 计算提取后
wd = w5108[10]['total'] - w5108[9]['total']  # 实际增加额
wd_amount = 12000  # 提取额
rb_actual_change = w5108[10]['rb'] - w5108[9]['rb']
tb_actual_change = w5108[10]['tb'] - w5108[9]['tb']

print(f"\n  实际提取后：")
print(f"    GCV={w5108[10]['gcv']:,}, RB={w5108[10]['rb']:,}, TB={w5108[10]['tb']:,}, 总额={w5108[10]['total']:,}")
print(f"    总额变化：{wd:+,}")
print(f"    RB变化：{rb_actual_change:+,} ({rb_actual_change/w5108[9]['rb']*100:+.2f}%)")
print(f"    TB变化：{tb_actual_change:+,} ({tb_actual_change/w5108[9]['tb']*100:+.2f}%)")

print("\n  关键发现：")
print(f"    RB自然增长应为+{rb_natural - w5108[9]['rb']:+,.0f}, 实际为{rb_actual_change:+,}")
print(f"    TB自然增长应为+{tb_natural - w5108[9]['tb']:+,.0f}, 实际为{tb_actual_change:+,}")
print(f"    → 提取使RB从增长变为减少！")
print(f"    → 提取使TB大幅减少（几乎不增长）")

# ============================================================
# 567提取：多年累积效应
# ============================================================

print("\n" + "="*70)
print("【567提取：第5-10年RB和TB的逐年变化】")
print("="*70)

print("\n年份     RB值        RB变化    RB增长率   TB值        TB变化    TB增长率")
print("-"*85)

for year in range(5, 11):
    if year in w567 and year+1 in w567:
        rb = w567[year]['rb']
        rb_next = w567[year+1]['rb']
        rb_change = rb_next - rb
        rb_rate = (rb_change / rb) * 100 if rb > 0 else 0

        tb = w567[year]['tb']
        tb_next = w567[year+1]['tb']
        tb_change = tb_next - tb
        tb_rate = (tb_change / tb) * 100 if tb > 0 else 0

        print(f"{year}   {rb:>10,}  {rb_change:>+10,}  {rb_rate:>+8.2f}%   {tb:>10,}  {tb_change:>+10,}  {tb_rate:>+8.2f}%")

print("\n关键发现：")
print("  - RB在第6年首次提取后立即变为负增长！")
print("  - TB虽然保持正增长，但增长率逐年下降")
print("  - 说明提取对RB的打击是持续性的")

# ============================================================
# 算法逻辑推断
# ============================================================

print("\n" + "="*70)
print("【算法逻辑推断】")
print("="*70)

print("\n通过对比分析，我发现：")
print("\n1. GCV不受提取影响（完全相同）")
print("2. 提取只影响RB和TB")
print("\n3. 第10年首次提取（5/10/8）：")
print("   - 自然增长后：RB=38,400, TB=123,402")
print("   - 提取12,000后：RB=31,149, TB=118,653")
print("   - RB减少了7,251（-18.9%）")
print("   - TB减少了4,749（-3.8%）")
print("\n4. 多年提取（567）：")
print("   - RB持续减少，累积效应明显")
print("   - TB虽然增长，但增长率大幅下降")

print("\n【算法调整策略】")
print("\n选项1：直接扣除法")
print("  - GCV按自然增长率增长")
print("  - RB和TB先按自然增长率增长")
print("  - 从RB和TB按比例扣除提取金额")
print("  → 测试结果：误差50%+（不准确）")

print("\n选项2：调整增长率法")
print("  - GCV按自然增长率增长（不受影响）")
print("  - RB和TB的增长率因提取而降低")
print("  - 提取越早，RB增长率下降越多")
print("  → 需要建立增长率衰减模型")

print("\n选项3：查找官方精算公式")
print("  - 可能存在复杂的精算公式")
print("  - 需要参考保单条款或咨询精算师")
print("  → 最准确，但可能无法获得")

print("\n建议：")
print("  由于现有算法误差较大，建议：")
print("  1. 使用选项2：调整增长率法，通过更多数据拟合模型")
print("  2. 或者使用选项1：简化计算，提供给客户参考值")
print("  3. 明确告知客户：预测值仅供参考，实际值以保单为准")
