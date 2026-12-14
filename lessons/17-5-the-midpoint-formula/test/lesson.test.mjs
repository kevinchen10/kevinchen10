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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch17l5-')), '17-5-the-midpoint-formula'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Midpoint Formula');
  assert.equal(await page.title(), 'The Midpoint Formula');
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
const ORDER = ['quote', 'wire', 'coords', 'halfway-guess', 'need', 'one-d', 'equal', 'ruler', 'substitute', 'add-x', 'add-x1', 'divide', 'average',
  'confess', 'either-way', 'plane-need', 'feet', 'idea', 'around', 'drops', 'corr', 'aas-guess', 'um-vp', 'copy-down', 's-mid', 'same-y', 'card',
  'any-seg', 'your-turn', 'your-turn-why', 'back-wire', 'resolve', 'takeaway', 'teaser'];

test('the wire: A(0, 0) and B(54, 45); the held guess is saved without a reveal', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'halfway-guess', 'y');
  await hasL(page, 'A(0,0)');
  await hasL(page, 'B(54,45)');
  assert.match(await captionOf(page), /^Saved\. We'll check your pick at the end/);
  assert.equal(await page.locator('.opt-reveal, [data-reveal]').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('one dimension: each step of the solving moves the symbols, from P₁M = MP₂ to x = (x₁ + x₂)/2, and 0 and 54 average 27', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const steps = [['equal', 'P1M=MP2'], ['ruler', '=x−x1'], ['substitute', 'x−x1=x2−x'], ['add-x', '2x−x1=x2'], ['add-x1', '2x=x1+x2'],
    ['divide', 'x=2x1+x2'], ['average', '20+54=27']];
  for (const [id, s] of steps) { await at(page, id); await hasL(page, s); }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the confession: P₂ was assumed to be on the right; dragging it to both sides unlocks, and the halves stay equal', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'confess');
  assert.match(await captionOf(page), /^I have to confess: I assumed P₂ was right of P₁/);
  await at(page, 'either-way');
  assert.equal(await nextLocked(page), true);
  const halves = async () => { const t = await lbl(page); return [t.find((x) => /^P1M=/.test(x)), t.find((x) => /^MP2=/.test(x))]; };
  let [a, b] = await halves();
  assert.equal(a.slice(4), '4'); assert.equal(b.slice(4), '4');
  await dragWorld(page, [5, 0], [-5, 0]);
  [a, b] = await halves();
  assert.equal(a.slice(4), '1'); assert.equal(b.slice(4), '1');
  await hasL(page, '2x1+x2=−4');
  assert.equal(await nextLocked(page), true, 'one side is not enough');
  await dragWorld(page, [-5, 0], [2, 0]);
  [a, b] = await halves();
  assert.equal(a.slice(4), '2.5'); assert.equal(b.slice(4), '2.5');
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^On the left, x/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the plane: S is halfway; AAS; RS = ST; the one-line result gives x; y the same way; the card', async () => {
  for (const [opt, re] of [['no', /^S is halfway, whatever the slant/], ['dep', /^S is halfway for every slant/], ['yes', /^Right: S is halfway/]]) {
    const o = await guessWith(LAPTOP, 'idea', opt);
    assert.match(await captionOf(o.page), re);
    await o.ctx.close();
  }
  for (const [opt, re] of [['asa', /^ASA needs the side between the two angles/], ['sss', /^We know only one pair of sides/], ['aas', /^Right: two angles and a side/]]) {
    const o = await guessWith(LAPTOP, 'aas-guess', opt);
    assert.match(await captionOf(o.page), re);
    await o.ctx.close();
  }
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const steps = [['um-vp', 'UM=VP2'], ['copy-down', 'RS=ST'], ['s-mid', 'x=2x1+x2'], ['same-y', 'y=2y1+y2']];
  for (const [id, s] of steps) { await at(page, id); assert.ok((await lbl(page)).some((x) => x === s), `${id}: ${s} in ${(await lbl(page)).join('|')}`); }
  await at(page, 'card');
  assert.match(await bodyText(page), /The Midpoint Formula/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('any segment: three moves, one outside quadrant I, unlock; M stays halfway', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'any-seg');
  assert.equal(await nextLocked(page), true);
  await hasL(page, 'M=(4,3)');
  await dragWorld(page, [1, 1], [-4, 3]);
  await dragWorld(page, [7, 5], [5, -3]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-4, 3], [0, -4]);
  await hasL(page, 'M=(2.5,−3.5)');
  const t = await lbl(page);
  assert.equal(t.find((x) => /^P1M=/.test(x)).slice(4), t.find((x) => /^MP2=/.test(x)).slice(4));
  assert.equal(await nextLocked(page), false);
  assert.match(await bodyText(page), /moves: 3 of 3\s+● a point outside quadrant I/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('halving one end: the tapped (3, −6) to (4, −7) question is gone; the wire\'s remark about the origin stays', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  assert.equal(await idx(page, 'half-rule'), -1);
  assert.equal(await idx(page, 'your-turn'), await idx(page, 'any-seg') + 1);
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /3, −6|4, −7|3\.5, −6\.5/);
  const r = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'resolve').guide.answer);
  assert.match(r, /only because the other end, A, is the origin/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: F(−3, 0); the tempting (3, −3) gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'mid');
  assert.match(await captionOf(a.page), /^Tempting, but no\. The next step shows why\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  for (const s of ['C(1,−2)', 'E(5,−4)']) await hasL(a.page, s);
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /\(3,\s*−3\)\s*is the midpoint of EC/);
  assert.match(await captionOf(a.page), /take the step from E to C twice/);
  await hasL(a.page, 'F(−3,0)');
  await hasL(a.page, '−4');
  await a.ctx.close();
  for (const [opt, re] of [['neg', /^\(−5, 4\) is E with its signs changed/], ['sum', /^\(6, −6\) adds E's and C's coordinates/]]) {
    const o = await guessWith(LAPTOP, 'your-turn', opt);
    assert.match(await captionOf(o.page), re);
    await o.ctx.close();
  }
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'f');
  assert.match(await captionOf(page), /^Right: both halves of a diameter are radii, so C is EF's midpoint/);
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

test('the hook is resolved with the saved guess, and a takeaway states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  await at(page, 'halfway-guess');
  await page.locator('[data-opt="x"]').first().click(); await finishGuess(page);
  await at(page, 'back-wire');
  await hasL(page, '20+54');
  await at(page, 'resolve');
  await hasL(page, '(27,22.5)');
  assert.match(await captionOf(page), /^\(27, 45\) keeps B's full height/);
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['average the x\'s, average the y\'s', 'only when the other end is the origin', 'take the step from that end to the midpoint again']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
