import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const FIG = createRequire(import.meta.url)('../src/figures.js');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch14l6-')), '14-6-sectors-and-arcs'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(dirname(tmp), 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const ORDER = ['pizza', 'slice', 'slice-q', 'sector', 'arc-m', 'pizza-area', 'slice-area', 'fraction', 'any-angle', 'sector-theorem', 'rest', 'rest-q',
  'crust', 'crust-q', 'circumference', 'crust-a', 'm-vs-l', 'arc-drag', 'arc-theorem', 'bulldog', 'your-turn', 'reach-big', 'reach-corners',
  'your-turn-sum', 'resolve', 'takeaway', 'teaser'];
const BEATS = ORDER.length + 1;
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
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// tinted symbols in the caption: each outermost tinted span counts once; a tinted phrase of several words ("12 inches")
// is one span per word, so tinted words in neighboring word boxes with the same color count once
const tinted = (page) => page.evaluate(() => {
  const sel = '.tint, [style*="color"]';
  const all = [...document.querySelectorAll('#caption .cap ' + sel.split(', ').join(', #caption .cap '))];
  const top = all.filter((e) => !all.some((o) => o !== e && o.contains(e)));
  let n = 0, prev = null;
  for (const e of top) {
    const w = e.classList.contains('tint') ? e.closest('.w') : null;
    const same = prev && w && prev.w && prev.w.nextElementSibling === w && prev.color === e.style.color;
    if (!same) n++;
    prev = { w, color: e.style.color };
  }
  return n;
});
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); }
async function drag(page, from, to) {
  const [fx, fy] = await toScreen(page, from), [tx, ty] = await toScreen(page, to);
  await page.mouse.move(fx, fy);
  await page.mouse.down();
  await page.mouse.move((fx + tx) / 2, (fy + ty) / 2, { steps: 4 });
  await page.mouse.move(tx, ty, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(250);
}
const at = (deg, r = FIG.PIZZA.R) => FIG.polar([0, 0], r, deg);
const OPT = { 'slice-q': ['sixth', 'sixtieth'], 'rest-q': ['a120', 'a300'], 'your-turn': ['a557', 'a530'] };
async function answer(page, id, wrong) {
  if (id === 'crust-q') return tapWorld(page, FIG.CRUST.x(wrong ? 60 : 12.5));
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
async function explore(page, id) {
  if (id === 'any-angle') { await drag(page, at(120), at(90)); await drag(page, at(90), at(180)); await drag(page, at(180), at(300)); return; }
  if (id === 'arc-drag') { await drag(page, at(120), at(180)); await drag(page, at(60), at(60, 8 * FIG.PIZZA.scale)); return; }
  throw new Error(`no explore for ${id}`);
}
const NAMES = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded

test('the lesson’s numbers: the pizza, its slice and crust, the rest, and the bulldog', () => {
  const P = FIG.PIZZA;
  assert.equal(P.inches, 12);
  assert.equal(P.m, 60);
  assert.equal(P.areaPi, 144);
  assert.equal(P.slicePi, 24);
  assert.equal(P.restPi, 120);
  assert.equal(P.circPi, 24);
  assert.equal(P.crustPi, 4);
  assert.equal(FIG.fix(P.sliceArea, 1), '75.4');
  assert.equal(FIG.fix(P.crustLen, 2), '12.57');
  assert.equal(144 - 24, P.restPi, 'the rest checks: the whole minus the slice');
  // the crust guess: 12.5 is within the tolerance, the tempting 60 (the degree measure) far outside it
  assert.ok(Math.abs(12.5 - FIG.CRUST.truth) <= FIG.CRUST.tol);
  assert.ok(Math.abs(FIG.CRUST.tempting - FIG.CRUST.truth) > FIG.CRUST.tol);
  // the theorems for any arc
  assert.ok(Math.abs(FIG.sectorArea(90, 4) - 4 * Math.PI) < 1e-12);
  assert.ok(Math.abs(FIG.arcLength(30, 6) - Math.PI) < 1e-12);
  assert.ok(Math.abs(FIG.arcLength(135, 4) - 3 * Math.PI) < 1e-12);
  // the bulldog: 270° of radius 15, 90° of radius 3 and 90° of radius 5
  assert.deepEqual(FIG.DOG.parts.map((p) => [p.m, p.r, p.pi]), [[270, 15, 168.75], [90, 3, 2.25], [90, 5, 6.25]]);
  assert.equal(FIG.DOG.parts[1].r, FIG.DOG.rope - FIG.DOG.shed[0]);
  assert.equal(FIG.DOG.parts[2].r, FIG.DOG.rope - FIG.DOG.shed[1]);
  assert.equal(FIG.DOG.totalPi, 177.25);
  assert.equal(FIG.DOG.answer, 557);
  assert.equal(FIG.DOG.bigOnly, 530, 'the tempting answer: three quarters of the circle only');
  assert.equal(FIG.DOG.whole, 707, 'the whole circle');
  // the live sector's angle stays between 10° and 350° and never jumps across A
  assert.equal(FIG.LIVE.mFrom(120, 60), 60);
  assert.equal(FIG.LIVE.mFrom(62, 20), 10);
  assert.equal(FIG.LIVE.mFrom(58, 300), 350);
  assert.equal(FIG.LIVE.rFrom(1.8), 6);
  assert.equal(FIG.LIVE.rFrom(8 * FIG.PIZZA.scale), 8);
  assert.equal(FIG.fix(FIG.arcLength(120, 8), 2), '16.76', 'the arc-drag walkthrough ends on a length other than the start');
  assert.ok(FIG.LIVE.countY < -FIG.PIZZA.R - 1 && FIG.LIVE.box[1] < FIG.LIVE.countY, 'the counter sits under B’s lowest name, inside the box');
});

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `${b.id} twice`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 60, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'pizza');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Sectors and Arcs');
  assert.equal(await page.title(), 'Sectors and Arcs');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, NAMES);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), NAMES, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    const m = await settle(page);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
    if (m === 'asking') {
      await answer(page, id, false);
      await finishGuess(page);
      assert.equal(await text(page, '#caption'), '', `${id}: a subtitle after the guess in teaching mode`);
      assert.ok((await lines(page, '#direction')) <= 1, `${id} direction after the guess wraps: ${await text(page, '#direction')}`);
    } else if (m === 'exploring') {
      await explore(page, id);
      assert.equal(await text(page, '#caption'), '', `${id}: a subtitle after the explore in teaching mode`);
      assert.ok((await lines(page, '#direction')) <= 1, `${id} direction after the explore wraps: ${await text(page, '#direction')}`);
    }
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess and explore; at most three tinted symbols', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const wrong of [false, true]) {
      const { ctx, page, errors } = await open(vp, '?mode=learn');
      const n = await page.evaluate(() => window.LESSON.beats.length);
      for (let i = 0; i < n; i++) {
        await goTo(page, i);
        const m = await settle(page);
        await page.waitForTimeout(150);
        const id = await page.evaluate(() => document.body.dataset.beatId);
        if (!wrong) {
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
          if (vp === LAPTOP) assert.ok((await tinted(page)) <= 3, `${id} tints ${await tinted(page)} symbols: ${await text(page, '#caption')}`);
        }
        if (m === 'asking') {
          await answer(page, id, wrong);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after (${wrong ? 'wrong' : 'right'}): ${await text(page, '#caption')}`);
          if (vp === LAPTOP) assert.ok((await tinted(page)) <= 3, `${id} after tints ${await tinted(page)} symbols`);
        } else if (m === 'exploring' && !wrong) {
          await explore(page, id);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
          if (vp === LAPTOP) assert.ok((await tinted(page)) <= 3, `${id} after the explore tints ${await tinted(page)} symbols`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['slice-q', 'sixtieth', /^60 is the slice’s angle, but the pizza has 360°, not 60 equal parts/],
    ['slice-q', 'third', /^Three such slices make only 180°, half the pizza/],
    ['rest-q', 'a300', /^300 is the arc’s measure in degrees, not an area/], ['rest-q', 'a144', /^144π is the whole pizza\. Take the slice away/],
    ['your-turn', 'a530', /^530 counts only three quarters of the circle with radius 15/], ['your-turn', 'a707', /^707 is the whole circle with radius 15/]];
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
    // the crust guess: 60 (the degree measure) gets its own reason, any other miss a general one
    for (const [v, re] of [[60, /^60 is the arc’s measure in degrees, not its length in inches/], [40, /^The crust is about 12\.57 inches/], [12.5, /^Close: about 12\.57 inches/]]) {
      await goTo(page, await idx(page, 'crust-q')); await settle(page);
      await tapWorld(page, FIG.CRUST.x(v));
      await finishGuess(page);
      assert.match(await text(page, '#caption'), re, `crust-q ${v}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2));
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: “about 530” gets its own explanation and a red cross; 557 a check; then the three sectors add up', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. About how many square feet of ground can the dog reach/);
  assert.match(await screen(page), /12 ft/);
  assert.match(await screen(page), /15 ft/);
  await page.locator('[data-opt="a530"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^530 counts only three quarters of the circle with radius 15\. But the rope can also bend around two corners of the shed\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="a557"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, about 557 square feet/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await goTo(b.page, i + 1); await settle(b.page); await b.page.waitForTimeout(300);
  assert.match(await text(b.page, '#caption'), /three quarters of a circle with radius 15: a 270° sector/);
  await goTo(b.page, i + 3); await settle(b.page); await b.page.waitForTimeout(300);
  const labs = (await text(b.page, '#labels')).replace(/[\s​]+/g, '');
  for (const s of ['=168.75π', '=2.25π', '=6.25π', 'α=168.75π+2.25π+6.25π', '=177.25π≈557ft2']) assert.ok(labs.includes(s), `your-turn-sum shows ${s}: ${labs}`);
  await b.ctx.close();
});

test('the lesson’s numbers on screen: the pizza’s area, the slice, the rest, the crust and the theorems', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const go = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/[\s​]+/g, '');
  const scr = async () => (await screen(page)).replace(/\s+/g, '');
  await go('pizza');
  assert.match(await labels(), /12in/);
  assert.equal(await go('slice-q'), 'asking');
  await page.locator('[data-opt="sixth"]').click();
  await finishGuess(page);
  assert.ok((await labels()).includes('6⋅60∘=360∘'), await labels());
  await go('arc-m');
  assert.ok((await labels()).includes('mAB=60∘'), await labels());
  await go('pizza-area');
  assert.ok((await labels()).includes('α=π(12)2=144π'), await labels());
  await go('slice-area');
  assert.ok((await labels()).includes('α=61⋅144π') && (await labels()).includes('=24π≈75.4'), await labels());
  await go('fraction');
  assert.ok((await labels()).includes('α=36060⋅144π') && (await labels()).includes('=24π≈75.4'), await labels());
  assert.equal(await go('any-angle'), 'exploring');
  assert.match(await scr(), /slicestried:0of2/);
  assert.match(await scr(), /area=24πin²/);
  await explore(page, 'any-angle');
  assert.match(await scr(), /area=96πin²/, 'at 240° the sector is 240/360 of 144π');
  await go('sector-theorem');
  assert.match(await scr(), /SectorAreaTheorem/);
  assert.equal(await go('rest-q'), 'asking');
  await page.locator('[data-opt="a120"]').click();
  await finishGuess(page);
  await page.waitForTimeout(500);
  { const l = await labels(); assert.ok(l.includes('α=360300π(12)2') && l.includes('=65(144π)=120π') && l.includes('144π−24π=120π'), l); }
  await go('circumference');
  assert.ok((await labels()).includes('c=2π(12)=24π'), await labels());
  await go('crust-a');
  assert.ok((await labels()).includes('crust=36060⋅24π') && (await labels()).includes('=4π≈12.57in'), await labels());
  await go('m-vs-l');
  assert.ok((await labels()).includes('ℓAB=4πin'), await labels());
  assert.equal(await go('arc-drag'), 'exploring');
  assert.match(await scr(), /dotsmoved:0of2/);
  await explore(page, 'arc-drag');
  // 120° of radius 8: ℓ = (120/360) · 2π · 8 ≈ 16.76, so ℓ visibly changed from the starting 12.57
  assert.match(await scr(), /ℓ=16\.76in/);
  await go('arc-theorem');
  assert.match(await scr(), /ArcLengthTheorem/);
  await go('resolve');
  { const l = await labels(); assert.ok(l.includes('α=24π≈75.4in2') && l.includes('ℓAB=4π≈12.57in'), l); }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the explores lock Continue until done, and keep their state when the lesson replays', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const locked = () => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
  await goTo(page, await idx(page, 'any-angle'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await locked(), true);
  await drag(page, at(120), at(90));
  assert.match((await screen(page)).replace(/\s+/g, ''), /slicestried:1of2/);
  assert.equal(await locked(), true);
  await drag(page, at(90), at(180));
  await drag(page, at(180), at(300));
  assert.match(await text(page, '#caption'), /^Whatever its arc measures, the sector is/);
  assert.equal(await locked(), false);
  await goTo(page, await idx(page, 'arc-drag'));
  assert.equal(await settle(page), 'exploring');
  await drag(page, at(120), at(180));
  assert.equal(await locked(), true);
  await drag(page, at(60), at(60, 8 * FIG.PIZZA.scale));
  assert.match(await text(page, '#caption'), /^A wider angle or a bigger radius makes the arc longer/);
  assert.equal(await locked(), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, words defined where they first appear, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ['quote', ...ORDER]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  assert.match(g.slice.learn, /central angle/);
  assert.match(g.sector.learn, /\*sector\*/);
  // the arc is chosen first, so the definition names one region; the rest of the pizza then fits it with the major arc
  assert.match(g.sector.learn, /cut off by one arc of a circle/);
  assert.match(g.rest.learn, /sector too: the same radii OA and OB, with the major arc between them/);
  assert.match(g['arc-m'].learn, /m\\overgroup\{AB\} = 60/);
  assert.match(g['m-vs-l'].learn, /stands for length/);
  assert.match(g['pizza-area'].learn, /Circle Area Theorem/);
  assert.match(g.circumference.learn, /Circumference Theorem/);
  assert.match(g['sector-theorem'].learn, /\*Sector Area Theorem\*/);
  assert.match(g['arc-theorem'].learn, /\*Arc Length Theorem\*/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['slice-q', /one sixth|\\tfrac\{1\}\{6\}|six slices/i], ['rest-q', /120/], ['crust-q', /12\.57|4\\pi/], ['your-turn', /557|177/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
    assert.doesNotMatch(g[id].learn, re, `${id} gives itself away`);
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
  assert.match(t, /A sector is the region cut off by one arc of a circle and the radii to that arc’s two ends/);
  assert.match(t, /Sector Area Theorem/);
  assert.match(t, /Arc Length Theorem/);
  await goTo(page, i + 1); await settle(page);
  assert.match(await screen(page), /Escher’s print “Ascending and Descending”/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
