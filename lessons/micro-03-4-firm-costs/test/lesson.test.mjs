import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the lesson builds in a temp folder named like it (the quote is looked up by folder name); ../shared/src/micro.js is kept reachable
const tmpRoot = mkdtempSync(join(tmpdir(), 'micro34-'));
const tmp = join(tmpRoot, 'micro-03-4-firm-costs');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(tmpRoot, 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const ORDER = ['quote', 'farm', 'hook-guess', 'production', 'fewer-bushels', 'fixed-cost', 'variable-cost', 'tc-guess', 'tc-curve', 'steeper-guess', 'per-bushel',
  'salsa', 'salsa-tc', 'mc-define', 'mc-guess', 'mc-formula', 'mid-guess', 'mc-curve', 'mc-slope', 'per-case-need', 'atc-define', 'atc-guess', 'atc-curve',
  'afc', 'avc', 'sum', 'two-effects', 'gap-explore', 'cross-guess', 'gpa-guess', 'averaging', 'mc-atc-explore', 'rule-card', 'confess', 'specialize',
  'real-curves', 'avc-low-drag', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];
const BEATS = ORDER.length;
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 90000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
const world = (page, p) => page.evaluate((x) => window.scene.cam.toScreen(x), p);
async function dragWorld(page, a, b) {
  const [p, q] = [await world(page, a), await world(page, b)];
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
async function tapWorld(page, a) { const p = await world(page, a); await page.mouse.click(p[0], p[1]); }
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await at(o.page, id);
  await pickOpt(o.page, opt);
  return o;
}
const captionOf = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​\u2060]+/g, ' ').replace(/ ([,.;:])/g, '$1').trim(); });
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
// every KaTeX label and HUD cell on stage as plain text without spaces
const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML + document.getElementById('world').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), ORDER);
  assert.equal(beats.length, 42);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Firm Costs');
  assert.equal(await page.title(), 'Firm Costs');
  await ctx.close();
});

// the book, its authors and its numbering are built from character codes, never spelled in plain text
const FORBIDDEN = new RegExp([[107, 114, 117, 103, 109, 97, 110], [109, 97, 114, 103, 97, 114, 101, 116, 32, 114, 97, 121], [114, 111, 98, 105, 110, 32, 119, 101, 108, 108, 115],
  [119, 111, 114, 116, 104, 32, 112, 117, 98], [98, 102, 119]].map((c) => String.fromCharCode(...c)).join('|') + '|module \\d|table \\d|figure \\d|exercise \\d|section \\d|page \\d', 'i');

test('no visible text names the book, its authors or its numbering, and nothing errors', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, FORBIDDEN);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), FORBIDDEN, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    for (let i = 0; i < ids.length; i++) {
      await goTo(page, i); await settle(page); await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        for (const o of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id}/${o} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('first-timer order: one confession, no vague directions, US spelling, no slashes for "per"', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 1);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|favour|programme/i);
  assert.doesNotMatch(all, /\/case|\/bushel|\/pie/);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[ids.length - 1], 'teaser');
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['fixed cost', 'cost of one more unit', 'Spreading pulls it down', 'from below']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the opening guess is held and judged in resolve, whichever way it was answered', async () => {
  for (const [pick, ok] of [['both', true], ['down', false]]) {
    const o = await guessWith(LAPTOP, 'hook-guess', pick);
    assert.match(await captionOf(o.page), /Saved/);
    await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page); await o.page.waitForTimeout(1200);
    const t = await bodyText(o.page);
    assert.match(t, /Down at first, then up/);
    assert.match(await captionOf(o.page), /31\.58.*18\.67/);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('the total cost guess: every pick explains TC = FC + VC and the table fills the teal column', async () => {
  for (const o of ['t1000', 't600', 't400']) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'tc-guess', o);
    assert.match(await captionOf(page), /TC = FC \+ VC/);
    await hasL(page, '$1,000');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('mc-guess: the 8th case adds $180, and the arrow shows +$180 after the pick', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'mc-guess', 'm876');
  assert.match(await captionOf(page), /\$876.*\$696.*\$180/);
  await hasL(page, '+$180');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('cross-guess judges within 0.6 of M (3, $72): near is right, far is wrong, and either way MC returns', async () => {
  for (const [p, right] of [[[3, 1.728], true], [[3.4, 1.9], true], [[7, 4.5], false]]) {
    const o = await open(LAPTOP, '?mode=learn');
    await at(o.page, 'cross-guess');
    assert.ok(await nextLocked(o.page));
    await tapWorld(o.page, p);
    await finishGuess(o.page);
    const cap = await captionOf(o.page);
    assert.equal(/^Right/.test(cap), right, cap);
    assert.match(cap, /M/);
    assert.equal(await red(o.page), false, 'no red without markWrong');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('avc-low-drag judges 6 units +/- 0.5 right, and 4 units gets the "MC\'s lowest point" caption', async () => {
  for (const [a, b, re] of [[[0.909, 0], [5.455, 0], /^Right: AVC is lowest at 6 units/], [[0.909, 0], [3.636, 0], /MC's lowest point, 4 units/], [[0.909, 0], [9.09, 0], /^AVC is lowest at 6 units, \$27, the blue line/]]) {
    const o = await open(LAPTOP, '?mode=learn');
    await at(o.page, 'avc-low-drag');
    await dragWorld(o.page, a, b);
    await finishGuess(o.page);
    assert.match(await captionOf(o.page), re);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('the explores keep Continue locked until the learner has acted', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'gap-explore');
  assert.ok(await nextLocked(o.page));
  for (const [a, b, n] of [[[1, 0], [4, 0], 1], [[4, 0], [8, 0], 2], [[8, 0], [2, 0], 3]]) {
    await dragWorld(o.page, a, b);
    assert.match(await bodyText(o.page), new RegExp(`quantities: ${n} of 3`));
  }
  assert.equal(await nextLocked(o.page), false);
  await o.page.waitForTimeout(1500);
  assert.match(await captionOf(o.page), /gap is always AFC/);
  await at(o.page, 'mc-atc-explore');
  assert.ok(await nextLocked(o.page));
  for (const [a, b] of [[[5, 0], [1.5, 0]], [[1.5, 0], [3, 0]], [[3, 0], [6, 0]]]) await dragWorld(o.page, a, b);
  assert.equal(await nextLocked(o.page), false);
  assert.match(await bodyText(o.page), /left of M ● +at M ● +right of M ●/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('your turn: 4 is right; 5 explains why it tempts in the next beat; wrong picks get the red cross', async () => {
  for (const [opt, re] of [['p4', /It's lowest at 4 pies/], ['p5', /5th pie raises the average/], ['p1', /carries all \$9 of rent/], ['p6', /\$7\.59/]]) {
    const o = await guessWith(LAPTOP, 'your-turn', opt);
    assert.match(await captionOf(o.page), re);
    assert.equal(await red(o.page), opt !== 'p4');
    await o.ctx.close();
  }
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'your-turn-why');
  assert.match(await captionOf(o.page), /5 is tempting: its pie, at \$5\.06, is the first to cost more than the average\. But it lifts the average from \$4\.28 to \$4\.44/);
  await hasL(o.page, '17.13');
  await o.ctx.close();
});

test('the numbers on screen are the plan\'s: salsa table, atc points, the guess-and-reveal readouts, the M label', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'salsa');
  await hasL(o.page, '$216');
  await at(o.page, 'atc-define');
  await hasL(o.page, '$75.00');
  await at(o.page, 'two-effects');
  const t = await lbl(o.page);
  assert.ok(t.includes('M'), `the M label is on screen: ${t.join('|')}`);
  const n = await o.page.evaluate(() => ({ avc: NUM.REAL.min('avc'), atc: NUM.REAL.min('atc'), mc: NUM.REAL.min('mc') }));
  assert.ok(Math.abs(n.avc.q - 6) < 1e-3 && Math.abs(n.atc.q - 8) < 1e-3 && Math.abs(n.mc.q - 4) < 1e-3);
  // the guess-and-reveal step: dragged to 6 units, the on-screen AVC and MC readouts both say $27.00
  await at(o.page, 'avc-low-drag');
  await dragWorld(o.page, [0.909, 0], [5.455, 0]);
  await hasL(o.page, 'AVC=$27.00');
  await hasL(o.page, 'MC=$27.00');
  await finishGuess(o.page);
  await hasL(o.page, 'AVC=$27.00');
  await hasL(o.page, 'MC=$27.00');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

// ---- the review fixes
const boxOf = (page, match) => page.evaluate((m) => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => {
  const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
  const r = e.getBoundingClientRect();
  return { t: c.textContent.replace(/[\s\u200b\u2060]/g, ''), x: r.x, y: r.y, w: r.width, h: r.height, px: parseFloat(getComputedStyle(e).fontSize) };
}).filter((b) => new RegExp(m).test(b.t)), match);
const hit = (a, b, m = 0) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m;

test('phone sketches: every label is at least 12 px and no two labels of a sketch overlap (learn and teach)', async () => {
  for (const mode of ['learn', 'teach']) {
    const o = await open(PHONE, `?mode=${mode}`);
    for (const id of ['farm', 'hook-guess', 'specialize', 'gpa-guess']) {
      await at(o.page, id);
      const all = await boxOf(o.page, '.');
      const sketch = all.filter((b) => b.y > 40 && b.y < 500 && b.t.length > 0);
      assert.ok(sketch.length >= 3, `${id}: ${sketch.length} labels`);
      for (const b of sketch) assert.ok(b.px >= 12, `${id} ${mode}: "${b.t}" is ${b.px}px`);
      for (let i = 0; i < sketch.length; i++) for (let k = i + 1; k < sketch.length; k++) assert.ok(!hit(sketch[i], sketch[k]), `${id} ${mode}: "${sketch[i].t}" overlaps "${sketch[k].t}"`);
    }
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('phone farm: one "$200 each" tag, not a tag per worker', async () => {
  const o = await open(PHONE, '?mode=learn');
  await at(o.page, 'hook-guess');
  const t = await boxOf(o.page, '200');
  assert.equal(t.length, 1, JSON.stringify(t));
  assert.match(t[0].t, /\$200each/);
  await o.ctx.close();
});

test('steeper-guess on a phone names I, so "from A to I" can be followed; on a laptop the check clears the axis title', async () => {
  const o = await open(PHONE, '?mode=learn');
  await at(o.page, 'steeper-guess');
  const t = await lbl(o.page);
  for (const n of ['A', 'B', 'I']) assert.ok(t.includes(n), `${n} in ${t.join('|')}`);
  assert.match(await captionOf(o.page), /from A to I/);
  await o.ctx.close();
  const l = await open(LAPTOP, '?mode=learn');
  await at(l.page, 'steeper-guess');
  await pickOpt(l.page, 'steeper');
  const tick = await l.page.evaluate(() => { const e = document.querySelector('path[d^="M16 54 L40 76"]'); const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const [title] = await boxOf(l.page, 'Quantityofwheat');
  assert.ok(!hit(tick, title), `tick ${JSON.stringify(tick)} overlaps title ${JSON.stringify(title)}`);
  await l.ctx.close();
});

test('phone averaging: the $60 and $84 tags clear each other, M and the curves labels', async () => {
  const o = await open(PHONE, '?mode=learn');
  await at(o.page, 'averaging');
  const [a] = await boxOf(o.page, '^\\$60$'), [b] = await boxOf(o.page, '^\\$84$'), [m] = await boxOf(o.page, '^M$');
  assert.ok(a && b && m);
  assert.ok(!hit(a, b, 2) && !hit(a, m, 2) && !hit(b, m, 2), JSON.stringify([a, b, m]));
  await o.ctx.close();
});

test('phone afc and avc tags: clear of M and of the "MC will be back" note; the avc tag position is pinned', async () => {
  const o = await open(PHONE, '?mode=learn');
  const pin = await o.page.evaluate(() => FIG.TAG_AT);
  assert.deepEqual(pin, { afc: { narrow: [6.4, 166] }, avc: { narrow: [6.4, 166], laptop: [5.2, 150] } });
  for (const [id, re] of [['afc', '27$'], ['avc', '48$']]) {
    await at(o.page, id);
    const [tag] = await boxOf(o.page, '\\$\\d+÷4=\\$' + re), [m] = await boxOf(o.page, '^M$'), [note] = await boxOf(o.page, 'MCwillbeback');
    assert.ok(tag && m && note, id);
    assert.ok(!hit(tag, m) && !hit(tag, note, 5), `${id}: ${JSON.stringify([tag, m, note])}`);
  }
  await o.ctx.close();
  const l = await open(LAPTOP, '?mode=learn');
  await at(l.page, 'avc');
  const [tag] = await boxOf(l.page, '\\$192÷4=\\$48'), [note] = await boxOf(l.page, 'MCwillbeback'), [m] = await boxOf(l.page, '^M$');
  assert.ok(!hit(tag, m, 2) && !hit(tag, note, 5));
  await l.ctx.close();
});

test('teaser: a dashed alternative curve and a "?" above it; the teach direction fits two phone lines', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const o = await open(vp, '?mode=learn');
    await at(o.page, 'teaser');
    const dashed = await o.page.evaluate(() => [...document.querySelectorAll('svg path')].filter((e) => { const d = e.getAttribute('stroke-dasharray'); return d && /\d+ \d+/.test(d) && e.getBoundingClientRect().width > 100; }).length);
    assert.ok(dashed >= 1, `dashed alt curve at ${vp.width}`);
    await o.ctx.close();
  }
  const o = await open(PHONE, '?mode=teach');
  await at(o.page, 'teaser');
  // the plan's longer name does not fit in two lines beside the mode label (the kit keeps the direction about 170 px wide): see the ledger
  assert.equal(await text(o.page, '#direction'), 'Next: Long-Run Costs');
  assert.ok((await lines(o.page, '#direction')) <= 2);
  await o.ctx.close();
});

test('two-effects names the effect with its fixed name', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'two-effects');
  assert.match(await captionOf(o.page), /the diminishing returns effect/);
  await o.ctx.close();
});

test('mc-atc-explore: only exactly 3 cases counts as "at M"', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'mc-atc-explore');
  let from = 5;
  for (const q of [2.75, 3.25]) {
    await dragWorld(o.page, [from, 0], [q, 0]);
    from = q;
    assert.match(await bodyText(o.page), /at M ○/, `q=${q}`);
  }
  await dragWorld(o.page, [3.25, 0], [3, 0]);
  assert.match(await bodyText(o.page), /at M ●/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('tc-guess on a phone says which row is highlighted: 51 beside it and "51 bushels" under the table, clear of the Back zone', async () => {
  const o = await open(PHONE, '?mode=learn');
  await at(o.page, 'tc-guess');
  const [n] = await boxOf(o.page, '^51$'), [u] = await boxOf(o.page, 'highlightedrow:51bushels');
  assert.ok(n && u && n.px >= 12 && u.px >= 12);
  const row = await o.page.evaluate(() => { const r = document.querySelector('[data-row="r3"]').getBoundingClientRect(); return r.y + r.height / 2; });
  assert.ok(Math.abs(n.y + n.h / 2 - row) < 14, `label ${n.y} vs row ${row}`);
  const zone = await o.page.evaluate(() => document.querySelector('.zone').getBoundingClientRect().right);
  assert.ok(n.x >= zone - 1 && u.x >= zone - 1, `labels start at ${n.x}, ${u.x}; the Back zone ends at ${zone}`);
  await o.ctx.close();
});
