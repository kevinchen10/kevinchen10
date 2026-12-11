import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, guessAndReveal } from './util.mjs';

const GUESS = ['rabbit-or-duck', 'sides', 'four-points', 'convex', 'one-vertex', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const norm = (s) => s.replace(/\s+/g, '').replace(/∣/g, '|');
const IDS = ['quote', 'dots', 'rabbit-or-duck', 'side', 'sides', 'triangle', 'quad', 'polygon', 'vertices', 'four-letters', 'monk', 'same-loop', 'four-points', 'ring', 'confess', 'endpoints', 'not-polygon', 'names', 'ngon', 'diagonal', 'diagonals', 'convex', 'concave', 'side-lines', 'side-lines-cut', 'fan5', 'fan6', 'one-vertex', 'pattern', 'n-sides', 'your-turn', 'n-triangles', 'perimeter', 'rho', 'square', 'resolve', 'caved', 'takeaway', 'teaser'];

test('every beat has a full guide: learn, teach, ask, answer; the beats come in the designed order', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS, 'the quote and the designed beats, in order');
  for (const b of beats) {
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Polygons');
  assert.equal(await page.title(), 'Polygons');
  await ctx.close();
});

test('the lesson opens with the quote of a mathematician', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.beats[0].id), 'quote');
  await settle(page);
  await page.waitForTimeout(500);
  const seen = await stageText(page);
  assert.match(seen, /trilateral figures/);
  assert.match(seen, /Euclid/);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every beat shows a one-line direction', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const cap = await page.evaluate(() => document.getElementById('caption').textContent.trim());
    assert.equal(cap, '', `beat ${i} shows subtitle text in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0, `beat ${i} has no direction`);
    assert.ok((await directionLines(page)) <= 1, `beat ${i} direction wraps at 1093 px`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after the reveal (right, wrong and other picks)', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines before: ${await text(page, '#caption')}`);
      if (m !== 'asking') continue;
      for (const kind of ['right', 'wrong', 'other']) {
        if (!ACT[id][kind]) continue;
        if (kind !== 'right') { await goTo(page, i); await settle(page); }
        await ACT[id][kind](page);
        await page.evaluate(() => document.getElementById('next').click());
        await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
        await page.waitForTimeout(150);
        assert.ok((await captionLines(page)) <= limit, `${id} (${kind}) at ${vp.width}: ${await captionLines(page)} lines after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('no visible text names the book, its author, or an exercise number', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const seen = await page.evaluate(() => document.body.innerText + ' ' + document.title + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' '));
    assert.doesNotMatch(seen, BOOK, `beat ${i} shows a name or an exercise number`);
  }
  await ctx.close();
});

test('every guess beat keeps Continue locked until the learner acts', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const id of GUESS) {
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    assert.equal(await nextLocked(page), true, `${id} is open before a guess`);
    await page.evaluate(() => document.getElementById('next').click());
    assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking', `${id} moved on without a guess`);
    await ACT[id].right(page);
    assert.equal(await nextLocked(page), false, `${id} is still locked after a guess`);
  }
  await ctx.close();
});

test('learn captions stay within 135 characters and teach directions within 55', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn || '', teach: b.guide.teach })));
  const plain = (t) => t.replace(/\*/g, '');
  for (const b of g) {
    assert.ok(plain(b.learn).length <= 135, `${b.id} learn is ${plain(b.learn).length} characters`);
    assert.ok(b.teach.length <= 55, `${b.id} teach is ${b.teach.length} characters`);
  }
  await ctx.close();
});

test('rabbit or duck: either pick is right, with a check mark and no cross', async () => {
  for (const kind of ['right', 'wrong']) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await guessAndReveal(page, 'rabbit-or-duck', kind, 2500);
    assert.match(await text(page, '#caption'), /^Either answer is right: it’s both\./);
    const seen = await stageText(page);
    assert.match(seen, /ears/);
    assert.match(seen, /rabbit/);
    await ctx.close();
  }
});

test('sides: the figure has 33 sides; a far guess is told the truth and what it guessed', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'sides', 'right', 6500);
  assert.match(await text(page, '#caption'), /33 sides, one for each point/);
  assert.ok(norm(await stageText(page)).includes('33sides'), 'the counter reaches 33 sides');
  await goTo(page, await idx(page, 'sides'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT.sides.wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await text(page, '#caption'), /each point starts exactly one side.*You guessed 20/);
  await ctx.close();
});

test('four points: the name and the same-loop rule come first; then three quadrilaterals MONK, MOKN and MKON; a guess of 1 is told three', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  for (const [a, b] of [['four-letters', 'monk'], ['monk', 'same-loop'], ['same-loop', 'four-points']]) assert.ok(ids.indexOf(a) + 1 === ids.indexOf(b), `${a} comes right before ${b}`);
  await goTo(page, await idx(page, 'four-letters'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.match(await text(page, '#caption'), /inside the faint triangle with corners/);
  await goTo(page, await idx(page, 'same-loop'));
  await settle(page);
  await page.waitForTimeout(1500);
  assert.match(await text(page, '#caption'), /trace the very same loop, so they are the same polygon/);
  assert.ok((await stageText(page)).includes('MONK = ONKM = KNOM'));
  await guessAndReveal(page, 'four-points', 'right');
  const seen = await stageText(page);
  for (const s of ['MONK', 'MOKN', 'MKON']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.match(await text(page, '#caption'), /Three\. Going around, K can come between M and O, between O and N, or between N and M/);
  await goTo(page, await idx(page, 'four-points'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT['four-points'].wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await text(page, '#caption'), /Three: going around, K can come between M and O/);
  await ctx.close();
});

test('confess: the star’s five crossings get a question mark; the next steps give the rule and “not a polygon”', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const learn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'confess').guide.learn);
  assert.match(learn, /^I have to confess: that wasn’t the whole rule\. The same five points, joined as 1, 3, 5, 2, 4, make a star/);
  assert.doesNotMatch(learn, /join them in order/);
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(800);
  let seen = await stageText(page);
  assert.equal((seen.match(/\?/g) || []).length, 5, 'five question marks, one at each crossing');
  assert.match(seen, /pentagon/, 'the pentagon is still beside the star');
  await goTo(page, await idx(page, 'endpoints'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.match(await text(page, '#caption'), /Each gray \? is where two star sides cross.*only at their endpoints/);
  await goTo(page, await idx(page, 'not-polygon'));
  await settle(page);
  await page.waitForTimeout(800);
  seen = await stageText(page);
  assert.match(seen, /not a polygon/);
  await ctx.close();
});

test('names: every name from the table, then n-gon in the next step; the 33-gon is named only at the end', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'names'));
  await settle(page);
  await page.waitForTimeout(500);
  let seen = await stageText(page);
  for (const s of ['3 · triangle', '4 · quadrilateral', '5 · pentagon', '6 · hexagon', '8 · octagon', '10 · decagon', '12 · dodecagon']) assert.ok(seen.includes(s), `lacks ${s}`);
  await goTo(page, await idx(page, 'ngon'));
  await settle(page);
  await page.waitForTimeout(800);
  seen = await stageText(page);
  for (const s of ['3 · triangle', '12 · dodecagon', 'n sides: n-gon']) assert.ok(seen.includes(s), `lacks ${s}`);
  assert.ok(!seen.includes('33-gon'), 'the 33-gon is named only in the resolve step');
  await ctx.close();
});

test('names at 360 px in teaching mode: no two name labels touch', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'ngon'));
  await settle(page);
  await page.waitForTimeout(500);
  const boxes = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('#labels *')) {
      if (el.children.length) continue;
      const t = el.textContent.trim();
      if (!/^(triangle|quadrilateral|pentagon|hexagon|octagon|decagon|dodecagon|n-gon|33-gon)$/.test(t)) continue;
      const r = el.getBoundingClientRect();
      if (r.width) out.push({ t, l: r.left, r: r.right, tp: r.top, b: r.bottom });
    }
    return out;
  });
  assert.ok(boxes.length >= 8, 'the name labels are on screen');
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], b = boxes[j];
    const hit = a.l < b.r + 3 && b.l < a.r + 3 && a.tp < b.b && b.tp < a.b;
    assert.ok(!hit, `${a.t} and ${b.t} touch`);
  }
  await ctx.close();
});

test('diagonals: a side is refused, the counter reads 0 then up to 9, and Continue opens only at 9', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'diagonals'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
  const count = async () => { const m = (await stageText(page)).match(/diagonals (\d+)/); return m ? +m[1] : -1; };
  assert.equal(await count(), 0);
  assert.equal(await nextLocked(page), true);
  await page.click('[data-pt="a"]'); await page.click('[data-pt="b"]');
  await page.waitForTimeout(500);
  assert.equal(await count(), 0, 'AB is a side, not a diagonal');
  assert.equal(await nextLocked(page), true);
  const PAIRS = [['a', 'c'], ['a', 'd'], ['a', 'e'], ['b', 'd'], ['b', 'e'], ['b', 'f'], ['c', 'e'], ['c', 'f'], ['d', 'f']];
  for (let k = 0; k < PAIRS.length; k++) {
    await page.click(`[data-pt="${PAIRS[k][0]}"]`); await page.click(`[data-pt="${PAIRS[k][1]}"]`);
    await page.waitForTimeout(450);
    assert.equal(await count(), k + 1);
    assert.equal(await nextLocked(page), k !== 8, `Continue after ${k + 1}`);
  }
  assert.match(await text(page, '#caption'), /Nine diagonals/);
  assert.ok((await stageText(page)).includes('diagonals 9 of 9'), 'the counter shows the target');
  // pressing › must not bring the old instruction back while the next step loads
  await page.evaluate(() => document.getElementById('next').click());
  const seenCaps = [];
  for (let k = 0; k < 40; k++) { seenCaps.push(await text(page, '#caption')); await page.waitForTimeout(50); }
  assert.ok(seenCaps.every((c) => !/Now draw every diagonal/.test(c)), 'the first instruction came back after the ninth diagonal');
  await ctx.close();
});

test('convex: the dented quadrilateral is the right pick; both picks are explained; the names come next', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'convex', 'right', 1500);
  assert.match(await text(page, '#caption'), /^Yes: the quadrilateral is caved in at K/);
  await goTo(page, await idx(page, 'convex'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT.convex.wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await text(page, '#caption'), /^The hexagon has no dent anywhere/);
  // the words arrive only after the picture and the guess
  await goTo(page, await idx(page, 'concave'));
  await settle(page);
  await page.waitForTimeout(800);
  const seen = await stageText(page);
  assert.match(seen, /convex/);
  assert.match(seen, /concave/);
  await ctx.close();
});

test('one vertex: an octagon makes 6 triangles from 5 diagonals; a guess of 8 is told six', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'one-vertex', 'right', 4000);
  assert.ok(norm(await stageText(page)).includes('5diagonals,6triangles'));
  assert.match(await text(page, '#caption'), /Six: 5 diagonals from one vertex make 6 triangles/);
  await goTo(page, await idx(page, 'one-vertex'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT['one-vertex'].wrong(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  assert.match(await text(page, '#caption'), /Six: from one vertex an octagon has 5 diagonals/);
  await ctx.close();
});

test('perimeter: the square gets rho = a + a + a + a = 4a', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'square'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.ok(norm(await stageText(page)).includes('ρ=a+a+a+a=4a'));
  await ctx.close();
});

test('your turn: n − 3; the tempting n − 1 and the n − 2 each get their own explanation', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guessAndReveal(page, 'your-turn', 'right');
  assert.ok(norm(await stageText(page)).includes('n−3diagonals'));
  assert.match(await text(page, '#caption'), /n − 3\. Of the n vertices, one is V itself and two are its neighbors/);
  for (const [kind, re] of [['wrong', /There are n − 1 other vertices, but the two next door are joined by sides, not diagonals: n − 3/], ['other', /n − 2 is the number of triangles \(2 fewer than the sides\)\. Diagonals skip V and its two neighbors: n − 3/]]) {
    await goTo(page, await idx(page, 'your-turn'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    await ACT['your-turn'][kind](page);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
    assert.match(await text(page, '#caption'), re, kind);
  }
  await ctx.close();
});

test('resolve: the rabbit-duck is a 33-gon with 33 vertices and 33 sides, then concave', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(1500);
  let seen = await stageText(page);
  for (const s of ['33-gon', '33 vertices', '33 sides']) assert.ok(seen.includes(s), `lacks ${s}`);
  await goTo(page, await idx(page, 'caved'));
  await settle(page);
  await page.waitForTimeout(1500);
  seen = await stageText(page);
  for (const s of ['33-gon', 'concave']) assert.ok(seen.includes(s), `lacks ${s}`);
  await ctx.close();
});

test('first-timer order: each word is shown on screen before a guess or a step leans on it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('side', 'sides'); // "side" is named before "how many sides?"
  before('triangle', 'polygon'); before('quad', 'polygon'); // the simplest cases before the general name
  before('vertices', 'four-letters'); before('monk', 'four-points'); before('same-loop', 'four-points'); // the name and the same-loop rule come before the question
  before('side-lines', 'side-lines-cut'); before('pattern', 'n-sides'); before('n-sides', 'your-turn');
  before('ring', 'confess');
  before('diagonal', 'diagonals'); // one diagonal shown before "draw them all"
  before('fan5', 'one-vertex'); before('fan6', 'one-vertex'); before('pattern', 'your-turn');
  before('convex', 'concave'); // the guess comes before the names
  before('perimeter', 'rho'); before('rho', 'square');
  const learn = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide.learn || ''])));
  // directions name the control and the action
  assert.match(learn['rabbit-or-duck'], /Tap “A rabbit” or “A duck”/);
  assert.match(learn.sides, /slide the gray marker along the scale/i);
  assert.match(learn['four-points'], /Tap 1, 2, 3 or 4 below/);
  assert.match(learn['one-vertex'], /Slide the gray marker along the scale/);
  assert.match(learn['your-turn'], /Tap \$n-1\$, \$n-2\$ or \$n-3\$/);
  assert.match(learn.triangle, /two make only a segment/);
  for (const [id, l] of Object.entries(learn)) assert.doesNotMatch(l, /tap your answer|drag the marker/i, `${id} has a vague direction`);
  // every answer step says to tap › to check
  for (const id of GUESS) assert.match(learn[id], /tap ›/i, `${id} does not say to tap › after answering`);
  // each new word is defined (in italics) where it first appears
  for (const [id, w] of [['side', 'side'], ['triangle', 'triangle'], ['quad', 'quadrilateral'], ['polygon', 'polygon'], ['vertices', 'vertices'], ['endpoints', 'endpoints'], ['ngon', 'n-gon'], ['diagonal', 'diagonal'], ['concave', 'concave'], ['concave', 'convex'], ['perimeter', 'perimeter'], ['square', 'square']]) {
    assert.ok(learn[id].includes(`*${w}*`), `${id} defines ${w}`);
  }
  assert.match(learn.rho, /Greek letter rho/);
  await ctx.close();
});

test('takeaway: before the teaser, one step lists what to keep on screen', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes just before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(800);
  const seen = await stageText(page);
  for (const s of ['polygon', 'endpoints', 'n-gon', 'diagonal', 'n − 3', 'Convex', 'Concave', 'Perimeter', 'ρ']) assert.ok(seen.includes(s), `the takeaway lacks ${s}`);
  for (const k of ['1', '2', '3', '4', '5']) assert.ok(seen.includes(k), `the takeaway lacks row ${k}`);
  await ctx.close();
});
