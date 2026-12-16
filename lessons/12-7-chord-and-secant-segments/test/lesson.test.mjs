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
const base = mkdtempSync(join(tmpdir(), 'ch12l7-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '12-7-chord-and-secant-segments');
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
// the handle P walks through spots (world coordinates), starting where it sits
async function walk(page, spots) { for (let i = 1; i < spots.length; i++) await dragWorld(page, spots[i - 1], spots[i]); }
const SPOTS = {
  'drag-cross': [[1.5, 0.4], [-1, 1], [0, -1.8], [-1.6, -0.6]],
  'drag-out': [[4.6, 0.2], [3.6, -0.5], [5.1, 0.7], [4, 0.7]],
};
async function explore(page, id) {
  if (!SPOTS[id]) throw new Error(`no explore for ${id}`);
  return walk(page, SPOTS[id]);
}
const OPT = { 'tunnel-guess': ['prod', 'sum'], 'angle-guess': ['eq', 'supp'], 'outside-guess': ['whole', 'inner'], 'your-turn': ['n16', 'n196'] };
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
  assert.equal(beats[1].id, 'tunnels');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Chord and Secant Segments');
  assert.equal(await page.title(), 'Chord and Secant Segments');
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



const vals = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop()]; })));

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['angle-guess', 'supp', /^Both intercept arc BD, so each is half of it/], ['angle-guess', 'none', /^We can: both intercept arc BD/],
    ['outside-guess', 'inner', /^Close, but the rule uses the whole segment/], ['outside-guess', 'none', /^There is one: each whole segment times its outside part/],
    ['your-turn', 'n196', /^That multiplies the outside part 9 by the inside part 24/], ['your-turn', 'n27', /^27 is the whole segment OA, not NA/],
    ['tunnel-guess', 'sum', /^The sums drifted apart when you dragged P/, 'tunnel-back'],
    ['tunnel-guess', 'same', /^The pieces themselves differ/, 'tunnel-back']];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re, judged] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      // the hook's guess is held: it is judged near the end, in tunnel-back
      if (judged) { await goTo(page, await idx(page, judged)); await settle(page); await page.waitForTimeout(200); }
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the held guess: tunnel-guess says it is saved and reveals nothing; tunnel-back judges it', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'tunnel-guess')); await settle(page);
  await page.locator('[data-opt="prod"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box/);
  assert.doesNotMatch(await text(page, '#caption'), /Right|Wrong|Not quite/, 'nothing is judged yet');
  await goTo(page, await idx(page, 'tunnel-back')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Right: the products match, by the Intersecting Chords Theorem/);
  assert.ok(await page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  const v = await vals(page);
  assert.equal(v.p1, v.p2);
  assert.match(v.p1, /^11\.49/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting “about 19.6” gets its own explanation and a red cross; 16 gets a check; the next beats show 33 · 9 = (11 + NA) · 11, then NA = 16', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="n196"]').click();
  await finishGuess(page);
  assert.equal(await text(page, '#caption'), 'That multiplies the outside part 9 by the inside part 24. The rule uses the whole segment, 33. Here’s the fix.');
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return screen(page); };
  assert.match(await at('your-turn-why'), /33\s*⋅\s*9\s*=\s*\(11\s*\+\s*NA\)\s*⋅\s*11/);
  const t = await at('your-turn-solve');
  assert.match(t, /297\s*=\s*121\s*\+\s*11\s*⋅\s*NA/);
  assert.match(t, /11\s*⋅\s*NA\s*=\s*176/);
  assert.match(t, /NA\s*=\s*16/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="n16"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 16/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the worked example: PA · PB = PC · PD becomes (3 + x) · 3 = (4 + 8) · 4, then x = 13', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return screen(page); };
  assert.match(await at('example-tmt'), /\(3\s*\+\s*x\)\s*⋅\s*3\s*=\s*\(4\s*\+\s*8\)\s*⋅\s*4/);
  const t = await at('example-solve');
  assert.match(t, /9\s*\+\s*3x\s*=\s*48/);
  assert.match(t, /3x\s*=\s*39/);
  assert.match(t, /x\s*=\s*13/);
  assert.match(await at('products'), /PA\s*⋅\s*PB\s*=\s*PC\s*⋅\s*PD/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the drags: the products match wherever P goes, inside and outside; the sums and inside × outside do not; Continue waits for three spots', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-cross')); assert.equal(await settle(page), 'exploring');
  let v = await vals(page);
  assert.deepEqual([v.s1, v.s2, v.p1, v.p2], ['6.00', '5.16', '6.59', '6.59']);
  await walk(page, SPOTS['drag-cross'].slice(0, 3));
  await page.waitForTimeout(300);
  v = await vals(page);
  assert.equal(v.p1, v.p2); assert.notEqual(v.p1, '6.59'); assert.notEqual(v.s1, v.s2);
  assert.equal(await nextLocked(page), true, 'two spots keep Continue locked');
  await walk(page, SPOTS['drag-cross'].slice(2));
  await page.waitForTimeout(400);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^The sums drift apart, but the two products match/);
  await goTo(page, await idx(page, 'drag-out')); assert.equal(await settle(page), 'exploring');
  v = await vals(page);
  assert.deepEqual([v.p1, v.p2, v.i1, v.i2], ['12.20', '12.20', '8.87', '9.21']);
  await walk(page, SPOTS['drag-out']);
  await page.waitForTimeout(400);
  v = await vals(page);
  assert.equal(v.p1, v.p2); assert.notEqual(v.i1, v.i2);
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need before idea before the step, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['quote', 'tunnels', 'la-ny', 'ride', 'london', 'crossing', 'tunnel-guess', 'drag-cross', 'need', 'idea', 'chords', 'angle-guess', 'similar',
    'proportion', 'products', 'ic-card', 'outside-q', 'secant-seg', 'parts', 'outside-guess', 'drag-out', 'out-idea', 'out-do', 'out-prod', 'ss-card', 'example',
    'example-tmt', 'example-solve', 'your-turn', 'your-turn-why', 'your-turn-solve', 'tunnel-back', 'takeaway', 'teaser'];
  assert.deepEqual(ids, order);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  for (const s of ['Intersecting Chords Theorem', 'Secant Segments Theorem', 'Same Arc Corollary', 'Means-Extremes Property', 'A.A.']) assert.ok(all.includes(s), `names ${s}`);
  // each new word is defined in the beat where it first appears
  assert.match(g['secant-seg'].learn, /\*secant segments\*/);
  assert.match(g.parts.learn, /\*outside part\*/);
  assert.match(g.parts.learn, /\*inside part\*/);
  // the proof's idea is a question before the chords are drawn, and does not name them
  assert.match(g.idea.learn, /\?/);
  assert.doesNotMatch(g.idea.learn, /CB|AD/);
  // the tunnel numbers come before any product rule is named
  assert.match(g['la-ny'].learn, /2,412 miles/); assert.match(g['la-ny'].learn, /188 miles/); assert.match(g.ride.learn, /42\.2 minutes/);
  assert.ok(ids.indexOf('drag-cross') < ids.indexOf('ic-card') && ids.indexOf('drag-out') < ids.indexOf('ss-card'), 'live figures before each theorem');
  // exactly one your-turn beat; this lesson takes nothing back, so no confession
  assert.equal(ids.filter((id) => id === 'your-turn').length, 1);
  assert.doesNotMatch(all, /I have to confess/);
  await ctx.close();
});

test('a takeaway beat states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('tunnel-back'));
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /the two pieces of one chord have the same product as the two pieces of the other/);
  assert.match(t, /whole segment × outside part is the same for both/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
