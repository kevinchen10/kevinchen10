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
const base = mkdtempSync(join(tmpdir(), 'ch11l3-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '11-3-isosceles-and-30-60-right-triangles');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 37;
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
// the explores: B rides the ground line (y = 0); legs 3 (isosceles) and 2 (30°-60°) are home
const DRAGS = {
  'drag-size': [[[3, 0], [1.5, 0]], [[1.5, 0], [4.5, 0]], [[4.5, 0], [2, 0]]],
  'morph-3060': [[[2, 0], [1.25, 0]], [[1.25, 0], [2.75, 0]]],
};
async function explore(page, id) {
  if (!DRAGS[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of DRAGS[id]) await dragWorld(page, a, b);
}
const OPT = { 'diagonal-guess': ['d42', 'd60'], simplest: ['r2', 'two'], 'idea-3060': ['eq', 'sq'], 'your-turn': ['r3', 'eight'] };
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
  assert.equal(beats[1].id, 'clay');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Isosceles and 30-60 Right Triangles');
  assert.equal(await page.title(), 'Isosceles and 30-60 Right Triangles');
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
  const cases = [['simplest', 'two', /^2 adds the legs, but the Pythagorean Theorem adds their squares/],
    ['simplest', 'onehalf', /^Close, but 1\.5\s*2\s*=\s*2\.25\s*, a bit too big\./],
    ['idea-3060', 'sq', /^A square has four sides\. The two copies make a triangle with 60° at every corner: equilateral\. Its equal sides would tie c to a\./],
    ['idea-3060', 'eq', /^Equilateral: .*Its equal sides would tie c to a\./],
    ['idea-3060', 'iso', /^The top angle becomes 30\s*∘\s*\+\s*30\s*∘\s*, which is 60°, not 90°\..*Its equal sides would tie c to a\./],
    ['your-turn', 'r2', /multiplier for the isosceles right triangle\. With 30\s*∘ and 60\s*∘ the multiplier is/]];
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

test('your turn: the tempting 8 gets its own explanation and a red cross; 4√3 gets a check; then the perimeter', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await screen(page), /\b4\b/);
  await page.locator('[data-opt="eight"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^8 is twice the shorter leg: that’s the hypotenuse\. The longer leg is .*times the shorter one: 4/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  // the next beat says why a leg can't be 8 and puts 4 into b = a√3; the one after finds the perimeter
  await goTo(page, i + 1); await settle(page); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'your-turn-why');
  assert.match(await text(page, '#caption'), /^Why not 8\? 8 is the hypotenuse, 2\s*⋅\s*4\s*\. A leg is always shorter than the hypotenuse, which faces the largest angle, 90°\./);
  let t = await labelsText(page);
  assert.ok(t.some((s) => /^b\s*=\s*4/.test(s)), `b = 4√3 on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*6\.9/.test(s)), 'about 6.9 on screen');
  assert.ok(t.includes('8'), 'the hypotenuse is labeled 8');
  await goTo(page, i + 2); await settle(page); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'perimeter');
  t = await labelsText(page);
  assert.ok(t.some((s) => /perimeter\s*=\s*12\s*\+\s*4/.test(s)), `12 + 4√3 on screen: ${t}`);
  assert.ok(t.some((s) => /≈\s*18\.9/.test(s)), 'about 18.9 on screen');
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="r3"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes: 4.*3\s*, about 6\.9\. The longer leg is/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the held guess: the tablet pick waits, until the resolve judges it with the tablet’s own numbers', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'diagonal-guess')); await settle(page);
  await page.locator('[data-opt="d60"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box until the end of the lesson\./);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^60 adds two sides, but the straight way across is shorter\. The diagonal is 30.*just what the tablet says\.$/);
  const t = await labelsText(page);
  assert.ok(t.some((s) => /^c\s*=\s*30/.test(s)), `c = 30√2 on screen: ${t}`);
  assert.ok(t.some((s) => /30\s*⋅\s*1\.41421\s*=\s*42\.4263/.test(s)), '30 · 1.41421 = 42.4263 on screen');
  assert.ok(t.includes('1.41421') && t.includes('42.4263'), `the two rows of marks are read out on the tablet: ${t}`);
  assert.ok(await page.evaluate(() => document.querySelector('[data-opt="d60"]') !== null));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the lesson’s numbers and moving equations: √2 from legs 1, c = a√2, c = 2a, b² = 3a², b = a√3', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return (await labelsText(page)).join(' | '); };
  let t = await at('simplest-root');
  assert.match(t, /(^| )2\s*=\s*c\s*2/); assert.match(t, /≈\s*1\.414/);
  t = await at('confess');
  assert.match(t, /c\s*÷\s*a\s*=\s*1\.41421356/);
  t = await at('proof-sum');
  assert.match(t, /c\s*2\s*=\s*2a\s*2/);
  t = await at('proof-split');
  assert.match(t, /c\s*=\s*a\s*\S?\s*2/); assert.match(t, /root of a product = product of the roots/);
  t = await at('double');
  assert.match(t, /c\s*=\s*2a/);
  t = await at('sub');
  assert.match(t, /a\s*2\s*\+\s*b\s*2\s*=\s*\(2a\)\s*2/);
  t = await at('expand');
  assert.match(t, /a\s*2\s*\+\s*b\s*2\s*=\s*4a\s*2/);
  t = await at('subtract');
  assert.match(t, /b\s*2\s*=\s*3a\s*2/);
  t = await at('root');
  assert.match(t, /b\s*=\s*a\s*\S?\s*3/);
  t = await at('equilateral-corollary');
  assert.match(t, /2a/);
  // the figure's own numbers
  const F = FIG, r = (v) => Math.round(v * 1000) / 1000;
  const P = F.t3060(2);
  assert.deepEqual([r(F.len(P.C, P.B)), r(F.len(P.C, P.A)), r(F.len(P.A, P.B)), r(F.len(P.B, P.D))], [2, 3.464, 4, 4]);
  assert.equal(r(30 * 1.41421), 42.426);
  assert.equal(Math.round(F.N.yt.b * 10) / 10, 6.9); assert.equal(Math.round(F.N.yt.P * 10) / 10, 18.9);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explores: Continue stays locked until three new sizes (isosceles) and two (30°-60°), and the ratios never change', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-size')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [3, 0], [1.5, 0]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [1.5, 0], [3, 0]);
  assert.equal(await nextLocked(page), true, 'going back home is not a new size');
  let t = await labelsText(page);
  assert.ok(t.some((s) => /c\s*÷\s*a\s*=\s*1\.414/.test(s)), `c ÷ a = 1.414: ${t}`);
  await dragWorld(page, [3, 0], [4.5, 0]);
  t = await labelsText(page);
  assert.ok(t.some((s) => /c\s*÷\s*a\s*=\s*1\.414/.test(s)), 'still 1.414 at legs 4.5');
  assert.ok(t.some((s) => /^a\s*=\s*4\.5/.test(s)), `the leg reads 4.5: ${t}`);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [4.5, 0], [2, 0]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Every size gives 1\.414\. It looks like the hypotenuse is always 1\.414 times the leg\./);
  await goTo(page, await idx(page, 'morph-3060')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2, 0], [1.25, 0]);
  t = await labelsText(page);
  assert.ok(t.some((s) => /c\s*÷\s*a\s*=\s*2\.000/.test(s)) && t.some((s) => /b\s*÷\s*a\s*=\s*1\.732/.test(s)), `ratios 2 and 1.732: ${t}`);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [1.25, 0], [2.75, 0]);
  assert.equal(await nextLocked(page), false);
  t = await labelsText(page);
  assert.ok(t.some((s) => /c\s*÷\s*a\s*=\s*2\.000/.test(s)) && t.some((s) => /b\s*÷\s*a\s*=\s*1\.732/.test(s)), `ratios 2 and 1.732 again: ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, simplest case first, measuring then a confession then the proof', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('tablet', 'diagonal-guess'); before('diagonal-guess', 'two-triangles'); before('two-triangles', 'simplest'); before('simplest', 'drag-size');
  before('drag-size', 'confess'); before('confess', 'proof-sum'); before('proof-split', 'theorem-iso'); before('theorem-iso', 'square-corollary');
  before('sides-3060', 'need-3060'); before('need-3060', 'idea-3060'); before('idea-3060', 'flip'); before('flip', 'sas'); before('sas', 'equiangular');
  before('equilateral', 'double'); before('double', 'sub'); before('root', 'morph-3060'); before('morph-3060', 'theorem-3060');
  before('your-turn', 'your-turn-why'); before('your-turn-why', 'perimeter'); before('perimeter', 'resolve');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  // one confession, and it takes back the explore's 1.414
  const conf = ids.filter((id) => g[id].learn && g[id].learn.includes('I have to confess'));
  assert.deepEqual(conf, ['confess']);
  assert.match(g['drag-size'].learn + JSON.stringify(g['drag-size']), /c \\\\div a|c ÷ a/);
  for (const s of ['Isosceles Right Triangle Theorem', 'Square Diagonal Corollary', '30°-60° Right Triangle Theorem', 'Equilateral Altitude Corollary', 'Pythagorean Theorem',
    'Isosceles Triangle Theorem', 'S.A.S.', 'square roots property', 'subtraction property']) assert.ok(all.includes(s), `names ${s}`);
  assert.ok(g['two-triangles'].learn.includes('*isosceles right triangle*'));
  assert.ok(g['thirty-sixty'].learn.includes('*30°-60° right triangle*'));
  // nothing before a guess gives its answer away
  for (const [id, re] of [['diagonal-guess', /42|sqrt\{2\}|√2/], ['simplest', /sqrt\{2\}|√2|1\.414/], ['idea-3060', /equilateral/i], ['your-turn', /4\s*\\sqrt|6\.9/]]) {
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
  assert.match(t, /Isosceles right triangle/);
  assert.match(t, /30°-60° right triangle: shorter leg a, longer leg a/);
  assert.match(t, /A square’s diagonal is .*times its side; an equilateral triangle’s altitude is/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
