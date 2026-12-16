// "Rational Expressions" in the browser, on a laptop (1093 x 530, mouse), a phone held sideways (844 x 390, touch) and an
// upright phone (360 x 740): the beats and their guides, the held guess and its judging, the explore, the typed your turn,
// and the reveals' end states (the whole working on screen, the blue results, the cancel slashes).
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
const tmp = join(mkdtempSync(join(tmpdir(), 'ap014l-')), 'ap-01-4-rational-expressions'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const PHONE = VIEWPORTS.phone360;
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
const marks = (page) => page.evaluate(() => {
  const on = (c) => [...document.querySelectorAll('svg *')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && getComputedStyle(e).opacity !== '0' && +(e.getAttribute('opacity') ?? 1) > 0).length;
  return { right: on('#83c167'), wrong: on('#fc6255') };
});
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠\ue000-\uf8ff]+/g, '')));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
// the cancel slashes on screen
const slashes = (page) => page.evaluate(() => [...document.querySelectorAll('[data-ap="cancel"]')].filter((e) => getComputedStyle(e).opacity !== '0' && +(e.getAttribute('opacity') ?? 1) > 0.5).length);
const BLUE = 'rgb(88, 196, 221)';
// KaTeX writes a \dfrac's bottom before its top in textContent
const fr = (top, bot) => `${bot}${top}`;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const IDS = ['quote', 'circuit', 'circuit-guess', 'rational', 'domain-guess', 'domain', 'domain-root', 'hole', 'near-three', 'cancel-guess',
  'terms-not-factors', 'multiply', 'divide-guess', 'divide', 'add-guess', 'common-bottom', 'lcd', 'lcd-guess', 'subtract', 'compound',
  'conjugate-guess', 'conjugate', 'errors-guess', 'errors', 'your-turn', 'your-turn-why', 'parallel', 'resolve', 'takeaway', 'teaser'];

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
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
    assert.doesNotMatch(JSON.stringify(b.g), /I have to confess|exercise \d|colour|centre|grey/i);
  }
  assert.deepEqual(beats.map((b) => b.id), IDS);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Rational Expressions');
  assert.equal(await page.title(), 'Rational Expressions');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['a2', true], ['a9', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'circuit-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 2 ohms: right/ : /^You picked 9 ohms/);
    const all = (await labels(page)).join(' | ');
    assert.match(all, new RegExp(esc(`R=${fr('R1R2', 'R2+R1')}=${fr('3⋅6', '6+3')}`)));
    assert.match(all, new RegExp(esc(`=${fr('18', '9')}=2Ω`)));
    assert.ok(await tinted(page, /^R=2Ω$/, BLUE), 'the bracket reads R = 2 Ω in blue');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "near-three" keeps Continue locked until x = 3 and two other values; the readout follows`, async () => {
    const { ctx, page, errors } = await at(vp, 'near-three');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const row = (re) => page.evaluate((s) => [...document.querySelectorAll('.lbl')].map((e) => e.textContent.replace(/[\s​⁠]+/g, '')).find((t) => new RegExp(s).test(t)) || '', re.source);
    assert.match(await text(), /○ x = 3 ○ two other values/);
    assert.match(await row(/^x=/), /^x=1$/);
    await dragWorld(page, [1, 0], [3, 0]);
    assert.match(await row(/^x=/), /^x=3$/);
    assert.match(await row(/^x−3x2−9=/), /undefined$/);
    assert.match(await row(/^x\+3=/), /^x\+3=6$/);
    assert.equal(await nextLocked(page), true, 'after x = 3 only');
    assert.match(await text(), /● x = 3 ○ two other values/);
    await dragWorld(page, [3, 0], [5, 0]);
    assert.match(await row(/^x−3x2−9=/), /=8$/);
    assert.equal(await nextLocked(page), true, 'after one other value');
    await dragWorld(page, [5, 0], [2, 0]);
    assert.match(await row(/^x−3x2−9=/), /=5$/);
    assert.equal(await nextLocked(page), false, 'after both');
    assert.match(await text(), /● x = 3 ● two other values/);
    assert.match(await caption(page), /^They agree at every x but 3/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; 3/(2x − 2) gets a cross and its hint; the unadded sum and an uncanceled factor get the form messages; the expanded bottom opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  await type('3/(2x-2)');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*adds the tops and adds the bottoms/);
  await type('(3x-2)/((x+1)(x-3))');
  assert.match(await msg(), /✗[\s\S]*2x − 6/);
  await type('2/(x+1)+1/(x-3)');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /Right value; now write it as one fraction/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await type('(3x-5)(x+2)/((x+1)(x-3)(x+2))');
  assert.match(await msg(), /Right value; now cancel the common factor x \+ 2/);
  assert.equal(await nextLocked(page), true);
  await type('(3x-5)/(x^2-2x-3)');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad; no π, √ or ± key', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['(', '3', 'x', '−', '5', ')', '/', '(', '(', 'x', '+', '1', ')', '(', 'x', '−', '3', ')', ')', 'check']) {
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
  const o = await at(PHONE, 'your-turn');
  for (const k of ['3', '/', '(', '2', 'x', '−', '2', ')', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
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

// the whole working at the end of each reveal: every line of the chain is on screen, the result is blue, the cancels are drawn
for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE], ['phone360', PHONE]]) {
  test(`${name}: the reveals end on the right results, with the whole working on screen`, async () => {
    const o = await open(vp);
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); return (await labels(o.page)).join(' | '); };
    const has = (all, s, what) => assert.ok(all.includes(s), `${what}: no "${s}" in ${all}`);
    const blue = (re) => tinted(o.page, re, BLUE);
    let a;
    a = await end('circuit');
    has(a, '3Ω', 'circuit'); has(a, '6Ω', 'circuit'); has(a, 'R=?', 'circuit');
    a = await end('rational');
    has(a, 'notrational', 'rational');
    a = await end('domain');
    has(a, `${fr('x+1', 'x2−x−6')}=${fr('x+1', '(x−3)(x+2)')}`, 'domain');
    has(a, '(−∞,−2)∪(−2,3)∪(3,∞)', 'domain');
    a = await end('domain-root');
    has(a, '[0,4)∪(4,∞)', 'domain-root');
    a = await end('hole');
    has(a, `${fr('x2−9', 'x−3')}=${fr('(x+3)(x−3)', 'x−3')}`, 'hole'); has(a, '=x+3', 'hole');
    assert.equal(await slashes(o.page), 2, 'hole: the two x − 3 slashed');
    a = await end('terms-not-factors');
    has(a, `=${fr('(x−2)(x+2)', '(x−2)(x+1)')}`, 'terms'); assert.ok(await blue(new RegExp(`^=${esc(fr('x+2', 'x+1'))}$`)), 'terms: blue result');
    assert.equal(await slashes(o.page), 2, 'terms: x − 2 slashed twice');
    a = await end('multiply');
    has(a, `=${fr('(x+3)(x−2)⋅2(x+5)', '(x+5)(x+5)(x−2)')}`, 'multiply');
    assert.ok(await blue(new RegExp(`^=${esc(fr('2(x+3)', 'x+5'))}$`)), 'multiply: blue result');
    assert.equal(await slashes(o.page), 4, 'multiply: x − 2 and x + 5 slashed');
    a = await end('divide');
    has(a, fr('x2+5x+6', 'x2−4x−5'), 'divide: the turned fraction'); has(a, fr('(x−5)(x+2)(x+3)', '(x−3)(x+3)(x−5)(x+1)'), 'divide');
    assert.ok(await blue(new RegExp(`${esc(fr('x+2', '(x−3)(x+1)'))}$`)), 'divide: blue result');
    assert.equal(await slashes(o.page), 4, 'divide: x − 5 and x + 3 slashed');
    a = await end('common-bottom');
    has(a, `=${fr('3', '6')}+${fr('2', '6')}=${fr('5', '6')}`, 'common-bottom');
    a = await end('lcd');
    has(a, fr('2x−2+x2+3x', '(x+3)(x−1)'), 'lcd');
    assert.ok(await blue(new RegExp(`${esc(fr('x2+5x−2', '(x+3)(x−1)'))}$`)), 'lcd: blue result');
    a = await end('subtract');
    if (name !== 'phone360') has(a, fr('(x+2)−3(x−2)', '(x−2)(x+2)2'), 'subtract'); /* (phone360 swaps that line out) */ has(a, fr('−2(x−4)', '(x−2)(x+2)2'), 'subtract'); if (name !== 'phone360') has(a, 'nothingcancels', 'subtract'); else assert.match(await caption(o.page), /nothing cancels/, 'subtract: the caption says nothing cancels');
    assert.ok(await blue(new RegExp(esc(fr('−2x+8', '(x−2)(x+2)2')))), 'subtract: blue result');
    a = await end('compound');
    has(a, fr('x2+2x', 'x2−4'), 'compound'); has(a, fr('x(x+2)', '(x−2)(x+2)'), 'compound');
    assert.ok(await blue(new RegExp(`=${esc(fr('x', 'x−2'))}$`)), 'compound: blue result');
    assert.equal(await slashes(o.page), 2, 'compound: x + 2 slashed');
    a = await end('conjugate');
    has(a, fr('4(3−5)', '9−5'), 'conjugate'); has(a, 'A2−B2', 'conjugate');
    assert.ok(await blue(/=3−5$/), 'conjugate: blue result');
    assert.equal(await slashes(o.page), 2, 'conjugate: the 4s slashed');
    a = await end('errors');
    // (KaTeX writes \ne as "=" plus a private-use slash glyph, which labels() drops)
    has(a, '(a+b)2=a2+b2', 'errors'); has(a, `${fr('1', 'a')}+${fr('1', 'b')}=${fr('1', 'a+b')}`, 'errors');
    a = await end('your-turn-why');
    has(a, 'x=0', 'your-turn-why');
    assert.ok(await blue(new RegExp(esc(fr('3x−5', '(x+1)(x−3)')))), 'your-turn-why: blue result');
    a = await end('parallel');
    has(a, `=${fr('R1R2', 'R2+R1')}`, 'parallel');
    a = await end('teaser');
    has(a, 'h=−16t2+160t', 'teaser');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// the equation rows on screen (CH10.eqs lines and notes, at z 40): their text and drawn font size in px
const rows = (page) => page.evaluate(() => window.scene.mobs.filter((m) => m.z === 40 && m.space === 'hud' && 'content' in m && m.el && m.el.getClientRects().length
  && +getComputedStyle(m.el).opacity > 0.05).map((m) => ({ t: m.el.textContent.replace(/[\s​⁠-]+/g, ''), px: parseFloat(m.el.style.fontSize), note: m.color === '#888888' })));
// rule D2: at most three lines of working, on every device (on a phone a gray note takes a line's place, as eqs maxNarrow
// counts it); where the whole working no longer fits, the most recent three, the last holding the blue result; no line
// under 15 px
const LAST3 = {
  divide: [fr('x2+5x+6', 'x2−4x−5'), fr('(x−5)(x+2)(x+3)', '(x−3)(x+3)(x−5)(x+1)'), fr('x+2', '(x−3)(x+1)')],
  lcd: [fr('2(x−1)', '(x+3)(x−1)'), fr('2x−2+x2+3x', '(x+3)(x−1)'), fr('x2+5x−2', '(x+3)(x−1)')],
  subtract: [fr('−2x+8', '(x−2)(x+2)2')],
  compound: [fr('x2+2x', 'x2−4'), fr('x(x+2)', '(x−2)(x+2)'), fr('x', 'x−2')],
  conjugate: [fr('4(3−5)', '(3+5)(3−5)'), fr('4(3−5)', '9−5'), '3−5'],
};
for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE], ['phone360', PHONE]]) {
  test(`${name}: divide, lcd, subtract, compound and conjugate end on at most three lines, the last the blue result, none under 15 px`, async () => {
    const o = await open(vp);
    const blue = (re) => tinted(o.page, re, BLUE);
    for (const [id, want] of Object.entries(LAST3)) {
      await goTo(o.page, await idx(o.page, id));
      await settle(o.page);
      const r = await rows(o.page), all = r.map((x) => x.t).join(' | '), lines = r.filter((x) => !x.note);
      assert.ok((name === 'phone360' ? r : lines).length <= 3, `${id}: ${r.length} rows: ${all}`);
      for (const x of lines) assert.ok(x.px >= 15, `${id}: "${x.t}" is ${x.px} px`);
      for (const s of want) assert.ok(all.includes(s), `${id}: no "${s}" in ${all}`);
      assert.ok(lines[lines.length - 1].t.includes(want[want.length - 1]), `${id}: the last line is "${lines[lines.length - 1].t}"`);
      assert.ok(await blue(new RegExp(esc(want[want.length - 1]))), `${id}: the result is not blue`);
    }
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// an upright phone is narrow: at the end of every beat at most three rows of working, notes counted (rule D2), and every row
// at 15 px or more; the domain beats' notes (the numbers that make a bottom 0) leave once their numbers are on the line
test('phone360: every beat ends on at most three rows of working, notes counted, none under 15 px', async () => {
  const o = await open(PHONE);
  for (const id of IDS.slice(1)) {
    await goTo(o.page, await idx(o.page, id));
    await settle(o.page);
    if (id.endsWith('-guess')) { await o.page.locator(`[data-opt="${id === 'circuit-guess' ? 'a2' : 'r'}"]`).first().click(); await finishGuess(o.page); }
    const r = await rows(o.page), all = r.map((x) => `${x.t} (${x.px} px${x.note ? ', note' : ''})`).join(' | ');
    assert.ok(r.length <= 3, `${id}: ${r.length} rows: ${all}`);
    for (const x of r) assert.ok(x.px >= 15, `${id}: "${x.t}" is ${x.px} px`);
  }
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

// the summary's hero at rest (after its intro ends, and when the intro is skipped): every label shows, the result in white
const heroAtRest = (page) => page.evaluate(() => [...document.querySelectorAll('#summary .qs-fig [data-a]')].map((e) => ({
  a: e.dataset.a, t: e.textContent.trim(), op: +getComputedStyle(e).opacity, blue: !!e.querySelector('[fill="#58C4DD"]') || e.getAttribute('fill') === '#58C4DD',
})));
for (const how of ['ends', 'is skipped']) {
  test(`summary: when the hero's intro ${how}, "3 Ω", "6 Ω", the chevrons and "R = 18/9 = 2 Ω" (white) show`, async () => {
    const o = await open(LAPTOP);
    await o.page.evaluate(() => window.player.goTo(window.player.beats.length - 1));
    await o.page.waitForFunction(() => { const s = document.getElementById('summary'); return s && !s.hidden; }, null, { timeout: 60000 });
    if (how === 'ends') await o.page.waitForTimeout(8000); // (the intro settles 4 s after the hero ends)
    else { await o.page.evaluate(() => document.querySelector('.qs-body').click()); await o.page.waitForTimeout(300); }
    const h = await heroAtRest(o.page), shown = h.filter((e) => e.op > 0.5), txt = shown.map((e) => e.t);
    for (const s of ['3 Ω', '6 Ω', 'R = 18/9 = 2 Ω']) assert.ok(txt.includes(s), `no "${s}" at rest: ${JSON.stringify(h)}`);
    for (const a of ['lead', 'split']) assert.ok(shown.some((e) => e.a === a), `the ${a} chevrons are hidden at rest`);
    assert.ok(shown.filter((e) => e.t === 'R = 18/9 = 2 Ω').every((e) => !e.blue), 'the result is white at rest');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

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
    const all = [];
    for (const id of IDS.slice(1)) {
      await goTo(o.page, await idx(o.page, id));
      await settle(o.page);
      await o.page.waitForTimeout(300);
      all.push(...(await underZones(o.page)).map((x) => `${id}: ${x}`));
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
