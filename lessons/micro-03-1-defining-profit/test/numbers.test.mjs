// The lesson's own numbers, checked in Node through the kit's pure helpers: a year of college, the small restaurant's two
// cases and the zero case, the T-shirt seller.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MICRO = require('../../shared/src/micro.js');
const FIG = require('../src/figures.js');
const N = FIG.N, C = FIG.calc;
const $ = (v, o) => MICRO.fmt(v, o);

test('a year of college: $19,500 of bills, $35,000 of pay given up, $54,500 in all', () => {
  assert.deepEqual(N.college.bills.map((b) => b.amount), [17000, 1000, 1500]);
  assert.equal($(C.collegeExplicit()), '$19,500');
  assert.equal($(N.college.salary), '$35,000');
  assert.equal($(C.collegeTotal()), '$54,500');
  assert.ok(N.college.salary > C.collegeExplicit(), 'the implicit part is the larger one');
});

test('the restaurant: $40,000 first thought, $35,000 accounting profit', () => {
  assert.equal($(N.cafe.revenue - N.cafe.explicit), '$40,000');
  assert.equal($(C.acct()), '$35,000');
  assert.equal(C.acct(), N.cafe.revenue - N.cafe.explicit - N.cafe.dep);
});

test('economic profit: −$2,000 at $34,000, $0 at $32,000, $2,000 at $30,000; implicit costs $37,000', () => {
  assert.equal($(C.implicit(34000)), '$37,000');
  assert.equal($(C.econ(34000)), '−$2,000');
  assert.equal($(C.econ(32000)), '$0');
  assert.equal($(C.econ(30000)), '$2,000');
  assert.equal($(C.implicit(33000 + 0)), '$36,000');
  assert.equal($(C.implicit(30000)), '$33,000');
  assert.equal(C.acct() - C.implicit(30000), 2000);
  // each $1,000 off the chef pay raises economic profit by $1,000, so the sweep passes $0 at $32,000
  for (const chef of [34000, 33000, 32000, 31000, 30000]) assert.equal(C.econ(chef), 35000 - 3000 - chef);
  assert.equal($(C.econ(34000), { sign: true }), '−$2,000');
  assert.equal($(C.econ(30000), { sign: true }), '+$2,000');
});

test('the wrong options of the profit guesses are the mistakes they claim to be', () => {
  assert.equal(N.cafe.revenue - N.cafe.explicit, 40000);              // leaves out depreciation
  assert.equal(N.cafe.revenue - N.cafe.explicit + N.cafe.dep, 45000); // adds the wear instead of taking it off
  assert.equal(C.acct() - N.cafe.chef1, 1000);                        // takes off the chef pay but not the interest
  assert.equal(C.econ(34000) + 4000, 2000);                           // case 2 rises by $4,000
  assert.equal(C.acct() - 3000 - 30000 + 4000, 6000);                 // raised from the wrong starting point
});

test('the T-shirt seller: revenue $1,000, accounting profit $500, $16 of time, economic profit $484', () => {
  assert.equal($(C.shirtRevenue()), '$1,000');
  assert.equal($(C.shirtCost()), '$500');
  assert.equal($(C.shirtAcct()), '$500');
  assert.equal($(C.shirtTime()), '$16');
  assert.equal($(C.shirtEcon()), '$484');
  const opts = FIG.N.shirtOptions;
  assert.deepEqual(opts.c, [500, 484]);
  assert.deepEqual(opts.e, [500, 500]);
  assert.deepEqual(opts.a, [1000, 500]);
  assert.deepEqual(opts.d, [484, 500]);
});

test('the college bills and the sort key', () => {
  assert.deepEqual(N.sortKey, { food: 'explicit', wages: 'explicit', rent: 'explicit', interest: 'implicit', chef: 'implicit' });
  assert.equal(N.cafe.interest, 3000);
  assert.ok(Math.abs(N.cafe.interest / 50000 - 0.06) < 1e-12);
});

test('money in a caption: every amount becomes its own formula, so dollar signs never pair', () => {
  assert.equal(FIG.money('Right: $100,000 − $60,000 = −$2,000.'), 'Right: $\\char36 100{,}000$ − $\\char36 60{,}000$ = $−\\char36 2{,}000$.');
  assert.equal(FIG.money('no amounts here'), 'no amounts here');
  assert.equal(FIG.money('$16'), '$\\char36 16$');
});
