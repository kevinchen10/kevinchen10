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
const base = mkdtempSync(join(tmpdir(), 'ch13l3-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '13-3-incircles');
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 120000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
// each world label's own text, one entry per label
const labelTexts = (page) => page.evaluate(() => [...document.querySelectorAll('#labels > *')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }));
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// the readout rows, as text shown ({ PA: '2.55', kind: 'right', ... })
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
  'equal-explore': [[[1.6, -0.9], [0.30, 0.02]]],
  'drag-inc': [[[0.4, 2.8], [0.12, 1.55]], [[0.1, 1.5], [0.4, 0.4]]],
  rhombus: [[[-2, 1.5], [-0.62, 1.68]], [[-0.6, 1.7], [-2.4, 1.2]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { 'hook-q': ['some', 'any'], 'two-sides-guess': ['bis', 'pbis'], 'third-guess': ['yes', 'this'], 'outside-guess': ['never', 'obtuse'], 'build-idea': ['perp', 'corner'], 'your-turn': ['n20', 'n10'] };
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
  assert.equal(beats[1].id, 'atoms');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Incircles');
  assert.equal(await page.title(), 'Incircles');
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
  const cases = [['two-sides-guess', 'pbis', /^That line keeps equal distances from B and C, the corners/], ['two-sides-guess', 'mid', /^That line splits side BC, not the angle/],
    ['third-guess', 'this', /^It bisects ∠C exactly, in every triangle/], ['third-guess', 'no', /^It bisects ∠C exactly/],
    ['build-idea', 'corner', /^A corner is farther from P than the sides are/], ['build-idea', 'mid', /^A side’s midpoint is usually not where the circle touches it/],
    ['your-turn', 'n10', /^10 counts each length once\. But each corner has two equal tangent segments/], ['your-turn', 'n15', /^Each of the three lengths appears exactly twice/],
    ['your-turn', 'n30', /^Each of the three lengths appears exactly twice/]];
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

test('held guesses: the four-sided guess is judged at the rhombus, the incenter guess after the drag', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'hook-q')); assert.equal(await settle(page), 'asking');
  await page.locator('[data-opt="any"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box/);
  await goTo(page, await idx(page, 'outside-guess')); assert.equal(await settle(page), 'asking');
  await page.locator('[data-opt="obtuse"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Now test it/);
  await goTo(page, await idx(page, 'drag-inc'));
  assert.equal(await settle(page), 'exploring');
  await explore(page, 'drag-inc');
  assert.match(await text(page, '#caption'), /^The incenter stays inside every time/);
  // the rhombus rebuilds the beats before it, the saved pick included, and judges it once both shapes are seen
  await goTo(page, await idx(page, 'rhombus'));
  assert.equal(await settle(page), 'exploring');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt]').length), 3);
  await explore(page, 'rhombus');
  assert.match(await text(page, '#caption'), /^Most of these parallelograms have no incircle/);
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting 10 gets its own explanation and a red cross; 20 gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. The sides of △AIO are tangent to the circle, with AR = 3, IZ = 2 and NO = 5\. What is the perimeter of △AIO\?/);
  await page.locator('[data-opt="n10"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /10 counts each length once.*each length is on the triangle twice/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="n20"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right: 20/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson’s numbers on screen: equal distances 1.61 at P, the 90° snap, 114° obtuse, 3, 2, 5 and the sum 20, the rhombus', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  assert.equal(await at('equal-explore'), 'exploring');
  assert.match(await screen(page), /equal: 0 of 3/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [1.6, -0.9], [0.30, 0.02]);
  let r = await rows(page);
  assert.equal(r.QD, '1.61'); assert.equal(r.QE, '1.61'); assert.equal(r.QF, '1.61');
  assert.match(await screen(page), /equal: 3 of 3/);
  assert.equal(await nextLocked(page), false);
  await at('bis-a');
  r = await rows(page);
  assert.equal(r.AB, r.AC, 'the two distances from the bisector of ∠A are equal');
  assert.equal(await at('drag-inc'), 'exploring');
  r = await rows(page);
  assert.equal(r.kind, 'acute'); assert.equal(r.A, '52°'); assert.equal(r.B, '58°'); assert.equal(r.C, '70°');
  assert.match(await screen(page), /shapes: 1 of 3/);
  await dragWorld(page, [0.4, 2.8], [0.12, 1.55]);
  r = await rows(page);
  assert.equal(r.kind, 'right'); assert.equal(r.C, '90°');
  await dragWorld(page, [0.1, 1.5], [0.4, 0.4]);
  r = await rows(page);
  assert.equal(r.kind, 'obtuse'); assert.equal(r.C, '114°');
  assert.match(await screen(page), /shapes: 3 of 3/);
  assert.equal(await at('your-turn'), 'asking');
  const yt = await labelTexts(page);
  for (const s of ['3', '2', '5']) assert.ok(yt.includes(s), `label ${s} (${yt.join(' | ')})`);
  await at('your-turn-why');
  const why = await labelTexts(page);
  for (const s of ['3', '2', '5']) assert.equal(why.filter((x) => x === s).length, 2, `two labels ${s}`);
  await at('your-turn-sum');
  const sum = await text(page, '#labels');
  assert.match(sum, /p\s*=\s*\(\s*3\s*\+\s*2\s*\)\s*\+\s*\(\s*2\s*\+\s*5\s*\)\s*\+\s*\(\s*5\s*\+\s*3\s*\)/); assert.match(sum, /=\s*20/);
  assert.equal(await at('rhombus'), 'exploring');
  assert.match(await screen(page), /bisectors meet at: 4 points/);
  await dragWorld(page, [-2, 1.5], [-0.62, 1.68]);
  assert.match(await screen(page), /bisectors meet at: 1 point/);
  assert.match(await screen(page), /shapes: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-0.6, 1.7], [-2.4, 1.2]);
  assert.match(await screen(page), /shapes: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before each trick, words defined, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['atoms', 'tiny', 'atom-diagram', 'hook-q', 'inscribed-word', 'triangle-first', 'center-need', 'equal-explore', 'two-sides-guess', 'bis-a', 'bis-b', 'aas-a', 'aas-b', 'chain',
    'third-guess', 'hl', 'incenter-card', 'incircle', 'tangent', 'corollary-card', 'outside-guess', 'drag-inc', 'build-need', 'build-idea', 'build-1', 'build-2', 'build-3', 'build-4',
    'tangent-segs', 'your-turn', 'your-turn-why', 'your-turn-sum', 'rhombus', 'rhombus-why', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back, so no confession');
  assert.match(g['inscribed-word'].learn, /\*inscribed\*.*\*incircle\*.*\*incenter\*/);
  assert.match(g['center-need'].learn, /equally far from all three sides/, 'the need is stated before the explore');
  assert.match(g['two-sides-guess'].learn, /\?$/, 'the idea is posed as a question');
  assert.match(g['build-need'].learn, /exact radius/);
  assert.match(g['build-idea'].learn, /^Once P is found, how do we get the radius/);
  for (const [id, name] of [['aas-a', 'AAS'], ['hl', 'HL'], ['incenter-card', 'Incenter Theorem'], ['tangent', 'Converse of the Tangent Radius Theorem'], ['tangent-segs', 'Tangent Segments Theorem'], ['rhombus-why', 'S.S.S.']]) assert.ok(g[id].learn.includes(name), `${id} names ${name}`);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['hook-q', /only some|not every/i], ['two-sides-guess', /bisect/i], ['third-guess', /bisects ∠C|bisects \$\\angle C/], ['outside-guess', /always inside|never outside/i],
    ['build-idea', /perpendicular from P/i], ['your-turn', /\b20\b/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('rhombus'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /Every triangle has an incircle/);
  assert.match(t, /incenter, is where the angle bisectors meet; it is always inside/);
  assert.match(t, /perpendicular distance from the incenter to any side/);
  assert.match(t, /four angle bisectors meet at one point/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
