/* 
   GLL 产品数据库中心 - data.js (最终修复版)
*/

const products = {
    
    // === 1. 安盛 (AXA) ===
    "axa01": {
        title: "【热门产品】安盛【盛利II储蓄保险 — 至尊】",
        features: [
            { key: "【产品类型】", val: "储蓄分红险" },
            { key: "【长期收益】", val: "预期IRR 6.5%" },
            { key: "【缴费年期】", val: "5 / 10 年交" },
            { key: "【保险期间】", val: "终身" },
            { key: "【产品亮点】", val: "557极致提领，预期收益高，双重货币账户，9种货币转换，保单拆分，保单价值锁定。" }
        ],
        group1: [
            { type: "pdf", name: "安盛盛利 2-小册子.pdf", size: "3.0 MB", link: "files/axa_booklet.pdf" },
            { type: "pdf", name: "安盛-保司介绍.pdf", size: "3.0 MB", link: "files/axa_intro.pdf" },
            { type: "pdf", name: "安盛盛利 2-产品手册.pdf", size: "8.2 MB", link: "files/axa_manual.pdf" }
        ],
        group2: [
            { type: "ppt", name: "安盛盛利 2-培训 PPT.pdf", size: "9.7 MB", link: "files/axa_training.pdf" },
            { type: "pdf", name: "安盛盛利 2 优惠.pdf", size: "779 KB", link: "files/axa_offer.pdf" }
        ],
        poster: "images/axa_poster.png",
        group3: [
            { type: "doc", name: "安盛付款指引.docx", size: "250 KB", link: "files/axa_payment.docx" }
        ],
        links: [
            { name: "安盛分红实现率查询链接", url: "https://www.axa.com.hk/zh/article/fulfilment-ratios-and-total-value-ratios" },
            { name: "兑换率查询链接", url: "https://www.axa.com.hk/zh/exchange-rate" }
        ]
    }, 

    // === 2. 国寿 (China Life) ===
    "cl01": {
        title: "【国S新品】国寿海外【傲珑盛世储蓄保险计划】",
        features: [
            { key: "【产品类型】", val: "英式分红储蓄险 (复归+终期红利)" },
            { key: "【缴费年期】", val: "2年 / 预缴 (首年直减5%)" },
            { key: "【提领亮点】", val: "“255”提领法，第5年起每年提5%，直至138岁" },
            { key: "【保单功能】", val: "保单拆分、无限次更名、后备受保人" },
            { key: "【预缴优惠】", val: "2年预缴享5%年利率，相当于首年保费打95折" }
        ],
        group1: [
            { type: "pdf", name: "国S公司简介 v2024.pdf", size: "8.9 MB", link: "files/cl_intro.pdf" },
            { type: "pdf", name: "国寿海外投资理念与策略.pdf", size: "1.0 MB", link: "files/cl_strategy.pdf" }
        ],
        group2: [
            { type: "pdf", name: "傲L盛世 - 产品小册子.pdf", size: "4.9 MB", link: "files/cl_booklet.pdf" },
            { type: "pdf", name: "Q3 优惠推广 (预缴5%利率).pdf", size: "16 MB", link: "files/cl_offer.pdf" }
        ],
        poster: "images/cl_poster.png",
        links: [
            { name: "分红实现率查询网址", url: "https://www.chinalife.com.hk/zh-cn/products/dividend-philosophy-and-investment-strategy" }
        ]
    }, 

    // === 3. 太保香港 (CPIC) ===
    "cpic01": {
        title: "【太保香港】世代鑫享增额终身寿险工具包",
        features: [
            { key: "【公司背景】", val: "三地上市央企，全方位生态战略" },
            { key: "【双核稳定】", val: "全港NO.1 无对手" },
            { key: "【港属分红】", val: "高预期，空间大" },
            { key: "【身故保障】", val: "高保障，简投保" },
            { key: "【灵活自主】", val: "灵提取，多功能 (支持保单贷款/减保)" }
        ],
        group1: [
            { type: "pdf", name: "Ever-growing product guide (产品指引).pdf", size: "2.88 MB", link: "files/cpic_guide.pdf" },
            { type: "pdf", name: "产品渠道分享资料-稳稳鑫悦.pdf", size: "3.29 MB", link: "files/cpic_share.pdf" },
            { type: "pdf", name: "世代鑫享-产品小册子.pdf", size: "4.01 MB", link: "files/cpic_brochure.pdf" }
        ],
        group2: [
            { type: "pdf", name: "【建议书】世代鑫享_0岁_男.pdf", size: "375 KB", link: "files/cpic_proposal_0.pdf" },
            { type: "pdf", name: "【建议书】世代鑫享_46岁.pdf", size: "364 KB", link: "files/cpic_proposal_46.pdf" }
        ],
        poster: "images/cpic_poster.png",
        links: []
    },

    // === 4. 周大福人寿 (CTF) ===
    "ctf01": {
        title: "【周大福人寿】飞Y·盛世储蓄寿险计划 (Value+)",
        features: [
            { key: "【品牌实力】", val: "周大福集团成员，连续10年红利实现率100%达标" },
            { key: "【极速回本】", val: "2年缴费，5年预期回本，14年保证回本" },
            { key: "【高额回报】", val: "20年本金翻3倍，34年IRR达6.5%上限" },
            { key: "【提领密码】", val: "独家“234-567”及“10-15-20”提领方案" },
            { key: "【限时优惠】", val: "首年预缴利息高达 10.1% (需年缴≥10w美金)" }
        ],
        group1: [
            { type: "pdf", name: "【飞Y·盛世】产品小册子.pdf", size: "3.5 MB", link: "files/ctf_brochure.pdf" },
            { type: "pdf", name: "产品条款样本.pdf", size: "1.2 MB", link: "files/ctf_provisions.pdf" },
            { type: "pdf", name: "周大福人寿-公司简介.pdf", size: "5.0 MB", link: "files/ctf_intro.pdf" }
        ],
        group2: [
            { type: "pdf", name: "【短期提领】密码 2-2-5 (第2年提5%).pdf", size: "300 KB", link: "files/ctf_plan_225.pdf" },
            { type: "pdf", name: "【短期提领】密码 2-3-6 (第3年提6%).pdf", size: "300 KB", link: "files/ctf_plan_236.pdf" },
            { type: "pdf", name: "【短期提领】密码 2-4-7 (第4年提7%).pdf", size: "300 KB", link: "files/ctf_plan_247.pdf" },
            { type: "pdf", name: "【长期提领】密码 2-10-10 (第10年提10%).pdf", size: "300 KB", link: "files/ctf_plan_21010.pdf" },
            { type: "pdf", name: "【长期提领】密码 2-15-15 (第15年提15%).pdf", size: "300 KB", link: "files/ctf_plan_21515.pdf" },
            { type: "pdf", name: "【长期提领】密码 2-20-20 (第20年提20%).pdf", size: "300 KB", link: "files/ctf_plan_22020.pdf" }
        ],
        poster: "images/ctf_poster.png",
        group3: [
            { type: "ppt", name: "【内部培训】飞Y·盛世培训材料.ppt", size: "8.5 MB", link: "files/ctf_training.pdf" },
            { type: "pdf", name: "【限时优惠】10.1% 黄金预缴利息.pdf", size: "1.8 MB", link: "files/ctf_offer.pdf" }
        ],
        links: [
            { name: "周大福人寿分红实现率查询", url: "https://www.ctflife.com.hk/tc/products/fulfillment-ratios.html" }
        ]
    },

    // === 5. 保诚香港 (Pru) ===
    "pru01": {
        title: "【保诚香港】信守明天多元货币计划 (Tomorrow's Pledge)",
        features: [
            { key: "【英式分红】", val: "复归红利+终期红利，双重红利结构，更稳健" },
            { key: "【市场首创】", val: "自主入息功能(类信托)，可指定非直系亲属领钱" },
            { key: "【收益领跑】", val: "全面上调收益，25年IRR 6.35%，28年达6.5%" },
            { key: "【灵活锁定】", val: "红利锁定及解锁功能，非保证变保证，穿越牛熊" },
            { key: "【真·多元】", val: "第3年起无限次转换货币，配合全球资产配置" }
        ],
        group1: [
            { type: "pdf", name: "保诚百年历史与公司简介.pdf", size: "5.2 MB", link: "files/pru_intro.pdf" },
            { type: "pdf", name: "【信守明天】产品小册子.pdf", size: "4.8 MB", link: "files/pru_brochure.pdf" },
            { type: "pdf", name: "【重磅升级】8.18 收益上调分析.pdf", size: "2.1 MB", link: "files/pru_upgrade.pdf" }
        ],
        group2: [
            { type: "img", name: "【彩页】20万 x 5年 (预缴/期缴).png", size: "图片预览", link: "files/pru_plan_20x5.png" },
            { type: "img", name: "【彩页】10万 x 5年 (中产配置).png", size: "图片预览", link: "files/pru_plan_10x5.png" },
            { type: "img", name: "【彩页】5万 x 5年 (入门首选).png", size: "图片预览", link: "files/pru_plan_5x5.png" }
        ],
        poster: "images/pru_poster.png",
        group3: [
            { type: "pdf", name: "保诚信守明天保单手册.pdf", size: "1.5 MB", link: "files/pru_shouce.pdf" },
            { type: "pdf", name: "保诚信守明天保单条款.pdf", size: "1.5 MB", link: "files/pru_tiaokuan.pdf" },
            { type: "pdf", name: "最新客户优惠方案.pdf", size: "900 KB", link: "files/pru_offer.pdf" }
        ],
        links: [
            { name: "保诚分红实现率查询官网", url: "https://www.prudential.com.hk/performance/fulfillment-ratio/tc/" },
            { name: "保诚香港官方网站", url: "https://www.prudential.com.hk/tc/" }
        ]
    },

    // === 6. 宏利 (Manulife) ===
    "manu01": {
        title: "【宏利旗舰】宏利【宏Z传承】储蓄保障计划",
        features: [
            { key: "【公司实力】", val: "百年宏利，标普AA-，全港最大强积金供应商" },
            { key: "【收益表现】", val: "预期IRR 6.5% (限高后封顶)" },
            { key: "【核心卖点】", val: "“567”灵活提取法，第6年起年领总保费7%" },
            { key: "【传承功能】", val: "无限次更名、保单拆分、后备被保人、保单暂托" },
            { key: "【特色保障】", val: "癌症/中风锁定100%终期红利，含精神疾病保障" }
        ],
        group1: [
            { type: "img", name: "宏利公司简介与荣誉.png", size: "1.2 MB", link: "files/manu_intro.png" },
            { type: "img", name: "宏利投资资产组合概览.png", size: "1.5 MB", link: "files/manu_invest.png" },
            { type: "img", name: "优质债券评级分布.png", size: "800 KB", link: "files/manu_bond.png" },
            { type: "img", name: "宏Z传承-新旧产品对比图.png", size: "900 KB", link: "files/manu_compare.png" },
            { type: "pdf", name: "宏Z传承-产品小册子.pdf", size: "5.0 MB", link: "files/manu_booklet.pdf" },
            { type: "pdf", name: "2年期缴费限时优惠说明.pdf", size: "500 KB", link: "files/manu_2year_offer.pdf" }
        ],
        group2: [
            { type: "img", name: "计划演示：5年缴 (不提取).png", size: "Image", link: "files/plan_5x5_no.png" },
            { type: "img", name: "计划演示：5年缴 (567提取).png", size: "Image", link: "files/plan_5x5_wd.png" },
            { type: "img", name: "计划演示：10年缴 (不提取).png", size: "Image", link: "files/plan_10x5_no.png" },
            { type: "img", name: "计划演示：10年缴 (567提取).png", size: "Image", link: "files/plan_10x5_wd.png" }
        ],
        poster: "images/manu_poster.png",
        group3: [
            { type: "img", name: "宏利历年分红实现率一览.png", size: "Image", link: "files/manu_fulfillment.png" }
        ],
        links: [
            { name: "宏利官网 (Manulife HK)", url: "https://www.manulife.com.hk" },
            { name: "分红实现率官方查询", url: "https://www.manulife.com.hk/zh-hk/individual/products/understanding-your-participating-policy/fulfillment-ratio.html" },
            { name: "实时汇率查询", url: "https://www.manulife.com.hk/zh-cn/individual/services/premium-exchange-rate.html" }
        ]
    },

    // === 7. 永明 (SunLife) ===
    "sun01": {
        title: "【永明爆款】永明【星河Z享2】储蓄保障计划",
        features: [
            { key: "【公司实力】", val: "160年历史，标普AA级，香港资管规模最大" },
            { key: "【收益表现】", val: "保证IRR 1%，长期预期IRR 6.5%" },
            { key: "【提领之王】", val: "市场最快“225”/“236”提领，第2/3年即可领" },
            { key: "【安全机制】", val: "复归红利派发即保证，现金价值双锁定" },
            { key: "【缴费选项】", val: "2年期缴 (2Pay) 热销中" }
        ],
        group1: [
            { type: "pdf", name: "永明金融公司简介.pdf", size: "2.5 MB", link: "files/sun_company_profile.pdf" },
            { type: "img", name: "永明资产配置与投资策略.png", size: "Image", link: "files/sun_invest.png" },
            { type: "img", name: "永明信用评级与奖项.png", size: "Image", link: "files/sun_rating.png" },
            { type: "img", name: "星河Z享2-产品优惠一览.png", size: "Image", link: "files/sun_offer.png" },
            { type: "pdf", name: "星河Z享2-产品小册子.pdf", size: "4.8 MB", link: "files/sun_stellar2_brochure.pdf" },
            { type: "pdf", name: "永明星河Z享2宣传册.pdf", size: "8.2MB", link: "files/sun_custmer.pdf" },
            { type: "pdf", name: "产品条款及细则2pay.pdf", size: "715KB", link: "files/sun_terms2p.pdf" },
            { type: "pdf", name: "产品条款及细则5pay.pdf", size: "462KB", link: "files/sun_terms5p.pdf" },
            { type: "pdf", name: "永明星河Z享2常见QA.pdf", size: "1.2MB", link: "files/sun_qa.pdf" }
        ],
        group2: [
            { type: "img", name: "静态演示：5W x 2年 (不提取).png", size: "Image", link: "files/sun_5w_static.png" },
            { type: "img", name: "静态演示：10W x 2年 (不提取).png", size: "Image", link: "files/sun_10w_static.png" },
            { type: "img", name: "静态演示：20W x 2年 (不提取).png", size: "Image", link: "files/sun_20w_static.png" },
            { type: "img", name: "静态演示：50W x 2年 (不提取).png", size: "Image", link: "files/sun_50w_static.png" },
            { type: "img", name: "提领演示：20W (225提领-市场最快).png", size: "Image", link: "files/sun_20w_225.png" },
            { type: "img", name: "提领演示：50W (236提领-高额流).png", size: "Image", link: "files/sun_50w_236.png" },
            { type: "img", name: "提领演示：20W (2-20-21混合提领).png", size: "Image", link: "files/sun_20w_mix.png" }
        ],
        poster: "images/sun_poster.png",
        group3: [
            { type: "img", name: "永明历年分红实现率一览.png", size: "Image", link: "files/sun_fulfillment.png" }
        ],
        links: [
            { name: "永明香港官网", url: "https://www.sunlife.com.hk/zh-hant/" },
            { name: "分红实现率官方查询", url: "https://www.sunlife.com.hk/zh-hans/insurance/savings-and-life/fulfillment-ratios-of-respective-products/" },
            { name: "保司汇率查询", url: "https://www.sunlife.com.hk/HK/Client+support/Exchange+rates?vgnLocale=zh_TW" },
            { name: "缴费方法指引", url: "https://www.sunlife.com.hk/HK/Client+support/Payment+method?vgnLocale=zh_TW" }
        ]
    }

};