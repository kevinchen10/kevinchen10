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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch8l3-')), '08-3-translations'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 90000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); await page.waitForTimeout(150); }
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(200);
}
const EXPLORE = {
  'slide-2': [[[0.2, 0.3], [-7.7, 0.3]]],
  drag: [[[-4.5, 1.6], [-3.5, 1.2]], [[6, -2.4], [5, -2.4]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { tracks: ['par-eq', 'par-diff'], 'guess-2d': ['2d', 'dep'], bulldogs: ['half', 'full'], order: ['left', 'same'], three: ['refl', 'trans'] };
async function answer(page, id, wrong) {
  if (id === 'same-way') return tapWorld(page, wrong ? [3.8, 0] : [-7.8, 0]);
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
const NAMES = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded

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
  assert.equal(beats[1].id, 'barber');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Translations');
  assert.equal(await page.title(), 'Translations');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, NAMES);
  assert.doesNotMatch(guide, /escher|comic strip/i, 'real names stay in the teacher’s background notes');
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), NAMES, `beat ${i}`);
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
  const cases = [['tracks', 'par-diff', /^Parallel, yes, but all three are 12 long/], ['tracks', 'meet', /^They never meet/],
    ['guess-2d', 'dep', /^A fair worry\. Here d is 6 and AG is 12/], ['guess-2d', 'd', /^Look at the brackets: it takes two copies of the gap/],
    ['bulldogs', 'full', /^That gap would slide the dog twice too far/], ['bulldogs', 'along', /^Mirrors along the slide would slide the dog sideways, across the arrow/],
    ['order', 'same', /^Tempting, with the same two mirrors\. But order matters/], ['order', 'back', /^It would come back only if both reflections used the same mirror/],
    ['three', 'trans', /^A slide would keep him facing right/], ['three', 'neither', /^It is a plain reflection image/]];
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

test('same-way: each image tapped gets its own caption; image 2 is the one that faces like the man', async () => {
  const cases = [[[-7.8, 0], /^Yes: image 2 faces right, like the man/], [[3.8, 0], /^Image 1 faces left, toward him: one reflection reverses the facing/],
    [[11.8, 0], /^Image 3 was reflected three times, so it faces left/]];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const i = await idx(page, 'same-way');
    for (const [p, re] of cases) {
      await goTo(page, i); assert.equal(await settle(page), 'asking');
      assert.equal(await nextLocked(page), true);
      await tapWorld(page, p);
      await finishGuess(page);
      assert.match(await text(page, '#caption'), re);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2));
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting “On △GHI again” gets its own explanation and a red cross; “2d to the left” gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'order');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. Reflect △ABC through ℓ₂ first, and then through ℓ₁/);
  await page.locator('[data-opt="same"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /order matters: through ℓ₂ first, the triangle lands 2d to the left, not on △GHI/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="left"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes\. The same two mirrors and the same gap give the same distance, 2d\. But this time the slide points left/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  // A lands 12 to the left: the arrow is labeled 12
  assert.match(await text(b.page, '#labels'), /12/);
  await b.ctx.close();
});

test('the lesson\'s numbers on screen: tracks 12; d 6 and AG 12, then d 5 and AG 10; the count to AG = 2d; slides of 8 and a gap of 4', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const count = (t, s) => t.split(s).length - 1;
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  assert.equal(await at('tracks'), 'asking');
  await page.locator('[data-opt="par-eq"]').click();
  await finishGuess(page);
  assert.match(await screen(page), /AG = BH = CI = 12/);
  await at('magnitude');
  assert.match(await text(page, '#labels'), /12/);
  assert.equal(await at('drag'), 'exploring');
  assert.match(await screen(page), /d = 6 .*AG = 12/);
  await dragWorld(page, [-4.5, 1.6], [-3.5, 1.2]);
  assert.match(await screen(page), /d = 6 .*AG = 12/, 'moving the triangle keeps AG = 12');
  await dragWorld(page, [6, -2.4], [5, -2.4]);
  assert.match(await screen(page), /d = 5 .*AG = 10\b/, 'moving ℓ₂ to 5 makes AG 10');
  await at('pieces-2');
  const p2 = await text(page, '#labels');
  assert.equal(count(p2, 'd−s'), 3, 'two pieces read d − s, and so does the bracket in the equation');
  assert.ok(count(p2, 's') >= 4);
  assert.match(p2, /AG\s*=\s*2s\s*\+\s*2\(d\s*−\s*s\)/);
  await at('cancel');
  assert.match(await text(page, '#labels'), /AG\s*=\s*2s\s*\+\s*2d\s*−\s*2s/);
  // the gap's d stays teal everywhere it is drawn, the d of 2d in the opened bracket included
  const dColors = await page.evaluate(() => [...document.querySelectorAll('#labels .katex-html *')].filter((e) => !e.childElementCount && e.textContent === 'd').map((e) => getComputedStyle(e).color));
  assert.ok(dColors.length >= 4, `${dColors.length} d's on screen`);
  assert.ok(dColors.every((c) => c === 'rgb(92, 208, 179)'), `every d is teal: ${dColors.join(', ')}`);
  await at('two-d');
  assert.match(await text(page, '#labels'), /AG\s*=\s*2d/);
  assert.doesNotMatch(await text(page, '#labels'), /2s/);
  await at('resolve');
  const r = await text(page, '#labels');
  assert.equal(count(r, '8'), 2, 'both slides read 8');
  assert.ok(count(r, '4') >= 1, 'the gap reads 4');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explores: the tracing must reach image 2, and both drag dots must move, before Continue opens', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'slide-2')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0.2, 0.3], [-4, 0.3]);
  assert.equal(await nextLocked(page), true, 'halfway is not enough');
  await dragWorld(page, [-4, 0.3], [-7.7, 0.3]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^It fits exactly: sliding the tracing, without turning it/);
  await goTo(page, await idx(page, 'drag')); assert.equal(await settle(page), 'exploring');
  assert.match(await screen(page), /moved: 0 of 2/);
  await dragWorld(page, [-4.5, 1.6], [-3.5, 1.2]);
  assert.match(await screen(page), /moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [6, -2.4], [5, -2.4]);
  assert.match(await screen(page), /moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wherever they go, AG stays exactly twice d/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before the count, words defined, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['barber', 'images', 'same-way', 'flips', 'tracing', 'slide-2', 'slide-1', 'translation', 'two-mirrors', 'composite', 'definition', 'triangles', 'tracks',
    'magnitude', 'guess-2d', 'drag', 'why-need', 'why-idea', 'through-d', 'pieces', 'pieces-2', 'cancel', 'two-d', 'isometry', 'bulldogs', 'order', 'order-why', 'three', 'four', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  for (const [id, re] of [['tracing', /\*tracing\*/], ['translation', /\*translation\*/], ['composite', /\*composite\*/], ['definition', /\*translation\*.*composite of two reflections through parallel lines/], ['magnitude', /\*magnitude\*/]]) assert.match(g[id].learn, re, id);
  assert.match(g['why-need'].learn, /\?/);
  assert.match(g['why-idea'].learn, /^What does a reflection tell us\?/, 'the idea is posed as a question');
  assert.match(g['through-d'].learn, /right angles/, 'why D is on AG is said before the cut at D');
  assert.match(g.isometry.learn, /isometry/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['same-way', /image 2 faces right|faces the same way/i], ['tracks', /parallel and equally long|equally long/i], ['guess-2d', /twice|2d/], ['bulldogs', /half/],
    ['order', /to the left|first mirror toward/], ['three', /reflection image|odd number/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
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
  assert.match(t, /composite is one transformation followed by another/);
  assert.match(t, /translation is the composite of two reflections through parallel lines/);
  assert.match(t, /magnitude, the distance every point slides, is twice the gap between the mirrors/);
  assert.match(t, /Every translation is an isometry/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
