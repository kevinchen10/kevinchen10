// "Equations" in the browser, on a laptop (1093 x 530, mouse) and a phone held sideways (844 x 390, touch): the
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
const tmp = join(mkdtempSync(join(tmpdir(), 'ap015l-')), 'ap-01-5-equations'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const BEATS = 31;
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
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
const BLUE = 'rgb(88, 196, 221)';
const IDS = ['quote', 'arrow', 'arrow-guess', 'equation', 'linear-guess', 'linear', 'solve-for', 'land', 'factor-guess', 'factor',
  'simple-square', 'complete-guess', 'complete-area', 'complete', 'formula', 'formula-guess', 'plug', 'disc-guess', 'discriminant',
  'twice', 'heights', 'extra-guess', 'confess', 'radical', 'quad-type', 'abs', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];

test('every beat has a full guide; beat 1 is the quote; the title is the lesson name only; only "confess" confesses', async () => {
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
    if (b.id === 'confess') assert.match(b.g.learn, /^I have to confess/);
    else assert.doesNotMatch(JSON.stringify(b.g), /I have to confess/);
    assert.doesNotMatch(JSON.stringify(b.g), /exercise \d|colour|centre|grey/i);
  }
  assert.deepEqual(beats.map((b) => b.id), IDS);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Equations');
  assert.equal(await page.title(), 'Equations');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['a400', true], ['a1600', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'arrow-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 400 feet: right/ : /^You picked 1600/);
    assert.ok(await tinted(page, /^h=400$/, BLUE), 'h = 400 in blue');
    assert.ok(await tinted(page, /^400ft$/, BLUE), 'the label 400 ft in blue');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "heights" keeps Continue locked until a release with two times and one with none; the readout follows`, async () => {
    const { ctx, page, errors } = await at(vp, 'heights');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const row = (re) => page.evaluate((s) => [...document.querySelectorAll('.lbl')].map((e) => e.textContent.replace(/[\s​⁠]+/g, '')).find((t) => new RegExp(s).test(t)) || '', re.source);
    assert.match(await text(), /○ two times ○ no time/);
    assert.match(await row(/^h=/), /^h=100ft$/);
    await dragWorld(page, [-1, 2], [-1, 5]);
    assert.match(await row(/^h=/), /^h=250ft$/);
    assert.match(await row(/^t=/), /^t=1\.9sor8\.1s$/);
    assert.match(await row(/^b2−4ac=/), /^b2−4ac=9,?600$/);
    assert.equal(await nextLocked(page), true, 'after two times only');
    assert.equal(await page.evaluate(() => [...document.querySelectorAll('[data-ap="pt"]')].filter((e) => +e.getAttribute('opacity') > 0).length), 2, 'two gold points');
    await dragWorld(page, [-1, 5], [-1, 8]);
    assert.match(await row(/^t=/), /^t=5s$/);
    assert.equal(await nextLocked(page), true, 'the top alone does not count');
    await dragWorld(page, [-1, 8], [-1, 9]);
    assert.match(await row(/^h=/), /^h=450ft$/);
    assert.match(await row(/^t=/), /^t=none$/);
    assert.equal(await nextLocked(page), false, 'after both kinds');
    assert.match(await text(), /● two times ● no time/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; −1 gets a cross and the hint; 4.0 gets the form message; 4 opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  await type('-1');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*extraneous/);
  await type('4.0');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /Right value; now give it exactly/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await type('4');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: 4 and Check; no x, π, √, ± or ^ key', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['4', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  for (const k of ['x', 'π', '√', '±', '^']) assert.equal(await page.evaluate((s) => !!document.querySelector(`.ap-keys [data-key="${s}"]`), k), false, `no ${k} key`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after the hint keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(VIEWPORTS.phone360, 'your-turn');
  for (const k of ['−', '1', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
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
    const blue = (re) => tinted(o.page, re, BLUE);
    const picked = async (id, opt) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); await o.page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(o.page); return (await labels(o.page)).join(' | '); };
    assert.match(await end('arrow'), /h=−16t2\+160t/);
    assert.match(await end('equation'), /3⋅5\+5=20/);
    await end('linear');
    assert.ok(await blue(/^x=5$/), 'linear: x = 5 in blue');
    assert.match(await end('linear'), /5⋅5−7=18=2⋅5\+8/);
    await end('solve-for');
    assert.ok(await blue(/^h=2w\+2lA−2lw$/), 'solve-for: h in blue');
    assert.match(await end('land'), /t=0ort=10/);
    await end('factor');
    assert.ok(await blue(/^x=−5orx=3$/), 'factor: the roots in blue');
    await end('simple-square');
    assert.ok(await blue(/^x=2±3$/), 'simple-square: 2 ± √3 in blue');
    assert.match(await picked('complete-guess', 'w1'), /x2\+10x\+25/);
    assert.match(await end('complete-area'), /\(x\+5\)2/);
    await end('complete');
    assert.ok(await blue(/^x=−5±7$/), 'complete: −5 ± √7 in blue');
    await end('formula');
    assert.ok(await blue(/^x=2a−b±b2−4ac$/), 'formula: the formula in blue');
    await end('plug');
    assert.ok(await blue(/^x=43±41$/), 'plug: (3 ± √41)/4 in blue');
    const d = await end('discriminant');
    assert.match(d, /D=9−4=5>0:two/); assert.match(d, /D=144−144=0:one/); assert.match(d, /D=4−20=−16<0:none/);
    assert.match(await end('twice'), /t=2ort=8/);
    await end('confess');
    assert.ok(await blue(/x=1$/), 'confess: x = 1 in blue');
    assert.ok(await o.page.evaluate(() => document.querySelectorAll('[data-ap="cancel"]').length) > 0, 'confess: −3 slashed');
    assert.ok(await o.page.evaluate((c) => [...document.querySelectorAll('.lbl span')].some((e) => e.textContent.trim() === 'nonzero' && getComputedStyle(e).color === c), BLUE), 'confess: the card stresses "nonzero"');
    await end('radical');
    assert.ok(await o.page.evaluate(() => document.querySelectorAll('[data-ap="cancel"]').length) > 0, 'radical: −2 slashed');
    assert.ok(await blue(/^x=3/), 'radical: 3 in blue');
    await end('quad-type');
    assert.ok(await blue(/^x=±2orx=±3$/), 'quad-type: ±2, ±3 in blue');
    await end('abs');
    assert.ok(await blue(/^x=4orx=−1$/), 'abs: 4 or −1 in blue');
    await end('your-turn-why');
    assert.ok(await o.page.evaluate(() => document.querySelectorAll('[data-ap="cancel"]').length) > 0, 'your-turn-why: −1 slashed');
    assert.match(await end('teaser'), /x=26±−16/);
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
// the same probe where a wide stage had crowding: confess's "0 at x = −3" over the next line (laptop and phone sideways,
// teaching mode) and land's "ft" under the summary button (phone sideways)
for (const [vpName, mode, id] of [['laptop125', 'teach', 'confess'], ['phoneSide', 'teach', 'confess'], ['phoneSide', 'learn', 'land']]) {
  test(`${vpName} (${mode}): ${id} keeps its text clear`, async () => {
    const o = await at(VIEWPORTS[vpName], id, `?mode=${mode}`);
    await o.page.waitForTimeout(300);
    assert.deepEqual(await clearOf(o.page), []);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}
