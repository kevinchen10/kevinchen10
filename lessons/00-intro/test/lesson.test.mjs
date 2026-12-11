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
const tmp = join(mkdtempSync(join(tmpdir(), 'intro-')), '00-intro'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 8000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) {
  const [x, y] = await toScreen(page, p);
  await page.mouse.click(x, y);
}
async function dragHouse(page, to) {
  const from = await page.evaluate(() => { const e = document.querySelector('#stage [aria-label="Drag the house"]'); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const [tx, ty] = await toScreen(page, to);
  await page.mouse.move(from[0], from[1]);
  await page.mouse.down();
  await page.mouse.move((from[0] + tx) / 2, (from[1] + ty) / 2, { steps: 4 });
  await page.mouse.move(tx, ty, { steps: 4 });
  await page.mouse.up();
}
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const captionLines = (page) => page.evaluate(() => {
  const c = document.querySelector('#caption .cap'); if (!c) return 0;
  const lh = parseFloat(getComputedStyle(document.getElementById('caption')).lineHeight);
  return Math.round(c.getBoundingClientRect().height / lh);
});
const directionLines = (page) => page.evaluate(() => {
  const c = document.querySelector('#direction .cap'); if (!c) return 0;
  const lh = parseFloat(getComputedStyle(document.getElementById('direction')).lineHeight);
  return Math.round(c.getBoundingClientRect().height / lh);
});

test('every beat has a full guide: learn, teach, ask, answer', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.ok(beats.length >= 40, `only ${beats.length} beats`);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), 'duplicate id ' + b.id); ids.add(b.id);
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k], /\x6aacobs|\x68arold|exercise/i, `${b.id} guide.${k} names the book`);
  }
  assert.equal(beats[0].id, 'quote', 'the quote is the first beat');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Euclid, the Surfer, and the Spotter');
  await ctx.close();
});

// the first-timer order: each object is shown before it is named or asked about, and the lesson ends with a takeaway before the teaser
const ORDER = ['quote', 'euclid', 'first-job', 'tools', 'segment', 'segment-name', 'compass', 'second-circle', 'where-circles', 'why-equal', 'equilateral', 'island', 'shipwreck',
  'spotter', 'spotter-corners', 'spotter-paths', 'spotter-guess', 'spot-d', 'spot-e', 'spotter-measure', 'spotter-map', 'spotter-reveal', 'spotter-why',
  'surfer', 'surfer-house', 'surfer-paths', 'right-angle', 'perpendicular', 'surfer-three', 'surfer-guess', 'surfer-d', 'surfer-measure', 'confess', 'trade',
  'not-proof', 'reasoning', 'reasoning-seen', 'your-turn', 'takeaway', 'teaser'];

test('the beats come in the first-timer order: tools before the segment, the circle before the guess, names after the pictures', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.length, 40);
  assert.deepEqual(ids, ORDER);
  // each new word is in italics in the caption of the beat that first shows it
  const learn = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide.learn])));
  for (const [id, word] of [['tools', 'straightedge'], ['tools', 'compass'], ['segment', 'segment'], ['segment', 'points'], ['equilateral', 'equilateral'],
    ['spotter', 'spotter'], ['right-angle', 'right angle'], ['perpendicular', 'perpendicular'], ['euclid', 'geometry'], ['euclid', 'figures'], ['surfer', 'surfer'], ['not-proof', 'infinitely many'], ['reasoning', 'reasoning']]) {
    assert.ok(learn[id].includes(`*${word}*`), `${id} defines *${word}*`);
  }
  // the confession takes back the earlier question about the surfer's best spot
  assert.match(learn['surfer-guess'], /best spot/);
  assert.match(learn.confess, /^I have to confess: I asked for the surfer’s best spot/);
  assert.match(learn.confess, /every spot we measured/); // never claims more than was measured
  // every tap question tells the learner to press check
  for (const id of ['where-circles', 'spotter-guess', 'surfer-guess', 'your-turn']) assert.match(learn[id], /check/, id);
  // guess directions name what to tap
  for (const id of ['where-circles', 'spotter-guess', 'surfer-guess', 'your-turn']) assert.match(learn[id], /Tap (that spot on the screen|a spot on the island)/, id);
  await ctx.close();
});

test('the takeaway beat comes right before the teaser and lists the four things to keep on screen', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const t = await idx(page, 'takeaway');
  assert.ok(t > 0, 'no takeaway beat');
  assert.equal(t + 1, await idx(page, 'teaser'));
  await goTo(page, t);
  await page.waitForFunction(() => document.body.dataset.beatId === 'takeaway' && document.body.dataset.mode === 'done', null, { timeout: 15000 });
  await page.waitForTimeout(300);
  const shown = await page.evaluate(() => document.getElementById('labels').innerText.replace(/\s+/g, ' '));
  for (const s of ['equilateral triangle', 'at the center', 'corners', '10.4 km', 'Only reasoning makes sure']) assert.ok(shown.includes(s), `takeaway shows "${s}": ${shown}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every beat shows a one-line direction', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const cap = await page.evaluate(() => { const c = document.getElementById('caption'); return { t: c.textContent.trim(), shown: getComputedStyle(c).display !== 'none' }; });
    assert.equal(cap.t, '', `beat ${i} shows subtitle text in teaching mode`);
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
      let m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines before: ${await text(page, '#caption')}`);
      if (m === 'asking') {
        await page.mouse.click(vp.width / 2, vp.height / 2 - 20); // a real tap on the stage makes the guess
        await page.evaluate(() => document.getElementById('next').click());
        await page.waitForFunction(() => ['done', 'exploring', 'asking'].includes(document.body.dataset.mode));
        await page.waitForTimeout(150);
      } else if (m === 'exploring') {
        await page.evaluate(() => window.player.gate.spec.autoComplete());
        await page.evaluate(() => document.getElementById('next').click());
        await page.waitForFunction(() => ['done', 'asking'].includes(document.body.dataset.mode));
        await page.waitForTimeout(150);
      } else continue;
      assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines after: ${await text(page, '#caption')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

for (const [id, label] of [['spotter-measure', 'spotter'], ['surfer-measure', 'surfer']]) {
  test(`${label}: Continue unlocks after three dragged pins, and the screen says how many are left`, async () => {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    const i = await idx(page, id);
    assert.ok(i > 0, 'no beat ' + id);
    await goTo(page, i);
    await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 8000 });
    await page.waitForSelector('#stage [aria-label="Drag the house"]');
    const panel = () => page.evaluate(() => document.getElementById('labels').innerText);
    assert.match(await panel(), /pins 0 of 3/);
    assert.equal(await nextLocked(page), true);
    const spots = [[3, 2], [8, 1.6], [6, 7]];
    for (let k = 0; k < 3; k++) {
      await dragHouse(page, spots[k]);
      await page.waitForTimeout(80);
      if (k < 2) {
        assert.match(await panel(), new RegExp(`pins ${k + 1} of 3`));
        assert.equal(await nextLocked(page), true, `unlocked after ${k + 1} pins`);
        assert.match(await text(page, '#caption'), new RegExp(`${2 - k} more`));
      }
    }
    assert.match(await panel(), /pins 3 of 3/);
    assert.equal(await nextLocked(page), false);
    assert.match(await text(page, '#caption'), /continue/i);
    // dropping a pin on top of an earlier one does not count twice
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`${label}: a second pin on the same spot does not count`, async () => {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 8000 });
    await dragHouse(page, [3, 2]);
    await dragHouse(page, [3.05, 2.02]);
    await page.waitForTimeout(80);
    assert.match(await page.evaluate(() => document.getElementById('labels').innerText), /pins 1 of 3/);
    await ctx.close();
  });
}

test('your turn: a learner who taps near the middle of a beach is spoken to', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  assert.ok(i > 0);
  await goTo(page, i);
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
  await tapWorld(page, [6.4, 0.3]);
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  const t = await text(page, '#caption');
  assert.match(t, /You picked/);
  assert.match(t, /22\.4|22\.1/);
  assert.match(t, /24/);
  assert.match(t, /zero/);
  assert.match(t, /12 km/);
  await ctx.close();

  // a tap on a corner is right and gets a different line
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i);
  await b.page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
  await tapWorld(b.page, [11.7, 0.2]);
  await b.page.evaluate(() => document.getElementById('next').click());
  await b.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  const t2 = await text(b.page, '#caption');
  assert.doesNotMatch(t2, /You picked/);
  assert.match(t2, /24/);
  await b.ctx.close();
});

test('locked guess beats ignore a tap on the next zone', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'where-circles'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
  await page.evaluate(() => document.getElementById('next').click());
  assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking');
  assert.match(await text(page, '#direction'), /Tap/);
  await ctx.close();
});

test('the surfer guess gets no mark, and every measured pin reads 10.4 at the confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await idx(page, 'surfer-guess');
  await goTo(page, g);
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
  await tapWorld(page, [2, 1]);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  const c = await idx(page, 'confess');
  assert.equal(c, g + 3);
  // go through spot D, the explore and the confession
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'surfer-d' && document.body.dataset.mode === 'done', null, { timeout: 15000 });
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 8000 });
  await page.evaluate(() => window.player.gate.spec.autoComplete());
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'confess' && document.body.dataset.mode === 'done', null, { timeout: 15000 });
  const labels = await page.evaluate(() => document.getElementById('labels').innerText);
  assert.match(labels, /measured: all 10\.4 km/);
  assert.match(labels, /you: 10\.4 km/);
  await ctx.close();
});

// ---- what a learner sees of the reveals
// The DOM order of #world is the paint order: later children are drawn on top.
const worldOrder = (page) => page.evaluate(() => {
  const kids = [...document.getElementById('world').children];
  const heat = kids.findIndex((k) => k.querySelector('[clip-path]'));
  const marks = [];
  kids.forEach((k, i) => { if (/#83c167|#fc6255|rgb\(131, 193, 103\)|rgb\(252, 98, 85\)/i.test(k.outerHTML)) marks.push(i); });
  return { heat, marks };
});
// resume lands on a beat with the learner's real taps already made
async function tapThenGo(page, guessId, p, targetId) {
  await goTo(page, await idx(page, guessId));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
  await tapWorld(page, p);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  await goTo(page, await idx(page, targetId));
  await page.waitForFunction((t) => document.body.dataset.beatId === t && document.body.dataset.mode === 'done', targetId, { timeout: 15000 });
  await page.waitForTimeout(300);
}

test('the surfer confession puts no right or wrong mark on the guess', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await tapThenGo(page, 'surfer-guess', [2, 1], 'confess');
  const { heat, marks } = await worldOrder(page);
  assert.ok(heat >= 0, 'no heat map');
  assert.equal(marks.length, 0, `a right/wrong mark appeared on the surfer guess: ${marks}`);
  await ctx.close();
});

test('your turn: the right/wrong mark is drawn above the heat map', async () => {
  for (const p of [[11.7, 0.2], [3, 6]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'your-turn'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
    await tapWorld(page, p);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
    await page.waitForTimeout(300);
    const { heat, marks } = await worldOrder(page);
    assert.ok(heat >= 0);
    assert.ok(marks.length > 0 && marks.every((m) => m > heat), `mark under the heat map at ${p}: heat ${heat}, marks ${marks}`);
    await ctx.close();
  }
});

test('spotter reveal: a guess within 1.5 km of the center gets a check, a corner guess gets no mark', async () => {
  const near = await open(LAPTOP, '?mode=learn');
  await tapThenGo(near.page, 'spotter-guess', [5.4, 2.9], 'spotter-reveal'); // about 1.1 km from the center
  let o = await worldOrder(near.page);
  assert.ok(o.marks.length > 0, 'no check for a guess near the center');
  assert.ok(o.marks.every((m) => m > o.heat), 'check is under the heat map');
  await near.ctx.close();
  const far = await open(LAPTOP, '?mode=learn');
  await tapThenGo(far.page, 'spotter-guess', [11.2, 0.5], 'spotter-reveal');
  o = await worldOrder(far.page);
  assert.equal(o.marks.length, 0, 'a mark appeared for a corner guess');
  await far.ctx.close();
});

for (const vp of [LAPTOP, PHONE]) {
  test(`not-proof: the "?" spot is clear of every pin and well inside the island (${vp.width} px)`, async () => {
    const { ctx, page } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'surfer-measure'));
    await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 8000 });
    const pins = [[6, 8.2], [5, 7.3], [7, 7.3]];
    for (const p of pins) { await dragHouse(page, p); await page.waitForTimeout(80); }
    await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.beatId === 'confess' && document.body.dataset.mode === 'done', null, { timeout: 15000 });
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.beatId === 'trade' && document.body.dataset.mode === 'done', null, { timeout: 15000 });
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.beatId === 'not-proof' && document.body.dataset.mode === 'done', null, { timeout: 15000 });
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const c = window.scene.cam;
      const o = c.toScreen([0, 0]), x1 = c.toScreen([1, 0]), y1 = c.toScreen([0, 1]);
      const sx = x1[0] - o[0], sy = y1[1] - o[1];
      const w = (q) => [(q[0] - o[0]) / sx, (q[1] - o[1]) / sy];
      const circles = [...document.querySelectorAll('#world circle')].map((e) => { const b = e.getBoundingClientRect(); return { fill: e.getAttribute('fill') || getComputedStyle(e).fill, r: b.width / 2, q: w([b.x + b.width / 2, b.y + b.height / 2]) }; });
      const q = circles.filter((e) => /#ffffff|rgb\(255, 255, 255\)/i.test(e.fill) && e.r > 6.5);
      return { q: q.map((e) => e.q), others: circles.filter((e) => !/#ffffff|rgb\(255, 255, 255\)/i.test(e.fill)).map((e) => e.q), n: q.length };
    });
    assert.equal(r.n, 1, 'expected one white "?" dot, got ' + r.n);
    const [x, y] = r.q[0], H = 6 * Math.sqrt(3), S3 = Math.sqrt(3);
    const dists = [y, (S3 * x - y) / 2, (S3 * (12 - x) - y) / 2]; // to AB, CA, BC
    assert.ok(Math.min(...dists) >= 1.45, `"?" at (${x.toFixed(1)}, ${y.toFixed(1)}) is ${Math.min(...dists).toFixed(2)} km from a side`);
    const taken = [...pins, [3, 2].map((v) => v), ...r.others];
    for (const t of [...pins, [4.8, 2.6]]) assert.ok(Math.hypot(t[0] - x, t[1] - y) >= 1, `"?" is ${Math.hypot(t[0] - x, t[1] - y).toFixed(2)} km from ${t}`);
    void taken; void H;
    await ctx.close();
  });
}

test('your turn: the caption tells the learner their own total, and extra pins read sensibly', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
  await tapWorld(page, [6.2, 0.4]);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
  const own = (await page.evaluate(() => document.getElementById('labels').innerText)).match(/you: (\d+\.\d) km/)[1];
  assert.ok(Number(own) < 22.4 + 1 && own !== '22.4', 'tap should not read exactly 22.4: ' + own);
  assert.ok((await text(page, '#caption')).includes(own + ' km'), `caption lacks the learner's own total ${own}: ${await text(page, '#caption')}`);
  await ctx.close();

  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, await idx(b.page, 'surfer-measure'));
  await b.page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 8000 });
  for (const p of [[3, 2], [8, 1.6], [6, 7], [5, 4.5]]) { await dragHouse(b.page, p); await b.page.waitForTimeout(80); }
  const panel = await b.page.evaluate(() => document.getElementById('labels').innerText);
  assert.doesNotMatch(panel, /pins 4 of 3/);
  assert.match(await text(b.page, '#caption'), /enough pins/i);
  await b.ctx.close();
});

// do two visible pieces of text on the stage overlap? (text elements only, by their drawn boxes)
const textBoxes = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((t) => t.textContent.trim()).map((t) => { const r = t.getBoundingClientRect(); return { s: t.textContent.trim(), x: r.x, y: r.y, w: r.width, h: r.height }; }));
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('spotter measure: the label of point E does not sit under a side label', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'spotter-measure'));
  await settle(page);
  await page.waitForTimeout(1200);
  const boxes = await textBoxes(page);
  const e = boxes.find((b) => /^E\b/.test(b.s));
  assert.ok(e, 'E label present');
  for (const b of boxes.filter((x) => x.s === '12 km')) assert.ok(!hit(e, b), 'E label overlaps a 12 km label');
  await ctx.close();
});

test('not-proof: the question mark does not overprint a pin label', async () => {
  const { ctx, page } = await open({ width: 390, height: 844, isMobile: true, hasTouch: true }, '?mode=teach');
  await goTo(page, await idx(page, 'not-proof'));
  await page.waitForTimeout(2500);
  const boxes = await textBoxes(page);
  const q = boxes.find((b) => b.s === '?');
  assert.ok(q, '? present');
  for (const b of boxes.filter((x) => x !== q && /\d/.test(x.s) && x.w < 90)) assert.ok(!hit(q, b), `? overlaps ${b.s}`);
  await ctx.close();
});

test('equilateral label is not struck through by the triangle on a phone', async () => {
  const { ctx, page } = await open({ width: 390, height: 844, isMobile: true, hasTouch: true }, '?mode=teach');
  await goTo(page, await idx(page, 'where-circles'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
  await tapWorld(page, [2.3, 3.2]);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 15000 });
  // the word comes two steps later, after the reason the sides are equal
  await goTo(page, await idx(page, 'equilateral'));
  await page.waitForFunction(() => document.body.dataset.beatId === 'equilateral' && document.body.dataset.mode === 'done', null, { timeout: 15000 });
  await page.waitForTimeout(1500);
  const w = await page.evaluate(() => { const t = [...document.querySelectorAll('#labels .lbl')].find((x) => x.textContent.trim() === 'equilateral'); const r = t.getBoundingClientRect(); const lines = [...document.querySelectorAll('#stage line, #stage path')].filter((l) => { const b = l.getBoundingClientRect(); return b.width > 0 && b.width < 380 && b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom; }); return { n: lines.length, r: { x: r.x, y: r.y, w: r.width, h: r.height }, tri: window.scene.cam.toScreen([0, 0]) }; });
  assert.equal(w.n, 0, 'lines cross the word');
  await ctx.close();
});

test('your turn: the beach-middle caption fits three lines on a phone and two on a laptop', async () => {
  for (const [vp, max] of [[PHONE, 3], [LAPTOP, 2]]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'your-turn'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
    await tapWorld(page, [6.4, 0.3]);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 8000 });
    await page.waitForTimeout(800);
    const lines = await page.evaluate(() => { const el = document.querySelector('#caption'); return Math.round(el.querySelector('.cap').getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)); });
    assert.ok(lines <= max, `${lines} lines`);
    await ctx.close();
  }
});

test('where-circles: a wrong tap is told so and the yellow dot is explained; a right tap is told so', async () => {
  for (const [p, re] of [[[0.5, 2.5], /not at your yellow dot/], [[2.3, 3.2], /right where your yellow dot was/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'where-circles'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 8000 });
    await tapWorld(page, p);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 15000 });
    assert.match(await text(page, '#caption'), re);
    const o = await worldOrder(page);
    if (p[0] < 1) assert.equal(o.marks.length, 0, 'a wrong tap left a mark');
    else assert.ok(o.marks.length > 0, 'a close tap got no check');
    await ctx.close();
  }
});

test('spot D shows the length of each of its three paths on the paths', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'spot-d'));
  await page.waitForFunction(() => document.body.dataset.beatId === 'spot-d' && document.body.dataset.mode === 'done', null, { timeout: 15000 });
  await page.waitForTimeout(400);
  const shown = await page.evaluate(() => document.getElementById('labels').innerText.replace(/\s+/g, ' '));
  for (const n of ['4.4', '9.1', '8.0']) assert.ok(shown.includes(n), `path length ${n} is on screen: ${shown}`);
  await ctx.close();
});
