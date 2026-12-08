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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch7l3-')), '07-3-quadrilaterals-that-are-parallelograms'); // the quote is looked up by folder name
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
  // animations 5 times faster, as check --fast plays them: the end states are the same
  await page.addInitScript(() => { let sc; Object.defineProperty(window, 'scene', { configurable: true, get: () => sc, set: (v) => { sc = v; if (v) v.timeScale = 0.2; } }); });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
// the caption without KaTeX's hidden MathML copy, all white space removed (KaTeX spaces relations with margins, not spaces)
const capS = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.replace(/\s+/g, '').replace(/∘/g, '°'); }); // KaTeX draws ^\circ as ∘
// guide text without its $ signs and TeX commands, as a reader sees it
const plain = (s) => s.replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+ ?/g, '').replace(/[{}]/g, '');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// make any guess at all on the current beat
async function anyGuess(page) { const o = page.locator('[data-opt]'); if (await o.count()) await o.first().click(); else await page.locator('[data-pick]').first().click(); }
async function guessOn(vp, id, act, o) {
  o = o || await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  assert.equal(await nextLocked(o.page), true, `${id} is locked until a guess`);
  await act(o.page);
  assert.equal(await nextLocked(o.page), false, `${id} unlocks after the guess`);
  await finishGuess(o.page);
  return o;
}
// drag from one world point to another, as a learner would with a mouse
async function dragWorld(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => {
    const r = window.scene.svg.getBoundingClientRect(), s = (w) => { const v = window.scene.cam.toScreen(w); return [v[0] + r.left, v[1] + r.top]; };
    return [s(p), s(q)];
  }, [from, to]);
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const labelsText = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, '').replace(/∘/g, '°'); }));
// the HUD labels as a reader sees them: rows top to bottom, each row left to right (the if-then phrases move, they are not re-ordered)
const readOrder = (page) => page.evaluate(() => {
  const els = [...document.querySelectorAll('.lbl')].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).opacity !== '0').map((e) => {
    const r = e.getBoundingClientRect(), c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
    return { y: r.top + r.height / 2, x: r.left, t: c.textContent.trim() };
  });
  els.sort((a, b) => (Math.abs(a.y - b.y) < 8 ? a.x - b.x : a.y - b.y));
  return els.map((e) => e.t).join(' ').replace(/\s+([,.])/g, '$1').replace(/\s+/g, ' ');
});
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

const N = 42;
const IDS = ['quote', 'room', 'plan', 'closer', 'person', 'back-wall', 'question', 'definition', 'sides-guess', 'sides-flex', 'sss-need', 'sss-idea', 'sss',
  'sss-parallel', 'sides-test', 'converse', 'pe-guess', 'pe-need', 'pe-sas', 'pe-test', 'angles-guess', 'angles-need', 'angles-sub', 'angles-half',
  'angles-parallel', 'angles-swap', 'angles-test', 'diag-guess', 'diag-explore', 'diag-need', 'diag-proof', 'diag-parallel', 'diag-test', 'five', 'tf-sort', 'tf-why',
  'your-turn', 'your-turn-why', 'resolve-guess', 'resolve', 'takeaway', 'teaser'];
const tapOpt = (id) => (p) => p.locator(`[data-opt="${id}"]`).click();
const hudHas = (page, color) => page.evaluate((c) => { const h = document.getElementById('hud').innerHTML.toLowerCase() + document.getElementById('world').innerHTML.toLowerCase(); return h.includes(c[0]) || h.includes(c[1]); }, color);
const rows = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [e.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop()]; })));
const RED = ['#fc6255', 'rgb(252, 98, 85)'], GREEN = ['#83c167', 'rgb(131, 193, 103)'];
const OPTS = { 'sides-guess': ['yes', 'no', 'cant'], 'pe-guess': ['yes', 'no'], 'angles-guess': ['yes', 'no', 'cant'], 'diag-guess': ['yes', 'eq', 'no'], 'your-turn': ['eq', 'other', 'bu-ui'], 'resolve-guess': ['sides', 'pe', 'angles', 'diag'] };
// tinted words in the caption and the direction, operators aside: at most three colored symbols in either
const tinted = (page) => page.evaluate(() => ['#caption', '#direction'].map((s) => [...document.querySelectorAll(`${s} .tint`)].map((e) => e.textContent).filter((t) => !/^[=+−∥≅,.:;]+$/.test(t))));

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, N);
  assert.deepEqual(beats.map((b) => b.id), IDS);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(plain(b.g.learn).length <= 152, `${b.id} learn is ${plain(b.g.learn).length} characters`);
      assert.ok(plain(b.g.teach).length <= 55, `${b.id} teach is ${plain(b.g.teach).length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Quadrilaterals That Are Parallelograms');
  assert.equal(await page.title(), 'Quadrilaterals That Are Parallelograms');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; US spelling', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // the source's names, kept out of the code
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  assert.doesNotMatch(guide, /colour|grey|centre|metre|labelled/i);
  for (let i = 0; i < N; i++) {
    await goTo(page, i); await settle(page);
    const t = await page.evaluate(() => document.body.innerText);
    assert.doesNotMatch(t, re, `beat ${i}`);
    assert.doesNotMatch(t, /colour|grey|centre|metre|labelled/i, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle; every direction is one line on a laptop, at most two on a phone', async () => {
  for (const [vp, limit] of [[LAPTOP, 1], [PHONE, 2]]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    for (let i = 0; i < N; i++) {
      await goTo(page, i); await settle(page);
      assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
      assert.ok((await text(page, '#direction')).length > 0);
      assert.ok((await lines(page, '#direction')) <= limit, `beat ${i} direction wraps at ${vp.width}: ${await text(page, '#direction')}`);
      const [, dir] = await tinted(page);
      assert.ok(dir.length <= 3, `beat ${i} direction tints ${dir.join(' ')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions fit: two lines at 1093 px, three at 360 px; never more than three tinted symbols', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (let i = 0; i < N; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width}: ${await text(page, '#caption')}`);
      const [cap] = await tinted(page);
      assert.ok(cap.length <= 3, `${id} tints ${cap.join(' ')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the captions color what the figure colors: angles by their arcs, the diagonal AC violet', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const colorOf = (word) => page.evaluate((w) => { const e = [...document.querySelectorAll('#caption .tint')].find((x) => x.textContent === w); return e ? getComputedStyle(e).color : null; }, word);
  await goTo(page, await idx(page, 'sss-parallel')); await settle(page);
  assert.equal(await colorOf('∡1'), 'rgb(92, 208, 179)');
  assert.equal(await colorOf('DC'), null, 'sides are drawn white, so their names stay white');
  await goTo(page, await idx(page, 'sides-test')); await settle(page);
  assert.equal(await colorOf('∡3'), 'rgb(192, 140, 232)');
  await goTo(page, await idx(page, 'diag-parallel')); await settle(page);
  assert.equal(await colorOf('AC'), 'rgb(140, 147, 245)');
  // the rows above the figure keep side names white too: only angles and the diagonal AC are colored
  for (const id of ['sss', 'pe-sas', 'diag-parallel', 'your-turn']) {
    await goTo(page, await idx(page, id)); await settle(page);
    const html = await page.evaluate(() => document.getElementById('labels').innerHTML.toLowerCase());
    assert.doesNotMatch(html, /#f0ac5f|#ee8fc6|rgb\(240, 172, 95\)|rgb\(238, 143, 198\)/, `${id} writes a side name in gold or pink`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone, a caption never wraps inside an equation', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const eqs = () => page.evaluate(() => { const lh = parseFloat(getComputedStyle(document.querySelector('#caption')).lineHeight); return [...document.querySelectorAll('#caption .cap > .eq')].map((s) => [s.textContent.replace(/\s+/g, ' '), Math.round(s.getBoundingClientRect().height / lh)]); });
  for (const [id, want] of [['sss-parallel', '∡1 = ∡2.'], ['pe-sas', 'DC = AB'], ['angles-half', '2∡A + 2∡B = 360°.'], ['your-turn', 'BC ∥ UI.']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    await page.waitForTimeout(150);
    const got = await eqs();
    assert.ok(got.some(([t]) => t === want), `${id} keeps “${want}” together: ${JSON.stringify(got)}`);
    for (const [t, n] of got) assert.equal(n, 1, `${id}: “${t}” wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every after-guess caption fits, one pick at a time, on a laptop and a phone; each pick gets its own explanation', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const o = await open(vp, '?mode=learn');
    const seen = new Set();
    let total = 0;
    for (const [id, ids] of Object.entries(OPTS)) for (const pk of ids) {
      await guessOn(vp, id, tapOpt(pk), o);
      const c = await text(o.page, '#caption');
      seen.add(c); total++;
      assert.ok((await lines(o.page, '#caption')) <= limit, `${id}/${pk} at ${vp.width}: ${c}`);
      const [cap] = await tinted(o.page);
      assert.ok(cap.length <= 3, `${id}/${pk} tints ${cap.join(' ')}`);
    }
    assert.equal(seen.size, total, 'every pick gets its own explanation');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('the frame of four sticks: AB = DC = 5.0 and AD = BC = 3.7; bending it keeps the lengths and opens Continue at 20°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sides-flex'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  let r = await rows(page);
  assert.deepEqual([r.AB, r.DC, r.AD, r.BC], ['5.0', '5.0', '3.7', '3.7']);
  assert.match(await bodyText(page), /corner A turned: 0° of 20°/);
  await dragWorld(page, [-1.6, 1.8], [-2.0, 2.0]);
  assert.equal(await nextLocked(page), true, 'a small bend is not enough');
  await dragWorld(page, [-2.0, 2.0], [-3.0, 2.4]);
  assert.match(await bodyText(page), /corner A turned: 20° of 20°/);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.deepEqual([r.AB, r.DC, r.AD, r.BC], ['5.0', '5.0', '3.7', '3.7']);
  assert.match(await capS(page), /^Theangleschange,butthedashedlinesstayparallelinpairs/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the diagonals: AE = EC = 3.6 and DE = EB = 2.5 stay equal halves while two dots move; Continue opens after two', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'diag-explore'));
  assert.equal(await settle(page), 'exploring');
  let r = await rows(page);
  assert.deepEqual([r.AE, r.EC, r.DE, r.EB], ['3.6', '3.6', '2.5', '2.5']);
  assert.match(await bodyText(page), /dots moved: 0 of 2/);
  await dragWorld(page, [-3, -1.6], [-3.6, -0.6]);
  assert.match(await bodyText(page), /dots moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2, -1.6], [2.8, -1.0]);
  assert.match(await bodyText(page), /dots moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.equal(r.AE, r.EC); assert.equal(r.DE, r.EB);
  assert.notEqual(r.AE, '3.6');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the four tests appear on cards, by name, with their statements; the converse sentences trade halves', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (const [id, s] of [['sides-test', 'Opposite Sides Test A quadrilateral is a parallelogram if both pairs of opposite sides are equal.'],
    ['pe-test', 'Parallel-and-Equal Test A quadrilateral is a parallelogram if two opposite sides are both parallel and equal.'],
    ['angles-test', 'Opposite Angles Test A quadrilateral is a parallelogram if both pairs of opposite angles are equal.'],
    ['diag-test', 'Diagonals Test A quadrilateral is a parallelogram if its diagonals bisect each other.']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.ok((await bodyText(page)).includes(s), `${id} shows ${s}`);
  }
  await goTo(page, await idx(page, 'converse')); await settle(page);
  const t = await readOrder(page);
  for (const s of ['Opposite Sides Test', 'Parallelogram Sides Property', 'If both pairs of opposite sides are equal, then the quadrilateral is a parallelogram', 'If the quadrilateral is a parallelogram, then both pairs of opposite sides are equal']) assert.ok(t.includes(s), `converse shows ${s}: ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the angle sum: ∡C and ∡D are swapped for their partners, then 2∡A + 2∡B = 360° and ∡A + ∡B = 180°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'angles-sub')); await settle(page);
  let l = await labelsText(page);
  for (const s of ['∡C=∡A,∡D=∡B', '∡A+∡B+∡A+∡B=360°']) assert.ok(l.includes(s), `angles-sub shows ${s}: ${l.join('|')}`);
  assert.ok(!l.includes('∡A+∡B+∡C+∡D=360°'), 'the sum was rewritten in place');
  await goTo(page, await idx(page, 'angles-half')); await settle(page);
  l = await labelsText(page);
  for (const s of ['2∡A+2∡B=360°', '∡A+∡B=180°']) assert.ok(l.includes(s), `angles-half shows ${s}: ${l.join('|')}`);
  await goTo(page, await idx(page, 'angles-parallel')); await settle(page);
  assert.ok(!(await labelsText(page)).includes('∡A+∡D=180°'), 'the second sum waits for its own step');
  await goTo(page, await idx(page, 'angles-swap')); await settle(page);
  l = await labelsText(page);
  for (const s of ['∡C=∡A,∡D=∡B', '∡A+∡B=180°', '∡A+∡D=180°']) assert.ok(l.includes(s), `angles-swap shows ${s}: ${l.join('|')}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting CI = BU gets its own explanation and a cross; the trapezoid then reads BU = CI = 4.9, BC = 3.6, UI = 2', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', tapOpt('other'));
  assert.match(await capS(o.page), /^Tempting:thenonepairisparallelandtheotherpairequal\.Butthatisn’tenough/);
  assert.ok(await hudHas(o.page, RED), 'a red cross marks the wrong pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', tapOpt('eq'));
  assert.match(await capS(o.page), /^Yes\.WithBC=UI,onepairofoppositesidesisbothparallelandequal:theParallel-and-EqualTest/);
  assert.ok(await hudHas(o.page, GREEN), 'a green check marks the right pick');
  await goTo(o.page, await idx(o.page, 'your-turn-why')); await settle(o.page);
  assert.match(await capS(o.page), /^HereBC∥UIandCI=BU,yetBUandCIcloseintowardeachother:BUICisatrapezoid/);
  const l = await labelsText(o.page);
  assert.equal(l.filter((s) => s === '4.9').length, 2, l.join('|'));
  assert.ok(l.includes('3.6') && l.includes('2'), l.join('|'));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('true or false: all four cards on True gets the reasons, not a list of misses; the false cards are then explained', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await goTo(o.page, await idx(o.page, 'tf-sort')); await settle(o.page);
  for (const c of ['c1', 'c2', 'c3', 'c4']) { await o.page.locator('[data-bin="true"]').click(); await o.page.waitForTimeout(250); void c; }
  await finishGuess(o.page);
  assert.match(await capS(o.page), /^Theblueoutlinesshowtheanswers\.EquilateralpassestheOppositeSidesTest,butnotthereverse/);
  await goTo(o.page, await idx(o.page, 'tf-why')); await settle(o.page);
  const l = await labelsText(o.page);
  assert.ok(l.includes('5') && l.includes('3.7'), l.join('|'));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('first-timer order: no confession, every new name defined where it appears, and no answer given before it is asked', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing earlier is taken back');
  for (const [id, word] of [['sides-test', '*Opposite Sides Test*'], ['converse', '*converse*'], ['pe-test', '*Parallel-and-Equal Test*'], ['angles-test', '*Opposite Angles Test*'], ['diag-test', '*Diagonals Test*'], ['tf-sort', '*Equilateral*'], ['plan', 'A floor plan shows a room from above']]) assert.ok(g[id].learn.includes(word), `${id} defines ${word}`);
  const upTo = (id) => JSON.stringify(IDS.slice(1, IDS.indexOf(id)).map((x) => g[x].learn));
  assert.doesNotMatch(upTo('sides-guess'), /Opposite Sides Test|enough/);
  assert.doesNotMatch(upTo('pe-guess'), /Parallel-and-Equal/);
  assert.doesNotMatch(upTo('angles-guess'), /Opposite Angles Test/);
  assert.doesNotMatch(upTo('diag-guess'), /Diagonals Test/);
  assert.doesNotMatch(upTo('your-turn'), /BC = UI/);
  // each proof opens with what we need and a question, before any construction
  for (const id of ['sss-need', 'pe-need', 'angles-need', 'diag-need']) assert.match(g[id].learn, /\?$/, `${id} ends with a question`);
  assert.match(g['sss-idea'].learn, /\?$/);
  for (const id of ['sides-guess', 'pe-guess', 'angles-guess', 'diag-guess', 'your-turn']) assert.match(g[id].learn, /Tap (Yes|one of the three)/, `${id} says what to tap`);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = IDS.indexOf('takeaway');
  assert.equal(IDS[i + 1], 'teaser');
  assert.equal(IDS[i - 1], 'resolve');
  assert.equal(i + 2, IDS.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['A quadrilateral is a parallelogram if:', 'both pairs of opposite sides are parallel (the definition),', 'both pairs of opposite sides are equal (Opposite Sides Test),', 'one pair of opposite sides is both parallel and equal (Parallel-and-Equal Test),', 'both pairs of opposite angles are equal (Opposite Angles Test), or', 'its diagonals bisect each other (Diagonals Test).', 'One parallel pair alone is not enough.']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the hook is resolved: the wall’s parallel edges are 5.2 and 2.8; the teaser names the next lesson', async () => {
  const o = await guessOn(PHONE, 'resolve-guess', tapOpt('sides'));
  assert.match(await capS(o.page), /^Thattestneedsbothpairsequal/);
  await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page);
  assert.match(await capS(o.page), /^Theedgesareparallel,buttherightoneisfarshorter/);
  const l = await labelsText(o.page);
  assert.ok(l.includes('5.2') && l.includes('2.8'), l.join('|'));
  await goTo(o.page, await idx(o.page, 'teaser')); await settle(o.page);
  assert.match(await capS(o.page), /^Next:apicturemadeonlyofgraysquares/);
  await o.ctx.close();
  const t = await open(LAPTOP, '?mode=teach');
  await goTo(t.page, await idx(t.page, 'teaser')); await settle(t.page);
  assert.equal(await text(t.page, '#direction'), 'Next: Rectangles, Rhombuses, Squares.');
  assert.deepEqual(o.errors, []);
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
});
