/**
 * 周大福匠心传承2尊尚版 - 配置文件
 */

export const CHOWTAIFOOK_CONFIG = {
  // 产品基本信息
  product: {
    company: '周大福',
    productName: '匠心传承2尊尚版',
    productCode: 'CT2',
    maxAge: 128,  // 最大年龄（vs AXA 138）
    currency: 'HKD',
  },

  // 缴费年期
  paymentYears: 5,

  // 预设年缴保费
  premiumOptions: [50000, 100000],

  // 默认投保年龄
  defaultAge: 0,

  // 预设提取方案
  withdrawalSchemes: [
    {
      code: 'no-withdrawal',
      name: '不提取',
      description: '不提取任何金额，账户持续复利增长至128岁',
      startYear: null,
      rate: 0,
    },
    {
      code: '567',
      name: '567',
      description: '第6年开始提取，7%总保费',
      startYear: 6,
      rate: 0.07,  // 7% of total premium
    },
    {
      code: '5-18-15',
      name: '5-18-15',
      description: '第18年开始提取，15%总保费',
      startYear: 18,
      rate: 0.15,  // 15% of total premium
    },
    {
      code: '10-9',
      name: '10-9',
      description: '第10年开始提取，9%总保费',
      startYear: 10,
      rate: 0.09,  // 9% of total premium
    },
  ],

  // 数据文件路径
  dataPaths: {
    allSchemes: '/data/chowtaifook_all_schemes_50k.csv',
    // 可以添加其他保费档位
    // allSchemes100k: '/data/chowtaifook_all_schemes_100k.csv',
  },

  // 现金价值组成（3部分）
  cashValueComponents: {
    guaranteed: 'guaranteed_cv',           // 保证现金价值
    reversionary: 'reversionary_bonus',    // 复归红利面值
    terminal: 'terminal_bonus',            // 终期分红面值
  },

  // PDF列定义（提取方案）
  pdfColumns: {
    year: 1,          // 保单年度
    withdrawal: 3,    // 提取金额
    totalWithdrawn: 4, // 已提取金额总额
    guaranteed: 5,    // 保证现金价值
    reversionary: 6,  // 复归红利
    terminal: 7,      // 终期分红
    totalCV: 8,       // 总额(B)+(C)+(D)=(E) ✓ 正确列
    totalCVWithWithdrawal: 9,  // 退保发还金额及已提取金额总额 ✗ 不能用
    units: 10,        // 提取后之投保单位 ✗ 不能用
  },

  // IRR计算参数
  irrCalculation: {
    precision: 4,      // 小数点后位数
    maxIterations: 1000,
    tolerance: 0.00001,
  },

  // 显示配置
  display: {
    showYears: [10, 15, 20, 25, 30, 40, 50, 70, 90, 100, 120, 128],
    currency: 'HKD',
    percentageDecimals: 2,
    amountDecimals: 0,
  },
};

export default CHOWTAIFOOK_CONFIG;
