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
const base = mkdtempSync(join(tmpdir(), 'ch16l4-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '16-4-the-triangle-angle-sum-theorem-revisited');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 38;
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
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.trim(); }, sel);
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
// the player glues punctuation to a formula with a word joiner (U+2060); the captions are compared without it
const captionOf = async (page) => (await text(page, '#caption')).replace(/\u2060/g, '');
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
  assert.equal(beats[1].id, 'mountains');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Triangle Angle Sum Theorem Revisited');
  assert.equal(await page.title(), 'The Triangle Angle Sum Theorem Revisited');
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


test('the held prediction: saved at lob-q, judged at lob-judge with the table filled; each pick gets its own caption', async () => {
  for (const [opt, re] of [
    ['less', /^Your prediction was right: in Lobachevskian geometry every triangle’s angles add to less than 180°/],
    ['eq', /^Exactly 180° needs the Parallel Postulate\. With the Lobachevskian Postulate in its place/],
    ['more', /^More than 180° is the Riemannian answer, as on a sphere/],
  ]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'lob-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'lob-judge')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    const t = await bodyText(page);
    for (const s of ['Euclidean', 'Lobachevskian', 'Riemannian', 'angle sum of a triangle', 'less than 180', 'more than 180']) assert.ok(t.includes(s), s);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the held Gauss guess: saved at gauss-q, judged at resolve; each pick gets its own caption', async () => {
  for (const [opt, re] of [
    ['none', /^Back to Gauss\. A few seconds may be measuring error, and his triangle counts as small/],
    ['riem', /^A few seconds over 180° proves nothing: it could be measuring error/],
    ['euc', /^About 180° proves nothing either: in both new geometries a triangle this small/],
  ]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'gauss-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved\. First, let’s prove/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.ok((await bodyText(page)).includes('110 km'));
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the wrong builds and the wrong angle each get their own reason', async () => {
  const a = await guessWith(LAPTOP, 'th3-idea', 'par');
  assert.match(await captionOf(a.page), /^That is the Euclidean proof, and it needs the Parallel Postulate/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'th3-pick', 'a6');
  assert.match(await captionOf(b.page), /^No: ∠6 lies in △AEG, the partner of △CEH/);
  // the tapped equilateral question was cut: the facts that fail start with the pair of triangles
  assert.equal(await idx(b.page, 'equi-q'), -1);
  assert.equal(await idx(b.page, 'broken'), await idx(b.page, 'quad-done') + 1);
  await b.ctx.close();
  const d = await guessWith(LAPTOP, 'sim-q', 'yes');
  assert.match(await captionOf(d.page), /^Surprisingly, no\. In Lobachevskian geometry, similar triangles must be congruent/);
  assert.deepEqual(d.errors, []);
  await d.ctx.close();
});

test('the angle-sum proof runs to ∡A + ∡B + ∡C < 180°; the corollary to 360°; the exterior angle beats the remote two', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id, ms = 3000) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(ms); return readout(page); };
  assert.match(await at('th3-need'), /∡A\+∡B\+∡C<180°\?/);
  assert.match(await at('th3-acute'), /∡1\+∡2\+∡3\+∡4<180°/);
  assert.match(await at('th3-sub'), /∡5\+∡2\+∡3\+∡6<180°/);
  let r = await at('th3-done');
  assert.match(r, /∡A\+∡B\+∡C<180°/); assert.match(r, /LobachevskianAngleSumTheorem/);
  assert.match(await at('quad-cor'), /∡1\+∡B\+∡2\+∡3\+∡D\+∡4<360°/);
  r = await at('quad-done');
  assert.match(r, /∡A\+∡B\+∡C\+∡D<360°/); assert.match(r, /LobachevskianQuadrilateralCorollary/);
  assert.match(await at('exterior'), /∡E\+∡D<∡2/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the sphere: at 30° the sum is 202.1°; small and big triangles open Continue', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'size')); await settle(page); await page.waitForTimeout(500);
  let r = await readout(page);
  assert.match(r, /anglesum=202\.1°/); assert.doesNotMatch(r, /side/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="size"]', '[data-spot="small"]');
  r = await readout(page);
  assert.match(r, /anglesum=180\.[4-7]°/);
  assert.match(await bodyText(page), /a small triangle and a big one: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="size"]', '[data-spot="big"]');
  r = await readout(page);
  assert.match(r, /anglesum=25\d\.\d°/);
  assert.match(await bodyText(page), /a small triangle and a big one: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^As the triangle shrinks, its sum comes ever closer to 180°\. Lobachevskian triangles do the same, from below\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the similarity proof: ∡1 = ∡D and ∡2 = ∡F, the four make 360°, DGHF ends it, and the theorem follows', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id, ms = 3500) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(ms); return readout(page); };
  assert.match(await at('th4-angles'), /∡1=∡A,∡2=∡C/);
  assert.match(await at('th4-similar'), /∡1=∡D,∡2=∡F/);
  assert.match(await at('th4-sum'), /∡D\+∡F\+∡3\+∡4=360°/);
  const r = await at('th4-contra', 4000);
  assert.match(r, /∡D\+∡F\+∡3\+∡4<360°/); assert.match(r, /LobachevskianQuadrilateralCorollary/);
  assert.match(await captionOf(page), /by the Lobachevskian Quadrilateral Corollary, under 360°\. Contradiction!$/);
  assert.match(await at('th4-done'), /LobachevskianSimilarityTheorem/);
  assert.match(await captionOf(page), /^So the supposition was false/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: "Still exactly 90°" gets its own explanation and a red cross; "Less than 90°" is right; then ∡2 + ∡3 < 90°', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'eq');
  assert.match(await captionOf(a.page), /^90° rests on a 180° angle sum\. Here the angles of △ALB add to twice ∡ALB, and that is under 180°: ∡ALB is less than 90°\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'lt');
  assert.match(await captionOf(page), /^Yes\. UA = UL = UB, so both small triangles are isosceles/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-sum')); await settle(page); await page.waitForTimeout(3500);
  assert.match(await readout(page), /∡2\+∡2\+∡3\+∡3<180°/);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(3500);
  assert.match(await captionOf(page), /^“Still 90°” trusts a corollary proved with a 180° sum\./);
  const r = await readout(page);
  assert.match(r, /∡2\+∡3<90°/); assert.match(r, /∡ALB=∡2\+∡3/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, US spelling, no confession, one your turn, and the cards with their names', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  for (const [a, b] of [['mountains', 'predictions'], ['predictions', 'lob-q'], ['lob-q', 'th3-done'], ['th3-need', 'th3-idea'], ['th3-idea', 'th3-build'],
    ['th3-done', 'lob-judge'], ['lob-judge', 'quad-cor'], ['sim-q', 'th4-need'], ['th4-need', 'th4-sides'], ['th4-sides', 'th4-idea'], ['th4-idea', 'th4-copy'], ['th4-contra', 'th4-done'], ['th4-done', 'your-turn'],
    ['your-turn', 'your-turn-sum'], ['your-turn-sum', 'your-turn-why'], ['your-turn-why', 'resolve'], ['gauss-q', 'resolve'], ['resolve', 'stars']]) before(a, b);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.equal(g.filter((x) => /^Your turn/.test(x.learn || '')).length, 1);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|kilometre/i);
  for (const [id, name] of [['th3-done', 'Lobachevskian Angle Sum Theorem'], ['quad-done', 'Lobachevskian Quadrilateral Corollary'], ['th4-done', 'Lobachevskian Similarity Theorem']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await goTo(page, await idx(page, 'rules')); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['exactly one', 'more than one', 'none', 'right', 'acute', 'obtuse', 'less than 180', 'more than 180']) assert.ok(t.includes(s), s);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser points on', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'rules');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['less than 180°', 'less than 360°', 'more than 180°', 'close to 180°', 'no scale models']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /Two numbers can pin down any point/);
  assert.ok((await bodyText(page)).includes('(3,'));
  assert.deepEqual(errors, []);
  await ctx.close();
});
