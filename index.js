'use strict';

var core = require('./calc-core.js');

/**
 * Settle one Asian-handicap selection using the same rule as the live
 * 96fggguide.com calculator (quarter lines split the stake in half).
 *
 * This is a convenience wrapper around ahSettle, matching the usage
 * example in the repository README.
 *
 * @param {object} opts
 * @param {number} opts.handicap Line on the team you backed, e.g. -0.75 or -1.25
 * @param {number} opts.goalDiff Your team’s goals minus the opponent’s goals
 * @param {number} opts.decimalOdds e.g. 2.00
 * @param {number} opts.stake e.g. 200
 * @returns {{parts: number[], payout: number, profit: number, label: string, win: number, push: number, lose: number}}
 */
function settleAsianHandicap(opts) {
  var r = core.ahSettle(opts.handicap, opts.goalDiff, opts.stake, opts.decimalOdds);
  return {
    parts: r.parts,
    payout: r.payout,
    profit: r.net,
    label: r.label,
    win: r.win,
    push: r.push,
    lose: r.lose
  };
}

module.exports = Object.assign({ settleAsianHandicap: settleAsianHandicap }, core);
