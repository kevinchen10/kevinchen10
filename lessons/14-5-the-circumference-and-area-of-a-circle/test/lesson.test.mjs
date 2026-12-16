import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const FIG = createRequire(import.meta.url)('../src/figures.js');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch14l5-')), '14-5-the-circumference-and-area-of-a-circle'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(dirname(tmp), 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 33;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 90000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// tinted symbols in the caption: each outermost tinted span counts once; a tinted phrase of several words ("10 cubits")
// is one span per word, so tinted words in neighboring word boxes with the same color count once
const tinted = (page) => page.evaluate(() => {
  const sel = '.tint, [style*="color"]';
  const all = [...document.querySelectorAll('#caption .cap ' + sel.split(', ').join(', #caption .cap '))];
  const top = all.filter((e) => !all.some((o) => o !== e && o.contains(e)));
  let n = 0, prev = null;
  for (const e of top) {
    const w = e.classList.contains('tint') ? e.closest('.w') : null;
    const same = prev && w && prev.w && prev.w.nextElementSibling === w && prev.color === e.style.color;
    if (!same) n++;
    prev = { w, color: e.style.color };
  }
  return n;
});
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
// tap the number line of millions of miles at value v
async function tapLine(page, v) {
  const p = await page.evaluate((c) => {
    const L = window.scene.size.w < 700 ? window.FIG.ORBIT.narrow : window.FIG.ORBIT.wide;
    return window.scene.cam.toScreen(window.FIG.ORBIT.x(L, c));
  }, v);
  await page.mouse.click(p[0], p[1]);
}
const OPT = { idea: ['polys', 'string'], 'perimeters-q': ['limit', 'grow'], 'pool-q': ['three', 'p314'], 'area-q': ['pi', 'twopi'], 'your-turn': ['r916', 'r34'] };
const EXPLORE = { table: [6, 12, 24, 100, 1000, 10000] };
async function answer(page, id, wrong) {
  if (id === 'orbit-q') return tapLine(page, wrong ? 186 : 580);
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
async function explore(page, id) {
  for (const v of EXPLORE[id]) { await page.locator(`[data-stop="${v}"]`).click(); await page.waitForTimeout(500); }
}
const NAMES = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded

test('the lesson’s numbers: N and M, π, the earth, the pool, radius 3 and the your turn', () => {
  assert.deepEqual(FIG.STOPS, [3, 6, 12, 24, 100, 1000, 10000]);
  assert.deepEqual(FIG.STOPS.map((n) => FIG.cut(FIG.N(n), 5)), ['2.59807…', '3.00000', '3.10582…', '3.13262…', '3.14107…', '3.14158…', '3.14159…']);
  assert.deepEqual(FIG.STOPS.map((n) => FIG.cut(FIG.M(n), 5)), ['1.29903…', '2.59807…', '3.00000', '3.10582…', '3.13952…', '3.14157…', '3.14159…']);
  for (const n of FIG.STOPS) assert.ok(FIG.N(n) < Math.PI && FIG.M(n) < FIG.N(n), `N and M stay below π at ${n}`);
  assert.equal(FIG.fix(Math.PI, 10), FIG.PI10);
  assert.ok(FIG.PI_DIGITS.startsWith(Math.PI.toFixed(15)), 'the stream of digits starts with π');
  // the earth: 2π(93) ≈ 584 million miles a year, about 1.6 million a day; the tempting 186 is the diameter
  assert.equal(Math.round(FIG.EARTH.year), 584);
  assert.equal(FIG.fix(FIG.EARTH.day, 1), '1.6');
  assert.equal(FIG.ORBIT.truth, 584);
  assert.ok(Math.abs(580 - FIG.ORBIT.truth) <= FIG.ORBIT.tol && Math.abs(2 * FIG.EARTH.r - FIG.ORBIT.truth) > FIG.ORBIT.tol);
  // the pool: 30 ÷ 10 = 3, and 10π ≈ 31.4
  assert.equal(FIG.POOL.c / FIG.POOL.d, 3);
  assert.equal(FIG.fix(FIG.POOL.d * Math.PI, 1), '31.4');
  // radius 3: 6π and 9π; the your turn: 36 : 64 = 9 : 16, circumferences 3 : 4
  assert.equal(2 * 3, 6);
  assert.equal(3 ** 2, 9);
  assert.deepEqual(FIG.ratio(FIG.YT.a ** 2, FIG.YT.b ** 2), [9, 16]);
  assert.deepEqual(FIG.ratio(FIG.YT.a, FIG.YT.b), [3, 4]);
  // the your turn's circles are drawn to scale
  for (const L of [FIG.YTFIG.wide, FIG.YTFIG.narrow]) assert.ok(Math.abs(L.a.R / L.b.R - 6 / 8) < 1e-9);
});

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `${b.id} twice`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'orbit');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Circumference and Area of a Circle');
  assert.equal(await page.title(), 'The Circumference and Area of a Circle');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, NAMES);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), NAMES, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    const m = await settle(page);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
    if (m === 'asking') {
      await answer(page, id, false);
      await finishGuess(page);
      assert.equal(await text(page, '#caption'), '', `${id}: a subtitle after the guess in teaching mode`);
      assert.ok((await lines(page, '#direction')) <= 1, `${id} direction after the guess wraps: ${await text(page, '#direction')}`);
    } else if (m === 'exploring') {
      await explore(page, id);
      assert.equal(await text(page, '#caption'), '', `${id}: a subtitle after the explore in teaching mode`);
      assert.ok((await lines(page, '#direction')) <= 1, `${id} direction after the explore wraps: ${await text(page, '#direction')}`);
    }
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess and explore; at most three tinted symbols', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const wrong of [false, true]) {
      const { ctx, page, errors } = await open(vp, '?mode=learn');
      const n = await page.evaluate(() => window.LESSON.beats.length);
      for (let i = 0; i < n; i++) {
        await goTo(page, i);
        const m = await settle(page);
        await page.waitForTimeout(150);
        const id = await page.evaluate(() => document.body.dataset.beatId);
        if (!wrong) {
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
          if (vp === LAPTOP) assert.ok((await tinted(page)) <= 3, `${id} tints ${await tinted(page)} symbols: ${await text(page, '#caption')}`);
        }
        if (m === 'asking') {
          await answer(page, id, wrong);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after (${wrong ? 'wrong' : 'right'}): ${await text(page, '#caption')}`);
          if (vp === LAPTOP) assert.ok((await tinted(page)) <= 3, `${id} after tints ${await tinted(page)} symbols`);
        } else if (m === 'exploring' && !wrong) {
          await explore(page, id);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['idea', 'square', /^One square is a rough fit/], ['idea', 'string', /^A string measures one circle roughly/],
    ['perimeters-q', 'grow', /^They do grow, but by less and less/],
    ['pool-q', 'p314', /^That is close to π itself, but these numbers give/], ['pool-q', 'p10', /^10 is the distance across, the diameter/],
    ['area-q', 'twopi', /^The 2 belongs to the circumference.*can be proved/], ['area-q', 'none', /^M grows, but by less and less, and never passes π.*can be proved/],
    ['your-turn', 'r34', /^3:4 compares the radii, and the circumferences too/], ['your-turn', 'r2764', /^That cubes the radii/]];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: “3 : 4” gets its own explanation and a red cross; 9 : 16 a check; then why', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. Two circles have radii 6 and 8\. What is the ratio of their areas\?/);
  assert.match(await screen(page), /Two circles have radii 6 and 8\./);
  await page.locator('[data-opt="r34"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^3:4 compares the radii, and the circumferences too\. But area grows with the square of the radius: 36π:64π=9:16\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="r916"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 9:16\. The areas are 36π and 64π/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await goTo(b.page, i + 1); await settle(b.page); await b.page.waitForTimeout(300);
  assert.match(await text(b.page, '#caption'), /^Circumferences compare like the radii, 3 : 4; areas like their squares, 9 : 16, as the Area Ratio Theorem says/);
  const labs = (await text(b.page, '#labels')).replace(/[\s​]+/g, '');
  for (const s of ['36:64=9:16', '=3:4']) assert.ok(labs.includes(s), `your-turn-why shows ${s}: ${labs}`);
  await b.ctx.close();
});

test('the held orbit guess is saved, nothing is revealed, then it is judged in resolve', async () => {
  for (const [v, re] of [[580, /^Your guess was close: /], [186, /^One trip is /]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'orbit-q'));
    assert.equal(await settle(page), 'asking');
    await tapLine(page, v);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), /^Your guess is saved/);
    assert.equal(await page.evaluate(() => /#58c4dd|rgb\(88, 196, 221\)/i.test(document.getElementById('labels').innerHTML + document.querySelector('svg').innerHTML)), false, 'nothing is revealed at the held guess');
    await goTo(page, await idx(page, 'resolve')); await settle(page);
    await page.waitForTimeout(300);
    assert.match(await text(page, '#caption'), re);
    const labs = (await text(page, '#labels')).replace(/[\s​]+/g, '');
    assert.ok(labs.includes('c=2π(93million)'), `resolve shows the substitution: ${labs}`);
    assert.ok(labs.includes('≈584millionmiles') && labs.includes('1.6millionmilesaday'), `resolve shows the answer: ${labs}`);
    assert.ok(await page.evaluate(() => /#58c4dd|rgb\(88, 196, 221\)/i.test(document.querySelector('svg').innerHTML)), 'the truth shows on the number line');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the lesson’s numbers on screen: the tables, π, the formulas, the pool and radius 3', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/[\s​]+/g, '');
  const scr = async () => (await screen(page)).replace(/\s+/g, '');
  await at('orbit');
  assert.match(await labels(), /93millionmiles/);
  assert.equal(await at('table'), 'exploring');
  assert.match(await scr(), /rows:1of7/);
  await explore(page, 'table');
  await page.waitForTimeout(400);
  { const s = await scr(); for (const v of ['2.59807…', '3.00000', '3.10582…', '3.13262…', '3.14107…', '3.14158…', '3.14159…']) assert.ok(s.includes(v), `the N table shows ${v}`); }
  await at('pi-limit');
  assert.ok((await scr()).includes('π≈3.1415926536'), 'the limit line says π rounded, with no false digits');
  assert.ok(!(await scr()).includes('3.1415926536…'));
  await at('c-2pir');
  assert.ok((await labels()).includes('c=2πr'));
  await at('c-over-d');
  assert.ok((await labels()).includes('dc=π'), 'c/d = π');
  await at('every-circle');
  assert.ok((await scr()).includes('3.14159'));
  assert.equal(await at('pool-q'), 'asking');
  await page.locator('[data-opt="three"]').click();
  await finishGuess(page);
  await page.waitForTimeout(400);
  { const l = await labels(); assert.ok(l.includes('1030=3') && l.includes('31.4cubits'), l); }
  assert.equal(await at('area-q'), 'asking');
  await page.locator('[data-opt="pi"]').click();
  await finishGuess(page);
  { const s = await scr(); for (const v of ['1.29903…', '2.59807…', '3.13952…', '3.14157…']) assert.ok(s.includes(v), `the M table shows ${v}`); }
  await at('pir2');
  assert.ok((await labels()).includes('α=πr2'));
  await at('pi-digits');
  assert.ok((await labels()).includes('3.14159265358979323846'), 'the exact digits');
  assert.ok(!(await labels()).includes('3.1415926536'), 'the rounded value comes in the next beat');
  await at('pi-rounded');
  assert.ok((await labels()).includes('π≈3.1415926536'));
  await at('radius-3');
  assert.ok((await labels()).includes('c=2π(3)=6π'));
  await at('radius-3-area');
  assert.ok((await labels()).includes('α=π(3)2=9π'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the explore locks Continue until all seven rows are in, and keeps its state on Back', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const locked = () => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
  await goTo(page, await idx(page, 'table'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await locked(), true);
  await page.locator('[data-stop="10000"]').click();
  await page.waitForTimeout(400);
  assert.match((await screen(page)).replace(/\s+/g, ''), /rows:2of7/);
  assert.equal(await locked(), true);
  await explore(page, 'table');
  await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^All seven rows are in/);
  assert.equal(await locked(), false);
  await goTo(page, await idx(page, 'pi-limit')); await settle(page);
  assert.ok((await screen(page)).replace(/\s+/g, '').includes('3.14107…'), 'the rebuilt table keeps all seven rows');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, words defined where they first appear, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['orbit', 'orbit-q', 'need', 'idea', 'polygons', 'perimeters-q', 'circ-def', 'recall', 'table', 'pi-limit', 'c-2pir', 'c-theorem',
    'c-over-2r', 'c-over-d', 'every-circle', 'pool', 'pool-q', 'area-polys', 'area-def', 'area-recall', 'area-q', 'pir2', 'area-theorem',
    'pi-digits', 'pi-rounded', 'radius-3', 'radius-3-area', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  assert.match(g.polygons.learn, /\*inscribed\*/);
  assert.match(g['circ-def'].learn, /\*circumference\*/);
  assert.match(g['area-def'].learn, /\*area\*/);
  assert.match(g.pool.learn, /\*cubit\*/);
  assert.match(g['pi-digits'].learn, /\*irrational\*: no fraction of whole numbers equals it/);
  assert.match(g['pi-rounded'].learn, /Rounded to ten places/);
  assert.doesNotMatch(g.need.learn, /straight edge/, 'no straight edge prop');
  assert.match(g['your-turn-why'].learn, /Area Ratio Theorem/);
  assert.match(g['c-over-2r'].learn, /division property of equality/);
  assert.match(g['c-over-d'].learn, /Call the diameter \$d\$/);
  assert.match(g['radius-3'].learn, /\*in terms of π\*/);
  assert.match(g['c-theorem'].learn, /\*Circumference Theorem\*/);
  assert.match(g['area-theorem'].learn, /\*Circle Area Theorem\*/);
  assert.match(g.recall.learn, /Regular Polygon Perimeter Theorem/);
  assert.match(g['area-recall'].learn, /Regular Polygon Area Theorem/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['orbit-q', /584/], ['idea', /polygons? inside|inscribed/i], ['perimeters-q', /distance around the circle|circumference/i],
    ['pool-q', /\b3\b(?! ?cubits)|rough/], ['area-q', /π|\\pi/], ['your-turn', /9 : 16|36/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
    assert.doesNotMatch(g[id].learn, re, `${id} gives itself away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('resolve'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /circumference and area are limits/);
  assert.match(t, /Circumference Theorem/);
  assert.match(t, /Circle Area Theorem/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
