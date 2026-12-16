// "The Coordinate Plane; Graphs of Equations; Circles" in the browser, on a laptop (1093 x 530, mouse) and a phone held sideways
// (844 x 390, touch): the beats and their guides, the held guess and its judging, the explore, the typed your turn, and the
// reveals' end states.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS } from '../../shared/test/helpers.mjs';

const DIR = 'ap-01-9-the-coordinate-plane-graphs-of-equations-circles';
const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ap019l-')), DIR); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const BEATS = 32;
const BLUE = 'rgb(88, 196, 221)';
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q = '?mode=learn') {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const caption = (page) => page.evaluate(() => document.getElementById('caption').textContent.replace(/[\s​⁠]+/g, ' ').trim());
async function at(vp, id, q) {
  const o = await open(vp, q);
  await goTo(o.page, await idx(o.page, id));
  await settle(o.page);
  return o;
}
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const marks = (page) => page.evaluate(() => {
  const on = (c) => [...document.querySelectorAll('svg *')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && getComputedStyle(e).opacity !== '0' && +(e.getAttribute('opacity') ?? 1) > 0).length;
  return { right: on('#83c167'), wrong: on('#fc6255') };
});
// every visible label's text, spaces dropped (KaTeX writes x² as "x2" and draws √ as a picture, so √29 reads "29")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
// the lesson's own circles (data-fig="circle"), as drawn now: their stroke and screen box
const circles = (page) => page.evaluate(() => [...document.querySelectorAll('[data-fig="circle"]')].filter((e) => +(e.getAttribute('opacity') ?? 1) > 0)
  .map((e) => { const r = e.getBoundingClientRect(); return { stroke: e.getAttribute('stroke'), dash: e.getAttribute('stroke-dasharray'), w: r.width, h: r.height }; }));
const dotsAt = (page, pts, color) => page.evaluate(([ps, c]) => ps.map((p) => {
  const q = window.scene.cam.toScreen(p);
  return [...document.querySelectorAll('circle')].some((e) => Math.hypot(+e.getAttribute('cx') - q[0], +e.getAttribute('cy') - q[1]) < 1.5 && (e.getAttribute('fill') || '').toLowerCase() === c && +(e.getAttribute('opacity') ?? 1) > 0);
}), [pts, color]);

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only; nothing is taken back', async () => {
  const { ctx, page } = await open(LAPTOP);
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats[0].id, 'quote');
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `two beats are called ${b.id}`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 150, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d|colour|centre|grey/i);
  }
  assert.deepEqual(beats.map((b) => b.id), ['quote', 'city', 'corners-guess', 'plane', 'address-guess', 'regions', 'strip-guess',
    'distance', 'closer-guess', 'midpoint-guess', 'midpoint', 'on-graph-guess', 'plot-line', 'parabola', 'intercept-guess',
    'intercepts', 'find-five', 'circle', 'circle-guess', 'circle-graph', 'diameter', 'expanded', 'complete-guess', 'complete',
    'symmetry', 'sym-guess', 'origin', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser']);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Coordinate Plane; Graphs of Equations; Circles');
  assert.equal(await page.title(), 'The Coordinate Plane; Graphs of Equations; Circles');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['c12', true], ['c4', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'corners-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 12 corners: right/ : /^You picked 4 corners/);
    assert.ok(await tinted(page, /^4\+8=12$/, BLUE), 'the 12 in blue');
    const l = (await labels(page)).join(' | ');
    assert.match(l, /\(x−6\)2\+\(y−6\)2=25/);
    assert.match(l, /0\+25,25\+0,9\+16,16\+9/);
    assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('[data-fig="corner"]')].filter((e) => +(e.getAttribute('opacity') ?? 1) > 0).length), 12);
    assert.equal((await circles(page)).length, 1);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "find-five" keeps Continue locked until three corners exactly 5 away; the readout measures the gaps`, async () => {
    const { ctx, page, errors } = await at(vp, 'find-five');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const rows = async () => (await labels(page)).join(' | ');
    assert.match(await rows(), /across=2/);
    assert.match(await rows(), /up=1/);
    assert.match(await rows(), /distance=5≈2\.24/);
    await dragWorld(page, [8, 7], [11, 6]);
    assert.match(await rows(), /across=5/);
    assert.match(await rows(), /distance=25=5/);
    assert.equal(await nextLocked(page), true, 'after one corner');
    await dragWorld(page, [11, 6], [7, 8]);
    assert.equal(await nextLocked(page), true, 'a corner √5 away does not count');
    await dragWorld(page, [7, 8], [6, 11]);
    assert.equal(await nextLocked(page), true, 'after two corners');
    await dragWorld(page, [6, 11], [9, 10]);
    assert.match(await rows(), /across=3/);
    assert.match(await rows(), /up=4/);
    assert.equal(await nextLocked(page), false, 'after three corners');
    assert.match(await text(), /● ● ●/);
    assert.deepEqual(await dotsAt(page, [[11, 6], [6, 11], [9, 10]], '#ffffff'), [true, true, true]);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; √7 and 36 get a cross and their hints; 6 opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  await type('√(7)');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*4 and 25 on the left/);
  await type('36');
  assert.match(await msg(), /✗[\s\S]*That’s r²|✗[\s\S]*That's r²/);
  await type('√(11)');
  assert.match(await msg(), /✗[\s\S]*25 too/);
  await type('5');
  assert.match(await msg(), /✗[\s\S]*Complete the square/);
  await type('6.0');
  assert.doesNotMatch(await msg(), /✓/);
  await type('6');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: 6 and Check; no x, π, ± or ^ key', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['6', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  for (const k of ['x', 'π', '±', '^']) assert.equal(await page.evaluate((s) => !!document.querySelector(`.ap-keys [data-key="${s}"]`), k), false, `no ${k} key`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after the √7 hint keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(VIEWPORTS.phone360, 'your-turn');
  for (const k of ['√', '7', ')', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
  await o.page.waitForTimeout(150);
  const r = await o.page.evaluate(() => {
    const b = document.querySelector('#caption .cap').getBoundingClientRect();
    return { vh: innerHeight, msg: document.querySelector('.ap-msg').textContent, band: { top: b.top, bottom: b.bottom }, keys: [...document.querySelectorAll('.ap-keys .k')].map((k) => { const q = k.getBoundingClientRect(); return { key: k.dataset.key, top: q.top, bottom: q.bottom }; }) };
  });
  assert.match(r.msg, /✗/);
  for (const k of r.keys) {
    assert.ok(k.top >= 0 && k.bottom <= r.vh + 0.5, `key ${k.key} off screen`);
    assert.ok(k.bottom <= r.band.top + 0.5 || k.top >= r.band.bottom, `key ${k.key} under the subtitle`);
  }
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: the reveals end on the right results`, async () => {
    const o = await open(vp);
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); return (await labels(o.page)).join(' | '); };
    const picked = async (id, opt) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); await o.page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(o.page); return (await labels(o.page)).join(' | '); };
    assert.match(await end('plane'), /\(2,3\)/);
    assert.match(await picked('address-guess', 'w1'), /\(−3,2\)/);
    assert.ok(await tinted(o.page, /^\(−3,2\)$/, BLUE), 'address-guess: the point named in blue');
    assert.match(await end('regions'), /y=−1/);
    await end('distance');
    assert.ok(await tinted(o.page, /^d=5$/, BLUE), 'distance: d = 5 in blue');
    assert.match((await labels(o.page)).join(' | '), /4\+3=7/);
    await picked('closer-guess', 'same');
    assert.ok(await tinted(o.page, /^29<34$/, BLUE), 'closer-guess: √29 < √34 in blue');
    assert.match((await labels(o.page)).join(' | '), /d\(P,A\)=52\+22=29/);
    assert.match(await end('midpoint'), /\(6,6\)/);
    assert.ok(await tinted(o.page, /^M=\(6,6\)$/, BLUE), 'midpoint: (6, 6) in blue');
    assert.match(await picked('on-graph-guess', 'w1'), /\(2,1\)/);
    assert.match(await end('plot-line'), /y=3x−2/);
    assert.match(await end('parabola'), /y=x2−3/);
    assert.match(await end('intercepts'), /x=±3/);
    assert.match(await end('intercepts'), /y=02−3=−3/);
    assert.match(await end('circle'), /\(x−6\)2\+\(y−6\)2=25/);
    assert.equal((await circles(o.page)).length, 1, 'circle: one circle');
    assert.match(await picked('circle-guess', 'w2'), /\(x−3\)2\+\(y\+2\)2=16/);
    await end('circle-graph');
    assert.deepEqual(await dotsAt(o.page, [[3, -2]], '#58c4dd'), [true], 'circle-graph: the center in blue');
    assert.match(await end('diameter'), /\(x−3\)2\+\(y−3\)2=20/);
    assert.match(await end('diameter'), /r2=\(3−1\)2\+\(3−7\)2=20/);
    assert.match(await end('expanded'), /x2\+y2−6x\+4y−3=0/);
    assert.match(await picked('complete-guess', '64'), /x2\+8x\+16=\(x\+4\)2/);
    assert.match(await end('complete'), /\(x\+4\)2\+\(y−1\)2=9/);
    assert.match(await end('symmetry'), /y=x2−3/);
    assert.match(await picked('sym-guess', 'yaxis'), /x=y2−2/);
    assert.match(await end('origin'), /y=x3−4x/);
    assert.match(await end('your-turn-why'), /\(x\+2\)2\+\(y−5\)2=36/);
    assert.ok(await tinted(o.page, /=36/, BLUE), 'your-turn-why: 36 in blue');
    const cs = await circles(o.page);
    assert.equal(cs.length, 2, 'your-turn-why: the circle and the dashed √7 circle');
    assert.ok(cs.some((c) => c.dash), 'the √7 circle is dashed');
    assert.equal(await o.page.evaluate(() => document.querySelectorAll('[data-ap="arrow"]').length), 0, 'the arcs left with their line');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// phone360 (the narrowest phone, upright): each side zone and the lesson's side margin leave about 212 px for a figure, so
// these beats frame a tighter box there; the planes and the teaser's pool get at least the px per unit asked here
const MIN_UNIT = { plane: 19, 'address-guess': 20, 'your-turn-why': 16, teaser: 16 };
for (const mode of ['learn', 'teach']) {
  test(`phone360 ${mode}: the planes and the teaser's pool use the width (px per unit)`, async () => {
    const o = await open(VIEWPORTS.phone360, `?mode=${mode}`);
    const got = {};
    for (const id of Object.keys(MIN_UNIT)) {
      await goTo(o.page, await idx(o.page, id));
      await settle(o.page);
      got[id] = await o.page.evaluate(() => Math.round(window.scene.cam.s * 10) / 10);
    }
    for (const [id, min] of Object.entries(MIN_UNIT)) assert.ok(got[id] >= min, `${id}: ${got[id]} px per unit, want ${min}+ (${JSON.stringify(got)})`);
    // going to the teaser replays the takeaway, whose list (teaching mode, 360 px) warns of a long item: not this test's subject
    assert.deepEqual(o.errors.filter((e) => !/^CH8\.list: an item takes more than 3 lines/.test(e)), []);
    await o.ctx.close();
  });
}

// "closer-guess": the label P(−1, 1) touches neither axis nor any axis number, on every stage and in both modes
for (const [name, vp] of [['phone360', VIEWPORTS.phone360], ['phone', VIEWPORTS.phone], ['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "closer-guess" keeps the label P(−1, 1) clear of the axes and their numbers`, async () => {
    for (const mode of ['learn', 'teach']) {
      const o = await at(vp, 'closer-guess', `?mode=${mode}`);
      await o.page.locator('[data-opt="P"]').first().click();
      await finishGuess(o.page);
      const r = await o.page.evaluate(() => {
        const box = (e) => { const q = e.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom }; };
        const lab = [...document.querySelectorAll('.lbl')].find((e) => getComputedStyle(e).opacity !== '0' && /^P\(.1,1\)$/.test(e.textContent.replace(/[\s​⁠]+/g, '')));
        const o0 = window.scene.cam.toScreen([0, 0]);
        const nums = [...document.querySelectorAll('[data-ap="num"]')].filter((e) => e.textContent.trim() && +(e.getAttribute('opacity') ?? 1) > 0).map((e) => Object.assign(box(e), { s: e.textContent }));
        return { lab: lab && box(lab), ax: o0[0], ay: o0[1], nums };
      });
      assert.ok(r.lab, `${mode}: no label P(−1, 1)`);
      const gap = 2, L = r.lab;
      assert.ok(L.r <= r.ax - gap || L.l >= r.ax + gap, `${mode}: the label (${L.l.toFixed(1)}–${L.r.toFixed(1)}) runs into the y-axis at x = ${r.ax.toFixed(1)}`);
      assert.ok(L.b <= r.ay - gap || L.t >= r.ay + gap, `${mode}: the label (${L.t.toFixed(1)}–${L.b.toFixed(1)}) runs into the x-axis at y = ${r.ay.toFixed(1)}`);
      for (const n of r.nums) assert.ok(L.r <= n.l || L.l >= n.r || L.b <= n.t || L.t >= n.b, `${mode}: the label covers the axis number ${n.s}`);
      assert.deepEqual(o.errors, []);
      await o.ctx.close();
    }
  });
}

// ---------------------------------------------------------------- upright phones: nothing under the Back and Continue zones
// Every beat, in both modes, once settled (and a guess again after its reveal): no text of a label, equation, card or box may
// lie under #back or #next (each zone is a full-height strip at the side of the stage).
const underZones = (page) => page.evaluate(() => {
  const out = [];
  const op = (el) => { let o = 1; for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
  const zones = ['back', 'next'].map((s) => [s, document.getElementById(s).getBoundingClientRect()]);
  // a card's words are left out (how they fit inside the card is the kit's to settle); the card itself must sit clear
  for (const el of document.querySelectorAll('[data-card="frame"]')) {
    if (op(el) < 0.15) continue;
    const q = el.getBoundingClientRect();
    for (const [z, b] of zones) if (Math.min(q.right, b.right) - Math.max(q.left, b.left) > 0.5 && Math.min(q.bottom, b.bottom) - Math.max(q.top, b.top) > 0.5) out.push(`a card under ${z}`);
  }
  for (const el of document.querySelectorAll('#labels .lbl')) {
    if (op(el) < 0.15 || el.hasAttribute('data-card')) continue;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) for (const [z, b] of zones) {
        if (Math.min(q.right, b.right) - Math.max(q.left, b.left) > 0.5 && Math.min(q.bottom, b.bottom) - Math.max(q.top, b.top) > 0.5) out.push(`"${el.textContent.replace(/[​⁡\s]+/g, '')}" under ${z}`);
      }
    }
  }
  return [...new Set(out)];
});
for (const [name, vp] of [['phone360', VIEWPORTS.phone360], ['phone', VIEWPORTS.phone]]) {
  for (const mode of ['learn', 'teach']) {
    test(`${name} ${mode}: no text runs under the Back or Continue zone, in any beat`, async () => {
      const o = await open(vp, `?mode=${mode}`);
      const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
      const bad = [];
      for (let i = 1; i < ids.length; i++) {
        await goTo(o.page, i); await settle(o.page);
        await o.page.waitForTimeout(250);
        for (const h of await underZones(o.page)) bad.push(`${ids[i]}: ${h}`);
        if (await o.page.evaluate(() => document.body.dataset.mode === 'asking' && !!document.querySelector('[data-opt]'))) {
          await o.page.locator('[data-opt]').first().click(); await finishGuess(o.page);
          for (const h of await underZones(o.page)) bad.push(`${ids[i]} revealed: ${h}`);
        }
      }
      assert.deepEqual(bad, []);
      assert.deepEqual(o.errors.filter((e) => !/^CH8\.list: an item takes more than 3 lines/.test(e)), []);
      await o.ctx.close();
    });
  }
}

// ---------------------------------------------------------------- upright phones: the guess boxes and the plane do not overlap
// Each guess on the plane, asking and after its reveal: the plane stops above the boxes (a black floor covers the band the
// boxes take, the whole width, down to the bottom of the stage), no plane number shows in that band, and no part of the figure
// (a world shape that is not the plane or a curve, which the floor cuts) touches a box.
const PLANE_GUESSES = ['address-guess', 'strip-guess', 'closer-guess', 'midpoint-guess', 'on-graph-guess', 'intercept-guess', 'circle-guess', 'sym-guess'];
const boxesVsPlane = (page) => page.evaluate(() => {
  const R = (e) => e.getBoundingClientRect();
  const boxes = [...document.querySelectorAll('[data-opt]')].map(R);
  const top = Math.min(...boxes.map((b) => b.top));
  const fl = document.querySelector('[data-fig="floor"]');
  const out = [];
  if (!fl || +(fl.getAttribute('opacity') ?? 1) < 0.99) out.push('no floor under the boxes');
  else {
    const f = R(fl);
    if (f.top > top - 4 || f.left > 0.5 || f.right < innerWidth - 0.5 || f.bottom < innerHeight - 0.5) out.push(`floor ${JSON.stringify([f.left, f.top, f.right, f.bottom].map(Math.round))} does not cover the band from ${Math.round(top)}`);
  }
  const fTop = fl ? R(fl).top : top;
  for (const t of document.querySelectorAll('[data-ap="num"]')) {
    if (t.style.display === 'none' || !t.textContent.trim()) continue;
    const r = R(t);
    if (r.bottom > fTop + 0.5) out.push(`plane number ${t.textContent} at ${Math.round(r.top)}-${Math.round(r.bottom)} below the floor's top ${Math.round(fTop)}`);
  }
  for (const m of window.scene.mobs) {
    if (m.space !== 'world' || !m.el || !m.el.isConnected || m.el.hasAttribute('data-ap') || m.el.closest('[data-ap]')) continue;
    if (getComputedStyle(m.el).opacity === '0' || +(m.el.getAttribute('opacity') ?? 1) === 0) continue;
    const a = R(m.el);
    if (!a.width && !a.height) continue;
    if (boxes.some((c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1)) out.push(`figure ${m.el.tagName} ${m.el.className && m.el.className.baseVal !== undefined ? '' : m.el.textContent} touches a box`);
  }
  return out;
});
for (const [name, vp] of [['phone360', VIEWPORTS.phone360], ['phone', VIEWPORTS.phone]]) {
  test(`${name}: each guess on the plane keeps the plane and its figure clear of the boxes, asking and revealed`, async () => {
    const bad = [];
    for (const mode of ['learn', 'teach']) {
      const o = await open(vp, `?mode=${mode}`);
      for (const id of PLANE_GUESSES) {
        await goTo(o.page, await idx(o.page, id)); await settle(o.page);
        await o.page.waitForTimeout(250);
        for (const h of await boxesVsPlane(o.page)) bad.push(`${mode} ${id}: ${h}`);
        await o.page.locator('[data-opt]').first().click(); await finishGuess(o.page);
        for (const h of await boxesVsPlane(o.page)) bad.push(`${mode} ${id} revealed: ${h}`);
      }
      assert.deepEqual(o.errors, []);
      await o.ctx.close();
    }
    assert.deepEqual(bad, []);
  });
}
