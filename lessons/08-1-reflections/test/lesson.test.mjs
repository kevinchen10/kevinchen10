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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch8l1-')), '08-1-reflections'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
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
  toward: [[[-4, 0.6], [0, 0.6]]],
  'drag-two': [[[-4, 2.2], [-2, 3]], [[-2.4, -1.2], [3, -2]]],
  'ram-slide': [[[0, 3.5], [0, 2.5]], [[0, 2.5], [0, 4.3]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { segments: ['both', 'half'], idea: ['two', 'one'], 'two-points': ['equal', 'depends'], ram: ['always', 'depends'], clock: ['t1140', 't1240'] };
const TAP = { windmill: [[7.2, 3.4], [3.8, 3.4]] };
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
  assert.equal(beats[1].id, 'woodcut');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Reflections');
  assert.equal(await page.title(), 'Reflections');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  assert.doesNotMatch(guide, /escher|mason|house of the arrow|day and night/i, 'real names stay in the teacher’s background notes');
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
  const cases = [['segments', 'half', /^It does cut each in half/], ['segments', 'square', /^A right angle, yes, and also right through the middle/],
    ['idea', 'one', /^One point is not enough/], ['idea', 'same', /^Many points are that far from ℓ, a whole line of them/],
    ['two-points', 'depends', /^A fair thing to wonder/], ['two-points', 'longer', /^Look at the teal readouts: the same length, 3\.8/],
    ['ram', 'depends', /^Wherever A sits on ℓ/], ['ram', 'never', /^It always is/],
    ['clock', 't1240', /^Tempting: 20 past flips to 40\. But the hour hand flips too/], ['clock', 't1120', /^The hour is right, but the minute hand flips too/]];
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

test('windmill: a slid guess, an off-height guess and a right guess each get their own caption', async () => {
  const cases = [[[3.8, 3.4], /^That is where it lands if the view slides across/], [[7.2, 6.4], /^A mirror keeps heights/], [[7.1, 3.5], /^Yes\. The twin stands as far to the right/]];
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'windmill');
  for (const [p, re] of cases) {
    await goTo(page, i); await settle(page);
    await tapWorld(page, p);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting 12:40 gets its own explanation and a red cross; 11:40 gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'clock');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\..*12:20/);
  await page.locator('[data-opt="t1240"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /just past 12 becomes just before 12\. So it is 11:40, not 12:40\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="t1140"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 11:40\. The mirror swaps left and right: the minute hand on the 4 is really on the 8/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers on screen: distances 4 and 4, then 0 and 0; AB = A′B′ = 3.8; AR = AM = 3.9; CW = C′W′ = 3.9; r', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const count = (t, s) => t.split(s).length - 1;
  await goTo(page, await idx(page, 'toward')); assert.equal(await settle(page), 'exploring');
  await page.waitForTimeout(300);
  assert.ok(count(await text(page, '#labels'), '4') >= 2, 'both distances read 4');
  await goTo(page, await idx(page, 'merge')); await settle(page); await page.waitForTimeout(300);
  assert.ok(count(await text(page, '#labels'), '0') >= 2, 'both distances read 0 on the mirror');
  await goTo(page, await idx(page, 'drag-two')); await settle(page); await page.waitForTimeout(300);
  assert.equal(count(await text(page, '#labels'), '3.8'), 2);
  await goTo(page, await idx(page, 'ram-slide')); await settle(page); await page.waitForTimeout(300);
  assert.equal(count(await text(page, '#labels'), '3.9'), 2);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  assert.equal(count(await text(page, '#labels'), '3.9'), 2);
  await goTo(page, await idx(page, 'why-c')); await settle(page); await page.waitForTimeout(300);
  const t = await text(page, '#labels');
  assert.match(t, /PA\s*=\s*AC/); assert.match(t, /PB\s*=\s*BC/);
  await goTo(page, await idx(page, 'complements')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#labels'), /∡4\s*=\s*90∘\s*−\s*∡1/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explores: Continue stays locked until P is on the mirror, both dots have moved, and A has slid 2 units (staying above RM)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'toward')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-4, 0.6], [-1.5, 0.6]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-1.5, 0.6], [-0.1, 0.6]);
  assert.equal(await nextLocked(page), false, 'P snaps onto the mirror');
  assert.match(await text(page, '#caption'), /^P is on the mirror now/);
  await goTo(page, await idx(page, 'drag-two')); assert.equal(await settle(page), 'exploring');
  assert.match(await screen(page), /moved: 0 of 2/);
  await dragWorld(page, [-4, 2.2], [-2, 3]);
  assert.match(await screen(page), /moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-2.4, -1.2], [3, -2]);
  assert.match(await screen(page), /moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  await goTo(page, await idx(page, 'ram-slide')); assert.equal(await settle(page), 'exploring');
  await dragWorld(page, [0, 3.5], [0, 2.5]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0, 2.5], [0, 4.3]);
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before each construction, names defined, one honest confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('woodcut', 'windmill'); before('pairs', 'mirror'); before('mirror', 'image'); before('image', 'segments'); before('segments', 'perp-bisector');
  before('toward', 'merge'); before('merge', 'definition'); before('need', 'idea'); before('idea', 'arc-1'); before('arc-1', 'arcs-2'); before('arcs-2', 'why-c');
  before('why-c', 'c-is-p'); before('two-points', 'drag-two'); before('drag-two', 'theorem'); before('theorem', 'confess');
  before('confess', 'proof-need'); before('proof-need', 'trick-idea'); before('trick-idea', 'point-d'); before('point-d', 'sas-need'); before('sas-need', 'mark-c'); before('mark-c', 'sas-1');
  before('sas-1', 'complements'); before('complements', 'sas-2'); before('sas-2', 'ram'); before('ram', 'clock'); before('clock', 'resolve');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  const conf = ids.filter((id) => g[id].learn && g[id].learn.includes('I have to confess'));
  assert.deepEqual(conf, ['confess']);
  for (const s of ['Reflection Distance Theorem', 'Equidistant Points Theorem', 'Complement Theorem', 'S.A.S.']) assert.ok(all.includes(s), `names ${s}`);
  assert.match(g.image.learn, /\*image\*.*\*reflection\*.*\*mirror\*/);
  assert.match(g['perp-bisector'].learn, /\*perpendicular bisector\*/);
  assert.match(g.theorem.learn, /\*preserves\*/);
  assert.match(g.pairs.learn, /“C prime,”/);
  // the trick is a question before it is done
  assert.match(g['trick-idea'].learn, /\?/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['windmill', /same height|as far/i], ['segments', /right angle|in half/i], ['two-points', /equal|keeps the distance/i], ['ram', /always|AR = AM/]]) {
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
  assert.match(t, /is the perpendicular bisector of/);
  assert.match(t, /A point on ℓ is its own image/);
  assert.match(t, /arcs of the same radius about/);
  assert.match(t, /Reflection Distance Theorem: reflecting two points through a line keeps the distance between them/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
