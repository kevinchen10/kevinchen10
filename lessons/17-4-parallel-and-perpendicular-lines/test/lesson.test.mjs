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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch17l4-')), '17-4-parallel-and-perpendicular-lines'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 39;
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
// the KaTeX labels on stage, as plain text without spaces (a fraction reads bottom first: 3/4 is "43")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/=/g, '≠').replace(/[\s​]/g, ''); }));
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
async function tapWorld(page, a) {
  const p = await page.evaluate((x) => window.scene.cam.toScreen(x), a);
  await page.mouse.click(p[0], p[1]);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const plain = (s) => s.replace(/[​]/g, '');
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Parallel and Perpendicular Lines');
  assert.equal(await page.title(), 'Parallel and Perpendicular Lines');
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
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        const tries = [...new Set(opts)].map((o) => () => page.locator(`[data-opt="${o}"]`).first().click());
        for (const t of tries) {
          await goTo(page, i); await settle(page);
          await t(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});



const captionOf = (page) => text(page, '#caption');
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
const ORDER = ['quote', 'runner', 'grid', 'ab-cd', 'cd-de', 'puzzle', 'direction', 'par-explore', 'need-par', 'idea-par', 'triangles', 'corr',
  'asa-guess', 'divide', 'm-equal', 'card-par', 'perp-explore', 'product-guess', 'need-perp', 'idea-perp', 'cut', 'altitude', 'which-result',
  'mean-eq', 'read-m1', 'read-m2', 'm1', 'm2-solve', 'm2-flip', 'sub-m2', 'product', 'card-perp', 'nonvertical', 'confess', 'your-turn', 'your-turn-why', 'resolve',
  'takeaway', 'teaser'];

test('the runner: AB and CD both have slope 4/5, DE −5/4; each wrong pick gets its own reason', async () => {
  for (const [opt, re] of [['flip', /^Count again: both go 5 across and 4 up/], ['neg', /^Both climb from left to right, so both rises are \+4/], ['both', /^Right: from B to A, and from D to C, the run is 5/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'ab-cd', opt);
    assert.match(await captionOf(page), re);
    const t = await lbl(page);
    assert.equal(t.filter((x) => x === '5').length, 2, `two runs of 5: ${t.join('|')}`);
    assert.equal(t.filter((x) => x === '4').length, 2, `two rises of 4: ${t.join('|')}`);
    assert.equal(t.filter((x) => x === '54').length, 2, `two slopes 4/5: ${t.join('|')}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  for (const [opt, re] of [['m45', /^From E to D the run is 4 and the rise is −5/], ['p54', /^DE goes downhill from E to D, so its rise is −5, not 5/], ['m54', /^Right: from E to D the run is 4/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'cd-de', opt);
    assert.match(await captionOf(page), re);
    const t = await lbl(page);
    assert.ok(t.includes('4') && t.includes('−5') && t.includes('−45'), `DE's legs 4 and −5 and slope −5/4: ${t.join('|')}`);
    await ctx.close();
  }
});

test('parallel lines: Continue opens after three positions, one downhill; m₁ and m₂ stay equal', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'par-explore');
  assert.equal(await nextLocked(page), true);
  const readout = async () => { const t = await lbl(page); return [t.find((x) => /^m1=/.test(x)), t.find((x) => /^m2=/.test(x))]; };
  let [a, b] = await readout();
  assert.equal(a.slice(2), b.slice(2));
  await dragWorld(page, [0.298, 2.928], [-1.479, 3.954]);
  await dragWorld(page, [-1.479, 3.954], [0.954, 1.521]);
  await dragWorld(page, [0.954, 1.521], [0.598, -0.5]);
  [a, b] = await readout();
  assert.equal(a.slice(2), b.slice(2));
  assert.match(a, /−/, 'a downhill slope is negative');
  assert.equal(await nextLocked(page), false);
  assert.match(await bodyText(page), /positions tried: 3 of 3\s+● one going downhill/);
  assert.match(await captionOf(page), /^Every time, m/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('three uphill positions are not enough: one must go downhill', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'par-explore');
  await dragWorld(page, [0.298, 2.928], [-1.479, 3.954]);
  await dragWorld(page, [-1.479, 3.954], [0.954, 1.521]);
  await dragWorld(page, [0.954, 1.521], [1, 1]);
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /positions tried: 3 of 3\s+○ one going downhill/);
  await ctx.close();
});

test('the parallel proof: A.S.A. gives PR = SU, the runs fly in, and the fractions become m₁ = m₂', async () => {
  for (const [opt, re] of [['sim', /^They're more than similar/], ['none', /^We have equal angles at Q and T/], ['asa', /^Right: equal angles at Q and T, equal runs/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'asa-guess', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, 'PR=SU');
    await ctx.close();
  }
  for (const [opt, re] of [['meet', /^Parallel lines never meet/], ['long', /^Lines go on forever/], ['tri', /^Right: draw a right triangle on each line with the same run/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'idea-par', opt);
    assert.match(await captionOf(page), re);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await at(page, 'divide');
  await hasL(page, 'QRPR=TUSU');
  await at(page, 'm-equal');
  await hasL(page, 'm1=m2');
  assert.ok(!(await lbl(page)).some((x) => x === 'QR=TU'), 'the note QR = TU is gone');
  await at(page, 'card-par');
  assert.match(await bodyText(page), /Parallel Slopes Theorem/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('perpendicular lines: three slopes unlock; the product row opens after the guess and reads −1', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'perp-explore');
  assert.equal(await nextLocked(page), true);
  await hasL(page, 'm1=54');
  await hasL(page, 'm2=−45');
  assert.ok(!(await lbl(page)).some((x) => /^m1m2/.test(x)), 'no product row yet');
  await dragWorld(page, [5, 4], [2, 1]);
  await hasL(page, 'm2=−2');
  await dragWorld(page, [2, 1], [3, -2]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [3, -2], [1, 3]);
  await hasL(page, 'm2=−31');
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^Look at your pairs of slopes/);
  assert.deepEqual(errors, []);
  await ctx.close();
  for (const [opt, re] of [['p1', /^A number times its flip is 1, but one slope is negative/], ['zero', /^Neither slope is 0/], ['dep', /^Try any of your pairs/], ['m1', /^Right: /]]) {
    const o = await guessWith(LAPTOP, 'product-guess', opt);
    assert.match(await captionOf(o.page), re);
    await hasL(o.page, 'm1m2=−1');
    await o.ctx.close();
  }
});

test('the perpendicular proof: the mean equation becomes m₁ = GK/KH; m₂\'s line is solved and flipped, one step a beat; then m₁ = −1/m₂ and m₁m₂ = −1', async () => {
  for (const [opt, re] of [['pyth', /^That would bring in squares of slanted sides/], ['mid', /^There are no midpoints here/], ['alt', /^Right: in a right triangle, the altitude to the hypotenuse/]]) {
    const o = await guessWith(LAPTOP, 'which-result', opt);
    assert.match(await captionOf(o.page), re);
    await o.ctx.close();
  }
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const steps = [['mean-eq', 'GKFK=KHGK'], ['read-m1', 'm1=GKFK'], ['read-m2', 'm2=−GKKH'], ['m1', 'm1=KHGK'], ['m2-solve', 'GKKH=−m2'], ['m2-flip', 'KHGK=−m21'], ['sub-m2', 'm1=−m21'], ['product', 'm1m2=−1']];
  for (const [id, s] of steps) { await at(page, id); await hasL(page, s); }
  await at(page, 'card-perp');
  assert.match(await bodyText(page), /Perpendicular Slopes Theorem/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the confession takes back the "iff" of both cards', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'confess');
  assert.match(await captionOf(page), /^I have to confess: both cards say "iff", but we proved only one way/);
  const t = await bodyText(page);
  for (const s of ['Parallel Slopes Theorem', 'Perpendicular Slopes Theorem', 'proved: parallel → equal slopes', 'not proved here: equal slopes → parallel',
    'proved: perpendicular → product −1', 'not proved here: product −1 → perpendicular']) assert.ok(t.includes(s), `${s} on stage`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: y = −27; the tempting 23 gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'p23');
  assert.match(await captionOf(a.page), /^Tempting, but no\. The next step shows why\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  for (const s of ['J(0,1)', 'K(5,4)', 'L(3,−2)']) await hasL(a.page, s);
  await hasL(a.page, 'y=−27');
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /^y = 23 gives LN the slope/);
  assert.match(await captionOf(a.page), /is \+1, not −1/);
  await hasL(a.page, 'N(18,−27)');
  await hasL(a.page, 'y=23');
  await a.ctx.close();
  for (const [opt, re] of [['m11', /^That gives LN the slope −9\/15 = −3\/5: the sign changed, but not flipped over/], ['p7', /^That gives LN the slope 9\/15 = 3\/5, equal to JK's: parallel/]]) {
    const o = await guessWith(LAPTOP, 'your-turn', opt);
    assert.match(await captionOf(o.page), re);
    await o.ctx.close();
  }
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'm27');
  assert.match(await captionOf(page), /^Right: LN needs slope/);
  await hasL(page, 'y+2=−25');
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: the beats, one confession, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 1);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('the hook is resolved and a takeaway states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  await at(page, 'resolve');
  await hasL(page, 'AB∥CD');
  await hasL(page, 'CD⊥DE');
  await hasL(page, '54⋅(−45)=−1');
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['parallel iff they have equal slopes', 'perpendicular iff their slopes multiply to −1', 'flip the slope over and change its sign']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
