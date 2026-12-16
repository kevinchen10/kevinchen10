// "Modeling with Equations" in the browser, on a laptop (1093 x 530, mouse), a phone held sideways (844 x 390, touch) and an
// upright phone (360 x 740): the beats and their guides, the held guess and its judging, the explore, the typed your turn, the
// step chips, and the reveals' end states.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ap017l-')), 'ap-01-7-modeling-with-equations'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = VIEWPORTS.laptop125;
const SIDE = VIEWPORTS.phoneSide;
const UP = VIEWPORTS.phone360;
const BEATS = 29;
const BLUE = 'rgb(88, 196, 221)';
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
// every visible label's text, spaces dropped (KaTeX writes 9s² as "9s2")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.getClientRects().length).map((e) => e.textContent.replace(/[\s​⁠]+/g, '')));
// is some visible label with this text drawn (in part) in the color rgb?
const tinted = (page, re, rgb) => page.evaluate(([s, c]) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && new RegExp(s).test(e.textContent.replace(/[\s​⁠]+/g, '')))
  .some((e) => [e, ...e.querySelectorAll('*')].some((x) => getComputedStyle(x).color === c)), [re.source, rgb]);
// the step chips on stage: their texts and which is lit (white)
const chips = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => /^[1-4](Name|Translate|Model|Solve)$/.test(e.textContent.replace(/\s+/g, '')) && getComputedStyle(e).opacity !== '0')
  .map((e) => ({ t: e.textContent.replace(/\s+/g, ''), lit: getComputedStyle(e).color === 'rgb(255, 255, 255)' })));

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
  assert.deepEqual(beats.map((b) => b.id), ['quote', 'reservoir', 'both-guess', 'model-loop', 'rental', 'rental-guess', 'rental-solve',
    'interest', 'split-guess', 'split-explore', 'split-solve', 'garden', 'garden-guess', 'garden-solve', 'shadow', 'shadow-guess',
    'shadow-solve', 'mixture', 'mixture-guess', 'mixture-solve', 'jet', 'jet-guess', 'jet-solve', 'your-turn', 'your-turn-why',
    'rates', 'resolve', 'takeaway', 'teaser']);
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Modeling with Equations');
  assert.equal(await page.title(), 'Modeling with Equations');
  assert.equal(beats.length, BEATS);
  await ctx.close();
});

for (const [pick, ok] of [['h2', true], ['h45', false]]) {
  test(`"resolve" judges the held guess: ${pick} gets ${ok ? 'a check' : 'no mark (only a your turn shows a cross)'}`, async () => {
    const { ctx, page, errors } = await at(LAPTOP, 'both-guess');
    await page.locator(`[data-opt="${pick}"]`).first().click();
    await finishGuess(page);
    assert.match(await caption(page), /^Saved/);
    await goTo(page, await idx(page, 'resolve'));
    await settle(page);
    const m = await marks(page);
    assert.equal(m.wrong, 0, JSON.stringify(m));
    if (ok) assert.ok(m.right > 0, JSON.stringify(m)); else assert.equal(m.right, 0, JSON.stringify(m));
    assert.match(await caption(page), ok ? /^You picked 2 hours: right/ : /^You picked 4½ hours/);
    const l = (await labels(page)).join(' | ');
    assert.match(l, /time=2h/);
    assert.ok(await tinted(page, /^x=2$/, BLUE), 'x = 2 in blue');
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE]]) {
  test(`${name}: "split-explore" keeps Continue locked until releases at three values; the total moves $20 per $1,000`, async () => {
    const { ctx, page, errors } = await at(vp, 'split-explore');
    assert.equal(await nextLocked(page), true);
    const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
    const total = async () => (await labels(page)).find((t) => /^total=/.test(t));
    assert.match(await text(), /1 of 3|0 of 3/);
    assert.equal(await total(), 'total=$2,000');
    await dragWorld(page, [25, -0.7], [40, -0.7]);
    assert.equal(await total(), 'total=$2,300');
    assert.equal(await nextLocked(page), true, 'after one value');
    await dragWorld(page, [40, -0.7], [20, -0.7]);
    assert.equal(await total(), 'total=$1,900');
    assert.equal(await nextLocked(page), true, 'after two values');
    await dragWorld(page, [20, -0.7], [30, -0.7]);
    assert.equal(await total(), 'total=$2,100');
    assert.equal(await nextLocked(page), false, 'after three values');
    assert.match(await text(), /3 of 3/);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('laptop: "your-turn" locks Continue; 32 and −38 get a cross and their hints; 38.0 gets the exact message; 38 opens Continue', async () => {
  const { ctx, page, errors } = await at(LAPTOP, 'your-turn');
  const i = await idx(page, 'your-turn');
  const msg = () => page.evaluate(() => document.querySelector('.ap-msg').textContent);
  const type = async (s) => { await page.fill('.ap-ans-in', ''); await page.click('.ap-ans-in'); await page.keyboard.type(s); await page.keyboard.press('Enter'); };
  assert.equal(await nextLocked(page), true);
  assert.deepEqual(await chips(page), [], 'no step chips in the your turn');
  await type('32');
  assert.equal(await nextLocked(page), true);
  assert.match(await msg(), /✗[\s\S]*width/);
  await type('-38');
  assert.match(await msg(), /✗[\s\S]*negative/);
  await type('38.0');
  assert.match(await msg(), /Right value/);
  assert.doesNotMatch(await msg(), /✗|✓/);
  await type('38');
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => +document.body.dataset.beat), i);
  assert.match(await msg(), /✓/);
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'tried');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone sideways: "your-turn" by the keypad: 3 8 and Check; no x, π, √ or ^ key', async () => {
  const { ctx, page, errors } = await at(SIDE, 'your-turn');
  assert.equal(await nextLocked(page), true);
  for (const k of ['3', '8', 'check']) {
    const r = await page.evaluate((s) => { const e = document.querySelector(`.ap-keys [data-key="${s}"]`).getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; }, k);
    await page.touchscreen.tap(r[0], r[1]);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true');
  assert.equal(await page.evaluate(() => window.player.state['your-turn'].guess), 'right');
  for (const k of ['x', 'π', '√', '^']) assert.equal(await page.evaluate((s) => !!document.querySelector(`.ap-keys [data-key="${s}"]`), k), false, `no ${k} key`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phone360 upright: "your-turn" after the hint keeps every key on screen and clear of the subtitle', async () => {
  const o = await at(UP, 'your-turn');
  for (const k of ['3', '2', 'check']) await o.page.tap(`.ap-keys [data-key="${k}"]`);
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

test('the step chips: all gray in model-loop; chip 3 lit in a guess, chip 4 in a solve; none in interest, the lot or the reservoir', async () => {
  const o = await open(LAPTOP);
  const lit = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); await o.page.waitForTimeout(150); return chips(o.page); };
  let c = await lit('model-loop');
  assert.equal(c.length, 4); assert.ok(c.every((x) => !x.lit));
  for (const [id, n] of [['rental', 2], ['rental-guess', 3], ['rental-solve', 4], ['split-guess', 3], ['split-explore', 3], ['split-solve', 4],
    ['garden', 2], ['garden-guess', 3], ['garden-solve', 4], ['shadow', 2], ['shadow-solve', 4], ['mixture-guess', 3], ['jet', 2], ['jet-solve', 4]]) {
    c = await lit(id);
    assert.equal(c.length, 4, id);
    assert.deepEqual(c.filter((x) => x.lit).map((x) => x.t), [`${n}${['Name', 'Translate', 'Model', 'Solve'][n - 1]}`], id);
  }
  for (const id of ['reservoir', 'interest', 'your-turn-why', 'rates', 'takeaway', 'teaser']) assert.deepEqual(await lit(id), [], id);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE], ['phone upright', UP]]) {
  test(`${name}: the reveals end on the right results`, async () => {
    const o = await open(vp);
    const end = async (id) => { await goTo(o.page, await idx(o.page, id)); await settle(o.page); return (await labels(o.page)).join(' | '); };
    let l = await end('rental-solve');
    assert.match(l, /3⋅40=120/);
    assert.match(l, /0\.20\(330\)\+120=66\+120=186/);
    assert.ok(await tinted(o.page, /^x=330$/, BLUE), 'rental: x = 330 in blue');
    assert.match(await end('interest'), /I=2000⋅0\.04⋅3=240/);
    l = await end('split-solve');
    assert.ok(await tinted(o.page, /^x=30,000$/, BLUE), 'split: x = 30,000 in blue');
    assert.match(l, /0\.02x\+1,500=2,100/);
    assert.match(l, /\$20,000/);
    l = await end('garden-solve');
    assert.ok(await tinted(o.page, /^x=92$/, BLUE), 'garden: x = 92 in blue');
    assert.match(l, /x\+8=100/);
    l = await end('shadow-solve');
    assert.ok(await tinted(o.page, /^h=45$/, BLUE), 'shadow: h = 45 in blue');
    l = await end('mixture-solve');
    assert.ok(await tinted(o.page, /^x=40$/, BLUE), 'mixture: x = 40 in blue');
    assert.match(l, /(64640|64064)=10%/); // KaTeX writes a fraction denominator first
    l = await end('jet-solve');
    assert.ok(await tinted(o.page, /^s=400$/, BLUE), 'jet: s = 400 in blue');
    assert.match(l, /\(s−400\)\(9s\+500\)=0/);
    l = await end('your-turn-why');
    assert.ok(await tinted(o.page, /^w\+6=38$/, BLUE), 'the lot: w + 6 = 38 in blue');
    assert.match(l, /\(w−32\)\(w\+38\)=0/);
    l = await end('rates');
    assert.ok(await tinted(o.page, /^x=2$/, BLUE), 'rates: x = 2 in blue');
    assert.match(l, /time=1h/);
    assert.equal(await o.page.evaluate(() => document.querySelectorAll('[data-ap="arrow"]').length), 0, 'the arcs left with their line');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// the equation rows on screen (CH10.eqs lines and notes at z 40, not the time readout): text, drawn px, gray note or not
const rows = (page) => page.evaluate(() => window.scene.mobs.filter((m) => m.z === 40 && m.space === 'hud' && 'content' in m && m.el && m.el.getClientRects().length
  && +getComputedStyle(m.el).opacity > 0.05).map((m) => ({ t: m.el.textContent.replace(/[\s​⁠]+/g, ''), px: parseFloat(m.el.style.fontSize), note: m.color === '#888888' }))
  .filter((r) => !/^time/.test(r.t)));
// rule D2: at most three lines of working on every device (on an upright phone a note takes a line's place, as eqs maxNarrow
// counts it), none under 15 px; rates keeps its whole working, 1/3 + 1/6 = 1/x first and x = 2 last
for (const [name, vp] of [['laptop', LAPTOP], ['phone sideways', SIDE], ['phone upright', UP]]) {
  test(`${name}: "rates" ends on at most three lines, from 1/3 + 1/6 = 1/x to x = 2, none under 15 px`, async () => {
    const o = await open(vp);
    await goTo(o.page, await idx(o.page, 'rates'));
    await settle(o.page);
    const r = await rows(o.page), all = r.map((x) => x.t).join(' | '), lines = r.filter((x) => !x.note);
    assert.ok((name === 'phone upright' ? r : lines).length <= 3, `${r.length} rows: ${all}`);
    for (const x of lines) assert.ok(x.px >= 15, `"${x.t}" is ${x.px} px`);
    assert.equal(lines[0].t, '31+61=x1', `the first line: ${all}`); // (KaTeX writes a fraction's bottom first)
    assert.ok(lines.some((x) => x.t.startsWith('2x+x=6')), `no 2x + x = 6: ${all}`);
    assert.equal(lines[lines.length - 1].t, 'x=2', `the last line: ${all}`);
    assert.match(all, /multiplyby6x/, 'the step names its move');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  });
}

// the summary's hero at rest (after its intro ends, and when the intro is skipped): the summary cancels the hero's animations
// then (shared/src/summary.js settle), so every part must be visible in the svg's own styles
for (const how of ['ends', 'is skipped']) {
  test(`summary: when the hero's intro ${how}, the gates, the six filled sixths of the gauge and "2 h" show`, async () => {
    const o = await open(LAPTOP);
    await o.page.evaluate(() => { window.player.goTo(window.player.beats.length - 1); });
    await o.page.waitForFunction(() => { const s = document.getElementById('summary'); return s && !s.hidden; }, null, { timeout: 60000 });
    if (how === 'ends') await o.page.waitForTimeout(8000); // (the intro settles 4 s after the hero ends)
    else { await o.page.evaluate(() => document.querySelector('.qs-body').click()); await o.page.waitForTimeout(300); }
    const h = await o.page.evaluate(() => [...document.querySelectorAll('#summary .qs-fig [data-a]')].map((e) => ({ a: e.dataset.a, t: e.textContent.trim(), op: +getComputedStyle(e).opacity })));
    const shown = h.filter((e) => e.op > 0.5).map((e) => e.a);
    for (const a of ['res', 'gates', 'sA', 'sB', 's0', 's1', 's2', 's3', 's4', 's5', 'eq']) assert.ok(shown.includes(a), `"${a}" is hidden at rest: ${JSON.stringify(h)}`);
    assert.ok(h.some((e) => e.a === 'eq' && e.t === '2 h'));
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
      assert.deepEqual(o.errors, []);
      await o.ctx.close();
    });
  }
}
