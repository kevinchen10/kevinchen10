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
const base = mkdtempSync(join(tmpdir(), 'ch13l6-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '13-6-constructions');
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 120000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u2060/g, '').replace(/[\s\u200B]+/g, ' ').trim(); }, sel);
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
  'napoleon-drag': [[[1.2, 1.2], [-0.8, 2.2]], [[-0.8, 2.2], [0.4, 2.0]], [[0.4, 2.0], [-1.6, 1.0]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { 'where-a': ['fromb', 'fromc'], 'count-guess': ['two', 'four'], 'your-turn': ['semi', 'perp'], 'center-idea': ['any', 'cen'], 'notice-guess': ['equi', 'sim'] };
async function answer(page, id, wrong) {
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
  assert.equal(beats[1].id, 'euclid');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Constructions');
  assert.equal(await page.title(), 'Constructions');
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
  const cases = [['where-a', 'fromc', /^CA is the other leg, not the hypotenuse\./], ['where-a', 'froma', /^That would make CA = a, another leg\./],
    ['count-guess', 'four', /^There are four ways to pick, but they come in mirror pairs/], ['count-guess', 'one', /^There’s a real choice/],
    ['your-turn', 'perp', /^That was the first method\. This one never drew a perpendicular at C/], ['your-turn', 'iso', /^△BMC is isosceles \(MB = MC\), but that alone/],
    ['center-idea', 'cen', /^In an equilateral triangle the four centers are one point, so any of them works/], ['center-idea', 'circ', /^In an equilateral triangle the four centers are one point, so any of them works/]];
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

test('your turn: “we drew a perpendicular” gets its own explanation and a red cross; the semicircle gets a check; the trap has its own beat', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. When BC and CA are drawn, how do we know that ∠C is a right angle\?$/);
  assert.match(await screen(page), /It’s inscribed in a semicircle.*We drew a perpendicular at C.*△BMC is isosceles/);
  await page.locator('[data-opt="perp"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^That was the first method\..*the right angle comes from the circle\.$/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await goTo(page, i + 1); await settle(page);
  assert.match(await text(page, '#caption'), /it’s a diameter.*Semicircle Corollary, it’s 90°\.$/);
  await goTo(page, i + 2); await settle(page);
  assert.match(await text(page, '#caption'), /^“We drew a perpendicular at C” fits the first method\. Here C is just where the arc of radius a met the circle/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="semi"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right: ∠C is inscribed in a semicircle\./);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson’s numbers on screen: ∡C = 90°, BC = 3.00, BA = 5.00; Napoleon’s triangle 4.05, then 4.61, 4.47, 4.01', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  await at('check');
  let r = await rows(page);
  assert.deepEqual([r.angC, r.BC, r.BA], ['90°', '3.00', '5.00']);
  // the guess judged after the drag: a wrong pick first
  await at('notice-guess');
  await page.locator('[data-opt="sim"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\./);
  assert.equal(await at('napoleon-drag'), 'exploring');
  r = await rows(page);
  assert.deepEqual([r.s1, r.s2, r.s3, r.spots], ['4.05', '4.05', '4.05', '0of3']);
  assert.equal(await nextLocked(page), true);
  const path = [[1.2, 1.2], [-0.8, 2.2], [0.4, 2.0], [-1.6, 1.0]], want = ['4.61', '4.47', '4.01'];
  for (let k = 0; k < 3; k++) {
    await dragWorld(page, path[k], path[k + 1]);
    r = await rows(page);
    assert.deepEqual([r.s1, r.s2, r.s3, r.spots], [want[k], want[k], want[k], `${k + 1}of3`], `spot ${k + 1}`);
    assert.equal(await nextLocked(page), k < 2);
  }
  await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Its sides stay equal as △ABC changes, so it’s equilateral, not right-angled or similar to △ABC\./);
  assert.ok(await page.evaluate(() => /#58c4dd|rgb\(88, 196, 221\)/i.test(document.body.innerHTML)), 'the truth frames blue');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('a drag that lands near the start or an earlier spot does not count', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'notice-guess')); await settle(page);
  await page.locator('[data-opt="equi"]').click();
  await finishGuess(page);
  await goTo(page, await idx(page, 'napoleon-drag')); assert.equal(await settle(page), 'exploring');
  await dragWorld(page, [1.2, 1.2], [1.6, 1.5]);
  assert.equal((await rows(page)).spots, '0of3', 'half a unit from the start is not a new spot');
  await dragWorld(page, [1.6, 1.5], [-0.8, 2.2]);
  await dragWorld(page, [-0.8, 2.2], [-0.3, 2.6]);
  assert.equal((await rows(page)).spots, '1of3', 'close to the first spot is not a new spot');
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before each construction, words defined, results named, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['euclid', 'two-tools', 'moves', 'task', 'start-need', 'sketch', 'step-1', 'step-2', 'step-3', 'where-a', 'step-4', 'check',
    'two-task', 'two-sketch', 'two-steps', 'two-arcs', 'count-guess', 'two-shapes', 'another-way', 'another-c', 'your-turn', 'your-turn-why', 'your-turn-trap',
    'napoleon', 'napoleon-build', 'center-need', 'center-idea', 'center-do', 'notice-guess', 'napoleon-drag', 'hook-resolved', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back, so no confession');
  assert.doesNotMatch(all, /The plan:/);
  assert.ok(g['napoleon-drag'].learn.includes('*Napoleon’s triangle*'), 'Napoleon’s triangle is defined where it appears');
  assert.match(g['start-need'].learn, /What could show us where to start\?$/, 'the need ends on the idea, posed as a question, before the sketch');
  assert.match(g.sketch.learn, /^A quick sketch of the finished figure/, 'the sketch answers it on the next beat');
  assert.match(g['center-need'].learn, /\?$/, 'the need for a center is posed as a question');
  for (const [id, name] of [['euclid', 'Euclid'], ['your-turn-why', 'Semicircle Corollary'], ['napoleon', 'Napoleon']]) assert.ok(g[id].learn.includes(name), `${id} names ${name}`);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['where-a', /distance \$c\$ from B|from B to A on/i], ['count-guess', /\btwo\b.*shape|mirror/i], ['your-turn', /semicircle|diameter/i],
    ['center-idea', /same point|all four/i], ['notice-guess', /equilateral triangle\b(?! facing)|equal sides/i]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('hook-resolved'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /Sketch the finished figure first/);
  assert.match(t, /Look for relations among its parts: right angles, equal sides, a diameter/);
  assert.match(t, /Plan the steps from moves you already know/);
  assert.match(t, /Watch for choices: some puzzles have two answers/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
