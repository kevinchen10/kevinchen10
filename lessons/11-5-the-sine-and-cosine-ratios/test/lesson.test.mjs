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
const base = mkdtempSync(join(tmpdir(), 'ch11l5-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '11-5-the-sine-and-cosine-ratios');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 34;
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
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u200b/g, '').replace(/\s+/g, ' ').trim(); }, sel);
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
// the explores: the kite's corner B rides the 35° line (L units of string, start 10 = 500 ft); B turns about A (−4, −2) on a
// circle of radius 6 (start 35°)
const RAD = Math.PI / 180;
const KB = (L) => [L * Math.cos(35 * RAD), L * Math.sin(35 * RAD)];
const P = (deg) => [-4 + 6 * Math.cos(deg * RAD), -2 + 6 * Math.sin(deg * RAD)];
const DRAGS = {
  'drag-length': [[KB(10), KB(4)], [KB(4), KB(12)], [KB(12), KB(7)]],
  'drag-angle': [[P(35), P(15)], [P(15), P(75)], [P(75), P(45)]],
};
async function explore(page, id) {
  if (!DRAGS[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of DRAGS[id]) await dragWorld(page, a, b);
}
const OPT = { 'height-guess': ['k290', 'k410'], 'idea-guess': ['same', 'up'], 'sine-guess': ['gm_am', 'ag_am'], 'sin-cos-link': ['equal', 'sum1'],
  'exact-45': ['r2', 'one'], 'backward-guess': ['a22', 'a68'], 'which-ratio': ['tan', 'sin'], 'your-turn': ['f73', 'f9'] };
async function answer(page, id, wrong) {
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
// the readout's rows as read on screen
const labelsText = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u200b/g, '').replace(/\s+/g, ' ').trim(); }));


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
  assert.equal(beats[1].id, 'kite');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Sine and Cosine Ratios');
  assert.equal(await page.title(), 'The Sine and Cosine Ratios');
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


test('every other wrong pick has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['idea-guess', 'up', /^The height grows, but the string grows in step with it\./],
    ['idea-guess', 'down', /^The triangles with a 35\s*∘\s*angle are all similar/],
    ['sine-guess', 'ag_am', /^AG touches ∠\s*A\s*, so it is the adjacent leg\. The sine uses the opposite leg/],
    ['sine-guess', 'gm_ag', /^That is opposite over adjacent, the tangent\./],
    ['sin-cos-link', 'bigger', /^Both are BC ÷ AB, the same fraction/],
    ['sin-cos-link', 'sum1', /^Both are BC ÷ AB, so they are equal, not two parts that add up to 1\./],
    ['exact-45', 'half', /would need a hypotenuse of 2\./],
    ['exact-45', 'one', /^1 is tan\s*45\s*∘\s*, leg over leg\./],
    ['backward-guess', 'a68', /^0\.927 is sin\s*68\s*∘\s*, in the sine column\./],
    ['backward-guess', 'a43', /^43° is too big: at 35\s*∘\s*the cosine was already down to 0\.819\./],
    ['which-ratio', 'sin', /^The sine needs the hypotenuse, the line of sight, which we don’t know\./],
    ['which-ratio', 'cos', /^The cosine needs the hypotenuse, which we don’t know\./],
    ['your-turn', 'f69', /^69 feet is the ground the crow passes over, from the tangent\./]];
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

test('your turn: the tempting 9 ft gets its own explanation and a red cross; about 73 ft gets a check; then why, and the working', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await screen(page), /25 ft/);
  const row = (await labelsText(page)).join(' | ');
  for (const v of ['0.342', '0.940', '0.364']) assert.ok(row.includes(v), `the table shows ${v} at 20°: ${row}`);
  await page.locator('[data-opt="f9"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^9 feet multiplies 25 by sin\s*20\s*∘\s*, which makes the flight shorter than the branch is high\. The flight is the hypotenuse: about 73 feet\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  // the next beat explains why not 9: the flight is the hypotenuse, longer than the 25-foot leg; a gray 9 ft bar beside it
  await goTo(page, i + 1); await settle(page); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'your-turn-why');
  assert.match(await text(page, '#caption'), /^Why not 9\? The flight is the hypotenuse, the longest side, so it must be longer than the 25-foot leg\./);
  assert.ok((await labelsText(page)).includes('9 ft'), 'the gray 9 ft bar is labeled');
  await goTo(page, i + 2); await settle(page); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'your-turn-solve');
  let t = await labelsText(page);
  assert.ok(t.some((s) => /^x\s*=\s*sin\s*20\s*∘\s*25/.test(s)), `x = 25/sin 20° on screen: ${t}`);
  await goTo(page, i + 3); await settle(page); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'your-turn-divide');
  t = await labelsText(page);
  assert.ok(t.some((s) => /^x\s*≈\s*0\.342\s*25$/.test(s)), `x ≈ 25/0.342 on screen: ${t}`);
  assert.ok(t.some((s) => /^≈\s*73$/.test(s)), `≈ 73 on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*73\s*ft/.test(s)), 'the flight is labeled about 73 ft');
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="f73"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, about 73 feet\. The 25 feet is opposite the angle and the flight is the hypotenuse/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
  // on a phone one gray line gives the same three values instead of the table
  const c = await open(PHONE, '?mode=learn');
  await goTo(c.page, i); await settle(c.page);
  assert.ok((await labelsText(c.page)).includes('At 20°: sin 0.342, cos 0.940, tan 0.364'), 'the gray line of values at 20°');
  assert.deepEqual(c.errors, []);
  await c.ctx.close();
});

test('the held guess: the kite pick waits until the resolve: h = 500 sin 35°, about 287 feet; then the ground, about 410 feet', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'height-guess')); await settle(page);
  await page.locator('[data-opt="k410"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box until the end of the lesson\./);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^410 feet is how far the kite is across the ground, not how high\. The height is opposite 35\s*∘\s*: 287 feet\.$/);
  let t = await labelsText(page);
  assert.ok(t.some((s) => /^h\s*=\s*500\s*sin\s*35/.test(s)), `h = 500 sin 35° on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*500\s*⋅\s*0\.574\s*=\s*287/.test(s)), `≈ 500 · 0.574 = 287 on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*287\s*ft/.test(s)), 'the height is labeled about 287 ft');
  assert.ok(await page.evaluate(() => document.querySelector('[data-opt="k410"]') !== null));
  await goTo(page, await idx(page, 'resolve-cos')); await settle(page); await page.waitForTimeout(300);
  t = await labelsText(page);
  assert.ok(t.some((s) => /^d\s*=\s*500\s*cos\s*35/.test(s)), `d = 500 cos 35° on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*500\s*⋅\s*0\.819\s*≈\s*410/.test(s)), `≈ 500 · 0.819 ≈ 410 on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*410\s*ft/.test(s)), 'the ground is labeled about 410 ft');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the lesson’s numbers and moving equations: sin and cos of A and B, sin A = cos B, exact values, the table both ways, the totem pole', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return (await labelsText(page)).join(' | '); };
  let t = await at('cos-b');
  assert.match(t, /sin\s*A\s*=\s*AB\s*BC/); assert.match(t, /sin\s*B\s*=\s*AB\s*AC/); assert.match(t, /cos\s*A\s*=\s*AB\s*AC/); assert.match(t, /cos\s*B\s*=\s*AB\s*BC/);
  await page.locator('[data-opt="equal"]').count();
  t = await at('sin-cos-link');
  await page.locator('[data-opt="equal"]').click();
  await finishGuess(page);
  t = (await labelsText(page)).join(' | ');
  assert.match(t, /sin\s*A\s*=\s*cos\s*B/);
  t = await at('exact-30');
  assert.match(t, /sin\s*30\s*∘\s*=\s*cos\s*60\s*∘\s*=\s*2\s*1/);
  t = await at('exact-60');
  assert.match(t, /sin\s*60\s*∘\s*=\s*cos\s*30\s*∘\s*=\s*2\s*\S?\s*3/); assert.match(t, /≈\s*0\.866/);
  t = await at('table');
  assert.match(t, /0\.574/); assert.match(t, /0\.819/); assert.match(t, /0\.700/);
  t = await at('backward');
  assert.match(t, /sin\s*A\s*=\s*0\.755/); assert.match(t, /∡\s*A\s*≈\s*49\s*∘/);
  t = await at('totem-solve');
  assert.match(t, /h\s*=\s*100\s*tan\s*39/);
  t = await at('totem-value');
  assert.match(t, /h\s*≈\s*100\s*⋅\s*0\.810/); assert.match(t, /(^|\| )=\s*81( \||$)/); assert.match(t, /≈\s*81\s*ft/);
  // the table's own values, computed the way the table does
  const CH11 = createRequire(import.meta.url)('../../shared/src/ch11.js');
  assert.deepEqual([CH11.ratio('sin', 35), CH11.ratio('cos', 35), CH11.ratio('tan', 39), CH11.ratio('sin', 20), CH11.ratio('tan', 20)], [0.574, 0.819, 0.81, 0.342, 0.364]);
  assert.equal(CH11.angleFor('sin', 0.755), 49); assert.equal(CH11.angleFor('cos', 0.927), 22); assert.equal(CH11.ratio('sin', 68), 0.927);
  const N = FIG.N, r = (v) => Math.round(v);
  assert.deepEqual([r(N.kite.h), r(N.kite.d), r(N.totem.h), r(N.crow.flight), r(N.crow.times), r(N.crow.run)], [287, 410, 81, 73, 9, 69]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explores: Continue stays locked until three new string lengths, and until three angles with one under 20° and one over 70°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-length')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, KB(10), KB(4));
  assert.equal(await nextLocked(page), true);
  let t = await labelsText(page);
  assert.ok(t.some((s) => /height\s*÷\s*string\s*=\s*0\.574/.test(s)), `height ÷ string = 0.574: ${t}`);
  assert.ok(t.some((s) => /ground\s*÷\s*string\s*=\s*0\.819/.test(s)), `ground ÷ string = 0.819: ${t}`);
  assert.ok(t.some((s) => /^string\s*=\s*200\s*ft/.test(s)), `200 ft of string: ${t}`);
  await dragWorld(page, KB(4), KB(10));
  assert.equal(await nextLocked(page), true, 'going back to 500 ft is not a new length');
  await dragWorld(page, KB(10), KB(12));
  t = await labelsText(page);
  assert.ok(t.some((s) => /height\s*÷\s*string\s*=\s*0\.574/.test(s)), 'still 0.574 at 600 ft');
  await dragWorld(page, KB(12), KB(7));
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Height ÷ string stays about 0\.574, and ground ÷ string about 0\.819/);
  await goTo(page, await idx(page, 'drag-angle')); assert.equal(await settle(page), 'exploring');
  await dragWorld(page, P(35), P(30));
  await dragWorld(page, P(30), P(40));
  await dragWorld(page, P(40), P(15));
  assert.equal(await nextLocked(page), true, 'no angle over 70° yet');
  assert.match(await screen(page), /now try one over 70°/);
  await dragWorld(page, P(15), P(80));
  t = await labelsText(page);
  assert.ok(t.some((s) => /sin\s*A\s*=\s*0\.985/.test(s)), `sin 80° = 0.985: ${t}`);
  assert.ok(t.some((s) => /cos\s*A\s*=\s*0\.174/.test(s)), `cos 80° = 0.174: ${t}`);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^As ∡\s*A grows, the sine grows and the cosine shrinks\. Both stay below 1/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, the need before the idea, names before the guesses, a takeaway before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('kite-triangle', 'height-guess'); before('height-guess', 'need'); before('need', 'idea-guess'); before('idea-guess', 'drag-length');
  before('drag-length', 'why-same'); before('roles', 'sine-def'); before('sine-def', 'sine-guess'); before('cos-b', 'sin-cos-link');
  before('exact-45', 'drag-angle'); before('drag-angle', 'table'); before('table', 'backward'); before('backward', 'backward-guess');
  before('which-ratio', 'totem-solve'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'your-turn-solve'); before('your-turn-solve', 'resolve');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  assert.ok(ids.every((id) => !(g[id].learn || '').includes('I have to confess')), 'nothing is taken back, so no confession');
  for (const s of ['A.A.', '*sine*', '*cosine*', '*trigonometric ratios*', 'complementary']) assert.ok(all.includes(s), `names ${s}`);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['height-guess', /287|290/], ['idea-guess', /stays|same/i], ['sine-guess', /GM/], ['sin-cos-link', /equal/i], ['exact-45', /0\.707|\\sqrt\{2\}\}/],
    ['backward-guess', /22/], ['which-ratio', /tangent/i], ['your-turn', /73/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('resolve-cos'));
  assert.equal(ids[i + 1], 'teaser'); assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /Each depends only on the angle/); assert.match(t, /Choose the ratio whose two sides are the one you know and the one you want\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});
