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
  assert.match(t, /what its terms mean: like definitions/);
  assert.match(t, /its rules: like postulates/);
  assert.doesNotMatch(t, /touchdown|\bball\b/, 'only what the section says: terms and rules');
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

test('the words tree is built from the agreement’s two definitions, and its bottom words are the undefined terms', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'undefined'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = await stageText(page);
  assert.match(t, /A “transaction finance charge” is a charge you pay each time a new advance goes onto your account\./);
  assert.match(t, /A “supercheck” is a special check you can write against your credit-card account\./);
  for (const w of ['transaction finance charge', 'supercheck', 'charge', 'advance', 'account', 'check', 'undefined terms']) assert.ok(t.includes(w), w);
  assert.doesNotMatch(t, /\bmoney\b/, 'no words the agreement does not use');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('a definition and a postulate are the agreement’s first and last sentences', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'card-kinds'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = await stageText(page);
  assert.match(t, /transaction finance charge/);
  assert.match(t, /If your card goes missing or is stolen, you agree to report it right away\./);
  assert.doesNotMatch(t, /balance/, 'no invented definition of balance');
  await ctx.close();
});

test('two postulates of the agreement chain into a theorem whose words fly in from them', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'card-link'));
  await settle(page);
  await page.waitForTimeout(500);
  let t = await stageText(page);
  assert.match(t, /If you go past your credit limit, you are charged a fee\./);
  assert.match(t, /If a fee is charged to you, it is added to your new balance\./);
  assert.doesNotMatch(t, /If you go past your credit limit, the fee/, 'the theorem is not on screen before the question');
  await goTo(page, await idx(page, 'card-theorem'));
  await settle(page);
  await page.waitForTimeout(500);
  t = await stageText(page);
  assert.match(t, /If you go past your credit limit, the fee is added to your new balance\./);
  assert.match(t, /(^|\n)theorem(\n|$)/);
  assert.match(t, /(^|\n)postulates(\n|$)/);
  // the caption names the theorem in gold, like its frame
  const tint = await page.evaluate(() => [...document.querySelectorAll('#caption .tint')].map((e) => [e.textContent, getComputedStyle(e).color]));
  assert.deepEqual(tint, [['theorem', 'rgb(240, 172, 95)']]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('no caption or direction tints more than three names, and none is green or red', async () => {
  const problems = [];
  for (const mode of ['learn', 'teach']) {
    const { ctx, page, errors } = await open(LAPTOP, `?mode=${mode}`);
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      const tints = await page.evaluate(() => [...document.querySelectorAll('#caption .tint, #direction .tint')].map((e) => getComputedStyle(e).color));
      const id = await page.evaluate(() => document.body.dataset.beatId);
      if (tints.length > 3) problems.push(`${mode} ${id}: ${tints.length} tints`);
      for (const c of tints) if (/rgb\(252, 98, 85\)|rgb\(131, 193, 103\)/.test(c)) problems.push(`${mode} ${id}: ${c}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  assert.deepEqual(problems, []);
});

test('your turn: the tempting answer, Miss Scarlet, gets its own explanation and a cross', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'wrong', 1500);
  const c = await text(page, '#caption');
  assert.match(c, /^She is named most, which tempts you\./);
  assert.match(c, /a revolver was used and a bullet fired \(facts 1, 4\), and none was \(fact 2\)/);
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

test('the hint before the your-turn underlines nothing, so it cannot give the culprit away', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'boddy-hint'));
  await settle(page);
  await page.waitForTimeout(300);
  const periwinkle = await page.evaluate(() => /#8c93f5|rgb\(140, 147, 245\)/i.test(document.getElementById('labels').innerHTML + document.getElementById('hud').innerHTML));
  assert.equal(periwinkle, false, 'no supposition color on screen before the guess');
  await ctx.close();
});

test('on a phone the pick (yellow) and the answer (blue) stay under the proof', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'wrong', 800);
  await settle(page);
  const t = await stageText(page);
  assert.match(t, /So Colonel Mustard did it\./);
  assert.match(t, /Miss Scarlet\./);
  assert.match(t, /Colonel Mustard\./);
  // strokes that are really visible (every ancestor up to the stage at full opacity)
  const shown = (rgb) => page.evaluate((c) => {
    const hud = document.getElementById('hud');
    const seen = (e) => { for (let x = e; x && x !== hud.parentElement; x = x.parentElement) { const cs = getComputedStyle(x); if (+cs.opacity < 0.5 || cs.display === 'none' || cs.visibility === 'hidden') return false; } return true; };
    return [...hud.querySelectorAll('*')].some((e) => getComputedStyle(e).stroke === c && seen(e));
  }, rgb);
  assert.equal(await shown('rgb(255, 255, 0)'), true, 'the yellow pick stays');
  assert.equal(await shown('rgb(88, 196, 221)'), true, 'the blue answer stays');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the four facts and the chain use the same story on a phone', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  const t = await stageText(page);
  for (const f of ['No bullet was fired.', 'If it wasn’t Colonel Mustard, it was Miss Scarlet.', 'If the killer used a revolver, a bullet was fired.']) assert.ok(t.includes(f), f);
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

test('the grid steps explain one square before the learner taps', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'grid-example'));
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
  assert.ok(at('boddy') < at('boddy-stall') && at('boddy-stall') < at('boddy-hint') && at('boddy-hint') < at('your-turn') && at('your-turn') < at('boddy-marks') && at('boddy-marks') < at('boddy-system'));
  // why the obvious attempt fails comes first, then the idea as a question, and neither names the answer
  assert.match(beats[at('boddy-stall')].learn, /direct proof/);
  assert.match(beats[at('boddy-hint')].learn, /indirect proof/);
  assert.match(beats[at('boddy-hint')].learn, /\?$/);
  for (const id of ['boddy-stall', 'boddy-hint']) assert.doesNotMatch(beats[at(id)].learn, /Mustard/);
  // the stall is honest: a direct chain exists, but only with every if-then flipped; the hint follows last lesson's wording
  assert.match(beats[at('boddy-stall')].learn, /flipping to contrapositives/);
  assert.doesNotMatch(beats[at('boddy-stall')].learn, /no chain can start|plain fact/);
  assert.match(beats[at('boddy-hint')].learn, /supposes? the opposite of what you want to prove/);
  assert.match(beats[at('boddy-marks')].learn, /periwinkle/);
  assert.match(beats[at('boddy-marks')].learn, /zigzag/);
  await ctx.close();
});

test('a changed rule gives a changed game, shown with football’s rulebook, and the dice keep their own rules', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'swap-game'));
  await settle(page);
  await page.waitForTimeout(800);
  const t = await stageText(page);
  assert.match(t, /one rule changed/);
  assert.match(t, /a somewhat different game/);
  const src = await page.evaluate(() => window.LESSON.beats.map((b) => JSON.stringify(b.guide)).join(' '));
  assert.doesNotMatch(src, /7 or 9/, 'no invented dice rule');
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
  assert.match(learn, /36/);
  // after the ring has visited every roll, it is gone and all three rules are at full strength again
  const ops = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => /^Rule \d/.test(e.textContent.trim())).map((e) => getComputedStyle(e).opacity));
  assert.deepEqual(ops, ['1', '1', '1']);
  await ctx.close();
});
