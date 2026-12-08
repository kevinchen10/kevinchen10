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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch7l5-')), '07-5-trapezoids'); // the quote is looked up by folder name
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
const IDS = ['quote', 'puzzle', 'remove-top', 'hook-guess', 'bases', 'legs', 'okay-guess', 'okay-legs', 'isosceles', 'family-guess', 'base-angles', 'base-guess', 'base-drag',
  'proof-need', 'proof-idea', 'proof-ce', 'proof-pgram', 'proof-iso', 'proof-corr', 'proof-top', 'proof-top-eq', 'angles-thm',
  'diag-guess', 'diag-need', 'diag-proof', 'diag-thm', 'bisect-guess', 'nice', 'nice-e', 'nice-guess',
  'your-turn', 'your-turn-solve', 'your-turn-x', 'your-turn-angles', 'your-turn-why', 'resolve', 'resolve-why', 'takeaway', 'teaser'];
const tapOpt = (id) => (p) => p.locator(`[data-opt="${id}"]`).click();
const tapPicks = (ids) => async (p) => { for (const id of ids) { await p.locator(`[data-pick="${id}"]`).click(); await p.waitForTimeout(150); } };
const hudHas = (page, color) => page.evaluate((c) => { const h = document.getElementById('hud').innerHTML.toLowerCase() + document.getElementById('world').innerHTML.toLowerCase(); return h.includes(c[0]) || h.includes(c[1]); }, color);
const rows = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [e.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop().replace(/∘/g, '°')]; })));
const RED = ['#fc6255', 'rgb(252, 98, 85)'], GREEN = ['#83c167', 'rgb(131, 193, 103)'];
const OPTS = { 'hook-guess': ['a', 'b', 'c'], 'base-guess': ['eq', 'gt', 'dep'], 'diag-guess': ['eq', 'gt', 'dep'], 'bisect-guess': ['yes', 'no', 'some'],
  'nice-guess': ['ni-ce', 'ic-en', 'both', 'neither'], 'your-turn': ['x18', 'x25', 'x72'] };
// tinted words in the caption and the direction, operators aside: at most three colored symbols in either
const tinted = (page) => page.evaluate(() => ['#caption', '#direction'].map((s) => [...document.querySelectorAll(`${s} .tint`)].map((e) => e.textContent).filter((t) => !/^[=+−∥≅⊥,.:;]+$/.test(t))));
const colorOf = (page, word) => page.evaluate((w) => { const e = [...document.querySelectorAll('#caption .tint')].find((x) => x.textContent === w); return e ? getComputedStyle(e).color : null; }, word);
const TEAL = 'rgb(92, 208, 179)', LAV = 'rgb(192, 140, 232)', VIOLET = 'rgb(140, 147, 245)';

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, N);
  assert.deepEqual(beats.map((b) => b.id), IDS);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(plain(b.g.learn).length <= 155, `${b.id} learn is ${plain(b.g.learn).length} characters`);
      assert.ok(plain(b.g.teach).length <= 55, `${b.id} teach is ${plain(b.g.teach).length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Trapezoids');
  assert.equal(await page.title(), 'Trapezoids');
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
    assert.doesNotMatch(t, /colour|grey|centre|metre|labelled|Kordemsky|Gardner/i, `beat ${i}`);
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

test('the captions color the angle pairs and the diagonal AC as the figure does, from the beat each is drawn in color', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'base-angles')); await settle(page);
  assert.equal(await colorOf(page, '∠A'), null, 'the arcs are still gray, so ∠A is white');
  await goTo(page, await idx(page, 'proof-need')); await settle(page);
  assert.equal(await colorOf(page, '∠A'), TEAL);
  await goTo(page, await idx(page, 'proof-top-eq')); await settle(page);
  assert.equal(await colorOf(page, '∡D'), LAV);
  await goTo(page, await idx(page, 'proof-iso')); await settle(page);
  assert.equal(await colorOf(page, '∡CEB'), TEAL);
  assert.equal(await colorOf(page, 'CE'), null, 'sides are drawn white, so their names stay white');
  for (const id of ['diag-guess', 'diag-proof']) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.ok([await colorOf(page, 'AC'), await colorOf(page, 'CA')].includes(VIOLET), `${id} tints the diagonal AC`);
  }
  // NICE's and BEST's arcs are white: ∡C and ∡B are not tinted there
  for (const id of ['nice', 'your-turn']) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.deepEqual((await tinted(page))[0], [], `${id} tints nothing`);
  }
  // the puzzle's 60° and 120° arcs are teal and lavender, and so are the numbers in the words
  await goTo(page, await idx(page, 'resolve-why')); await settle(page);
  assert.equal(await colorOf(page, '60°'), TEAL);
  assert.equal(await colorOf(page, '120°'), LAV);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every after-guess caption fits, one pick at a time, on a laptop and a phone; each pick gets its own explanation', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const o = await open(vp, '?mode=learn');
    const seen = new Set();
    let total = 0;
    const check = async (label) => {
      const c = await text(o.page, '#caption');
      seen.add(c); total++;
      assert.ok((await lines(o.page, '#caption')) <= limit, `${label} at ${vp.width}: ${c}`);
      const [cap] = await tinted(o.page);
      assert.ok(cap.length <= 3, `${label} tints ${cap.join(' ')}`);
    };
    for (const [id, ids] of Object.entries(OPTS)) for (const pk of ids) {
      if (id === 'hook-guess' && pk !== 'a') continue; // held: one saved caption for every pick
      await guessOn(vp, id, tapOpt(pk), o);
      await check(`${id}/${pk}`);
    }
    for (const pk of [['KA', 'YO'], ['OK', 'AY'], ['KA', 'AY']]) { await guessOn(vp, 'okay-guess', tapPicks(pk), o); await check(`okay-guess/${pk}`); }
    for (const a of ['quad', 'para', 'rect']) { await guessOn(vp, 'family-guess', (p) => p.locator(`[data-region-anchor="${a}"]`).click(), o); await check(`family-guess/${a}`); }
    assert.equal(seen.size, total, 'every pick gets its own explanation');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('OKAY: picking the bases explains them; the legs measure 3.8 and 3.3', async () => {
  let o = await guessOn(LAPTOP, 'okay-guess', tapPicks(['OK', 'AY']));
  assert.match(await capS(o.page), /^OKandYAaretheparallelpair,sothey’rethebases,eventilted/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'okay-guess', tapPicks(['YO', 'KA']));
  assert.match(await capS(o.page), /^Yes:KAandYO/);
  assert.ok(await hudHas(o.page, GREEN), 'a green check marks the right pair');
  await goTo(o.page, await idx(o.page, 'okay-legs')); await settle(o.page);
  const r = await rows(o.page);
  assert.deepEqual([r.KA, r.YO], ['3.8', '3.3']);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the isosceles trapezoid: base angles 66° and 114°; dragging D keeps both pairs equal; Continue opens after 1.0 of travel', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'base-drag'));
  assert.equal(await settle(page), 'exploring');
  let r = await rows(page);
  assert.deepEqual([r.A, r.B, r.D, r.C], ['66°', '66°', '114°', '114°']);
  assert.match(await bodyText(page), /D moved: 0\.0 of 1\.0/);
  await dragWorld(page, [-1.8, 1.6], [-1.6, 1.8]);
  assert.equal(await nextLocked(page), true, 'a small move is not enough');
  await dragWorld(page, [-1.6, 1.8], [-0.8, 2.4]);
  assert.match(await bodyText(page), /D moved: 1\.0 of 1\.0/);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.equal(r.A, r.B);
  assert.equal(r.D, r.C);
  assert.notEqual(r.A, '66°');
  assert.equal(Number(r.A.replace('°', '')) + Number(r.D.replace('°', '')), 180, 'the angles along a leg add to 180°');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: CE = DA, then CB flies in (CE = CB); ∡A flies in for ∡CEB (∡A = ∡B); then ∡D = ∡C', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'proof-pgram')); await settle(page);
  assert.ok((await labelsText(page)).includes('CE=DA'));
  await goTo(page, await idx(page, 'proof-iso')); await settle(page);
  let l = await labelsText(page);
  assert.ok(l.includes('CE=CB') && l.includes('∡CEB=∡B') && !l.includes('CE=DA'), l.join('|'));
  await goTo(page, await idx(page, 'proof-corr')); await settle(page);
  l = await labelsText(page);
  assert.ok(l.includes('∡CEB=∡A') && l.includes('∡A=∡B') && !l.includes('∡CEB=∡B'), l.join('|'));
  await goTo(page, await idx(page, 'proof-top-eq')); await settle(page);
  l = await labelsText(page);
  for (const s of ['∡D=∡C', '∡D+∡A=180°', '∡C+∡B=180°']) assert.ok(l.includes(s), `${s} in ${l.join('|')}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the theorems appear on cards, by name, with their statements', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (const [id, s] of [['angles-thm', 'Isosceles Trapezoid Angles Theorem The base angles of an isosceles trapezoid are equal.'],
    ['diag-thm', 'Isosceles Trapezoid Diagonals Theorem The diagonals of an isosceles trapezoid are equal.']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.ok((await bodyText(page)).includes(s), `${id} shows ${s}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the diagonals: AC = DB = 5.9, equal while the trapezoid changes shape; △DAB ≅ △CBA by S.A.S.', async () => {
  const o = await guessOn(LAPTOP, 'diag-guess', tapOpt('dep'));
  const r = await rows(o.page);
  assert.deepEqual([r.AC, r.DB], ['5.9', '5.9']);
  assert.match(await capS(o.page), /^Ineveryisoscelestrapezoid,AC=DB/);
  await goTo(o.page, await idx(o.page, 'diag-proof')); await settle(o.page);
  assert.ok((await labelsText(o.page)).join('|').includes('△DAB≅△CBA'));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('NICE: 93 + 84 + 96 + ∡E = 360 becomes 273 + ∡E = 360, then ∡E = 87°; NI ∥ CE', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'nice')); await settle(page);
  let l = await labelsText(page);
  assert.ok(l.includes('273°+∡E=360°'), l.join('|'));
  for (const s of ['93°', '84°', '96°']) assert.ok(l.includes(s), `${s} on an arc`);
  await goTo(page, await idx(page, 'nice-e')); await settle(page);
  l = await labelsText(page);
  assert.ok(l.includes('∡E=360°−273°=87°'), l.join('|'));
  assert.ok(l.includes('87°'));
  await ctx.close();
  const o = await guessOn(LAPTOP, 'nice-guess', tapOpt('both'));
  assert.match(await capS(o.page), /^Onlyonepair/);
  l = await labelsText(o.page);
  assert.ok(l.includes('∡I+∡C=84°+96°=180°') && l.includes('∡C+∡E=96°+87°=183°'), l.join('|'));
  assert.deepEqual(errors, []);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('your turn: the tempting x = 25 gets its own explanation and a cross; x = 18 a check; then the algebra and the four angles', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', tapOpt('x25'));
  assert.match(await capS(o.page), /^x=25makes∡B=∡S,asifoppositeangleswereequal/);
  assert.ok(await hudHas(o.page, RED), 'a red cross marks the wrong pick');
  await goTo(o.page, await idx(o.page, 'your-turn-why')); await settle(o.page);
  assert.match(await capS(o.page), /^x=25usedaparallelogram’srule,∡B=∡S\.BESTisn’taparallelogram,sotheruledoesn’tapply/);
  assert.match((await labelsText(o.page)).join('|'), /∡B=70°\S{1,3}56°=∡S/, 'KaTeX draws ≠ as a slashed =');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', tapOpt('x18'));
  assert.match(await capS(o.page), /^Yes,x=18/);
  assert.ok(await hudHas(o.page, GREEN), 'a green check marks the right pick');
  await goTo(o.page, await idx(o.page, 'your-turn-solve')); await settle(o.page);
  let l = await labelsText(o.page);
  for (const s of ['4(x+13)+7(x−10)=180', '4x+52+7x−70=180', '11x−18=180']) assert.ok(l.includes(s), `${s} in ${l.join('|')}`);
  assert.ok(!l.includes('∡E+∡S=180'), 'the expressions took the angles’ places');
  assert.ok(!l.includes('x=18'), 'x is found in the next beat');
  await goTo(o.page, await idx(o.page, 'your-turn-x')); await settle(o.page);
  l = await labelsText(o.page);
  for (const s of ['4x+52+7x−70=180', '11x=198', 'x=18']) assert.ok(l.includes(s), `${s} in ${l.join('|')}`);
  assert.ok(!l.includes('11x−18=180'), '11x − 18 = 180 became 11x = 198');
  await goTo(o.page, await idx(o.page, 'your-turn-angles')); await settle(o.page);
  l = await labelsText(o.page);
  assert.ok(l.includes('∡B=5(18−4)°=70°'), l.join('|'));
  for (const s of ['70°', '124°', '56°', '110°']) assert.ok(l.includes(s), `${s} on BEST: ${l.join('|')}`);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the numbers behind the figures: x = 18 gives 70°, 124°, 56°, 110°; x = 25 and x = 72 are the traps', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const v = await page.evaluate(() => {
    const W = window.FIG.W, f = W.BEST_EXPR;
    // interior angles of a convex polygon, in degrees
    const ang = (pts) => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
      const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]];
      return Math.round(Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) * 180 / Math.PI); });
    return { x18: [f.B(18), f.E(18), f.S(18)], x25: [f.B(25), f.S(25)], x72: [f.B(72), f.E(72)], drawn: ang(['B', 'E', 'S', 'T'].map((k) => W.BEST[k])),
      nice: ang(['N', 'I', 'C', 'E'].map((k) => W.NICE[k])), iso: Math.round(W.ISO_ANGLE * 10) / 10, diag: Math.round(W.ISO_DIAG * 100) / 100,
      okay: [W.OKAY_LEGS.KA, W.OKAY_LEGS.YO].map((x) => Math.round(x * 10) / 10),
      pieces: Object.values(W.PIECES).map((p) => Math.round(window.FIG.area(p) * 1000) / 1000), whole: Math.round(window.FIG.area(Object.values(W.TRAP)) * 1000) / 1000 };
  });
  assert.deepEqual(v.x18, [70, 124, 56]);
  assert.deepEqual(v.x25, [105, 105]);
  assert.deepEqual(v.x72, [340, 340]);
  assert.deepEqual(v.drawn, [70, 124, 56, 110]);
  assert.deepEqual(v.nice, [93, 84, 96, 87]);
  assert.equal(v.iso, 66.4);
  assert.equal(v.diag, 5.94);
  assert.deepEqual(v.okay, [3.8, 3.3]);
  assert.ok(Math.abs(v.pieces.reduce((a, b) => a + b, 0) - v.whole) < 0.005, 'the four pieces fill the trapezoid');
  assert.ok(v.pieces.every((a) => a === v.pieces[0]), 'the four pieces have the same area');
  await ctx.close();
});

// the screen boxes of the HUD and figure labels whose text matches one of `res`
const boxesOf = (page, res) => page.evaluate((srcs) => {
  const rs = srcs.map((x) => new RegExp(x));
  return [...document.querySelectorAll('.lbl')].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).opacity !== '0').map((e) => {
    const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
    const t = c.textContent.replace(/\s/g, '').replace(/∘/g, '°'), k = e.querySelector('.katex-html') || e, r = k.getBoundingClientRect();
    return { t, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
  }).filter((b) => rs.some((re) => re.test(b.t)));
}, res.map((r) => r.source));
const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

test('BEST: the three expressions never overlap, in teaching mode on a 360 px phone and on a laptop', async () => {
  for (const vp of [PHONE, LAPTOP]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    // on a laptop the corner expressions leave the figure once they are in the equation (your-turn-solve)
    for (const id of vp === PHONE ? ['your-turn', 'your-turn-solve', 'your-turn-x'] : ['your-turn']) {
      await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
      const b = await boxesOf(page, [/^(∡B=)?5\(x−4\)°$/, /^(∡E=)?4\(x\+13\)°$/, /^(∡S=)?7\(x−10\)°$/]);
      assert.equal(b.length, 3, `${id} at ${vp.width}: three expressions, got ${b.map((x) => x.t).join('|')}`);
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.equal(overlap(b[i], b[j]), 0, `${id} at ${vp.width}: ${b[i].t} overlaps ${b[j].t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the diagonals never bisect each other: in each shape the trapezoid passes through, the pieces differ', async () => {
  const o = await guessOn(LAPTOP, 'bisect-guess', tapOpt('no'));
  const v = await o.page.evaluate(() => {
    const W = window.FIG.W, meet = window.CH7.meet, d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    return [...W.BISECT_MORPH, { D: W.ISO.D, C: W.ISO.C }].map((s) => {
      const A = W.ISO.A, B = W.ISO.B, X = meet(A, s.C, B, s.D);
      return { AX: d(A, X), XC: d(X, s.C), BX: d(B, X), XD: d(X, s.D), legs: [d(A, s.D), d(B, s.C)], par: Math.abs(s.D[1] - s.C[1]) };
    });
  });
  for (const s of v) {
    assert.ok(s.par < 1e-9, 'the bases stay parallel');
    assert.ok(Math.abs(s.AX - s.XC) > 0.5 && Math.abs(s.BX - s.XD) > 0.5, JSON.stringify(s));
  }
  assert.ok(Math.abs(v[0].legs[0] - v[0].legs[1]) > 0.3, 'the first shape is not isosceles');
  // the crossing is named; the morph ends where it began, and the Diagonals Test card follows
  assert.ok((await bodyText(o.page)).includes('Diagonals Test'));
  assert.ok((await labelsText(o.page)).includes('X'), 'the crossing is named X');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('trapezoids sit outside the parallelograms; a wrong spot gets its own explanation', async () => {
  let o = await guessOn(LAPTOP, 'family-guess', (p) => p.locator('[data-region-anchor="para"]').click());
  assert.match(await capS(o.page), /^Aparallelogramneedstwoparallelpairs/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'family-guess', (p) => p.locator('[data-region-anchor="quad"]').click());
  assert.match(await capS(o.page), /^Yes:insidethebox,outsidetheparallelograms/);
  assert.ok((await bodyText(o.page)).includes('Trapezoids'));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the hook is held, then resolved: a wrong pick is answered in blue, then the four pieces fit', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await goTo(o.page, await idx(o.page, 'hook-guess')); await settle(o.page);
  await o.page.locator('[data-opt="c"]').click();
  await finishGuess(o.page);
  assert.match(await capS(o.page), /^Saved:we’llcheckyourpickattheend/);
  await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page);
  assert.match(await capS(o.page), /^Theanswer:foursmallertrapezoids/);
  assert.ok(await o.page.evaluate(() => [...document.querySelectorAll('[data-opt="c"]')].length === 1), 'the boxes are back with the pick');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
  // every pick's resolve caption fits on the narrowest phone
  for (const pk of ['a', 'b', 'c']) {
    const q = await open(PHONE, '?mode=learn');
    await goTo(q.page, await idx(q.page, 'hook-guess')); await settle(q.page);
    await q.page.locator(`[data-opt="${pk}"]`).click();
    await finishGuess(q.page);
    await goTo(q.page, await idx(q.page, 'resolve')); await settle(q.page); await q.page.waitForTimeout(150);
    assert.ok((await lines(q.page, '#caption')) <= 3, `resolve after ${pk}: ${await text(q.page, '#caption')}`);
    assert.deepEqual(q.errors, []);
    await q.ctx.close();
  }
});

test('first-timer order: no confession, every new name defined where it appears, and no answer given before it is asked', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing earlier is taken back');
  for (const [id, word] of [['bases', '*bases*'], ['legs', '*legs*'], ['isosceles', '*isosceles*'], ['base-angles', '*base angles*'],
    ['angles-thm', '*Isosceles Trapezoid Angles Theorem*'], ['diag-thm', '*Isosceles Trapezoid Diagonals Theorem*']]) assert.ok(g[id].learn.includes(word), `${id} defines ${word}`);
  const upTo = (id) => JSON.stringify(IDS.slice(1, IDS.indexOf(id)).map((x) => g[x].learn));
  assert.doesNotMatch(upTo('hook-guess'), /smaller trapezoid|half-size/i);
  assert.doesNotMatch(upTo('okay-guess'), /KA and YO/);
  assert.doesNotMatch(upTo('base-guess'), /∡A = ∡B|base angles .* equal/);
  assert.doesNotMatch(upTo('diag-guess'), /AC = DB|DB = AC|diagonals .* equal/);
  assert.doesNotMatch(upTo('bisect-guess'), /never bisect/);
  assert.doesNotMatch(upTo('nice-guess'), /NI ∥ CE/);
  assert.doesNotMatch(upTo('your-turn'), /x = 18/);
  // the proof opens with what we need and an idea posed as a question, before the construction
  assert.ok(IDS.indexOf('proof-need') < IDS.indexOf('proof-idea') && IDS.indexOf('proof-idea') < IDS.indexOf('proof-ce'));
  for (const id of ['proof-idea', 'diag-need']) assert.match(g[id].learn, /\?$/, `${id} ends with a question`);
  for (const id of ['hook-guess', 'okay-guess', 'base-guess', 'diag-guess', 'bisect-guess', 'family-guess', 'nice-guess', 'your-turn']) assert.match(g[id].learn, /[Tt]ap /, `${id} says what to tap`);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = IDS.indexOf('takeaway');
  assert.equal(IDS[i + 1], 'teaser');
  assert.equal(IDS[i - 1], 'resolve-why');
  assert.equal(i + 2, IDS.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['two parallel sides are its bases', 'legs are equal is isosceles', 'The base angles of an isosceles trapezoid are equal', 'Its diagonals are equal',
    'a trapezoid is never a parallelogram']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the teaser names the next lesson', async () => {
  const o = await open(PHONE, '?mode=learn');
  await goTo(o.page, await idx(o.page, 'teaser')); await settle(o.page);
  assert.match(await capS(o.page), /^Next:youwanttoseeallofyourselfinawallmirror/);
  await o.ctx.close();
  const t = await open(LAPTOP, '?mode=teach');
  await goTo(t.page, await idx(t.page, 'teaser')); await settle(t.page);
  assert.equal(await text(t.page, '#direction'), 'Next: midsegments.');
  assert.deepEqual(o.errors, []);
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
});
