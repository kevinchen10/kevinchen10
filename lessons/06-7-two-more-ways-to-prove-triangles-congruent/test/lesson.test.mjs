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
const base = mkdtempSync(join(tmpdir(), 'ch6l7-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '06-7-two-more-ways-to-prove-triangles-congruent');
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
async function explore(page, id) {
  if (id === 'ssa-explore') { await dragWorld(page, polar([5, 0], 3.4, 70), polar([5, 0], 3.4, 92.5)); await dragWorld(page, polar([5, 0], 3.4, 92.5), polar([5, 0], 3.4, 157.5)); return; }
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'aas-guess': ['yes', 'no'], 'aaa-guess': ['no', 'yes'], 'hl-guess': ['yes', 'no'], 'hl-proof-2': ['sas', 'asa'], 'five-guess': ['no', 'yes'], 'your-turn': ['d112', 'd56'] };
const TAP = {};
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
  assert.equal(beats[1].id, 'glider');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Two More Ways to Prove Triangles Congruent');
  assert.equal(await page.title(), 'Two More Ways to Prove Triangles Congruent');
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
  const cases = [['aas-guess', 'no', /^They must be congruent/], ['aaa-guess', 'yes', /^Not so: here △DEF has the same three angles but is 1\.5 times as big/],
    ['hl-guess', 'no', /^They must be congruent\. It looks like SSA/], ['hl-proof-2', 'asa', /^ASA needs two pairs of angles/], ['hl-proof-2', 'sss', /^SSS needs GE\s*=\s*AB, which we don’t know yet/],
    ['five-guess', 'yes', /^No: △DEF is 1\.5 times as big\. AB = DF, yet AB is across from ∠C/], ['your-turn', 'd68', /^68° doubles ∡ITN/], ['your-turn', 'd124', /^124° is 180 − 56, but ∠MIN isn’t a supplement of ∠NIT/]];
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

test('your turn: the tempting 56° gets its own explanation and a red cross; 112° gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="d56"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /^56° is only ∡NIT, the lower half\./);
  assert.match(t, /By HL, △IMT ≅ △INT, so the upper half is 56° too: ∡MIN = 112°/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="d112"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^112°: △IMT ≅ △INT by HL \(shared hypotenuse IT, legs IM = IN\), so ∡MIT = 56° too, and 56 \+ 56 = 112/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers: glider 36.2° and 99°; AAS 50°, 70°, 60°, BC = 3.2; AAA 1.5 times; SSA landings; right case; HL 3-4-5; five parts; IMTN x = 4', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => ({ gl: window.FIG.GL, aas: window.FIG.aasShape(50, 70), off: window.FIG.AAS_OFF, a1: window.FIG.AAA1, a2: window.FIG.AAA2, ssa: window.FIG.SSA, rc: window.FIG.RC,
    hl: window.FIG.HL_WIDE, hln: window.FIG.HL_NARROW, f1: window.FIG.FIVE1, f2: window.FIG.FIVE2, cm: window.FIG.CM, imt: window.FIG.IMT, shapes: window.FIG.AAS_SHAPES }));
  const r = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const a3 = (P, a, b, c) => { const m = CH6.angles3(P[a], P[b], P[c]); return [m.A, m.B, m.C]; };
  // the glider: ∠1 = ∠2 ≈ 36.2°, ∠3 = ∠4 ≈ 99.0°, ∡B = ∡D ≈ 44.9°
  assert.deepEqual(a3(F.gl, 'A', 'B', 'C').map((v) => r(v)), [36.2, 44.9, 99]);
  assert.deepEqual(a3(F.gl, 'A', 'D', 'C').map((v) => r(v)), [36.2, 44.9, 99]);
  // AAS: 50°, 70°, 60° and BC = 3.2, at the plan's corners; every shape of the morph keeps BC = 3.2
  assert.deepEqual(a3(F.aas, 'A', 'B', 'C').map((v) => r(v)), [50, 70, 60]);
  assert.equal(r(len(F.aas.B, F.aas.C), 3), 3.2);
  assert.ok(Math.abs(F.aas.C[0] + 3.277) < 0.001 && Math.abs(F.aas.C[1] - 2.007) < 0.001, `C at ${F.aas.C}`);
  assert.deepEqual(F.off, [7.6, 0]);
  for (const [a, b] of F.shapes) {
    const s = await page.evaluate(([x, y]) => window.FIG.aasShape(x, y), [a, b]);
    assert.deepEqual(a3(s, 'A', 'B', 'C').map((v) => r(v)), [a, b, 180 - a - b]);
    assert.equal(r(len(s.B, s.C), 3), 3.2);
  }
  // AAA: the same angles, DEF 1.5 times as big
  assert.deepEqual(a3(F.a1, 'A', 'B', 'C').map((v) => r(v)), [50, 60, 70]);
  assert.deepEqual(a3(F.a2, 'D', 'E', 'F').map((v) => r(v)), [50, 60, 70]);
  assert.equal(r(len(F.a2.D, F.a2.E) / len(F.a1.A, F.a1.B), 3), 1.5);
  // SSA: ∡A = 35°, AB = 5, BC = 3.4 lands at C₂ and C₁ (fan angles 157.5° and 92.5°); C₁ is the one the swing from 70° meets first
  const spots = CH6.circleLine(F.ssa.B, F.ssa.bc, F.ssa.A, [Math.cos(35 * Math.PI / 180), Math.sin(35 * Math.PI / 180)]);
  assert.equal(spots.length, 2);
  assert.deepEqual(spots.map((p) => p.map((v) => r(v, 3))), [F.ssa.C2, F.ssa.C1]);
  const head = (p) => Math.atan2(p[1] - F.ssa.B[1], p[0] - F.ssa.B[0]) * 180 / Math.PI;
  assert.deepEqual(spots.map((p) => r(head(p))), [157.5, 92.5]);
  // the right case: one landing on the angle, the other below A
  assert.deepEqual(CH6.circleLine(F.rc.B, F.rc.bc, F.rc.A, [0, 1]).map((p) => r(p[1], 3)).sort((a, b) => a - b), [-2.939, 2.939]);
  // HL: right angles at C and F, AB = DE = 5, BC = EF = 4, FG = AC = 3, G on line DF; the phone layout is the same figure moved
  for (const P of [F.hl, F.hln]) {
    assert.equal(r(a3(P, 'C', 'A', 'B')[0]), 90); assert.equal(r(a3(P, 'F', 'D', 'E')[0]), 90);
    assert.equal(r(len(P.A, P.B), 3), 5); assert.equal(r(len(P.D, P.E), 3), 5);
    assert.equal(r(len(P.B, P.C), 3), 4); assert.equal(r(len(P.E, P.F), 3), 4);
    assert.equal(r(len(P.F, P.G), 3), 3); assert.equal(r(len(P.A, P.C), 3), 3);
    assert.ok(Math.abs(CH6.dist(P.G, P.D, P.F)) < 1e-9 && P.G[0] < P.F[0] && P.F[0] < P.D[0], 'G lies on ray DF past F');
    assert.equal(r(len(P.G, P.E), 3), 5);
  }
  // five parts: 5.4, 3.6, 2.4 cm and 8.1, 5.4, 3.6 cm; equal angles ≈ 20.7°, 32.1°, 127.2°
  const cm = (p, q) => r(len(p, q) / F.cm, 2);
  assert.deepEqual([cm(F.f1.A, F.f1.B), cm(F.f1.A, F.f1.C), cm(F.f1.B, F.f1.C)], [5.4, 3.6, 2.4]);
  assert.deepEqual([cm(F.f2.D, F.f2.E), cm(F.f2.D, F.f2.F), cm(F.f2.E, F.f2.F)], [8.1, 5.4, 3.6]);
  assert.deepEqual(a3(F.f1, 'A', 'B', 'C').map((v) => r(v)), [20.7, 32.1, 127.2]);
  assert.deepEqual(a3(F.f2, 'D', 'E', 'F').map((v) => r(v)), [20.7, 32.1, 127.2]);
  // IMTN: right angles at M and N, IM = IN, ∡NIT = 56° (x = 4: 16 + 40), ∡ITN = 34° (50 − 16), ∡MIN = 112°
  const x = 4;
  assert.equal(x * x + 10 * x, 56); assert.equal(50 - x * x, 34); assert.equal((x * x + 10 * x) + (50 - x * x), 90);
  assert.equal(r(a3(F.imt, 'N', 'I', 'T')[0]), 90); assert.equal(r(a3(F.imt, 'M', 'I', 'T')[0]), 90);
  assert.equal(r(len(F.imt.I, F.imt.M), 3), r(len(F.imt.I, F.imt.N), 3));
  assert.equal(r(a3(F.imt, 'I', 'T', 'N')[0]), 56); assert.equal(r(a3(F.imt, 'T', 'I', 'N')[0]), 34);
  assert.equal(r(a3(F.imt, 'I', 'M', 'N')[0]), 112);
  // on screen
  await goTo(page, await idx(page, 'imt-sub')); await settle(page); await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /x\s*=\s*4/); assert.match(t, /56\s*∘|56°/); assert.match(t, /34\s*∘|34°/);
  await goTo(page, await idx(page, 'ssa-setup')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /3\.4/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explore: Continue stays locked until side BC has landed in both spots', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'ssa-explore')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, polar([5, 0], 3.4, 70), polar([5, 0], 3.4, 92.5));
  assert.equal(await nextLocked(page), true);
  assert.match(await text(page, '#caption'), /^One triangle\. Is there another spot\?/);
  await dragWorld(page, polar([5, 0], 3.4, 92.5), polar([5, 0], 3.4, 120));
  assert.equal(await nextLocked(page), true, 'no landing at 120°');
  await dragWorld(page, polar([5, 0], 3.4, 120), polar([5, 0], 3.4, 157.5));
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Two spots, two different triangles\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, the proof ideas before the construction, names and words defined, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('two-halves', 'sas-recall'); before('aas-setup', 'aas-guess'); before('aas-guess', 'aas-idea'); before('aas-idea', 'aas-why'); before('aas-why', 'aas-name');
  before('aaa-setup', 'aaa-guess'); before('ssa-setup', 'ssa-explore'); before('ssa-explore', 'ssa-not'); before('legs-hyp', 'hl-guess');
  before('hl-guess', 'right-case'); before('hl-need', 'hl-goal'); before('hl-goal', 'hl-idea'); before('hl-idea', 'hl-copy'); before('hl-copy', 'hl-proof-1'); before('hl-proof-1', 'hl-right-g'); before('hl-right-g', 'hl-proof-2');
  before('hl-proof-4', 'hl-aas'); before('hl-aas', 'hl-name'); before('imt-x', 'imt-sub'); before('imt-sub', 'your-turn'); before('your-turn', 'resolve');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  assert.ok(!ids.some((id) => g[id].learn && g[id].learn.includes('I have to confess')), 'this lesson takes nothing back');
  for (const s of ['AAS Congruence Theorem', 'HL Congruence Theorem', 'Third Angles Corollary', 'Isosceles Triangle Theorem', 'Right Triangle Corollary']) assert.ok(all.includes(s), `names ${s}`);
  assert.ok(g['legs-hyp'].learn.includes('*hypotenuse*') && g['legs-hyp'].learn.includes('*legs*'));
  // ∡ is explained where it first appears in a caption
  const first = ids.findIndex((id) => g[id].learn && g[id].learn.includes('∡'));
  assert.equal(ids[first], 'ssa-setup');
  assert.match(g['ssa-setup'].learn, /∡A = 35° \(the measure of ∠A\)/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['aas-guess', /always|congruent by AAS/i], ['aaa-guess', /not always|size/i], ['hl-guess', /\bHL Congruence|always/i]]) {
    for (const p of ids.slice(Math.max(0, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  // the card wording is the takeaway's
  assert.match(g['aas-name'].learn, /AAS \(angle, angle, side\) Congruence Theorem/);
  assert.match(g['hl-name'].learn, /HL Congruence Theorem: H for hypotenuse, L for leg/);
  await ctx.close();
});

test('book examples: the glider resolves with its own three sets of parts, and there is exactly one your-turn beat', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const ids = Object.keys(g);
  // the resolve uses the sail's own conditions (SAS, ASA, SSS) and answers the opening question with AAS and HL
  assert.match(g.resolve.learn, /SAS, ASA or SSS/);
  assert.match(g.resolve.learn, /AAS for any triangles, HL for right ones/);
  assert.match(g.resolve.answer, /AB = AD, ∠1 = ∠2/); assert.match(g.resolve.answer, /∠3 = ∠4/); assert.match(g.resolve.answer, /BC = DC/);
  assert.doesNotMatch(JSON.stringify(g.resolve), /∠B = ∠D|∡B = ∡D/, 'no made-up glider condition');
  // one practice beat only: the second practice set (△SAV and △ORY) is gone
  assert.deepEqual(ids.filter((id) => /^Your turn/.test(g[id].learn || '')), ['your-turn']);
  assert.ok(!ids.some((id) => id.startsWith('sav')));
  await goTo(page, ids.indexOf('resolve')); await settle(page); await page.waitForTimeout(300);
  const t = await screen(page);
  for (const r of ['SAS', 'ASA', 'SSS', 'AAS', 'HL']) assert.ok(t.includes(r), `the resolve shows ${r}`);
  assert.deepEqual(errors, []);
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
  assert.match(t, /AAS Congruence Theorem: two angles and the side opposite one of them prove triangles congruent/);
  assert.match(t, /HL Congruence Theorem: the hypotenuse and a leg prove right triangles congruent, and only right triangles/);
  assert.match(t, /Not enough: AAA/); assert.match(t, /Not enough: SSA/); assert.match(t, /Equal parts must correspond/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
