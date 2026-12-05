// Tests that pin this lesson's own numbers and the explanation for the tempting wrong answer in "your turn".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, stageText, guessAndReveal } from './util.mjs';

const count = (s, word) => (s.match(new RegExp(`\\b${word}\\b`, 'g')) || []).length;
const redOnStage = (page) => page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.getElementById('hud').outerHTML));
const greenOnStage = (page) => page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.getElementById('hud').outerHTML));

test('the football rulebook counter runs up to 197, and the next step says what plays the part of its words and rules', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'game'));
  await settle(page);
  await page.waitForTimeout(300);
  assert.match(await stageText(page), /197 rules/);
  await goTo(page, await idx(page, 'game-map'));
  await settle(page);
  await page.waitForTimeout(300);
  const t = await stageText(page);
  assert.match(t, /197 rules/);
  assert.match(t, /its words: terms, defined or not/);
  assert.match(t, /its rules: postulates/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the first dice rules cover 2, 3, 7, 11 and 12 and leave six sums out', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'sufficient', 'right');
  const t = await stageText(page);
  assert.match(t, /Rule 1: on a sum of 7 or 11, you win\./);
  assert.match(t, /Rule 2: on a sum of 2, 3 or 12, you lose\./);
  const strip = t.replace(/Rule \d[^\n]*/g, '');
  assert.equal(count(strip, 'win'), 2, 'win under 7 and 11');
  assert.equal(count(strip, 'lose'), 3, 'lose under 2, 3 and 12');
  assert.equal((t.match(/\?/g) || []).length, 6, 'six uncovered sums');
  for (let s = 2; s <= 12; s++) assert.ok(new RegExp(`(^|\\n)${s}(\\n|$)`).test(t), `sum ${s} is on the strip`);
  assert.match(await text(page, '#caption'), /^Right\. The rules say nothing about 4, 5, 6, 8, 9 or 10 \(the blue \?\)\./);
  assert.equal(await greenOnStage(page), true, 'a check mark for the right tap');
  await ctx.close();
});

test('tapping a covered sum says the six missing sums, and shows no red', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'sufficient', 'wrong');
  const c = await text(page, '#caption');
  assert.match(c, /^That one is covered\. But 4, 5, 6, 8, 9 and 10 aren’t \(the blue \?\)\./);
  assert.equal(await redOnStage(page), false, 'red appears only on the your-turn beat');
  assert.equal(await greenOnStage(page), false, 'no check for a wrong tap');
  assert.equal((await stageText(page).then((t) => t.match(/\?/g) || [])).length, 6);
  await ctx.close();
});

test('the second dice rules make all six doubles win and lose at once', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'consistent', 'right');
  const t = await stageText(page);
  assert.match(t, /Rule 1: on a double, you win\./);
  assert.match(t, /Rule 2: on an even sum, you lose\./);
  assert.match(t, /Rule 3: on an odd sum, roll again\./);
  // 36 throws: 6 doubles say win and lose, 12 other even sums lose, 18 odd sums throw again
  assert.equal(count(t.replace(/Rule \d[^\n]*/g, ''), 'win'), 6);
  assert.equal(count(t.replace(/Rule \d[^\n]*/g, ''), 'lose'), 18);
  assert.equal(count(t.replace(/Rule \d[^\n]*/g, ''), 'again'), 18);
  assert.match(await text(page, '#caption'), /^Right\. A double always has an even sum/);
  await ctx.close();
});

test('picking a roll that is not a double points the learner at the doubles', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'consistent', 'wrong');
  const c = await text(page, '#caption');
  assert.match(c, /^That roll gets one clear answer\./);
  assert.match(c, /double/);
  assert.match(c, /even/);
  assert.equal(await greenOnStage(page), false);
  await ctx.close();
});

test('the card sort ends in the theorem the two postulates prove, whichever way it was sorted', async () => {
  for (const kind of ['right', 'wrong']) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await guessAndReveal(page, 'card-terms', kind, 2500);
    assert.match(await text(page, '#caption'), kind === 'right' ? /^Two definitions name things: a finance charge and a supercheck\./ : /^Blue shows the right bins; yellow tags are your picks\./);
    assert.ok(await page.locator('[data-tag]').count() >= 4, `${kind}: the learner's tags stay after the reveal`);
    // the next step chains the two postulates into the theorem, above the sort
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.beatId === 'card-theorem' && document.body.dataset.mode === 'done', null, { timeout: 60000 });
    await page.waitForTimeout(1500);
    const t = await stageText(page);
    assert.match(t, /If you go over your limit, the fee is added to your new balance\./, `${kind}: theorem`);
    assert.match(t, /Theorem: If you go over your limit/, `${kind}: the gold box is labeled`);
    assert.match(t, /Postulate: If your balance goes past your credit limit, you are charged a fee\./);
    assert.equal(await page.locator('[data-tag]').count(), 0, `${kind}: the sort is gone, nothing is left pending`);
    await ctx.close();
  }
});

test('your turn: the tempting answer, Miss Scarlet, gets its own explanation and a cross', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'wrong', 1500);
  const c = await text(page, '#caption');
  assert.match(c, /^Being named most proves nothing\./);
  assert.match(c, /facts 3, 1, 4 give Scarlet, a revolver, a bullet/);
  assert.match(c, /Fact 2 says none: Mustard\./);
  const t = await stageText(page);
  assert.match(t, /So Colonel Mustard did it\./);
  assert.match(t, /This contradicts fact 2/);
  assert.match(t, /Suppose Colonel Mustard didn’t do it\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: a red cross for a wrong answer only, a green check for the right one', async () => {
  const wrong = await open(LAPTOP, '?mode=learn');
  await goTo(wrong.page, await idx(wrong.page, 'your-turn'));
  await wrong.page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await wrong.page.click('[data-opt="scarlet"]');
  await wrong.page.evaluate(() => document.getElementById('next').click());
  await wrong.page.waitForTimeout(1800); // the cross is drawn with the reveal, before the options leave
  assert.equal(await redOnStage(wrong.page), true, 'a cross beside the wrong pick');
  await wrong.ctx.close();

  const right = await open(LAPTOP, '?mode=learn');
  await goTo(right.page, await idx(right.page, 'your-turn'));
  await right.page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await right.page.click('[data-opt="mustard"]');
  await right.page.evaluate(() => document.getElementById('next').click());
  await right.page.waitForTimeout(1800);
  assert.equal(await redOnStage(right.page), false, 'no cross for the right pick');
  assert.equal(await greenOnStage(right.page), true, 'a check for the right pick');
  assert.match(await text(right.page, '#caption'), /^Right\. Suppose he didn’t/);
  await right.ctx.close();
});

test('your turn: “We can’t tell” is told the facts do decide it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'unknown', 500);
  assert.match(await text(page, '#caption'), /^The facts do decide it\./);
  await ctx.close();
});

test('the four facts and the chain use the same story on a phone', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  const t = await stageText(page);
  for (const f of ['No bullet was fired.', 'If it wasn’t Colonel Mustard, it was Miss Scarlet.', 'Using a revolver means a bullet was fired.']) assert.ok(t.includes(f), f);
  assert.match(t, /Someone has killed Mr\. Boddy\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the loop returns at the end: the way back fades and a block of known words holds it up', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(300);
  const t = await stageText(page);
  for (const w of ['ecology', 'cycle', 'circle', 'a word you already know']) assert.ok(t.includes(w), w);
  await ctx.close();
});

test('a takeaway step, just before the teaser, states on screen what to keep', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const k = ids.indexOf('takeaway');
  assert.ok(k > ids.indexOf('resolve'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[k + 1], 'teaser', 'the teaser follows the takeaway');
  await goTo(page, k);
  await settle(page);
  await page.waitForTimeout(300);
  const t = await stageText(page);
  for (const w of ['undefined terms', 'postulates', 'deductive system', 'good postulates', 'sufficient', 'consistent', 'Theorems are proved']) assert.ok(t.includes(w), `the takeaway says ${w}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the grid step explains one square before the learner taps', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'grid'));
  await settle(page);
  await page.waitForTimeout(300);
  const t = await stageText(page);
  assert.match(t, /down: first die · across: second die/);
  assert.equal((t.replace(/Rule \d[^\n]*/g, '').match(/\bagain\b/g) || []).length, 1, 'one example square reads again');
  assert.equal(await page.locator('[data-cell]').count(), 0, 'nothing to tap yet');
  await ctx.close();
});

test('the opening loop really is circular: the last entry uses a word already looked up', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'loop'));
  await settle(page);
  await page.waitForTimeout(6500);
  const t = await stageText(page);
  assert.match(t, /a round cycle/);
  assert.match(t, /a circle of repeating events/);
  await ctx.close();
});

test('the opening quote comes back before the takeaway, matched to the two parts it describes', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('quote-again'), ids.indexOf('takeaway') - 1);
  await goTo(page, await idx(page, 'quote-again'));
  await settle(page);
  await page.waitForTimeout(3500);
  const t = await stageText(page);
  assert.match(t, /we never know what we are talking about/);
  assert.match(t, /undefined terms: never defined/);
  assert.match(t, /postulates: never proved/);
  await ctx.close();
});

test('the Boddy puzzle gets a hint before it asks, and its marks are explained afterwards', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn })));
  const at = (id) => beats.findIndex((b) => b.id === id);
  assert.ok(at('boddy') < at('boddy-hint') && at('boddy-hint') < at('your-turn') && at('your-turn') < at('boddy-marks') && at('boddy-marks') < at('boddy-system'));
  assert.match(beats[at('boddy-hint')].learn, /indirect proof/);
  assert.match(beats[at('boddy-marks')].learn, /periwinkle/);
  assert.match(beats[at('boddy-marks')].learn, /zigzag/);
  await ctx.close();
});

test('a changed postulate gives a changed result, shown with the dice rule', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'swap-dice'));
  await settle(page);
  await page.waitForTimeout(5000);
  const t = await stageText(page);
  assert.match(t, /Rule 1: on a sum of 7 or 12, you win\./);
  assert.match(t, /So the roll 6 and 6 wins\./);
  await ctx.close();
});

test('the grid shows each square’s sum before the tap, and the new rules are said to cover every roll', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'grid-cover'));
  await settle(page);
  await page.waitForTimeout(1500);
  const t = await stageText(page);
  assert.match(t, /(^|\n)12(\n|$)/, 'the 6 + 6 square shows its sum');
  const learn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'grid-cover').guide.learn);
  assert.match(learn, /sufficient/);
  await ctx.close();
});
