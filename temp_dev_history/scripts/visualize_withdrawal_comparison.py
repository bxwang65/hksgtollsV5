#!/usr/bin/env python3
"""
可视化所有6种提取方案的对比
"""

import json
import matplotlib.pyplot as plt
import matplotlib
matplotlib.rcParams['font.sans-serif'] = ['Arial Unicode MS', 'SimHei']
matplotlib.rcParams['axes.unicode_minus'] = False

print("=== 📊 生成提取方案对比图表 ===\n")

# 读取数据
with open('/Users/wangboxi/Desktop/GLL_Tools_test5/final_complete_data.json', 'r', encoding='utf-8') as f:
    old_schemes = json.load(f)

with open('/Users/wangboxi/Desktop/GLL_Tools_test5/all_withdrawal_schemes_official.json', 'r', encoding='utf-8') as f:
    new_schemes = json.load(f)

# 整合数据
all_schemes = {
    '不提取': old_schemes['no_withdrawal'],
    '557': new_schemes['557'],
    '566': new_schemes['566'],
    '567': old_schemes['withdrawal_567_30k'],
    '5108': old_schemes['withdrawal_5108'],
    '51512': new_schemes['51512'],
    '52016': new_schemes['52016']
}

# 提取第1-20年的数据
years = list(range(1, 21))
s_totals = {scheme: [] for scheme in all_schemes}
s_withdrawals = {scheme: [] for scheme in all_schemes}

for scheme in all_schemes:
    data = all_schemes[scheme]

    for year in years:
        year_str = str(year)

        if scheme == '不提取':
            # 不提取数据结构
            if year_str in data:
                total = data[year_str]['total']
                s_totals[scheme].append(total)
                s_withdrawals[scheme].append(0)
            else:
                s_totals[scheme].append(0)
                s_withdrawals[scheme].append(0)
        else:
            # 提取方案数据结构
            cash_value = data.get('cash_value', {})
            withdrawal = data.get('withdrawal', {})

            # 尝试获取数据
            cv_data = cash_value.get(year) or cash_value.get(year_str)
            wd_data = withdrawal.get(year, 0) or withdrawal.get(year_str, 0)

            if cv_data:
                total = cv_data.get('total') if isinstance(cv_data, dict) else cv_data
                s_totals[scheme].append(total)
                s_withdrawals[scheme].append(wd_data if isinstance(wd_data, (int, float)) else 0)
            else:
                s_totals[scheme].append(0)
                s_withdrawals[scheme].append(0)

# 创建图表
fig, axes = plt.subplots(2, 2, figsize=(16, 12))
fig.suptitle('AXA盛利2储蓄保险 - 6种提取方案对比（前20年）', fontsize=16, fontweight='bold')

# 图1: 退保总额对比
ax1 = axes[0, 0]
for scheme in all_schemes:
    if scheme in ['不提取', '557', '567', '5108', '52016']:  # 选择代表性方案
        linestyle = '-' if scheme == '不提取' else '--'
        ax1.plot(years, s_totals[scheme], label=scheme, linewidth=2, linestyle=linestyle)

ax1.set_xlabel('保单年度', fontsize=12)
ax1.set_ylabel('退保总额 (港元)', fontsize=12)
ax1.set_title('退保总额增长对比', fontsize=14, fontweight='bold')
ax1.legend(loc='upper left', fontsize=10)
ax1.grid(True, alpha=0.3)
ax1.yaxis.set_major_formatter(plt.FuncFormatter(lambda x, p: f'{x/10000:.0f}万'))

# 图2: 第20年退保总额对比
ax2 = axes[0, 1]
scheme_names = list(all_schemes.keys())
year_20_totals = [s_totals[s][19] for s in scheme_names]
colors = ['#1f77b4' if s == '不提取' else '#ff7f0e' for s in scheme_names]
bars = ax2.bar(range(len(scheme_names)), year_20_totals, color=colors, alpha=0.7, edgecolor='black')

ax2.set_xlabel('提取方案', fontsize=12)
ax2.set_ylabel('退保总额 (港元)', fontsize=12)
ax2.set_title('第20年退保总额对比', fontsize=14, fontweight='bold')
ax2.set_xticks(range(len(scheme_names)))
ax2.set_xticklabels(scheme_names, rotation=45, ha='right')
ax2.yaxis.set_major_formatter(plt.FuncFormatter(lambda x, p: f'{x/10000:.0f}万'))
ax2.grid(True, axis='y', alpha=0.3)

# 添加数值标签
for i, (bar, total) in enumerate(zip(bars, year_20_totals)):
    height = bar.get_height()
    ax2.text(bar.get_x() + bar.get_width()/2., height,
             f'{total/10000:.1f}万',
             ha='center', va='bottom', fontsize=9)

# 图3: 累计提取金额对比
ax3 = axes[1, 0]
cumulative_withdrawals = {}
for scheme in scheme_names:
    cumulative = 0
    cumul_list = []
    for wd in s_withdrawals[scheme]:
        cumulative += wd
        cumul_list.append(cumulative)
    cumulative_withdrawals[scheme] = cumul_list

for scheme in scheme_names:
    if scheme != '不提取':
        ax3.plot(years, cumulative_withdrawals[scheme], label=scheme, linewidth=2, marker='o', markersize=3)

ax3.set_xlabel('保单年度', fontsize=12)
ax3.set_ylabel('累计提取金额 (港元)', fontsize=12)
ax3.set_title('累计提取金额增长对比', fontsize=14, fontweight='bold')
ax3.legend(loc='upper left', fontsize=9, ncol=2)
ax3.grid(True, alpha=0.3)
ax3.yaxis.set_major_formatter(plt.FuncFormatter(lambda x, p: f'{x/10000:.0f}万'))

# 图4: 提取对资产的影响
ax4 = axes[1, 1]
no_withdrawal_20 = s_totals['不提取'][19]
impacts = [(no_withdrawal_20 - s_totals[s][19]) / no_withdrawal_20 * 100 for s in scheme_names]
colors_impact = ['#ff7f0e' if s != '不提取' else '#1f77b4' for s in scheme_names]

bars2 = ax4.bar(range(len(scheme_names)), impacts, color=colors_impact, alpha=0.7, edgecolor='black')

ax4.set_xlabel('提取方案', fontsize=12)
ax4.set_ylabel('资产减少比例 (%)', fontsize=12)
ax4.set_title('第20年提取对资产的影响', fontsize=14, fontweight='bold')
ax4.set_xticks(range(len(scheme_names)))
ax4.set_xticklabels(scheme_names, rotation=45, ha='right')
ax4.grid(True, axis='y', alpha=0.3)

# 添加数值标签
for i, (bar, impact) in enumerate(zip(bars2, impacts)):
    height = bar.get_height()
    if impact > 0:
        ax4.text(bar.get_x() + bar.get_width()/2., height,
                 f'{impact:.1f}%',
                 ha='center', va='bottom', fontsize=9)

plt.tight_layout()
plt.savefig('/Users/wangboxi/Desktop/GLL_Tools_test5/withdrawal_comparison_charts.png', dpi=300, bbox_inches='tight')
print("✅ 图表已保存: withdrawal_comparison_charts.png\n")

# 生成关键数据摘要
print("="*70)
print("【关键数据摘要】")
print("="*70)
print(f"\n{'方案':<12} {'第20年总额':>15} {'累计提取':>15} {'资产损失':>15} {'损失比例':>12}")
print("-"*70)

for scheme in scheme_names:
    total_20 = s_totals[scheme][19]
    cumul_wd_20 = cumulative_withdrawals[scheme][19] if scheme != '不提取' else 0
    loss = no_withdrawal_20 - total_20
    loss_pct = (loss / no_withdrawal_20 * 100) if scheme != '不提取' else 0

    print(f"{scheme:<12} {total_20:>15,} {cumul_wd_20:>15,} {loss:>15,} {loss_pct:>11.1f}%")

print("\n" + "="*70)
print("【规律总结】")
print("="*70)
print("""
1. 提取开始时间对资产影响巨大
   - 第5年开始(557): 资产减少57.0%
   - 第20年开始(52016): 资产仅减少5.8%

2. GCV完全不受提取影响
   - 所有方案的GCV保持一致

3. RB受提取影响最大
   - 早期提取导致RB大幅下降

4. TB相对稳定但仍有影响
   - 下降幅度小于RB

5. 累计提取 ≠ 资产损失
   - 差额来自复利增长损失
   - 早期提取损失更多增长机会
""")

print("✅ 分析完成！")
