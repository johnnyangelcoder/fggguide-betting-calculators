/* qpl-calc.js - 位置Q計算機 for 96fggguide.com (/tools/quinella-place-calculator/). No dependencies.
   Rules (HKJC local pools / Racing Rules ch.3): pick 2 horses, both must finish in the first 3, any order;
   each race has 3 winning combinations (1st+2nd, 1st+3rd, 2nd+3rd); dividends are declared per HK$10 unit. */
(function (root) {
  'use strict';

  function round2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }
  function parseHorses(str) {
    var out = [], seen = {};
    String(str || '').split(/[^0-9]+/).forEach(function (t) {
      if (!t) return;
      var n = parseInt(t, 10);
      if (n >= 1 && n <= 99 && !seen[n]) { seen[n] = 1; out.push(n); }
    });
    return out;
  }
  function pairKey(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
  // mode: 'single' | 'multi' | 'banker'. Returns the list of [a, b] pairs bought.
  function buildPairs(mode, horses, banker) {
    var pairs = [], i, j;
    if (mode === 'banker') {
      horses.forEach(function (h) { if (h !== banker) pairs.push([banker, h]); });
      return pairs;
    }
    if (mode === 'single') return horses.length === 2 ? [[horses[0], horses[1]]] : [];
    for (i = 0; i < horses.length; i++) for (j = i + 1; j < horses.length; j++) pairs.push([horses[i], horses[j]]);
    return pairs;
  }
  // result: [first, second, third]; div: {d12, d13, d23} dividends per HK$10; stake: HK$ per bet (combination).
  function qpl(mode, horses, banker, stake, result, div) {
    var pairs = buildPairs(mode, horses, banker);
    var win = {};
    win[pairKey(result[0], result[1])] = { label: '第 1＋2 名', d: div.d12 };
    win[pairKey(result[0], result[2])] = { label: '第 1＋3 名', d: div.d13 };
    win[pairKey(result[1], result[2])] = { label: '第 2＋3 名', d: div.d23 };
    var hits = [], ret = 0;
    pairs.forEach(function (p) {
      var w = win[pairKey(p[0], p[1])];
      if (w) {
        var v = w.d / 10 * stake;
        ret += v;
        hits.push({ pair: pairKey(p[0], p[1]), label: w.label, d: w.d, ret: round2(v) });
      }
    });
    var bets = pairs.length, cost = bets * stake;
    var maxHits = mode === 'single' ? Math.min(1, bets) : (mode === 'banker' ? Math.min(2, bets) : Math.min(3, bets));
    return { bets: bets, cost: round2(cost), hits: hits, ret: round2(ret), net: round2(ret - cost), maxHits: maxHits,
             breakEven1: bets ? round2(cost / stake * 10) : NaN };
  }

  var api = { round2: round2, parseHorses: parseHorses, buildPairs: buildPairs, qpl: qpl };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.FggQpl = api;
})(typeof window !== 'undefined' ? window : this);




















































