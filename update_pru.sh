#!/bin/bash

file="pru_proposal_new.html"

# 1. 修改标题和产品名称
sed -i '' 's/富卫盈聚天下II保险计划/保诚信守明天多元货币计划/g' "$file"
sed -i '' 's/富卫 - 盈聚天下II保险计划/保诚 - 信守明天多元货币计划/g' "$file"
sed -i '' 's/FWD - Prosperity Peak II/Prudential - Prosperity Tomorrow/g' "$file"
sed -i '' 's/富卫盈聚天下/保诚信守明天/g' "$file"
sed -i '' 's/盈聚天下II/信守明天多元货币/g' "$file"

# 2. 修改主题色（紫色 #6A1B9A → 蓝色 #003087）
sed -i '' 's/#6A1B9A/#003087/g' "$file"
sed -i '' 's/#9C27B0/#003087/g' "$file"
sed -i '' 's/#7B1FA2/#00255a/g' "$file"

# 3. 修改端口（5005 → 5006）
sed -i '' 's/:5005/:5006/g' "$file"

# 4. 修改最大年龄（137 → 100）
sed -i '' 's/max="137"/max="100"/g' "$file"
sed -i '' 's/137 - insuredAge/100 - insuredAge/g' "$file"
sed -i '' 's/maxAge: 137/maxAge: 100/g' "$file"
sed -i '' 's/137年/100年/g' "$file"

# 5. 修改产品logo emoji
sed -i '' 's/🌟/🔵/g' "$file"

# 6. 修改货币描述（如果需要）
# sed -i '' 's/美元/美元/g' "$file"

echo "✅ 保诚前端修改完成"
