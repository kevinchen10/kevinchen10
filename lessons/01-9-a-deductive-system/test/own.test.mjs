// Tests that pin this lesson's own numbers and the explanation for the tempting wrong answer in "your turn".
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, stageText, guessAndReveal } from './util.mjs';

const count = (s, word) => (s.match(new RegExp(`\\b${word}\\b`, 'g')) || []).length;
const redOnStage = (page) => page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.getElementById('hud').outerHTML));
const greenOnStage = (page) => page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.getElementById('hud').outerHTML));

test('the football rulebook counter runs up to 197, and the next step maps terms and rules', async () => {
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
  assert.match(t, /terms → definitions/);
  assert.match(t, /rules → postulates/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the first dice rules cover 2, 3, 7, 11 and 12 and leave six sums out', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'sufficient', 'right');
  const t = await stageText(page);
  assert.match(t, /Rule 1: a sum of 7 or 11 wins\./);
  assert.match(t, /Rule 2: a sum of 2, 3 or 12 loses\./);
  assert.equal(count(t, 'win'), 2, 'win under 7 and 11');
  assert.equal(count(t, 'lose'), 3, 'lose under 2, 3 and 12');
  assert.equal((t.match(/\?/g) || []).length, 6, 'six uncovered sums');
  for (let s = 2; s <= 12; s++) assert.ok(new RegExp(`(^|\\n)${s}(\\n|$)`).test(t), `sum ${s} is on the strip`);
  assert.match(await text(page, '#caption'), /^Right\. The rules say nothing about 4, 5, 6, 8, 9 or 10\./);
  assert.equal(await greenOnStage(page), true, 'a check mark for the right tap');
  await ctx.close();
});

test('tapping a covered sum says the six missing sums, and shows no red', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'sufficient', 'wrong');
  const c = await text(page, '#caption');
  assert.match(c, /^That one is covered\. But 4, 5, 6, 8, 9 and 10 aren’t\./);
  assert.equal(await redOnStage(page), false, 'red appears only on the your-turn beat');
  assert.equal(await greenOnStage(page), false, 'no check for a wrong tap');
  assert.equal((await stageText(page).then((t) => t.match(/\?/g) || [])).length, 6);
  await ctx.close();
});

test('the second dice rules make all six doubles win and lose at once', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'consistent', 'right');
  const t = await stageText(page);
  assert.match(t, /Rule 1: doubles win\./);
  assert.match(t, /Rule 2: an even sum loses\./);
  assert.match(t, /Rule 3: an odd sum throws again\./);
  // 36 throws: 6 doubles say win and lose, 12 other even sums lose, 18 odd sums throw again
  assert.equal(count(t.replace(/Rule \d[^\n]*/g, ''), 'win'), 6);
  assert.equal(count(t.replace(/Rule \d[^\n]*/g, ''), 'lose'), 18);
  assert.equal(count(t.replace(/Rule \d[^\n]*/g, ''), 'again'), 18);
  assert.match(await text(page, '#caption'), /^Right\. A double always has an even sum/);
  await ctx.close();
});

test('tapping a throw that is not a double points the learner at the doubles', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'consistent', 'wrong');
  const c = await text(page, '#caption');
  assert.match(c, /^That throw gets one clear answer\./);
  assert.match(c, /double/);
  assert.match(c, /even/);
  assert.equal(await greenOnStage(page), false);
  await ctx.close();
});

test('the card sort ends in the theorem the two postulates prove, whichever way it was sorted', async () => {
  for (const kind of ['right', 'wrong']) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await guessAndReveal(page, 'card-terms', kind, 2500);
    assert.match(await text(page, '#caption'), kind === 'right' ? /^Two definitions name things: a finance charge and a supercheck\./ : /^Blue shows the right bins\./);
    assert.ok(await page.locator('[data-tag]').count() >= 4, `${kind}: the learner's tags stay after the reveal`);
    // the next step chains the two postulates into the theorem, above the sort
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.beatId === 'card-theorem' && document.body.dataset.mode === 'done', null, { timeout: 60000 });
    await page.waitForTimeout(1500);
    const t = await stageText(page);
    assert.match(t, /If you go over your limit, the fee is added to your new balance\./, `${kind}: theorem`);
    assert.match(t, /finance charge/);
    assert.match(t, /supercheck/);
    assert.match(t, /If your balance goes past your credit limit, you are charged a fee\./);
    assert.ok(await page.locator('[data-tag]').count() >= 4, `${kind}: the learner's tags stay beside the theorem`);
    await ctx.close();
  }
});

test('your turn: the tempting answer, Miss Scarlet, gets its own explanation and a cross', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'wrong', 1500);
  const c = await text(page, '#caption');
  assert.match(c, /^She’s named more often than anyone, which tempts you\./);
  assert.match(c, /if Scarlet did it, a bullet was fired, and none was/);
  assert.match(c, /So it was Mustard\./);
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
  for (const w of ['ecology', 'cycle', 'circle', 'words we already know']) assert.ok(t.includes(w), w);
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
  for (const w of ['undefined terms', 'postulates', 'deductive system', 'sufficient', 'consistent', 'Theorems are proved']) assert.ok(t.includes(w), `the takeaway says ${w}`);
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
