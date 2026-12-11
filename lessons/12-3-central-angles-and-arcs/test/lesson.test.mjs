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
// the quote is looked up by folder name; "../shared/src/ch6.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch12l3-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '12-3-central-angles-and-arcs');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 37;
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
const RAD = Math.PI / 180;
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
// a handle on circle O walks from one angle to the next
async function walk(page, from, degs) { let d = from; for (const t of degs) { await dragWorld(page, polar([0, 0], 3, d), polar([0, 0], 3, t)); d = t; } }
async function explore(page, id) {
  if (id === 'drag-arc') return walk(page, 150, [90, 180, 60]);
  if (id === 'drag-c') return walk(page, 70, [110, 45, 130]);
  if (id === 'rainbow-drag') { let y = -1.8; for (const t of [-0.9, -2.7, -0.4]) { await dragWorld(page, [0, y], [0, t]); y = t; } return; }
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'rainbow-guess': ['less', 'more'], 'major-guess': ['m240', 'm120'], 'chords-guess': ['same', 'diff'], 'arcs-guess': ['sas', 'sss'], 'your-turn': ['equal', 're'] };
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
  assert.equal(beats[1].id, 'rainbow');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Central Angles and Arcs');
  assert.equal(await page.title(), 'Central Angles and Arcs');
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
          if (wrong) continue;
          await explore(page, id);
          await page.waitForTimeout(300);
          if (await nextLocked(page)) await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true', null, { timeout: 10000 }).catch(() => {});
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['major-guess', 'm120', /^The violet arc is clearly the bigger one\./], ['major-guess', 'm180', /^180° is half a circle, and this arc is more than half\./],
    ['chords-guess', 'diff', /^Where the chords sit doesn’t matter/], ['chords-guess', 'never', /^They are equal, in fact\./],
    ['arcs-guess', 'sss', /^S\.S\.S\. would need AB = CD, which is what we want to prove\./], ['arcs-guess', 'hl', /^HL needs right triangles/],
    ['your-turn', 're', /^Chord RE is longer, 6 to 4\./], ['your-turn', 'ul', /^Arc UL looks smaller on the page\./],
    ['rainbow-guess', 'half', /^Half shows only while the center is on the horizon\./, 'rainbow-resolve'],
    ['rainbow-guess', 'more', /^More than half would need the center above the horizon\./, 'rainbow-resolve']];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re, judged] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      // the hook's guess is held: it is judged near the end, in rainbow-resolve
      if (judged) { await goTo(page, await idx(page, judged)); await settle(page); await page.waitForTimeout(200); }
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting "arc RE is larger" gets its own explanation and a red cross; "equal" gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="re"]').click();
  await finishGuess(page);
  assert.equal(await text(page, '#caption'), 'Chord RE is longer, 6 to 4. But degree measure comes from the central angle, and both arcs share one. Here’s why.');
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  // the explanation two beats on names both chord lengths and the part of the circle each arc is
  await goTo(page, await idx(page, 'your-turn-length')); await settle(page);
  assert.match(await text(page, '#caption'), /UL = BU = 4 and RE = BR = 4 \+ 2 = 6.*one sixth of its circle: 60° of 360°/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="equal"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes: both arcs measure 60°/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers: 120° and 240°, a 120° rainbow at depth 1.8, chords of 60° arcs, BU = 4, UR = 2, UL = 4, RE = 6', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => {
    const F = window.FIG, W = F.W, Y = W.YT;
    const pU = F.polar(Y.B, Y.R1, Y.U), pL = F.polar(Y.B, Y.R1, Y.L), pR = F.polar(Y.B, Y.R2, Y.U), pE = F.polar(Y.B, Y.R2, Y.L);
    return {
      ab: F.ccw(W.CIRC.A, W.CIRC.B), acb: 360 - F.ccw(W.CIRC.A, W.CIRC.B), semi: F.ccw(W.CIRC.A, W.CIRC.SEMI),
      vis: F.visible(W.BOW.DEEP, W.BOW.RADII[0]), hid: F.hidden(W.BOW.DEEP, W.BOW.RADII[0]), flat: F.visible(0, 3.6),
      chAB: F.ccw(W.CH.A, W.CH.B), chCD: F.ccw(W.CH.C, W.CH.D), lenAB: F.chord(3, F.ccw(W.CH.A, W.CH.B)),
      acOpp: F.ccw(W.CH.A, W.CH.C), bdOpp: F.ccw(W.CH.B, W.CH.D),
      BU: F.dist(Y.B, pU) * Y.SCALE, UR: F.dist(pU, pR) * Y.SCALE, UL: F.dist(pU, pL) * Y.SCALE, RE: F.dist(pR, pE) * Y.SCALE,
      arcUL: F.ccw(Y.U, Y.L),
    };
  });
  const r = (v, d = 6) => Math.round(v * 10 ** d) / 10 ** d;
  assert.equal(F.ab, 120); assert.equal(F.acb, 240); assert.equal(F.semi, 180);
  assert.equal(r(F.vis), 120); assert.equal(r(F.hid), 240); assert.equal(r(F.flat), 180);
  assert.equal(F.chAB, 60); assert.equal(F.chCD, 60); assert.equal(r(F.lenAB), 3);
  // the chords are not a half-turn of each other: ∠AOB and ∠COD must not be vertical angles
  assert.notEqual(F.acOpp, 180); assert.notEqual(F.bdOpp, 180);
  assert.equal(r(F.BU), 4); assert.equal(r(F.UR), 2); assert.equal(r(F.UL), 4); assert.equal(r(F.RE), 6); assert.equal(F.arcUL, 60);
  // on screen: the measures and the rewrites
  await goTo(page, await idx(page, 'major-tmt')); await settle(page); await page.waitForTimeout(300);
  let t = await screen(page);
  assert.match(t, /360\s*[°∘]\s*[−-]\s*120\s*[°∘]\s*=\s*240\s*[°∘]/);
  await goTo(page, await idx(page, 'your-turn')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /\b4\b/); assert.match(t, /\b2\b/);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /UL\s*=\s*m\s*RE\s*=\s*60\s*[°∘]/);
  await goTo(page, await idx(page, 'your-turn-length')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /RE\s*=\s*BR\s*=\s*4\s*\+\s*2\s*=\s*6/);
  // the Equal Arcs proof is written out: the arcs turn into the angles, then S.A.S. and the chords
  await goTo(page, await idx(page, 'arcs-sas')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /AOB\s*=\s*∡?\s*COD/); assert.match(t, /AOB\s*≅\s*△?\s*COD/); assert.match(t, /S\.A\.S\./); assert.match(t, /AB\s*=\s*CD/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the drags: the two arcs always total 360°, the two pieces always 120°, and Continue waits for three spots', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const vals = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop().replace(/∘/g, '°')]; })));
  await goTo(page, await idx(page, 'drag-arc')); assert.equal(await settle(page), 'exploring');
  await walk(page, 150, [90, 180]);
  await page.waitForTimeout(300);
  let v = await vals();
  assert.equal(v.ab, '150°'); assert.equal(v.acb, '210°'); assert.equal(v.tot, '360°');
  assert.equal(await nextLocked(page), true, 'two spots keep Continue locked');
  await walk(page, 180, [60]);
  await page.waitForTimeout(400);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^However you split the circle, the two arcs always total 360°\./);
  await goTo(page, await idx(page, 'drag-c')); assert.equal(await settle(page), 'exploring');
  await walk(page, 70, [110, 45]);
  await page.waitForTimeout(300);
  v = await vals();
  assert.equal(v.ac, '15°'); assert.equal(v.cb, '105°'); assert.equal(v.sum, '120°');
  assert.equal(await nextLocked(page), true);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, the need before the idea before the proof, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('rainbow', 'semicircle'); before('sun-up', 'rainbow-guess'); before('central', 'arc-grows'); before('arc-grows', 'measure-arc');
  before('measure-arc', 'two-arcs'); before('two-arcs', 'naming'); before('naming', 'major-guess'); before('major-guess', 'major-tmt');
  before('semi-arc', 'degree-card'); before('degree-card', 'drag-arc'); before('addition-q', 'drag-c'); before('drag-c', 'addition-card');
  before('chords-q', 'chords-guess'); before('chords-guess', 'chords-slide'); before('chords-slide', 'chords-need'); before('chords-need', 'chords-idea'); before('chords-idea', 'chords-sss');
  before('chords-sss', 'chords-do'); before('chords-do', 'chords-card'); before('chords-card', 'arcs-guess'); before('arcs-guess', 'arcs-sas'); before('arcs-sas', 'arcs-card'); before('semi-arc', 'semi-name');
  before('arcs-card', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'your-turn-length'); before('your-turn-length', 'rainbow-resolve');
  before('rainbow-resolve', 'rainbow-drag');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  for (const s of ['central angle', 'semicircle', 'minor arc', 'major arc', 'degree measure', 'Arc Addition Postulate', 'Equal Chords Theorem', 'Equal Arcs Theorem', 'equal arcs', 'S.S.S.', 'S.A.S.']) assert.ok(all.includes(s), `names ${s}`);
  // each new word is defined in the beat where it first appears
  assert.match(g.semicircle.learn, /Half of a circle is a \*semicircle\*/);
  assert.match(g.central.learn, /\*central angle\*/);
  assert.match(g['two-arcs'].learn, /\*minor arc\*.*\*major arc\*/);
  assert.match(g['measure-arc'].learn, /m\\overgroup\{AB\}.*the measure of arc AB/);
  // exactly one your-turn beat, and no confession in this lesson
  assert.equal(ids.filter((id) => id === 'your-turn').length, 1);
  assert.doesNotMatch(all, /I have to confess/);
  await ctx.close();
});

test('a takeaway beat states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('rainbow-drag'));
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /A minor arc measures its central angle/); assert.match(t, /Arc Addition Postulate/); assert.match(t, /equal chords have equal minor arcs/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
