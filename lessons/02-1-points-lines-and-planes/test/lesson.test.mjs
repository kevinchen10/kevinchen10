import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAPTOP, PHONE, open, goTo, settle, idx, text, nextLocked, captionLines, directionLines, stageText, ACT, PAIRS, joinPairs, dragWorld, B_PLACES } from './util.mjs';

const GUESS = ['posts', 'abc', 'six', 'your-turn'];
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
const ORDER = ['quote', 'nazca', 'how', 'post', 'swing', 'posts', 'point', 'endless', 'many', 'undefined', 'rule1', 'any-two', 'abc', 'collinear', 'plane', 'rule2', 'hinge', 'flat', 'cross', 'bent', 'one-line', 'once', 'count', 'five-lines', 'six', 'your-turn', 'resolve', 'takeaway', 'teaser'];

test('every beat has a full guide: learn, teach, ask, answer', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, ORDER.length, 'the quote and the designed beats');
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), 'duplicate id ' + b.id); ids.add(b.id);
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
  }
  assert.equal(beats[0].id, 'quote', 'the quote is the first beat');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Points, Lines, and Planes');
  assert.equal(await page.title(), 'Points, Lines, and Planes');
  await ctx.close();
});

test('the beats come in the designed order, and the quote is Hilbert’s', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.deepEqual(await page.evaluate(() => window.LESSON.beats.map((b) => b.id)), ORDER);
  await goTo(page, 0);
  await settle(page);
  await page.waitForTimeout(6500); // the quote writes on word by word
  const seen = await stageText(page);
  assert.match(seen, /tables, chairs, and beer mugs/);
  assert.match(seen, /David Hilbert/);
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after the reveal', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines before: ${await text(page, '#caption')}`);
      if (m === 'exploring') {
        await ACT[id].right(page);
        assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines after the lines: ${await text(page, '#caption')}`);
        continue;
      }
      if (m !== 'asking') continue;
      for (const kind of ['right', 'wrong', 'three', 'other']) {
        if (!ACT[id][kind]) continue;
        if (kind !== 'right') { await goTo(page, i); await settle(page); }
        await ACT[id][kind](page);
        await page.evaluate(() => document.getElementById('next').click());
        await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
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
    const seen = (await page.evaluate(() => document.body.innerText + ' ' + document.title + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ')));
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

test('any two points: the line follows B, and Continue opens only after three places apart', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-two'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 60000 });
  assert.equal(await nextLocked(page), true);
  assert.match(await stageText(page), /places tried: 0 of 3/);
  // the line runs through A and the new B after a drag
  const onLine = () => page.evaluate(() => {
    const s = window.scene, str = s.mobs.filter((m) => m.constructor.name === 'PathMob' && m.style.stroke === '#ffffff' && m.pts.length === 2 && m.space !== 'hud');
    return str.map((m) => m.pts);
  });
  await dragWorld(page, B_PLACES[0], B_PLACES[1]);
  const lines = await onLine();
  const through = (pts, q) => Math.abs((pts[1][0] - pts[0][0]) * (q[1] - pts[0][1]) - (pts[1][1] - pts[0][1]) * (q[0] - pts[0][0])) / Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) < 0.05;
  assert.ok(lines.some((pts) => through(pts, [-1.9, 0.6]) && through(pts, B_PLACES[1])), 'a line passes through A and the dragged B');
  assert.match(await stageText(page), /places tried: 1 of 3/);
  await dragWorld(page, B_PLACES[1], [-4.6, 1.9]); // too close to the last place: not counted, and the caption says why
  assert.match(await stageText(page), /places tried: 1 of 3/);
  assert.match(await text(page, '#caption'), /close to one you tried/);
  await dragWorld(page, [-4.6, 1.9], B_PLACES[2]);
  assert.match(await text(page, '#caption'), /Does rule one hold for any two points/, 'a counted drop brings the direction back');
  assert.equal(await nextLocked(page), true, 'two places are not enough');
  await dragWorld(page, B_PLACES[2], B_PLACES[3]);
  assert.match(await stageText(page), /places tried: 3 of 3/);
  assert.equal(await nextLocked(page), false, 'three places open Continue');
  assert.match(await text(page, '#caption'), /never a second one/);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => window.LESSON.beats[+document.body.dataset.beat].id === 'abc', null, { timeout: 10000 });
  await ctx.close();
});

test('five points: Continue unlocks only after all ten lines, and a repeated pair does not count', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'five-lines'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 60000 });
  assert.equal(await nextLocked(page), true);
  assert.match(await stageText(page), /lines 0/);
  await joinPairs(page, PAIRS.slice(0, 9));
  assert.match(await stageText(page), /lines 9/);
  assert.equal(await nextLocked(page), true, 'nine lines are not enough');
  await joinPairs(page, [PAIRS[0]]); // the same pair again
  assert.match(await stageText(page), /lines 9/, 'a repeated pair is not counted');
  await joinPairs(page, [PAIRS[9]]);
  assert.match(await stageText(page), /lines 10/);
  assert.equal(await nextLocked(page), false, 'ten lines open Continue');
  assert.match(await text(page, '#caption'), /Ten lines/);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => window.LESSON.beats[+document.body.dataset.beat].id === 'six', null, { timeout: 10000 });
  await ctx.close();
});

test('every beat of the lesson plays through with no page errors in both modes at the phone size', async () => {
  for (const mode of ['learn', 'teach']) {
    const { ctx, page, errors } = await open(PHONE, `?mode=${mode}`);
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) { await goTo(page, i); await settle(page); }
    assert.deepEqual(errors, [], mode);
    await ctx.close();
  }
});
