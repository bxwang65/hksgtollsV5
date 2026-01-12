#!/bin/bash

file="pru_proposal.html"

# 替换橙色为保诚蓝色
sed -i '' 's/#FF6C00/#003087/g' "$file"
sed -i '' 's/#CC5500/#00255a/g' "$file"
sed -i '' 's/#ff9800/#003087/g' "$file"
sed -i '' 's/#f57c00/#00255a/g' "$file"

echo "✅ 颜色主题已更新为保诚蓝色"
