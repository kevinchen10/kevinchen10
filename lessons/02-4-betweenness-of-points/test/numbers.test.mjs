import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, capText, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal, toScreen } from './util.mjs';

const GUESS = ['between-guess', 'no-between', 'detour', 'other-way', 'proof', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
// KaTeX puts a zero-width space after a struck-through letter; a reader never sees it
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|').replace(/\u200b/g, '');
const IDS = ['quote', 'upside-down', 'cities', 'between-guess', 'no-between', 'collinear', 'two-trips', 'detour', 'detour-far', 'abc-line', 'ruler-abc', 'less-than', 'other-way', 'letters', 'dash', 'definition', 'parts', 'sum', 'slide-b', 'theorem', 'why-prove', 'idea', 'proof-plan', 'proof-step2', 'proof-step3', 'proof-cancel', 'proof-step4', 'proof', 'confess', 'confess-why', 'your-turn', 'your-sum', 'resolve', 'takeaway', 'teaser'];

// ---- the numbers of this lesson

test('the map: six cities are named, and the first guess is a tap on a city', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'cities'));
  await settle(page);
  await page.waitForTimeout(800);
  const t = await stageText(page);
  for (const s of ['San Francisco', 'Las Vegas', 'Santa Fe', 'St. Louis', 'Minneapolis', 'Denver', 'N']) assert.ok(t.includes(s), `${s} is on the map`);
  await guessAndReveal(page, 'between-guess', 'right');
  assert.match(await text(page, '#caption'), /^Las Vegas\. The three cities lie almost on one line/);
  await ctx.close();
});

test('collinear: the line from San Francisco to Santa Fe is labeled nearly collinear, and the caption says so', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'collinear'));
  await settle(page);
  await page.waitForFunction(() => /noncollinear/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  assert.match(await stageText(page), /nearly collinear/);
  assert.match(await capText(page), /^Recall: points on one line are collinear\. “Between” needs collinear points, and the first three only nearly are\./);
  await ctx.close();
  // the teaching direction after the first guess names the line that is drawn
  const t = await open(LAPTOP, '?mode=teach');
  await guessAndReveal(t.page, 'between-guess', 'right', 300);
  assert.equal(await text(t.page, '#direction'), 'A line from San Francisco to Santa Fe.');
  await t.ctx.close();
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
  assert.match(await capText(b.page), /^Only about 10: 417\+516=933 against 923/);
  assert.match(await capText(b.page), /Las Vegas sits almost on the straight path/);
  assert.ok(norm(await stageText(b.page)).includes('417+516=933'), 'the first trip sum');
  // the second trip comes in its own step
  await goTo(b.page, await idx(b.page, 'detour-far'));
  await settle(b.page);
  await b.page.waitForFunction(() => /369/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  const t = norm(await stageText(b.page));
  assert.ok(t.includes('466+698=1,164'), 'the second trip sum');
  assert.ok(t.includes('795'), 'the direct distance of the second trip');
  assert.ok(t.includes('(+369)'), 'the extra of the second trip');
  assert.match(await capText(b.page), /By way of Minneapolis, far off that path: 466\+698=1,164, or 369 more/);
  assert.equal(await b.page.evaluate(() => document.querySelectorAll('[data-opt]').length), 0, 'the answer boxes are gone');
  await b.ctx.close();
  const a = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(a.page, 'detour', 'right', 2500);
  assert.match(await capText(a.page), /^About 10: 417\+516=933, just over 923/);
  await a.ctx.close();
});

test('ruler-abc to definition: A, B, C read 4, 5, 7; then 4 < 5 < 7, the letters, A-B-C and the definition, one per step', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // the points come first, on a bare line, before the ruler gives them numbers
  await goTo(page, await idx(page, 'abc-line'));
  await settle(page);
  await page.waitForTimeout(800);
  const t0 = norm(await stageText(page));
  assert.ok(/A/.test(t0) && /B/.test(t0) && /C/.test(t0), 'A, B and C are on screen');
  assert.doesNotMatch(t0, /[0-9]/, 'no numbers before the ruler');
  await goTo(page, await idx(page, 'ruler-abc'));
  await settle(page);
  await page.waitForTimeout(1500);
  const teal = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => getComputedStyle(e).color === 'rgb(92, 208, 179)').map((e) => e.textContent.trim()));
  for (const s of ['4', '5', '7']) assert.ok(teal.includes(s), `${s} glows teal`);
  assert.match(await text(page, '#caption'), /coordinate/);
  await goTo(page, await idx(page, 'less-than'));
  await settle(page);
  await page.waitForFunction(() => /4\s*<\s*5\s*<\s*7/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  assert.match(await text(page, '#caption'), /^The sign < means “is less than”/);
  await goTo(page, await idx(page, 'letters'));
  await settle(page);
  await page.waitForFunction(() => /a\s*=\s*7/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  await goTo(page, await idx(page, 'dash'));
  await settle(page);
  await page.waitForFunction(() => /A-B-C/.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 30000 });
  assert.match(await text(page, '#caption'), /^Shorthand/);
  await goTo(page, await idx(page, 'definition'));
  await settle(page);
  await page.waitForFunction(() => /iff/.test(document.getElementById('labels').innerText) && /for\s*collinear/.test(document.getElementById('labels').innerText), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const t = norm(await stageText(page));
  assert.match(t, /4<5<7/);
  assert.match(t, /7>6>4/);
  assert.match(t, /A-B-C/);
  assert.match(t, /iff/);
  assert.match(t, /a<b<c/);
  assert.match(t, /a>b>c/);
  assert.match(await capText(page), /^Definition of betweenness: for collinear A, B, C, A-B-C iff \(if and only if\) a<b<c or a>b>c\./);
  assert.match(t, /forcollinearA,BandC/);
  await ctx.close();
});

test('other-way: the flipped ruler reads 7, 6, 4 and 7 > 6 > 4 is written under 4 < 5 < 7', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'other-way', 'right', 2500);
  assert.match(await capText(page), /^Yes\. The points didn’t move, only the ruler\. Now 7>6>4/);
  const t = norm(await stageText(page));
  assert.match(t, /7>6>4/);
  assert.match(t, /4<5<7/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(b.page, 'other-way', 'wrong');
  assert.match(await text(b.page, '#caption'), /^It is\. The points didn’t move/);
  await b.ctx.close();
});

test('sum: AB = 1, BC = 2, AC = 3 and AB + BC = AC, then the theorem named in its own step', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sum'));
  await settle(page);
  await page.waitForFunction(() => /1\s*\+\s*2\s*=\s*3/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  await page.waitForTimeout(1500);
  const t = norm(await stageText(page));
  assert.match(t, /AB\+BC=AC/);
  assert.match(t, /1\+2=3/);
  assert.doesNotMatch(t, /Theorem/, 'the theorem is named only in the next step');
  const gold = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => getComputedStyle(e).color === 'rgb(240, 172, 95)').map((e) => e.textContent.trim()));
  const pink = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => getComputedStyle(e).color === 'rgb(238, 143, 198)').map((e) => e.textContent.trim()));
  assert.ok(gold.includes('1') && gold.includes('2'), 'the two parts are gold');
  assert.ok(pink.includes('3'), 'the whole is pink');
  await goTo(page, await idx(page, 'theorem'));
  await settle(page);
  await page.waitForFunction(() => /Betweenness of Points Theorem/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  assert.match(norm(await stageText(page)), /IfA-B-C,thenAB\+BC=AC/);
  assert.match(await text(page, '#caption'), /Like any theorem, it must be proved\./);
  await ctx.close();
});

test('slide-b: Continue stays locked until B has been dragged to three new places; the parts change, the sum stays 3', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'slide-b'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 40000 });
  await page.waitForTimeout(600);
  assert.equal(await nextLocked(page), true, 'locked before any drag');
  assert.match(await stageText(page), /0 of 3 places tried/);
  const drag = async (a, b) => {
    const [fx, fy] = await toScreen(page, [a, 0]), [tx, ty] = await toScreen(page, [b, 0]);
    await page.mouse.move(fx, fy);
    await page.mouse.down();
    await page.mouse.move((fx + tx) / 2, fy, { steps: 4 });
    await page.mouse.move(tx, ty, { steps: 4 });
    await page.mouse.up();
    await page.waitForTimeout(250);
  };
  for (const [k, [a, b, sum]] of [[5, 5.6, '1.6+1.4=3'], [5.6, 6.3, '2.3+0.7=3'], [6.3, 4.6, '0.6+2.4=3']].entries()) {
    await drag(a, b);
    const t = norm(await stageText(page));
    assert.ok(t.includes(`AB+BC=AC${sum}`), `after drag ${k + 1}: ${t}`);
    assert.match(t, new RegExp(`${k + 1}of3placestried`));
    if (k < 2) assert.equal(await nextLocked(page), true, `still locked after ${k + 1} places`);
  }
  assert.equal(await nextLocked(page), false, 'open after three places');
  assert.match(await capText(page), /^Wherever B sits between them, the gold parts add up to the pink whole: AB\+BC=AC\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions take the colors of the figure: AB and BC gold, AC pink, never more than three tinted names', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // the caption's tinted pieces (KaTeX colors glyph by glyph), joined per color
  const tinted = () => page.evaluate(() => {
    const by = {};
    for (const e of document.querySelectorAll('#caption .tint, #caption .katex-html [style*="color"]')) {
      if (e.parentElement.closest('#caption .tint, #caption .katex-html [style*="color"]')) continue;
      const c = getComputedStyle(e).color;
      by[c] = (by[c] || '') + e.textContent.replace(/\s+/g, '');
    }
    return by;
  });
  await goTo(page, await idx(page, 'theorem'));
  await settle(page);
  const t = await tinted();
  assert.equal(t['rgb(240, 172, 95)'], 'ABBC', `AB and BC are gold: ${JSON.stringify(t)}`);
  assert.equal(t['rgb(238, 143, 198)'], 'AC', `AC is pink: ${JSON.stringify(t)}`);
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    // each beat turns on only the names its figure draws in color: never more than three
    const on = await page.evaluate(() => [...window.player.tint.keys()]);
    assert.ok(on.length <= 3, `beat ${i}: ${on.join(' ')}`);
    for (const c of Object.keys(await tinted())) assert.ok(!['rgb(131, 193, 103)', 'rgb(252, 98, 85)'].includes(c), `beat ${i} tints with green or red`);
  }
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
  assert.match(await capText(b.page), /^Substitution: AB\+BC=c−a and AC=c−a/);
  const t = norm(await stageText(b.page));
  assert.match(t, /Substitution\(steps3and4\)/);
  assert.match(t, /AB\+BC=\(b−a\)\+\(c−b\)=c−a/);
  assert.match(t, /AB=\|a−b\|=b−aBC=\|b−c\|=c−b/);
  assert.match(t, /AC=\|a−c\|=c−a/);
  // step 1 states the given A-B-C that the definition needs
  assert.match(t, /IfA-B-C:a<b<cora>b>c/);
  // the caption tints AB + BC gold and AC pink, as in the table
  assert.match(await capText(b.page), /AB\+BC/);
  await b.ctx.close();
});

test('the proof is written one step per screen before the guess', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const rowsAt = async (id) => {
    await goTo(page, await idx(page, id));
    await settle(page);
    await page.waitForTimeout(1200);
    return page.evaluate(() => [...new Set([...document.querySelectorAll('[data-row]')].filter((e) => e.textContent.trim()).map((e) => e.getAttribute('data-row')))]);
  };
  assert.deepEqual(await rowsAt('idea'), [], 'the question comes before any row');
  assert.match(norm(await stageText(page)), /\?/, 'a question mark over the gold bar');
  assert.doesNotMatch(norm(await stageText(page)), /numbersgrow/, 'no direction is chosen before step 2');
  assert.match(await capText(page), /^In a proof the coordinates are letters that stand for any numbers\./);
  assert.deepEqual(await rowsAt('proof-plan'), ['s1']);
  assert.match(await capText(page), /To remove the absolute value, we need the bigger of a and b\. Step 1, the definition/);
  assert.doesNotMatch(norm(await stageText(page)), /numbersgrow/, 'the case is chosen only in step 2');
  assert.deepEqual(await rowsAt('proof-step2'), ['s1', 's2']);
  assert.match(await capText(page), /^Take the case a<b<c\. Step 2/);
  assert.match(norm(await stageText(page)), /numbersgrow/, 'the arrow comes with the case a < b < c');
  assert.deepEqual(await rowsAt('proof-step3'), ['s1', 's2', 's3']);
  const s3 = () => page.evaluate(() => document.querySelector('[data-row="s3"][data-cell="s"]').textContent.replace(/[\s\u200b]+/g, ''));
  assert.doesNotMatch(await s3(), /\)=c/, 'step 3 first shows only the sum of the two parts');
  assert.deepEqual(await rowsAt('proof-cancel'), ['s1', 's2', 's3']);
  assert.match(await s3(), /\(c−b\)=c−a/, 'then the b’s cancel and c − a is left');
  assert.deepEqual(await rowsAt('proof-step4'), ['s1', 's2', 's3', 's4']);
  assert.match(await text(page, '#caption'), /^Step 4/);
  await ctx.close();
});

test('confess: the same proof for a > b > c, AB = a − b and BC = b − c', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  assert.match(await text(page, '#caption'), /^I have to confess/);
  await goTo(page, await idx(page, 'confess-why'));
  await settle(page);
  await page.waitForFunction(() => /AC=.a.c.=a.c/.test(document.getElementById('labels').innerText.replace(/\s+/g, '')), null, { timeout: 40000 });
  await page.waitForTimeout(1500);
  const t = norm(await stageText(page));
  assert.match(t, /a>b>c/);
  assert.match(t, /AB=\|a−b\|=a−bBC=\|b−c\|=b−c/);
  assert.match(t, /a<b<cora>b>c/);
  assert.match(t, /AB\+BC=\(a−b\)\+\(b−c\)=a−c/);
  assert.match(t, /AC=\|a−c\|=a−c/);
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
  const wrong = await capText(w.page);
  assert.match(wrong, /^P is listed in the middle, but its coordinate isn’t\./);
  assert.match(wrong, /A’s is: 1<3<7/);
  assert.match(norm(await stageText(w.page)), /1<3<7/);
  // a red cross marks the wrong pick on this beat only
  assert.ok(await w.page.evaluate(() => !!document.querySelector('svg [stroke="#fc6255"], svg path[stroke="#fc6255"]')), 'a red cross beside the wrong pick');
  // the theorem's equation comes in the next step
  await goTo(w.page, await idx(w.page, 'your-sum'));
  await settle(w.page);
  await w.page.waitForFunction(() => /2\s*\+\s*4\s*=\s*6/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  const t = norm(await stageText(w.page));
  assert.match(t, /YA\+AP=YP/);
  assert.match(t, /2\+4=6/);
  await w.ctx.close();
  for (const [kind, re] of [['other', /^Y is at 1, the smallest\. A is in the middle: 1<3<7/], ['right', /^A: 1<3<7, so A’s coordinate lies between/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await guessAndReveal(b.page, 'your-turn', kind, 600);
    assert.match(await capText(b.page), re, kind);
    await b.ctx.close();
  }
});

test('no red cross on any guess beat but the last: a wrong pick elsewhere is only framed in blue', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'no-between', 'wrong', 600);
  assert.equal(await page.evaluate(() => !!document.querySelector('svg [stroke="#fc6255"]')), false);
  await ctx.close();
});

test('resolve: back to the map, 417 + 516 = 933 vs 923, and the zoom shows Las Vegas just off the line', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForFunction(() => /just off the line/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  const t = norm(await stageText(page));
  assert.match(t, /417\+516=933vs923/);
  assert.match(t, /LasVegas/);
  assert.match(await capText(page), /^Back to the map\. If Las Vegas were exactly between, the theorem says 417\+516 would be 923\. It’s 933: Las Vegas is only nearly between\./);
  await ctx.close();
});

test('a takeaway step lists the rule, the definition and the theorem on screen, just before the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes right before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForFunction(() => /Betweenness of Points Theorem/.test(document.getElementById('labels').innerText), null, { timeout: 40000 });
  await page.waitForTimeout(1500);
  const t = await stageText(page);
  for (const s of ['collinear', 'Definition of betweenness (A, B, C collinear)', 'Betweenness of Points Theorem']) assert.ok(t.includes(s), `lacks ${s}`);
  const n = norm(t);
  assert.match(n, /A-B-Ciffa<b<cora>b>c/);
  assert.match(n, /IfA-B-C,thenAB\+BC=AC/);
  assert.match(await capText(page), /^Three things to keep: “between” needs collinear points, the definition by coordinates, and the theorem we proved\./);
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
