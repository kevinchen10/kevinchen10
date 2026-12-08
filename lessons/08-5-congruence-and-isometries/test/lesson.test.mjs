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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch8l5-')), '08-5-congruence-and-isometries'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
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
// the explore: D slid (to (2.6, −3.2) on a laptop; on a phone, where △DEF sits below △ABC, 0.6 left and 0.4 up), then F
// turned 25° about the new D (as in check.config.mjs)
const plan = (D, F, D1) => {
  const F1 = [F[0] + D1[0] - D[0], F[1] + D1[1] - D[1]];
  const r = Math.hypot(F[0] - D[0], F[1] - D[1]), h = Math.atan2(F[1] - D[1], F[0] - D[0]) + 25 * Math.PI / 180;
  return { D, D1, F1, F2: [D1[0] + r * Math.cos(h), D1[1] + r * Math.sin(h)] };
};
const F2 = plan([1.885, -3.598], [1.427, -0.722], [2.6, -3.2]);
const F2N = plan([-2.2, -3.6], [-2.658, -0.724], [-2.8, -3.2]);
const EXPLORE = { 'move-def': (P) => [[P.D, P.D1], [P.F1, P.F2]] };
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  const narrow = await page.evaluate(() => window.scene.size.w < 700);
  for (const [a, b] of EXPLORE[id](narrow ? F2N : F2)) await dragWorld(page, a, b);
}
const OPT = { 'which-move': ['turn', 'slide'], 'a-to-d': ['yes', 'no'], idea: ['pb', 'ad'], angles: ['yes', 'no'] };
const SORT = {
  'name-moves': [['refl', 'trans', 'rot'], ['trans', 'refl', 'rot']],
  'your-turn': [['t', 'f', 't'], ['t', 't', 't']],
};
// a bin is tapped near its top corner: on a phone the cards already in it cover its middle (and tapping one takes it back)
async function sortCards(page, bins) {
  for (const b of bins) { await page.locator(`[data-bin="${b}"]`).first().click({ position: { x: 8, y: 8 } }); await page.waitForTimeout(450); }
}
async function answer(page, id, wrong) {
  if (SORT[id]) return sortCards(page, SORT[id][wrong ? 1 : 0]);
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
  assert.equal(beats[1].id, 'horses');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Congruence and Isometries');
  assert.equal(await page.title(), 'Congruence and Isometries');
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
  const cases = [['which-move', 'slide', /^A slide keeps the horse right side up/], ['which-move', 'fold', /^A fold over a level line turns it upside down but keeps it facing right/],
    ['a-to-d', 'no', /^True, no single fold, slide or turn does it/],
    ['idea', 'ad', /^A point on the mirror is its own image/], ['idea', 'any', /^Most lines between them send A somewhere else/],
    ['angles', 'no', /^True, no single mirror does it/], ['angles', 'par', /^Crossing or parallel, two reflections make an isometry/]];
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

test('name-moves: each misplaced card gets its own reason', async () => {
  const cases = [[['trans', 'refl', 'rot'], /^B faces the other way from A/], [['refl', 'rot', 'trans'], /^B and C face the same way/], [['refl', 'trans', 'trans'], /^D is C turned a quarter of the way around/],
    [['refl', 'trans', 'rot'], /^Right\. A flips over a line onto B, B slides onto C/]];
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const i = await idx(page, 'name-moves');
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

test('your turn: “any two segments: true” gets its own explanation and a red cross; the right sort gets checks', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn, with the new meaning of congruent/);
  await sortCards(page, ['t', 't', 't']);
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Tempting, but an isometry keeps distance: a segment 2 long can never land on one 3\.4 long/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong card');
  for (const [bins, re] of [[['f', 'f', 't'], /^Slide one point onto the other/], [['t', 'f', 'f'], /^Any line can be reflected onto any other line/]]) {
    await goTo(page, i); await settle(page);
    await sortCards(page, bins);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
  }
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await sortCards(b.page, ['t', 'f', 't']);
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right\. Any point can be slid onto any other, and any line reflected onto any other\. Segments only when they are equally long/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'green checks mark the right cards');
  await b.ctx.close();
});

test('the lesson\'s numbers on screen: the drag keeps three mirrors; the angles read 50°; the segments 2 and 3.4', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/\s+/g, '');
  await at('first');
  assert.match(await labels(), /B′/);
  assert.match(await labels(), /C′/);
  await at('second');
  assert.match(await labels(), /C(″|′′)/); // KaTeX writes a double prime as two primes
  assert.equal(await at('move-def'), 'exploring');
  assert.match(await screen(page), /mirrors used: 3 moved: 0 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, F2.D, F2.D1);
  assert.match(await screen(page), /mirrors used: 3 moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, F2.F1, F2.F2);
  assert.match(await screen(page), /mirrors used: 3 moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wherever △DEF goes, three reflections carry △ABC exactly onto it/);
  assert.equal(await at('angles'), 'asking');
  await page.locator('[data-opt="yes"]').click();
  await finishGuess(page);
  assert.equal(((await labels()).match(/50∘/g) || []).length, 3, 'all three angles read 50°');
  await at('your-turn-why');
  assert.match(await labels(), /2/);
  assert.match(await labels(), /3\.4/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before the recipe, words defined, one confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['horses', 'riders', 'which-move', 'half-turn', 'confess', 'definition', 'why-definition', 'agrees', 'kinds', 'name-moves', 'a-to-d', 'composites',
    'triangles', 'need', 'idea', 'first', 'second', 'd-stays', 'on-mirror', 'third', 'composite', 'move-def', 'fewer', 'fewer-2', 'center', 'angles', 'your-turn', 'your-turn-why',
    'your-turn-why-2', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.equal((all.match(/I have to confess/g) || []).length, 1, 'one confession');
  assert.match(g.confess.learn, /^I have to confess: I called the horses congruent too soon/);
  assert.match(g['half-turn'].learn, /must be congruent/, 'the confession takes back what the beat before said');
  assert.match(g.definition.learn, /\*congruent\* if some isometry makes one the image of the other/);
  assert.match(g.agrees.learn, /Isometry Triangle Theorem/);
  assert.match(g.riders.learn, /looks impossible, yet it can be solved/, 'the hook says the puzzle can be done');
  assert.match(g.resolve.learn, /carries one horse onto the other: they are congruent/);
  assert.match(g.resolve.learn, /riders’ trick needs drawings made for it/, 'the hook is resolved: why the riders stay unseated');
  assert.match(g.composite.learn, /Call these three steps the mirror recipe/, 'the recipe is named before it is used');
  assert.match(g.second.learn, /C″ \(“C double prime”\)/, 'the double prime is read aloud where it first appears');
  assert.match(g.idea.learn, /^Only a reflection turns a figure over/);
  assert.match(g['on-mirror'].learn, /Equidistant Points Theorem/);
  assert.match(g.need.learn, /wrong side/, 'the need comes before the idea');
  assert.match(g.idea.learn, /\?/, 'the idea is posed as a question');
  // nothing before a guess gives its answer away
  for (const [id, re] of [['which-move', /half-turn|turn/i], ['a-to-d', /composite|in a row/i], ['idea', /perpendicular bisector/i], ['angles', /≅|equal measures/],
    ['your-turn', /segments? .*(equally long|same length)/i]]) {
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
  assert.match(t, /Two figures are congruent if some isometry carries one onto the other/);
  assert.match(t, /every composite of reflections/);
  assert.match(t, /three mirrors at most/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
