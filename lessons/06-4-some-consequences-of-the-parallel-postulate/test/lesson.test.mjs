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
const base = mkdtempSync(join(tmpdir(), 'ch6l4-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '06-4-some-consequences-of-the-parallel-postulate');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 42;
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
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// the TeX of every KaTeX label on the stage (in the page)
const labelTex = () => window.scene.mobs.filter((m) => m instanceof window.E.Label && !m.isText && m.scene).map((m) => String(m.content).replace(/\s+/g, ' ').trim());
async function keys(page, sel, key, n) {
  await page.locator(sel).first().focus();
  for (let i = 0; i < n; i++) await page.keyboard.press(key);
  await page.waitForTimeout(150);
}
// the explore: the white dot where m crosses a steps left with the arrow key (0.1 a press), from x = 0.746 to x = −0.746, where
// m stands upright (15 presses on either stage)
async function explore(page, id) {
  if (id !== 'turn-m') throw new Error(`no explore for ${id}`);
  await keys(page, '[data-slider="m"]', 'ArrowLeft', 15);
}
const OPT = { 'center-guess': ['d7', 'd172'], 'converse-trap': ['false', 'true'], 'which-rule': ['pp', 'prot'], 'alt-guess': ['vert', 'lp'], 'same-side-guess': ['supp', 'eq'], 'your-turn': ['x12', 'x23'], fraction: ['f48', 'f36'] };
async function answer(page, id, wrong) {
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
  assert.equal(beats[1].id, 'eratosthenes');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Some Consequences of the Parallel Postulate');
  assert.equal(await page.title(), 'Some Consequences of the Parallel Postulate');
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



test('the lesson\'s numbers: 7.5° is 1/48 of 360°, 48 × 500 = 24,000 miles; CHIN: x = 12 gives 73°, 107°, 75°, and 107 + 75 = 182', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => ({ parts: window.FIG.PARTS, around: window.FIG.AROUND, ang: window.FIG.chinAngles(window.FIG.chinX), chin: window.FIG.CHIN, x: window.FIG.chinX }));
  assert.equal(F.parts, 48); assert.equal(F.around, 24000); assert.equal(F.x, 12);
  assert.deepEqual(F.ang, { C: 73, H: 107, I: 75 });
  assert.equal(F.ang.C + F.ang.H, 180); assert.equal(F.ang.H + F.ang.I, 182);
  // the drawn figure has those angles
  const hd = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
  const r = (v) => Math.round(v * 1000) / 1000;
  const c = F.chin;
  assert.equal(r(hd(c.H, c.C)), 107); assert.equal(r(180 - hd(c.I, c.N)), 75); assert.equal(r(c.C[1]), 3); assert.equal(r(c.N[1]), 3);
  // the tempting answers of the your-turn: equal angles give 2/3; adding to 90 gives 6; x = 18 adds to 270
  assert.equal(r((1 + 1) / (9 - 6)), r(2 / 3)); assert.equal(15 * 6, 90); assert.equal(15 * 18, 270);
  // CH and NI meet far below HI
  assert.ok(c.far[1] < -100, `CH and NI meet at y = ${c.far[1]}`);
  // the corollary figure: ∠1..∠4 are 115, 115, 115, 65 (transversal at 65 degrees)
  const a = CH6.crossAngles(65, 0, 0);
  assert.deepEqual([a[1], a[5], a[4], a[6]], [115, 115, 115, 65]);
  // on screen
  await goTo(page, await idx(page, 'noon-alex')); await settle(page); await page.waitForTimeout(300);
  let t = await screen(page);
  assert.match(t, /7\.5\s*[°∘]/); assert.match(t, /500/); assert.match(t, /not to scale/);
  await goTo(page, await idx(page, 'chin-x')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /6x\s*\+\s*1/); assert.match(t, /9x\s*[−-]\s*1/); assert.match(t, /5\(x\s*\+\s*3\)/);
  await goTo(page, await idx(page, 'chin-angles')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  for (const s of [/73\s*[°∘]/, /107\s*[°∘]/, /75\s*[°∘]/]) assert.match(t, s);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /48\s*×\s*500\s*=\s*24,000/); assert.match(t, /about 25,000 miles/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting x = 2/3 gets its own explanation and a cross; x = 12 gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="x23"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /^That sets ∡C\s*=\s*∡H/);
  // the sum is shown, not only its result
  assert.match(t, /\(6x\s*\+\s*1\)\s*\+\s*\(9x\s*−\s*1\)\s*=\s*180, 15x\s*=\s*180, x\s*=\s*12/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await ctx.close();
  for (const [opt, re] of [['x6', /^That makes them add to 90°.*\(6x\s*\+\s*1\)\s*\+\s*\(9x\s*−\s*1\)/], ['x18', /^With x\s*=\s*18, \(6x\s*\+\s*1\)\s*\+\s*\(9x\s*−\s*1\)\s*=\s*15\s*×\s*18\s*=\s*270\s*[°∘]/], ['x12', /^x\s*=\s*12\. Side CH cuts the parallel sides CN and HI, so ∠C and ∠H are same-side interior: \(6x/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(b.page);
    assert.match(await text(b.page, '#caption'), re);
    await b.ctx.close();
  }
  // every one of the four explanations fits in three lines on a phone
  for (const opt of ['x12', 'x23', 'x6', 'x18']) {
    const b = await open(PHONE, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(b.page);
    assert.ok((await lines(b.page, '#caption')) <= 3, `${opt} on a phone: ${await text(b.page, '#caption')}`);
    await b.ctx.close();
  }
});

test('each wrong pick of the other guesses gets its own reason', async () => {
  const cases = [['center-guess', 'd82', /nothing here is a right angle/], ['center-guess', 'd172', /linear-pair partner/], ['converse-trap', 'true', /don’t even touch/],
    ['which-rule', 'prot', /is what let us draw ℓ₃/], ['which-rule', 'ext', /no triangle here/], ['alt-guess', 'lp', /A linear pair shares a vertex/],
    ['alt-guess', 'look', /Looks can’t prove it/], ['same-side-guess', 'eq', /Only if both were 90°/], ['same-side-guess', 'comp', /not 90°/],
    ['fraction', 'f36', /1\/36 of 360° is 10°/], ['fraction', 'f24', /1\/24 of 360° is 15°/], ['fraction', 'f75', /562\.5°/]];
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [id, opt, re] of cases) {
    await goTo(page, await idx(page, id)); await settle(page);
    await page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re, `${id} ${opt}`);
  }
  await ctx.close();
});

test('first-timer order: shown before named or asked; one confession; theorem names; new words defined', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('noon-alex', 'center-guess'); before('transversal-t', 'center-guess'); before('center-guess', 'confess'); before('converse', 'converse-trap');
  before('vertical', 'converse-trap'); before('setup-proof', 'which-rule'); before('draw-l3', 'which-rule'); before('which-rule', 'property');
  before('cor-setup', 'alt-guess'); before('alt-guess', 'alt-name'); before('same-side-guess', 'same-side-name'); before('perp-turn', 'perp-property');
  // the angle at the center is wanted before line t is drawn to reach it; the idea comes before ℓ₃ is drawn; the live figure
  // comes after both corollaries, before the perpendicular case is reasoned out
  before('parallel-rays', 'center-need'); before('center-need', 'center-idea'); before('center-idea', 'transversal-t'); before('suppose', 'l3-idea'); before('l3-idea', 'draw-l3');
  before('same-side-name', 'turn-m'); before('turn-m', 'perp-turn'); before('turn-m', 'tests-vs-properties');
  before('chin-setup', 'chin-x'); before('chin-x', 'your-turn'); before('your-turn', 'chin-angles'); before('to-scale', 'fraction'); before('fraction', 'resolve');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  const conf = ids.filter((id) => g[id].learn && g[id].learn.includes('I have to confess'));
  assert.deepEqual(conf, ['confess']);
  for (const s of ['Corresponding Angles Property', 'Alternate Interior Angles Property', 'Same-Side Interior Angles Property', 'Perpendicular to Parallels Property', 'Corresponding Angles Test', 'Parallel Postulate', 'Protractor Postulate']) assert.ok(all.includes(s), `names ${s}`);
  assert.match(g.converse.learn, /Recall: swapping a statement’s “if” and “then” parts gives its converse/); assert.match(g.vertical.learn, /\*vertical angles\*/); assert.match(g['alt-name'].learn, /\*corollary\*/);
  assert.match(g['setup-proof'].learn, /∡1 is the measure of ∠1/);
  // ∡ is not used in a caption before it is defined
  const first = ids.findIndex((id) => g[id].learn && g[id].learn.includes('∡'));
  assert.equal(ids[first], 'setup-proof');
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
  assert.match(t, /A converse needs its own proof/);
  assert.match(t, /Corresponding Angles Property/);
  assert.match(t, /Alternate Interior Angles Property/);
  assert.match(t, /Same-Side Interior Angles Property: same-side interior angles add to 180°/);
  assert.match(t, /Perpendicular to Parallels Property/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof\'s line ℓ₃ carries a gray note that it is only supposed, until the contradiction removes it', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    await goTo(page, await idx(page, 'l3-parallel')); await settle(page); await page.waitForTimeout(300);
    let t = await screen(page);
    assert.match(t, /is only supposed/); assert.match(t, /so it can’t be/); assert.match(t, /drawn exactly/);
    await goTo(page, await idx(page, 'conclude')); await settle(page); await page.waitForTimeout(300);
    t = await screen(page);
    assert.doesNotMatch(t, /drawn exactly/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('color-linked captions: at most three tinted quantities in a caption, never green or red, and the tints match the arcs', async () => {
  // a tinted quantity: a colored word or a colored piece of a formula; ∠1 and ∡1 count as one quantity
  const tinted = (page) => page.evaluate(() => {
    const c = document.getElementById('caption'), q = new Set(), colors = new Set();
    const add = (e) => { const k = e.textContent.replace(/[∠∡\s]/g, ''); if (k) q.add(k); colors.add(getComputedStyle(e).color); };
    // a tinted phrase is split into one span per word: words in a row with one color make one quantity ("500 miles")
    let run = null, prevW = null;
    const flush = () => { if (run) { const k = run.t.replace(/\s/g, ''); if (k) q.add(k.replace(/[∠∡]/g, '')); colors.add(run.c); } run = null; };
    c.querySelectorAll('span.tint').forEach((e) => {
      const w = e.closest('.w') || e, col = getComputedStyle(e).color;
      if (run && prevW && w.previousElementSibling === prevW && run.c === col) run.t += ' ' + e.textContent;
      else { flush(); run = { t: e.textContent, c: col }; }
      prevW = w;
    });
    flush();
    // KaTeX colors each glyph of a tinted formula on its own: colored glyphs of one formula with nothing between them make one
    // quantity
    let kRun = null, kPrev = null;
    const kFlush = () => { if (kRun) { const k = kRun.t.replace(/[∠∡\s]/g, ''); if (k) q.add(k); colors.add(kRun.c); } kRun = null; };
    c.querySelectorAll('.katex-html [style*="color"]').forEach((e) => {
      if (e.parentElement.closest('.katex-html [style*="color"]')) return;
      const col = getComputedStyle(e).color;
      let joined = false;
      if (kRun && kPrev && kRun.c === col && kPrev.closest('.katex') === e.closest('.katex')) {
        const r = document.createRange(); r.setStartAfter(kPrev); r.setEndBefore(e);
        joined = !r.toString().replace(/[\s\u200b]/g, '');
      }
      if (joined) kRun.t += e.textContent;
      else { kFlush(); kRun = { t: e.textContent, c: col }; }
      kPrev = e;
    });
    kFlush();
    return { q: [...q], colors: [...colors] };
  });
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const seen = {};
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    const m = await settle(page);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    const check = async (when) => {
      const t = await tinted(page);
      seen[`${id} ${when}`] = t;
      assert.ok(t.q.length <= 3, `${id} ${when}: ${t.q.length} tinted quantities (${t.q.join(', ')})`);
      for (const c of t.colors) assert.ok(!['rgb(131, 193, 103)', 'rgb(252, 98, 85)'].includes(c), `${id} ${when}: tinted ${c}`);
    };
    await check('before');
    if (m === 'asking') { await answer(page, id, false); await finishGuess(page); await check('after'); }
    else if (m === 'exploring') { await explore(page, id); await page.waitForTimeout(300); await check('after'); }
  }
  // spot checks: gold ∠1 at Alexandria; the teal 500 miles; pink ∠2 and ∠3 in the alternate-interior guess; periwinkle ∠C, ∠H
  assert.ok(seen['noon-alex before'].q.includes('1'));
  assert.ok(seen['two-cities before'].q.includes('500miles'));
  assert.deepEqual(seen['alt-guess before'].q.sort(), ['2', '3', 'm']);
  assert.ok(seen['your-turn after'].q.includes('C') && seen['your-turn after'].q.includes('H'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('moving equations: each rewritten row ends as the new equation (substitutions in the corollaries and the your-turn)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  // the TeX with its \\textcolor{..}{..} wrappers taken off (the rows color each angle as its arc), and the colors seen
  const uncolor = (x) => x.replace(/\\textcolor\{[^}]*\}\{([^{}]*)\}/g, '$1');
  const hudTex = async (page) => (await page.evaluate(labelTex)).map(uncolor);
  const after = async (id) => {
    await goTo(page, await idx(page, id));
    const m = await settle(page);
    if (m === 'asking') { await answer(page, id, false); await finishGuess(page); }
    await page.waitForTimeout(300);
    return hudTex(page);
  };
  let t = await after('alt-guess');
  assert.ok(t.includes('\\measuredangle 3 = \\measuredangle 2'), t.join(' | '));
  assert.ok(!t.includes('\\measuredangle 3 = \\measuredangle 1'), 'the vertical-angle row was rewritten');
  t = await after('same-side-guess');
  assert.ok(t.includes('\\measuredangle 3 + \\measuredangle 4 = 180^{\\circ}'), t.join(' | '));
  assert.ok(!t.includes('\\measuredangle 2 + \\measuredangle 4 = 180^{\\circ}'), 'the linear-pair row was rewritten');
  t = await after('perp-turn');
  assert.ok(t.includes('\\measuredangle 2 = 90^{\\circ}') && t.includes('\\measuredangle 1 = 90^{\\circ}'), t.join(' | '));
  // the rows color each angle as its arc: here ∠1 and ∠2 are gold
  const raw = await page.evaluate(labelTex);
  assert.ok(raw.some((x) => /^\\textcolor\{#[0-9a-fA-F]{6}\}\{\\measuredangle 2\} = 90\^\{\\circ\}$/.test(x)), raw.join(' | '));
  t = await after('your-turn');
  assert.ok(t.includes('(6x + 1) + (9x - 1) = 180'), t.join(' | '));
  assert.ok(!t.some((s) => s.includes('\\measuredangle C + \\measuredangle H')), 'the angle sum was rewritten into the expressions');
  // chin-angles: 12 goes into ∠C's expression, which ends as 73°; nothing of the substitution is left on screen
  t = await after('chin-angles');
  assert.ok(t.includes('73^{\\circ}') && t.includes('107^{\\circ}') && t.includes('75^{\\circ}'), t.join(' | '));
  assert.ok(!t.some((s) => s.includes('\\times 12') || s === 'x = 12'), t.join(' | '));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the live figure: as m tilts, ∡1 = ∡2 = ∡3 and ∡3 + ∡4 = 180° at every stop; upright, all four are 90°', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'turn-m')); assert.equal(await settle(page), 'exploring');
    assert.equal(await nextLocked(page), true, 'Continue waits for the drag');
    const read = async () => (await page.evaluate(labelTex)).join(' ').match(/measuredangle \d = [\d.]+/g)
      .map((x) => x.split(' = ')).reduce((o, [k, v]) => Object.assign(o, { [k.slice(-1)]: +v }), {});
    const seen = new Set();
    for (let k = 0; k < 15; k++) {
      const a = await read();
      seen.add(a[1]);
      assert.equal(a[1], a[2]); assert.equal(a[2], a[3]);
      assert.ok(Math.abs(a[3] + a[4] - 180) < 0.11, `∡3 + ∡4 = ${a[3] + a[4]}`);
      await keys(page, '[data-slider="m"]', 'ArrowLeft', 1);
    }
    assert.ok(seen.size >= 10, 'the measures change as m tilts');
    const a = await read();
    assert.deepEqual([a[1], a[2], a[3], a[4]], [90, 90, 90, 90]);
    assert.equal(await nextLocked(page), false, 'Continue unlocks with m upright');
    assert.match(await text(page, '#caption'), /At every tilt/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
