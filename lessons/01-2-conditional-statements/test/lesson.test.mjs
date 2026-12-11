import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const buildScript = join(here, '..', 'shared', 'build.mjs');
// build the lesson in a temp folder (no teacher's guide: that is built and tested elsewhere)
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'cond-')), '01-2-conditional-statements'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i); // never return the promise: a guess beat waits
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s), c = el.querySelector('.cap'); if (!c) return 0;
  return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
}, sel);
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() && l.style.opacity !== '0').map((l) => l.textContent.replace(/\s+/g, ' ').trim()));
// what is on screen as one string, in reading order: the visible labels sorted by row then left edge (LG.ifThen draws each piece as its own label)
const screenText = (page) => page.evaluate(() => {
  const ls = [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() && l.style.opacity !== '0').map((l) => { const r = l.getBoundingClientRect(); return { t: l.textContent.replace(/\s+/g, ' ').trim(), row: Math.round(r.top / 8), x: r.left }; });
  ls.sort((a, b) => a.row - b.row || a.x - b.x);
  return ls.map((l) => l.t).join(' ').replace(/\s+([,.])/g, '$1');
});
// a real tap on the middle of an element (the Euler anchors are invisible dots, so a tap lands on the region under them)
async function tapSel(page, sel) {
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error('no element ' + sel);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}
async function dragSel(page, from, to) {
  const a = await page.locator(from).first().boundingBox(), b = await page.locator(to).first().boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
}
const regions = (a, b, c) => async (p) => { for (const r of [a, b, c]) await tapSel(p, `[data-region-anchor="${r}"]`); };
// a tap on the lower part of a bin: on a small bin the middle is where the first placed tag sits, and a tap on a tag takes it back
async function tapBin(page, id) {
  const b = await page.locator(`[data-bin="${id}"]`).first().boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height - 14);
}
const bins = (a, b, c) => async (p) => { await dragSel(p, '[data-card="x1"]', `[data-bin="${a}"]`); await tapBin(p, b); await tapBin(p, c); };
const opt = (id) => (p) => tapSel(p, `[data-opt="${id}"]`);
const part = (id) => (p) => tapSel(p, `[data-part="${id}"]`);
// what a learner does on each guess beat: the right answer and a wrong one
const ACT = {
  'four-days': { right: opt('d2'), wrong: opt('d4') },
  mars: { right: part('b'), wrong: part('a') },
  'place-people': { right: regions('a', 'b', 'out'), wrong: regions('a', 'a', 'out') },
  ghost: { right: opt('g1'), wrong: opt('g2') },
  'your-turn': { right: part('a'), wrong: part('b') },
  texas: { right: bins('not', 'shows', 'shows'), wrong: bins('shows', 'not', 'shows') },
};
// go to a guess beat, answer it, press Continue, and wait for the reveal to finish
async function answer(page, id, which) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await page.waitForTimeout(500);
  await ACT[id][which](page);
  assert.equal(await nextLocked(page), false, `${id}: Continue still locked after the ${which} answer`);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(1200);
}
const GUESS = Object.keys(ACT);

const ORDER = ['quote', 'counter', 'promise', 'four-days', 'then', 'parts', 'conditional', 'symbols', 'implies', 'mars',
  'ozarks', 'euler', 'walk-in', 'euler-name', 'circle-rule', 'circle-why', 'regions', 'place-people',
  'hidden', 'confess', 'ghost', 'ghost-circles', 'koala', 'if-middle', 'your-turn',
  'texas-fact', 'texas-diagram', 'texas-shows', 'texas', 'texas-out', 'texas-ring',
  'resolve', 'days-placed', 'day2', 'takeaway', 'teaser'];

test('the lesson is named by its title only, and has the quote then 35 beats in order', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.title(), 'Conditional Statements');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Conditional Statements');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.length, 36, 'the quote and 35 designed beats');
  assert.deepEqual(ids, ORDER);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every beat has a full guide: learn, teach, ask, answer', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), 'duplicate id ' + b.id); ids.add(b.id);
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
    if (b.id !== 'quote') {
      assert.ok(b.g.teach.length <= 55, `${b.id} direction is ${b.g.teach.length} characters`);
      assert.ok(b.g.learn.length <= 135, `${b.id} narration is ${b.g.learn.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote', 'the quote is the first beat');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise, in either mode', async () => {
  for (const mode of ['learn', 'teach']) {
    const { ctx, page } = await open(LAPTOP, `?mode=${mode}`);
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      const all = await page.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ') + ' ' + document.title);
      assert.doesNotMatch(all, BOOK, `beat ${i} (${mode})`);
    }
    await ctx.close();
  }
});

test('teaching mode never shows a subtitle, and every beat shows a one-line direction', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows subtitle text in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0, `beat ${i} has no direction`);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps at 1093 px`);
  }
  for (const id of GUESS) {
    await answer(page, id, 'wrong');
    assert.equal(await text(page, '#caption'), '', `${id}: subtitle after the reveal in teaching mode`);
    assert.ok((await lines(page, '#direction')) === 1, `${id}: direction after the reveal is ${await lines(page, '#direction')} lines: ${await text(page, '#direction')}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after the reveal, whichever way the learner answers', async () => {
  const bad = [];
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      const k = await lines(page, '#caption');
      if (k > limit) bad.push(`${id} at ${vp.width}: ${k} lines: ${await text(page, '#caption')}`);
    }
    for (const id of GUESS) for (const which of ['right', 'wrong']) {
      await answer(page, id, which);
      const k = await lines(page, '#caption');
      if (!(k >= 1 && k <= limit)) bad.push(`${id} (${which}) at ${vp.width}: ${k} lines after the reveal: ${await text(page, '#caption')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('guess beats keep Continue locked until the learner answers', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const id of GUESS) {
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    assert.equal(await nextLocked(page), true, `${id}: unlocked before a guess`);
    await page.evaluate(() => document.getElementById('next').click());
    assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking', `${id}: a press on a locked Continue moved on`);
  }
  await ctx.close();
});

// ---- this lesson's own numbers and wording
test('four days: day 2 is the only broken promise; a right pick gets a check and a blue frame, a wrong pick is told why', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'four-days'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await page.waitForTimeout(2500);
  const all = (await labels(page)).join(' | ');
  for (const s of ['Out of cars. You drive off in a rival’s car.', 'Out of cars. You walk home with no car.', 'Cars on the lot. You rent one of theirs.', 'Cars on the lot. They get you a rival’s car anyway.']) assert.ok(all.includes(s), 'card text: ' + s);
  assert.equal(await page.locator('[data-opt]').count(), 4);
  await opt('d2')(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(900);
  assert.match(await text(page, '#caption'), /^Yes, day 2: out of cars and no car found\. Day 1 kept the promise/);
  const blue = await page.evaluate(() => [...document.querySelectorAll('#hud path')].filter((e) => /#58c4dd|rgb\(88, 196, 221\)/i.test(e.getAttribute('stroke') || '')).length);
  const green = await page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#83c167|rgb\(131, 193, 103\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.equal(blue, 1, 'one blue frame');
  assert.ok(green >= 1, 'a green check');
  await ctx.close();

  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'four-days', 'wrong');
  const t = await text(w.page, '#caption');
  assert.match(t, /^Blue marks the answer, day 2: out of cars and no car found\. Day 1 kept the promise/);
  assert.match(t, /on days 3 and 4 it says nothing/);
  const red = await w.page.evaluate(() => [...document.querySelectorAll('#hud path, #stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(red >= 1, 'a wrong pick gets a cross');
  await w.ctx.close();
});

test('parts: the sentence names its hypothesis and conclusion, then shrinks to a → b, "if a, then b" and "a implies b"', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // the missing "then" is put back first
  await goTo(page, await idx(page, 'then'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.match(await screenText(page), /If we’re out of cars, then we’ll get you one from our competition\./);
  // then each half gets its name, one beat before the name "conditional statement"
  await goTo(page, await idx(page, 'parts'));
  await settle(page);
  await page.waitForTimeout(500);
  let l = await screenText(page);
  assert.match(l, /hypothesis/); assert.match(l, /conclusion/);
  assert.doesNotMatch(l, /a\s*→\s*b/, 'the letters come after the names');
  await goTo(page, await idx(page, 'conditional'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.match(await screenText(page), /a conditional statement/);
  await goTo(page, await idx(page, 'implies'));
  await settle(page);
  await page.waitForTimeout(500);
  l = await screenText(page);
  assert.match(l, /hypothesis/); assert.match(l, /conclusion/);
  assert.match(l, /a\s*→\s*b/);
  assert.match(l, /if a, then b/);
  assert.match(l, /a implies b/);
  // every letter a (in the big a → b and in the lines below it) is teal, every b gold
  const colors = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex-html span')].filter((e) => /^(a|b)$/.test(e.textContent.trim()) && !e.children.length).map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  assert.ok(colors.length >= 6, `letters found: ${colors.length}`);
  for (const [t, col] of colors) assert.equal(col, t === 'a' ? 'rgb(92, 208, 179)' : 'rgb(240, 172, 95)', `${t} has the color of its part`);
  assert.ok(colors.some(([t]) => t === 'a') && colors.some(([t]) => t === 'b'));
  await ctx.close();
});

test('mars: the conclusion is "it will come as news to you"; a wrong tap is corrected, a right tap checked', async () => {
  const r = await open(LAPTOP, '?mode=learn');
  await answer(r.page, 'mars', 'right');
  assert.match(await text(r.page, '#caption'), /^Yes: the conclusion is “it will come as news to you”/);
  const marks = await r.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#83c167|rgb\(131, 193, 103\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(marks >= 1, 'a check mark');
  await r.ctx.close();
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'mars', 'wrong');
  assert.match(await text(w.page, '#caption'), /^Not quite: blue marks the conclusion/);
  const marks2 = await w.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(marks2 >= 1, 'a cross for a wrong tap');
  await w.ctx.close();
});

test('place people: Ozarks inside both circles, Ohio in the ring, Canada outside; regions numbered 1, 2, 3', async () => {
  const r = await open(LAPTOP, '?mode=learn');
  await answer(r.page, 'place-people', 'right');
  assert.match(await text(r.page, '#caption'), /^Ozarks: region 1, inside both circles\. Ohio: region 2, since Ohio is in the United States\. Canada: region 3, outside both\./);
  for (const s of ['Ozarks resident', 'Ohio resident', 'Canada resident']) assert.ok((await labels(r.page)).includes(s), 'label ' + s);
  // the regions are numbered in the step before, so the learner can tap them
  await goTo(r.page, await idx(r.page, 'regions'));
  await settle(r.page);
  await r.page.waitForTimeout(500);
  const l = await labels(r.page);
  for (const s of ['1', '2', '3']) assert.ok(l.includes(s), 'label ' + s);
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'place-people', 'wrong');
  assert.match(await text(w.page, '#caption'), /^Blue shows where each belongs\. Ohio is in the United States but not the Ozarks/);
  const blue = await w.page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => /rgb\(88, 196, 221\)/.test(getComputedStyle(e).color) && e.textContent.trim() === 'Ohio resident').length);
  assert.equal(blue, 1, 'the right place for Ohio is written in blue');
  await r.ctx.close(); await w.ctx.close();
});

test('place people: a tap anywhere outside the circles (not only the strip next to them) places a person outside both', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'place-people'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await page.waitForTimeout(500);
  await tapSel(page, '[data-region-anchor="a"]');
  await tapSel(page, '[data-region-anchor="b"]');
  // far left and a little above the middle of the stage: well outside the circles
  const hit = await page.evaluate(() => {
    const c = window.scene.cam, o = c.toScreen([0, 0]), r = c.toScreen([4, 0])[0] - o[0];
    return [o[0] - 1.6 * r, o[1] + 0.2 * r];
  });
  await page.mouse.click(hit[0], hit[1]);
  assert.equal(await nextLocked(page), false, 'a far tap placed the third person');
  await ctx.close();
});

test('confess: leap years, ghosts and koala bears, and the first becomes an if-then', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = await screenText(page);
  assert.match(l, /No ghost has a shadow\./);
  assert.match(l, /Koala bears eat nothing but eucalyptus leaves\./);
  assert.match(l, /If a year is a leap year, then it has 366 days\./);
  assert.doesNotMatch(l, /All leap years have 366 days\./);
  assert.match(await text(page, '#caption'), /^A leap year has one extra day, February 29\./);
  await ctx.close();
});

test('ghost: "If a creature is a ghost, it has no shadow" is right; the converse is explained', async () => {
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'ghost', 'wrong');
  const t = await text(w.page, '#caption');
  assert.match(t, /^Blue marks the answer\. Yours says every shadowless thing is a ghost/);
  assert.match(t, /a stone in the dark/);
  const cross = await w.page.evaluate(() => [...document.querySelectorAll('#hud path, #stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(cross >= 1, 'a wrong pick gets a cross');
  // the circles come in the next step
  await goTo(w.page, await idx(w.page, 'ghost-circles'));
  await settle(w.page);
  await w.page.waitForTimeout(500);
  const l = (await labels(w.page)).join(' | ');
  assert.match(l, /ghosts/); assert.match(l, /no shadow/);
  await w.ctx.close();
});

test('your turn: the tempting wrong answer ("it is cold outside") gets its own explanation and a cross; the right one does not', async () => {
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'your-turn', 'wrong');
  const t = await text(w.page, '#caption');
  assert.match(t, /^“It is cold” comes first, but “if” marks the hypothesis: “it is snowing”\./);
  assert.match(t, /Cold is the conclusion\./);
  const red = await w.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(red >= 1, 'a red cross on the wrong tap');
  assert.match(await screenText(w.page), /If it is snowing, then it is cold outside\./, 'the sentence rearranges');
  await w.ctx.close();
  const r = await open(LAPTOP, '?mode=learn');
  await answer(r.page, 'your-turn', 'right');
  const t2 = await text(r.page, '#caption');
  assert.match(t2, /^Right: “if” marks the hypothesis, wherever it sits\./);
  assert.doesNotMatch(t2, /tempting/);
  const red2 = await r.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.equal(red2, 0);
  await r.ctx.close();
});

test('texas: the first statement is not shown, the second and third are; the counter reads 3 of 3 or 1 of 3', async () => {
  const r = await open(LAPTOP, '?mode=learn');
  await answer(r.page, 'texas', 'right');
  assert.ok((await labels(r.page)).includes('3 of 3 right'));
  assert.match(await text(r.page, '#caption'), /^Yes\. Cards 2 and 3 are shown\. Card 1 is not/);
  // the two reasons get a step each: someone who pays the tax, then someone elsewhere who pays none
  await goTo(r.page, await idx(r.page, 'texas-out'));
  await settle(r.page);
  await r.page.waitForTimeout(500);
  assert.match((await labels(r.page)).join(' | '), /pays the tax/);
  await goTo(r.page, await idx(r.page, 'texas-ring'));
  await settle(r.page);
  await r.page.waitForTimeout(500);
  const l = (await labels(r.page)).join(' | ');
  assert.match(l, /lives elsewhere, pays none/); assert.match(l, /pays the tax/);
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'texas', 'wrong');
  assert.ok((await labels(w.page)).includes('1 of 3 right'));
  assert.match(await text(w.page, '#caption'), /^Blue marks the right bin\. Cards 2 and 3 are shown/);
  await r.ctx.close(); await w.ctx.close();
});

test('resolve: four days placed; day 2 stops outside the gold circle and breaks the promise', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'day2'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = await labels(page);
  for (const d of ['day 1', 'day 2', 'day 3', 'day 4', 'day 2 has no place: it breaks the promise']) assert.ok(l.includes(d), d);
  // day 2's dot is outside the big circle; days 1 and 4 are inside it; day 1 is inside the small one
  const geo = await page.evaluate(() => {
    const cam = window.scene.cam;
    const o = cam.toScreen([0, 0]), r = (cam.toScreen([4, 0])[0] - o[0]);
    const at = (name) => { const t = [...document.querySelectorAll('#labels .lbl')].find((e) => e.textContent.trim() === name); const b = t.getBoundingClientRect(); return [b.x - 10, b.y + b.height / 2 + 9]; };
    const d = (name, c, rr) => Math.hypot(at(name)[0] - (o[0] + c[0] * r / 4), at(name)[1] - (o[1] - c[1] * r / 4)) / (rr * r / 4);
    return { r, big: ['day 1', 'day 2', 'day 3', 'day 4'].map((n) => d(n, [0, 0], 4)), small: d('day 1', [-1.12, -0.72], 1.92) };
  });
  assert.ok(geo.big[0] < 1 && geo.big[3] < 1, `days 1 and 4 are inside the big circle: ${geo.big}`);
  assert.ok(geo.big[1] > 1, `day 2 is outside the big circle: ${geo.big[1]}`);
  assert.ok(geo.big[2] > 1, 'day 3 is outside both');
  assert.ok(geo.small < 1, 'day 1 is inside the small circle');
  await ctx.close();
});

test('takeaway: a closing step before the teaser states on screen what to keep', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes right before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = (await labels(page)).join(' | ');
  assert.match(l, /conditional statement/);
  assert.match(l, /hypothesis/); assert.match(l, /conclusion/);
  assert.match(l, /“If” marks the hypothesis/);
  assert.match(l, /broken only when/);
  assert.match(l, /Euler diagram/);
  assert.match(await text(page, '#caption'), /^What to keep/);
  await ctx.close();
});

test('teaser: the tea-party sentences and the question', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = await labels(page);
  for (const s of ['I see what I eat', 'I eat what I see', 'same?']) assert.ok(l.includes(s), s);
  await ctx.close();
});

for (const vp of [LAPTOP, PHONE]) {
  test(`no beat has text running off the screen or a horizontal scroll (${vp.width} px)`, async () => {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 1; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(700);
      const bad = await page.evaluate(() => {
        const out = [];
        for (const l of document.querySelectorAll('#labels .lbl')) {
          if (!l.textContent.trim() || l.style.opacity === '0') continue;
          const r = l.getBoundingClientRect();
          if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) out.push(l.textContent.trim() + ' off screen');
        }
        if (document.documentElement.scrollWidth > innerWidth) out.push('horizontal scroll');
        return out;
      });
      assert.deepEqual(bad, [], `beat ${i} at ${vp.width}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
