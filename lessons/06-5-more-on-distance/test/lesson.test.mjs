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
const base = mkdtempSync(join(tmpdir(), 'ch6l5-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '06-5-more-on-distance');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 40;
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
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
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
async function explore(page, id) {
  if (id === 'slide-explore') { await dragWorld(page, [4, 0], [0.8, 0]); await dragWorld(page, [0.8, 0], [-2, 0]); return; }
  if (id === 'slide-gap') { await dragWorld(page, [-2, 2.5], [2.2, 2.5]); return; }
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'exterior-b': ['gt', 'eq'], 'longer-side': ['sb', 'sa'], asa: ['asa', 'sas'], 'mn-relation': ['par', 'meet'], 'your-turn': ['c5', 'c1'] };
const TAP = { 'shortest-guess': [[0.8, 0], [-2, 0]], 'which-segment': [[0.72, 0.96], [2.6, 0]] };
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
  assert.equal(beats[1].id, 'ship');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'More on Distance');
  assert.equal(await page.title(), 'More on Distance');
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



test('the lesson\'s numbers: SA = 3, SB ≈ 4.39, ∡B ≈ 43.2°; ON = 2.4; the surfer’s 1.5, 2.8, 6.1 km; parallels 2.5 apart; m and n 5 cm apart', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => ({ S: window.FIG.S, A: window.FIG.A, B: window.FIG.B0, cor: window.FIG.COR, is: window.FIG.ISLAND, gap: window.FIG.GAP, mn: window.FIG.MN, coast: window.FIG.COAST }));
  const r = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  assert.equal(len(F.S, F.A), 3); assert.equal(r(len(F.S, F.B)), 4.39);
  assert.equal(r(CH6.angles3(F.S, F.A, F.B).C, 1), 43.2);
  assert.deepEqual(CH6.foot(F.S, [-1, 0], [1, 0]), F.A);
  assert.deepEqual(F.cor.N.map((v) => r(v)), [1.44, 1.92]); assert.equal(r(F.cor.ON, 6), 2.4);
  assert.deepEqual(['CA', 'AB', 'BC'].map((s) => r(F.is.km[s], 1)), [1.5, 2.8, 6.1]);
  assert.equal(r(F.is.km.CA + F.is.km.AB + F.is.km.BC, 1), 10.4);
  assert.equal(F.gap, 2.5); assert.equal(F.mn.m - F.mn.n, 5);
  assert.equal(F.coast.length, 12);
  // on screen
  await goTo(page, await idx(page, 'slide-explore')); await settle(page); await page.waitForTimeout(300);
  let t = await screen(page);
  assert.match(t, /4\.39/); assert.match(t, /\b3\b/);
  await goTo(page, await idx(page, 'confess')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  for (const s of [/1\.5\s*km/, /2\.8\s*km/, /6\.1\s*km/]) assert.match(t, s);
  await goTo(page, await idx(page, 'which-segment') + 1); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /2\.4/);
  await goTo(page, await idx(page, 'mn-setup')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /2\s*cm/); assert.match(t, /3\s*cm/);
  await goTo(page, await idx(page, 'limit-line')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /200 miles/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting 1 cm (3 − 2) gets its own explanation and a cross; 5 cm gets a check and 2 + 3 = 5', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="c1"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /^3\s*−\s*2 would fit if both lines were on the same side of ℓ/);
  assert.match(t, /m is above and n below/); assert.match(t, /2 \+ 3 = 5 cm/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await page.waitForTimeout(2500);
  assert.match(await screen(page), /2\s*\+\s*3\s*=\s*5\s*cm/);
  await ctx.close();
  for (const [opt, re] of [['c6', /^Distances along one segment add; they don’t multiply/], ['c25', /^2\.5 is halfway between 2 and 3/], ['c5', /^5 cm\. A perpendicular from m to n crosses ℓ/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(b.page);
    assert.match(await text(b.page, '#caption'), re);
    await b.ctx.close();
  }
  for (const opt of ['c1', 'c5', 'c6', 'c25']) {
    const b = await open(PHONE, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(b.page);
    assert.ok((await lines(b.page, '#caption')) <= 3, `${opt} on a phone: ${await text(b.page, '#caption')}`);
    await b.ctx.close();
  }
});

test('each wrong pick of the other guesses gets its own reason', async () => {
  const cases = [['exterior-b', 'eq', /^The Exterior Angle Theorem says the exterior angle ∠1 is larger/], ['exterior-b', 'lt', /^It’s the other way/],
    ['longer-side', 'sa', /^The longer side of a triangle lies across from the larger angle/], ['asa', 'sas', /^SAS needs two pairs of equal sides/],
    ['asa', 'sss', /^SSS needs three pairs of equal sides/], ['mn-relation', 'meet', /they’re parallel to each other, so they never meet/],
    ['mn-relation', 'perp', /^Perpendicular lines cross at right angles/]];
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [id, opt, re] of cases) {
    await goTo(page, await idx(page, id)); await settle(page);
    await page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re, `${id} ${opt}`);
  }
  for (const [id, p, re] of [['shortest-guess', [-2, 0], /^The shortest lands at A/], ['shortest-guess', [0.8, 0], /^Right there, at A/],
    ['which-segment', [2.6, 0], /^OR runs from O to line CR/], ['which-segment', [0, 1.5], /^OC reaches line CR at C/], ['which-segment', [0.72, 0.96], /^ON: it’s the perpendicular segment/]]) {
    await goTo(page, await idx(page, id)); await settle(page);
    await tapWorld(page, p);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re, `${id} ${p}`);
  }
  await ctx.close();
});

test('explores: Continue stays locked until B has been on A and left it, and until the gold segment has slid 3 units', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'slide-explore')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  // away from A, on the far side, so the drag never passes over A
  await dragWorld(page, [4, 0], [5.5, 0]);
  assert.equal(await nextLocked(page), true, 'far from A without visiting A first');
  await dragWorld(page, [5.5, 0], [0.8, 0]);
  assert.equal(await nextLocked(page), true, 'on A');
  assert.match(await text(page, '#caption'), /^There: with B on A/);
  await dragWorld(page, [0.8, 0], [3, 0]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^SB is shortest exactly when B is at A/);
  await goTo(page, await idx(page, 'slide-gap')); assert.equal(await settle(page), 'exploring');
  await dragWorld(page, [-2, 2.5], [0, 2.5]);
  assert.equal(await nextLocked(page), true, 'only 2 units');
  await dragWorld(page, [0, 2.5], [1.2, 2.5]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wherever it goes, it measures 2\.5/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before named or asked; one confession; theorem names; new words defined', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('ship', 'how-far'); before('straight-shore', 'shortest-guess'); before('shortest-guess', 'name-perp'); before('triangle-sab', 'exterior-name');
  before('exterior-name', 'exterior-b'); before('remote-b', 'exterior-b'); before('exterior-b', 'longer-side'); before('longer-side', 'shortest');
  before('shortest', 'definition-point'); before('definition-point', 'confess'); before('cor-figure', 'which-segment'); before('two-lines', 'slide-gap');
  before('why-gap', 'asa'); before('alt-pairs', 'asa'); before('asa', 'equal-perps'); before('mn-setup', 'mn-relation'); before('mn-relation', 'your-turn');
  before('your-turn', 'resolve');
  before('ab-cd-parallel', 'alt-pairs'); before('alt-pairs', 'alt-lines'); before('alt-lines', 'asa');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  const conf = ids.filter((id) => g[id].learn && g[id].learn.includes('I have to confess'));
  assert.deepEqual(conf, ['confess']);
  for (const s of ['Shortest Segment Theorem', 'Equal Perpendiculars Theorem', 'Exterior Angle Theorem', 'Two Perpendiculars Test', 'Alternate Interior Angles Property', 'Parallel to a Third Line Theorem']) assert.ok(all.includes(s), `names ${s}`);
  for (const [id, w] of [['name-perp', 'perpendicular segment'], ['exterior-name', 'exterior angle'], ['remote-b', 'remote interior angles'], ['asa', 'congruent'], ['definition-point', 'distance from a point to a line'], ['definition-lines', 'distance between two parallel lines']]) assert.ok(g[id].learn.includes(`*${w}*`), `${id} defines ${w}`);
  // the Equal Perpendiculars Theorem has one wording: the caption and the takeaway say what its card says
  const EQ = 'if two lines are parallel, every perpendicular segment joining one line to the other has the same length';
  assert.ok(g['equal-perps'].learn.includes(EQ), 'equal-perps states the theorem as its card does');
  assert.ok(g['limit-line'].learn.includes('Equal Perpendiculars Theorem'));
  // "square" is never used to mean "at a right angle"
  assert.doesNotMatch(all, /\bsquare (to|at)\b|meets? (ℓ |their lines )?square\b/);
  // ∡ is not used in a caption before it is defined
  const first = ids.findIndex((id) => g[id].learn && g[id].learn.includes('∡'));
  assert.equal(ids[first], 'exterior-b');
  assert.match(g['exterior-b'].learn, /∡1 means the measure of ∠1/);
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('limit-line') && ids.indexOf('limit-line') > ids.indexOf('resolve'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /Shortest Segment Theorem: the perpendicular segment from a point to a line is the shortest segment joining them/);
  assert.match(t, /Distance from a point to a line/);
  assert.match(t, /Equal Perpendiculars Theorem: if two lines are parallel, every perpendicular segment joining one line to the other has the same length/);
  assert.match(t, /Distance between two parallel lines/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
