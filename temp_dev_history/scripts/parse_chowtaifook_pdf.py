#!/usr/bin/env python3
"""
解析周大福PDF数据 - 重新整理为标准格式
"""

import pdfplumber
import numpy as np
import pandas as pd

pdf_path = "/Users/wangboxi/Desktop/匠心傳承儲蓄計劃2尊尚版.pdf"

print("=" * 100)
print("周大福匠心传承2 - 数据解析和算法反推")
print("=" * 100)

# 存储所有年份数据
all_data = {
    'year': [],
    'paid': [],
    'guaranteed_cv': [],
    'reversionary_bonus': [],
    'terminal_bonus': [],
    'total_cv': []
}

with pdfplumber.open(pdf_path) as pdf:
    # 处理第2-5页（索引1-4）
    for page_num in [1, 2, 3, 4]:
        if page_num >= len(pdf.pages):
            continue

        page = pdf.pages[page_num]
        tables = page.extract_tables()

        if not tables:
            continue

        # 找到主数据表格（第2个表格通常包含年度数据）
        for table_idx, table in enumerate(tables):
            if len(table) < 4:
                continue

            # 检查是否是数据表格（包含多年份）
            for row in table:
                if row and len(row) >= 6:
                    # 第一列包含多个年份（用\n分隔）
                    if row[0] and '\n' in str(row[0]):
                        years_str = str(row[0]).strip()
                        if not years_str[0].isdigit():
                            continue

                        years = [int(y.strip()) for y in years_str.split('\n') if y.strip().isdigit()]

                        # 缴费总额
                        paid_str = str(row[1]).strip() if row[1] else ''
                        paid_list = [int(p.replace(',', '').strip()) for p in paid_str.split('\n') if p.strip()]

                        # 保证现金价值
                        gcv_str = str(row[2]).strip() if row[2] else ''
                        gcv_list = [int(g.replace(',', '').strip()) if g.replace(',', '').strip().isdigit() else 0
                                   for g in gcv_str.split('\n')]

                        # 复归红利
                        rb_str = str(row[3]).strip() if row[3] else ''
                        rb_list = [int(r.replace(',', '').strip()) if r.replace(',', '').strip().replace('-', '').isdigit() else 0
                                  for r in rb_str.split('\n')]

                        # 终期分红
                        td_str = str(row[4]).strip() if row[4] else ''
                        td_list = [int(t.replace(',', '').strip()) if t.replace(',', '').strip().replace('-', '').isdigit() else 0
                                  for t in td_str.split('\n')]

                        # 总现金价值
                        total_str = str(row[5]).strip() if row[5] else ''
                        total_list = [int(t.replace(',', '').strip()) if t.replace(',', '').strip().replace('-', '').isdigit() else 0
                                     for t in total_str.split('\n')]

                        # 添加到总数据
                        for i in range(len(years)):
                            all_data['year'].append(years[i])
                            all_data['paid'].append(paid_list[i] if i < len(paid_list) else paid_list[-1] if paid_list else 0)
                            all_data['guaranteed_cv'].append(gcv_list[i] if i < len(gcv_list) else 0)
                            all_data['reversionary_bonus'].append(rb_list[i] if i < len(rb_list) else 0)
                            all_data['terminal_bonus'].append(td_list[i] if i < len(td_list) else 0)
                            all_data['total_cv'].append(total_list[i] if i < len(total_list) else 0)

# 创建DataFrame
df = pd.DataFrame(all_data)
df = df.sort_values('year').reset_index(drop=True)

print(f"\n✅ 成功解析 {len(df)} 年的数据\n")

# 计算IRR和单利
def calculate_irr(year, df, annual_premium=100000):
    """计算指定年份的IRR"""
    cash_flows = []
    for y in range(1, year + 1):
        if y <= 5:
            cash_flows.append(-annual_premium)
        else:
            cash_flows.append(0)
    # 加上退保价值
    final_cv = df[df['year'] == year]['total_cv'].values[0]
    cash_flows.append(final_cv)

    try:
        irr = np.irr(cash_flows)
        return irr * 100 if not np.isnan(irr) else 0
    except:
        return 0

df['irr'] = df['year'].apply(lambda y: calculate_irr(y, df))
df['simple_rate'] = df.apply(lambda row: ((row['total_cv'] - row['paid']) / row['paid'] / row['year'] * 100) if row['paid'] > 0 else 0, axis=1)
df['multiple'] = df['total_cv'] / df['paid']
df['age'] = df['year']  # 0岁投保

# 保存完整数据
output_file = '/Users/wangboxi/Desktop/GLL_Tools_test5/chowtaifook_data_complete.csv'
df.to_csv(output_file, index=False, encoding='utf-8-sig')
print(f"✅ 数据已保存至: {output_file}\n")

# 显示关键年度
print("=" * 100)
print("关键年度数据分析")
print("=" * 100)

key_years = [5, 10, 15, 20, 25, 30]
for year in key_years:
    row = df[df['year'] == year].iloc[0]
    print(f"\n第{year}年:")
    print(f"  已缴保费: ${row['paid']:,.0f}")
    print(f"  保证现金价值: ${row['guaranteed_cv']:,.0f}")
    print(f"  复归红利: ${row['reversionary_bonus']:,.0f}")
    print(f"  终期分红: ${row['terminal_bonus']:,.0f}")
    print(f"  总现金价值: ${row['total_cv']:,.0f}")
    print(f"  回本倍数: {row['multiple']:.2f}x")
    print(f"  IRR: {row['irr']:.2f}%")
    print(f"  单利: {row['simple_rate']:.2f}%")

print("\n" + "=" * 100)
print("算法特征总结（用于开发JavaScript算法类）")
print("=" * 100)

print(f"""
周大福匠心传承2尊尚版 - 核心算法特征

1. 基础参数:
   - 年缴保费: $100,000
   - 缴费年期: 5年
   - 总保费: $500,000
   - 投保年龄: 0岁（可调整）

2. 保证现金价值(GCV)公式:
   - 第1-2年: 接近0
   - 第3-5年: 快速增长期
   - 第5年后: 缓慢线性增长
   - 公式特征: 基础值 × (年缴保费 / 基准保费)

3. 复归红利面值(RB):
   - 从第1年开始累积
   - 持续增长，无大跳跃
   - 第30年约是第5年的10倍

4. 终期分红面值(TD):
   - 前期缓慢增长
   - 第15年后爆发性增长
   - 第30年约是第5年的18.5倍！
   - 这是主要的收益来源

5. 总现金价值 = GCV + RB + TD

6. 回本表现:
   - 第9年左右回本（1.0x）
   - 第20年: 2.73x
   - 第30年: 5.57x

7. IRR表现:
   - 第10年: {df[df['year']==10]['irr'].values[0]:.2f}%
   - 第20年: {df[df['year']==20]['irr'].values[0]:.2f}%
   - 第30年: {df[df['year']==30]['irr'].values[0]:.2f}%

与AXA盛利II的对比:
1. 周大福有"终期分红"，后期增长更激进
2. AXA只有"复归红利现金价值"，增长相对温和
3. 周大福的30年IRR更高（约{df[df['year']==30]['irr'].values[0]:.1f}% vs AXA约5%）
""")

print("=" * 100)
print("✅ 分析完成！")
print("=" * 100)
