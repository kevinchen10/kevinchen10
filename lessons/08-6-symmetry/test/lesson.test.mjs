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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch8l6-')), '08-6-symmetry'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 31;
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
// the explores, as in check.config.mjs: C up to (0, 2.8) and B out to (3.4, −1.5); B of the parallelogram to (2.6, −1.2)
const EXPLORE = {
  'isosceles-drag': [[[0, 1.8], [0, 2.8]], [[2.5, -1.5], [3.4, -1.5]]],
  'parallelogram-drag': [[[1.5, -1.5], [2.6, -1.2]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { halves: ['diff', 'same'], segment: ['two', 'one'], parallelogram: ['none', 'diag'], 'pentagon-turn': ['a72', 'a108'],
  'kaleidoscope-lines': ['three', 'six'], 'your-turn': ['equi', 'iso'] };
const TAP = { isosceles: [[0, 0.6], [1.375, -1.005]], 'center-guess': [[0, 0], [1.2, 0]] };
const SORT = { 'letters-sort': [['vert', 'vert', 'horiz', 'horiz', 'turn', 'turn'], ['vert', 'vert', 'horiz', 'horiz', 'vert', 'turn']] };
// a bin is tapped near its top corner: on a phone the cards already in it cover its middle (and tapping one takes it back)
async function sortCards(page, bins) {
  for (const b of bins) { await page.locator(`[data-bin="${b}"]`).first().click({ position: { x: 8, y: 8 } }); await page.waitForTimeout(450); }
}
async function answer(page, id, wrong) {
  if (SORT[id]) return sortCards(page, SORT[id][wrong ? 1 : 0]);
  if (TAP[id]) return tapWorld(page, TAP[id][wrong ? 1 : 0]);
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
  assert.equal(beats[1].id, 'face');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Symmetry');
  assert.equal(await page.title(), 'Symmetry');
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
  const cases = [['halves', 'same', /^Look: the eyebrows, the part in the hair and the mouth differ/],
    ['segment', 'one', /^The perpendicular bisector, yes\. But also the line through A and B/], ['segment', 'inf', /^Only two lines work/],
    ['parallelogram', 'diag', /^Folded over AC, B lands far from D/], ['parallelogram', 'mid', /^Folded over that line, the slanted sides lean the wrong way/],
    ['pentagon-turn', 'a90', /^A quarter-turn suits a square/], ['pentagon-turn', 'a108', /^A 108° turn carries each corner past the next one, as the yellow copy shows/],
    ['kaleidoscope-lines', 'six', /^Lines through the faces fail: each face’s tufted ear would land on a bare ear/], ['kaleidoscope-lines', 'two', /^The two mirrors’ lines, yes, and one more/],
    ['your-turn', 'never', /^Turn an equilateral triangle 120° about its center/]];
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
    // the taps on the figure: the isosceles triangle's lines and the parallelogram's center
    for (const [id, p, re] of [['isosceles', [1.375, -1.005], /^It runs from a corner to the middle of the opposite side, but folded over it, A misses C/],
      ['isosceles', [-2.6, 1.8], /^Folded over that line, the triangle lands upside down above itself/],
      ['isosceles', [0, 0.6], /^Yes: the line through C and the midpoint M of AB/],
      ['center-guess', [1.2, 0], /^The point is O, where the diagonals cross/], ['center-guess', [0.1, -0.1], /^Yes, O, where the diagonals cross/]]) {
      await goTo(page, await idx(page, id)); await settle(page);
      await tapWorld(page, p);
      await finishGuess(page);
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${p}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('letters-sort: each misplaced letter gets its own reason', async () => {
  const cases = [[['vert', 'vert', 'horiz', 'horiz', 'vert', 'turn'], /^Fold N left to right and its slant goes the wrong way/],
    [['vert', 'vert', 'horiz', 'horiz', 'turn', 'horiz'], /^S fails both folds, but turned upside down it is still S/],
    [['horiz', 'vert', 'horiz', 'horiz', 'turn', 'turn'], /^Look again at M: only one of the three moves/],
    [['vert', 'vert', 'horiz', 'horiz', 'turn', 'turn'], /^Right\. M and U fold left to right, E and D fold top to bottom/]];
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const i = await idx(page, 'letters-sort');
  for (const [bins, re] of cases) {
    await goTo(page, i); assert.equal(await settle(page), 'asking');
    await sortCards(page, bins);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
    assert.ok((await lines(page, '#caption')) <= 3);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: “any isosceles one” gets its own explanation and a red cross; the right pick gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. Three triangles: scalene, isosceles, equilateral/);
  await page.locator('[data-opt="iso"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^An isosceles triangle has a line of symmetry, but no turn short of a full circle lands it on itself, unless it is equilateral/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="equi"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes: an equilateral triangle coincides with itself after a turn of 120° about its center/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers on screen: CA = CB through the drag, the parallelogram drag, the turns of 72°, 144°, 120°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/\s+/g, '');
  assert.equal(await at('isosceles-drag'), 'exploring');
  assert.match(await screen(page), /CA = 4\.14 CB = 4\.14 moved: 0 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0, 1.8], [0, 2.8]);
  assert.match(await screen(page), /CA = 4\.97 CB = 4\.97 moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2.5, -1.5], [3.4, -1.5]);
  assert.match(await screen(page), /CA = 5\.48 CB = 5\.48 moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Every isosceles triangle has a line of symmetry/);
  assert.equal(await at('parallelogram-drag'), 'exploring');
  assert.match(await screen(page), /moved: 0 of 1/);
  await dragWorld(page, [1.5, -1.5], [2.6, -1.2]);
  assert.match(await screen(page), /moved: 1 of 1/);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Every parallelogram has rotation symmetry: a half-turn/);
  assert.equal(await at('pentagon-turn'), 'asking');
  await page.locator('[data-opt="a72"]').click();
  await finishGuess(page);
  assert.match(await labels(), /72∘/);
  await at('pentagon');
  assert.match(await labels(), /144∘/);
  await at('kaleidoscope');
  assert.match(await labels(), /60∘/);
  await at('kaleidoscope-why');
  assert.match(await labels(), /2×60∘=120∘/);
  await at('your-turn-why');
  assert.match(await labels(), /360∘÷3=120∘/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, words defined where they first appear, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['face', 'halves', 'composites', 'why-differ', 'coincide', 'definition', 'fold-test', 'isosceles', 'isosceles-why', 'isosceles-swap',
    'isosceles-drag', 'segment', 'equilateral', 'parallelogram', 'center-guess', 'half-turn', 'rotation-symmetry', 'parallelogram-drag', 'pentagon-turn',
    'pentagon', 'letters', 'letters-sort', 'kaleidoscope', 'kaleidoscope-lines', 'kaleidoscope-why', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  assert.match(g.composites.learn, /pieced-together faces \(call them composite faces\)/, 'composite is said where it first appears');
  // the face is a stand-in drawing, so the caption names the original
  assert.match(g.face.learn, /famous photograph of Edgar Allan Poe/);
  assert.doesNotMatch(g.composites.learn, /\*composite\*/, 'composite was defined in the lesson on translations: not a new word here');
  assert.match(g.coincide.learn, /\*coincides\* with its reflection/, 'coincide is said where it first appears');
  assert.match(g.definition.learn, /\*reflection symmetry\*.*\*line of symmetry\*.*bilateral symmetry/);
  assert.match(g['rotation-symmetry'].learn, /\*rotation symmetry\*.*\*center\* of the symmetry/);
  assert.match(g['pentagon-turn'].learn, /^A \*regular\* pentagon has five equal sides and five equal angles/, 'regular is defined before it is used');
  assert.match(g['isosceles-why'].learn, /Equidistant Points Theorem/);
  assert.match(g.kaleidoscope.learn, /^A kaleidoscope is a toy tube with two mirrors inside/, 'the kaleidoscope is explained before the question');
  assert.match(g.face.learn, /But is it exactly\?$/, 'the hook asks');
  assert.match(g.resolve.learn, /^The face nearly, but not exactly, has reflection symmetry/, 'the hook is resolved');
  // nothing before a guess gives its answer away
  for (const [id, re] of [['halves', /different/i], ['isosceles', /midpoint M|\bCM\b/], ['segment', /\btwo\b|line AB itself|its own line/i], ['parallelogram', /no line|none/i],
    ['center-guess', /diagonals cross/i], ['pentagon-turn', /72/], ['kaleidoscope-lines', /three/i], ['your-turn', /equilateral (one|triangle)/]]) {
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
  assert.match(t, /Reflection symmetry: a figure coincides with its reflection through a line, its line of symmetry/);
  assert.match(t, /Rotation symmetry: a figure coincides with its image after a turn about a point, its center, short of a full turn/);
  assert.match(t, /regular pentagon has turns of 72°/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('after each explore, the teaching direction still fits two lines on a 360 px phone', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=teach');
  for (const id of Object.keys(EXPLORE)) {
    await goTo(page, await idx(page, id)); assert.equal(await settle(page), 'exploring');
    await explore(page, id);
    await page.waitForTimeout(200);
    assert.equal(await nextLocked(page), false, `${id}: Continue unlocks`);
    assert.ok((await lines(page, '#direction')) <= 2, `${id} direction after the explore: ${await text(page, '#direction')}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
