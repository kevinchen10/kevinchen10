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
// the quote is looked up by folder name; "../shared/src/ch15.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch15l1-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '15-1-lines-and-planes-in-space');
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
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
const captionOf = (page) => text(page, '#caption');
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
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
  assert.equal(beats[1].id, 'stairs');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Lines and Planes in Space');
  assert.equal(await page.title(), 'Lines and Planes in Space');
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
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt], [data-pick]')].map((e) => e.dataset.opt ? `[data-opt="${e.dataset.opt}"]` : `[data-pick="${e.dataset.pick}"]`));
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

test('the staircase: the held guess is saved, then judged at the end; a wrong pick is told it cannot be built', async () => {
  for (const [opt, re] of [['yes', /^It can’t be built\. Each step’s flat top, its tread, lies in a level plane/], ['no', /^Right: it can’t be built\. Each step’s flat top, its tread/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'stairs-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed') ?? 'x', opt) !== null, true);
    await goTo(page, await idx(page, 'resolve-climb')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), /stand on a plane above your first\. Parallel planes never meet/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('three lines over plane A: only the level line never meets it; the gentle line gets its own reason', async () => {
  const pickLine = async (id) => {
    const o = await open(LAPTOP, '?mode=learn');
    await goTo(o.page, await idx(o.page, 'meet-q')); await settle(o.page);
    await o.page.locator(`[data-pick="${id}"]`).first().click(); await finishGuess(o.page);
    return o;
  };
  const a = await pickLine('gentle');
  assert.match(await captionOf(a.page), /sinks a little with every step to the right, so far away it meets plane A/);
  await a.ctx.close();
  const b = await pickLine('level');
  assert.match(await captionOf(b.page), /^Yes\. The steep line meets plane A just past its end/);
  assert.deepEqual(b.errors, []);
  await b.ctx.close();
});

test('the tilting line: Continue opens only once it rests level, and then it never meets plane A', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'tilt')); await settle(page);
  assert.match(await bodyText(page), /meets plane A at the gray dot/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="R"]', '[data-spot="down"]');
  assert.match(await bodyText(page), /meets plane A far to the right/); // z = 0.9: it meets plane A at x = 10
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="R"]', '[data-spot="level"]');
  assert.match(await bodyText(page), /never meets plane A/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /Only a level line never meets it: then the line and the plane are parallel/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('ℓ stays at 90° to n all the way round; m makes 55° with n until n is turned to 90°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'spin')); await settle(page);
  assert.match(await readout(page), /anglebetweenℓandn=90°/);
  await dragSel(page, '[data-handle="n"]', '[data-spot="n90"]');
  assert.match(await readout(page), /anglebetweenℓandn=90°/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="n"]', '[data-spot="n180"]');
  assert.match(await readout(page), /anglebetweenℓandn=90°/);
  assert.equal(await nextLocked(page), false);
  await goTo(page, await idx(page, 'lean')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /anglebetweenmandn=55°/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="n"]', '[data-spot="n90"]');
  assert.match(await readout(page), /anglebetweenmandn=90°/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), / is not perpendicular to plane A\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('q and plane B: a line of plane B turned about T stays at 90° to q; Continue opens after 180° of turning', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'q-perp')); await settle(page);
  assert.match(await readout(page), /anglebetweenqandthelavenderline=90°/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="b"]', '[data-spot="b0"]');
  assert.match(await readout(page), /=90°/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="b"]', '[data-spot="b180"]');
  assert.match(await readout(page), /=90°/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^Wherever the line of plane B through T points, .* makes a right angle with it\. So .* ⊥ plane B\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the hinged wall: upright reads 90° and perpendicular; leaned to 125° it reads 55° and not perpendicular', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'hinge')); await settle(page);
  assert.match(await readout(page), /=90°/);
  assert.match(await bodyText(page), /plane A and plane B: perpendicular/);
  await dragSel(page, '[data-handle="wall"]', '[data-spot="lean"]');
  assert.match(await readout(page), /=55°/);
  assert.match(await bodyText(page), /plane A and plane B: not perpendicular/);
  assert.equal(await nextLocked(page), false);
  // dragged back upright, Continue stays open and the oblique beat still plays (it leans the wall again first)
  await dragSel(page, '[data-handle="wall"]', '[data-spot="upright"]');
  assert.match(await bodyText(page), /plane A and plane B: perpendicular/);
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click()); await page.waitForTimeout(500); await settle(page); await page.waitForTimeout(300);
  assert.ok((await bodyText(page)).includes('Oblique (definition)'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: "True" gets its own explanation and a red cross; "False" is right; the flat-page reason follows', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'true');
  assert.match(await captionOf(a.page), /front and side walls are both perpendicular to the floor, and they meet along it\. So they aren’t parallel/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'false');
  assert.match(await captionOf(page), /^False\. The front wall and the side wall are both perpendicular to the floor/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /on a flat page, two lines ⊥ a third are parallel\. Not in space, as the cube’s edges showed/);
  assert.match(await bodyText(page), /on a flat page/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order and the four definitions with their names', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('stairs', 'stairs-q'); before('meet-q', 'tilt'); before('tilt', 'parallel-def'); before('no-angle', 'foot-q'); before('foot-q', 'spin');
  before('spin', 'perp-def'); before('perp-def', 'lean'); before('walls-q', 'par-planes-def'); before('meet-line', 'assume');
  before('perp-need', 'q-q'); before('q-q', 'q-perp'); before('q-perp', 'perp-planes-def'); before('hinge', 'oblique-def');
  before('your-turn', 'your-turn-why'); before('your-turn-why', 'resolve'); before('resolve', 'resolve-climb');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['parallel-def', 'Parallel line and plane (definition)'], ['perp-def', 'Perpendicular line and plane (definition)'], ['par-planes-def', 'Parallel planes (definition)'],
    ['assume', 'Intersecting Planes Postulate'], ['perp-planes-def', 'Perpendicular planes (definition)'], ['oblique-def', 'Oblique (definition)']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser has the skis and the closet', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve-climb');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['never meeting, for a line and a plane or for two planes', 'every line of the plane through the meeting point', 'Two planes that meet share a line', 'they meet, but are not perpendicular']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /skis 6 feet 10 inches long and a closet only 6 feet high/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
