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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch10l4-')), '10-4-the-aa-similarity-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 36;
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The A.A. Similarity Theorem');
  assert.equal(await page.title(), 'The A.A. Similarity Theorem');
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
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });

test('the redwood: the held guess is saved, then judged after AB/6 = 115/2 gives 345; each wrong height gets its own reason', async () => {
  for (const [opt, re] of [['h123', /123 just adds the lengths/], ['h690', /forgets to divide by the 2 feet/], ['h345', /You guessed 345 feet: right/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'height-guess', opt);
    assert.match(await captionOf(page), /^Saved\. Your guess comes back at the end/);
    await goTo(page, await idx(page, 'guess-back')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    const sel = await page.evaluate((o) => { const e = document.querySelector(`[data-opt="${o}"]`); return !!e; }, opt);
    assert.ok(sel, 'the saved guess is back in its box');
    if (opt === 'h345') {
      const t = (await labels(page)).map(plain);
      assert.ok(t.some((s) => s.startsWith('AB') && s.includes('26⋅115')), t.join('|')); // AB = 6 · 115/2 (fractions read bottom first)
      assert.ok(t.some((s) => s.endsWith('345') && s.startsWith('AB')), t.join('|'));
      assert.ok(t.includes('345ft'), 'the "?" became 345 ft');
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the third angles: "not necessarily" gets its own reason; the right pick names the Third Angles Corollary', async () => {
  const a = await guessWith(LAPTOP, 'third-angle', 'maybe');
  assert.match(await captionOf(a.page), /They must be equal: in each triangle the third angle is 180° minus/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'third-angle', 'equal');
  assert.match(await captionOf(b.page), /Third Angles Corollary/);
  assert.deepEqual(b.errors, []);
  await b.ctx.close();
});

test('△DEF resized: Continue opens only after two sizes, and the three ratios stay equal (1 at EF = 3, 5/7 at EF = 4.2)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'fixed-shape')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2.4, -1.5], [0.6, -1.5]);
  assert.match(await bodyText(page), /sizes tried: 1 of 2/);
  assert.equal((await labels(page)).map(plain).filter((s) => /^(EDBA|EFBC|DFAC)=1$/.test(s)).length, 3, (await labels(page)).join('|'));
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0.6, -1.5], [1.8, -1.5]);
  assert.match(await bodyText(page), /sizes tried: 2 of 2/);
  assert.equal((await labels(page)).map(plain).filter((s) => /^(EDBA|EFBC|DFAC)=75$/.test(s)).length, 3, (await labels(page)).join('|'));
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /At both sizes you tried, the three ratios stayed equal/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: the copy\'s third side is parallel (crossing and on top get their own reasons); the proportions chain into △ABC ∼ △DEF', async () => {
  const a = await guessWith(LAPTOP, 'proof-idea', 'cross');
  assert.match(await captionOf(a.page), /It can't cross DF/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'proof-idea', 'on');
  assert.match(await captionOf(b.page), /Only if the triangles were the same size/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'proof-idea', 'par');
  assert.match(await captionOf(page), /^Parallel\./);
  await goTo(page, await idx(page, 'parallel')); await settle(page); await page.waitForTimeout(300);
  let t = (await labels(page)).map(plain);
  assert.ok(t.includes('∡EGH=∡D'), t.join('|'));
  await goTo(page, await idx(page, 'swap-in')); await settle(page); await page.waitForTimeout(300);
  t = (await labels(page)).map(plain);
  assert.ok(t.includes('EDBA=EFBC'), t.join('|'));
  await goTo(page, await idx(page, 'chain')); await settle(page); await page.waitForTimeout(300);
  t = (await labels(page)).map(plain);
  assert.ok(t.includes('EDBA=EFBC=DFAC'), t.join('|'));
  assert.ok(t.includes('△ABC∼△DEF'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: 12 ft (using BD = 20) gets its own explanation and a red cross; 18 ft writes AB/6 = 30/10; BE = 20 + 10 = 30', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 't12');
  const c = await captionOf(a.page);
  assert.match(c, /^12 uses B.* = 20 feet as if it were the tree's shadow/); assert.match(c, /all the way to the tip E: 30 feet/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 't30');
  assert.match(await captionOf(b.page), /^30 feet is the shadow B.*, not the tree/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 't18');
  assert.match(await captionOf(page), /^Right, 18 feet/);
  let t = (await labels(page)).map(plain);
  assert.ok(t.includes('6AB=1030'), t.join('|'));
  assert.ok(t.includes('AB=18'), t.join('|'));
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  t = (await labels(page)).map(plain);
  assert.ok(t.includes('BE=20+10=30ft'), t.join('|'));
  assert.ok(t.includes('18ft'), t.join('|'));
  assert.match(await captionOf(page), /is only part of it/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('redwoods', 'mirror'); before('mirror', 'points'); before('points', 'light-path'); before('three-lengths', 'height-guess');
  before('triangles', 'third-angle'); before('sides-question', 'two-triangles'); before('two-triangles', 'fixed-shape'); before('fixed-shape', 'theorem');
  before('theorem', 'proof-need'); before('proof-need', 'tool'); before('tool', 'proof-idea'); before('proof-idea', 'copy-points');
  before('copy-points', 'sas'); before('sas', 'parallel'); before('parallel', 'gh-parallel'); before('gh-parallel', 'split'); before('split', 'swap-in');
  before('swap-in', 'second-copy'); before('second-copy', 'chain'); before('chain', 'corollary'); before('corollary', 'resolve');
  before('resolve', 'resolve-solve'); before('resolve-solve', 'resolve-times'); before('resolve-times', 'guess-back'); before('shadow', 'shadow-sim'); before('shadow-sim', 'your-turn');
  before('your-turn', 'your-turn-why');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states the three things to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'your-turn-why');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['Two pairs of equal angles: the triangles are similar (A.A.)', 'Then their matching sides are proportional', 'If two triangles are each similar to a third triangle,', 'they are similar to each other']) assert.ok(t.includes(s), s);
  assert.deepEqual(errors, []);
  await ctx.close();
});
