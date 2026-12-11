import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = join(here, '..', 'shared');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the quote is looked up by folder name; "../shared/src/ch6.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch13l5-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '13-5-the-centroid-of-a-triangle');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 39;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 120000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/[\s\u200B]+/g, ' ').trim(); }, sel);
// each world label's own text, one entry per label
const labelTexts = (page) => page.evaluate(() => [...document.querySelectorAll('#labels > *')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/[\s\u200B]+/g, ' ').trim(); }));
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// the readout rows, as text shown ({ r1: '2.00', prod: '1.50', meets: 'meetings:0of2', ... })
const rows = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 120000 });
  await page.waitForTimeout(200);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(250);
}
const EXPLORE = {
  'drag-centroid': [[[2, 2.4], [2.95, 1.55]], [[3, 1.5], [3.8, 1.6]]],
  'drag-ortho': [[[2, 2.4], [2.95, 1.55]], [[3, 1.5], [3.8, 1.6]]],
  equilateral: [[[2, 2.4], [-0.45, 4.0]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { 'concurrent-guess': ['always', 'some'], 'alt-guess': ['always', 'acute'], 'alt-idea': ['pb', 'md'], 'your-turn': ['q', 'mid'] };
const CEN = [0.333, -0.533], CIRC = [-0.5, -0.482];
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); await page.waitForTimeout(150); }
async function answer(page, id, wrong) {
  if (id === 'board-guess') return tapWorld(page, wrong ? CIRC : CEN);
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
const NAMES = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded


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
  assert.equal(beats[1].id, 'stick');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Centroid of a Triangle');
  assert.equal(await page.title(), 'The Centroid of a Triangle');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, NAMES);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    const m = await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), NAMES, `beat ${i}`);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    if (m === 'asking') { await answer(page, id, false); await finishGuess(page); }
    else if (m === 'exploring') await explore(page, id);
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
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    if (m === 'asking') { await answer(page, id, false); await finishGuess(page); }
    else if (m === 'exploring') await explore(page, id);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess and explore', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const wrong of [false, true]) {
      const { ctx, page, errors } = await open(vp, '?mode=learn');
      const n = await page.evaluate(() => window.LESSON.beats.length);
      for (let i = 0; i < n; i++) {
        await goTo(page, i);
        const m = await settle(page);
        await page.waitForTimeout(150);
        const id = await page.evaluate(() => document.body.dataset.beatId);
        if (!wrong) assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
        if (m === 'asking') {
          await answer(page, id, wrong);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after (${wrong ? 'wrong' : 'right'}): ${await text(page, '#caption')}`);
        } else if (m === 'exploring') {
          await explore(page, id);
          assert.equal(await nextLocked(page), false, `${id}: Continue unlocks after the explore`);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        } else if (!wrong) {
          // a beat whose caption changes after its own reveal (the held guess judged at the end)
          await page.waitForTimeout(100);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} at the end: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['concurrent-guess', 'some', /^They always meet, in every triangle\./], ['concurrent-guess', 'never', /^They always meet, in every triangle\./],
    ['alt-guess', 'acute', /^The lines always meet\. In some triangles you must extend them/], ['alt-guess', 'never', /^The lines always meet\./],
    ['alt-idea', 'ab', /^Those aren’t perpendicular to the sides\./], ['alt-idea', 'md', /^Those aren’t perpendicular to the sides\./],
    ['your-turn', 'mid', /^That’s the circumcenter: for a right triangle, the midpoint of the longest side/], ['your-turn', 'inside', /^Look at the legs PQ and RQ/],
    ['your-turn', 'out', /^Look at the legs PQ and RQ/]];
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

test('the held tap: saved on the board, judged at the centroid (0.333, −0.533) after the Medians Theorem', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'board-guess')); assert.equal(await settle(page), 'asking');
  assert.equal(await nextLocked(page), true);
  await tapWorld(page, CIRC);
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your yellow dot stays on the board/);
  await goTo(page, await idx(page, 'board-resolved'));
  assert.equal(await settle(page), 'done');
  await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Your yellow dot is off\. The board rests level on a support at the blue dot, the centroid\.$/);
  assert.ok(await page.evaluate(() => /#58c4dd|rgb\(88, 196, 221\)/i.test(document.body.innerHTML)), 'the truth draws blue');
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, await idx(b.page, 'board-guess')); await settle(b.page);
  await tapWorld(b.page, [0.5, -0.4]);
  await finishGuess(b.page);
  await goTo(b.page, await idx(b.page, 'board-resolved')); await settle(b.page);
  await b.page.waitForTimeout(300);
  assert.match(await text(b.page, '#caption'), /^Right on it: your yellow dot is on the centroid, where the board rests level on its support\.$/);
  await b.ctx.close();
});

test('a tap off the board moves onto the board', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'board-guess')); assert.equal(await settle(page), 'asking');
  await tapWorld(page, [2.9, 2.2]); // right of BC, off the board
  const at = await page.evaluate(() => document.querySelector('[data-track="board"]').getAttribute('aria-label'));
  const m = at.match(/\((-?[\d.]+), (-?[\d.]+)\)$/);
  assert.ok(m, at);
  const p = [Number(m[1]), Number(m[2])], A = [-4, -2], B = [3, -2], C = [2, 2.4];
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  assert.ok([cr(A, B, p), cr(B, C, p), cr(C, A, p)].every((x) => x > 0), `the guess (${p}) is on the board`);
  assert.ok(Math.hypot(p[0] - 2.9, p[1] - 2.2) < 1.2, `the guess (${p}) stays near the tap`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting midpoint of PR gets its own explanation and a red cross; Q gets a check; the trap is shown as the circumcenter', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. △PQR has a right angle at Q\. Where is its orthocenter\?$/);
  assert.match(await screen(page), /At Q, the right-angle corner.*At the midpoint of PR.*Inside, near the middle.*Outside the triangle/);
  await page.locator('[data-opt="mid"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /That’s the circumcenter.*The orthocenter is a different point\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await goTo(page, i + 1); await settle(page);
  assert.match(await text(page, '#caption'), /Both pass through Q, so the orthocenter is Q\.$/);
  await goTo(page, i + 2); await settle(page);
  await page.waitForTimeout(300);
  assert.ok((await labelTexts(page)).includes('circumcenter'), 'the midpoint of PR is labeled circumcenter');
  assert.match(await text(page, '#caption'), /^The midpoint of PR is tempting, but it’s the circumcenter/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="q"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right: at Q\./);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson’s numbers on screen: 1 · 1 · 1 = 1, GB = BH, the board’s angles, right at 90°, obtuse at about 102.5°, equilateral sides 7.00', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  await at('ceva-idea');
  assert.ok((await labelTexts(page)).some((s) => /^XB\s*AX\s*⋅\s*YC\s*BY\s*⋅\s*ZA\s*CZ$/.test(s)), 'the product of the three ratios');
  await at('ceva-do');
  assert.ok((await labelTexts(page)).some((s) => /^1\s*⋅\s*1\s*⋅\s*1\s*=\s*1$/.test(s)), '1 · 1 · 1 = 1');
  await at('midpoint-b');
  assert.ok((await labelTexts(page)).some((s) => /^GB\s*=\s*BH$/.test(s)), 'GB = BH');
  await at('orthocenter');
  assert.ok((await labelTexts(page)).includes('orthocenter'));
  for (const id of ['drag-centroid', 'drag-ortho']) {
    assert.equal(await at(id), 'exploring');
    let r = await rows(page);
    assert.deepEqual([r.kind, r.A, r.B, r.C, r.shapes], ['acute', '36°', '77°', '67°', '1of3'], id);
    assert.equal(await nextLocked(page), true);
    await dragWorld(page, [2, 2.4], [2.95, 1.55]);
    r = await rows(page);
    assert.deepEqual([r.kind, r.B, r.shapes], ['right', '90°', '2of3'], `${id}: C snaps to a right angle at B`);
    assert.equal(await nextLocked(page), true);
    await dragWorld(page, [3, 1.5], [3.8, 1.6]);
    r = await rows(page);
    assert.deepEqual([r.kind, r.shapes], ['obtuse', '3of3'], id);
    assert.ok(['102°', '103°'].includes(r.B), `${id}: B is about 102.5° at (3.8, 1.6), reads ${r.B}`);
    assert.equal(await nextLocked(page), false);
  }
  assert.match(await text(page, '#caption'), /^Acute: O is inside\. Right: O is at the right-angle corner\. Obtuse: O is outside/);
  assert.equal(await at('equilateral'), 'exploring');
  await dragWorld(page, [2, 2.4], [-0.45, 4.0]);
  const r = await rows(page);
  assert.deepEqual([r.AB, r.BC, r.CA], ['7.00', '7.00', '7.00']);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /four centers land on one single point/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before each trick, words defined, theorems named, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['stick', 'segment-cg', 'board', 'board-guess', 'not-circum', 'not-in', 'median-word', 'three-medians', 'concurrent-guess', 'ceva-idea', 'ceva-do',
    'centroid-word', 'medians-card', 'board-resolved', 'drag-centroid', 'alt-recall', 'alt-guess', 'alt-need', 'alt-idea', 'alt-misses', 'big-triangle', 'parallelograms', 'midpoint-b',
    'perp', 'all-three', 'orthocenter', 'alt-card', 'your-turn', 'your-turn-why', 'your-turn-trap', 'drag-ortho', 'equilateral', 'equilateral-why', 'equilateral-roles', 'equilateral-angle',
    'four-centers', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back, so no confession');
  assert.doesNotMatch(all, /The plan:/);
  for (const [id, w] of [['segment-cg', 'center of gravity'], ['median-word', 'median'], ['centroid-word', 'centroid'], ['alt-recall', 'altitude'], ['orthocenter', 'orthocenter']]) assert.ok(g[id].learn.includes(`*${w}*`), `${id} defines ${w}`);
  assert.match(g['three-medians'].learn, /three medians/);
  assert.match(g['ceva-idea'].learn, /\?$/, 'the idea is posed as a question');
  assert.match(g['alt-need'].learn, /Nothing tells us those\.$/, 'the need is stated before the trick');
  assert.match(g['alt-idea'].learn, /\?$/, 'the idea is posed as a question');
  assert.match(g['alt-misses'].learn, /misses its midpoint\. We need a new triangle\.$/, 'why △ABC’s own perpendicular bisectors will not do, before the construction');
  assert.match(g['big-triangle'].learn, /^Each altitude passes through its corner, so make each corner the middle of a new side/, 'the reason comes before the construction');
  for (const [id, name] of [['ceva-idea', 'Ceva’s Theorem'], ['board-resolved', 'Archimedes'], ['medians-card', 'Medians Theorem'], ['midpoint-b', 'Parallelogram Sides Property'],
    ['perp', 'Perpendicular to Parallels Property'], ['all-three', 'Perpendicular Bisectors Corollary'], ['alt-card', 'Altitudes Theorem'],
    ['equilateral-why', 'Equidistant Points Theorem'], ['equilateral-angle', 'S.S.S.']]) assert.ok(g[id].learn.includes(name), `${id} names ${name}`);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['board-guess', /centroid|median/i], ['concurrent-guess', /always|concurrent/i], ['alt-guess', /always|concurrent/i], ['alt-idea', /perpendicular bisector/i], ['your-turn', /at Q\b|right-angle corner/i]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('board-resolved'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /A median joins a corner to the midpoint of the side across from it/);
  assert.match(t, /The medians always meet, at the centroid: the balance point, always inside/);
  assert.match(t, /The lines of the altitudes always meet, at the orthocenter: inside, at a corner, or outside/);
  assert.match(t, /In an equilateral triangle all four centers are one point/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
