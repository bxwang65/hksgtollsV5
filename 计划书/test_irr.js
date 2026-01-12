/**
 * 精确IRR计算测试
 */

// 手动验证第10年的IRR
function manualIRR() {
    const r = 0.0352; // 3.52%

    // NPV = Σ(CFt / (1+r)^t)
    let npv = 0;

    // t=1到t=5：每年支付-20000
    for (let t = 1; t <= 5; t++) {
        npv += -20000 / Math.pow(1 + r, t);
        console.log(`t=${t}: -20000 / (1.0352)^${t} = ${(-20000 / Math.pow(1 + r, t)).toFixed(2)}`);
    }

    // t=10：获得34575
    npv += 34575 / Math.pow(1 + r, 10);
    console.log(`t=10: 34575 / (1.0352)^10 = ${(34575 / Math.pow(1 + r, 10)).toFixed(2)}`);

    console.log(`\nNPV(3.52%) = ${npv.toFixed(2)}`);

    return npv;
}

console.log('手动验证IRR：');
console.log('='.repeat(60));
manualIRR();

// 使用二分法计算IRR
function calculateIRRBisection(cashFlows) {
    let minRate = -0.5; // -50%
    let maxRate = 1.0;  // 100%
    const tolerance = 0.000001;

    for (let iter = 0; iter < 1000; iter++) {
        const midRate = (minRate + maxRate) / 2;

        // 计算NPV
        let npv = 0;
        for (let t = 0; t < cashFlows.length; t++) {
            if (cashFlows[t] !== 0) {
                npv += cashFlows[t] / Math.pow(1 + midRate, t);
            }
        }

        console.log(`迭代${iter}: rate=${(midRate*100).toFixed(4)}%, NPV=${npv.toFixed(2)}`);

        if (Math.abs(npv) < tolerance) {
            return midRate;
        }

        if (npv > 0) {
            minRate = midRate;
        } else {
            maxRate = midRate;
        }

        if ((maxRate - minRate) < tolerance) {
            return midRate;
        }
    }

    return (minRate + maxRate) / 2;
}

console.log('\n\n二分法计算IRR：');
console.log('='.repeat(60));

const cashFlows = new Array(11).fill(0);
cashFlows[1] = -20000;
cashFlows[2] = -20000;
cashFlows[3] = -20000;
cashFlows[4] = -20000;
cashFlows[5] = -20000;
cashFlows[10] = 34575;

const irr = calculateIRRBisection(cashFlows);
console.log(`\n✅ 计算得到IRR = ${(irr * 100).toFixed(2)}%`);
console.log(`📊 实际IRR = 3.52%`);
console.log(`🔍 差异 = ${((irr - 0.0352) * 100).toFixed(4)}%`);
