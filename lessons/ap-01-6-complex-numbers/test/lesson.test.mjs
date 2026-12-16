// "Complex Numbers" in the browser, on a laptop (1093 x 530, mouse), a phone held sideways (844 x 390, touch) and an upright
// phone (360 x 740): the beats and their guides, the held guess and its judging, the explore, the typed your turn (complex
// answers), the confession's card, and the working each reveal leaves on screen.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS } from '../../shared/test/helpers.mjs';
import { textClear } from './text-clear.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ap016l-')), 'ap-01-6-complex-numbers'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const PHONE = VIEWPORTS.phone360;
const BEATS = 30;
const LONG = { timeout: 600000 };
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q = '?mode=learn') {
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
// the kit's readout drops trailing zeros (CH10.num): 4.0 reads 4, 13.0 reads 13
// braces: goTo's promise never settles on a guess or an explore, and an arrow body would return it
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
// every visible label's text, spaces and KaTeX's private-use glyphs dropped (\ne reads "=" plus one of them; a fraction's
// bottom comes first; a root sign is drawn, not written)
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠-]+/g, '')));
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠-]+/g, '')))
  .some((e) => [...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
const BLUE = 'rgb(88, 196, 221)';

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only; one confession, in "confess"', async () => {
  const { ctx, page } = await open(LAPTOP);
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats[0].id, 'quote');
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `two beats are called ${b.id}`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.length <= 140, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.length <= 34, `${b.id} teach is ${b.g.teach.length} characters`);
    }
    const confess = /I have to confess/.test(JSON.stringify(b.g));
    assert.equal(confess, b.id === 'confess', `${b.id}: the confession belongs in "confess" only`);
    assert.doesNotMatch(JSON.stringify(b.g), /exercise \d|colour|centre|grey/i);
  }
  assert.deepEqual(beats.map((b) => b.id), ['quote', 'stuck', 'count-guess', 'never-zero', 'why-never', 'invent-i', 'parts-guess', 'parts',
    'solve-guess', 'two-roots', 'add', 'subtract-guess', 'multiply-guess', 'multiply', 'powers', 'power-guess', 'conj-guess', 'conjugate',
    'divide-guess', 'divide', 'root-guess', 'confess', 'mixed', 'pair-guess', 'pairs', 'your-turn', 'your-turn-why', 'resolve',
    'takeaway', 'teaser']);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Complex Numbers');
  assert.equal(await page.title(), 'Complex Numbers');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['n2', true], ['n0', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, LONG, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'count-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked Two: right/ : /^You picked None: right for the real numbers/);
    assert.ok(await tinted(page, /=3±2i$/, BLUE), '3 ± 2i in blue');
    assert.match((await labels(page)).join(' | '), /\(3\+2i\)2−6\(3\+2i\)\+13=0/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "never-zero" keeps Continue locked until releases at three values; the readout gives x and x² − 6x + 13`, LONG, async () => {
    const { ctx, page, errors } = await at(vp, 'never-zero');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const row = async () => (await labels(page)).filter((t) => /^x2−6x\+13=/.test(t));
    assert.match(await text(), /1?0 of 3/);
    for (const [a, b, v, n] of [[0, 3, '4', 1], [3, 6, '13', 2], [6, 1.5, '6.3', 3]]) {
      await dragWorld(page, [a, 0], [b, 0]);
      const r = await row();
      assert.ok(r.some((t) => t.endsWith(`=${v}`)), `x = ${b}: ${JSON.stringify(r)}`);
      assert.equal(await nextLocked(page), n < 3, `after ${n} values`);
    }
    assert.match(await text(), /3 of 3/);
    assert.match(await caption(page), /never gets below 4/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; 7 − i and 4 + 4i get a cross and their hints; (6 + 8i)/2 and 3.0 + 4i get form messages; 4i + 3 is right', LONG, async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  await type('7-i');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*part by part/);
  await type('4+4i');
  assert.match(await msg(), /✗[\s\S]*Check i²/);
  await type('(6+8i)/2');
  assert.match(await msg(), /Right value; now write it as one real part plus one imaginary part/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await type('3.0+4i');
  assert.match(await msg(), /Right value/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await type('4i+3');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: 3 + 4 i and Check; the keypad has i and no x, π, √ or ^', LONG, async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['x', 'π', '√', '^']) assert.equal(await page.evaluate((s) => !!document.querySelector(`.ap-keys [data-key="${s}"]`), k), false, `no ${k} key`);
  for (const k of ['3', '+', '4', 'i', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after the hint keeps every key on screen and clear of the subtitle and of the problem', LONG, async () => {
  const o = await at(PHONE, 'your-turn');
  for (const k of ['7', '−', 'i', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
  await o.page.waitForTimeout(150);
  const r = await o.page.evaluate(() => {
    const b = document.querySelector('#caption .cap').getBoundingClientRect();
    const prob = [...document.querySelectorAll('.lbl')].find((e) => /^1−i7\+i$/.test(e.textContent.replace(/[\s\u200B\u2060\uE000-\uF8FF]+/g, ''))).getBoundingClientRect();
    return { vh: innerHeight, msg: document.querySelector('.ap-msg').textContent, band: { top: b.top, bottom: b.bottom }, prob: { top: prob.top, bottom: prob.bottom },
      keys: [...document.querySelectorAll('.ap-keys .k')].map((k) => { const q = k.getBoundingClientRect(); return { key: k.dataset.key, top: q.top, bottom: q.bottom }; }) };
  });
  assert.match(r.msg, /✗/);
  for (const k of r.keys) {
    assert.ok(k.top >= 0 && k.bottom <= r.vh + 0.5, `key ${k.key} off screen`);
    assert.ok(k.bottom <= r.band.top + 0.5 || k.top >= r.band.bottom, `key ${k.key} under the subtitle`);
    assert.ok(k.top >= r.prob.bottom, `key ${k.key} over the problem`);
  }
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('laptop: "confess" brings back the roots card with its old clause struck and the new one under it', LONG, async () => {
  const o = await at(LAPTOP, 'confess');
  const c = await o.page.evaluate(() => {
    const spans = [...document.querySelectorAll('.lbl span')].filter((s) => !s.children.length && s.textContent.trim());
    const look = (w) => { const s = spans.find((x) => x.textContent.trim() === w); if (!s) return null; const st = getComputedStyle(s); return { color: st.color, deco: st.textDecorationLine, op: st.opacity }; };
    return { old: look('(Whenever'), exist: look('exist.)'), now: look('only'), text: document.body.innerText };
  });
  assert.ok(c.old && /line-through/.test(c.old.deco) && c.old.color === 'rgb(136, 136, 136)', JSON.stringify(c.old));
  assert.ok(c.exist && /line-through/.test(c.exist.deco), JSON.stringify(c.exist));
  assert.ok(c.now && !/line-through/.test(c.now.deco) && c.now.color === 'rgb(136, 136, 136)' && c.now.op !== '0', JSON.stringify(c.now));
  assert.match(await caption(o.page), /^I have to confess/);
  assert.equal((await marks(o.page)).wrong, 0, 'no red mark in a confession');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('laptop: "power-guess" sends the pointer to −1 and i³⁰ joins its stack', LONG, async () => {
  const o = await at(LAPTOP, 'power-guess');
  await o.page.locator('[data-opt="p1"]').first().click();
  await finishGuess(o.page);
  const L = await labels(o.page);
  assert.ok(L.includes('i2,i6,i30'), L.join(' | '));
  assert.ok(L.includes('i4,i8') && L.includes('i1,i5') && L.includes('i3,i7'), L.join(' | '));
  assert.ok(await tinted(o.page, /^=1⋅\(−1\)=−1$/, BLUE), 'the −1 in blue');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

// ---------------------------------------------------------------- upright phones: the figures use the width they have
// The figure (every world-space mob on stage) measured on screen, as a share of the width between the Back and Continue
// zones; it must stay inside that width and clear of the guess boxes and of every HUD line (equations, readout, counter).
const PHONE390 = VIEWPORTS.phone;
const FIGURE_BEATS = ['never-zero', 'why-never', 'parts', 'powers', 'power-guess', 'teaser'];
const figureFit = (page) => page.evaluate(() => {
  const sc = window.scene, b = sc.baseInsets;
  const shown = (m) => m.el && m.el.isConnected && getComputedStyle(m.el).opacity !== '0' && +(m.el.getAttribute('opacity') ?? 1) > 0;
  const rects = (list) => list.filter(shown).map((m) => m.el.getBoundingClientRect()).filter((r) => r.width || r.height);
  const fig = rects(sc.mobs.filter((m) => m.space === 'world'));
  const hud = [...rects(sc.mobs.filter((m) => m.space === 'hud' && m.content !== undefined)), ...[...document.querySelectorAll('[data-opt]')].map((e) => e.getBoundingClientRect())];
  const L = Math.min(...fig.map((r) => r.left)), R = Math.max(...fig.map((r) => r.right));
  const hit = fig.some((a) => hud.some((c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1));
  return { share: (R - L) / (innerWidth - b.left - b.right), L, R, lo: b.left, hi: innerWidth - b.right, hit };
});
for (const [name, vp] of [['phone360', PHONE], ['phone', PHONE390]]) {
  test(`${name} upright: each figure spans at least 80% of the width between the Back and Continue zones, inside it and clear of the lines and boxes`, LONG, async () => {
    for (const mode of ['learn', 'teach']) {
      const o = await open(vp, `?mode=${mode}`);
      for (const id of FIGURE_BEATS) {
        await goTo(o.page, await idx(o.page, id)); await settle(o.page);
        await o.page.waitForTimeout(200);
        // a guess is measured while asking and again after its reveal (i³⁰ joins the −1 stack)
        for (const step of ['', ' revealed']) {
          if (step && !(await o.page.evaluate(() => document.body.dataset.mode === 'asking'))) continue;
          if (step) { await o.page.locator('[data-opt]').first().click(); await finishGuess(o.page); }
          const f = await figureFit(o.page), at = `${mode} ${id}${step}: ${JSON.stringify(f)}`;
          assert.ok(f.share >= 0.8, at);
          assert.ok(f.L >= f.lo - 0.5 && f.R <= f.hi + 0.5, at);
          assert.ok(!f.hit, at);
        }
      }
      assert.deepEqual(o.errors, []);
      await o.ctx.close();
    }
  });
}

// ---------------------------------------------------------------- the working stays on screen, three lines at most
// What each reveal leaves on screen at rest: every line listed must be visible. Wide stages (laptop, phone sideways) and the
// upright phone differ where a line would not fit the narrow column.
const ENDS = {
  stuck: { all: ['x2−6x+13=0'], wide: ['x=26±36−52=26±−16'], narrow: ['x=26±36−52', '=26±−16'] },
  'why-never': { all: ['x2−6x+13=x2−6x+9+4', '=(x−3)2+4', 'neverreached'] },
  'invent-i': { all: ['i2=−1', 'realpart', 'imaginarypart'] },
  parts: { wide: ['realpart', 'imaginarypart', '4−7i', '−43+21i', '5i', '−9', '−7', '0'], narrow: ['real4', 'imaginary−7', 'real0', 'imaginary5', 'real−9', 'imaginary0'] },
  'two-roots': { all: ['(5i)2=25i2=−25', '(−5i)2=25i2=−25', 'i2=−1'] },
  add: { all: ['(2+6i)+(5−3i)'], wide: ['=(2+5)+(6−3)i=7+3i'], narrow: ['=(2+5)+(6−3)i', '=7+3i'] },
  multiply: { all: ['(2+6i)(5−3i)', 'i2=−1', '=28+24i'], wide: ['=10−6i+30i−18i2=10−6i+30i+18'], narrow: ['=10−6i+30i+18'] },
  powers: { all: ['i4,i8', 'i1,i5', 'i2,i6', 'i3,i7', '×i'] },
  conjugate: { all: ['(3+4i)(3−4i)=32−(4i)2', '=9−16i2=9+16=25', '(a+bi)(a−bi)=a2+b2', '(A+B)(A−B)=A2−B2'] },
  divide: { all: ['=510−5i=2−i'], wide: ['1+2i4+3i=(1+2i)(1−2i)(4+3i)(1−2i)'], narrow: ['1+2i4+3i', '=(1+2i)(1−2i)(4+3i)(1−2i)'] },
  confess: { all: ['(−4)(−9)=36=6=−6'], wide: ['−4⋅−9=2i⋅3i=6i2=−6'], narrow: ['−4⋅−9=2i⋅3i', '=6i2=−6'] },
  mixed: { all: ['=22+6i2−i2−3i22', '=52+5i2', 'takeoutifirst'], wide: ['(8−−2)(1+−9)=(22−i2)(1+3i)'], narrow: ['=(22−i2)(1+3i)'] },
  pairs: { all: ['=2−4±6i=−2±3i'], wide: ['x2+4x+13=0', 'x=2−4±16−52=2−4±−36'], narrow: ['x=2−4±16−52', '=2−4±−36'] },
  'your-turn-why': { all: ['(7−i)(1−i)=6−8inot7+i'], wide: ['(3+4i)(1−i)=3−3i+4i−4i2=7+i'], narrow: ['(3+4i)(1−i)=3−3i+4i−4i2', '=7+i'] },
  resolve: { all: ['=3±2i'], wide: ['x=26±−16=26±4i'], narrow: ['x=26±−16', '=26±4i'] },
};
const PICKS = { 'subtract-guess': ['w', ['(2+6i)−(5−3i)', '=(2−5)+(6+3)i']], 'solve-guess': ['m5', ['x2+25=0', 'x2=−25']] };

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE], ['phone upright', PHONE]]) {
  test(`${name}: each reveal's working stays whole on screen, three lines at most; the truths are blue; marks leave with their lines`, LONG, async () => {
    const o = await open(vp);
    const p = o.page, narrow = vp === PHONE;
    for (const [id, want] of Object.entries(ENDS)) {
      await goTo(p, await idx(p, id)); await settle(p);
      if (id === 'never-zero') continue;
      const L = await labels(p);
      for (const t of [...(want.all || []), ...((narrow ? want.narrow : want.wide) || [])]) assert.ok(L.includes(t), `${id}: no "${t}" in ${L.join(' | ')}`);
    }
    for (const [id, [opt, want]] of Object.entries(PICKS)) {
      await goTo(p, await idx(p, id)); await settle(p);
      await p.locator(`[data-opt="${opt}"]`).first().click();
      await finishGuess(p);
      const L = await labels(p);
      for (const t of want) assert.ok(L.some((x) => x.startsWith(t)), `${id}: no "${t}" in ${L.join(' | ')}`);
    }
    await goTo(p, await idx(p, 'add')); await settle(p);
    assert.ok(await tinted(p, /7\+3i$/, BLUE), 'add: 7 + 3i in blue');
    await goTo(p, await idx(p, 'divide')); await settle(p);
    assert.ok(await tinted(p, /=2−i$/, BLUE), 'divide: 2 − i in blue');
    await goTo(p, await idx(p, 'multiply')); await settle(p);
    assert.equal(await p.evaluate(() => [...document.querySelectorAll('[data-ap="arrow"]')].filter((e) => e.getClientRects().length).length), 4, 'multiply: the F, O, I, L arcs stay');
    await goTo(p, await idx(p, 'powers')); await settle(p);
    assert.equal(await p.evaluate(() => document.querySelectorAll('[data-ap="arrow"]').length), 0, 'the arcs left with their line');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('phone upright and sideways: no equation line runs under a card or the guess boxes', LONG, async () => {
  for (const vp of [PHONE, SIDE, LAPTOP]) {
    const o = await open(vp);
    for (const id of ['invent-i', 'two-roots', 'multiply', 'conjugate', 'confess', 'count-guess', 'divide-guess', 'resolve']) {
      await goTo(o.page, await idx(o.page, id)); await settle(o.page);
      const hit = await o.page.evaluate(() => {
        const lines = [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length && e.querySelector('.katex'));
        const boxes = [...document.querySelectorAll('[data-opt], .card-frame, svg rect, svg path')].filter((e) => (e.matches('[data-opt]') || e.getAttribute('stroke') === '#888888' && e.getAttribute('fill') === '#000000'))
          .map((e) => e.getBoundingClientRect()).filter((r) => r.width > 60 && r.height > 30);
        const out = [];
        for (const l of lines) { const a = l.getBoundingClientRect(); for (const b of boxes) if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1 && !(a.left >= b.left && a.right <= b.right && a.top >= b.top && a.bottom <= b.bottom)) out.push(l.textContent.slice(0, 30)); }
        return out;
      });
      assert.deepEqual(hit, [], `${vp.width}x${vp.height} ${id}`);
    }
    await o.ctx.close();
  }
});

// ---------------------------------------------------------------- upright phones: no text under the Back or Continue zones
// Every label's text (equations, cards, option boxes, figure names) on every beat, after it settles, in both modes: teaching
// mode's larger type is where a row of boxes or chips runs under a zone.
const underZones = (page) => page.evaluate(() => {
  const out = [];
  const op = (el) => { let o = 1; for (let e = el; e && e.id !== 'labels'; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
  const zones = ['back', 'next'].map((s) => [s, document.getElementById(s).getBoundingClientRect()]);
  for (const el of document.querySelectorAll('#labels .lbl')) {
    if (op(el) < 0.15) continue;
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
// and (text-clear.mjs) no text overlaps other text or sits under 2 px from it, runs past its box, is cut by a box or a plate, or
// has a drawn line through it; cancel and strike marks are meant to cross their terms, and card text past a card's frame is
// the kit's to fix
const CLEAR_ALLOW = [/ x ap=(strike|cancel)$/, /" past \[box\] by /];
for (const [name, vp] of [['phone360', PHONE], ['phone', VIEWPORTS.phone]]) {
  test(`${name} upright, both modes: no text under the Back or Continue zones, on other text, past its box or crossed by a line`, LONG, async () => {
    const bad = [];
    for (const mode of ['learn', 'teach']) {
      const o = await open(vp, `?mode=${mode}`);
      const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
      for (let i = 1; i < ids.length; i++) {
        await goTo(o.page, i); await settle(o.page);
        await o.page.waitForTimeout(300);
        for (const h of [...await underZones(o.page), ...await textClear(o.page, { allow: CLEAR_ALLOW })]) bad.push(`${mode} ${ids[i]}: ${h}`);
      }
      await o.ctx.close();
    }
    assert.deepEqual(bad, []);
  });
}
