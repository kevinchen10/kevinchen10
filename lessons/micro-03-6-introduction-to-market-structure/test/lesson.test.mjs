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
const NAME = 'micro-03-6-introduction-to-market-structure';
// the quote is looked up by folder name, so the temporary build folder is named like the lesson; its scripts are reached
// through a symlinked src and a copy of the config whose kit path points at the real kit
const tmp = join(mkdtempSync(join(tmpdir(), 'micro6-')), NAME);
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(tmp, '..', 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null, scripts: cfg.scripts.filter((s) => !/summary/.test(s)) }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 38;
const ORDER = ['quote', 'neighbors', 'hook-guess', 'many-markets', 'two-questions', 'differentiated', 'grid', 'thousands', 'price-taker', 'wheat-cereal-guess', 'market-share',
  'standardized', 'free-entry', 'pc-cell', 'diamonds', 'monopolist', 'na-guess', 'barrier', 'gas-guess', 'natural-monopoly', 'legal-barriers', 'few-sellers', 'oligopoly-cells',
  'market-power', 'town-guess', 'count-misleads', 'cr-guess', 'hhi-guess', 'food-court', 'food-guess', 'mc-name', 'sort-sellers', 'sort-product', 'your-turn', 'your-turn-why',
  'resolve', 'takeaway', 'teaser'];
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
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
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(250); };
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
// KaTeX writes its text twice (a hidden MathML copy) and pads words with zero-width marks; read what a person reads
const caption = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\u200b\u2060]/g, '').replace(/\s+/g, ' ').trim(); });
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await labels(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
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
async function tapWorld(page, a) {
  const p = await page.evaluate((x) => window.scene.cam.toScreen(x), a);
  await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(200);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await at(o.page, id);
  await pickOpt(o.page, opt);
  return o;
}
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  assert.deepEqual(beats.map((b) => b.id), ORDER);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Introduction to Market Structure');
  assert.equal(await page.title(), 'Introduction to Market Structure');
  await ctx.close();
});

// the course book's name, its authors, its publisher and its numbering, built from character codes so no plain text names them
const code = (...n) => String.fromCharCode(...n);
const FORBIDDEN = new RegExp([code(107, 114, 117, 103, 109, 97, 110), code(119, 101, 108, 108, 115), code(109, 97, 114, 103, 97, 114, 101, 116, 32, 114, 97, 121),
  code(97, 110, 100, 101, 114, 115, 111, 110), code(119, 111, 114, 116, 104, 32, 112, 117, 98), '\\bb' + code(102, 119) + '\\b',
  'exercise \\d', 'page \\d', 'module \\d', 'figure \\d+\\.\\d', 'table \\d+\\.\\d', 'section \\d', code(115, 101, 108, 101, 110, 97)].join('|'), 'i');
test('no visible text names the book, its authors or a figure, module or exercise number', async () => {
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
    for (let i = 0; i < ORDER.length; i++) {
      await goTo(page, i); await settle(page); await page.waitForTimeout(150);
      const id = ORDER[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      // the phone is the tight one (three lines): every pick is tried there; the laptop is checked before each guess
      if (vp === PHONE && await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt))]);
        for (const o of opts) {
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


// the names of the companies, brands and people the course book mentions, from character codes (none may appear on screen)
const NAMES = new RegExp([[100, 101, 32, 98, 101, 101, 114, 115], [99, 101, 99, 105, 108, 32, 114, 104, 111, 100, 101, 115], [107, 101, 108, 108, 111, 103, 103],
  [99, 111, 99, 97, 45, 99, 111, 108, 97], [112, 101, 112, 115, 105], [103, 101, 110, 101, 114, 97, 108, 32, 109, 105, 108, 108, 115], [98, 111, 101, 105, 110, 103], [97, 105, 114, 98, 117, 115],
  [100, 101, 108, 116, 97, 32, 97, 105, 114], [99, 104, 105, 113, 117, 105, 116, 97], [100, 111, 108, 101], [105, 110, 116, 101, 108]].map((a) => String.fromCharCode(...a)).join('|'), 'i');
test('no company, brand or person from the course book appears in any visible text', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, NAMES);
  for (let i = 0; i < BEATS; i++) { await goTo(page, i); await settle(page); assert.doesNotMatch(await page.evaluate(() => document.body.innerText), NAMES, `beat ${i}`); }
  await ctx.close();
});

test('the held guess: the pick is saved at hook-guess and judged in resolve with its own words', async () => {
  for (const [opt, re] of [['no', /^Back to the farms\. No: among thousands of farms/], ['stop', /pushing a neighbor to grow less/], ['deal', /two agreeing to grow less/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-guess', opt);
    assert.match(await caption(page), /^Saved\. We'll see what kind of market these farms are in/);
    await at(page, 'resolve');
    assert.match(await caption(page), re);
    assert.equal(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('each pick explains itself, right and wrong', async () => {
  const cases = [['wheat-cereal-guess', 'wheat', /^Right: thousands of farms grow wheat/], ['wheat-cereal-guess', 'cereal', /^Cereal makers compete hard/], ['wheat-cereal-guess', 'both', /^Only wheat/],
    ['na-guess', 'na', /^Right: differentiated means different/], ['na-guess', 'mono', /^Monopoly has one seller/], ['na-guess', 'pc', /^Perfect competition needs many sellers/],
    ['gas-guess', 'scale', /^Right: the lines cost the same/], ['gas-guess', 'patent', /^Gas can't be patented/], ['gas-guess', 'tech', /^Rivals could match the technology/],
    ['town-guess', 'oli', /^Right: what counts is how many sellers/], ['town-guess', 'pc', /^Small firms, but only two/], ['town-guess', 'mono', /^A monopoly has one seller; this town has two/],
    ['cr-guess', 'c70', /^Right: 70%/], ['cr-guess', 'c25', /^25% is the biggest firm alone/], ['cr-guess', 'c95', /^95% adds the next four firms/],
    ['hhi-guess', 'h4450', /^Right: 3,600 \+ 625 \+ 225 = 4,450/], ['hhi-guess', 'h100', /^100 just adds the shares/], ['hhi-guess', 'h3600', /^3,600 is the biggest firm's square alone/],
    ['food-guess', 'none', /^Right: it sets its own price a little/], ['food-guess', 'mono', /^It's the only Chinese food, but burgers/], ['food-guess', 'oli', /^An oligopoly has only a few sellers/], ['food-guess', 'pc', /^Its food differs from the others/]];
  for (const [id, opt, re] of cases) {
    const { ctx, page, errors } = await guessWith(LAPTOP, id, opt);
    assert.match(await caption(page), re, `${id} ${opt}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the na-guess reveal writes "not applicable"; the concentration measures show their sums', async () => {
  const a = await guessWith(LAPTOP, 'na-guess', 'mono');
  await hasL(a.page, 'notapplicable');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'cr-guess', 'c95');
  await hasL(b.page, '25+20+15+10=70%');
  await b.ctx.close();
  const c = await guessWith(LAPTOP, 'hhi-guess', 'h100');
  await hasL(c.page, 'HHI=3,600+625+225=4,450');
  for (const s of ['3,600', '625', '225']) assert.ok((await bodyText(c.page)).includes(s), s);
  await c.ctx.close();
});

async function sortWith(vp, id, bins) {
  const o = await open(vp, '?mode=learn');
  await at(o.page, id);
  for (const b of bins) { { const l = o.page.locator(`[data-bin="${b}"]`).first(); const bb = await l.boundingBox(); await l.click({ position: { x: 8, y: bb.height - 8 } }); } await o.page.waitForTimeout(250); }
  await finishGuess(o.page);
  return o;
}
test('sort-sellers: all six right; each first wrong card gets its own explanation', async () => {
  const KEY = ['many', 'one', 'few', 'many', 'few', 'one'], IDS = ['wheat', 'gas', 'route', 'food', 'cereal', 'drug'];
  const res = { ok: /^All six match/, wheat: /^Thousands of farms grow wheat/, gas: /^Gas lines cost too much/, route: /^Two or three airlines fly most routes/, food: /^The Chinese stand is one of a kind/, cereal: /^There are many cereal brands/, drug: /^A patent lets only the inventor/ };
  const { ctx, page, errors } = await sortWith(LAPTOP, 'sort-sellers', KEY);
  assert.match(await caption(page), res.ok);
  assert.deepEqual(errors, []);
  await ctx.close();
  for (let k = 0; k < 6; k++) {
    const bins = KEY.slice(); bins[k] = KEY[k] === 'one' ? 'many' : 'one';
    const o = await sortWith(LAPTOP, 'sort-sellers', bins);
    assert.match(await caption(o.page), res[IDS[k]], IDS[k]);
    await o.ctx.close();
  }
});
test('sort-product: all five right; each first wrong card gets its own explanation', async () => {
  const KEY = ['same', 'same', 'diff', 'diff', 'diff'], IDS = ['wheat2', 'tomato', 'food2', 'station', 'hotel'];
  const res = { ok: /^All five match/, wheat2: /^Buyers don't care which farm/, tomato: /^Buyers don't care which farm/, food2: /^Burgers, pizza and Chinese food/, station: /^Gas is gas, but location isn't/, hotel: /^Hotels differ in place/ };
  const a = await sortWith(LAPTOP, 'sort-product', KEY);
  assert.match(await caption(a.page), res.ok);
  await a.ctx.close();
  for (let k = 0; k < 5; k++) {
    const bins = KEY.slice(); bins[k] = KEY[k] === 'same' ? 'diff' : 'same';
    const o = await sortWith(LAPTOP, 'sort-product', bins);
    assert.match(await caption(o.page), res[IDS[k]], IDS[k]);
    await o.ctx.close();
  }
});

test('your turn: monopolistic competition is right; the tempting monopoly gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'mono');
  assert.match(await caption(a.page), /^Tempting, but no\. Next beat: why monopoly is the trap here\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await at(a.page, 'your-turn-why');
  assert.match(await caption(a.page), /^Monopoly tempts: no one else sells that style\. But other designers' clothes are close substitutes/);
  await a.ctx.close();
  for (const [o, re] of [['oli', /^Oligopoly means only a few sellers/], ['pc', /^Many sellers, yes, but each style is different/]]) {
    const b = await guessWith(LAPTOP, 'your-turn', o);
    assert.match(await caption(b.page), re);
    await b.ctx.close();
  }
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'mc');
  assert.match(await caption(page), /^Right: many sellers, each with a product a bit different/);
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: the beats, no confession, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 0);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|behaviour/i);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  assert.equal(ORDER[ORDER.indexOf('takeaway') + 1], 'teaser');
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['Two questions sort markets', 'Perfect competition: many price-takers', 'Monopoly: one seller', 'Oligopoly: a few sellers']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});


// ---------------------------------------------------------------- fix round: reviewer findings
const rectsOf = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => {
  const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
  const r = e.getBoundingClientRect();
  return { t: c.textContent.replace(/[​⁠]/g, '').trim(), x0: r.left, x1: r.right, y0: r.top, y1: r.bottom };
}));

test('M3: the HHI table shows the squared share as 3,600 with no gap after the comma', async () => {
  const o = await guessWith(LAPTOP, 'hhi-guess', 'h4450');
  await o.page.waitForTimeout(1500);
  const cells = await o.page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => {
    const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
    return { t: c.textContent.replace(/[​⁠\s]/g, ''), punct: [...c.querySelectorAll('.mpunct')].some((p) => !p.parentElement.classList.contains('mord')), op: getComputedStyle(e).opacity };
  }));
  const hit = cells.filter((c) => c.t === '3,600');
  assert.ok(hit.length >= 1, `a cell reading 3,600 in ${JSON.stringify(cells.map((c) => c.t))}`);
  assert.ok(hit.every((c) => !c.punct), 'the comma of 3,600 is not set as spaced punctuation ("3, 600")');
  assert.ok(!cells.some((c) => /^\d,\d{3}$/.test(c.t) && c.punct), 'no table number has a spaced comma');
  await o.ctx.close();
});

test('M2: the grid text fits its column at 360 px in both modes', async () => {
  for (const mode of ['learn', 'teach']) {
    const { ctx, page } = await open(PHONE, `?mode=${mode}`);
    for (const id of ['grid', 'pc-cell', 'monopolist', 'na-guess', 'oligopoly-cells', 'mc-name', 'sort-product', 'your-turn-why', 'takeaway']) {
      await at(page, id);
      const cols = await page.evaluate(() => { const c = window.FIG.gridCols(true), s = window.scene.cam; return { first: c.first.map((x) => s.toScreen([x, 0])[0]), same: c.same.map((x) => s.toScreen([x, 0])[0]), diff: c.diff.map((x) => s.toScreen([x, 0])[0]), top: s.toScreen([0, 6.3])[1], bottom: s.toScreen([0, 0])[1] }; });
      const ls = (await rectsOf(page)).filter((l) => (l.y0 + l.y1) / 2 > cols.top && (l.y0 + l.y1) / 2 < cols.bottom);   // the grid's own labels, not an options box below it
      const WHERE = { 'Products:': ['first'], 'Sellers:': ['first'], 'Products →': ['first'], 'Sellers ↓': ['first'], one: ['first'], afew: ['first'], many: ['first'], identical: ['same'], differentiated: ['diff'], Perfect: ['same'], competition: ['same', 'diff'], Monopolistic: ['diff'],
        Monopoly: ['same'], Oligopoly: ['same', 'diff'], not: ['diff'], applicable: ['diff'], 'not applicable': ['diff'] };
      for (const l of ls) {
        const key = l.t === 'a few' ? 'afew' : l.t;
        if (!WHERE[key]) continue;
        const ok = WHERE[key].some((k) => l.x0 >= cols[k][0] + 2 && l.x1 <= cols[k][1] - 2);
        assert.ok(ok, `${mode} ${id}: "${l.t}" ${Math.round(l.x0)}-${Math.round(l.x1)} outside ${WHERE[key].join('/')} ${WHERE[key].map((k) => cols[k].map(Math.round)).join(' ')}`);
      }
    }
    await ctx.close();
  }
});

test('M1: on a phone no two labels of a sketch overlap, and none runs off the screen', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  for (const id of ['many-markets', 'two-questions', 'wheat-cereal-guess', 'barrier', 'few-sellers', 'natural-monopoly', 'legal-barriers', 'food-court']) {
    await at(page, id);
    const ls = (await rectsOf(page)).filter((l) => l.t && l.x1 > l.x0);
    for (const l of ls) assert.ok(l.x0 >= -1 && l.x1 <= 361, `${id}: "${l.t}" off screen ${Math.round(l.x0)}-${Math.round(l.x1)}`);
    for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
      const a = ls[i], b = ls[j], ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      assert.ok(!(ox > 1 && oy > 1), `${id}: "${a.t}" overlaps "${b.t}"`);
    }
  }
  await ctx.close();
});

test('M1: labels stay clear of the drawings (card sketches, barriers, planes) on a phone', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  for (const id of ['many-markets', 'few-sellers', 'legal-barriers', 'barrier', 'food-court', 'natural-monopoly']) {
    await at(page, id);
    const hits = await page.evaluate(() => {
      const out = [], svg = document.querySelector('#stage svg') || document.querySelector('svg');
      const labs = [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.textContent.trim());
      const shapes = [...svg.querySelectorAll('path, polyline, polygon, line, circle, ellipse')].filter((e) => { const s = getComputedStyle(e); return s.opacity !== '0' && s.stroke !== 'none' && s.strokeOpacity !== '0' && (parseFloat(s.strokeWidth) || 0) > 0; });
      for (const l of labs) {
        const r = l.getBoundingClientRect(); if (r.width < 4) continue;
        const inner = { l: r.left + 2, r: r.right - 2, t: r.top + 3, b: r.bottom - 3 };
        for (const s of shapes) {
          const q = s.getBoundingClientRect(); if (q.width < 1 && q.height < 1) continue;
          if (!(q.left < inner.r && q.right > inner.l && q.top < inner.b && q.bottom > inner.t)) continue;
          // sample the shape's geometry against the label box
          const len = s.getTotalLength ? s.getTotalLength() : 0; let hit = false;
          for (let k = 0; k <= 60 && len; k++) { const p = s.getPointAtLength(len * k / 60), m = s.getScreenCTM(), x = p.x * m.a + p.y * m.c + m.e, y = p.x * m.b + p.y * m.d + m.f; if (x > inner.l && x < inner.r && y > inner.t && y < inner.b) { hit = true; break; } }
          if (hit) out.push(l.textContent.trim().slice(0, 24));
        }
      }
      return [...new Set(out)];
    });
    assert.deepEqual(hits, [], `${id}: labels sit on drawing strokes`);
  }
  await ctx.close();
});

test('m1, m3, m5: three captions and directions read as the review asks', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g['few-sellers'].learn, /65% of the world's banana exports/);
  assert.match(g['few-sellers'].answer, /65% of the world's banana exports/);
  assert.equal(g['count-misleads'].teach, 'Compare the small and big airlines.');
  assert.equal(g['many-markets'].teach, 'Compare the four markets on the cards.');
  await ctx.close();
  const p = await open(PHONE, '?mode=teach');
  for (const id of ['count-misleads', 'many-markets']) { await at(p.page, id); assert.ok((await lines(p.page, '#direction')) <= 2, `${id} direction is at most 2 lines on a phone`); }
  await p.ctx.close();
});

test('m2: the HHI table names the firms upright', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'hhi-guess');
  const it = await o.page.evaluate(() => [...document.querySelectorAll('.lbl .katex-html .mathnormal')].map((e) => e.textContent.trim()).filter((t) => /^[ABC]$/.test(t)));
  assert.deepEqual(it, [], 'firm names A, B, C are not set in math italics');
  await o.ctx.close();
});

test('m4: the planes card has no stray dash and "two or three" clears the second plane', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const o = await open(vp, '?mode=learn');
    await at(o.page, 'few-sellers');
    const bad = await o.page.evaluate(() => {
      const lab = [...document.querySelectorAll('.lbl')].find((e) => /twoorthree/.test(e.textContent.replace(/\s/g, '')));
      const r = lab.getBoundingClientRect(), out = [];
      for (const s of document.querySelectorAll('svg path, svg polyline, svg polygon, svg line')) {
        const st = getComputedStyle(s); if (st.opacity === '0' || st.stroke === 'none') continue;
        const len = s.getTotalLength ? s.getTotalLength() : 0; const m = s.getScreenCTM();
        for (let k = 0; k <= 80 && len; k++) { const p = s.getPointAtLength(len * k / 80), x = p.x * m.a + p.y * m.c + m.e, y = p.x * m.b + p.y * m.d + m.f; if (x > r.left && x < r.right && y > r.top && y < r.bottom) { out.push('stroke'); break; } }
      }
      return out;
    });
    assert.deepEqual(bad, [], 'a stroke crosses "two or three"');
    const stray = await o.page.evaluate(() => window.FIG.fewSellers.toString().includes('route'));
    assert.equal(stray, false, 'the route dash is gone');
    await o.ctx.close();
  }
});

test('m6 and N1: the resolve caption and the tint agree; free entry and exit is a feature of perfect competition', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  const g = await o.page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g.resolve.learn, /market price/, 'the resolve caption says "market price", the phrase that is tinted');
  assert.doesNotMatch(g['pc-cell'].learn, /usually/i);
  assert.match(g['pc-cell'].learn, /identical products, and free entry and exit/);
  assert.doesNotMatch(g['free-entry'].learn + g['free-entry'].answer, /usually/i);
  assert.match(g['free-entry'].answer, /feature of perfect competition/);
  const guide = readFileSync(join(here, 'src', 'guide.js'), 'utf8');
  assert.doesNotMatch(guide, /Free entry and exit usually comes with it/);
  assert.doesNotMatch(guide, /is required for perfect competition\."'/);
  assert.match(guide, /AP treats free entry and exit as a defining feature of perfect competition/);
  await o.ctx.close();
});

test('N2: in your-turn-why the monopoly and monopolistic-competition rings are truth blue', async () => {
  const o = await open(PHONE, '?mode=learn');
  await o.page.evaluate(() => {
    window.__rings = [];
    const orig = window.FIG.typeGrid;
    window.FIG.typeGrid = (c) => { const g = orig(c), r = g.ring; g.ring = (k, col) => { window.__rings.push([k, String(col).toLowerCase()]); return r(k, col); }; return g; };
  });
  await at(o.page, 'your-turn-why');
  const rings = await o.page.evaluate(() => window.__rings);
  assert.deepEqual(rings.slice(-2), [['one_same', '#58c4dd'], ['many_diff', '#58c4dd']]);
  await o.ctx.close();
});
