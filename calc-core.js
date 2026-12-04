/* calc-core.js - pure calculator logic for 96fggguide.com tools. No dependencies. */
(function (root) {
  'use strict';

  function round2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }

  // Convert user-entered odds to decimal (歐洲盤). fmt: 'dec' | 'hk'
  function toDecimal(odds, fmt) {
    var o = Number(odds);
    if (!isFinite(o) || o <= 0) return NaN;
    return fmt === 'hk' ? o + 1 : o;
  }

  // Quarter lines (x.25 / x.75) split the stake equally over the two adjacent half/whole lines.
  function splitLine(line) {
    var q = Math.abs(line * 4);
    var isQuarter = Math.abs(q - Math.round(q)) < 1e-9 && Math.round(q) % 2 === 1;
    return isQuarter ? [line - 0.25, line + 0.25] : [line];
  }

  function describe(win, push, lose) {
    if (win === 1) return '全贏';
    if (lose === 1) return '全輸';
    if (push === 1) return '走盤（退回本金）';
    if (win > 0 && push > 0) return '贏一半';
    if (lose > 0 && push > 0) return '輸一半';
    return '';
  }

  // Generic settlement. outcomes: array of 'W' | 'P' | 'L', one per sub-line (equal stake split).
  function settleParts(outcomes, stake, dec) {
    var n = outcomes.length, share = stake / n, win = 0, push = 0, lose = 0, net = 0;
    for (var i = 0; i < n; i++) {
      if (outcomes[i] === 'W') { win += 1 / n; net += share * (dec - 1); }
      else if (outcomes[i] === 'P') { push += 1 / n; }
      else { lose += 1 / n; net -= share; }
    }
    return {
      win: win, push: push, lose: lose,
      label: describe(win, push, lose),
      net: round2(net),
      payout: round2(stake + net) // total returned to you, stake included
    };
  }

  // Asian handicap. line = handicap applied to the team you bet on (e.g. -0.75, +0.25).
  // diff = goals(your team) - goals(opponent), full-time result.
  function ahSettle(line, diff, stake, dec) {
    var parts = splitLine(line);
    var outcomes = parts.map(function (h) {
      var d = diff + h;
      return d > 1e-9 ? 'W' : (d < -1e-9 ? 'L' : 'P');
    });
    var r = settleParts(outcomes, stake, dec);
    r.parts = parts;
    return r;
  }

  // Over / under. side: 'over' | 'under'. total = total goals in regulation time.
  function ouSettle(line, side, total, stake, dec) {
    var parts = splitLine(line);
    var outcomes = parts.map(function (h) {
      if (total === h) return 'P';
      var over = total > h;
      return (side === 'over') === over ? 'W' : 'L';
    });
    var r = settleParts(outcomes, stake, dec);
    r.parts = parts;
    return r;
  }

  // Two-way market margin (overround) from the two decimal odds. Returns fractions.
  function margin(dec1, dec2) {
    if (!(dec1 > 0) || !(dec2 > 0)) return null;
    var p1 = 1 / dec1, p2 = 1 / dec2, sum = p1 + p2;
    return { overround: sum - 1, edge: (sum - 1) / sum, fair1: p1 / sum, fair2: p2 / sum, implied1: p1, implied2: p2 };
  }

  // Bonus turnover.
  // basis: 'dep_bonus' | 'bonus' | 'deposit'. contribution & edge as fractions (0..1).
  function turnover(o) {
    var D = Number(o.deposit) || 0, B = Number(o.bonus) || 0, M = Number(o.multiplier) || 0;
    var c = Number(o.contribution), e = Number(o.edge), bet = Number(o.avgBet) || 0, rebate = Number(o.rebate) || 0;
    var base = o.basis === 'bonus' ? B : (o.basis === 'deposit' ? D : D + B);
    var required = base * M;
    var res = { base: base, required: round2(required), feasible: c > 0 };
    if (!(c > 0)) return res;
    var effective = required / c;           // real money you must stake on this game
    var cost = effective * e;               // expected long-run loss from house edge
    var rebateBack = effective * rebate;    // optional rebate income
    var ev = B - cost + rebateBack;         // expected result of taking the bonus (approx.)
    res.effective = round2(effective);
    res.cost = round2(cost);
    res.rebate = round2(rebateBack);
    res.ev = round2(ev);
    res.bets = bet > 0 ? Math.ceil(effective / bet) : null;
    // largest multiplier where expected value is still >= 0 (deposit+bonus basis uses same base)
    var perMult = base * e / c - base * rebate / c;
    res.breakEvenMultiplier = perMult > 0 ? round2(B / perMult) : null;
    res.baseWithdrawal = round2(D); // basic terms: total bets must exceed 100% of deposit
    return res;
  }

  var api = { round2: round2, toDecimal: toDecimal, splitLine: splitLine, ahSettle: ahSettle, ouSettle: ouSettle, margin: margin, turnover: turnover };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FggCalc = api;
})(typeof window !== 'undefined' ? window : this);
