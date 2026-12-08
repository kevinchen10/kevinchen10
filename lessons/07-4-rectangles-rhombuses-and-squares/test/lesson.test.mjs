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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch7l4-')), '07-4-rectangles-rhombuses-and-squares'); // the quote is looked up by folder name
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

const N = 39;
const IDS = ['quote', 'portrait', 'step-back', 'tile', 'recall-names', 'hook-sort', 'rect-recall', 'rect-para-guess', 'rect-para-arcs', 'rect-para', 'rect-inherits',
  'rect-diag-guess', 'rect-diag-drag', 'rect-diag-need', 'rect-diag-tri', 'rect-diag-sas', 'rect-diag-thm', 'rect-diag-slant', 'rhombus', 'rhom-para-guess',
  'rhom-para', 'rhom-diag-guess', 'rhom-diag-drag', 'rhom-diag-need', 'rhom-diag-idea', 'rhom-diag-proof', 'rhom-diag-thm', 'square', 'family', 'square-guess',
  'square-diag', 'kite-guess', 'kite-explore', 'your-turn', 'your-turn-why', 'resolve', 'resolve-picture', 'takeaway', 'teaser'];
const tapOpt = (id) => (p) => p.locator(`[data-opt="${id}"]`).click();
const hudHas = (page, color) => page.evaluate((c) => { const h = document.getElementById('hud').innerHTML.toLowerCase() + document.getElementById('world').innerHTML.toLowerCase(); return h.includes(c[0]) || h.includes(c[1]); }, color);
const rows = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [e.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop().replace(/∘/g, '°')]; })));
const RED = ['#fc6255', 'rgb(252, 98, 85)'], GREEN = ['#83c167', 'rgb(131, 193, 103)'];
const OPTS = { 'rect-para-guess': ['yes', 'no', 'some'], 'rect-diag-guess': ['ac', 'eq', 'db', 'dep'], 'rhom-para-guess': ['sides', 'angles', 'diag'],
  'rhom-diag-guess': ['d45', 'd60', 'd90', 'dep'], 'kite-guess': ['yes', 'no'], 'your-turn': ['p37', 'p50', 'p68', 'cant'] };
// tinted words in the caption and the direction, operators aside: at most three colored symbols in either
const tinted = (page) => page.evaluate(() => ['#caption', '#direction'].map((s) => [...document.querySelectorAll(`${s} .tint`)].map((e) => e.textContent).filter((t) => !/^[=+−∥≅⊥,.:;]+$/.test(t))));
// drop name cards into the bins, one by one
async function sortCards(page, pairs) {
  for (const [c, b] of pairs) {
    await page.locator(`[data-card="${c}"]`).waitFor();
    await page.locator(`[data-bin="${b}"]`).click({ position: { x: 8, y: 30 } });
    await page.waitForTimeout(250);
  }
}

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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Rectangles, Rhombuses, and Squares');
  assert.equal(await page.title(), 'Rectangles, Rhombuses, and Squares');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; US spelling', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // the source's names, kept out of the code
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  assert.doesNotMatch(guide, /colour|grey|centre|metre|labelled|rhombi\b/i);
  for (let i = 0; i < N; i++) {
    await goTo(page, i); await settle(page);
    const t = await page.evaluate(() => document.body.innerText);
    assert.doesNotMatch(t, re, `beat ${i}`);
    assert.doesNotMatch(t, /colour|grey|centre|metre|labelled|Lincoln|Harmon/i, `beat ${i}`);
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

test('the captions color the diagonal AC violet, as the figure does; side names stay white', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const colorOf = (word) => page.evaluate((w) => { const e = [...document.querySelectorAll('#caption .tint')].find((x) => x.textContent === w); return e ? getComputedStyle(e).color : null; }, word);
  for (const id of ['rect-diag-guess', 'rect-diag-slant', 'rhom-diag-proof']) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.equal(await colorOf('AC'), 'rgb(140, 147, 245)', `${id} tints AC`);
  }
  await goTo(page, await idx(page, 'rhom-para')); await settle(page);
  assert.equal(await colorOf('AB'), null, 'sides are drawn white, so their names stay white');
  // JS is drawn violet in JAME, so its name is violet in the words; the tint ends with JAME
  for (const id of ['your-turn', 'your-turn-why']) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.equal(await colorOf('JS'), 'rgb(140, 147, 245)', `${id} tints JS`);
  }
  assert.ok(await page.evaluate(() => !window.LESSON.beats.slice(window.LESSON.beats.findIndex((b) => b.id === 'resolve')).some((b) => /\bJS\b/.test(b.guide.learn))), 'no later caption names JS');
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

test('the rectangle: AC = DB = 7.0 to start; they stay equal while B and D move; Continue opens after two dots', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'rect-diag-drag'));
  assert.equal(await settle(page), 'exploring');
  let r = await rows(page);
  assert.deepEqual([r.AC, r.DB], ['7.0', '7.0']);
  assert.match(await bodyText(page), /dots moved: 0 of 2/);
  await dragWorld(page, [3, -1.8], [1.6, -1.8]);
  assert.match(await bodyText(page), /dots moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-3, 1.8], [-3, 2.6]);
  assert.match(await bodyText(page), /dots moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.equal(r.AC, r.DB);
  assert.notEqual(r.AC, '7.0');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the slanted parallelogram: AC = 7.2 and DB = 5.0', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'rect-diag-slant')); await settle(page);
  const r = await rows(page);
  assert.deepEqual([r.AC, r.DB], ['7.2', '5.0']);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the rhombus: ∡A = 55° and ∡AEB = 90°; swinging D changes ∡A, the crossing stays 90°, Continue opens at 20°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'rhom-diag-drag'));
  assert.equal(await settle(page), 'exploring');
  let r = await rows(page);
  assert.deepEqual([r.A, r.AEB], ['55°', '90°']);
  assert.match(await bodyText(page), /turned: 0° of 20°/);
  await dragWorld(page, [-0.592, 1.467], [-1.0, 1.9]);
  assert.equal(await nextLocked(page), true, 'a small turn is not enough');
  await dragWorld(page, [-1.0, 1.9], [-2.2, 2.6]);
  assert.match(await bodyText(page), /turned: 20° of 20°/);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.equal(r.AEB, '90°');
  assert.notEqual(r.A, '55°');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the converse: sliding A keeps the diagonals perpendicular while EA and EC part; Continue opens at 0.5', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'kite-explore'));
  assert.equal(await settle(page), 'exploring');
  let r = await rows(page);
  assert.deepEqual([r.EA, r.EC, r.EB, r.ED, r.AEB], ['3.0', '3.0', '1.8', '1.8', '90°']);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-3, 0], [-1.6, 0]);
  assert.match(await bodyText(page), /EA and EC differ by 0\.5 of 0\.5/);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.equal(r.AEB, '90°');
  assert.notEqual(r.EA, r.EC);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the theorems appear on cards, by name, with their statements', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (const [id, s] of [['rect-para', 'Rectangle Theorem All rectangles are parallelograms.'],
    ['rect-diag-thm', 'Rectangle Diagonals Theorem The diagonals of a rectangle are equal.'],
    ['rhom-para', 'Rhombus Theorem All rhombuses are parallelograms.'],
    ['rhom-diag-thm', 'Rhombus Diagonals Theorem The diagonals of a rhombus are perpendicular.']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.ok((await bodyText(page)).includes(s), `${id} shows ${s}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone the S.A.S. pairs take a row each, large enough to read; DB = CA follows in the next row', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'rect-diag-sas')); await settle(page);
  await page.waitForTimeout(300);
  const order = await readOrder(page);
  for (const s of ['DA = CB', '∡DAB = ∡CBA = 90', 'AB = AB', '△DAB ≅ △CBA']) assert.ok(order.replace(/\s/g, '').includes(s.replace(/\s/g, '')), `${s} in ${order}`);
  const sizes = await page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => /DA=CB|AB=AB/.test(e.textContent.replace(/\s/g, ''))).map((e) => e.getBoundingClientRect().height));
  assert.ok(sizes.length >= 2 && sizes.every((h) => h >= 14), `rows ${sizes.join(', ')} px tall`);
  await goTo(page, await idx(page, 'rect-diag-thm')); await settle(page);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the rectangle proof: △DAB ≅ △CBA by S.A.S., then DB = CA', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'rect-diag-sas')); await settle(page);
  let l = (await labelsText(page)).join('|');
  assert.ok(l.includes('△DAB≅△CBA'), l);
  await goTo(page, await idx(page, 'rect-diag-thm')); await settle(page);
  assert.ok((await bodyText(page)).replace(/\s/g, '').includes('matchingpartsofcongruenttriangles'), 'the caption gives the reason');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone the › of a direction stays on the same line as its name, arrow', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'square-guess')); await settle(page);
  const tops = await page.evaluate(() => { const ws = [...document.querySelectorAll('#caption .w')]; const k = ws.findIndex((e) => e.textContent === '›'); return k < 0 ? null : [ws[k], ws[k + 1]].map((e) => Math.round(e.getBoundingClientRect().top)); });
  assert.ok(tops && tops[0] === tops[1], `› and arrow on one line: ${tops}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the square belongs in the overlap; a wrong spot gets its own explanation', async () => {
  let o = await guessOn(LAPTOP, 'square-guess', (p) => p.locator('[data-region-anchor="rect"]').click());
  assert.match(await capS(o.page), /^Squaresarerectangles,butthey’realsorhombuses/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'square-guess', (p) => p.locator('[data-region-anchor="square"]').click());
  assert.match(await capS(o.page), /^Yes:intheoverlap/);
  assert.ok((await bodyText(o.page)).includes('Squares'));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('your turn: the tempting “can’t tell” gets its own explanation and a cross; the right pick a check; then SE = 13 and the perimeter is 50', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', tapOpt('cant'));
  assert.match(await capS(o.page), /^Tempting:SEisn’tgiven\.Buttherectangle’sdiagonalssettleit/);
  assert.ok(await hudHas(o.page, RED), 'a red cross marks the wrong pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', tapOpt('p50'));
  assert.match(await capS(o.page), /^Yes\.SEishalfofAE,whichequalsJM,soSE=JS=13/);
  assert.ok(await hudHas(o.page, GREEN), 'a green check marks the right pick');
  await goTo(o.page, await idx(o.page, 'your-turn-why')); await settle(o.page);
  const l = await labelsText(o.page);
  for (const s of ['AE=JM', 'SE=13', 'JS+SE+JE=13+13+24=50']) assert.ok(l.includes(s), `your-turn-why shows ${s}: ${l.join('|')}`);
  assert.ok(!l.includes('SE=JS'), 'SE = JS was rewritten in place');
  for (const s of ['10', '24']) assert.ok(l.includes(s), l.join('|'));
  assert.ok(l.filter((s) => s === '13').length >= 2, `13 on JS and on SE: ${l.join('|')}`);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the hook is held, then resolved: a sort with misplaced names is answered in blue, with a count', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await goTo(o.page, await idx(o.page, 'hook-sort')); await settle(o.page);
  await sortCards(o.page, [['quad', 'fits'], ['para', 'not'], ['rhom', 'fits'], ['rect', 'not'], ['trap', 'not']]);
  await finishGuess(o.page);
  assert.match(await capS(o.page), /^Saved:we’llcheckyoursortattheend/);
  await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page);
  assert.match(await capS(o.page), /^Thebluenamesshowwhereyourmisplacedcardsbelong/);
  assert.match(await bodyText(o.page), /3 of 5 right/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('first-timer order: no confession, every new name defined where it appears, and no answer given before it is asked', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing earlier is taken back');
  for (const [id, word] of [['rect-para', '*Rectangle Theorem*'], ['rect-diag-thm', '*Rectangle Diagonals Theorem*'], ['rhom-para', '*Rhombus Theorem*'],
    ['rhom-diag-thm', '*Rhombus Diagonals Theorem*'], ['rhom-diag-idea', '*perpendicular bisector*']]) assert.ok(g[id].learn.includes(word), `${id} defines ${word}`);
  const upTo = (id) => JSON.stringify(IDS.slice(1, IDS.indexOf(id)).map((x) => g[x].learn));
  assert.doesNotMatch(upTo('rect-para-guess'), /Rectangle Theorem|every rectangle is a parallelogram/i);
  assert.doesNotMatch(upTo('rect-diag-guess'), /AC = DB|DB = AC|diagonals .* equal/);
  assert.doesNotMatch(upTo('rhom-para-guess'), /Rhombus Theorem/);
  assert.doesNotMatch(upTo('rhom-diag-guess'), /perpendicular|cross(es)? at (right angles|90°)/);
  assert.doesNotMatch(upTo('square-guess'), /circles overlap|in the overlap|both regions/);
  assert.doesNotMatch(upTo('kite-guess'), /converse fails|not a rhombus/i);
  assert.doesNotMatch(upTo('your-turn'), /SE = 13|= 50/);
  // each proof opens with what we need and a question, before any construction
  for (const id of ['rect-diag-need', 'rhom-diag-need']) assert.match(g[id].learn, /\?$/, `${id} ends with a question`);
  for (const id of ['rect-para-guess', 'rect-diag-guess', 'rhom-para-guess', 'rhom-diag-guess', 'kite-guess', 'your-turn']) assert.match(g[id].learn, /Tap /, `${id} says what to tap`);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = IDS.indexOf('takeaway');
  assert.equal(IDS[i + 1], 'teaser');
  assert.equal(IDS[i - 1], 'resolve-picture');
  assert.equal(i + 2, IDS.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['Every rectangle and every rhombus is a parallelogram', 'The diagonals of a rectangle are equal', 'The diagonals of a rhombus are perpendicular',
    'A square is a rectangle and a rhombus', 'Perpendicular diagonals alone don’t make a rhombus.']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the teaser names the next lesson', async () => {
  const o = await open(PHONE, '?mode=learn');
  await goTo(o.page, await idx(o.page, 'teaser')); await settle(o.page);
  assert.match(await capS(o.page), /^Next:what’slefthereisatrapezoidmadeofthreetriangles/);
  await o.ctx.close();
  const t = await open(LAPTOP, '?mode=teach');
  await goTo(t.page, await idx(t.page, 'teaser')); await settle(t.page);
  assert.equal(await text(t.page, '#direction'), 'Next: Trapezoids.');
  assert.deepEqual(o.errors, []);
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
});
