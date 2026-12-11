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
const base = mkdtempSync(join(tmpdir(), 'ch6l1-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '06-1-proving-lines-parallel');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 46;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 }).then((h) => h.jsonValue()).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function tapWorld(page, p) { const [x, y] = await page.evaluate((q) => window.scene.cam.toScreen(q), p); await page.mouse.click(x, y); }
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// turn l2 with the arrow keys on its handle: each press turns it by 1 degree (left = down)
async function turnKeys(page, key, n) {
  await page.locator('[data-turn="l2"]').first().focus();
  for (let i = 0; i < n; i++) await page.keyboard.press(key);
  await page.waitForTimeout(150);
}
// answer the guess on the current beat (a right answer unless `wrong`)
async function answer(page, id, wrong) {
  const opt = { walk: ['no', 'yes'], predict: ['never', 'near'], bigger: ['two', 'same'], 'same-side-test': ['supp', 'vert'], 'your-turn': ['ck', 'ya'] };
  const ang = { 'find-corresponding': [7, 6], 'alternate-pair': [5, 6], 'alt-test': [2, 1] };
  if (opt[id]) await page.locator(`[data-opt="${opt[id][wrong ? 1 : 0]}"]`).click();
  else if (ang[id]) await page.locator(`[data-angle="${ang[id][wrong ? 1 : 0]}"]`).first().click();
  else throw new Error(`no answer for ${id}`);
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
  assert.equal(beats[1].id, 'horizon');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Proving Lines Parallel');
  assert.equal(await page.title(), 'Proving Lines Parallel');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = /\x6aacobs|\x68arold|exercise \d/i;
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
          await turnKeys(page, 'ArrowLeft', 10);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('the lesson\'s numbers: 65° and 55°, C 18 units from B, about 183 units at 64°, never at 65°, again on the left past it', async () => {
  // the measures as the shared helper computes them for this figure
  const d = CH6.crossAngles(65, 0, 10);
  assert.equal(d[2], 65); assert.equal(d[6], 55); assert.equal(d[7], 55); assert.equal(d[1], 115);
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  assert.equal(Math.round(await page.evaluate(() => window.FIG.meetUnits(10))), 18);
  assert.equal(Math.round(await page.evaluate(() => window.FIG.meetUnits(1))), 183);
  const C = await page.evaluate(() => window.FIG.C);
  assert.ok(Math.abs(C[0] - 4.797) < 0.001 && C[1] === 1.6);
  await goTo(page, await idx(page, 'predict')); await settle(page);
  let t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /65°/); assert.match(t, /55°/); assert.match(t.replace(/\s+/g, ' '), /C: 18 units from B/);
  await page.locator('[data-opt="far"]').click();
  await finishGuess(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'turn-l2' && document.body.dataset.mode === 'exploring', null, { timeout: 60000 });
  assert.equal(await nextLocked(page), true, 'Continue is locked until ∡6 is 65°');
  await turnKeys(page, 'ArrowLeft', 9);
  t = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  assert.match(t, /∡6\s*=\s*64\s*[°∘]/); assert.match(t, /C: 183 units from B/);
  assert.equal(await nextLocked(page), true);
  await turnKeys(page, 'ArrowLeft', 1);
  t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /never meet/);
  assert.equal(await nextLocked(page), false, 'Continue unlocks at 65°');
  // picked "farther to the right": no "As you guessed"
  assert.doesNotMatch(await text(page, '#caption'), /As you guessed/);
  assert.match(await text(page, '#caption'), /At exactly 65°, the lines never meet/);
  // past 65° the lines meet on the left: the arrow at the left edge
  await turnKeys(page, 'ArrowLeft', 10);
  const past = await page.waitForFunction(() => document.querySelector('[data-turn="l2"]').getAttribute('aria-valuenow') === '-10' && document.body.innerText.replace(/\s+/g, ' ').includes('units from B'), null, { timeout: 10000 }).then(() => true, () => false);
  const now = await page.evaluate(() => document.querySelector('[data-turn="l2"]').getAttribute('aria-valuenow'));
  assert.ok(past, `past 65° the lines meet again, with an edge arrow (turn at ${now})`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('turning l2: a learner who predicted "Nowhere" is told the guess was right', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'predict')); await settle(page);
  await page.locator('[data-opt="never"]').click();
  await finishGuess(page);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'turn-l2' && document.body.dataset.mode === 'exploring', null, { timeout: 60000 });
  await turnKeys(page, 'ArrowLeft', 10);
  assert.match(await text(page, '#caption'), /^As you guessed: at 64°, C is about 183 units away/);
  await ctx.close();
});

test('the indirect proof: the Exterior Angle Theorem gives ∡2 > ∡6, and "equal" is explained as the given, which the triangle contradicts', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'bigger')); await settle(page);
  await page.locator('[data-opt="same"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /Equal is what we were given/); assert.doesNotMatch(t, /what we supposed/); assert.match(t, /Exterior Angle Theorem/); assert.match(t, /∡2 > ∡6/);
  await ctx.close();
});

test('your turn: the tempting y ∥ a gets its own explanation and a cross; c ∥ k gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="ya"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /y ∥ a was the answer for ∡1 = ∡2/);
  assert.match(t, /a is the transversal/);
  assert.match(t, /c ∥ k/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="ck"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^c ∥ k \(double marks: a second parallel pair\)\. Both angles have a side on line a/);
  await b.ctx.close();
});

test('first-timer order: things are shown before they are named or asked about; directions name the control', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('above', 'names'); before('names', 'parallel-def'); before('walk', 'one-place'); before('one-place', 'crossing'); before('crossing', 'transversal');
  before('four-angles', 'interior'); before('corresponding', 'find-corresponding'); before('alternate', 'alternate-pair');
  before('predict', 'turn-l2'); before('triangle', 'exterior'); before('exterior', 'remote'); before('remote', 'bigger');
  before('seem', 'how-never'); before('how-never', 'suppose');
  before('contradiction', 'theorem'); before('alt-test', 'alt-name'); before('two-perp', 'two-perp-name'); before('four-lines', 'your-turn');
  // exactly one "your turn"
  assert.equal(ids.filter((x) => /your-turn/.test(x)).length, 1);
  assert.ok(!ids.includes('which-transversal'), 'the extra transversal quiz is gone');
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /I have to confess/);
  const turn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'turn-l2').guide);
  assert.match(turn.learn, /white handle on ℓ₂/); assert.match(turn.teach, /white handle on ℓ₂/);
  // the theorem names appear as named in the chapter plan
  for (const s of ['Corresponding Angles Test', 'Alternate Interior Angles Test', 'Same-Side Interior Angles Test', 'Two Perpendiculars Test']) {
    assert.ok(all.includes(s), `the guide names the ${s}`);
  }
  await ctx.close();
});

test('a takeaway beat states the four tests on screen, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
  assert.match(t, /8 angles/);
  assert.match(t, /Corresponding angles equal → parallel/);
  assert.match(t, /Alternate interior angles equal → parallel/);
  assert.match(t, /Same-side interior angles add to 180° → parallel/);
  assert.match(t, /Two lines perpendicular to a third line \(in a plane\) → parallel/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('a wrong angle pick stays yellow beside the blue truth, after the pairs flash', async () => {
  for (const id of ['find-corresponding', 'alternate-pair']) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, id)); await settle(page);
    await page.locator('[data-angle="6"]').first().click();
    await finishGuess(page);
    await page.waitForTimeout(300);
    const yellow = await page.evaluate(() => [...document.querySelectorAll('svg path')].some((p) => /^#ffff00$/i.test(p.getAttribute('stroke') || '') && p.getAttribute('opacity') !== '0'));
    assert.ok(yellow, `${id}: the yellow pick of angle 6 is still on screen`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('moving equations: each corollary rewrites its line in place and reaches ∡2 = ∡6', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const rows = () => page.evaluate(() => [...document.querySelectorAll('#hud .lbl, .lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => (e.querySelector('.katex-html') || e).textContent.replace(/\s+/g, '')));
  for (const [id, right] of [['alt-test', 2], ['same-side-test', 'supp']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    if (typeof right === 'number') await page.locator(`[data-angle="${right}"]`).first().click();
    else await page.locator(`[data-opt="${right}"]`).click();
    await finishGuess(page);
    const r = await rows();
    if (id === 'same-side-test') {
      assert.ok(r.includes('∡2+∡4=∡4+∡6'), `${id}: 180° is replaced by ∡4 + ∡6 from the given (rows: ${r.join(' | ')})`);
      assert.ok(r.some((x) => /^∡2=∡6\(take∡4frombothsides\)$/.test(x)), `${id}: then ∡2 = ∡6, taking ∡4 from both sides (rows: ${r.join(' | ')})`);
    } else assert.ok(r.includes('∡2=∡6'), `${id}: the rewritten row reads ∡2 = ∡6 (rows: ${r.join(' | ')})`);
  }
  await goTo(page, await idx(page, 'two-perp')); await settle(page);
  await page.waitForTimeout(300);
  assert.ok((await rows()).includes('∡2=∡6'), 'two-perp: 90° gives way to ∡6');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('color-linked captions: t is lavender, the gold pair is gold, no caption has more than three tinted symbols', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const tinted = () => page.evaluate(() => [...document.querySelectorAll('#caption .tint, #caption [style*="color"]')].map((e) => ({ t: e.textContent.replace(/\s+/g, ''), c: getComputedStyle(e).color })));
  await goTo(page, await idx(page, 'corresponding')); await settle(page);
  const c = await tinted();
  assert.ok(c.some((x) => /∠2/.test(x.t) && x.c === 'rgb(240, 172, 95)'), '∠2 is gold in the words');
  assert.ok(c.some((x) => /t/.test(x.t) && x.c === 'rgb(192, 140, 232)'), 't is lavender in the words');
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    const k = new Set((await tinted()).map((x) => x.t.replace(/[∠∡]/, '∠'))).size;
    assert.ok(k <= 3, `beat ${i}: ${k} tinted symbols`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('"ℓ₁ ∥ ℓ₂" is on screen only while it is claimed or proved, never beside lines that meet or a test still being argued', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const labelShown = () => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0' && e.style.opacity !== '0')
    .some((e) => (e.querySelector('.katex-html') || e).textContent.replace(/[\s\u200b]+/g, '') === 'ℓ1∥ℓ2'));
  for (const [id, shown] of [['claim', true], ['predict', false], ['any-tilt', false], ['theorem', true], ['alt-test', false], ['alt-name', true], ['same-side-test', false], ['two-perp', false], ['two-perp-name', true]]) {
    await goTo(page, await idx(page, id)); await settle(page);
    await page.waitForTimeout(200);
    assert.equal(await labelShown(), shown, `${id}: the label is ${shown ? 'missing' : 'still on screen'}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
