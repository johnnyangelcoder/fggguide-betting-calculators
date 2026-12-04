const C = require('./index.js');
let fail = 0, n = 0;
function eq(name, got, exp) { n++; const ok = JSON.stringify(got) === JSON.stringify(exp); if (!ok) { fail++; console.log('FAIL', name, 'got', JSON.stringify(got), 'exp', JSON.stringify(exp)); } else console.log('ok  ', name, JSON.stringify(got)); }
// --- Asian handicap (HKJC published example: $200 on [-1/-1.5], odds 2.00)
eq('AH -1.25 draw1-1', C.ahSettle(-1.25, 0, 200, 2.0).payout, 0);
eq('AH -1.25 win by1 (HKJC: $100 back)', C.ahSettle(-1.25, 1, 200, 2.0).payout, 100);
eq('AH -1.25 win by2 (HKJC: $400)', C.ahSettle(-1.25, 2, 200, 2.0).payout, 400);
eq('AH -1.25 win by1 label', C.ahSettle(-1.25, 1, 200, 2.0).label, '輸一半');
// --- Standard AH cases HK$1,000 @1.90 (article tables)
eq('AH -0.25 draw net', C.ahSettle(-0.25, 0, 1000, 1.9).net, -500);
eq('AH -0.25 win1 net', C.ahSettle(-0.25, 1, 1000, 1.9).net, 900);
eq('AH -0.75 win1 net', C.ahSettle(-0.75, 1, 1000, 1.9).net, 450);
eq('AH -0.75 win1 label', C.ahSettle(-0.75, 1, 1000, 1.9).label, '贏一半');
eq('AH -1 win1 push', C.ahSettle(-1, 1, 1000, 1.9).net, 0);
eq('AH -1 win1 label', C.ahSettle(-1, 1, 1000, 1.9).label, '走盤（退回本金）');
eq('AH -1.5 win1 net', C.ahSettle(-1.5, 1, 1000, 1.9).net, -1000);
eq('AH +0.25 draw net (underdog half win)', C.ahSettle(0.25, 0, 1000, 1.9).net, 450);
eq('AH +0.75 lose by1 net (half lose... +0.5 lose? )', C.ahSettle(0.75, -1, 1000, 1.9).net, -500);
eq('AH 0 draw push', C.ahSettle(0, 0, 500, 1.85).payout, 500);
eq('AH -0.5 draw loss', C.ahSettle(-0.5, 0, 500, 1.85).net, -500);
eq('AH HK odds conv', C.toDecimal(0.9, 'hk'), 1.9);
// --- Over / under (HKJC example: $1,000 over [2.5/3] @1.90)
eq('OU o2.75 total4 payout (HKJC $1,900)', C.ouSettle(2.75, 'over', 4, 1000, 1.9).payout, 1900);
eq('OU o2.75 total3 payout (HKJC $1,450)', C.ouSettle(2.75, 'over', 3, 1000, 1.9).payout, 1450);
eq('OU u2.75 total3 payout ($500 back)', C.ouSettle(2.75, 'under', 3, 1000, 1.9).payout, 500);
eq('OU u2.25 total2 net +450', C.ouSettle(2.25, 'under', 2, 1000, 1.9).net, 450);
eq('OU o2.25 total2 net -500', C.ouSettle(2.25, 'over', 2, 1000, 1.9).net, -500);
eq('OU o3 total3 push', C.ouSettle(3, 'over', 3, 1000, 1.9).label, '走盤（退回本金）');
eq('OU o2.5 total3 win', C.ouSettle(2.5, 'over', 3, 1000, 1.9).net, 900);
eq('OU u2.5 total3 lose', C.ouSettle(2.5, 'under', 3, 1000, 1.9).net, -1000);
eq('OU o2 total2 push', C.ouSettle(2, 'over', 2, 1000, 1.9).net, 0);
// --- Margin
const m = C.margin(1.9, 1.9); eq('margin 1.90/1.90', Math.round(m.overround * 10000) / 10000, 0.0526);
const m2 = C.margin(1.95, 1.95); eq('margin 1.95/1.95', Math.round(m2.overround * 10000) / 10000, 0.0256);
eq('margin edge 1.90/1.90 = 5.00%', Math.round(m.edge * 10000) / 10000, 0.05);
eq('margin edge 1.95/1.95 = 2.50%', Math.round(m2.edge * 10000) / 10000, 0.025);
// --- Turnover
const t1 = C.turnover({ deposit: 500, bonus: 500, multiplier: 20, basis: 'dep_bonus', contribution: 1, edge: 0.04, avgBet: 10 });
eq('TO required 20,000', t1.required, 20000); eq('TO cost slots 4%', t1.cost, 800); eq('TO ev', t1.ev, -300); eq('TO bets @10', t1.bets, 2000);
const t2 = C.turnover({ deposit: 500, bonus: 500, multiplier: 20, basis: 'dep_bonus', contribution: 1, edge: 0.0106, avgBet: 200 });
eq('TO cost baccarat banker 1.06%', t2.cost, 212); eq('TO ev baccarat', t2.ev, 288); eq('TO bets @200', t2.bets, 100);
const t3 = C.turnover({ deposit: 500, bonus: 1000, multiplier: 20, basis: 'dep_bonus', contribution: 1, edge: 0.04 });
eq('TO 200% required 30,000', t3.required, 30000);
const t4 = C.turnover({ deposit: 1000, bonus: 1000, multiplier: 20, basis: 'dep_bonus', contribution: 0.5, edge: 0.04 });
eq('TO contribution 50% required 40000 / effective 80000', [t4.required, t4.effective], [40000, 80000]);
const t5 = C.turnover({ deposit: 500, bonus: 500, multiplier: 20, basis: 'bonus', contribution: 1, edge: 0.04 });
eq('TO bonus-only basis 10,000', t5.required, 10000);
eq('TO break-even multiplier slots 4% (500+500)', t1.breakEvenMultiplier, 12.5);
eq('TO zero contribution infeasible', C.turnover({ deposit: 500, bonus: 500, multiplier: 20, contribution: 0, edge: 0.04 }).feasible, false);

// README / DEV.to wrapper API (same HKJC figures)
eq('settleAsianHandicap win by1 payout', C.settleAsianHandicap({ handicap: -1.25, goalDiff: 1, decimalOdds: 2, stake: 200 }).payout, 100);
eq('settleAsianHandicap win by2 payout', C.settleAsianHandicap({ handicap: -1.25, goalDiff: 2, decimalOdds: 2, stake: 200 }).payout, 400);
eq('settleAsianHandicap win by1 profit', C.settleAsianHandicap({ handicap: -1.25, goalDiff: 1, decimalOdds: 2, stake: 200 }).profit, -100);

console.log(`\n${n - fail}/${n} passed`); process.exit(fail ? 1 : 0);
