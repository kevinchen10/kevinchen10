// "Inequalities" in the browser, on a laptop (1093 x 530, mouse), a phone held sideways (844 x 390, touch) and an upright
// phone (360 x 740): the beats and their guides, the held guess and its judging, the explore, the typed your turn (intervals),
// and the reveals' end states (the whole working on screen, the blue solutions).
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
const tmp = join(mkdtempSync(join(tmpdir(), 'ap018l-')), 'ap-01-8-inequalities'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const PHONE = VIEWPORTS.phone360;
const IDS = ['quote', 'fence', 'fence-guess', 'table', 'ray', 'flip-guess', 'flip', 'linear-guess', 'linear', 'between', 'signs',
  'quad-setup', 'quad-guess', 'test-point', 'sign-chart', 'repeated-guess', 'repeated', 'quotient-guess', 'quotient', 'abs-guess',
  'abs-distance', 'abs-outside', 'carnival', 'carnival-guess', 'carnival-solve', 'medicine', 'steps', 'your-turn', 'your-turn-why',
  'resolve', 'takeaway', 'teaser'];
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
const marks = (page) => page.evaluate(() => {
  const on = (c) => [...document.querySelectorAll('svg *')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && getComputedStyle(e).opacity !== '0' && +(e.getAttribute('opacity') ?? 1) > 0).length;
  return { right: on('#83c167'), wrong: on('#fc6255') };
});
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠-]+/g, '')));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [e, ...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
// the solution bars on the line drawn in blue
const blueBars = (page) => page.evaluate(() => [...document.querySelectorAll('[data-ap="iv"]')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === '#58c4dd' && +(e.getAttribute('opacity') ?? 1) > 0.5).length);
const BLUE = 'rgb(88, 196, 221)';
// KaTeX writes a \dfrac's bottom before its top in textContent
const fr = (top, bot) => `${bot}${top}`;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only; nothing confesses', async () => {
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
      assert.ok(b.g.teach.length <= 37, `${b.id} teach is ${b.g.teach.length} characters`);
      // money in words: two dollar signs in one string would be read as math
      for (const k of ['learn', 'teach', 'ask', 'answer']) assert.ok((b.g[k].match(/\$/g) || []).length !== 1, `${b.id} ${k} has a lone $`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d|colour|centre|grey/i);
  }
  assert.deepEqual(beats.map((b) => b.id), IDS);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Inequalities');
  assert.equal(await page.title(), 'Inequalities');
  await ctx.close();
});

for (const [pick, ok] of [['r', true], ['w1', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'fence-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 20 to 30 feet: right/ : /^You picked 20 feet or more/);
    const all = (await labels(page)).join(' | ');
    assert.match(all, /\(x−20\)\(x−30\)≤0/);
    assert.ok(await tinted(page, /^20≤x≤30$/, BLUE), 'the solution 20 ≤ x ≤ 30 in blue');
    assert.equal(await blueBars(page), 1, 'the blue [20, 30] on the fence\'s line');
    assert.match(all, /30⋅20=600/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "test-point" keeps Continue locked until a release in each piece; the readout follows`, async () => {
    const { ctx, page, errors } = await at(vp, 'test-point');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const row = (re) => page.evaluate((s) => [...document.querySelectorAll('.lbl')].map((e) => e.textContent.replace(/[\s​⁠]+/g, '')).find((t) => new RegExp(s).test(t)) || '', re.source);
    assert.match(await text(), /○ left of −2 ○ between ○ right of 4/);
    await dragWorld(page, [0, 0], [-4, 0]);
    assert.match(await row(/^x\+2=/), /^x\+2=−2$/);
    assert.match(await row(/^x−4=/), /^x−4=−8$/);
    assert.match(await row(/^\(x\+2\)\(x−4\)=/), /=16$/);
    assert.equal(await nextLocked(page), true, 'after one piece');
    await dragWorld(page, [-4, 0], [-2, 0]);
    assert.match(await text(), /● left of −2 ○ between ○ right of 4/, 'a release on a zero counts for no piece');
    await dragWorld(page, [-2, 0], [1, 0]);
    assert.match(await row(/^\(x\+2\)\(x−4\)=/), /=−9$/);
    assert.equal(await nextLocked(page), true, 'after two pieces');
    await dragWorld(page, [1, 0], [6, 0]);
    assert.equal(await nextLocked(page), false, 'after all three');
    assert.match(await text(), /● left of −2 ● between ● right of 4/);
    assert.match(await caption(page), /^Inside a piece no factor changes sign/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; the hints, the ends message and the ∞ message; the right union opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const prev = () => page.evaluate(() => document.querySelector('.ap-prev').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  await type('[4,inf)');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*x = −5 works too/);
  await type('[-3,4]');
  assert.match(await msg(), /✗[\s\S]*negative/);
  await type('(-inf,-3)u(4,inf)');
  assert.match(await msg(), /✗[\s\S]*Check the ends/);
  await type('[4,inf]');
  assert.match(await prev(), /∞ always takes a parenthesis/);
  await type('[4,inf)u(-inf,-3]');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['(', '−', '∞', ',', '−', '3', ']', '∪', '[', '4', ',', '∞', ')', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after the hint keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(PHONE, 'your-turn');
  for (const k of ['[', '4', ',', '∞', ')', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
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

// the whole working at the end of each reveal: every line of the chain is on screen and the solution is blue
// ---------------------------------------------------------------- upright phones: the figures use the width they have
// The figure (every world-space mob on stage) measured on screen, as a share of the width between the Back and Continue
// zones; it must stay inside that width and clear of the guess boxes and of every HUD text (equations, cards, readouts).
const PHONE390 = VIEWPORTS.phone;
const FIGURE_BEATS = ['fence', 'fence-guess', 'ray', 'flip-guess', 'flip', 'linear-guess', 'linear', 'between', 'quad-setup', 'quad-guess',
  'test-point', 'sign-chart', 'repeated-guess', 'repeated', 'quotient-guess', 'quotient', 'abs-guess', 'abs-distance', 'abs-outside',
  'carnival', 'carnival-guess', 'carnival-solve', 'medicine', 'your-turn-why', 'resolve', 'teaser'];
const figureFit = (page) => page.evaluate(() => {
  const sc = window.scene, b = sc.baseInsets;
  const shown = (m) => m.el && m.el.isConnected && getComputedStyle(m.el).opacity !== '0' && +(m.el.getAttribute('opacity') ?? 1) > 0;
  const rects = (list) => list.filter(shown).map((m) => m.el.getBoundingClientRect()).filter((r) => r.width || r.height);
  const fig = rects(sc.mobs.filter((m) => m.space === 'world'));
  const hud = [...rects(sc.mobs.filter((m) => m.space === 'hud' && m.content !== undefined)), ...[...document.querySelectorAll('[data-opt]')].map((e) => e.getBoundingClientRect())];
  const L = Math.min(...fig.map((r) => r.left)), R = Math.max(...fig.map((r) => r.right));
  const hit = fig.filter((a) => hud.some((c) => a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1)).length;
  return { share: +((R - L) / (innerWidth - b.left - b.right)).toFixed(3), L: Math.round(L), R: Math.round(R), lo: b.left, hi: innerWidth - b.right, hit };
});
for (const [name, vp] of [['phone360', PHONE], ['phone', PHONE390]]) {
  test(`${name} upright: each figure spans at least 80% of the width between the Back and Continue zones, inside it and clear of the text and boxes`, async () => {
    const bad = [];
    for (const mode of ['learn', 'teach']) {
      const o = await open(vp, `?mode=${mode}`);
      for (const id of FIGURE_BEATS) {
        await goTo(o.page, await idx(o.page, id)); await settle(o.page);
        await o.page.waitForTimeout(200);
        // a guess is measured while asking and again after its reveal
        for (const step of ['', ' revealed']) {
          if (step && !(await o.page.evaluate(() => document.body.dataset.mode === 'asking'))) continue;
          if (step) { await o.page.locator('[data-opt]').first().click(); await finishGuess(o.page); }
          const f = await figureFit(o.page);
          if (f.share < 0.8 || f.L < f.lo - 0.5 || f.R > f.hi + 0.5 || f.hit) bad.push(`${mode} ${id}${step}: ${JSON.stringify(f)}`);
        }
      }
      assert.deepEqual(o.errors, []);
      await o.ctx.close();
    }
    assert.deepEqual(bad, []);
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE], ['phone360', PHONE]]) {
  test(`${name}: the reveals end on the right results, with the whole working on screen`, async () => {
    const o = await open(vp);
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); return (await labels(o.page)).join(' | '); };
    const has = (all, s, what) => assert.ok(all.includes(s), `${what}: no "${s}" in ${all}`);
    const blue = (re) => tinted(o.page, re, BLUE);
    let a;
    a = await end('fence');
    has(a, '50−x', 'fence'); has(a, '100ftoffence', 'fence');
    a = await end('table');
    has(a, '3x+5≤17', 'table'); has(a, '20', 'table'); has(a, 'no', 'table');
    a = await end('ray');
    for (const s of ['3x+5≤17', '3x≤12', 'x≤4']) has(a, s, 'ray');
    assert.ok(await blue(/^\(−∞,4\]$/), 'ray: blue (−∞, 4]'); assert.equal(await blueBars(o.page), 1, 'ray: one blue bar');
    a = await end('flip');
    has(a, '2<5', 'flip'); has(a, '−4>−10', 'flip');
    a = await end('linear');
    for (const s of ['2x<7x+10', '−5x<10']) has(a, s, 'linear');
    assert.ok(await blue(/^x>−2$/), 'linear: blue x > −2');
    a = await end('between');
    for (const s of ['1≤2x+3<11', '−2≤2x<8']) has(a, s, 'between');
    assert.ok(await blue(/^−1≤x<4$/), 'between: blue −1 ≤ x < 4');
    a = await end('signs');
    has(a, '(−3)(−2)(5)=30', 'signs'); has(a, '(−3)(2)(5)=−30', 'signs');
    a = await end('quad-setup');
    for (const s of ['x2≤2x+8', 'x2−2x−8≤0', '(x+2)(x−4)≤0']) has(a, s, 'quad-setup');
    a = await end('sign-chart');
    assert.ok(await blue(/^x∈\[−2,4\]$/), 'sign-chart: blue [−2, 4]'); assert.equal(await blueBars(o.page), 1, 'sign-chart: one blue bar');
    a = await end('repeated');
    assert.ok(await blue(/^x∈\(0,2\)∪\(2,5\)$/), 'repeated: blue union'); assert.equal(await blueBars(o.page), 2, 'repeated: two blue bars');
    a = await end('quotient');
    has(a, `${fr('2x', '3−x')}≥0`, 'quotient');
    has(a, 'undefined', 'quotient');
    assert.ok(await blue(/^x∈\[0,3\)$/), 'quotient: blue [0, 3)');
    a = await end('abs-distance');
    has(a, '−3<x−4<3', 'abs-distance'); assert.ok(await blue(/^1<x<7$/), 'abs-distance: blue 1 < x < 7');
    a = await end('abs-outside');
    has(a, '∣2x−1∣≥5', 'abs-outside'); has(a, '2x−1≤−5or2x−1≥5', 'abs-outside');
    assert.ok(await blue(/^x≤−2orx≥3$/), 'abs-outside: blue'); assert.equal(await blueBars(o.page), 2, 'abs-outside: two rays');
    a = await end('carnival');
    has(a, '6+0.25x', 'carnival'); has(a, '2+0.50x', 'carnival');
    a = await end('carnival-solve');
    has(a, '6+0.25x<2+0.50x', 'carnival-solve'); has(a, '4<0.25x', 'carnival-solve');
    assert.ok(await blue(/^16<x/), 'carnival-solve: blue 16 < x');
    a = await end('medicine');
    has(a, '18≤F−32≤45', 'medicine'); assert.ok(await blue(/^50≤F≤77/), 'medicine: blue 50 ≤ F ≤ 77');
    a = await end('steps');
    has(a, 'x2≥x+12', 'steps');
    a = await end('your-turn-why');
    for (const s of ['x2≥x+12', 'x2−x−12≥0', '(x+3)(x−4)≥0']) has(a, s, 'your-turn-why');
    assert.equal(await blueBars(o.page), 2, 'your-turn-why: two blue rays');
    a = await end('teaser');
    has(a, '5blocks', 'teaser');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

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
// A card's name and words stay inside its frame; no label sits on a number line's ticks or numbers; on every line neighboring
// numbers are at least 3 px apart.
const figureText = (page) => page.evaluate(() => {
  const out = [], R = (e) => e.getBoundingClientRect();
  const vis = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.15 || +(e.getAttribute('opacity') ?? 1) < 0.15) return false; } return true; };
  const hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
  const name = (el) => el.textContent.replace(/[​⁡\s]+/g, '');
  const nums = [...document.querySelectorAll('[data-ap="line-num"]')].filter(vis).map((t) => ({ t: t.textContent, r: R(t) })).filter((n) => n.r.width);
  const rows = {};
  for (const n of nums) (rows[Math.round(n.r.top)] ||= []).push(n);
  for (const row of Object.values(rows)) {
    row.sort((a, b) => a.r.left - b.r.left);
    for (let i = 1; i < row.length; i++) if (row[i].r.left - row[i - 1].r.right < 3) out.push(`numbers ${row[i - 1].t} and ${row[i].t} ${(row[i].r.left - row[i - 1].r.right).toFixed(1)} px apart`);
  }
  const marks = nums.concat([...document.querySelectorAll('[data-ap="line-ticks"]')].filter(vis).map((t) => ({ t: 'the ticks', r: R(t) })).filter((m) => m.r.width));
  const frames = [...document.querySelectorAll('path')].filter((p) => vis(p) && p.getAttribute('fill') === '#000000' && (p.getAttribute('stroke') || '').toLowerCase() === '#888888').map(R);
  for (const el of [...document.querySelectorAll('#labels .lbl')].filter(vis)) {
    const q = R(el);
    for (const f of frames) {
      if (q.left >= f.left && q.left <= f.right && q.top >= f.top && q.top <= f.bottom && (q.right > f.right + 0.5 || q.bottom > f.bottom + 0.5)) out.push(`"${name(el)}" runs past its card frame`);
    }
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.textContent.trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) for (const m of marks) if (hit(r, m.r)) out.push(`"${name(el)}" on ${m.t === 'the ticks' ? m.t : `the number ${m.t}`}`);
    }
  }
  return [...new Set(out)];
});
// and (text-clear.mjs) no text overlaps other text or sits under 2 px from it, runs past its box, is cut by a box or a plate, or
// has a drawn line through it; cancel and strike marks are meant to cross their terms, and card text past a card's frame is
// the kit's to fix
const CLEAR_ALLOW = [/ x ap=(strike|cancel)$/, /" past \[box\] by /];
for (const [name, vp] of [['phone360', PHONE], ['phone', VIEWPORTS.phone]]) {
  test(`${name} upright, both modes: card words inside the frame, line numbers apart and clear, no text on text or crossed by a line`, async () => {
    const bad = [];
    for (const mode of ['learn', 'teach']) {
      const o = await open(vp, `?mode=${mode}`);
      const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
      for (let i = 1; i < ids.length; i++) {
        await goTo(o.page, i); await settle(o.page);
        await o.page.waitForTimeout(300);
        for (const h of [...await figureText(o.page), ...await textClear(o.page, { allow: CLEAR_ALLOW })]) bad.push(`${mode} ${ids[i]}: ${h}`);
      }
      await o.ctx.close();
    }
    assert.deepEqual(bad, []);
  });
  test(`${name} upright, both modes: no text runs under the Back or Continue zones on any beat`, async () => {
    const bad = [];
    for (const mode of ['learn', 'teach']) {
      const o = await open(vp, `?mode=${mode}`);
      const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
      for (let i = 1; i < ids.length; i++) {
        await goTo(o.page, i); await settle(o.page);
        await o.page.waitForTimeout(300);
        for (const h of await underZones(o.page)) bad.push(`${mode} ${ids[i]}: ${h}`);
      }
      await o.ctx.close();
    }
    assert.deepEqual(bad, []);
  });
}
