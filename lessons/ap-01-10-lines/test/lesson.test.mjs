// "Lines" in the browser, on a laptop (1093 x 530, mouse), a phone held sideways (844 x 390, touch) and an upright phone
// (360 x 740): the beats and their guides, the held guess and its judging, the explore, the typed your turn (an equation in x
// and y, in any arrangement), the reveals' end states, and never more than three equation lines on screen.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS } from '../../shared/test/helpers.mjs';
import { textClear } from './text-clear.mjs';

const DIR = 'ap-01-10-lines';
const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ap0110l-')), DIR); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const P360 = VIEWPORTS.phone360;
const BEATS = 32;
const BLUE = 'rgb(88, 196, 221)';
const IDS = ['quote', 'pool', 'pool-guess', 'plot', 'run-rise', 'slope-formula', 'slope-guess', 'any-two', 'four-lines', 'point-slope',
  'sketch', 'two-points-guess', 'either-point', 'slope-intercept', 'read-guess', 'solve-for-y', 'vertical-guess', 'general',
  'intercepts-guess', 'intercepts', 'family', 'parallel', 'parallel-guess', 'perp-guess', 'perp-turn', 'corner-guess', 'your-turn',
  'your-turn-why', 'pool-line', 'resolve', 'takeaway', 'teaser'];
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
// every visible label's text, spaces dropped (KaTeX writes a fraction's bottom first: \tfrac{3}{4} reads "43")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// the equation lines (CH10.eqs rows, notes included) visible now
const eqLines = (page) => page.evaluate(() => [...document.querySelectorAll('.ap-eqline')].filter((e) => getComputedStyle(e).opacity !== '0' && +(e.style.opacity || 1) > 0.05 && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
// the lesson's own lines (data-fig="line"), as drawn now: their stroke and dash
const figs = (page, name) => page.evaluate((n) => [...document.querySelectorAll(`[data-fig="${n}"]`)].filter((e) => +(e.getAttribute('opacity') ?? 1) > 0.05)
  .map((e) => ({ stroke: (e.getAttribute('stroke') || '').toLowerCase(), dash: e.getAttribute('stroke-dasharray') })), name);

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only; nothing is taken back', async () => {
  const { ctx, page } = await open(LAPTOP);
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), IDS);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 150, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.length <= 38, `${b.id} teach is ${b.g.teach.length} characters (phones allow two lines)`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d|colour|centre|grey/i);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Lines');
  assert.equal(await page.title(), 'Lines');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['d15', true], ['d0', false], ['d1', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'pool-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 1\.5 feet: right/ : /^You picked/);
    const l = (await labels(page)).join(' | ');
    assert.match(l, /1\.5ft/);
    assert.ok(await tinted(page, /^1\.5ft$/, BLUE), 'the 1.5 ft in blue');
    assert.match(l, /y=43t\+1\.5/);
    assert.match(l, /y=1\.5t/, 'the empty start\'s line');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "family" keeps Continue locked until three lines at three values; each release leaves a gray copy`, async () => {
    const { ctx, page, errors } = await at(vp, 'family');
    assert.equal(await nextLocked(page), true);
    const rows = async () => (await labels(page)).join(' | ');
    assert.match(await rows(), /y=31x\+1/);
    await dragWorld(page, [0, 1], [0, 3]);
    assert.match(await rows(), /y=31x\+3/);
    assert.equal(await nextLocked(page), true, 'after one line');
    await dragWorld(page, [0, 3], [0, 3.1]);
    assert.equal(await nextLocked(page), true, 'the same value again does not count');
    await dragWorld(page, [0, 3], [0, -2]);
    assert.match(await rows(), /y=31x−2/);
    assert.equal(await nextLocked(page), true, 'after two lines');
    await dragWorld(page, [0, -2], [0, 0]);
    assert.match(await rows(), /y=31x(?!\+|−)/);
    assert.equal(await nextLocked(page), false, 'after three lines');
    assert.equal((await figs(page, 'copy')).length, 3, 'three gray copies');
    assert.ok((await figs(page, 'copy')).every((c) => c.stroke === '#888888'));
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; the three tempting lines get a cross and their hints; 2x + 3y = 9 is right', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  await type('y=2/3x-1');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*opposite signs/);
  await type('y=-3/2x+11/2');
  assert.match(await msg(), /✗[\s\S]*negative reciprocal/);
  await type('y=-2/3x+1');
  assert.match(await msg(), /✗[\s\S]*check \(3, 1\)/);
  await type('y=x');
  assert.match(await msg(), /✗[\s\S]*negative reciprocal, then use the point/);
  await type('2x+3y=9.0');
  assert.doesNotMatch(await msg(), /✓/);
  await type('2x+3y=9');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: y = − 2 / 3 x + 3 and Check; y and = keys, no π or √ key', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['y', '=', '−', '2', '/', '3', 'x', '+', '3', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  for (const k of ['π', '√']) assert.equal(await page.evaluate((s) => !!document.querySelector(`.ap-keys [data-key="${s}"]`), k), false, `no ${k} key`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after a wrong try keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(P360, 'your-turn');
  for (const k of ['y', '=', '2', '/', '3', 'x', '−', '1', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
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

// the working each beat ends on: the visible equation lines, in order (spaces dropped; a fraction reads bottom first)
const WORKING = {
  'slope-formula': [/^m=x2−x1y2−y1$/, /^m=6−26−3=43$/, /0\.75ftperhour/],
  'point-slope': [/^x−x1y−y1=m$/, /^y−y1=m\(x−x1\)$/],
  sketch: [/^y−y1=m\(x−x1\)$/, /^y−\(−3\)=−31\(x−2\)$/, /^y\+3=−31\(x−2\)$/],
  'either-point': [/^y−1=2\(x\+1\)$/, /^y−7=2\(x−2\)$/, /^y=2x\+3$/],
  'slope-intercept': [/^y−b=m\(x−0\)$/, /^y−b=mx$/, /^y=mx\+b$/],
  'solve-for-y': [/^4y\+3x=8$/, /^4y=−3x\+8$/, /^y=−43x\+2$/],
  general: [/^y=−2x\+5$/, /2x\+y−5=0$/, /^x=4:x\+0y−4=0$/],
  intercepts: [/^2x−5y−10=0$/, /2x−10=0,x=5$/, /−5y−10=0,y=−2$/],
  'perp-turn': [/^m=32$/, /^m⊥=−23=−23$/, /^32⋅\(−23\)=−1$/],
  'pool-line': [/^y−3=43\(t−2\)$/, /^y=43t−23\+3$/, /^y=43t\+1\.5$/],
};
for (const [name, vp] of [['laptop', LAPTOP], ['phone360', P360], ['phone sideways', SIDE]]) {
  test(`${name}: the reveals end on the right results, with the whole working on screen in at most three lines`, async () => {
    const o = await open(vp);
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); return (await labels(o.page)).join(' | '); };
    const picked = async (id, opt) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); await o.page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(o.page); return (await labels(o.page)).join(' | '); };
    for (const [id, want] of Object.entries(WORKING)) {
      await end(id);
      const got = await eqLines(o.page);
      assert.ok(got.length <= 3, `${id}: ${got.length} lines: ${got.join(' / ')}`);
      assert.equal(got.length, want.length, `${id}: ${got.join(' / ')}`);
      want.forEach((re, k) => assert.match(got[k], re, `${id} line ${k + 1}: ${got.join(' / ')}`));
    }
    assert.ok(await tinted(o.page, /^y=43t\+1\.5$/, 'rgb(238, 143, 198)'), 'pool-line: 1.5 in pink');
    assert.match(await end('plot'), /\(2,3\)/);
    assert.match(await end('run-rise'), /4.*3|3.*4/);
    assert.match(await picked('slope-guess', 'w1'), /6/);
    assert.match(await end('four-lines'), /m=1.*m=−2.*m=0.*noslope/);
    assert.match(await picked('two-points-guess', 'w2'), /\(−1,1\)/);
    await picked('read-guess', 'w1');
    assert.match(await picked('vertical-guess', 'w1'), /x=4.*y=−1|y=−1.*x=4/);
    assert.match(await picked('intercepts-guess', 'xm2'), /2x−5y−10=0/);
    assert.match(await picked('parallel-guess', 's4'), /y=2x\+7/);
    for (const g of [/^y=2x−25$/, /^y−1=2\(x\+3\)$/, /^y=2x\+7$/]) assert.ok((await eqLines(o.page)).some((l) => g.test(l)), `parallel-guess: ${g}`);
    assert.ok((await eqLines(o.page)).length <= 3);
    await picked('perp-guess', 'w2');
    assert.match((await labels(o.page)).join(' | '), /−2/);
    await picked('corner-guess', 'cP');
    const cg = await eqLines(o.page);
    assert.equal(cg.length, 3, cg.join(' / '));
    assert.match(cg[0], /^mPR=62=31$/);
    assert.match(cg[1], /^mRQ=−26=−3$/);
    assert.match(cg[2], /^31⋅\(−3\)=−1$/);
    assert.ok(await tinted(o.page, /=−1$/, BLUE), 'corner-guess: −1 in blue');
    await end('your-turn-why');
    const yw = await eqLines(o.page);
    assert.ok(yw.length <= 3, yw.join(' / '));
    assert.ok(yw.some((l) => /^y=−32x\+3$/.test(l)), yw.join(' / '));
    assert.ok(yw.some((l) => /^y−1=−32\(x−3\)$/.test(l)), yw.join(' / '));
    assert.match((await labels(o.page)).join(' | '), /y=23x−4/);
    const lines = await figs(o.page, 'line');
    assert.ok(lines.some((l) => l.stroke === '#888888' && l.dash), 'your-turn-why: the tempting line gray and dashed');
    assert.equal(await o.page.evaluate(() => document.querySelectorAll('[data-ap="arrow"]').length), 0, 'the arcs left with their line');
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
      assert.deepEqual(o.errors, []);
      await o.ctx.close();
    });
  }
}

// ---------------------------------------------------------------- upright phones: the general equation clear of its card
// "general" stacks three equation lines (the last two tagged A, B, C) over the card "General equation of a line": on every
// upright phone, in both modes, no word of the lines, their tags or the card may touch another, and no line may sit on the card.
for (const [name, vp] of [['phone360', VIEWPORTS.phone360], ['phone', VIEWPORTS.phone]]) {
  test(`${name} upright, both modes: "general" keeps its lines and A, B, C tags clear of the card and of each other`, async () => {
    const bad = [];
    for (const mode of ['learn', 'teach']) {
      const o = await at(vp, 'general', `?mode=${mode}`);
      await o.page.waitForTimeout(250);
      for (const h of await textClear(o.page)) bad.push(`${mode}: ${h}`);
      assert.deepEqual(o.errors, []);
      await o.ctx.close();
    }
    assert.deepEqual(bad, []);
  });
}
