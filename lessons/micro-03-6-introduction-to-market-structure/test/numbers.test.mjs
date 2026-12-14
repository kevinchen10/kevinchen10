import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MICRO = require('../../shared/src/micro.js');
const FIG = require('../src/figures.js');

test('four-firm concentration ratio: 25 + 20 + 15 + 10 = 70', () => {
  assert.deepEqual(FIG.TOP4, [25, 20, 15, 10]);
  assert.equal(FIG.CR4, 70);
  assert.equal(FIG.cr(FIG.TOP4, 1), 25);
});
test('eight-firm ratio: 70 + 9 + 8 + 6 + 2 = 95', () => {
  assert.deepEqual(FIG.NEXT4, [9, 8, 6, 2]);
  assert.equal(FIG.CR8, 95);
});
test('HHI: 60^2 + 25^2 + 15^2 = 3,600 + 625 + 225 = 4,450, shares sum to 100', () => {
  assert.equal(FIG.HHI_SHARES.reduce((a, b) => a + b, 0), 100);
  assert.deepEqual(FIG.squares(FIG.HHI_SHARES), [3600, 625, 225]);
  assert.equal(FIG.HHI, 4450);
  assert.equal(MICRO.fmt(FIG.HHI, { kind: 'int' }), '4,450');
});
test('the wrong options of the two measures are the classic slips', () => {
  assert.equal(FIG.HHI_SHARES.reduce((a, b) => a + b, 0), 100);      // shares added unsquared
  assert.equal(FIG.squares(FIG.HHI_SHARES)[0], 3600);                // the biggest share squared alone
  assert.equal(FIG.TOP4[0], 25);                                     // the biggest firm alone
});
test('the sorts: every card has a bin and each bin is used', () => {
  assert.deepEqual(Object.values(FIG.SORT1_KEY).sort(), ['few', 'few', 'many', 'many', 'one', 'one']);
  assert.deepEqual(FIG.SORT2_KEY, { wheat2: 'same', tomato: 'same', food2: 'diff', station: 'diff', hotel: 'diff' });
});
test('the grid: four market types, one cell not applicable', () => {
  assert.equal(Object.keys(FIG.CELLS).length, 6);
  assert.equal(Object.values(FIG.CELLS).filter((v) => v === 'not applicable').length, 1);
  assert.equal(new Set(Object.values(FIG.CELLS).filter((v) => v !== 'not applicable')).size, 4);
});
