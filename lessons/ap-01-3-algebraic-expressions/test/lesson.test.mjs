// "Algebraic Expressions" in the browser, on a laptop (1093 x 530, mouse) and a phone held sideways (844 x 390, touch): the
// beats and their guides, the held guess and its judging, the explore, the typed your turn, and the reveals' end states.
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
const tmp = join(mkdtempSync(join(tmpdir(), 'ap013l-')), 'ap-01-3-algebraic-expressions'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const BEATS = 30;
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
// the screen center of the first visible element matching sel
const centerOf = (page, sel) => page.evaluate((s) => {
  const e = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length && +(x.getAttribute('opacity') ?? 1) > 0);
  if (!e) return null;
  const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2];
}, sel);
const marks = (page) => page.evaluate(() => {
  const on = (c) => [...document.querySelectorAll('svg *')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && getComputedStyle(e).opacity !== '0' && +(e.getAttribute('opacity') ?? 1) > 0).length;
  return { right: on('#83c167'), wrong: on('#fc6255') };
});
// every visible label's text, spaces dropped (KaTeX writes 3x³ as "3x3")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);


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
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d|colour|centre|grey/i);
  }
  assert.deepEqual(beats.map((b) => b.id), ['quote', 'field', 'field-guess', 'terms', 'degree-guess', 'add', 'subtract-guess', 'subtract',
    'product-area', 'product-guess', 'foil', 'any-x', 'square-guess', 'square-area', 'corner-cut', 'backwards', 'common', 'pair-guess',
    'tiles', 'trial', 'squares-guess', 'special', 'completely', 'grouping', 'your-turn', 'your-turn-why', 'four-strips', 'resolve',
    'takeaway', 'teaser']);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Algebraic Expressions');
  assert.equal(await page.title(), 'Algebraic Expressions');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['a900', true], ['a1000', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'field-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 900 square feet: right/ : /^You picked 1000/);
    assert.ok(await tinted(page, /=900$/, 'rgb(88, 196, 221)'), 'the 900 in blue');
    const l = (await labels(page)).join(' | ');
    assert.match(l, /4⋅5⋅45=900/);
    assert.match(l, /4⋅25=100/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "any-x" keeps Continue locked until releases at three values; both rows show the same number`, async () => {
    const { ctx, page, errors } = await at(vp, 'any-x');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const rows = () => page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => e.textContent.replace(/[\s​⁠]+/g, '')).filter((t) => /^\(2x\+3\)\(x\+4\)=|^2x2\+11x\+12=/.test(t)));
    assert.match(await text(), /0 of 3/);
    await dragWorld(page, [2.5, -2.2], [1, -2.2]);
    let r = await rows();
    assert.equal(r.length, 2, JSON.stringify(r));
    assert.ok(r.every((t) => /=25$/.test(t)), JSON.stringify(r));
    assert.equal(await nextLocked(page), true, 'after one value');
    await dragWorld(page, [1, -2.2], [3.5, -2.2]);
    r = await rows();
    assert.ok(r.every((t) => /=75$/.test(t)), JSON.stringify(r));
    assert.equal(await nextLocked(page), true, 'after two values');
    await dragWorld(page, [3.5, -2.2], [2, -2.2]);
    r = await rows();
    assert.ok(r.every((t) => /=42$/.test(t)), JSON.stringify(r));
    assert.equal(await nextLocked(page), false, 'after three values');
    assert.match(await text(), /3 of 3/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; the swapped signs get a cross and the hint; the right value unfactored or with decimals gets a form message; (3x − 4)(2x + 3) opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  await type('(3x+4)(2x-3)');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*swap/);
  await type('6x^2+x-12');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /Right value, but not fully factored/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await type('(6x-8)(x+1.5)');
  assert.match(await msg(), /Right value, but use whole numbers, not decimals/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await type('(6x-8)(x+3/2)');
  assert.match(await msg(), /Right value, but not fully factored/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await type('(3x-4)(2x+3)');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: ( 3 x − 4 ) ( 2 x + 3 ) and Check', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['(', '3', 'x', '−', '4', ')', '(', '2', 'x', '+', '3', ')', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  for (const k of ['π', '√', '±']) assert.equal(await page.evaluate((s) => !!document.querySelector(`.ap-keys [data-key="${s}"]`), k), false, `no ${k} key`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after the hint keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(VIEWPORTS.phone360, 'your-turn');
  for (const k of ['(', '3', 'x', '+', '4', ')', '(', '2', 'x', '−', '3', ')', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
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
    const BLUE = 'rgb(88, 196, 221)';
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); return (await labels(o.page)).join(' | '); };
    // a guess beat ends after its pick
    const picked = async (id, opt) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); await o.page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(o.page); return (await labels(o.page)).join(' | '); };
    assert.match(await picked('degree-guess', 'd4'), /=−x5\+3x2\+2x\+9/);
    await end('add');
    assert.ok(await tinted(o.page, /=3x3\+3x2\+2x\+1$/, BLUE), 'add: the sum in blue');
    await end('subtract');
    assert.ok(await tinted(o.page, /=−x3\+5x2−8x\+1$/, BLUE), 'subtract: the difference in blue');
    assert.match(await end('foil'), /=2x2\+11x\+12/);
    await end('square-area');
    assert.ok(await tinted(o.page, /=4x2\+20x\+25$/, BLUE), 'square-area: the square in blue');
    assert.match(await end('corner-cut'), /\(x\+3\)\(x−3\)=x2−9/);
    assert.match(await end('backwards'), /expand/);
    assert.match(await end('common'), /5x2\+15x=5x⋅x\+5x⋅3 \| =5x\(x\+3\)/);
    assert.match(await picked('pair-guess', '44'), /x2\+8x\+15=\(x\+3\)\(x\+5\)/);
    assert.match(await end('tiles'), /x2\+8x\+15=x2\+3x\+5x\+15 \| =\(x\+3\)\(x\+5\)/);
    await end('trial');
    assert.ok(await tinted(o.page, /^\(2x\+1\)\(x\+3\)/, BLUE), 'trial: the right candidate in blue');
    assert.match(await end('special'), /9x2−16=\(3x\)2−42=\(3x−4\)\(3x\+4\)/);
    assert.match(await end('completely'), /=3x2\(x−2\)\(x\+2\)/);
    assert.match(await end('grouping'), /=\(x2\+3\)\(x\+2\)/);
    await end('your-turn-why');
    assert.ok(await tinted(o.page, /^\(3x−4\)\(2x\+3\)/, BLUE), 'your-turn-why: the right factors in blue');
    assert.match(await end('four-strips'), /=4x\(b−x\)/);
    assert.equal(await o.page.evaluate(() => document.querySelectorAll('[data-ap="arrow"]').length), 0, 'the arcs left with their line');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}


// ---------------------------------------------------------------- after the review: the working stays on screen
const visible = (page, sel) => page.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length && +(e.getAttribute('opacity') ?? 1) > 0 && getComputedStyle(e).opacity !== '0').length, sel);
const PHONE = VIEWPORTS.phone360;
const box = (r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom });
const meets = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
// a struck candidate: the gray strike ends before the gray note on its line begins
async function strikeClear(page, lineRe) {
  return page.evaluate((src) => {
    const re = new RegExp(src);
    const lab = [...document.querySelectorAll('.lbl')].find((e) => getComputedStyle(e).opacity !== '0' && re.test(e.textContent.replace(/[\s​⁠]+/g, '')));
    const strikes = [...document.querySelectorAll('[data-ap="strike"]')].filter((e) => e.getClientRects().length);
    if (!lab || !strikes.length) return { ok: false, why: `line ${!!lab}, strikes ${strikes.length}` };
    const note = [...lab.querySelectorAll('*')].filter((x) => getComputedStyle(x).color === 'rgb(136, 136, 136)' && x.textContent.trim());
    const left = Math.min(...note.map((x) => x.getBoundingClientRect().left));
    const lr = lab.getBoundingClientRect();
    const hit = strikes.map((e) => e.getBoundingClientRect()).filter((r) => r.top < lr.bottom && r.bottom > lr.top);
    return { ok: hit.length === 1 && hit[0].right <= left + 0.5 && hit[0].width > 20, why: JSON.stringify({ left, strikes: hit.map((r) => [r.left, r.right]) }) };
  }, lineRe.source);
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone upright', PHONE], ['phone sideways', SIDE]]) {
  test(`${name}: worked chains stay whole on screen (three lines at most), with their braces; strikes clear of the notes`, async () => {
    const o = await open(vp);
    const p = o.page, narrow = vp === PHONE;
    // every equation line of every beat reads at a fair size (the gray notes are the kit's smaller size)
    const small = [];
    const end = async (id) => {
      await goTo(p, await idx(p, id)); await settle(p);
      small.push(...(await p.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && /=/.test(e.textContent) && getComputedStyle(e).color !== 'rgb(136, 136, 136)').map((e) => [e.textContent.replace(/\s+/g, ''), parseFloat(getComputedStyle(e).fontSize)]).filter(([, f]) => f < 15))).map((x) => [id, ...x]));
      return labels(p);
    };
    const has = (L, t, what) => assert.ok(L.includes(t), `${what}: no "${t}" in ${L.join(' | ')}`);
    let L = await end('add');
    has(L, '=3x3+3x2+2x+1', 'add');
    if (!narrow) { has(L, '=(x3+2x3)+(4x2−x2)+(−3x+5x)+1', 'add'); assert.equal(await visible(p, '[data-ap="brace"]'), 3, 'add: the three braces stay'); }
    L = await end('subtract');
    has(L, '=−x3+5x2−8x+1', 'subtract');
    if (!narrow) has(L, '=(x3−2x3)+(4x2+x2)+(−3x−5x)+1', 'subtract');
    L = await end('foil');
    has(L, '=2x2+8x+3x+12', 'foil'); has(L, '=2x2+11x+12', 'foil');
    L = await end('square-area');
    has(L, '(2x+5)2=(2x+5)(2x+5)', 'square-area'); has(L, '=4x2+10x+10x+25', 'square-area'); has(L, '=4x2+20x+25', 'square-area');
    L = await end('common');
    has(L, '5x2+15x=5x⋅x+5x⋅3', 'common'); has(L, '=5x(x+3)', 'common');
    L = await end('tiles');
    has(L, 'x2+8x+15=x2+3x+5x+15', 'tiles'); has(L, '=(x+3)(x+5)', 'tiles');
    L = await end('trial');
    const t1 = await strikeClear(p, /^\(2x\+3\)\(x\+1\)2x\+3x=5x$/);
    assert.ok(t1.ok, `trial: ${t1.why}`);
    L = await end('special');
    if (narrow) { has(L, '9x2−16=(3x)2−42', 'special'); has(L, '=(3x−4)(3x+4)', 'special'); } else has(L, '9x2−16=(3x)2−42=(3x−4)(3x+4)', 'special');
    assert.equal(await visible(p, '[data-ap="brace"]'), 2, 'special: the braces A and B stay');
    L = await end('completely');
    if (narrow) { has(L, '=3x2(x2−4)', 'completely'); has(L, '=3x2(x−2)(x+2)', 'completely'); } else has(L, '=3x2(x2−4)=3x2(x−2)(x+2)', 'completely');
    L = await end('grouping');
    if (narrow) { has(L, '=x2(x+2)+3(x+2)', 'grouping'); has(L, '=(x2+3)(x+2)', 'grouping'); } else { has(L, '=(x3+2x2)+(3x+6)', 'grouping'); has(L, '=x2(x+2)+3(x+2)=(x2+3)(x+2)', 'grouping'); }
    L = await end('your-turn-why');
    const t2 = await strikeClear(p, /^\(3x\+4\)\(2x−3\)−9x\+8x=−x$/);
    assert.ok(t2.ok, `your-turn-why: ${t2.why}`);
    L = await end('four-strips');
    has(L, 'b2−(b−2x)2', 'four-strips'); has(L, '=(b−(b−2x))(b+(b−2x))', 'four-strips'); has(L, '=2x(2b−2x)=4x(b−x)', 'four-strips');
    L = await end('resolve');
    has(L, '502−402=(50−40)(50+40)', 'resolve'); has(L, '=10⋅90=900', 'resolve'); has(L, '4⋅5⋅45=900', 'resolve');
    assert.deepEqual(small, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });

  test(`${name}: "four-strips" puts each x(b − x) on its own strip or beside it, none in the inner square; "teaser" keeps the ? clear`, async () => {
    const o = await at(vp, 'four-strips');
    const r = await o.page.evaluate(() => {
      const F = window.FIG, cam = window.scene.cam;
      const sbox = (b) => { const a = cam.toScreen([b[0], b[1]]), c = cam.toScreen([b[2], b[3]]); return { l: Math.min(a[0], c[0]), r: Math.max(a[0], c[0]), t: Math.min(a[1], c[1]), b: Math.max(a[1], c[1]) }; };
      const pieces = F.pinwheel().map((b, k) => sbox([b[0] + F.pinOut[k][0], b[1] + F.pinOut[k][1], b[2] + F.pinOut[k][0], b[3] + F.pinOut[k][1]]));
      const labs = [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.textContent.replace(/[\s​⁠]+/g, '') === 'x(b−x)').map((e) => { const q = e.getBoundingClientRect(); return { l: q.left, r: q.right, t: q.top, b: q.bottom }; });
      return { pieces, inner: sbox(F.inner()), labs, w: innerWidth, h: innerHeight, leaders: [...document.querySelectorAll('[data-ap="leader"]')].filter((e) => e.getClientRects().length).length };
    });
    assert.equal(r.labs.length, 4, JSON.stringify(r.labs));
    const inside = (a, b) => a.l >= b.l - 0.5 && a.r <= b.r + 0.5 && a.t >= b.t - 0.5 && a.b <= b.b + 0.5;
    for (const l of r.labs) {
      assert.ok(!meets(l, r.inner), `a label in the inner square: ${JSON.stringify(l)}`);
      assert.ok(l.l >= 0 && l.r <= r.w && l.t >= 0 && l.b <= r.h, 'a label off the stage');
    }
    // the two strips across hold their labels; the two standing ones have theirs beside them, on a short leader each
    assert.ok(r.labs.some((l) => inside(l, r.pieces[0])) && r.labs.some((l) => inside(l, r.pieces[2])), JSON.stringify(r));
    assert.equal(r.leaders, 2);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!meets(r.labs[i], r.labs[j]), 'two labels overlap');
    for (const l of r.labs) for (const k of [1, 3]) assert.ok(!meets(l, r.pieces[k]), 'a label on a standing strip it does not fit');
    // teaser: the ? sits right of the whole line, never on its )
    await goTo(o.page, await idx(o.page, 'teaser')); await settle(o.page);
    const q = await o.page.evaluate(() => {
      const vis = [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length);
      const line = vis.find((e) => /x−3/.test(e.textContent)), mark = vis.find((e) => e.textContent.trim() === '?');
      if (!line || !mark) return null;
      const nx = document.getElementById('next').getBoundingClientRect(), m = mark.getBoundingClientRect(), l = line.getBoundingClientRect();
      const hit = (a, b, pad) => a.left < b.right + pad && b.left < a.right + pad && a.top < b.bottom + pad && b.top < a.bottom + pad;
      return { onLine: hit(m, l, 4), inNext: hit(m, nx, 0), inside: m.left >= 0 && m.right <= innerWidth, right: m.left >= l.right, w: innerWidth };
    });
    // right of the line on a laptop; under it on an upright phone, where the right of the line is the Continue zone
    assert.ok(q && !q.onLine && !q.inNext && q.inside && q.right === (vp !== PHONE), JSON.stringify(q));
    const ans = await o.page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'teaser').guide.answer);
    assert.match(ans, /canceled/); assert.doesNotMatch(ans, /cancelled/);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('phone upright: boxes that hold only a formula are drawn large', async () => {
  const { ctx, page, errors } = await at(PHONE, 'square-guess');
  const size = await page.evaluate(() => { const e = [...document.querySelectorAll('.lbl')].find((x) => x.textContent.replace(/\s+/g, '') === '2x2+20x+25'); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; });
  assert.ok(size >= 19, `a formula box is ${size} px`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// an upright phone, both modes (teaching mode's type is a quarter larger): after every beat settles, no text of a label or box
// sits under the Back or Continue zone (measured by the glyphs' own text boxes, as the layout survey does). A card's name and
// text (CH10.card, z 45) are left out: the card's frame sits between the zones, and its text running past the frame is the
// kit's to fix
const underZones = (page) => page.evaluate(() => {
  const out = [];
  const op = (el) => { let o = 1; for (let e = el; e && e.id !== 'labels'; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
  const zones = ['back', 'next'].map((s) => document.getElementById(s)).filter((e) => e && e.getClientRects().length).map((e) => [e.id, e.getBoundingClientRect()]);
  const card = new Set(window.scene.mobs.filter((m) => m.z === 45 && m.el).map((m) => m.el));
  for (const el of document.querySelectorAll('#labels .lbl')) {
    if (op(el) < 0.15 || card.has(el)) continue;
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim()) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const q of r.getClientRects()) for (const [z, b] of zones) {
        const w = Math.min(q.right, b.right) - Math.max(q.left, b.left), h = Math.min(q.bottom, b.bottom) - Math.max(q.top, b.top);
        if (w > 0.5 && h > 0.5) out.push(`"${el.textContent.replace(/[​⁡\s]+/g, '')}" under #${z}`);
      }
    }
  }
  return [...new Set(out)];
});
for (const [vpName, mode] of [['phone', 'learn'], ['phone', 'teach'], ['phone360', 'learn'], ['phone360', 'teach']]) {
  test(`${vpName} upright (${mode}): no text under the Back or Continue zone at the end of any beat`, async () => {
    const o = await open(VIEWPORTS[vpName], `?mode=${mode}`);
    const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    const all = [];
    for (let i = 1; i < ids.length; i++) {
      await goTo(o.page, i);
      await settle(o.page);
      await o.page.waitForTimeout(300);
      all.push(...(await underZones(o.page)).map((x) => `${ids[i]}: ${x}`));
    }
    assert.deepEqual(all, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// an upright phone, both modes: after every beat settles, no text overlaps other text or sits under 2 px from it, no line or
// curve runs through text, and no box crowds text (the text-clearance probe). Allowed: the cancel and strike marks, which
// cross their terms on purpose, and a card's text running past the card's frame, which is the kit's to fix
const CLEAR_ALLOW = [/ x ap=cancel$/, / x ap=strike$/];
const cardNames = (page) => page.evaluate(() => window.scene.mobs.filter((m) => m.z === 45 && m.el).map((m) => {
  const t = m.el.textContent.replace(/[\u200b\u2061\s]+/g, ''); return t.length > 28 ? t.slice(0, 27) + '\u2026' : t;
}));
const clearOf = async (page) => {
  const cards = await cardNames(page);
  return (await textClear(page, { allow: CLEAR_ALLOW })).filter((h) => !cards.some((c) => h.startsWith(`"${c}" past [box]`)));
};
for (const [vpName, mode] of [['phone', 'learn'], ['phone', 'teach'], ['phone360', 'learn'], ['phone360', 'teach']]) {
  test(`${vpName} upright (${mode}): no text crowded by other text, a line or a box at the end of any beat`, async () => {
    const o = await open(VIEWPORTS[vpName], `?mode=${mode}`);
    const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    const all = [];
    for (let i = 1; i < ids.length; i++) {
      await goTo(o.page, i);
      await settle(o.page);
      await o.page.waitForTimeout(300);
      all.push(...(await clearOf(o.page)).map((x) => `${ids[i]}: ${x}`));
    }
    assert.deepEqual(all, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}
