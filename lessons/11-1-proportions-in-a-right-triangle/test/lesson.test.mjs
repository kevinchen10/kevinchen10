import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from '../../shared/test/helpers.mjs';
const FIG = createRequire(import.meta.url)('../src/figures.js');

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = join(here, '..', 'shared');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the quote is looked up by folder name; "../shared/src/ch6.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch11l1-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '11-1-proportions-in-a-right-triangle');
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function keys(page, sel, key, n) {
  await page.locator(sel).first().focus();
  for (let i = 0; i < n; i++) await page.keyboard.press(key);
  await page.waitForTimeout(150);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); }
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(150);
}
const RAD = Math.PI / 180;
// corner C rides the half circle on AB: center (0, −1.5), radius 4; theta 70 is home (∡A = 35°)
const onC = (deg) => [4 * Math.cos(deg * RAD), -1.5 + 4 * Math.sin(deg * RAD)];
async function explore(page, id) {
  if (id === 'drag-angles') { await dragWorld(page, onC(70), onC(50)); await dragWorld(page, onC(50), onC(130)); await dragWorld(page, onC(130), onC(90)); return; }
  if (id === 'drag-mean') { await dragWorld(page, onC(70), onC(40)); await dragWorld(page, onC(40), onC(120)); return; }
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'far-guess': ['f32', 'f10'], 'shape-guess': ['both', 'neither'], 'ratio-guess': ['hy', 'yh'], 'leg-guess': ['by', 'bx'], 'your-turn': ['x18', 'x25'] };
const TAP = {};
async function answer(page, id, wrong) {
  if (TAP[id]) return tapWorld(page, TAP[id][wrong ? 1 : 0]);
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}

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
  assert.equal(beats[1].id, 'square-tool');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Proportions in a Right Triangle');
  assert.equal(await page.title(), 'Proportions in a Right Triangle');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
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
          if (wrong) continue;
          await explore(page, id);
          assert.equal(await nextLocked(page), false, `${id}: Continue unlocks after the explore`);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['shape-guess', 'one', /^△CBD matches too\./], ['shape-guess', 'neither', /^Both match, though they’re flipped over\./],
    ['ratio-guess', 'yh', /^That turns one ratio upside down\. Keep △CBD on top in both/], ['ratio-guess', 'xy', /^x and y aren’t a matching pair\. Pair x with h, and h with y/],
    ['leg-guess', 'bx', /^x lies under the other leg\. Leg b’s own projection, the piece right under it, is y/], ['leg-guess', 'bh', /^h sits across from one arc in △ACD, so it matches the other leg/],
    ['your-turn', 'x32', /^3\.2 cm is the other piece, the projection of the 4-cm leg\./]];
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

test('your turn: the tempting 2.5 cm gets its own explanation and a red cross; 1.8 cm gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="x25"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /^2\.5 cm would put D in the middle of AB\. It isn’t there: 32\s?=\s?5x, so x = 1\.8\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  // the next beat says why the middle is wrong
  await goTo(page, i + 1); await settle(page);
  assert.match(await text(page, '#caption'), /^Why not 2\.5\? By a2\s?=\s?c\s?x, each piece is its leg² ÷ 5: 9 ÷ 5 and 16 ÷ 5\. Equal only if the legs are equal, so D sits nearer B\./);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="x18"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^1\.8 cm\. The 3-cm leg is the mean of the hypotenuse and its projection: 32\s?=\s?5x, so x = 9 ÷ 5 = 1\.8\./);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the held guess: the far-mark pick waits, until the to-scale reveal judges it', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'far-guess');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="f10"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box until the end of the lesson\./);
  await goTo(page, await idx(page, 'guess-back')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^10 feet adds the post to the near piece\. The rule multiplies: 8\s?[·⋅]\s?8\s?=\s?2\s?[·⋅]\s?32, so the far mark is 32 feet away\./);
  assert.match(await screen(page), /32 ft/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the lesson\'s numbers: an 8-ft post, 2 ft, 32 ft; AB = 8 with ∡A = 35°; the 3-4-5 cm triangle gives 1.8, 3.2 and 2.4 cm', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const H = FIG.HOOK, len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]), r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
  assert.deepEqual([len(H.D, H.C), len(H.D, H.B), len(H.D, H.A)], [8, 2, 32]);
  const g = FIG.gen(), c = FIG.cut(g.A, g.B, g.C);
  assert.deepEqual([r(c.c), r(FIG.angle(g.A, g.B, g.C), 6)], [8, 35]);
  assert.equal(r(c.h ** 2, 9), r(c.x * c.y, 9));
  const Y = FIG.YT;
  assert.deepEqual([len(Y.B, Y.C), len(Y.A, Y.C), len(Y.A, Y.B), len(Y.B, Y.D), len(Y.C, Y.D)].map((v) => r(v / Y.cm)), [3, 4, 5, 1.8, 2.4]);
  // on screen
  await goTo(page, await idx(page, 'old-book')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /8 ft/);
  await goTo(page, await idx(page, 'near-mark')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /2 ft/);
  await goTo(page, await idx(page, 'your-turn-h')); await settle(page); await page.waitForTimeout(300);
  let t = await screen(page);
  assert.match(t, /1\.8/); assert.match(t, /3\.2/); assert.match(t, /2\.4/);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /64\s*÷\s*2\s*=\s*32/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explores: Continue stays locked until C has made three new shapes (angles) and two new shapes (h² = xy)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-angles')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, onC(70), onC(50));
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, onC(50), onC(70));
  assert.equal(await nextLocked(page), true, 'going back home is not a new shape');
  await dragWorld(page, onC(70), onC(130));
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, onC(130), onC(90));
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^∡BCD always equals ∡A, and ∡ACD always equals ∡B, whatever the shape\./);
  await goTo(page, await idx(page, 'drag-mean')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, onC(70), onC(40));
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, onC(40), onC(120));
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Always equal: wherever C goes, h2 matches the product of the two pieces\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, the angles before the similarity, names and words defined, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('far-mark', 'far-guess'); before('far-guess', 'resolve'); before('resolve', 'guess-back');
  before('general', 'letters'); before('letters', 'need'); before('pieces', 'shape-guess'); before('shape-guess', 'pull-apart');
  before('pull-apart', 'drag-angles'); before('drag-angles', 'angles-why'); before('angles-why', 'angles-equal'); before('angles-equal', 'angles-bcd'); before('angles-bcd', 'aa'); before('aa', 'theorem'); before('theorem', 'order');
  before('small-pair', 'ratio-guess'); before('ratio-guess', 'mean'); before('mean', 'h-squared'); before('h-squared', 'drag-mean');
  before('shadow-light', 'projection'); before('projection', 'big-pair'); before('big-pair', 'leg-guess'); before('leg-guess', 'leg-mean');
  before('leg-mean', 'your-turn'); before('your-turn', 'resolve');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  assert.ok(!ids.some((id) => g[id].learn && g[id].learn.includes('I have to confess')), 'this lesson takes nothing back');
  for (const s of ['Hypotenuse Altitude Theorem', 'Altitude Mean Corollary', 'Leg Mean Corollary', 'A.A. Similarity Theorem', 'Third Triangle Similarity Corollary', 'Means-Extremes Property']) assert.ok(all.includes(s), `names ${s}`);
  assert.ok(g.general.learn.includes('*altitude to the hypotenuse*'));
  assert.ok(g.projection.learn.includes('*projection*'));
  assert.match(g.mean.learn, /geometric mean between \$x\$ and \$y\$/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['far-guess', /\b32\b/], ['shape-guess', /similar|same shape/i], ['ratio-guess', /\\tfrac\{h\}\{y\}/], ['leg-guess', /\\tfrac\{b\}\{y\}/], ['your-turn', /1\.8/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 3), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('guess-back'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /The altitude to the hypotenuse cuts a right triangle into two smaller ones, and all three are similar\./);
  assert.match(t, /Altitude Mean Corollary:/); assert.match(t, /Leg Mean Corollary:/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
