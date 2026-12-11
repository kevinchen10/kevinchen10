import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from '../../shared/test/helpers.mjs';
const CH6 = createRequire(import.meta.url)('../../shared/src/ch6.js');

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = join(here, '..', 'shared');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the quote is looked up by folder name; "../shared/src/ch6.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch6l6-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '06-6-the-angles-of-a-triangle');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 43;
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
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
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
async function explore(page, id) {
  if (id === 'drag-explore') { await dragWorld(page, [0.6, 2.2], [-1.5, 2.6]); await dragWorld(page, [3, -1.5], [3.3, -0.5]); await dragWorld(page, [-3, -1.5], [-3.3, -2.5]); return; }
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'sum-guess': ['d180', 'dep'], 'which-tool': ['par', 'vert'], 'right-tri': ['d90', 'd180'], 'exterior-guess': ['sum', 'one'], 'your-turn': ['xm4', 'none'] };
const TAP = { 'match-a': [[-0.05, 1.93], [1.22, 1.87]] };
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
  assert.equal(beats[1].id, 'meades');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Angles of a Triangle');
  assert.equal(await page.title(), 'The Angles of a Triangle');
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



test('the lesson\'s numbers: 46 + 57 + 77; the confession 40.6, 60.6, 78.8 read 41 + 61 + 79 = 181; JIB\'s acute angles add to 90 wherever I glides; the your-turn 100, 39, 61 at x = −4', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => ({ abc: window.FIG.ABC, conf: window.FIG.CONFESS, jib: window.FIG.JIB, jibPath: window.FIG.JIB_PATH, bow: window.FIG.BOW, sail: window.FIG.SAIL, D: window.FIG.D, E: window.FIG.E, tris: window.FIG.TRIS.length }));
  const r = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
  const a3 = (P, a, b, c) => CH6.angles3(P[a], P[b], P[c]);
  let m = a3(F.abc, 'A', 'B', 'C');
  assert.deepEqual([m.A, m.B, m.C].map((v) => Math.round(v)), [46, 57, 77]);
  m = a3(F.conf, 'A', 'B', 'C');
  assert.deepEqual([m.A, m.B, m.C].map((v) => r(v)), [40.6, 60.6, 78.8]);
  assert.equal([m.A, m.B, m.C].map((v) => Math.round(v)).reduce((s, v) => s + v, 0), 181);
  // corner I of △JIB stays on line JI, so the angle at J stays right and the acute angles add to 90 (also rounded)
  for (const I of F.jibPath) {
    assert.equal(I[0], F.jib.J[0]);
    m = a3({ J: F.jib.J, I, B: F.jib.B }, 'J', 'I', 'B');
    assert.equal(r(m.A), 90); assert.equal(Math.round(m.B) + Math.round(m.C), 90);
  }
  m = a3(F.bow, 'B', 'O', 'W');
  assert.deepEqual([m.A, m.B, m.C].map((v) => r(v)), [60, 60, 60]);
  // the your-turn: S-A-I on one line; at x = −4, ∡SAL = −25x = 100, ∡ALI = 35 − x = 39, ∡I = x + 65 = 61
  const x = -4;
  assert.equal(-25 * x, (35 - x) + (x + 65));
  assert.equal(F.sail.S[1], 0); assert.equal(F.sail.A[1], 0); assert.equal(F.sail.I[1], 0);
  assert.ok(F.sail.S[0] < F.sail.A[0] && F.sail.A[0] < F.sail.I[0], 'A lies between S and I');
  m = a3(F.sail, 'A', 'L', 'I');
  assert.deepEqual([m.A, m.B, m.C].map((v) => r(v)), [80, 39, 61]);
  assert.equal(r(CH6.angles3(F.sail.A, F.sail.S, F.sail.L).A), 100);
  assert.equal(F.D[1], F.abc.C[1]); assert.equal(F.E[1], F.abc.C[1]); assert.equal(F.abc.A[1], F.abc.B[1]);
  assert.equal(F.tris, 16);
  // on screen
  await goTo(page, await idx(page, 'meet-abc')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /46\s*\+\s*57\s*\+\s*77\s*=\s*180/);
  await goTo(page, await idx(page, 'confess')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /41\s*\+\s*61\s*\+\s*79\s*=\s*181/);
  await goTo(page, await idx(page, 'decimals')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /40\.6\s*\+\s*60\.6\s*\+\s*78\.8\s*=\s*180\.0/);
  await goTo(page, await idx(page, 'your-turn')); await settle(page); await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /−25x/); assert.match(t, /35\s*−\s*x/); assert.match(t, /x\s*\+\s*65/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting “x can’t be found” and x = 4 get their own explanations and a cross; x = −4 gets the equation', async () => {
  const i = await (async () => { const { ctx, page } = await open(LAPTOP, '?mode=learn'); const k = await idx(page, 'your-turn'); await ctx.close(); return k; })();
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="none"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /^The x’s cancel on the right/);
  assert.match(t, /still has x/); assert.match(t, /−25x\s*=\s*100/); assert.match(t, /x = −4/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  for (const [opt, re] of [['xm4', /^x = −4\. ∠SAL is an exterior angle of △ALI/], ['x4', /^Check the sign: with x = 4, ∡SAL would be −100°/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(b.page);
    assert.match(await text(b.page, '#caption'), re);
    await b.ctx.close();
  }
  for (const opt of ['xm4', 'x4', 'none']) {
    const b = await open(PHONE, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(b.page);
    assert.ok((await lines(b.page, '#caption')) <= 3, `${opt} on a phone: ${await text(b.page, '#caption')}`);
    await b.ctx.close();
  }
});

test('moving equations: each rewritten row lands as the new equation, and the old one is gone', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const rows = () => page.evaluate(() => [...document.querySelectorAll('.katex-html')].map((e) => e.textContent.replace(/\s+/g, '')));
  for (const [id, now, gone] of [
    ['substitute', '∡A+∡C+∡B=180∘', '∡1+∡2+∡3=180∘'],
    ['third-angles', '∡E=180∘−(∡T+∡A)', '∡E=180∘−(∡K+∡L)'],
    ['right-cor', '∡I+∡B=90∘', '90∘+∡I+∡B=180∘'],
    ['sixty', '∡B=180∘÷3=60∘', '∡B+∡B+∡B=180∘'],
    ['exterior-cancel', '∡2=∡A+∡B', '∡1+∡2=∡A+∡B+∡1'],
    ['your-turn-why', '−25x=100', '−25x=(35−x)+(x+65)'],
  ]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300);
    const r = await rows();
    assert.ok(r.includes(now), `${id} shows ${now}: ${r.join(' | ')}`);
    assert.ok(!r.includes(gone), `${id} no longer shows ${gone}`);
  }
  // third-sums moves ∡T + ∡A across: the angle sum is gone, the third angle stands alone
  await goTo(page, await idx(page, 'third-sums')); await settle(page); await page.waitForTimeout(300);
  let r = await rows();
  assert.ok(r.includes('∡C=180∘−(∡T+∡A)') && r.includes('∡E=180∘−(∡K+∡L)'), `third-sums: ${r.join(' | ')}`);
  assert.ok(!r.includes('∡T+∡A+∡C=180∘'), 'third-sums no longer shows the angle sum');
  // after the guesses, the rows they write or rewrite
  await goTo(page, await idx(page, 'right-tri')); await settle(page);
  await page.locator('[data-opt="d90"]').click(); await finishGuess(page);
  r = await rows();
  assert.ok(r.includes('90∘+∡I+∡B=180∘'), 'right-tri writes the angle sum only after the guess');
  await goTo(page, await idx(page, 'exterior-guess')); await settle(page);
  await page.locator('[data-opt="sum"]').click(); await finishGuess(page);
  assert.ok((await rows()).includes('∡1+∡2=∡A+∡B+∡1'), 'exterior-guess sets the two sums equal');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions name at most three tinted angles, and B comes home after the live figure', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    // tinted words are spans; tinted TeX is a \textcolor in the formula's source (kept in KaTeX's annotation)
    const k = await page.evaluate(() => document.querySelectorAll('#caption .tint').length
      + [...document.querySelectorAll('#caption annotation')].reduce((s, e) => s + (e.textContent.match(/\\textcolor/g) || []).length, 0));
    const id = await page.evaluate(() => document.body.dataset.beatId);
    assert.ok(k <= 3, `${id}: ${k} tinted symbols in the caption`);
  }
  await goTo(page, await idx(page, 'exterior-any')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /∡2\s*=\s*124\s*∘?.*∡A\s*\+\s*∡B\s*=\s*124/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('each wrong pick of the other guesses gets its own reason', async () => {
  const cases = [['sum-guess', 'dep', /^It doesn’t depend/], ['sum-guess', 'd360', /^360° is a full turn/], ['sum-guess', 'd90', /^90° is a right angle/],
    ['which-tool', 'vert', /^Vertical angles are equal, but they share one corner/], ['which-tool', 'pair', /^A linear pair shares one corner/], ['right-tri', 'd45', /^45° is half the right angle\. But all three angles add to 180°/], ['right-tri', 'd180', /^180° is all three angles together\. The right angle already takes 90° of it/], ['right-tri', 'd90', /^90°\. All three angles add to 180°/],
    ['exterior-guess', 'one', /^180(°|∘)\s*−\s*∡A\s*−\s*∡B is ∡1/], ['exterior-guess', 'a', /^∡2 is larger than ∡A alone/]];
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [id, opt, re] of cases) {
    await goTo(page, await idx(page, id)); await settle(page);
    await page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(page);
    assert.match((await text(page, '#caption')).replace(/\s+/g, ' '), re, `${id} ${opt}`);
  }
  for (const [p, re] of [[[1.22, 1.87], /^∠3 sits by side CB/], [[0.53, 1.5], /^∠2 is the triangle’s own angle at C/], [[-0.05, 1.93], /^∠1\. AC cuts across/]]) {
    await goTo(page, await idx(page, 'match-a')); await settle(page);
    await tapWorld(page, p);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re, `match-a ${p}`);
  }
  await ctx.close();
});

test('every pick of the equation guesses fits three lines on a phone', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  for (const [id, opts] of [['right-tri', ['d45', 'd90', 'd180']], ['exterior-guess', ['sum', 'one', 'a']], ['sum-guess', ['d90', 'd360', 'dep']], ['which-tool', ['par', 'vert', 'pair']]]) {
    for (const opt of opts) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      assert.ok((await lines(page, '#caption')) <= 3, `${id} ${opt} on a phone: ${await text(page, '#caption')}`);
    }
  }
  await ctx.close();
});

test('explore: Continue stays locked until three shapes are made; a corner cannot make an angle under 12°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-explore')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  assert.match(await text(page, '#caption'), /3 shapes to try\.$/);
  await dragWorld(page, [0.6, 2.2], [-1.5, 2.6]);
  assert.equal(await nextLocked(page), true);
  assert.match(await text(page, '#caption'), /2 shapes to try\.$/);
  // pull C down almost onto AB: the angles at A and B would drop under 12°, so C stops higher up
  await dragWorld(page, [-1.5, 2.6], [0, -1.3]);
  const nums = (await screen(page)).match(/=\s*(\d+)\s*\+\s*(\d+)\s*\+\s*(\d+)\s*=/);
  assert.ok(nums, 'the sum row shows three readouts');
  assert.ok(Math.min(+nums[1], +nums[2], +nums[3]) >= 12, `an angle dropped under 12°: ${nums.slice(1).join(', ')}`);
  assert.match(await text(page, '#caption'), /1 shape to try\.$/);
  await dragWorld(page, [3, -1.5], [4.5, -0.5]);
  await dragWorld(page, [-3, -1.5], [-4, -2.5]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wide or narrow, tall or flat/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before named or asked; one confession; theorem names; new words defined', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('meades', 'triangulation'); before('check-idea', 'sum-guess'); before('meet-abc', 'drag-explore'); before('drag-explore', 'confess');
  before('confess', 'decimals'); before('need-proof', 'gather'); before('gather', 'which-tool'); before('which-tool', 'draw-de'); before('draw-de', 'three-at-c'); before('three-at-c', 'ac-transversal'); before('ac-transversal', 'match-a');
  before('match-a', 'match-b'); before('substitute', 'sum-theorem'); before('sum-theorem', 'corollary-word'); before('corollary-word', 'third-cor');
  before('two-triangles', 'third-sums'); before('third-sums', 'third-angles'); before('right-tri', 'right-cor'); before('right-cor', 'right-any'); before('equilateral', 'sixty'); before('exterior-recall', 'remote'); before('two-sums', 'exterior-guess');
  before('exterior-guess', 'exterior-cancel'); before('exterior-cancel', 'exterior-any'); before('exterior-any', 'exterior-theorem');
  before('exterior-theorem', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'resolve');
  // one your-turn beat, and none of the cut practice beats
  assert.deepEqual(ids.filter((id) => /your-turn$/.test(id)), ['your-turn']);
  for (const id of ['oar', 'oar-kind', 'rig', 'rig-sides', 'run-guess']) assert.ok(!ids.includes(id), `${id} is gone`);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  const conf = ids.filter((id) => g[id].learn && g[id].learn.includes('I have to confess'));
  assert.deepEqual(conf, ['confess']);
  for (const s of ['Triangle Angle Sum Theorem', 'Third Angles Corollary', 'Right Triangle Corollary', 'Equilateral Triangle Corollary', 'Exterior Angle Sum Theorem', 'Exterior Angle Theorem', 'Parallel Postulate', 'Alternate Interior Angles Property']) assert.ok(all.includes(s), `names ${s}`);
  for (const [id, w] of [['triangulation', 'triangulation'], ['corollary-word', 'corollary'], ['equilateral', 'equilateral'], ['exterior-recall', 'exterior angle'], ['remote', 'remote interior angles']]) assert.ok(g[id].learn.includes(`*${w}*`), `${id} defines ${w}`);
  // ∡ is not used in a caption before it is defined
  const first = ids.findIndex((id) => g[id].learn && g[id].learn.includes('∡'));
  assert.equal(ids[first], 'meet-abc');
  assert.match(g['meet-abc'].learn, /∡A means the measure of ∠A/);
  // the theorem's card wording is the takeaway's
  assert.match(g['third-cor'].learn, /^The Third Angles Corollary: when two angles of one triangle equal two angles of another, the third angles are equal/);
  // nothing before the sum guess states the sum, or that it is the same for every triangle
  const quote = JSON.parse(readFileSync(join(sharedDir, 'quotes.json'), 'utf8'))['06-6-the-angles-of-a-triangle'];
  for (const s of [quote.text, quote.ask, quote.answer]) assert.doesNotMatch(s, /180|same (exact )?number|every triangle/i, `the quote gives the sum away: ${s}`);
  for (const id of ids.slice(0, ids.indexOf('sum-guess'))) assert.doesNotMatch(g[id].learn + g[id].teach, /180|same (exact )?number/, `${id} gives the sum away`);
  // the idea of the proof is asked for before the construction: nothing before which-tool names parallel lines
  for (const id of ids.slice(ids.indexOf('need-proof'), ids.indexOf('which-tool'))) assert.doesNotMatch(g[id].learn, /parallel/i, `${id} gives the idea away`);
  assert.match(g.equilateral.learn, /so it is equiangular too: its three angles are equal/);
  // the Right Triangle Corollary is asked before it is told: right-tri asks for ∡I + ∡B and names the three boxes,
  // and nothing before right-cor states the 90°
  assert.match(g['right-tri'].learn, /What must the other two angles add up to\? Tap 45°, 90° or 180° for \$\{\\measuredangle I \+ \\measuredangle B\}\$ below\.$/);
  assert.doesNotMatch(g['right-tri'].learn + g['right-tri'].teach, /= 90|complementary/);
  assert.match(g['right-any'].learn, /This is the Right Triangle Corollary\.$/);
  assert.match(g.takeaway.learn, /Exterior Angle Sum Theorem/);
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
  assert.match(t, /Triangle Angle Sum Theorem: the sum of the measures of the angles of a triangle is 180°/);
  assert.match(t, /Third Angles Corollary/); assert.match(t, /Right Triangle Corollary: the acute angles of a right triangle are complementary/);
  assert.match(t, /Equilateral Triangle Corollary: each angle of an equilateral triangle has a measure of 60°/);
  assert.match(t, /Exterior Angle Sum Theorem: an exterior angle of a triangle is equal in measure to the sum of the measures of the remote interior angles/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
