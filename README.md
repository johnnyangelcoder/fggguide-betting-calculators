# fggguide-betting-calculators

Vanilla JavaScript helpers that settle football Asian handicap and over/under bets, including quarter lines (split stakes). The same logic powers the free in-browser tools on 96FGG Guide.

This repository is for settlement maths. It does not take bets, store your stake inputs on a server, or give tips.

18+. Some operators require 21+. Follow the stricter age limit and the law where you live.

## What it does

* Asian handicap lines from whole, half and quarter values (for example −0.75 / 半一, −1.25 / 一／球半).
* Over/under totals with the same quarter-line split.
* Results: full win, half win, push, half loss, full loss, plus payout and net profit.
* Odds can be entered as European decimal or converted from Hong Kong odds (decimal = hongKong + 1).

* Quinella place (位置Q) pools: bet count for single, multiple and banker (膽拖) tickets, cost, returns per HK$10 dividend and break-even (see quinella-place/quinella-place.js).
## Published test case

Hong Kong Jockey Club published example: stake HK$200 on [−1/−1.5] (line −1.25) at decimal odds 2.00.

* Win by 1: payout HK$100 (half loss, half refund).
* Win by 2: payout HK$400 (both halves win, stake included).

The unit tests in this repo check those two figures.

## Live demo

* Asian handicap calculator
* Over/under calculator
* Bonus-turnover calculator
* Worked HKD simulations

* Quinella place (位置Q) calculator
The demos run in your browser and do not require an account.

## Usage

See the source and tests in this repository. A minimal Asian handicap helper is:

```js
settleAsianHandicap({
  handicap: -1.25,
  goalDiff: 1,
  decimalOdds: 2,
  stake: 200,
});
// => payout 100
```

In-play markets may settle on the official full-time score or only on goals scored after the bet. Feed in the goal difference that matches the rule on the bet slip.

## About the guide

96FGG Guide is a Traditional Chinese educational site for Hong Kong readers. It is not a bookmaker and does not process deposits or withdrawals. Some pages on that website include affiliate links to 96fgg.com; this repository does not. 96FGG is not a Hong Kong-licensed bookmaker, and the guide has not independently verified any licence.

## Licence

MIT — see [LICENSE](LICENSE).

## 中文簡介（香港用語）

呢個儲存庫係足球亞洲讓球同入球大細嘅結算函式，包括四分一盤（注碼拆成兩半）。真人測試用咗香港賽馬會公佈嘅例子：HK$200 買 [−1/−1.5]、歐洲盤 2.00，贏 1 球派彩 HK$100，贏 2 球派彩 HK$400。免費示範：https://96fggguide.com/tools/asian-handicap-calculator/ 。呢度只講數學，唔收注，亦唔係投注建議。18+。

新增位置Q計算機（注數、成本、派彩同回本）：https://96fggguide.com/tools/quinella-place-calculator/ 。
