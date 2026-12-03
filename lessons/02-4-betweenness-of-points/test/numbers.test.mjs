import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal, toScreen } from './util.mjs';

const GUESS = ['between-guess', 'no-between', 'detour', 'other-way', 'proof', 'your-turn'];
const BOOK = /jacobs|harold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
const IDS = ['quote', 'upside-down', 'between-guess', 'no-between', 'detour', 'ruler-abc', 'other-way', 'sum', 'proof', 'confess', 'your-turn', 'resolve', 'teaser'];

// ---- the numbers of this lesson

test('the map: six cities are named, and the first guess is a tap on a city', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'upside-down'));
  await settle(page);
  await page.waitForTimeout(800);
  const t = await stageText(page);
  for (const s of ['San Francisco', 'Las Vegas', 'Santa Fe', 'St. Louis', 'Minneapolis', 'Denver', 'N']) assert.ok(t.includes(s), `${s} is on the map`);
  await guessAndReveal(page, 'between-guess', 'right');
  assert.match(await text(page, '#caption'), /^Las Vegas\. The three cities lie almost on one line/);
  await ctx.close();
});

test('between-guess: a wrong tap gets the same city named and its own wording', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'between-guess', 'wrong');
  assert.match(await text(page, '#caption'), /^Las Vegas\. The three lie almost on one line, and Las Vegas is the one in the middle/);
  await ctx.close();
});

test('no-between: the four boxes; "none" is right, and a city pick is told each city sits off the line', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'no-between'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  const boxes = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.getAttribute('data-opt')));
  assert.deepEqual(boxes, ['stl', 'min', 'den', 'none']);
  await ctx.close();
  const a = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(a.page, 'no-between', 'right');
  assert.match(await text(a.page, '#caption'), /^Right\. These three don’t lie on one line/);
  await a.ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(b.page, 'no-between', 'wrong');
  assert.match(await text(b.page, '#caption'), /^None of them\. These three don’t lie on one line: each sits well off/);
  await b.ctx.close();
});

test('detour: 923 direct, 417 and 516 by way of Las Vegas, 933 against 923; then 466 + 698 = 1,164 against 795', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'detour'));
  await settle(page);
  assert.match(await stageText(page), /923/);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.getAttribute('data-opt')));
  assert.deepEqual(boxes, ['d10', 'd100', 'd500']);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(b.page, 'detour', 'wrong', 6000);
  assert.match(await text(b.page, '#caption'), /^Only about 10: 417 \+ 516 = 933 against 923/);
  assert.match(await text(b.page, '#caption'), /Minneapolis, off it, costs 369/);
  const t = norm(await stageText(b.page));
  assert.ok(t.includes('466+698=1,164'), 'the second trip sum');
  assert.ok(t.includes('795'), 'the direct distance of the second trip');
  assert.ok(t.includes('(+369)'), 'the extra of the second trip');
  await b.ctx.close();
  const a = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(a.page, 'detour', 'right', 2500);
  assert.match(await text(a.page, '#caption'), /^About 10: 417 \+ 516 = 933, just over 923/);
  await a.ctx.close();
});

test('ruler-abc: A, B, C read 4, 5, 7; 4 < 5 < 7 and the definition are written', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'ruler-abc'));
  await settle(page);
  await page.waitForFunction(() => /iff/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  const teal = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => getComputedStyle(e).color === 'rgb(92, 208, 179)').map((e) => e.textContent.trim()));
  for (const s of ['4', '5', '7']) assert.ok(teal.includes(s), `${s} glows teal`);
  const t = norm(await stageText(page));
  assert.match(t, /4<5<7/);
  assert.match(t, /A-B-C/);
  assert.match(t, /iff/);
  assert.match(t, /a<b<c/);
  assert.match(t, /a>b>c/);
  await ctx.close();
});

test('other-way: the flipped ruler reads 7, 6, 4 and 7 > 6 > 4 is written under 4 < 5 < 7', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'other-way', 'right', 2500);
  assert.match(await text(page, '#caption'), /^Yes\. The points didn’t move, only the ruler\. Now 7 > 6 > 4/);
  const t = norm(await stageText(page));
  assert.match(t, /7>6>4/);
  assert.match(t, /4<5<7/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(b.page, 'other-way', 'wrong');
  assert.match(await text(b.page, '#caption'), /^It is\. The points didn’t move/);
  await b.ctx.close();
});

test('sum: AB = 1, BC = 2, AC = 3 and AB + BC = AC, with the theorem named', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sum'));
  await settle(page);
  await page.waitForFunction(() => /Betweenness of Points Theorem/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  const t = norm(await stageText(page));
  assert.match(t, /AB\+BC=AC/);
  assert.match(t, /1\+2=3/);
  assert.match(t, /IfA-B-C,thenAB\+BC=AC/);
  const gold = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => getComputedStyle(e).color === 'rgb(240, 172, 95)').map((e) => e.textContent.trim()));
  const pink = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => getComputedStyle(e).color === 'rgb(238, 143, 198)').map((e) => e.textContent.trim()));
  assert.ok(gold.includes('1') && gold.includes('2'), 'the two parts are gold');
  assert.ok(pink.includes('3'), 'the whole is pink');
  await ctx.close();
});

test('proof: five rows, the last reason blank until the guess, then filled with Substitution (steps 3 and 4)', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'proof'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 40000 });
  const rows = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-row]')].map((e) => e.getAttribute('data-row')))]);
  assert.deepEqual(rows, ['s1', 's2', 's3', 's4', 's5']);
  assert.doesNotMatch(await stageText(page), /Substitution \(steps/);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.getAttribute('data-opt')));
  assert.deepEqual(boxes, ['subst', 'refl', 'mult']);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(b.page, 'proof', 'wrong', 2500);
  assert.match(await text(b.page, '#caption'), /^Substitution: AB \+ BC = c − a and AC = c − a/);
  const t = norm(await stageText(b.page));
  assert.match(t, /Substitution\(steps3and4\)/);
  assert.match(t, /AB\+BC=\(b−a\)\+\(c−b\)=c−a/);
  assert.match(t, /AB=\|a−b\|=b−aBC=\|b−c\|=c−b/);
  assert.match(t, /AC=\|a−c\|=c−a/);
  await b.ctx.close();
});

test('confess: the same proof for a > b > c, AB = a − b and BC = b − c', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForFunction(() => /AC=.a.c.=a.c/.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 40000 });
  await page.waitForTimeout(1500);
  const t = norm(await stageText(page));
  assert.match(t, /a>b>c/);
  assert.match(t, /AB=\|a−b\|=a−bBC=\|b−c\|=b−c/);
  assert.match(t, /a<b<cora>b>c/);
  assert.match(t, /AB\+BC=\(a−b\)\+\(b−c\)=a−c/);
  assert.match(t, /AC=\|a−c\|=a−c/);
  assert.match(await text(page, '#caption'), /^I have to confess/);
  await ctx.close();
});

test('your turn: Y, P, A at 1, 7, 3; the tempting P is told it is only listed in the middle; A is between', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  const t0 = norm(await stageText(page));
  for (const s of ['Y:1', 'P:7', 'A:3']) assert.ok(t0.includes(s), `${s} is on screen`);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.getAttribute('data-opt')));
  assert.deepEqual(boxes, ['Y', 'P', 'A']);
  await ctx.close();
  const w = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(w.page, 'your-turn', 'wrong', 4000);
  const wrong = await text(w.page, '#caption');
  assert.match(wrong, /^P is listed in the middle, but its coordinate isn’t\./);
  assert.match(wrong, /1 < 3 < 7/);
  assert.match(wrong, /YA \+ AP = 2 \+ 4 = 6 = YP/);
  const t = norm(await stageText(w.page));
  assert.match(t, /1<3<7/);
  assert.match(t, /YA\+AP=YP/);
  assert.match(t, /2\+4=6/);
  // a red cross marks the wrong pick on this beat only
  assert.ok(await w.page.evaluate(() => !!document.querySelector('svg [stroke="#fc6255"], svg path[stroke="#fc6255"]')), 'a red cross beside the wrong pick');
  await w.ctx.close();
  for (const [kind, re] of [['other', /^Y is at 1, the smallest\. A is in the middle/], ['right', /^A: 1 < 3 < 7\. The theorem checks out too/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await guessAndReveal(b.page, 'your-turn', kind, 600);
    assert.match(await text(b.page, '#caption'), re, kind);
    await b.ctx.close();
  }
});

test('no red cross on any guess beat but the last: a wrong pick elsewhere is only framed in blue', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'no-between', 'wrong', 600);
  assert.equal(await page.evaluate(() => !!document.querySelector('svg [stroke="#fc6255"]')), false);
  await ctx.close();
});

test('resolve: back to the map, 417 + 516 ≠ 923, and the zoom shows Las Vegas just off the line', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForFunction(() => /just off the line/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  const t = norm(await stageText(page));
  assert.match(t, /417\+516=933.{1,2}923/);
  assert.match(t, /LasVegas/);
  assert.match(await text(page, '#caption'), /^Back to the map\. 417 \+ 516 = 933, not 923/);
  await ctx.close();
});

test('the teaser draws a net of strokes', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  assert.ok((await page.evaluate(() => document.querySelectorAll('#world path').length)) >= 30, 'rows of strokes');
  assert.match(await text(page, '#caption'), /straight strokes, each with two ends/);
  await ctx.close();
});

test('teaching mode at 360 x 740: A to C stays at least 120 px wide on the proof and confess beats', async () => {
  for (const id of ['proof', 'confess']) {
    const { ctx, page } = await open(PHONE, '?mode=teach');
    await goTo(page, await idx(page, id));
    await settle(page);
    await page.waitForTimeout(1200);
    const [a, c] = [await toScreen(page, [4, 0]), await toScreen(page, [7, 0])];
    assert.ok(c[0] - a[0] >= 120, `${id}: A to C is ${c[0] - a[0]} px`);
    await ctx.close();
  }
});
