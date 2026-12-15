// "Modeling Variation" in the browser, on a laptop (1093 x 530, mouse), a phone held sideways (844 x 390, touch) and an
// upright phone (360 x 740): the beats and their guides, the held guess and its judging, the explore, the typed your turn (a
// number), the reveals' end states, and never more than three equation lines on screen, each at least 15 px.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS } from '../../shared/test/helpers.mjs';

const DIR = 'ap-01-12-modeling-variation';
const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ap0112l-')), DIR); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const P360 = VIEWPORTS.phone360;
const BEATS = 28;
const BLUE = 'rgb(88, 196, 221)';
const IDS = ['quote', 'lamp', 'lamp-guess', 'storm', 'storm-k', 'direct-card', 'storm-line', 'storm-guess', 'origin-guess',
  'square-guess', 'square', 'gas', 'squeeze-guess', 'inverse-card', 'pv-explore', 'pv-curve', 'joint', 'gravity', 'gravity-graph',
  'your-turn', 'your-turn-why', 'brightness', 'factor-guess', 'factor', 'spread', 'resolve', 'takeaway', 'teaser'];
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
// every visible label's text, spaces dropped (KaTeX writes a fraction's bottom first: \tfrac{1}{3} reads "31")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// the equation lines (CH10.eqs rows; gray word notes are .ap-eqnote, not lines) visible now, with their font size, top to bottom
const eqLines = (page) => page.evaluate(() => [...document.querySelectorAll('.ap-eqline')].filter((e) => getComputedStyle(e).opacity !== '0' && +(e.style.opacity || 1) > 0.05 && e.getClientRects().length)
  .map((e) => ({ t: e.textContent.replace(/[\s​⁠]+/g, ''), px: parseFloat(getComputedStyle(e).fontSize), y: e.getBoundingClientRect().top })).sort((a, b) => a.y - b.y));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [e, ...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
// the lesson's tagged drawings (data-fig), as drawn now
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
      assert.ok(b.g.teach.length <= 36, `${b.id} teach is ${b.g.teach.length} characters (phones allow two lines)`);
      assert.ok((b.g.learn.match(/\$/g) || []).length % 2 === 0, `${b.id}: an odd number of $ in the caption`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d|colour|centre|grey/i);
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Modeling Variation');
  assert.equal(await page.title(), 'Modeling Variation');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['ninth', true], ['third', false], ['cube', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'lamp-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked a ninth: right/ : /^You picked/);
    const l = (await labels(page)).join(' | ');
    assert.match(l, /100lux/);
    assert.ok(await tinted(page, /^100lux$/, BLUE), 'the meter reads 100 lux in blue');
    assert.match(l, /3m/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "pv-explore" keeps Continue locked until three releases at three values; PV stays 12`, async () => {
    const { ctx, page, errors } = await at(vp, 'pv-explore');
    assert.equal(await nextLocked(page), true);
    const rows = async () => (await labels(page)).join(' | ');
    assert.match(await rows(), /V=3L/);
    assert.match(await rows(), /PV=12/);
    await dragWorld(page, [3, 0], [6, 0]);
    assert.match(await rows(), /V=6L/);
    assert.match(await rows(), /P=2atm/);
    assert.match(await rows(), /PV=12/);
    assert.equal(await nextLocked(page), true, 'after one value');
    await dragWorld(page, [6, 0], [6.1, 0]);
    assert.equal(await nextLocked(page), true, 'the same value again does not count');
    await dragWorld(page, [6, 0], [1.5, 0]);
    assert.match(await rows(), /P=8atm/);
    assert.equal(await nextLocked(page), true, 'after two values');
    await dragWorld(page, [1.5, 0], [12, 0]);
    assert.match(await rows(), /P=1atm/);
    assert.match(await rows(), /PV=12/);
    assert.equal(await nextLocked(page), false, 'after three values');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; the tempting answers get a cross and their hints; 4.0 and 4 are right', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  await type('2.25');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*PV stays the same/);
  await type('24');
  assert.match(await msg(), /✗[\s\S]*divide it by the new volume/);
  await type('5');
  assert.match(await msg(), /✗[\s\S]*Find k = PV first/);
  await type('3');
  assert.match(await msg(), /✗[\s\S]*first state/);
  await type('4.0');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: 4 and Check; no π, √, ± or x key', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['4', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  for (const k of ['π', '√', '±', 'x']) assert.equal(await page.evaluate((s) => !!document.querySelector(`.ap-keys [data-key="${s}"]`), k), false, `no ${k} key`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after a wrong try keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(P360, 'your-turn');
  for (const k of ['2', '.', '2', '5', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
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
  'storm-k': [/^d=31t$/, /^2=k⋅6$/, /^k=62=31$/],
  square: [/^45=k⋅302=900k$/, /^k=90045=201$/, /^D=201⋅602=203600=180$/],
  'inverse-card': [/^P=V12$/, /^k=4⋅3=12$/, /^P=1\.512=8$/],
  joint: [/^z=kxy$/, /^z=kyx$/],
  gravity: [/^F=Gr2m1m2$/],
  'gravity-graph': [/^F=r2C$/, /^\(2r\)2C=41⋅r2C$/],
  'your-turn-why': [/^k=3⋅8=24$/, /^P=624=4$/, /^3⋅86=2\.25$/],
  brightness: [/^B=kd2L$/],
  factor: [/^B=kd2L$/, /^k\(d\/3\)22L=kd2\/92L$/, /^=18⋅kd2L$/],
  resolve: [/^B=k\(3d\)2L$/, /^B=91⋅kd2L$/, /^9900=100$/],
};
for (const [name, vp] of [['laptop', LAPTOP], ['phone360', P360], ['phone sideways', SIDE]]) {
  test(`${name}: the reveals end on the right results, with the whole working on screen in at most three lines of at least 15 px`, async () => {
    const o = await open(vp);
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); if (await o.page.evaluate(() => document.body.dataset.mode === 'asking')) await finishGuess(o.page); return (await labels(o.page)).join(' | '); };
    const picked = async (id, opt) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); await o.page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(o.page); return (await labels(o.page)).join(' | '); };
    const lines = async (id) => {
      const got = await eqLines(o.page);
      assert.ok(got.length <= 3, `${id}: ${got.length} lines: ${got.map((g) => g.t).join(' / ')}`);
      for (const g of got) assert.ok(g.px >= 15, `${id}: "${g.t}" is ${g.px} px`);
      return got.map((g) => g.t);
    };
    for (const [id, want] of Object.entries(WORKING)) {
      await end(id);
      const got = await lines(id);
      assert.equal(got.length, want.length, `${id}: ${got.join(' / ')}`);
      want.forEach((re, k) => assert.match(got[k], re, `${id} line ${k + 1}: ${got.join(' / ')}`));
    }
    assert.match(await end('lamp'), /3m/);
    assert.match(await end('lamp'), /\?/);
    const st = await end('storm');
    assert.match(st, /2km/);
    assert.match(st, /t=6s/);
    assert.match(await end('direct-card'), /Directvariation/);
    assert.match(await end('storm-line'), /d=31t/);
    const sg = await picked('storm-guess', 'd45');
    assert.match(sg, /5km/);
    const sgl = await lines('storm-guess');
    assert.deepEqual(sgl.length, 2, sgl.join(' / '));
    assert.match(sgl[1], /^d=31⋅15=5$/);
    assert.ok(await tinted(o.page, /^d=31⋅15=5$/, BLUE), 'storm-guess: 5 in blue');
    const og = await picked('origin-guess', 'w1');
    for (const t of ['y=2x', 'y=2x+3', 'y=x+2']) assert.ok(og.split(' | ').includes(t), `origin-guess names ${t}`);
    assert.ok(await tinted(o.page, /^y=2x$/, BLUE), 'origin-guess: y = 2x in blue');
    assert.match(await picked('square-guess', 'f90'), /180ft/);
    assert.match(await end('gas'), /P=4atm/);
    const sq = await picked('squeeze-guess', 'p2');
    assert.match(sq, /P=8atm/);
    assert.match(sq, /V=1\.5L/);
    assert.ok(await tinted(o.page, /^P=8atm$/, BLUE), 'squeeze-guess: 8 atm in blue');
    const pc = await end('pv-curve');
    for (const t of ['(1,12)', '(2,6)', '(3,4)', '(6,2)', '(12,1)']) assert.ok(pc.split(' | ').includes(t), `pv-curve names ${t}`);
    await end('your-turn-why');
    assert.ok(await tinted(o.page, /^P=624=4$/, BLUE), 'your-turn-why: 4 in blue');
    const yw = (await labels(o.page)).join(' | ');
    assert.match(yw, /8⋅3=24/);
    assert.match(yw, /6⋅4=24/);
    assert.match(yw, /2\.25/);
    assert.ok((await figs(o.page, 'direct')).some((l) => l.stroke === '#888888' && l.dash), 'your-turn-why: the tempting line gray and dashed');
    await picked('factor-guess', 'x6');
    const sp = await end('spread');
    for (const t of ['1m', '2m', '3m']) assert.ok(sp.split(' | ').includes(t), `spread names ${t}`);
    assert.equal(await o.page.evaluate(() => document.querySelectorAll('[data-ap="area-tile"]').length), 14, 'spread: 1 + 4 + 9 tiles');
    assert.match(await end('teaser'), /P=f\(V\)/);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// what the shots showed: the 60 mi/h bar drawn, the struck line's stroke on top, no stale caption tint, bars large enough
for (const [name, vp] of [['laptop', LAPTOP], ['phone360', P360]]) {
  test(`${name}: both braking bars are drawn (1 to 4) and tall enough; the wrong 2.25 is slashed inside its line; the teaser's caption has no leftover color`, async () => {
    const o = await open(vp);
    await goTo(o.page, await idx(o.page, 'square-guess'));
    await settle(o.page);
    await o.page.locator('[data-opt="f90"]').first().click();
    await finishGuess(o.page);
    const bars = await o.page.evaluate(() => [...document.querySelectorAll('svg path, svg polygon, svg polyline')]
      .filter((e) => (e.getAttribute('stroke') || '').toUpperCase() === '#EE8FC6' && getComputedStyle(e).opacity !== '0' && +(e.getAttribute('opacity') ?? 1) > 0.05)
      .map((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height }; }).filter((r) => r.w > 5 && r.h > 5));
    assert.equal(bars.length, 2, JSON.stringify(bars));
    const [s, l] = bars.sort((a, b) => a.w - b.w);
    assert.ok(Math.abs(l.w / s.w - 4) < 0.15, `bars ${s.w} and ${l.w}`);
    assert.ok(s.h >= 18, `bar height ${s.h} px`);
    await goTo(o.page, await idx(o.page, 'your-turn-why'));
    await settle(o.page);
    const slash = await o.page.evaluate(() => {
      const e = [...document.querySelectorAll('.ap-eqline')].find((x) => x.textContent.includes('2.25'));
      const c = e && e.querySelector('.cancel-pad');
      if (!c) return null;
      const r = c.getBoundingClientRect(), ln = e.querySelector('svg line'), lr = ln && ln.getBoundingClientRect();
      return { text: c.textContent, w: r.width, h: r.height, drawn: !!lr && lr.width > 10 && lr.height > 5 };
    });
    assert.ok(slash && slash.text === '2.25' && slash.w > 10 && slash.h > 5 && slash.drawn, `your-turn-why: the 2.25 slashed inside its line: ${JSON.stringify(slash)}`);
    await goTo(o.page, await idx(o.page, 'teaser'));
    await settle(o.page);
    const colored = await o.page.evaluate(() => [...document.querySelectorAll('#caption [style*="color"]')].map((e) => e.textContent));
    assert.deepEqual(colored, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// ---------------------------------------------------------------- upright phones: nothing under the Back and Continue zones
// Every beat, in both modes, once settled (and a guess again after its reveal): no text of a label, equation, card or box may
// lie under #back or #next (each zone is a full-height strip at the side of the stage).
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
      // the takeaway's long item warns at 360 px in teaching mode before this fix too (a kit warning, the list still fits)
      assert.deepEqual(o.errors.filter((e) => !/^CH8\.list: an item takes more than 3 lines/.test(e)), []);
      await o.ctx.close();
    });
  }
}
