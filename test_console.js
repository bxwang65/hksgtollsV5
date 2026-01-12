// 测试脚本：检查chowtaifookOfficialData是否存在，以及"none"方案
console.log('测试1: chowtaifookOfficialData是否存在?', typeof chowtaifookOfficialData);
console.log('测试2: none方案是否存在?', 'none' in chowtaifookOfficialData);
console.log('测试3: none方案的数据:', chowtaifookOfficialData?.none);
console.log('测试4: none方案是否有withdrawalStartYear?', chowtaifookOfficialData?.none?.withdrawalStartYear);
