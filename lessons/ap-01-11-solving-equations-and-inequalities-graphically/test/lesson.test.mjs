// "Solving Equations and Inequalities Graphically" in the browser, on a laptop (1093 x 530, mouse), a phone held sideways
// (844 x 390, touch) and an upright phone (360 x 740): the beats and their guides, the held guess and its judging, the explore,
// the typed your turn (intervals), the reveals' end states, and never more than three equation lines on screen, none shrunk.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS } from '../../shared/test/helpers.mjs';
import { textClear } from './text-clear.mjs';

const DIR = 'ap-01-11-solving-equations-and-inequalities-graphically';
const TITLE = 'Solving Equations and Inequalities Graphically';
const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ap0111l-')), DIR); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const P360 = VIEWPORTS.phone360;
const BLUE = 'rgb(88, 196, 221)';
const GOLD = 'rgb(240, 172, 95)';
const IDS = ['quote', 'two-sides', 'count-guess', 'two-methods', 'zero-card', 'three-quads', 'c-explore', 'why-count', 'approx-exact',
  'lines-guess', 'intersect', 'one-graph', 'interval', 'zoom-in', 'ineq-idea', 'below-guess', 'below', 'strict-guess',
  'two-graph-guess', 'two-graph', 'cubic-guess', 'cubic', 'your-turn', 'your-turn-why', 'hidden', 'resolve', 'takeaway', 'teaser'];
const BEATS = IDS.length;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 90000 });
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
const clean = (s) => s.replace(/[\s​⁠]+/g, '').replace(/[-]/g, '');
// every visible label's text, spaces dropped (KaTeX writes a fraction's bottom first: \tfrac{7}{2} reads "27"; √ has no text)
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '').replace(/[-]/g, '')));
// the equation lines (CH10.eqs rows, notes included) visible now, with their font size
const eqLines = (page) => page.evaluate(() => [...document.querySelectorAll('.ap-eqline')].filter((e) => getComputedStyle(e).opacity !== '0' && +(e.style.opacity || 1) > 0.05 && e.getClientRects().length)
  .map((e) => ({ t: e.textContent.replace(/[\s​⁠]+/g, '').replace(/[-]/g, ''), px: parseFloat(getComputedStyle(e).fontSize) })));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [e, ...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
// the lesson's tagged drawings (data-fig), as drawn now: stroke, dash and width
const figs = (page, name) => page.evaluate((n) => [...document.querySelectorAll(`[data-fig="${n}"]`)].filter((e) => +(e.getAttribute('opacity') ?? 1) > 0.05 && (e.getAttribute('d') || 'x') !== 'M0 0')
  .map((e) => ({ stroke: (e.getAttribute('stroke') || '').toLowerCase(), dash: e.getAttribute('stroke-dasharray'), fill: (e.getAttribute('fill') || '').toLowerCase() })), name);
// the intervals on the x-axis: their ids and their ends' look (open or closed dots, arrows)
const ivs = (page) => page.evaluate(() => [...new Set([...document.querySelectorAll('[data-ap="iv"]')].filter((e) => +(e.getAttribute('opacity') ?? 1) > 0.05 && (e.getAttribute('d') || '') !== 'M0 0').map((e) => e.getAttribute('stroke').toLowerCase() + ':' + e.dataset.iv))]);

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only; nothing is taken back', async () => {
  const { ctx, page } = await open(LAPTOP);
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 150, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.length <= 36, `${b.id} teach is ${b.g.teach.length} characters (phones allow two lines)`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d|colour|centre|grey|trace|calculator/i);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), TITLE);
  assert.equal(await page.title(), TITLE);
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['n4', true], ['n2', false], ['n3', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'count-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 4 solutions: right/ : /^You picked/);
    const l = (await labels(page)).join(' | ');
    for (const r of [/≈2\.64/, /≈5\.15/, /0,≈0\.04/]) assert.match(l, r);
    assert.ok(await tinted(page, /≈2\.64/, GOLD), 'the readings in gold');
    assert.equal((await figs(page, 'sol')).filter((d) => d.fill === '#58c4dd').length, 4, 'four blue dots');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "c-explore" keeps Continue locked until c = 7, 9 and 11; the crossings follow (2, 1, 0)`, async () => {
    const { ctx, page, errors } = await at(vp, 'c-explore');
    assert.equal(await nextLocked(page), true);
    const rows = async () => (await labels(page)).join(' | ');
    assert.match(await rows(), /c=5/);
    await dragWorld(page, [3, -4], [3, -2]);
    assert.match(await rows(), /c=7/);
    assert.match(await rows(), /crossings=2/);
    assert.equal((await figs(page, 'cross')).length, 2, 'two blue crossing dots');
    assert.equal(await nextLocked(page), true, 'after c = 7');
    await dragWorld(page, [3, -2], [3, 0]);
    assert.match(await rows(), /crossings=1/);
    assert.equal((await figs(page, 'cross')).length, 1);
    assert.equal(await nextLocked(page), true, 'after c = 9');
    await dragWorld(page, [3, 0], [3, 2]);
    assert.match(await rows(), /c=11/);
    assert.match(await rows(), /crossings=0/);
    assert.equal((await figs(page, 'cross')).length, 0);
    assert.equal(await nextLocked(page), false, 'after c = 11');
    assert.match(await rows(), /●c=7●c=9●c=11/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; the three tempting sets get a cross and their hints; open ends get the ends message', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  assert.match((await labels(page)).join(' | '), /x3−2x2−x≤−2/);
  await type('[-1,2]');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*Test x = 0/);
  await type('[1,2]');
  assert.match(await msg(), /✗[\s\S]*rises from far below/);
  await type('[-1,1]u[2,i)');
  assert.match(await msg(), /✗[\s\S]*on or above the axis/);
  await type('(-i,-1)u(1,2)');
  assert.match(await msg(), /✗[\s\S]*Right ends/);
  await type('[0,5]');
  assert.match(await msg(), /✗[\s\S]*Sketch the cubic/);
  await type('(-i,-1]u[1,2]');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: ( − ∞ , − 1 ] ∪ [ 1 , 2 ] and Check', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['(', '−', '∞', ',', '−', '1', ']', '∪', '[', '1', ',', '2', ']', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after a wrong try keeps every key and the inequality on screen, clear of the subtitle', async () => {
  const o = await at(P360, 'your-turn');
  for (const k of ['[', '−', '1', ',', '2', ']', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
  await o.page.waitForTimeout(150);
  const r = await o.page.evaluate(() => {
    const b = document.querySelector('#caption .cap').getBoundingClientRect();
    const ys = [...document.querySelectorAll('.lbl')].filter((e) => /≤/.test(e.textContent)).map((e) => { const q = e.getBoundingClientRect(); return { top: q.top, bottom: q.bottom, left: q.left, right: q.right }; });
    const pad = document.querySelector('.ap-keys').getBoundingClientRect();
    return { vh: innerHeight, vw: innerWidth, msg: document.querySelector('.ap-msg').textContent, band: { top: b.top, bottom: b.bottom }, ys, pad: { top: pad.top }, keys: [...document.querySelectorAll('.ap-keys .k')].map((k) => { const q = k.getBoundingClientRect(); return { key: k.dataset.key, top: q.top, bottom: q.bottom }; }) };
  });
  assert.match(r.msg, /✗/);
  for (const k of r.keys) {
    assert.ok(k.top >= 0 && k.bottom <= r.vh + 0.5, `key ${k.key} off screen`);
    assert.ok(k.bottom <= r.band.top + 0.5 || k.top >= r.band.bottom, `key ${k.key} under the subtitle`);
  }
  assert.ok(r.ys.length >= 1, 'the inequality is on screen');
  for (const y of r.ys) assert.ok(y.top >= 0 && y.left >= 0 && y.right <= r.vw, JSON.stringify(y));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

// the working each beat ends on: the visible equation lines, in order (spaces dropped; a fraction reads bottom first; √ no text)
const WORKING = {
  'two-methods': [/^2x−5=2$/, /^2x=7$/, /^x=27=3\.5$/],
  'zero-card': [/^2x−5=2$/, /^2x−7=0$/, /^y=2x−7$/],
  'three-quads': [/^x2−6x\+7=0.*3±2/, /^x2−6x\+9=0.*3$/, /^x2−6x\+11=0.*(no|none)/],
  'why-count': [/^y=x2−6x\+c$/, /^y=\(x−3\)2\+c−9$/, /^completethesquare$/],
  'approx-exact': [/^x2−6x\+7=0$/, /^x=3−2=1\.5857…$/, /^x=3\+2=4\.4142…$/],
  intersect: [/^x=514=2\.8$/, /^6−2\(2\.8\)=0\.4$/, /^3\(2\.8\)−8=0\.4$/],
  'one-graph': [/^6−2x=3x−8$/, /^\(6−2x\)−\(3x−8\)=0$/, /^14−5x=0$/],
  interval: [/^x3−8x2\+16x=3x$/, /^x3−8x2\+16x−3x=0$/],
  'zoom-in': [/^x3−8x2\+16x=3x$/, /^x3−8x2\+16x−3x=0$/],
  'ineq-idea': [/^2x−5≥2$/, /^2x−7≥0$/, /^x∈\[3\.5,∞\)$/],
  below: [/^x2−2x−3≤0$/, /^\(x\+1\)\(x−3\)=0$/, /^x=−1orx=3$/],
  'two-graph': [/^2\.5x2\+0\.5x−2≤1−1\.5x$/, /^2\.5x2\+2x−3≤0$/, /^x∈\[−1\.57,0\.77\]$/],
  cubic: [/^x3−4x2≥−2$/, /^x3−4x2\+2≥0$/, /^x∈\[−0\.66,0\.79\]∪\[3\.87,∞\)$/],
  'your-turn-why': [/^x2\(x−2\)−\(x−2\)≤0/, /^\(x\+1\)\(x−1\)\(x−2\)≤0$/, /^x∈\(−∞,−1\]∪\[1,2\]$/],
  hidden: [/^x3−8x2\+16x−3x=0$/],
};
for (const [name, vp] of [['laptop', LAPTOP], ['phone360', P360], ['phone sideways', SIDE]]) {
  test(`${name}: the reveals end on the right results, with the whole working on screen in at most three lines, none under 15 px`, async () => {
    const o = await open(vp);
    const small = [];
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); return (await labels(o.page)).join(' | '); };
    const picked = async (id, opt) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); await o.page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(o.page); return (await labels(o.page)).join(' | '); };
    const lines = async (id) => {
      const got = await eqLines(o.page);
      assert.ok(got.length <= 3, `${id}: ${got.length} lines: ${got.map((g) => g.t).join(' / ')}`);
      for (const g of got) if (g.px < 15) small.push(`${id}: ${g.t} ${g.px}px`);
      return got;
    };
    for (const [id, want] of Object.entries(WORKING)) {
      await end(id);
      const got = await lines(id);
      assert.equal(got.length, want.length, `${id}: ${got.map((g) => g.t).join(' / ')}`);
      want.forEach((re, k) => assert.match(got[k].t, re, `${id} line ${k + 1}: ${got.map((g) => g.t).join(' / ')}`));
    }
    // every guess beat after its pick: at most three lines, none shrunk
    for (const [id, opt] of [['lines-guess', 'x04'], ['below-guess', 'w1'], ['strict-guess', 'w1'], ['two-graph-guess', 'w2'], ['cubic-guess', 'w1']]) {
      await picked(id, opt);
      await lines(id);
    }
    // the beats in between, at rest
    for (const id of ['two-sides', 'c-explore', 'lines-guess', 'takeaway']) { await end(id); await lines(id); }
    assert.deepEqual(small, [], small.join('\n'));
    // strict-guess: two open intervals with arrows, blue
    await picked('strict-guess', 'r');
    assert.equal((await ivs(o.page)).filter((s) => s.startsWith('#58c4dd')).length, 2, 'strict-guess: two blue intervals');
    // your-turn-why: the blue answer on the axis, the gray tempting bar, the gray note at (0, 2)
    const yw = await end('your-turn-why');
    assert.match(yw, /y=2>0/);
    assert.match(yw, /\[−1,2\]/);
    assert.ok((await figs(o.page, 'tempting')).some((d) => d.stroke === '#888888' && d.dash), 'the tempting bar gray and dashed');
    assert.equal((await ivs(o.page)).filter((s) => s.startsWith('#58c4dd')).length, 2, 'your-turn-why: two blue intervals');
    for (const g of ['−1', '1', '2']) assert.ok((await labels(o.page)).includes(g), `the reading ${g}`);
    assert.ok(await tinted(o.page, /^x∈\(−∞,−1\]∪\[1,2\]$/, BLUE), 'the union in blue');
    // lines-guess: the meeting point named, nothing read from it before the pick
    const lg = await end('lines-guess');
    assert.match(lg, /\(2\.8,0\.4\)/);
    // hidden: the gold reading near 0
    assert.match(await end('hidden'), /≈0\.04/);
    // zoom-in ends back out with both gold readings
    const zi = await end('zoom-in');
    assert.match(zi, /≈2\.64/);
    assert.match(zi, /≈5\.15/);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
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
      // (the takeaway's list warns of a long item in teaching mode on a phone: not this test's subject)
      assert.deepEqual(o.errors.filter((e) => !/^CH8\.list: an item takes more than 3 lines/.test(e)), []);
      await o.ctx.close();
    });
  }
}

// ---------------------------------------------------------------- upright phones: the axes' numbers clear of the lines
// "ineq-idea" squeezes the plane between its three equation lines and a tall card: on every upright phone, in both modes, no
// tick number may sit partly under a line's plate or the card (wholly under one it is not drawn), touch other text or be crossed.
for (const [name, vp] of [['phone360', VIEWPORTS.phone360], ['phone', VIEWPORTS.phone]]) {
  test(`${name} upright, both modes: "ineq-idea" shows every tick number whole`, async () => {
    const bad = [];
    for (const mode of ['learn', 'teach']) {
      const o = await at(vp, 'ineq-idea', `?mode=${mode}`);
      await o.page.waitForTimeout(250);
      for (const h of await textClear(o.page)) if (/^"−?\d+"|~"−?\d+"/.test(h)) bad.push(`${mode}: ${h}`);
      assert.deepEqual(o.errors, []);
      await o.ctx.close();
    }
    assert.deepEqual(bad, []);
  });
}
