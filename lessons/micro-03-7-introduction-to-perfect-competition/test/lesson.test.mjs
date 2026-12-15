import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'micro37-')), 'micro-03-7-introduction-to-perfect-competition'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
// the kit sits beside the lessons, so its path is rewritten to reach it from the temporary folder
const fix = (l) => l.map((s) => (s.startsWith('../shared/') ? relative(tmp, join(here, '..', 'shared', s.slice(10))) : s));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, scripts: fix(cfg.scripts), guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 30;
const ORDER = ['quote', 'farms', 'hook-guess', 'one-of-many', 'market-d', 'market-s', 'ask-19', 'ask-17', 'firm-demand', 'mr-equals-p', 'three-names',
  'cost-table', 'mc-curve', 'q-guess', 'pmc-rule', 'rises-through', 'two-steps', 'econ-profit', 'atc-table', 'atc-curve', 'profit-guess', 'per-unit',
  'price-drag', 'rule-card', 'resolve', 'your-turn', 'your-turn-why', 'your-turn-even', 'takeaway', 'teaser'];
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\u2060/g, '').trim(); }, sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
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
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
const captionOf = (page) => text(page, '#caption');
const red = (page) => page.evaluate(() => { const h = (document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML + [...document.querySelectorAll('svg')].map((s) => s.outerHTML).join('')).toLowerCase(); return h.includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
// the KaTeX labels on stage as plain text without spaces (a fraction reads its bottom first)
const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const notL = async (page, s) => { const t = await lbl(page); assert.ok(!t.some((x) => x.includes(s)), `${s} should not be in ${t.join('|')}`); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
const ownerOf = (page) => page.evaluate(() => window.LESSON.title);

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|"24 |[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|"24 |[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await ownerOf(page), 'Introduction to Perfect Competition');
  assert.equal(await page.title(), 'Introduction to Perfect Competition');
  await ctx.close();
});

test('no visible text names the book, its authors or a numbered page, table, figure or exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  // built from character codes so this file never spells them
  const w = (...c) => String.fromCharCode(...c);
  const re = new RegExp([w(107, 114, 117, 103, 109, 97, 110), w(119, 101, 108, 108, 115), w(97, 110, 100, 101, 114, 115, 111, 110), w(119, 111, 114, 116, 104, 32, 112), w(98, 102, 119), '\\b(module|table|figure|exercise|section|page) \\d'].join('|'), 'i');
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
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

test('captions fit: two lines at 1093 px, three at 360 px; every pick on the phone', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    for (let i = 0; i < ids.length; i++) {
      await goTo(page, i); await settle(page); await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (vp === PHONE && await page.evaluate(() => document.body.dataset.mode === 'asking' && !!document.querySelector('[data-opt]'))) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        for (const o of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${o}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('first-timer order: the beats, no confession, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 0, 'nothing is taken back, so no confession');
  const two = guides[ids.indexOf('two-steps')];
  assert.match(two.learn, /The next lesson answers it\. First, when does it make a profit\?$/);
  assert.doesNotMatch(two.learn, /Start with when it makes a profit/);
  assert.match(two.answer, /the next lesson answers whether to grow at all\. This lesson finds when the farm makes a profit\.$/);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|favour|\bcolor(ed)? of the book/i);
  await ctx.close();
});

test('the held hook: every pick is saved; the end shows the $14 answer with the pick beside it', async () => {
  for (const [opt, re] of [['p14', /^Right: the price can slide to \$14 before the profit is gone\./], ['p16', /^Not quite: at \$16 the farm still profits\./], ['p10', /^Too far: below \$14 each bushel already loses money\./]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-guess', opt);
    assert.match(await captionOf(page), /^Saved\. We'll find the exact price on the farm's own graph, and check your guess at the end\./);
    await at(page, 'resolve');
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), true, 'the pick returns');
    assert.equal(await red(page), false, 'a held guess shows no red cross');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the market: D and S are named, they meet at $18; asking $19 sells none; $17 gives up $1', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'market-d');
  await hasL(page, 'D');
  await hasL(page, 'pricey:');
  await hasL(page, 'fewerbushels');
  await hasL(page, 'cheap:');
  await hasL(page, 'morebushels');
  await at(page, 'market-s');
  await hasL(page, 'S');
  await hasL(page, '$18');
  await at(page, 'ask-17');
  await hasL(page, '$17?');
  assert.deepEqual(errors, []);
  await ctx.close();
  for (const [opt, re] of [['none', /^Right: identical tomatoes cost \$18 at any other farm, so at \$19 every buyer goes elsewhere\./], ['fewer', /^A few fewer is how a store with loyal shoppers fares\./], ['same', /^Buyers aren't stuck with this farm\./]]) {
    const o = await guessWith(LAPTOP, 'ask-19', opt);
    assert.match(await captionOf(o.page), re);
    assert.equal(await red(o.page), false);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('the farm\'s flat demand: three names on one line; MR = P moves in; the rule P = MC; the cost table', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'firm-demand');
  await hasL(page, 'D');
  await hasL(page, 'nonesoldabove');
  await at(page, 'mr-equals-p');
  for (const s of ['$18', '$36', '$54', 'MR=1$18=P']) await hasL(page, s);
  await at(page, 'three-names');
  await hasL(page, 'P=MR=D');
  await hasL(page, 'alsoaveragerevenue');
  await at(page, 'cost-table');
  for (const s of ['+$16', '+$20', '+$24']) await hasL(page, s);
  await at(page, 'pmc-rule');
  await hasL(page, 'P=MC');
  assert.match(await bodyText(page), /Price taker's output rule/);
  assert.match(await bodyText(page), /A price taker maximizes profit by producing where the market price equals marginal cost: P = MC\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('q-guess: dragging to 5 bushels is right; 4 and 6 get their own reasons; E and the truth line stay', async () => {
  const run = async (to, re) => {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await at(page, 'q-guess');
    assert.equal(await nextLocked(page), true);
    await dragWorld(page, [1.333, 0], [to, 0]);
    await finishGuess(page);
    assert.match(await captionOf(page), re);
    await hasL(page, 'E');
    assert.equal(await red(page), false, 'no red cross on a drag guess outside the your turn');
    assert.deepEqual(errors, []);
    await ctx.close();
  };
  await run(6.667, /^Right: bushels 1 to 5 each cost less than \$18 to grow; the 6th costs \$20\. Grow 5, at E, where MC crosses the price line\./);
  await run(5.333, /^Stopping there leaves profit behind: every bushel up to the 5th costs less than \$18\. Grow 5, at E\./);
  await run(9.333, /^Past 5 bushels each extra one costs more than the \$18 it brings in: the 6th adds \$20\. Grow 5, at E\./);
});

test('rises-through: each bushel\'s net gain is written; two-steps and economic profit are cards', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'rises-through');
  for (const s of ['+$2', '+$12', '+$10', '+$6', '−$2', '−$6']) await hasL(page, s);
  await at(page, 'two-steps');
  await hasL(page, '1.Growatall?');
  await hasL(page, 'Notansweredyet.');
  await hasL(page, '2.Howmuch?');
  await hasL(page, 'WhereP=MC.Answered.');
  await at(page, 'econ-profit');
  assert.match(await bodyText(page), /economic profit/i);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('ATC: $56 / 4 = $14 moves into place; C is named; the curve crosses MC at its bottom', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'atc-table');
  for (const s of ['$44', '$14.67', '$56', '$14.00', 'ATC=4$56=$14']) await hasL(page, s);
  await at(page, 'atc-curve');
  await hasL(page, 'C');
  assert.match(await bodyText(page), /minimum-cost output/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('profit-guess: $3.60 is right; $4.00 and $18.00 have their own reasons; the brace reads $3.60', async () => {
  for (const [opt, re] of [['p360', /^Right: each bushel sells for \$18 and costs \$14\.40 on average, so it earns \$18 − \$14\.40 = \$3\.60\./], ['p4', /^\$14 is ATC's lowest point, at 4 bushels\./], ['p18', /^\$18 is what a bushel sells for, not what it earns\./]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'profit-guess', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, '$3.60');
    await hasL(page, '$14.40');
    assert.equal(await red(page), false);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'per-unit');
  await hasL(page, '$3.60');
  await hasL(page, 'QProfit=P−ATC');
  await ctx.close();
});

test('price-drag: Continue opens after a profit, a break-even and a loss price; the readout and the counter follow', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'price-drag');
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /profit ○\s+zero ○\s+loss ○/);
  await dragWorld(page, [0, 4.5], [0, 5.5]);
  await hasL(page, '$22.00');
  await hasL(page, '$6.67');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0, 5.5], [0, 3.5]);
  await hasL(page, '$0');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0, 3.5], [0, 3.0]);
  await hasL(page, '−$2.14');
  assert.equal(await nextLocked(page), false);
  assert.match(await bodyText(page), /profit ●\s+zero ●\s+loss ●/);
  assert.match(await captionOf(page), /^The gap closes at exactly \$14, ATC's lowest point C\. Above \$14 each bushel earns a profit; below it, each loses money\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('rule card names Price and ATC; resolve slides the price to $14 and the guess is judged', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'rule-card');
  const t = await bodyText(page);
  assert.match(t, /Price and ATC/);
  assert.match(t, /P > ATC: profit\. P = ATC: the firm breaks even\. P < ATC: a loss\. So the farm can profit whenever the price is above its lowest ATC\./);
  await at(page, 'resolve');
  await hasL(page, '$14');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn at $7: 4 units is right; the first crossing gets its own words, a red cross and an explanation beat', async () => {
  const run = async (to, re, right) => {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await at(page, 'your-turn');
    assert.equal(await nextLocked(page), true);
    await dragWorld(page, [8.667, 0], [to, 0]);
    await finishGuess(page);
    assert.match(await captionOf(page), re);
    assert.equal(await red(page), !right, right ? 'no red cross on a right answer' : 'a red cross marks the wrong drag');
    assert.deepEqual(errors, []);
    return { ctx, page };
  };
  { const { ctx } = await run(5.333, /^Right: 4 units, where MC climbs up through the \$7 price line\./, true); await ctx.close(); }
  { const { ctx } = await run(7.0, /^The best output is where MC rises through the \$7 line: 4 units, the blue line\./, false); await ctx.close(); }
  const { ctx, page } = await run(1.0, /^MC does touch \$7 there, but on its way down\. Next beat: why that's the wrong crossing\./, false);
  await at(page, 'your-turn-why');
  assert.match(await captionOf(page), /^At 1 unit MC is falling\. Every unit from there up to 4 costs under \$7, so each adds profit\./);
  await at(page, 'your-turn-even');
  assert.match(await captionOf(page), /^And at 4 units, ATC is \$7 too: the price just equals ATC\. So this firm breaks even, with zero economic profit\./);
  await hasL(page, 'P=ATC');
  await ctx.close();
});

test('a takeaway beat states the four points on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['flat demand line at the market price: P = MR = D', 'best output is where P = MC', 'Profit per unit is P − ATC', 'Profit runs out where the price falls to the bottom of ATC']) assert.ok(t.includes(s), `${s} in ${t}`);
  await at(page, 'teaser');
  assert.match(await captionOf(page), /^Next: the farm's whole profit drawn as a shape on the graph/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone the graph beats keep the handles on screen and nothing scrolls sideways', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  for (const id of ['market-s', 'ask-19', 'firm-demand', 'mr-equals-p', 'cost-table', 'q-guess', 'atc-table', 'profit-guess', 'price-drag', 'your-turn']) {
    await at(page, id);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${id} scrolls sideways`);
  }
  for (const [id, h] of [['q-guess', 'q'], ['price-drag', 'p'], ['your-turn', 'q']]) {
    await at(page, id);
    const y = await page.evaluate((hh) => { const el = document.querySelector(`[data-handle="${hh}"]`); const r = el.getBoundingClientRect(); return [r.top, r.bottom, window.innerHeight]; }, h);
    assert.ok(y[0] > 0 && y[1] < y[2], `${id}: the handle is on screen ${y}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ---------------------------------------------------------------- the review fixes (geometry on stage, read from the page)
const PHONE_T = PHONE;
// every visible label's rect (a KaTeX label by its formula), with its plain text
const labelRects = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => {
  const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
  const k = e.querySelector('.katex-html') || e.querySelector('.katex') || e;
  const r = k.getBoundingClientRect();
  return { t: c.textContent.replace(/[\s\u200b\u2060]/g, ''), l: r.left, r: r.right, top: r.top, b: r.bottom, fs: parseFloat(getComputedStyle(e.querySelector('.katex') || e).fontSize) };
}));
const labelOf = async (page, s, exact) => { const all = (await labelRects(page)).filter((x) => (exact ? x.t === s : x.t.includes(s))); assert.ok(all.length, `no label "${s}"`); return all[0]; };
const meet = (a, b, g = 0) => a.l < b.r + g && b.l < a.r + g && a.top < b.b + g && b.top < a.b + g;
// points along every path of one color (a curve's stroke), in screen px
const strokePts = (page, color) => page.evaluate((col) => {
  const out = [];
  for (const p of document.querySelectorAll('path')) {
    if ((p.getAttribute('stroke') || '').toLowerCase() !== col.toLowerCase() || !p.getTotalLength) continue;
    const L = p.getTotalLength(), m = p.getScreenCTM();
    for (let d = 0; d <= L; d += 2) { const q = p.getPointAtLength(d); out.push([m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]); }
  }
  return out;
}, color);
const colorOf = (page, key) => page.evaluate((k) => window.MICRO.COLORS[k], key);
const crosses = (pts, r) => pts.some(([x, y]) => x > r.l && x < r.r && y > r.top && y < r.b);
const inView = (r, vp) => r.left >= -0.5 && r.right <= vp.width + 0.5;
const optRects = (page) => page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.opt, left: r.left, right: r.right, top: r.top, bottom: r.bottom }; }));
// the words of one stage label, by the line each sits on
const wordLines = (page, sub) => page.evaluate((s) => {
  const host = [...document.querySelectorAll('.lbl')].filter((e) => e.textContent.replace(/[\s\u200b\u2060]/g, '').includes(s)).pop();
  const out = [];
  const w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.parentElement.closest('.katex-mathml')) continue;
    const re = /\S+/g; let m;
    while ((m = re.exec(n.textContent))) { const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const r = g.getBoundingClientRect(); if (r.width) out.push({ w: m[0], top: Math.round(r.top) }); }
  }
  return out;
}, sub);

test('M1: in teaching mode on a phone the three option boxes sit inside the screen', async () => {
  const { ctx, page, errors } = await open(PHONE_T, '?mode=teach');
  for (const id of ['hook-guess', 'resolve']) {
    await at(page, id);
    const rs = await optRects(page);
    assert.ok(rs.length >= 3, `${id}: options on stage`);
    for (const r of rs) assert.ok(r.left >= 0 && r.right <= PHONE_T.width, `${id}: ${r.id} spans ${Math.round(r.left)}-${Math.round(r.right)}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('M2: the optimal-output card and its title stay inside the screen and inside the frame, both modes, on a phone', async () => {
  for (const mode of ['learn', 'teach']) {
    const { ctx, page, errors } = await open(PHONE_T, '?mode=' + mode);
    await at(page, 'pmc-rule');
    const box = await page.evaluate(() => {
      const host = [...document.querySelectorAll('.lbl')].filter((e) => /output rule/.test(e.textContent)).pop();
      const spans = [...host.querySelectorAll('span')].filter((s) => s.children.length === 0 && s.textContent.trim());
      const rs = spans.map((s) => s.getBoundingClientRect());
      const t = { l: Math.min(...rs.map((r) => r.left)), r: Math.max(...rs.map((r) => r.right)) };
      const frames = [...document.querySelectorAll('path')].map((p) => p.getBoundingClientRect()).filter((r) => r.width > 150 && r.height > 60 && r.left < t.l && r.top < host.getBoundingClientRect().top + 4);
      frames.sort((a, b) => a.width * a.height - b.width * b.height);
      const f = frames[0];
      return { t, f: f ? { l: f.left, r: f.right } : null };
    });
    assert.ok(box.f, `${mode}: the card frame is on stage`);
    assert.ok(box.f.l >= 0 && box.f.r <= PHONE_T.width, `${mode}: the card spans ${box.f.l}-${box.f.r}`);
    assert.ok(box.t.l >= box.f.l && box.t.r <= box.f.r, `${mode}: the title ${box.t.l}-${box.t.r} runs past the frame ${box.f.l}-${box.f.r}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('M3: on a phone the market title, the farm sketch tags and the firm axis titles do not collide; the tags hold their words', async () => {
  for (const mode of ['learn', 'teach']) {
    const { ctx, page, errors } = await open(PHONE_T, '?mode=' + mode);
    await at(page, 'firm-demand');
    const title = await labelOf(page, 'Quantityoftomatoes(allfarms)');
    for (const s of ['nonesoldabove']) assert.ok(!meet(title, await labelOf(page, s)), `${mode}: the market title meets ${s}`);
    assert.ok(!meet(title, await labelOf(page, 'D', true)), `${mode}: the market title meets D`);
    const ct = await labelOf(page, 'Price,costperbushel($)');
    assert.ok(!meet(title, ct), `${mode}: the market title meets the farm's dollar title`);
    for (const id of ['ask-19', 'ask-17']) {
      await at(page, id);
      const t2 = await labelOf(page, 'Quantityoftomatoes(allfarms)');
      const tag = await labelOf(page, id === 'ask-19' ? 'asks$19' : 'asks$17');
      assert.ok(!meet(t2, tag), `${mode} ${id}: the market title meets the tag`);
      const fr = await page.evaluate(({ l, r, top, b }) => [...document.querySelectorAll('path')].map((p) => p.getBoundingClientRect()).filter((x) => x.left <= l && x.right >= r && x.top <= top && x.bottom >= b && x.width < 300).length, tag);
      assert.ok(fr >= 1, `${mode} ${id}: the tag text is wider than its box`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('M4: the sweep stops short of the last gain and the gains clear the MC trough and the price ticks', async () => {
  for (const [vp, mode] of [[LAPTOP, 'learn'], [PHONE_T, 'learn'], [PHONE_T, 'teach']]) {
    const { ctx, page, errors } = await open(vp, '?mode=' + mode);
    await at(page, 'rises-through');
    const gold = await strokePts(page, await colorOf(page, 'mc'));
    const gains = (await labelRects(page)).filter((x) => /^[+−]\$\d+$/.test(x.t));
    assert.equal(gains.length, 7);
    for (const g of gains) assert.ok(!crosses(gold, g), `${vp.width} ${mode}: the gain ${g.t} sits on MC`);
    const last = gains[gains.length - 1];
    const handle = await page.evaluate(() => { const r = document.querySelector('[data-handle="sw"]'); const b = r && r.getBoundingClientRect(); return b && { l: b.left, r: b.right, top: b.top, b: b.bottom }; });
    if (handle) assert.ok(!meet(handle, last, -2), `${vp.width} ${mode}: the sweep sits on ${last.t}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('m1 m2: your-turn-why says every unit up to 4 costs under $7; resolve shows C and a line at 4 bushels', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'your-turn-why');
  assert.match(await captionOf(page), /Every unit from there up to 4 costs under \$7/);
  await at(page, 'resolve');
  await hasL(page, 'C');
  const sx = await page.evaluate(() => window.scene.cam.toScreen([16 / 3, 3])[0]);
  const found = await page.evaluate((x) => [...document.querySelectorAll('path')].some((p) => { const r = p.getBoundingClientRect(); return r.width < 2 && r.height > 20 && Math.abs((r.left + r.right) / 2 - x) < 3; }), sx);
  assert.ok(found, 'a vertical line stands at 4 bushels');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('m3: the market tags are two labels each, size 14 or more, no stacked formula', async () => {
  for (const vp of [LAPTOP, PHONE_T]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await at(page, 'market-d');
    assert.equal(await page.evaluate(() => document.querySelectorAll('.lbl .mtable, .lbl .vlist-t2').length), 0, 'no stacked array');
    for (const s of ['pricey:', 'fewerbushels', 'cheap:', 'morebushels']) assert.ok((await labelOf(page, s, true)).fs >= 14 - 0.01, `${vp.width}: ${s} is small`);
    const rs = [];
    for (const s of ['pricey:', 'fewerbushels', 'cheap:', 'morebushels', 'Quantityoftomatoes(allfarms)', 'Pricepe'.slice(0, 5)]) rs.push([s, (await labelRects(page)).find((x) => x.t.startsWith(s))]);
    for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i][1] && rs[j][1]) assert.ok(!meet(rs[i][1], rs[j][1]), `${vp.width}: ${rs[i][0]} meets ${rs[j][0]}`);
    for (const [s, r] of rs.slice(0, 4)) assert.ok(r.l >= 0 && r.r <= vp.width, `${vp.width}: ${s} runs off screen`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('m4: the labels stay off each other and off the curves', async () => {
  for (const vp of [LAPTOP, PHONE_T]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await at(page, 'atc-curve');
    const mc = await strokePts(page, await colorOf(page, 'mc')), atc = await strokePts(page, await colorOf(page, 'tc'));
    for (const m of (await labelRects(page)).filter((x) => x.t.startsWith('minimum-cost') || x.t === 'output')) assert.ok(!crosses(mc, m) && !crosses(atc, m), `${vp.width}: ${m.t} sits on a curve`);
    await ctx.close();
  }
  for (const mode of ['learn', 'teach']) {
    const { ctx, page } = await open(LAPTOP, '?mode=' + mode);
    await at(page, 'profit-guess');
    const atcL = await labelOf(page, 'ATC', true), e = await labelOf(page, 'E', true);
    assert.ok(!meet(atcL, e, 1), `${mode}: ATC runs into E`);
    const pm = (await labelRects(page)).find((x) => x.t === 'P=MR=D');
    if (pm) assert.ok(!crosses(await strokePts(page, await colorOf(page, 'mc')), pm), `${mode}: P = MR = D crosses MC`);
    await ctx.close();
  }
  for (const mode of ['learn', 'teach']) {
    const { ctx, page } = await open(PHONE_T, '?mode=' + mode);
    for (const id of ['price-drag', 'rule-card']) {
      await at(page, id);
      const mcL = await labelOf(page, 'MC', true);
      for (const p of (await labelRects(page)).filter((x) => x.t === 'P' || x.t.startsWith('P=')) ) assert.ok(!meet(p, mcL, 1), `${mode} ${id}: ${p.t} sits on MC`);
    }
    await ctx.close();
  }
  for (const vp of [LAPTOP, PHONE_T]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await at(page, 'your-turn');
    await dragWorld(page, [8.667, 0], [5.333, 0]);
    await finishGuess(page);
    const eq = vp === LAPTOP ? await labelOf(page, 'MR=P=D') : await labelOf(page, 'P', true);
    const marks = (await labelRects(page)).filter((x) => x.t === '✓');
    for (const m of marks) assert.ok(!meet(eq, m), `${vp.width}: MR = P = D sits under the check`);
    const ck = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && /✓|✔/.test(e.textContent)).map((e) => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, top: r.top, b: r.bottom }; }));
    for (const m of ck) assert.ok(!meet(eq, m), `${vp.width}: MR = P = D sits under the check mark`);
    await ctx.close();
  }
});

test('m5: on a phone the hook arrow stays clear of the price tag and the question mark is readable', async () => {
  const { ctx, page, errors } = await open(PHONE_T, '?mode=learn');
  await at(page, 'hook-guess');
  const tag = await labelOf(page, 'bushel');
  const gray = await strokePts(page, '#888888');
  const near = gray.filter(([x, y]) => x > tag.l - 2 && x < tag.r + 2 && y > tag.top - 2 && y < tag.b + 2);
  assert.equal(near.length, 0, 'the arrow crosses the price tag');
  assert.ok((await labelOf(page, '?', true)).fs >= 26, 'the question mark is tiny');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('m6: the two questions each sit on their own line and "P = MC" never splits', async () => {
  for (const [vp, mode] of [[PHONE_T, 'learn'], [PHONE_T, 'teach'], [LAPTOP, 'learn']]) {
    const { ctx, page } = await open(vp, '?mode=' + mode);
    await at(page, 'two-steps');
    const ws = await wordLines(page, 'Growatall');
    const top = (w) => ws.find((x) => x.w === w || x.w.startsWith(w)).top;
    assert.notEqual(top('1.'), top('2.'), `${mode}: both questions share a line`);
    const mc = ws.filter((x) => ['P', '=', 'MC.', 'MC'].includes(x.w) && x.top >= top('2.'));
    assert.ok(mc.length >= 3 && Math.max(...mc.map((x) => x.top)) - Math.min(...mc.map((x) => x.top)) <= 4, `${mode}: P = MC wraps ${JSON.stringify(mc)}`);
    await ctx.close();
  }
});

test('m7 N1: the guide states free entry and exit as part of perfect competition; the third condition is on screen', async () => {
  const g = readFileSync(join(here, 'src', 'guide.js'), 'utf8');
  assert.doesNotMatch(g, /some textbooks/);
  assert.match(g, /free entry and exit/i);
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'one-of-many');
  assert.match(await captionOf(page), /Each farm sells a tiny share of identical tomatoes: a price taker\. Farms can also start or quit freely\. Together: perfect competition\./);
  assert.ok((await lines(page, '#caption')) <= 2);
  await hasL(page, 'freetostartorquit');
  const answer = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'one-of-many').guide.answer);
  assert.match(answer, /free|start|quit|enter|exit/i);
  assert.deepEqual(errors, []);
  await ctx.close();
  const { ctx: c2, page: p2 } = await open(PHONE_T, '?mode=learn');
  await at(p2, 'one-of-many');
  assert.ok((await lines(p2, '#caption')) <= 3);
  await hasL(p2, 'freetostartorquit');
  await c2.close();
});

test('N2: dl writes thousands with {,} in the lesson and in the guide', () => {
  for (const f of ['lesson.js', 'guide.js']) {
    const src = readFileSync(join(here, 'src', f), 'utf8');
    const line = src.split('\n').find((l) => l.trim().startsWith('const dl ='));
    const dl = new Function(line.replace(/^\s*const dl =/, 'return ').replace(/;\s*$/, ''))();
    assert.equal(dl('$1,000 and $18 and $2,500.50'), '$\\char"24 1{,}000$ and $\\char"24 18$ and $\\char"24 2{,}500.50$', f);
  }
});
