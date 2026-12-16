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
const base = mkdtempSync(join(tmpdir(), 'ch12l4-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '12-4-inscribed-angles');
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
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim(); }, sel);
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
const RAD = Math.PI / 180;
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
// a handle on a circle about (0, 0) walks from one angle to the next
async function walk(page, from, degs, r = 3) { let d = from; for (const t of degs) { await dragWorld(page, polar([0, 0], r, d), polar([0, 0], r, t)); d = t; } }
async function explore(page, id) {
  if (id === 'drag-a') return walk(page, 190, [120, 250, 150]);
  if (id === 'semicircle-drag') return walk(page, 190, [100, 200, 170]);
  if (id === 'theater-drag') return walk(page, 320, [200, 330, 170], 3.6);
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'seat-guess': ['same', 'larger'], 'half-guess': ['a50', 'a100'], 'iso-guess': ['abo', 'boc'], 'semicircle-guess': ['r90', 'r180'], 'your-turn': ['d70', 'd140'] };
async function answer(page, id, wrong) {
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
  assert.equal(beats[1].id, 'theater');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Inscribed Angles');
  assert.equal(await page.title(), 'Inscribed Angles');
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
          await page.waitForTimeout(300);
          if (await nextLocked(page)) await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true', null, { timeout: 10000 }).catch(() => {});
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['half-guess', 'a100', /narrower than the central angle/], ['half-guess', 'a200', /^200° is more than a straight angle/],
    ['iso-guess', 'boc', /isn’t even inside the triangle/], ['iso-guess', 'aob', /sits between the equal sides/],
    ['semicircle-guess', 'r180', /^180° is the arc\./], ['semicircle-guess', 'r45', /^45° would be a quarter of the arc\./],
    ['your-turn', 'd140', /^140° is ∠R, the central angle\./], ['your-turn', 'd280', /^280° doubles the arc/],
    ['seat-guess', 'larger', /^Closer seemed bigger/, 'theater-back'], ['seat-guess', 'smaller', /^A is on the circle with P/, 'theater-back']];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re, judged] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      // the hook's guess is held: it is judged near the end, in theater-back
      if (judged) { await goTo(page, await idx(page, judged)); await settle(page); await page.waitForTimeout(200); }
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting 140° gets its own explanation and a red cross; 70° gets a check; the next beat shows ½ · 140° = 70°', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="d140"]').click();
  await finishGuess(page);
  assert.equal(await text(page, '#caption'), '140° is ∠R, the central angle. ∠D has its vertex on the circle, so it’s half the arc. Here’s the step.');
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /Only a central angle measures the same as its arc: ∡R\s*=\s*140\s*[∘°].*by the Inscribed Angle Theorem it’s half: 70°/);
  assert.match(await screen(page), /D\s*=\s*(1\s*2|2\s*1)\W*⋅\s*140\s*[°∘]\s*=\s*70\s*[°∘]/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="d70"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 70°/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers: arc LH 80° and 40° at P and A (106° at F), arc BC 100° and 50°, the first case 80° and 40°, 90° in a semicircle, arc IT 140° and 70°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => {
    const F = window.FIG, W = F.W, T = W.TH, C = W.CIRC, D = W.SIDE, Y = W.YT, O = [0, 0];
    const tp = (d) => F.polar(O, T.R, d);
    return {
      lh: F.ccw(T.H, T.L), atP: F.angleAt(tp(T.P), tp(T.L), tp(T.H)), atA: F.angleAt(tp(T.A), tp(T.L), tp(T.H)),
      atF: F.angleAt(T.F, tp(T.L), tp(T.H)), aCloser: F.dist(tp(T.A), F.mid(tp(T.L), tp(T.H))) < F.dist(tp(T.P), F.mid(tp(T.L), tp(T.H))),
      bc: F.ccw(C.B, C.C), a: F.inscribed(O, 3, C.A, C.B, C.C), same: C.SAME.map((v) => F.inscribed(O, 3, v, C.B, C.C)),
      sideBC: F.ccw(D.B, D.C), sideA: F.inscribed(O, 3, D.A, D.B, D.C), inA: F.inscribed(O, 3, D.IN, D.B, D.C), outA: F.inscribed(O, 3, D.OUT, D.B, D.C),
      inside: F.inside(F.polar(O, 3, D.IN), F.polar(O, 3, D.B), F.polar(O, 3, D.C), O), outside: F.inside(F.polar(O, 3, D.OUT), F.polar(O, 3, D.B), F.polar(O, 3, D.C), O),
      semi: F.inscribed(O, 3, C.A, W.SEMI.B, C.C), it: F.ccw(Y.I, Y.T), d: F.inscribed(O, 3, Y.D, Y.I, Y.T),
    };
  });
  const r = (v, d = 6) => Math.round(v * 10 ** d) / 10 ** d;
  assert.equal(F.lh, 80); assert.equal(r(F.atP), 40); assert.equal(r(F.atA), 40); assert.equal(Math.round(F.atF), 106); assert.ok(F.aCloser, 'A is closer to the screen than P');
  assert.equal(F.bc, 100); assert.equal(r(F.a), 50); assert.deepEqual(F.same.map((v) => r(v)), [50, 50, 50]);
  assert.equal(F.sideBC, 80); assert.equal(r(F.sideA), 40); assert.equal(r(F.inA), 40); assert.equal(r(F.outA), 40);
  assert.equal(F.inside, true); assert.equal(F.outside, false);
  assert.equal(r(F.semi), 90); assert.equal(F.it, 140); assert.equal(r(F.d), 70);
  // on screen: the proof's rewrites (the substitution first: ∡A flies in for ∡ABO)
  await goTo(page, await idx(page, 'substitute')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /BOC\s*=\s*∡\s*A\s*\+\s*∡\s*A/);
  await goTo(page, await idx(page, 'double')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /BOC\s*=\s*2\s*∡\s*A/);
  await goTo(page, await idx(page, 'half-arc')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /∡\s*A\s*=\s*(1\s*2|2\s*1)\W*m\s*BC/);
  assert.match(await screen(page), /a minor arc measures its central angle/);
  assert.doesNotMatch(await screen(page), /center inside/, 'the three small pictures are gone');
  // the theater resolved: both angles 40°, arc LH 80°
  await goTo(page, await idx(page, 'theater-back')); await settle(page); await page.waitForTimeout(300);
  const t = await screen(page);
  assert.ok((t.match(/40\s*[°∘]/g) || []).length >= 2, 'both screen angles show 40°'); assert.match(t, /80\s*[°∘]/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the drags: ∡A stays 50°, then 90°, the screen angle stays 40°, and Continue waits for three spots', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const vals = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop().replace(/∘/g, '°')]; })));
  await goTo(page, await idx(page, 'drag-a')); assert.equal(await settle(page), 'exploring');
  await walk(page, 190, [120, 250]);
  await page.waitForTimeout(300);
  let v = await vals();
  assert.equal(v.a, '50°'); assert.equal(v.bc, '100°');
  assert.equal(await nextLocked(page), true, 'two spots keep Continue locked');
  await walk(page, 250, [150]);
  await page.waitForTimeout(400);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wherever A sits on the big arc, ∡A stays 50°/);
  await goTo(page, await idx(page, 'semicircle-drag')); assert.equal(await settle(page), 'exploring');
  await walk(page, 190, [100, 200]);
  await page.waitForTimeout(300);
  v = await vals();
  assert.equal(v.a, '90°'); assert.equal(v.bc, '180°');
  await goTo(page, await idx(page, 'theater-drag')); assert.equal(await settle(page), 'exploring');
  await walk(page, 320, [200, 330], 3.6);
  await page.waitForTimeout(300);
  v = await vals();
  assert.equal(v.s, '40°'); assert.equal(v.lh, '80°');
  assert.equal(await nextLocked(page), true);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, the need before the idea before the proof, one confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  const order = ['theater', 'back-row', 'farther', 'seat-a', 'seat-guess', 'inscribed-def', 'intercept', 'inscribed-in', 'half-guess', 'drag-a', 'cases', 'case-side',
    'side-need', 'side-idea', 'side-do', 'iso-guess', 'exterior', 'exterior-sum', 'substitute', 'double', 'half', 'half-arc', 'iat-card', 'confess',
    'same-arc', 'same-arc-card', 'semicircle-guess', 'semicircle-drag', 'semicircle-card', 'your-turn', 'your-turn-why', 'theater-again', 'theater-back',
    'theater-drag', 'takeaway', 'teaser'];
  for (let k = 1; k < order.length; k++) before(order[k - 1], order[k]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|theatre/i);
  for (const s of ['inscribed angle', 'intercepts', 'inscribed in', 'Inscribed Angle Theorem', 'Same Arc Corollary', 'Semicircle Corollary', 'Isosceles Triangle Theorem', 'Exterior Angle Sum Theorem']) assert.ok(all.includes(s), `names ${s}`);
  // each new word is defined in the beat where it first appears
  assert.match(g['inscribed-def'].learn, /\*inscribed angle\*/);
  assert.match(g.intercept.learn, /\*intercepts\*/);
  assert.match(g['inscribed-in'].learn, /\*inscribed in\*/);
  assert.match(g.theater.learn, /\*screen angle\*/);
  // exactly one your-turn beat and one confession, the confession after the proof
  assert.equal(ids.filter((id) => id === 'your-turn').length, 1);
  assert.equal((all.match(/I have to confess/g) || []).length, 1);
  assert.match(g.confess.learn, /^I have to confess/);
  await ctx.close();
});

test('a takeaway beat states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('theater-drag'));
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /An inscribed angle measures half of the arc it intercepts/); assert.match(t, /Same Arc Corollary/); assert.match(t, /Semicircle Corollary/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
