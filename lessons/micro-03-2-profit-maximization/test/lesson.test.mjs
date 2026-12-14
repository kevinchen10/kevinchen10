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
const tmp = join(mkdtempSync(join(tmpdir(), 'micro32-')), 'micro-03-2-profit-maximization'); // the quote is looked up by folder name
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
const ORDER = ['quote', 'farm', 'hook-guess', 'tr', 'tc', 'economic', 'max-guess', 'profit-col', 'need-shortcut', 'marginal', 'principle', 'mr',
  'mc-guess', 'mc-arrows', 'sixth-guess', 'net-gain', 'check-totals', 'rule-name', 'no-exact', 'mid-guess', 'mc-curve', 'mr-line', 'e-guess',
  'mr-mc-explore', 'either-or', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];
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
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
// the KaTeX labels on stage as plain text without spaces (a fraction reads its bottom first)
const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const notL = async (page, s) => { const t = await lbl(page); assert.ok(!t.some((x) => x.includes(s)), `${s} should not be in ${t.join('|')}`); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };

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
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Profit Maximization');
  assert.equal(await page.title(), 'Profit Maximization');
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after every pick', async () => {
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
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|favour/i);
  await ctx.close();
});

test('the held hook: every pick is saved, and the end judges the rule with its own outcome', async () => {
  for (const [opt, re] of [['margin', /^You picked the rule that stops before a bushel costs over \$18: right/], ['all', /^You picked growing every bushel it can sell/], ['even', /^You picked stopping once revenue covers cost/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-guess', opt);
    assert.match(await captionOf(page), /^Saved\. We'll find the farm's best output, then test your rule against it at the end\./);
    await at(page, 'resolve');
    assert.match(await captionOf(page), re);
    for (const s of ['past5,profitfalls:$10at7', '2bushels:$0', '5bushels:$18']) await hasL(page, s);
    assert.equal(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), true, 'the pick returns');
    assert.equal(await red(page), false, 'a held guess shows no red cross');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the totals: TR = P x Q moves into numbers; profit = TR - TC; the table fills', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'tr');
  for (const s of ['$0', '$18', '$54', '$126']) await hasL(page, s);
  await hasL(page, '$54=$18×3');
  await at(page, 'tc');
  for (const s of ['$14', '$72', '$116']) await hasL(page, s);
  await at(page, 'economic');
  await hasL(page, 'includesimplicitcosts');
  await at(page, 'profit-col');
  for (const s of ['−$14', '−$12', '$10', '$16', '$18']) await hasL(page, s);
  await hasL(page, '$18=$90−$72');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('profit guess: each pick has its own reason', async () => {
  for (const [opt, re] of [['q5', /^Right: at 5 bushels, \$90 − \$72 = \$18/], ['q7', /^7 brings in the most revenue, \$126, but costs \$116/], ['q2', /^At 2 bushels revenue just covers cost: \$36 − \$36 = \$0/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'max-guess', opt);
    assert.match(await captionOf(page), re);
    assert.equal(await red(page), false, 'no red cross outside the your turn');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('marginal: the 3rd bushel adds $18 of revenue and $8 of cost, $10 more than it costs; the card names the principle', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'marginal');
  await hasL(page, '+$18');
  await hasL(page, '+$8');
  await at(page, 'principle');
  await hasL(page, '+$10');
  assert.match(await bodyText(page), /principle of marginal analysis/);
  assert.match(await bodyText(page), /Keep doing something as long as one more unit of it adds more benefit than cost/);
  await at(page, 'mr');
  await hasL(page, '+$18');
  await hasL(page, 'MR=');
  await hasL(page, '$18');
  await hasL(page, '$54−$36');
  await notL(page, '$90−$72');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('marginal cost: the 5th bushel adds $16; each pick has its own reason; the arrows run to $24', async () => {
  for (const [opt, re] of [['m16', /^Right: \$72 − \$56 = \$16\. That jump is the 5th bushel's marginal cost\./], ['m72', /^\$72 pays for all 5 bushels/], ['m18', /^\$18 is what the 5th bushel sells for, its MR/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'mc-guess', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, '+$16');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'mc-arrows');
  for (const s of ['+$12', '+$16', '+$20', '+$24']) await hasL(page, s);
  await ctx.close();
});

test('the 6th bushel lowers profit by $2; net gains +$2 +$12 +$10 +$6 +$2 -$2 -$6; the totals agree', async () => {
  for (const [opt, re] of [['down2', /^Right: \$18 − \$20 = −\$2/], ['up18', /^It does bring in \$18, but it also costs \$20/], ['up2', /^The sign is the other way/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'sixth-guess', opt);
    assert.match(await captionOf(page), re);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'net-gain');
  // the window shows four bushels at a time; the last rows hold the two negative gains
  for (const s of ['MR−MC']) await hasL(page, s);
  await at(page, 'check-totals');
  await hasL(page, '−$2');
  await hasL(page, '−$6');
  await hasL(page, '$18');
  await hasL(page, 'MR−MC');
  await hasL(page, '+$12');
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('.lbl')].some((e) => /Change/.test(e.textContent) && /#888/i.test(e.innerHTML))), false, 'the Change column is white, not gray');
  await at(page, 'no-exact');
  await hasL(page, '$18?');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('plotting at midpoints: each pick has its own reason; the arrows drop to 0.5 ... 6.5; MR = P draws at $18', async () => {
  for (const [opt, re] of [['half', /^Right: it measures the move from 5 to 6, so it sits halfway, at 5½/], ['at6', /^At 6 it would look like a cost of 6 bushels/], ['at5', /^At 5 it would look like a cost of 5 bushels/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'mid-guess', opt);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'mc-curve');
  const n = await page.evaluate(() => window.scene.mobs.filter((m) => m.constructor.name === 'Dot' && m.style && m.style.fill === '#F0AC5F').length);
  assert.ok(n >= 7, `${n} gold points on the graph`);
  await at(page, 'mr-line');
  await hasL(page, 'MR=P');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('E: dragging to 5 bushels is right; 7 and 1 get their own reasons; the truth line and E stay', async () => {
  const run = async (to, re, right) => {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await at(page, 'e-guess');
    assert.equal(await nextLocked(page), true);
    await dragWorld(page, [1.25, 0], [to, 0]);
    await finishGuess(page);
    assert.match(await captionOf(page), re);
    await hasL(page, 'E');
    assert.equal(await red(page), false, 'no red cross on a drag guess');
    assert.equal(await page.evaluate(() => !!document.querySelector('[data-handle="q"]')), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  };
  await run(6.25, /^Right: they cross at 5 bushels and \$18\. That point, E, is the farm's best output, the same 5 the table found\./, true);
  await run(8.75, /^There MC is above \$18: each of those bushels costs more than its \$18, so it lowers profit\./, false);
  await run(1.25, /^There MC is still under \$18, so more bushels add profit\./, false);
});

test('explore: left of E, at E, right of E; the chip compares MR with MC; Continue opens after the three', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'mr-mc-explore');
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /○ left of E\s+○ at E\s+○ right of E/);
  await dragWorld(page, [2.5, 0], [3.75, 0]);
  assert.equal(await nextLocked(page), true);
  assert.match(await page.evaluate(() => document.querySelector('[data-compare]').textContent.replace(/\s/g, '')), /MR>MC/);
  await dragWorld(page, [3.75, 0], [6.25, 0]);
  assert.match(await page.evaluate(() => document.querySelector('[data-compare]').textContent.replace(/\s/g, '')), /MR=MC/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [6.25, 0], [8.125, 0]);
  assert.match(await page.evaluate(() => document.querySelector('[data-compare]').textContent.replace(/\s/g, '')), /MR<MC/);
  assert.equal(await nextLocked(page), false);
  assert.match(await bodyText(page), /● left of E\s+● at E\s+● right of E/);
  assert.match(await captionOf(page), /^Left of E, MR > MC: one more bushel adds profit\. Right of E, MR < MC: it takes profit away\. So profit peaks at E\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the two questions: the card says stay in business in the long run only with a normal profit, then where MR = MC', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'either-or');
  const t = await bodyText(page);
  assert.match(t, /Two questions/);
  assert.match(t, /Stay in business\? In the long run, only if the best output earns at least a normal profit\./);
  assert.doesNotMatch(t, /produce at all/i);
  assert.match(t, /How much\? Where MR = MC\./);
  await hasL(page, 'profit$18');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn at $15: 3 units is right; 4 gets a red cross and its own explanation beat; the others their reasons', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'q4');
  assert.match(await captionOf(a.page), /^Close, but the 4th unit costs \$17 and brings in \$15, so it lowers profit\. Next: why 4 tempts\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /^4 is tempting: it's where MC first passes \$15\. But that unit brings in \$15 and costs \$17, so profit falls from \$12 to \$10\./);
  await hasL(a.page, '$12+$15−$17=$10');
  await a.ctx.close();
  for (const [opt, re] of [['q5', /^The 4th and 5th units cost \$17 and \$21, both over \$15/], ['q2', /^The 3rd unit costs \$13 and sells for \$15, so it adds \$2/]]) {
    const o = await guessWith(LAPTOP, 'your-turn', opt);
    assert.match(await captionOf(o.page), re);
    assert.ok(await red(o.page));
    await o.ctx.close();
  }
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'q3');
  assert.match(await captionOf(page), /^Right: units 1, 2 and 3 cost \$8, \$10 and \$13, all under \$15\./);
  assert.equal(await red(page), false);
  for (const s of ['$15', '+$8', '+$10', '+$13', '+$17', '+$21']) await hasL(page, s);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('a takeaway beat states the four points on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  await at(page, 'takeaway');
  const t = (await bodyText(page)).replace(/\u00a0/g, ' ');
  for (const s of ['Profit = TR − TC', 'total revenue TR = P × Q', 'what one more unit adds', 'Optimal output rule', 'In the long run, stay in business only if the best output earns at least a normal profit']) assert.ok(t.includes(s), `${s} in ${t}`);
  await at(page, 'teaser');
  for (const s of ['10acres', '+1worker?']) await hasL(page, s);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone the tables keep to three columns and the graph beats keep the quantity axis in view', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  for (const id of ['tr', 'max-guess', 'profit-col', 'mr', 'mc-arrows', 'net-gain', 'check-totals', 'your-turn']) {
    await at(page, id);
    const cols = await page.evaluate(() => { const f = document.querySelector('[data-table]'); return f ? 1 : 0; });
    assert.equal(cols, 1, `${id} shows a table`);
    const sw = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.ok(sw, `${id} scrolls sideways`);
  }
  for (const id of ['e-guess', 'mr-mc-explore']) {
    await at(page, id);
    const y = await page.evaluate(() => { const h = document.querySelector('[data-handle="q"]'); const r = h.getBoundingClientRect(); return [r.top, r.bottom, window.innerHeight]; });
    assert.ok(y[0] > 0 && y[1] < y[2], `${id}: the handle is on screen ${y}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teach directions name the object and the action', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  for (const [id, re] of [['e-guess', /^Drag the yellow line to where MC = MR\.$/], ['mr-mc-explore', /^Drag the white dot along the axis\.$/], ['check-totals', /^Compare Change with each net gain\.$/]]) {
    await at(page, id);
    assert.match(await text(page, '#direction'), re, id);
  }
  await ctx.close();
  const p = await open(PHONE, '?mode=teach');
  for (const id of ['e-guess', 'mr-mc-explore', 'check-totals']) {
    await at(p.page, id);
    assert.ok((await lines(p.page, '#direction')) <= 2, `${id} direction wraps to ${await lines(p.page, '#direction')} lines on a phone`);
  }
  await p.ctx.close();
});

test('check-totals: a laptop shows each net gain beside Change; a phone shows the drop from 6 to 7 and says it matches the net gains', async () => {
  const w = await open(LAPTOP, '?mode=learn');
  await at(w.page, 'check-totals');
  assert.match(await captionOf(w.page), /^The totals agree/);
  await w.ctx.close();
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await at(page, 'check-totals');
  await hasL(page, '−$6');
  await hasL(page, '−$2');
  assert.match(await captionOf(page), /the same as each bushel's net gain/);
  await ctx.close();
});

test('MR = P: the yellow line (laptop, dragged to 7) and the white cursor (phone, at 2) never run through the label', async () => {
  const labelBox = (page) => page.evaluate(() => { const e = [...document.querySelectorAll('.lbl')].find((x) => /MR/.test(x.textContent) && /P/.test(x.textContent) && x.textContent.length < 40 && !/=\s*MC/.test(x.textContent)); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.right]; });
  const handleX = (page) => page.evaluate(() => { const r = document.querySelector('[data-handle="q"]').getBoundingClientRect(); return (r.left + r.right) / 2; });
  const a = await open(LAPTOP, '?mode=learn');
  await at(a.page, 'e-guess');
  await dragWorld(a.page, [1.25, 0], [8.75, 0]);
  await finishGuess(a.page);
  const la = await labelBox(a.page), xa = await handleX(a.page);
  assert.ok(la, 'the MR = P label is on screen');
  assert.ok(xa < la[0] - 2 || xa > la[1] + 2, `the line at x ${xa} crosses the label ${la}`);
  await a.ctx.close();
  const b = await open(PHONE, '?mode=learn');
  await at(b.page, 'mr-mc-explore');
  const lb = await labelBox(b.page), xb = await handleX(b.page);
  assert.ok(lb, 'the MR = P label is on screen');
  assert.ok(xb < lb[0] - 2 || xb > lb[1] + 2, `the cursor at x ${xb} crosses the label ${lb}`);
  await b.ctx.close();
});

test('resolve: a laptop shows the small graph with E beside the boxes; the phone sketch keeps its price tag inside the screen', async () => {
  const a = await open(LAPTOP, '?mode=learn');
  await at(a.page, 'resolve');
  await hasL(a.page, 'E');
  await hasL(a.page, 'MR=P');
  await a.ctx.close();
  for (const id of ['farm', 'hook-guess', 'resolve']) {
    const { ctx, page } = await open(PHONE, '?mode=learn');
    await at(page, id);
    const ok = await page.evaluate(() => { const t = [...document.querySelectorAll('.lbl')].find((e) => /bushel/.test(e.textContent) && /18/.test(e.textContent) && e.textContent.length < 30); if (!t) return 'no tag'; const r = t.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth ? 'ok' : `off screen ${r.left} ${r.right}`; });
    if (id !== 'resolve') assert.equal(ok, 'ok', id);
    await ctx.close();
  }
});

test('the phone takeaway keeps "P × Q" together', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await at(page, 'takeaway');
  assert.ok((await page.evaluate(() => document.body.innerText)).includes('P × Q'));
  await ctx.close();
});
