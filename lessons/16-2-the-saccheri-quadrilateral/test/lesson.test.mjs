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
// the quote is looked up by folder name; "../shared/src/ch16.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch16l2-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '16-2-the-saccheri-quadrilateral');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 47;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// drag the element matching `from` onto the center of the element matching `to`, in 8 steps
async function dragSel(page, from, to) {
  const c = async (s) => { const r = await page.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const p = await c(from), q = await c(to);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const captionOf = (page) => text(page, '#caption');
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const readout = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, '').replace(/∘/g, '°'); }).join('|'));

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'book');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Saccheri Quadrilateral');
  assert.equal(await page.title(), 'The Saccheri Quadrilateral');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    for (let i = 0; i < ids.length; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => `[data-opt="${e.dataset.opt}"]`));
        for (const sel of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(sel).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${sel}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the held guess: saved at hook-q, judged at resolve; each pick gets its own caption', async () => {
  for (const [opt, re] of [
    ['right', /^Not without help: proving them right angles took the parallelogram, so parallels\./],
    ['nothing', /^Something can be proved with no parallels at all/],
    ['equal', /^Yes\. Without the Parallel Postulate we proved that .* are equal, but not that they are right angles\./],
  ]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`) !== null, opt), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the diagonals and S.S.S.: a parallel is refused for leaning on the Parallel Postulate; S.A.S. is told all three sides match', async () => {
  const a = await guessWith(LAPTOP, 'idea99', 'par');
  assert.match(await captionOf(a.page), /^That leans on the Parallel Postulate, which is off limits/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'sss-q', 'sas');
  assert.match(await captionOf(b.page), /^We know no angle of these two triangles yet\. But all three pairs of sides match/);
  assert.deepEqual(b.errors, []);
  await b.ctx.close();
});

test('unequal legs: BC = 4.5 against AD = 3 gives about 104° and 76°; picking ∠C gets its own reason', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'unequal-q', 'c');
  assert.match(await captionOf(page), /touches the longer leg; it isn’t opposite it\. Measured, .*≈ 104° and .*≈ 76°/);
  const r = await readout(page);
  assert.match(r, /104°/); assert.match(r, /76°/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('dragging C: the readout follows (BC 4.1 gives about 100°, BC 2 about 81°); Continue opens after longer and shorter', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'explore101')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /BC=4\.5/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="C"]', '[data-spot="long"]');
  let r = await readout(page);
  assert.match(r, /BC=4\.1/); assert.match(r, /∡D=100°/); assert.match(r, /∡C=80°/);
  assert.match(await bodyText(page), /then shorter: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="C"]', '[data-spot="short"]');
  r = await readout(page);
  assert.match(r, /BC=2(\.0)?\b/); assert.match(r, /∡D=81°/); assert.match(r, /∡C=99°/);
  assert.match(await bodyText(page), /then shorter: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^Whichever leg is longer, the larger summit angle is the one opposite it\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the point E and the chain of inequalities end at ∡ADC > ∡C', async () => {
  const a = await guessWith(LAPTOP, 'why101-idea', 'diag');
  assert.match(await captionOf(a.page), /^AC gives triangles, but no pair with equal parts to compare/);
  await a.ctx.close();
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'why101-step2')); await settle(page); await page.waitForTimeout(3000);
  const r = await readout(page);
  assert.match(r, /∡ADC>∡C/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the converse by Indirect Proof: the given line first, the cases with arrows and theorem names, then BC > AD', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'why102')); await settle(page); await page.waitForTimeout(3000);
  const r = await readout(page);
  assert.match(r, /given:∡D>∡C/);
  assert.match(r, /BC=AD→∡D=∡C/); assert.match(r, /BC<AD→∡D<∡C/); assert.match(r, /BC>AD/);
  assert.match(r, /SaccheriSummitAnglesTheorem/); assert.match(r, /UnequalLegsTheorem/);
  assert.doesNotMatch(r, /⇒/);
  assert.match(await captionOf(page), /^So BC is longer than AD/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the Euclidean case: ∡D + 90° = 180° becomes ∡D = 90°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'euclid-right')); await settle(page); await page.waitForTimeout(2500);
  assert.match(await readout(page), /∡D\+90°=180°/);
  await goTo(page, await idx(page, 'euclid-90')); await settle(page); await page.waitForTimeout(2500);
  assert.match(await readout(page), /∡D=90°/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: "CD" gets its own explanation and a red cross; "AB" is right; then AB = 3.5 and CD = 2.8', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'cd');
  assert.match(await captionOf(a.page), /^∠4.* sits on CD, but the longer leg sits opposite the larger angle, not beside it\. Opposite ∠4.* is AB, so AB is longer\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'ab');
  assert.match(await captionOf(page), /^Yes\. ABDC is biperpendicular on base BD/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^CD is tempting, because the big angle .* sits on it/);
  const r = await readout(page);
  assert.match(r, /AB=3\.5/); assert.match(r, /CD=2\.8/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, US spelling, no confession, and the cards with their names', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('biperp', 'biperp-def'); before('parts', 'angles'); before('angles', 'opposite'); before('saccheri-def', 'hook-q'); before('circular', 'hook-q');
  before('need99', 'idea99'); before('idea99', 'sas'); before('sss-q', 'thm99'); before('mid-need', 'mid-idea'); before('mid-idea', 'mid-md'); before('mid-dc', 'mid-ab'); before('mid-ab', 'thm100');
  before('unequal-q', 'explore101'); before('explore101', 'thm101'); before('why101-need', 'why101-idea'); before('why101-idea', 'why101-step1');
  before('thm102', 'why102'); before('euclid', 'euclid-90'); before('nasir-fig', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'resolve');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.equal(g.filter((x) => /^Your turn/.test(x.learn || '')).length, 1);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['goal', 'Parallel Postulate'], ['biperp-def', 'Biperpendicular quadrilateral'], ['saccheri-def', 'Saccheri quadrilateral (definition)'],
    ['thm99', 'Saccheri Summit Angles Theorem'], ['mid-idea', 'Equidistant Points Theorem'], ['thm100', 'Saccheri Midline Theorem'], ['thm101', 'Unequal Legs Theorem'],
    ['thm102', 'Unequal Summit Angles Theorem'], ['euclid', 'Two Perpendiculars Test'], ['euclid-para', 'Parallel-and-Equal Test'], ['euclid-right', 'Parallelogram Angles Property']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await goTo(page, await idx(page, 'book')); await settle(page);
  const t = await bodyText(page);
  for (const s of ['1733', 'Euclid', 'Every Flaw', 'about 2,000 years']) assert.ok(t.includes(s), s);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser points on', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'three');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['equal legs', 'summit angles are equal', 'perpendicular to both', 'opposite the longer leg', 'Only the Parallel Postulate']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /forgotten until 1889/);
  for (const s of ['right', 'acute', 'obtuse']) assert.ok((await bodyText(page)).includes(s), s);
  assert.deepEqual(errors, []);
  await ctx.close();
});
