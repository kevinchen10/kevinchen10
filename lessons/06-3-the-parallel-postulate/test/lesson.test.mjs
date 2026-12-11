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
const base = mkdtempSync(join(tmpdir(), 'ch6l3-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '06-3-the-parallel-postulate');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 41;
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
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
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
// finish the explore on the current beat with the keyboard
async function explore(page, id) {
  if (id === 'tip-n') await keys(page, '[data-turn="l1"]', 'ArrowLeft', 11);   // 12 -> 1 degree
  else if (id === 'any-A') await keys(page, '[data-slider="A"]', 'Shift+ArrowRight', 4);   // x = -1.2 -> 2.8
  else throw new Error(`no explore for ${id}`);
}
const OPT = { 'guess-count': ['one', 'many'], 'why-parallel': ['two', 'look'], 'copy-why': ['corr', 'post'], 'third-guess': ['yes', 'between'], 'your-turn': ['yes', 'no'] };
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
  assert.equal(beats[1].id, 'puzzle');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Parallel Postulate');
  assert.equal(await page.title(), 'The Parallel Postulate');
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


test('the lesson\'s numbers: n meets ℓ 9.4, 114.6, 1,145.9 and 114,591.6 units from D; ∠1 is 47.7°; c meets b at (0.289, −1.4)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => ({
    u: [12, 1, 0.1, 0.001].map((d) => window.FIG.units(window.FIG.reach(d))), con: window.FIG.CON, yt: window.FIG.YT,
  }));
  assert.deepEqual(F.u, ['9.4', '114.6', '1,145.9', '114,591.6']);
  assert.equal(Math.round(F.con.ang * 10) / 10, 47.7);
  // the copied gap at P lands on P's arc, level with P: so line m is parallel to ℓ
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  assert.ok(Math.abs(d(F.con.C2, F.con.B2) - d(F.con.C1, F.con.B1)) < 1e-9 && Math.abs(F.con.B2[1] - F.con.P[1]) < 1e-12);
  assert.deepEqual(F.yt.Q.map((v) => Math.round(v * 1000) / 1000), [0.289, -1.4]);
  assert.deepEqual(CH6.meet(F.yt.P, F.yt.Q, [0, -1.4], [1, -1.4]).map((v) => Math.round(v * 1000) / 1000), [0.289, -1.4]);
  // on screen: n starts at 12° (9.4 units); Continue stays locked until 1° (114.6 units)
  await goTo(page, await idx(page, 'second-line')); await settle(page);
  await page.waitForTimeout(300);
  let t = await screen(page);
  assert.match(t, /12\s*[°∘]/); assert.match(t, /9\.4\s*units/);
  await goTo(page, await idx(page, 'tip-n'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await keys(page, '[data-turn="l1"]', 'ArrowLeft', 10);
  assert.match(await screen(page), /2\s*[°∘]/);
  assert.equal(await nextLocked(page), true, 'still locked at 2°');
  await keys(page, '[data-turn="l1"]', 'ArrowLeft', 1);
  assert.equal(await nextLocked(page), false, 'unlocked at 1°');
  t = await screen(page);
  assert.match(t, /114\.6\s*units/);
  assert.match(await text(page, '#caption'), /^Tipped 1°, n still meets ℓ/);
  // the tiny tilts
  await goTo(page, await idx(page, 'tiny-tilt')); await settle(page);
  await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /1,145\.9 units from D/); assert.match(t, /114,591\.6 units from D/); assert.match(t, /our drawing/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the held guess stays on screen in yellow and is judged at the postulate, each pick with its own words', async () => {
  for (const [opt, re] of [['none', /There’s never none/], ['two', /You guessed more/], ['many', /You guessed more/], ['one', /You guessed exactly one: right/]]) {
    for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
      const { ctx, page, errors } = await open(vp, '?mode=learn');
      await goTo(page, await idx(page, 'guess-count')); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      await goTo(page, await idx(page, 'recall-perp')); await settle(page);
      await page.waitForTimeout(300);
      const want = { none: 'None', one: 'Exactly one', two: 'Two', many: 'Many' }[opt];
      const tag = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((e) => ({ t: e.textContent.trim(), c: getComputedStyle(e).color })));
      assert.ok(tag.some((x) => x.t === 'your guess:'), 'the tag is on screen');
      assert.ok(tag.some((x) => x.t === want && x.c === 'rgb(255, 255, 0)'), `the pick ${want} is yellow`);
      await goTo(page, await idx(page, 'postulate')); await settle(page);
      await page.waitForTimeout(200);
      const cap = await text(page, '#caption');
      assert.match(cap, re);
      assert.ok((await lines(page, '#caption')) <= limit, `${opt} at ${vp.width}: ${cap}`);
      assert.match(await screen(page), /Through a point not on a line, there is exactly one line parallel to the line/);
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('copy-why: the postulate and the alternate-angles picks each get their own reason', async () => {
  for (const [opt, re] of [['post', /doesn’t say which line it is/], ['alt', /corresponding, not alternate/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'copy-why')); await settle(page);
    await page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(page);
    const t = await text(page, '#caption');
    assert.match(t, re); assert.match(t, /Corresponding Angles Test|corresponding angles/);
    await ctx.close();
  }
});

test('your turn: the tempting "No" gets its own explanation and a cross; "Yes" gets a check and c crosses b', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="no"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /^If c missed b, c would be parallel to b, and so is a/);
  assert.match(t, /Parallel Postulate forbids it/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="yes"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes\. If c missed b, it would be parallel to b/);
  await b.ctx.close();
});

test('first-timer order: shown before named or asked; one confession; directions name the control; theorem names', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('puzzle', 'parallel-word'); before('parallel-word', 'guess-count'); before('recall-perp', 'plan'); before('plan', 'need-parallel'); before('need-parallel', 'why-parallel'); before('why-parallel', 'step-perp'); before('step-perp2', 'at-least');
  before('second-line', 'tip-n'); before('try-prove', 'confess'); before('postulate-word', 'postulate'); before('guess-count', 'postulate');
  before('construct-need', 'construct-idea'); before('construct-idea', 'construct-intro'); before('construct-intro', 'angle-1'); before('copy-m', 'copy-why'); before('copy-why', 'any-A'); before('third-line', 'third-guess'); before('third-guess', 'third-suppose'); before('third-suppose', 'third-two'); before('third-two', 'third-contra'); before('third-contra', 'third-anywhere'); before('third-anywhere', 'third-theorem');
  before('third-theorem', 'your-turn'); before('euclid', 'other-geometries');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  const conf = ids.filter((id) => g[id].learn && g[id].learn.includes('I have to confess'));
  assert.deepEqual(conf, ['confess']);
  assert.match(g['tip-n'].learn, /white handle on the pink line n/); assert.match(g['tip-n'].teach, /white handle on the pink line n/);
  for (const s of ['Parallel Postulate', 'Parallel to a Third Line Theorem', 'Two Perpendiculars Test', 'Corresponding Angles Test', 'Perpendicular Through a Point off a Line', 'Perpendicular Through a Point on a Line']) assert.ok(all.includes(s), `names ${s}`);
  // new words are defined where they first appear
  assert.match(g['parallel-word'].learn, /\*parallel\*/); assert.match(g['postulate-word'].learn, /\*postulate\* is a statement/);
  assert.match(g['construct-intro'].learn, /\*transversal\*/); assert.match(g['other-geometries'].learn, /\*non-Euclidean\*.*not Euclid’s/);
  assert.ok(ids.indexOf('euclid') < ids.indexOf('other-geometries'), 'Euclid is met before non-Euclidean');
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
  assert.match(t, /at least one parallel can be proved to exist/);
  assert.match(t, /exactly one is assumed: the Parallel Postulate/);
  assert.match(t, /copy a corresponding angle at P/);
  assert.match(t, /two lines parallel to a third line are parallel to each other/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('any A: sliding A keeps ∠2 equal to ∠1 and m in place; Continue unlocks a unit past the spot under P', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-A'));
  assert.equal(await settle(page), 'exploring');
  assert.match(await screen(page), /47\.7\s*[°∘].*47\.7\s*[°∘]/);
  assert.equal(await nextLocked(page), true);
  await keys(page, '[data-slider="A"]', 'Shift+ArrowRight', 2);   // x = 0.8: right under P, still locked
  assert.equal(await nextLocked(page), true, 'still locked right under P');
  assert.match(await screen(page), /90\s*[°∘].*90\s*[°∘]/);
  await keys(page, '[data-slider="A"]', 'ArrowRight', 12);        // x = 2
  assert.equal(await nextLocked(page), false, 'unlocked at x = 2');
  assert.match(await screen(page), /118\.6\s*[°∘].*118\.6\s*[°∘]/);
  assert.match(await text(page, '#caption'), /^Wherever A sits, ∠2 still equals ∠1/);
  // m is still the level line through P: its two ends are at P's height
  const ends = await page.evaluate(() => window.scene.mobs.filter((m) => m.pts && m.pts.length === 2 && Math.abs(m.pts[0][1] - 2.2) < 1e-6 && Math.abs(m.pts[1][1] - 2.2) < 1e-6).length);
  assert.ok(ends >= 1, 'line m stays level through P');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the two givens chain into a ∥ b, and c slides to every place before the theorem is stated', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'third-line')); await settle(page);
  await page.waitForTimeout(300);
  let t = await screen(page);
  assert.match(t, /a\s*∥\s*c/); assert.match(t, /b\s*∥\s*c/);
  await goTo(page, await idx(page, 'third-contra')); await settle(page);
  await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /a\s*∥\s*b/, 'the result row is on screen');
  assert.match(t, /a\s*∥\s*c/, 'the first given stays');
  await goTo(page, await idx(page, 'third-anywhere')); await settle(page);
  assert.equal(await page.evaluate(() => window.LESSON.beats.findIndex((b) => b.id === 'third-anywhere') < window.LESSON.beats.findIndex((b) => b.id === 'third-theorem')), true);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('colored names in the words: n pink, PD periwinkle, PA lavender, ∠1 and ∠2 gold; never more than three tinted symbols', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const want = { n: '#ee8fc6', PD: '#8c93f5', PA: '#c08ce8', '∠1': '#f0ac5f', '∠2': '#f0ac5f' };
  const seen = {};
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    // one tinted symbol may be several spans: "2 units" comes as "2" and "units", so a number and its unit count as one
    const raw = await page.evaluate(() => [...document.querySelectorAll('#caption .tint')].map((e) => ({ t: e.textContent, c: e.getAttribute('style') })));
    const spans = [];
    for (const x of raw) {
      const last = spans[spans.length - 1];
      if (last && /^(units|miles)$/.test(x.t) && /^[\d.,]+$/.test(last.t)) last.t += ` ${x.t}`; else spans.push({ ...x });
    }
    const id = await page.evaluate(() => document.body.dataset.beatId);
    assert.ok(new Set(spans.map((x) => x.t)).size <= 3, `${id}: ${spans.map((x) => x.t).join(', ')}`);
    for (const x of spans) if (want[x.t]) { assert.ok(x.c.includes(want[x.t]), `${id}: ${x.t} is ${x.c}`); seen[x.t] = true; }
  }
  assert.deepEqual(Object.keys(seen).sort(), Object.keys(want).sort());
  assert.deepEqual(errors, []);
  await ctx.close();
});
