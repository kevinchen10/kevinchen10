import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from '../../shared/test/helpers.mjs';
const R = createRequire(import.meta.url)('../src/ramp.js');

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch3l4-')), '03-4-complementary-and-supplementary-angles'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function tapWorld(page, p) { const [x, y] = await page.evaluate((q) => window.scene.cam.toScreen(q), p); await page.mouse.click(x, y); }
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(200);
}

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 39);
  // the words a person reads: a formula set in KaTeX ($...$) counts its symbols, not its TeX
  const plain = (t) => t.replace(/\*/g, '').replace(/\$\{?([^$]*?)\}?\$/g, (m, x) => x.replace(/\\textcolor\{[^}]*\}/g, '').replace(/\\[a-z]+ ?/g, '#').replace(/[{}^]/g, ''));
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(plain(b.g.learn).length <= 135, `${b.id} learn is ${plain(b.g.learn).length} characters`);
      assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Complementary and Supplementary Angles');
  assert.equal(await page.title(), 'Complementary and Supplementary Angles');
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (m === 'asking') {
        const kinds = id === 'kinds';
        if (kinds) {
          for (const [c, b] of [['c1', 'obtuse'], ['c2', 'acute'], ['c3', 'right']]) { await page.locator(`[data-card="${c}"]`).first().dragTo(page.locator(`[data-bin="${b}"]`).first()); await page.waitForTimeout(500); }
        } else if (id === 'wall') await tapWorld(page, R.guessPoint(30));
        else await page.locator('[data-opt]').first().click();
        await finishGuess(page);
        assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the wall guess: a close tap and a far tap get different explanations, both with the measured 67°; the sum comes next', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'wall');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await tapWorld(page, R.guessPoint(30));
  assert.equal(await nextLocked(page), false);
  await finishGuess(page);
  const far = await text(page, '#caption');
  assert.match(far, /you guessed 30°/);
  assert.match(far, /reads 67/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await tapWorld(b.page, R.guessPoint(67));
  await finishGuess(b.page);
  const near = await text(b.page, '#caption');
  assert.doesNotMatch(near, /you guessed/);
  assert.match(near, /67°/);
  const after = await b.page.evaluate(() => { const bs = window.LESSON.beats; const i = bs.findIndex((x) => x.id === 'wall'); return bs[i + 1].guide.learn; });
  assert.match(after, /23 \+ 67 = 90/);
  await b.ctx.close();
});

test('the supplement guess: 67 gets its own explanation; 157 is right', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'supplement');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="d67"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /67 would make 90 with 23/);
  assert.match(t, /157(°|∘)/);
  await ctx.close();
});

test('the supplement guess: 180 and 23 each get a reason why they are wrong', async () => {
  for (const [opt, re] of [['d180', /whole straight ground/], ['d23', /house side/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'supplement')); await settle(page);
    await page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(page);
    const t = await text(page, '#caption');
    assert.match(t, re); assert.match(t, /157(°|∘)/);
    await ctx.close();
  }
});

test('the teaser page: the next lesson\'s seven lines, with 2∠R, never overlapping on a phone or a laptop', async () => {
  for (const vp of [PHONE, LAPTOP]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    await goTo(page, await idx(page, 'teaser')); await settle(page);
    await page.waitForTimeout(300);
    const lines = await page.evaluate(() => {
      const by = {};
      for (const el of document.querySelectorAll('[data-pageline]')) {
        const k = Number(el.dataset.pageline), r = el.getBoundingClientRect();
        by[k] = by[k] || { top: Infinity, bottom: -Infinity, text: '' };
        by[k].top = Math.min(by[k].top, r.top); by[k].bottom = Math.max(by[k].bottom, r.bottom); by[k].text += el.textContent;
      }
      return Object.keys(by).sort((a, b) => a - b).map((k) => by[k]);
    });
    assert.equal(lines.length, 7);
    assert.match(lines[0].text, /^定理/);
    assert.match(lines[3].text, /证明/);
    assert.match(lines[3].text, /2∠R/);
    for (let i = 1; i < lines.length; i++) assert.ok(lines[i].top >= lines[i - 1].bottom - 1, `line ${i + 1} overlaps line ${i} at ${vp.width}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting 90 gets its own explanation and a cross; 60 gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="d90"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /Half of 180 gives two equal angles, 90° and 90°/);
  assert.match(t, /The angle is 60°/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="d60"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /60°: its supplement is 120°, twice as big/);
  await b.ctx.close();
});

test('the chain guess: the wrong answer "complementary" is explained with 48, 42 and 84', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'chain')); await settle(page);
  await page.locator('[data-opt="comp"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /48°/); assert.match(t, /42 \+ 42 is 84, not 90/);
  await ctx.close();
});

test('the kinds sort: all three cards in the right bins say 3 of 3', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'kinds')); await settle(page);
  assert.equal(await nextLocked(page), true);
  for (const [c, b] of [['c1', 'obtuse'], ['c2', 'acute'], ['c3', 'right']]) { await page.locator(`[data-card="${c}"]`).first().dragTo(page.locator(`[data-bin="${b}"]`).first()); await page.waitForTimeout(500); }
  assert.equal(await nextLocked(page), false);
  await finishGuess(page);
  assert.match(await page.evaluate(() => document.body.innerText), /3 of 3 right/);
  await ctx.close();
});

test('the proofs have the lesson\'s own steps: four rows, then six', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const rowsShown = () => page.evaluate(() => new Set([...document.querySelectorAll('[data-row]')].map((e) => e.dataset.row)).size);
  // the guess about step 3 comes before step 4 is written
  await goTo(page, await idx(page, 'theorem5')); await settle(page);
  assert.equal(await rowsShown(), 3);
  await goTo(page, await idx(page, 'proof-end')); await settle(page);
  await page.waitForTimeout(300);
  assert.equal(await rowsShown(), 4);
  await goTo(page, await idx(page, 'supp-proof-end')); await settle(page);
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => new Set([...document.querySelectorAll('[data-row]')].map((e) => e.dataset.row)).size), 6);
  await ctx.close();
});

test('first-timer order: each angle is shown before it is asked about, and each name comes after its picture', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('parts', 'foot'); before('foot', 'top'); before('top', 'wall'); before('wall', 'sum'); before('sum', 'complementary');
  before('complementary', 'complement'); before('other-side', 'supplement'); before('supplement', 'supplementary');
  before('chain-setup', 'chain'); before('equal-complements', 'proof-setup'); before('proof-setup', 'proof-steps'); before('proof-steps', 'theorem5'); before('confess', 'supp-theorem'); before('supp-theorem', 'supp-proof');
  // each "for every angle" claim is dragged before it is stated or explained; each proof's idea comes before its steps
  before('kinds', 'kinds-live'); before('kinds-live', 'kinds-why'); before('chain-why', 'chain-drag'); before('chain-drag', 'equal-complements');
  before('proof-setup', 'proof-goal'); before('proof-goal', 'proof-steps'); before('supp-proof', 'supp-gap'); before('supp-gap', 'supp-proof-end');
  // directions name the control: no bare "tap your answer"
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  // the wall direction names the dot and what it does: it swings the ray from C
  const wall = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'wall').guide);
  assert.match(wall.learn, /gray dot to swing the gray ray from C/); assert.match(wall.teach, /gray dot to swing the ray from C/);
  // the guess about ∠A and ∠C poses the question; it names no property that hints at the answer
  const chain = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'chain').guide);
  assert.doesNotMatch(chain.learn, /transitive/); assert.match(chain.learn, /Complementary, Equal or Supplementary/);
  await ctx.close();
});

test('a takeaway beat states the two definitions and the two theorems on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /complementary if and only if their measures add up to 90°/);
  assert.match(t, /supplementary if and only if their measures add up to 180°/);
  assert.match(t, /Complement Theorem: if two angles are complements of one angle, or of two equal angles, then they are equal/);
  assert.match(t, /Supplement Theorem: if two angles are supplements of one angle, or of two equal angles, then they are equal/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions are color-linked, never a rainbow: at most three tinted words, in the figure\'s colors', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const seen = {};
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const t = await page.evaluate(() => ({ id: document.body.dataset.beatId, tints: [...document.querySelectorAll('#caption .tint')].map((e) => ({ text: e.textContent, color: getComputedStyle(e).color })) }));
    assert.ok(t.tints.length <= 3, `${t.id} has ${t.tints.length} tinted words: ${t.tints.map((x) => x.text).join(', ')}`);
    for (const x of t.tints) assert.ok(!['rgb(131, 193, 103)', 'rgb(252, 98, 85)'].includes(x.color), `${t.id}: ${x.text} is tinted green or red`);
    seen[t.id] = t.tints;
  }
  // the angle at the foot is gold in the words as on the screen; the chain's ∠A periwinkle
  assert.deepEqual(seen.foot.map((x) => x.color), ['rgb(240, 172, 95)', 'rgb(240, 172, 95)', 'rgb(240, 172, 95)']);
  assert.ok(seen['chain-setup'].some((x) => x.text === '∠A' && x.color === 'rgb(140, 147, 245)'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('moving equations: the complement and supplement rules end as 67 = 90 − 23 and 157 = 180 − 23; x and 2x become 3x', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const flat = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  await goTo(page, await idx(page, 'complement-rule')); await settle(page); await page.waitForTimeout(300);
  assert.match(await flat(), /67=90−23/);
  assert.doesNotMatch(await flat(), /23\+67=90/);
  await goTo(page, await idx(page, 'supplement-rule')); await settle(page); await page.waitForTimeout(300);
  assert.match(await flat(), /157=180−23/);
  // x < 90° turns into 180° − x > 90°, and 90° − x < 90° follows
  await goTo(page, await idx(page, 'kinds-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await flat(), /180[∘°]−x>90[∘°]/);
  assert.match(await flat(), /90[∘°]−x<90[∘°]/);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await flat(), /3x=180/);
  assert.match(await flat(), /x=60/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the chain, live: dragging ∠A moves ∠B and ∠C, ∡C stays equal to ∡A, and Continue opens after three sizes', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'chain-drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const RAD = Math.PI / 180, V = [-6.6, 0], tip = (d) => [V[0] + 2.6 * Math.cos(d * RAD), V[1] + 2.6 * Math.sin(d * RAD)];
  const drag = async (a, b) => {
    const [fx, fy] = await page.evaluate((q) => window.scene.cam.toScreen(q), tip(a)), [tx, ty] = await page.evaluate((q) => window.scene.cam.toScreen(q), tip(b));
    await page.mouse.move(fx, fy); await page.mouse.down(); await page.mouse.move(tx, ty, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(300);
  };
  await drag(42, 60);
  const hud = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  assert.match(hud, /∡A=60∘|∡A=60°/);
  assert.match(hud, /∡B=30∘|∡B=30°/);
  assert.match(hud, /∡C=60∘|∡C=60°/);
  assert.match(await text(page, '#caption'), /∡A = 60° gives ∡B = 30° and ∡C = 60°/);
  assert.equal(await nextLocked(page), true);
  await drag(60, 25); await drag(25, 70);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /Every time, ∡C comes back equal to ∡A/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every acute angle, live: the complement stays acute and the supplement obtuse as the gold ray is dragged', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'kinds-live')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const RAD = Math.PI / 180, tip = (d) => [3 * Math.cos(d * RAD), 3 * Math.sin(d * RAD)];
  let from = 23;
  for (const to of [50, 72, 14]) {
    const [fx, fy] = await page.evaluate((q) => window.scene.cam.toScreen(q), tip(from)), [tx, ty] = await page.evaluate((q) => window.scene.cam.toScreen(q), tip(to));
    await page.mouse.move(fx, fy); await page.mouse.down(); await page.mouse.move(tx, ty, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(300);
    if (to !== 14) assert.match(await text(page, '#caption'), new RegExp(`${to}°: its complement is ${90 - to}°, acute; its supplement is ${180 - to}°, obtuse`));
    from = to;
  }
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});
