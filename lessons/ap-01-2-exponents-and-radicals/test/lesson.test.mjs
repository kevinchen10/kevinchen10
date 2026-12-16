// "Exponents and Radicals" in the browser, on a laptop (1093 x 530, mouse) and a phone held sideways (844 x 390, touch): the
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
const tmp = join(mkdtempSync(join(tmpdir(), 'ap012l-')), 'ap-01-2-exponents-and-radicals'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const BEATS = 34;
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
// every visible label's text, spaces dropped (KaTeX writes 8.1 × 10¹³ as "8.1×1013")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP);
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats[0].id, 'quote');
  const ids = new Set();
  let confess = 0;
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `two beats are called ${b.id}`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
    if (/I have to confess/.test(b.g.learn || '')) confess++;
    assert.doesNotMatch(JSON.stringify(b.g), /exercise \d|colour|centre|grey/i);
  }
  assert.equal(confess, 1, 'one confession');
  assert.match(beats.find((b) => b.id === 'confess').g.learn, /^I have to confess/);
  assert.deepEqual(beats.map((b) => b.id), ['quote', 'skid', 'skid-guess', 'power', 'sign-guess', 'product-guess', 'product-why', 'quotient',
    'power-guess', 'zero-guess', 'negative', 'laws', 'square-it', 'group-guess', 'cross-bar', 'sci', 'sci-guess', 'root', 'root-guess',
    'undo', 'undo-guess', 'confess', 'root-product', 'combine', 'combine-area', 'third-guess', 'm-over-n', 'rationalize', 'your-turn',
    'your-turn-why', 'skid-slide', 'resolve', 'takeaway', 'teaser']);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Exponents and Radicals');
  assert.equal(await page.title(), 'Exponents and Radicals');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['x2', true], ['x4', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'skid-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 2 times: right/ : /^You picked 4 times/);
    assert.ok(await tinted(page, /=60$/, 'rgb(88, 196, 221)'), 'the second car\'s 60 in blue');
    assert.ok((await labels(page)).some((t) => /√30⋅30=30|30⋅30=30/.test(t)), 'the first car\'s line');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "skid-slide" keeps Continue locked until releases at 120 ft and 270 ft; the speeds read 60 and 90`, async () => {
    const { ctx, page, errors } = await at(vp, 'skid-slide');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    assert.match(await text(), /○ 120 ft/);
    await dragWorld(page, [30, 8], [120, 8]);
    assert.match(await text(), /=60 mi\/h/);
    assert.match(await text(), /● 120 ft/);
    assert.equal(await nextLocked(page), true, 'after 120 only');
    await dragWorld(page, [120, 8], [200, 8]);
    assert.equal(await nextLocked(page), true, 'after 200');
    await dragWorld(page, [200, 8], [270, 8]);
    assert.match(await text(), /=90 mi\/h/);
    assert.equal(await nextLocked(page), false, 'after 270');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; √87 gets a cross and its hint; 2√3 + 5√3 gets the form message; 7√3 opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  assert.equal(await nextLocked(page), true);
  await page.click('.ap-ans-in');
  await page.keyboard.type('sqrt(87)');
  await page.keyboard.press('Enter');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*add/);
  await page.fill('.ap-ans-in', '');
  await page.keyboard.type('2sqrt(3)+5sqrt(3)');
  await page.keyboard.press('Enter');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /Right value/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await page.fill('.ap-ans-in', '');
  await page.keyboard.type('7sqrt(3)');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: 7 √ 3 ) and Check', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['7', '√', '3', ')', 'check']) {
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

test('phone360 upright: "your-turn" after the two-line hint keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(VIEWPORTS.phone360, 'your-turn');
  for (const k of ['√', '8', '7', ')', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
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
    assert.match(await end('product-why'), /27/);
    assert.ok(await tinted(o.page, /=27$/, 'rgb(88, 196, 221)'), 'product-why: 2⁷ in blue');
    const q = await end('quotient');
    assert.match(q, /x5/); assert.match(q, /8−3=5/);
    const s = await end('sci');
    assert.match(s, /8\.1×1013/); assert.match(s, /9\.11×10−28/);
    assert.equal(await o.page.evaluate(() => document.querySelectorAll('[data-ap="cancel"]').length), 0, 'the cancels left with their line');
    const c = await end('confess');
    assert.match(c, /=∣a∣/); assert.match(c, /∣−6∣/);
    assert.ok(await o.page.evaluate(() => [...document.querySelectorAll('svg path')].some((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#888888' && getComputedStyle(p).opacity !== '0' && p.closest('svg'))), 'a gray strike');
    await end('combine-area');
    assert.ok(await tinted(o.page, /=82$/, 'rgb(88, 196, 221)'), 'combine-area: 8√2 in blue');
    assert.match(await end('m-over-n'), /9/);
    assert.match(await end('rationalize'), /35/);
    await end('your-turn-why');
    assert.ok(await tinted(o.page, /=73$/, 'rgb(88, 196, 221)'), 'your-turn-why: 7√3 in blue');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// ---------------------------------------------------------------- after the review: the working stays on screen
const visible = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length && +(e.getAttribute('opacity') ?? 1) > 0 && getComputedStyle(e).opacity !== '0').length, sel);
const PHONE = VIEWPORTS.phone360;
// a guess beat played to its end: pick, Continue, the reveal
async function endGuess(page, id, opt) {
  await goTo(page, await idx(page, id)); await settle(page);
  await page.locator(`[data-opt="${opt}"]`).first().click();
  await finishGuess(page);
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone upright', PHONE], ['phone sideways', SIDE]]) {
  test(`${name}: worked chains stay whole on screen (at most three lines), with their braces, arcs and cancels`, async () => {
    const o = await open(vp);
    const p = o.page;
    // every equation line of every beat reads at a fair size (the gray notes are the kit's smaller size)
    const small = [];
    const rest = async (id) => {
      small.push(...(await p.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && /=/.test(e.textContent) && getComputedStyle(e).color !== 'rgb(136, 136, 136)').map((e) => [e.textContent.replace(/\s+/g, ''), parseFloat(getComputedStyle(e).fontSize)]).filter(([, f]) => f < 15))).map((x) => [id, ...x]));
      return labels(p);
    };
    const end = async (id) => { await goTo(p, await idx(p, id)); await settle(p); return rest(id); };
    // (KaTeX writes an exponent after its base, a fraction's denominator first, and √ as a drawing with no text)
    const has = (L, t, what) => assert.ok(L.includes(t), `${what}: no "${t}" in ${L.join(' | ')}`);
    const lines = async () => (await labels(p)).filter((t) => /=/.test(t)).length;
    let L = await end('power');
    has(L, '5⋅5⋅5=53', 'power'); has(L, '3factors', 'power (its brace)');
    assert.equal(await visible(p, '[data-ap="brace"]'), 1, 'power: the brace stays');
    await endGuess(p, 'sign-guess', 'diff'); L = await rest('sign-guess');
    has(L, '(−2)4=(−2)(−2)(−2)(−2)=16', 'sign-guess'); has(L, '−24=−(2⋅2⋅2⋅2)=−16', 'sign-guess');
    L = await end('product-why');
    has(L, '23⋅24=(2⋅2⋅2)(2⋅2⋅2⋅2)', 'product-why'); has(L, '=2⋅2⋅2⋅2⋅2⋅2⋅2=27', 'product-why');
    assert.equal(await visible(p, '[data-ap="brace"]'), 3, 'product-why: the braces 3, 4 and 7 stay');
    assert.ok(await lines() <= 3, 'product-why: three lines at most');
    L = await end('quotient');
    assert.ok(L.some((t) => /^x3x8=/.test(t)), `quotient: ${L.join(' | ')}`); has(L, '=x5', 'quotient'); has(L, '8−3=5', 'quotient');
    assert.equal(await visible(p, '[data-ap="cancel"]'), 6, 'quotient: the three pairs stay canceled');
    await endGuess(p, 'power-guess', 'p12'); L = await rest('power-guess');
    has(L, '(x3)4=x3⋅x3⋅x3⋅x3=x12', 'power-guess');
    L = await end('negative');
    has(L, '34⋅3−4=34+(−4)=30=1', 'negative');
    L = await end('square-it');
    has(L, '(3a2b)(2ab3)2', 'square-it'); has(L, '=(3a2b)(22a2b6)', 'square-it'); has(L, '=(3a2b)(4a2b6)', 'square-it');
    assert.equal(await visible(p, '[data-ap="arrow"]'), 3, 'square-it: the three violet arcs stay');
    assert.ok(!L.some((t) => /LawsofExponents/.test(t)), 'square-it: no card shrunk to the corner');
    await endGuess(p, 'group-guess', 'r'); L = await rest('group-guess');
    has(L, '(3a2b)(2ab3)2', 'group-guess'); has(L, '=12a4b7', 'group-guess');
    assert.ok(L.some((t) => /^=3⋅4⋅a2a2⋅bb6$/.test(t)), `group-guess: ${L.join(' | ')}`);
    assert.ok(await lines() <= 3, 'group-guess: three lines at most');
    assert.ok(!L.some((t) => /LawsofExponents/.test(t)), 'group-guess: no card shrunk to the corner');
    L = await end('cross-bar');
    assert.ok(L.some((t) => /y−3.*=.*x2.*=.*5x3/.test(t) && (t.match(/=/g) || []).length === 2), `cross-bar: ${L.join(' | ')}`);
    L = await end('sci');
    has(L, '81,000,000,000,000=8.1×1013', 'sci'); has(L, '0.00000…000911=9.11×10−28', 'sci'); has(L, '27zeros', 'sci (its brace)');
    await endGuess(p, 'sci-guess', 'r'); L = await rest('sci-guess');
    has(L, '0.000047=4.7×10−5', 'sci-guess');
    L = await end('confess');
    has(L, '(−6)2=36=6=∣−6∣', 'confess');
    L = await end('root-product');
    has(L, '4⋅9=49=2⋅3=6', 'root-product');
    L = await end('combine');
    has(L, '18+50', 'combine'); has(L, '=9⋅2+25⋅2', 'combine'); has(L, '=92+252=32+52', 'combine');
    assert.ok(!L.some((t) => /Propertiesofroots/.test(t)), 'combine: no card shrunk to the corner');
    L = await end('combine-area');
    has(L, '32+52=(3+5)2=82', 'combine-area');
    L = await end('rationalize');
    const eqs = (t) => (t.match(/=/g) || []).length;
    if (vp === PHONE) assert.ok(L.some((t) => /⋅/.test(t) && eqs(t) === 1) && L.some((t) => /^=.*⋅.*=/.test(t) && eqs(t) === 2), `rationalize: ${L.join(' | ')}`); // two lines
    else assert.ok(L.some((t) => /⋅/.test(t) && eqs(t) === 3), `rationalize: ${L.join(' | ')}`);
    L = await end('your-turn-why');
    has(L, '36+64=100=10', 'your-turn-why'); assert.ok(L.some((t) => /^36\+64=6\+8=14.?=10$/.test(t)), `your-turn-why: ${L.join(' | ')}`); // KaTeX draws ≠ as = with a slash
    assert.ok(L.includes('12+75=43+253=23+53=73') || L.includes('12+75=23+53=73'), `your-turn-why: ${L.join(' | ')}`); // shorter on a phone
    assert.deepEqual(small, []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

test('laptop: "resolve" keeps the second car\'s whole chain, s₂ = √(30 · 120) = … = 60', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'skid-guess');
  await page.locator('[data-opt="x2"]').first().click();
  await finishGuess(page);
  await goTo(page, await idx(page, 'resolve')); await settle(page);
  const L = await labels(page);
  assert.ok(L.includes('s1=30⋅30=30'), L.join(' | '));
  assert.ok(L.includes('s2=30⋅120=4⋅30⋅30'), L.join(' | '));
  assert.ok(L.includes('=4⋅30⋅30=2⋅30=60'), L.join(' | '));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone upright: boxes that hold only a formula are drawn large', async () => {
  const { ctx, page, errors } = await at(PHONE, 'power-guess');
  const size = await page.evaluate(() => { const e = [...document.querySelectorAll('.lbl')].find((x) => x.textContent.replace(/\s+/g, '') === 'x12'); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; });
  assert.ok(size >= 19, `the box x¹² is ${size} px`);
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
// cross their terms on purpose, and a card's text running past the card's frame, which is the kit's to fix.
// The gray line struck through "√a² = a" in confess crosses it on purpose too
const CLEAR_ALLOW = [/ x ap=cancel$/, / x ap=strike$/, /^"a2=a" x path #888888$/];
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
