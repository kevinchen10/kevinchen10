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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch8l4-')), '08-4-rotations'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 32;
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
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); await page.waitForTimeout(150); }
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(200);
}
const EXPLORE = {
  'turn-tracing': [[[1.888, 2.331], [-2.298, 1.928]], [[-2.298, 1.928], [-1.888, -2.331]]],
  'turn-mirror': [[[2.8, 4.85], [4.29, 3.6]], [[4.5, -1], [3.5, -1.5]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { 'which-move': ['turn', 'fold'], crossing: ['turn', 'slide'], 'guess-angle': ['a120', 'a60'], 'your-turn': ['a180', 'a90'] };
async function answer(page, id, wrong) {
  if (id === 'pin-guess') return tapWorld(page, wrong ? [0, 2.4] : [0, 0]);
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
  assert.equal(beats[1].id, 'tortoises');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Rotations');
  assert.equal(await page.title(), 'Rotations');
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
  const cases = [['which-move', 'fold', /^Folded over the horizontal line between them, it turns upside down but still faces right/], ['which-move', 'slide', /^A slide keeps it right side up/],
    ['crossing', 'slide', /^Parallel mirrors make a slide, but these cross/], ['crossing', 'one', /^One reflection would leave it flipped over/],
    ['guess-angle', 'a60', /^Tempting, but two copies of the 60° angle x fit inside ∡APG/], ['guess-angle', 'dep', /^A fair worry\. Here ∡APG is 120°, twice 60°/],
    ['your-turn', 'a90', /^90° is the angle between the mirrors, not the turn/], ['your-turn', 'a45', /^The turn is not half the angle between the mirrors but twice it/]];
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

test('pin-guess: halfway between is right; the tortoise\'s own middle and a far spot each get their own caption', async () => {
  const cases = [[[0, 0], /^Yes, halfway between the tortoises/, true], [[0.2, 2.2], /^Turned about its own middle, the tortoise only spins in place/, false],
    [[3, -3], /^Turned about that pin, the tracing misses/, false]];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const i = await idx(page, 'pin-guess');
    for (const [p, re, ok] of cases) {
      await goTo(page, i); assert.equal(await settle(page), 'asking');
      assert.equal(await nextLocked(page), true);
      await tapWorld(page, p);
      await finishGuess(page);
      assert.match(await text(page, '#caption'), re);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2));
      assert.equal(await page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.getElementById('stage').innerHTML)), ok, 'a check only beside a right pick');
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting 90° gets its own explanation and a red cross; 180° gets a check and a 180° arc', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. Here ℓ₁ ⊥ ℓ₂\. Segment NO is reflected through ℓ₁, then ℓ₂, to N′O′\. What is this rotation’s magnitude\?/);
  await page.locator('[data-opt="a90"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /90° is the angle between the mirrors, not the turn\. The turn is twice that, 180°/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="a180"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 180°\. The mirrors meet at 90°, and the turn is twice that/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  assert.match(await text(b.page, '#labels'), /180∘/);
  assert.match(await text(b.page, '#labels'), /N′/);
  await b.ctx.close();
});

test('the lesson\'s numbers on screen: a 180° turn of the tortoise; x = 60° and ∡APG = 120°, then 40° and 80°; the steps to ∡APG = 2x', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/\s+/g, '');
  assert.equal(await at('turn-tracing'), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [1.888, 2.331], [-2.298, 1.928]);
  assert.match(await labels(), /89∘/);
  assert.equal(await nextLocked(page), true, 'a turn of 89° is not enough');
  await dragWorld(page, [-2.298, 1.928], [-1.888, -2.331]);
  assert.match(await labels(), /180∘/);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^It lands: half a full turn, 180°, about P/);
  assert.equal(await at('guess-angle'), 'asking');
  assert.match(await screen(page), /x = 60°/);
  await page.locator('[data-opt="a120"]').click();
  await finishGuess(page);
  assert.match(await screen(page), /∡APG = 120°/);
  assert.equal(await at('turn-mirror'), 'exploring');
  assert.match(await screen(page), /moved: 0 of 2/);
  await dragWorld(page, [2.8, 4.85], [4.29, 3.6]);
  assert.match(await screen(page), /x = 40° .*∡APG = 80° .*moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [4.5, -1], [3.5, -1.5]);
  assert.match(await screen(page), /x = 40° .*∡APG = 80° .*moved: 2 of 2/, 'moving the triangle keeps ∡APG = 2x');
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wherever they go, ∡APG stays exactly twice x/);
  await at('halves-2');
  assert.match(await labels(), /∡1=∡2/);
  assert.match(await labels(), /∡3=∡4/);
  await at('sum');
  assert.match(await labels(), /∡APG=∡1\+∡2\+∡3\+∡4/);
  await at('swap');
  assert.match(await labels(), /∡APG=∡2\+∡2\+∡3\+∡3/);
  await at('double');
  assert.match(await labels(), /∡APG=2\(∡2\+∡3\)/);
  await at('two-x');
  const l = await labels();
  assert.match(l, /∡2\+∡3=x/);
  assert.match(l, /∡APG=2x/);
  // x stays teal where it names the angle between the mirrors
  const xs = await page.evaluate(() => [...document.querySelectorAll('#labels .katex-html *')].filter((e) => !e.childElementCount && e.textContent === 'x').map((e) => getComputedStyle(e).color));
  assert.ok(xs.includes('rgb(92, 208, 179)'), `a teal x: ${xs.join(', ')}`);
  await at('order');
  assert.ok(((await labels()).match(/120∘/g) || []).length >= 2, 'both turns read 120°');
  await at('resolve');
  assert.match(await labels(), /2×90∘=180∘/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before the reason, words defined, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['tortoises', 'which-move', 'pinned', 'pin-guess', 'pin', 'turn-tracing', 'rotation-image', 'crossing', 'two-folds', 'definition', 'triangles',
    'same-angle', 'center-magnitude', 'circles', 'guess-angle', 'turn-mirror', 'why-need', 'why-idea', 'halves', 'halves-2', 'sum', 'swap', 'double', 'two-x',
    'isometry', 'order', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  for (const [id, re] of [['rotation-image', /\*rotation\*.*\*rotation image\*/], ['definition', /\*rotation\*.*composite of two reflections through \*intersecting\*/],
    ['center-magnitude', /\*center\*.*\*magnitude\*/], ['your-turn-why', /\*half-turn\*/]]) assert.match(g[id].learn, re, id);
  assert.match(g.pinned.learn, /pin/, 'what a pin does is shown before the pin is asked about');
  assert.match(g['why-need'].learn, /\?/);
  assert.match(g['why-idea'].ask, /^What does a reflection keep/, 'the idea is posed as a question');
  assert.match(g['why-idea'].learn, /ℓ₁ flips ray PA onto PD, and ℓ₂ flips PD onto PG/, 'the reason for the cuts comes with them');
  assert.match(g.halves.learn, /Isometry Angle Theorem/);
  assert.match(g.sum.learn, /Betweenness of Rays Theorem/);
  assert.match(g.isometry.learn, /isometry/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['which-move', /\bturn\b/i], ['pin-guess', /halfway|between the (two )?tortoises/i], ['crossing', /cross/], ['guess-angle', /120|twice|2x/],
    ['your-turn', /180|half-turn/]]) {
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
  assert.match(t, /rotation is the composite of two reflections through intersecting lines/);
  assert.match(t, /magnitude, the angle every point turns through, is twice x, the acute \(or right\) angle between the mirrors/);
  assert.match(t, /Every rotation is an isometry/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
