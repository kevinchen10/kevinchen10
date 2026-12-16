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
const base = mkdtempSync(join(tmpdir(), 'ch11l4-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '11-4-the-tangent-ratio');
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
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u2060/g, '').replace(/\u200b/g, '').replace(/\s+/g, ' ').trim(); }, sel);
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
// the explores: C rides the ground line (start 8); B turns about A (−3, −2) on a circle of radius 5 (start 35°)
const P = (deg) => [-3 + 5 * Math.cos(deg * Math.PI / 180), -2 + 5 * Math.sin(deg * Math.PI / 180)];
const DRAGS = {
  'drag-size': [[[8, 0], [5, 0]], [[5, 0], [11, 0]], [[11, 0], [14, 0]]],
  'drag-angle': [[P(35), P(30)], [P(30), P(60)], [P(60), P(15)]],
};
async function explore(page, id) {
  if (!DRAGS[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of DRAGS[id]) await dragWorld(page, a, b);
}
const OPT = { 'length-guess': ['l52', 'l14'], 'idea-guess': ['yes', 'no'], tan45: ['one', 'root2'], 'shadow-guess': ['ox', 'xo'], 'palm-guess': ['a35', 'a70'], 'your-turn': ['h32', 'h40'] };
const LEGS = { 'roles-guess': [[-1, -1.5], [2, 0.6]] };
async function answer(page, id, wrong) {
  if (LEGS[id]) return tapWorld(page, LEGS[id][wrong ? 1 : 0]);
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
  assert.equal(beats[1].id, 'train-collision');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Tangent Ratio');
  assert.equal(await page.title(), 'The Tangent Ratio');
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
  const cases = [['idea-guess', 'same', /^Size doesn’t matter\. Two pairs of equal angles/],
    ['idea-guess', 'no', /^They always are: the right angles match and the 35\s*∘\s*angles match\. Two pairs of equal angles make them similar by A\.A\./],
    ['tan45', 'half', /^The two legs are equal, so their ratio is 1, not 0\.5/],
    ['tan45', 'root2', /compares the hypotenuse with a leg\. The tangent compares the two legs/],
    ['shadow-guess', 'xo', /^That puts the adjacent leg on top\. The tangent is opposite over adjacent/],
    ['shadow-guess', 'mul', /^That would fit if the shadow were opposite the angle\. It is adjacent/],
    ['palm-guess', 'a70', /^0\.700 is the tangent, not the angle\./],
    ['palm-guess', 'a55', /^55° is the angle at the treetop\./],
    ['your-turn', 'h448', /^448 m divides by tan\s*15\s*∘\s*\. Here the unknown is on top/]];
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
    // the leg guess: BC touches the pink angle
    await goTo(page, await idx(page, 'roles-guess')); await settle(page);
    await tapWorld(page, [2, 0.6]);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), /^BC touches ∠\s*B\s*, so it is adjacent to it\. The leg across the triangle from ∠\s*B\s*is AC\./);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting 40 m gets its own explanation and a red cross; about 32 m gets a check; then the working', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await screen(page), /120 m/);
  await page.locator('[data-opt="h40"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^40 m treats 15\s*∘\s*as a third of 45°, but tangents don’t grow in step with angles: rise = 120\s*⋅\s*0\.268\s*, about 32 m\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  // the next beat explains why not 40 with the table: tan 45° = 1; the gray guess tan 15° =? a third of tan 45° ≈ 0.333 is struck, tan 15° is 0.268
  await goTo(page, i + 1); await settle(page); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'your-turn-why');
  assert.match(await text(page, '#caption'), /^Why not 40\? At 45\s*∘\s*the rise would be all 120 m \(tan\s*45\s*∘\s*=\s*1\s*\)\. But a third of the angle isn’t a third of the tangent: 0\.268, not 0\.333\./);
  let t = await labelsText(page);
  assert.ok(t.some((s) => /^tan\s*15\s*∘.*3\s*1\s*tan\s*45\s*∘\s*≈\s*0\.333/.test(s)), `the guess tan 15° =? a third of tan 45° on screen: ${t}`);
  assert.ok(t.some((s) => /^tan\s*15\s*∘\s*≈\s*0\.268/.test(s)), `tan 15° ≈ 0.268 on screen: ${t}`);
  assert.ok(t.filter((x) => x === '0.268').length >= 1, `the table ends on tan 15°: ${t}`);
  await goTo(page, i + 2); await settle(page); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'your-turn-solve');
  t = await labelsText(page);
  assert.ok(t.some((s) => /^h\s*=\s*120\s*⋅\s*tan\s*15/.test(s)), `h = 120 · tan 15° on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*120\s*⋅\s*0\.268\s*≈\s*32/.test(s)), `≈ 120 · 0.268 ≈ 32 on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*32\s*m/.test(s)), 'the rise is labeled about 32 m');
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="h32"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, about 32 m\. The rise is opposite 15/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the held guess: the end-car pick waits, until the resolve judges it: 14/x, x = 14/tan 15°, about 52 feet', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'length-guess')); await settle(page);
  await page.locator('[data-opt="l14"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box until the end of the lesson\./);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^14 feet would be a 45° ramp, where the legs are equal\. At 15\s*∘\s*the car must be about 52 feet long\.$/);
  const t = await labelsText(page);
  assert.ok(t.some((s) => /^x\s*=\s*tan\s*15\s*∘\s*14/.test(s)), `x = 14/tan 15° on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*0\.268\s*14\s*≈\s*52/.test(s)), `≈ 14/0.268 ≈ 52 on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*52\s*ft/.test(s)), 'the car is labeled about 52 ft');
  assert.ok(await page.evaluate(() => document.querySelector('[data-opt="l14"]') !== null));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the lesson’s numbers and moving equations: 0.700, tan B, 1/√3, √3, 0.839 and 83, 0.156 and 9°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return (await labelsText(page)).join(' | '); };
  let t = await at('swap');
  assert.match(t, /AC\s*BC\s*=\s*DF\s*EF/);
  t = await at('same-ratio');
  assert.match(t, /4\s*2\.80\s*=\s*0\.700/); assert.match(t, /6\s*4\.20\s*=\s*0\.700/);
  t = await at('tan-b');
  assert.match(t, /tan\s*B\s*=\s*BC\s*AC/);
  t = await at('tan30');
  assert.match(t, /tan\s*30\s*∘\s*=\s*3\s*\S?\s*1/); assert.match(t, /≈\s*0\.577/);
  t = await at('tan60');
  assert.match(t, /tan\s*60\s*∘\s*=\s*\S?\s*3/); assert.match(t, /≈\s*1\.732/);
  t = await at('table');
  assert.match(t, /89\s*∘/); assert.match(t, /57\.290/);
  t = await at('shadow-divide');
  assert.match(t, /x\s*≈\s*0\.839\s*70/); assert.match(t, /≈\s*83/); assert.match(t, /≈\s*83\s*in/);
  t = await at('backward');
  assert.match(t, /tan\s*A\s*=\s*0\.700/); assert.match(t, /≈\s*35\s*∘/); assert.match(t, /0\.700/);
  // the angle the equations call A is labeled A at the shadow’s tip
  assert.match(t, /(^|\| )A( \||$)/);
  // the figure's own numbers
  const N = FIG.N, r = (v) => Math.round(v);
  assert.deepEqual([r(N.car.len), r(N.car.at45), r(N.car.at30), r(N.shadow.x), r(N.street.rise), r(N.street.divided)], [52, 14, 24, 83, 32, 448]);
  assert.equal(FIG.tan3(15), 0.268); assert.equal(FIG.tan3(40), 0.839); assert.equal(FIG.tan3(35), 0.700); assert.equal(FIG.tan3(34), 0.675); assert.equal(FIG.tan3(36), 0.727);
  assert.equal(Math.round(N.palm.t * 1000) / 1000, 0.700);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explores: Continue stays locked until three new lengths, and until three angles with one over 45°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-size')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [8, 0], [5, 0]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [5, 0], [8, 0]);
  assert.equal(await nextLocked(page), true, 'going back to the start is not a new length');
  let t = await labelsText(page);
  assert.ok(t.some((s) => /BC\s*÷\s*AC\s*=\s*0\.268/.test(s)), `BC ÷ AC = 0.268: ${t}`);
  await dragWorld(page, [8, 0], [11, 0]);
  t = await labelsText(page);
  assert.ok(t.some((s) => /BC\s*÷\s*AC\s*=\s*0\.268/.test(s)), 'still 0.268 at 44 ft');
  assert.ok(t.some((s) => /^AC\s*=\s*44\s*ft/.test(s)), `the car reads 44 ft: ${t}`);
  await dragWorld(page, [11, 0], [14, 0]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^The legs change, but BC\s*÷\s*AC stays about 0\.268\./);
  await goTo(page, await idx(page, 'drag-angle')); assert.equal(await settle(page), 'exploring');
  await dragWorld(page, P(35), P(30));
  await dragWorld(page, P(30), P(20));
  await dragWorld(page, P(20), P(10));
  assert.equal(await nextLocked(page), true, 'three angles under 45° are not enough');
  assert.match(await screen(page), /now try one over 45°/);
  await dragWorld(page, P(10), P(60));
  t = await labelsText(page);
  assert.ok(t.some((s) => /tan\s*A\s*=\s*1\.732/.test(s)), `tan 60° = 1.732: ${t}`);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^A bigger angle has a bigger tangent\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, the need before the idea, special angles before the live angle and the table', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('end-car-triangle', 'length-guess'); before('length-guess', 'need'); before('need', 'idea-guess'); before('idea-guess', 'two-triangles');
  before('two-triangles', 'swap'); before('swap', 'same-ratio'); before('same-ratio', 'drag-size'); before('opposite-adjacent', 'roles-guess');
  before('roles-guess', 'tangent-def'); before('tangent-def', 'tan-b'); before('tan45', 'tan30'); before('tan60', 'drag-angle'); before('drag-angle', 'table');
  before('elevation', 'shadow-guess'); before('shadow-guess', 'shadow-solve'); before('palm-guess', 'backward');
  before('your-turn', 'your-turn-why'); before('your-turn-why', 'your-turn-solve'); before('your-turn-solve', 'resolve');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  // the one guess made on the figure says, in the narration too, what to tap
  assert.match(g['roles-guess'].learn, /Tap that leg on the triangle\./);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  // nothing is taken back, so no confession
  assert.ok(ids.every((id) => !(g[id].learn || '').includes('I have to confess')));
  for (const s of ['A.A. Similarity Theorem', '*opposite*', '*adjacent*', '*tangent*', '*trigonometry*', '*angle of elevation*']) assert.ok(all.includes(s), `names ${s}`);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['length-guess', /52/], ['idea-guess', /similar/i], ['tan45', /= 1\b|is 1\b/], ['shadow-guess', /70\}\{x\}|70\/x/], ['palm-guess', /35°|35\^/], ['your-turn', /32/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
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
  assert.match(t, /opposite leg/); assert.match(t, /adjacent leg/);
  assert.match(t, /It depends only on the angle, not on the triangle’s size\./);
  assert.match(t, /Know one leg and an angle\? The tangent finds the other leg/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
