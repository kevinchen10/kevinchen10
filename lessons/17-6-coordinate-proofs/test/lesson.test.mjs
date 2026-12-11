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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch17l6-')), '17-6-coordinate-proofs'); // the quote is looked up by folder name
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Coordinate Proofs');
  assert.equal(await page.title(), 'Coordinate Proofs');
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
const ORDER = ['quote', 'descartes', 'idea', 'proof-guess', 'procedure', 'rect-given', 'place-guess', 'letters', 'c-guess', 'any-rect',
  'ac-x', 'ac-y', 'ac-simplify', 'db-x', 'db-y', 'db-simplify', 'equal', 'mid-given', 'place2', 'm-guess', 'n-mid', 'n-same', 'slopes-idea',
  'slopes-tool', 'slope-mn', 'slope-run', 'slope-top', 'slope-bottom', 'parallel', 'drag-c', 'pgram', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];

test('the hook: the stand-in page names its original; the held guess is saved without a reveal', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'proof-guess', 'one');
  assert.match(await bodyText(page), /our stand-in for the first page of Descartes's 1637 work/);
  await hasL(page, '△DAB≅△CBA');
  assert.match(await captionOf(page), /^Saved\. Let's try it on a theorem we already know/);
  assert.equal(await page.locator('.opt-reveal, [data-reveal]').count(), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the rectangle: placement and C guesses explain each wrong pick; corners A(0, 0), B(a, 0), C(a, b), D(0, b)', async () => {
  for (const [opt, re] of [['center', /^Centered axes keep every corner off both axes/], ['off', /^Then at most one side can lie on an axis/], ['corner', /^Right: with O at A and the x-axis along AB/]]) {
    const o = await guessWith(LAPTOP, 'place-guess', opt);
    assert.match(await captionOf(o.page), re);
    await o.ctx.close();
  }
  for (const [opt, re] of [['ba', /^The x-coordinate comes first/], ['apb', /^C is straight above B, not farther right/], ['ab', /^Right: C is straight above B/]]) {
    const o = await guessWith(LAPTOP, 'c-guess', opt);
    assert.match(await captionOf(o.page), re);
    await o.ctx.close();
  }
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await at(page, 'c-guess');
  await page.locator('[data-opt="ab"]').first().click(); await finishGuess(page);
  for (const s of ['A(0,0)', 'B(a,0)', 'C(a,b)', 'D(0,b)']) await hasL(page, s);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('any rectangle: three moves, one wide and one tall, unlock; AC and DB stay equal', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'any-rect');
  assert.equal(await nextLocked(page), true);
  const diag = async () => { const t = await lbl(page); return [t.find((x) => /^AC=/.test(x)), t.find((x) => /^DB=/.test(x))]; };
  let [ac, db] = await diag();
  assert.equal(ac.slice(3), '5.83'); assert.equal(db.slice(3), '5.83');
  await dragWorld(page, [5, 3], [6, 2]);
  await dragWorld(page, [6, 2], [2, 4.5]);
  assert.equal(await nextLocked(page), true);
  [ac, db] = await diag();
  assert.equal(ac.slice(3), db.slice(3));
  assert.equal(ac.slice(3), '4.92');
  await dragWorld(page, [2, 4.5], [3, 3]);
  assert.equal(await nextLocked(page), false);
  assert.match(await bodyText(page), /moves: 3 of 3\s+● wider than tall\s+● taller than wide/);
  await hasL(page, 'C(a,b)');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the computation: each step moves the symbols, from the Distance Formula to AC = DB', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const steps = [['ac-x', 'AC=(a−0)2+(y2−y1)2'], ['ac-y', 'AC=(a−0)2+(b−0)2'], ['ac-simplify', 'AC=a2+b2'], ['db-x', 'DB=(a−0)2+(y2−y1)2'],
    ['db-y', 'DB=(a−0)2+(0−b)2'], ['db-simplify', 'DB=a2+b2'], ['equal', 'AC=DB']];
  for (const [id, s] of steps) {
    await at(page, id);
    const t = (await lbl(page)).map((x) => x.replace(/√/g, ''));
    assert.ok(t.some((x) => x === s), `${id}: ${s} in ${t.join('|')}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the triangle: M(b/2, c/2), N((a + b)/2, c/2), slope of MN 0; dragging C keeps it 0', async () => {
  for (const [opt, re] of [['bc', /^Both coordinates are averaged, not only y/], ['ac', /^M is on AC, not on AB/], ['half', /^Right: the Midpoint Formula averages/]]) {
    const o = await guessWith(LAPTOP, 'm-guess', opt);
    assert.match(await captionOf(o.page), re);
    await o.ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'n-mid');
  await hasL(page, 'C(b,c)');
  // the Midpoint Formula with B's and C's coordinates in it (a fraction reads bottom first)
  await hasL(page, 'N=(2a+b,20+c)');
  await at(page, 'n-same');
  await hasL(page, 'N=(2a+b,2c)');
  // the question waits alone; the next beat names the tool
  await at(page, 'slopes-idea');
  assert.doesNotMatch(await captionOf(page), /slopes are equal/);
  assert.equal(await page.evaluate(() => document.body.dataset.mode), 'done');
  await at(page, 'slopes-tool');
  assert.match(await captionOf(page), /^Slopes do it\. By the Parallel Slopes Theorem, lines that aren't vertical are parallel exactly when their slopes are equal/);
  await at(page, 'slope-top');
  assert.ok((await lbl(page)).some((x) => x === 'mMN=2a+b−2b0'), (await lbl(page)).join('|'));
  await at(page, 'slope-bottom');
  assert.ok((await lbl(page)).some((x) => x === 'mMN=2a0=0'), (await lbl(page)).join('|'));
  await at(page, 'parallel');
  await hasL(page, 'mAB=a−00−0=0');
  await at(page, 'drag-c');
  assert.equal(await nextLocked(page), true);
  const slope = async () => (await lbl(page)).find((x) => /^mMN=/.test(x));
  assert.equal(await slope(), 'mMN=0');
  await dragWorld(page, [2, 4], [-1, 3]);
  assert.equal(await slope(), 'mMN=0');
  await dragWorld(page, [-1, 3], [6.5, 2]);
  await dragWorld(page, [6.5, 2], [3, 4.5]);
  assert.equal(await slope(), 'mMN=0');
  assert.equal(await nextLocked(page), false);
  assert.match(await bodyText(page), /moves: 3 of 3\s+● C left of A\s+● C right of B/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone M and N keep only their names on the figure; their coordinates are lines in the column', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await at(page, 'm-guess');
  await page.locator('[data-opt="half"]').first().click(); await finishGuess(page);
  await hasL(page, 'M=(2b,2c)');
  await at(page, 'slope-mn');
  await hasL(page, 'M=(2b,2c)'); await hasL(page, 'N=(2a+b,2c)');
  const t = await lbl(page);
  assert.ok(!t.some((x) => /^M\(/.test(x) || /^N\(/.test(x)), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the diagonals bisect each other; "equal" gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'equal');
  assert.match(await captionOf(a.page), /^Tempting, but no\. The next step shows why\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  for (const s of ['D(b,c)', 'C(a+b,c)', 'B(a,0)']) await hasL(a.page, s);
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /^A shared midpoint isn't equal lengths\. Only with D straight above A, a rectangle, are AC and DB equal/);
  const t = await lbl(a.page);
  // D ends at (3.5, 3): AC from (0, 0) to (8.5, 3) and DB from (3.5, 3) to (5, 0) differ; the midpoint stays (4.25, 1.5)
  assert.equal(t.find((x) => /^AC=/.test(x)), 'AC=9.01');
  assert.equal(t.find((x) => /^DB=/.test(x)), 'DB=3.35');
  await hasL(a.page, 'midpoint=(4.25,1.5)');
  await a.ctx.close();
  const p = await guessWith(LAPTOP, 'your-turn', 'perp');
  assert.match(await captionOf(p.page), /^Nothing here measures an angle/);
  await p.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'bisect');
  assert.match(await captionOf(page), /^Right: the shared midpoint cuts each diagonal into two equal halves/);
  assert.match(await captionOf(page), /Parallelogram Diagonals Property/);
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: the beats, no confession, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 0);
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
  await at(page, 'proof-guess');
  await page.locator('[data-opt="one"]').first().click(); await finishGuess(page);
  await at(page, 'resolve');
  assert.match(await captionOf(page), /^A check with numbers covers one rectangle/);
  await hasL(page, 'AC=DB=');
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['the origin at a corner and the x-axis along a side', 'one computation covers every figure of the kind', 'turn lengths, parallels and midpoints into algebra']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
