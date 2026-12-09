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
const base = mkdtempSync(join(tmpdir(), 'ch12l2-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '12-2-tangents');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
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
const RAD = Math.PI / 180;
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
// a handle on a circle about c (radius r) walks from one angle to the next
async function walk(page, c, r, from, degs) { let d = from; for (const t of degs) { await dragWorld(page, polar(c, r, d), polar(c, r, t)); d = t; } }
async function explore(page, id) {
  if (id === 'turn-line') return walk(page, [0, -3], 2.4, -30, [-20, 45, 0]);
  if (id === 'drag-contact') return walk(page, [0, 0], 3, 270, [330, 30, 200]);
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'fly-guess': ['ahead', 'out'], 'angle-guess': ['a90', 'depends'], 'sas-guess': ['eq', 'long'], 'iso-guess': ['b90', 'b45'], 'your-turn': ['d8', 'd22'] };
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
  assert.equal(beats[1].id, 'whirl');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Tangents');
  assert.equal(await page.title(), 'Tangents');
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
  const cases = [['angle-guess', 'depends', /^It doesn’t seem to depend on the circle: here it looks like exactly 90°\./], ['angle-guess', 'less', /^It looks like exactly 90°\./],
    ['sas-guess', 'long', /^By S\.A\.S\. the two triangles are congruent, so OD = OA exactly\./],
    ['iso-guess', 'b45', /^45° would fit if the 90° were between the equal sides\./], ['iso-guess', 'bany', /^It can: the Isosceles Triangle Theorem/],
    ['your-turn', 'd22', /^That treats 17 as a leg\./], ['your-turn', 'd2', /^2 is 17 − 15/],
    ['fly-guess', 'out', /^It doesn’t fly outward along the rope’s line\./, 'fly-resolve'],
    ['fly-guess', 'curve', /^Nothing keeps it curving once the rope is let go\./, 'fly-resolve']];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re, judged] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      // the hook's guess is held: it is judged at the end, in fly-resolve
      if (judged) { await goTo(page, await idx(page, judged)); await settle(page); await page.waitForTimeout(200); }
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting 22.7 gets its own explanation and a red cross; 8 gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="d22"]').click();
  await finishGuess(page);
  assert.equal(await text(page, '#caption'), 'That treats 17 as a leg. The tangent meets the radius at D at 90°, so BN is the hypotenuse. Here’s the fix.');
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  // the explanation two beats on names the tempting answer and why it fails
  await goTo(page, await idx(page, 'your-turn-solve')); await settle(page);
  assert.match(await text(page, '#caption'), /about 22\.7\) treats BN as a leg, but BN faces the right angle/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="d8"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 8\. The right angle at D makes BN the hypotenuse\./);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers: r = 3, CD = CA and OD = 3, BD = 15, BN = 17, DN = 8', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const W = await page.evaluate(() => window.FIG.W);
  const r = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  assert.equal(W.R, 3);
  const { A, C, D } = W.PROOF;
  assert.equal(r(len(C, A), 3), r(len(C, D), 3));
  assert.equal(r(len([0, 0], D), 6), 3);
  assert.deepEqual(C.map((v) => r(v, 3)), [1.299, -2.25]);
  assert.equal(r(len(C, A), 3), 1.5);
  // circle N is drawn at 1 world unit per 5 units: BD = 15, BN = 17, DN = 8
  const Y = Object.fromEntries(['N', 'D', 'B'].map((k) => [k, W.YT[k].map((v) => v * W.YT.SCALE)]));
  assert.equal(r(len(Y.B, Y.D)), 15); assert.equal(r(len(Y.B, Y.N)), 17); assert.equal(r(len(Y.D, Y.N)), 8);
  assert.equal(r(W.YT.R * W.YT.SCALE), 8);
  // on screen: the your-turn labels and the working
  await goTo(page, await idx(page, 'your-turn')); await settle(page); await page.waitForTimeout(300);
  let t = await screen(page);
  assert.match(t, /\b15\b/); assert.match(t, /\b17\b/);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /DN\s*2\s*\+\s*15\s*2\s*=\s*17\s*2/);
  await goTo(page, await idx(page, 'your-turn-solve')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /289\s*[−-]\s*225\s*=\s*64/); assert.match(t, /DN\s*=\s*8/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the turning line: one point only at 90° with OA, and Continue waits for it', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => [-30, -20, 0, 30, 45].map((t) => ({ t, ang: window.FIG.angleWithOA(t), n: window.FIG.pointsOn(t), q: window.FIG.second(t) })));
  for (const { t, ang, n, q } of F) {
    assert.equal(ang, 90 - t);
    assert.equal(n, t === 0 ? 1 : 2);
    assert.ok(Math.abs(Math.hypot(q[0], q[1]) - 3) < 1e-9, `the second point lies on the circle at ${t}`);
  }
  await goTo(page, await idx(page, 'turn-line')); assert.equal(await settle(page), 'exploring');
  await walk(page, [0, -3], 2.4, -30, [-20, 45, 30]);
  await page.waitForTimeout(300);
  assert.equal(await nextLocked(page), true, 'three angles without the one-point angle keep Continue locked');
  assert.match(await text(page, '#caption'), /^Now find the angle where the line shares only one point with the circle\./);
  await walk(page, [0, -3], 2.4, 30, [0]);
  await page.waitForTimeout(400);
  assert.match(await text(page, '#caption'), /^Only at 90° does the line meet the circle just once\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, the need before the idea before the proof, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('whirl', 'paths'); before('paths', 'fly-guess'); before('meet-count', 'tangent-card'); before('tangent-card', 'angle-guess');
  before('angle-guess', 'turn-line'); before('turn-line', 'indirect'); before('indirect', 'need-point'); before('need-point', 'foot');
  before('foot', 'foot-c'); before('foot-c', 'mirror'); before('mirror', 'sas-guess'); before('sas-guess', 'two-points'); before('two-points', 'tr-card');
  before('tr-card', 'converse-q'); before('converse-q', 'converse-suppose'); before('converse-suppose', 'iso-guess'); before('iso-guess', 'converse-do');
  before('converse-do', 'converse-card'); before('converse-card', 'your-turn'); before('your-turn', 'fly-resolve'); before('fly-resolve', 'phrase');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  for (const s of ['Tangent Radius Theorem', 'Converse of the Tangent Radius Theorem', 'Pythagorean Theorem', 'Perpendicular Through a Point off a Line', 'point of contact', 'S.A.S.', 'Isosceles Triangle Theorem']) assert.ok(all.includes(s), `names ${s}`);
  // exactly one your-turn beat, and no confession in this lesson
  assert.equal(ids.filter((id) => id === 'your-turn').length, 1);
  assert.doesNotMatch(all, /I have to confess/);
  await ctx.close();
});

test('a takeaway beat states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('phrase'));
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /meets its circle at exactly one point/); assert.match(t, /Tangent Radius Theorem/); assert.match(t, /where the radius meets the circle is a tangent/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
