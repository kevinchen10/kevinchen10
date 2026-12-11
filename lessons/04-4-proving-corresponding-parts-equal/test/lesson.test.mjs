import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
import { tapPart } from './tap.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l4-')), '04-4-proving-corresponding-parts-equal'); // the quote is looked up by folder name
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
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const shown = (page) => page.evaluate(() => document.body.innerText);
async function drag(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => [window.scene.cam.toScreen(p), window.scene.cam.toScreen(q)], [from, to]);
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await page.mouse.move(b[0], b[1], { steps: 4 });
  await page.mouse.up();
}
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(200);
}
async function tapParts(page, ids) { for (const id of ids) { await tapPart(page, id); await page.waitForTimeout(100); } }



test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 42);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'canyon');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Proving Corresponding Parts Equal');
  assert.equal(await page.title(), 'Proving Corresponding Parts Equal');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; no page errors on any beat', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide))), re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await shown(page), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line at 1093 px (two on a phone)', async () => {
  for (const [vp, limit] of [[LAPTOP, 1], [PHONE, 2]]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i); await settle(page);
      assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
      assert.ok((await text(page, '#direction')).length > 0);
      assert.ok((await lines(page, '#direction')) <= limit, `beat ${i} direction wraps at ${vp.width}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (m === 'asking') {
        // every answer gets its own caption: each option or each part
        const opts = await page.$$eval('[data-opt]', (els) => els.map((e) => e.dataset.opt));
        const parts = await page.$$eval('[data-part]', (els) => [...new Set(els.map((e) => e.dataset.part))]);
        const tries = opts.length ? opts.map((o) => (p) => p.locator(`[data-opt="${o}"]`).first().click()) : parts.map((x) => (p) => tapParts(p, [x]));
        for (let k = 0; k < tries.length; k++) {
          if (k > 0) { await goTo(page, i); await settle(page); await page.waitForTimeout(150); }
          await tries[k](page);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after try ${k}: ${await text(page, '#caption')}`);
        }
      }
    }
    // the pick-dependent caption of the step after "your turn"
    await goTo(page, await idx(page, 'your-turn'));
    await page.waitForFunction(() => document.body.dataset.beatId === 'your-turn' && document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    await page.waitForTimeout(150);
    await page.locator('[data-opt="add"]').click();
    await finishGuess(page);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForTimeout(400);
    assert.ok((await lines(page, '#caption')) <= limit, `after your-turn = add at ${vp.width}: ${await text(page, '#caption')}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the canyon: CE is the match for AD; each wrong segment gets its own reason; A.S.A. and the reason for row 8', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [beatId, pick, re] of [
    ['which-dist', 'CE', /^That's the cowboys' idea: CE should equal AD/], ['which-dist', 'BE', /^BE runs slantwise, along the line of sight/],
    ['which-dist', 'CB', /^CB runs along the edge, and it equals BA/],
  ]) {
    await goTo(page, await idx(page, beatId)); await settle(page);
    assert.equal(await nextLocked(page), true);
    await tapParts(page, [pick]);
    assert.equal(await nextLocked(page), false);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re, `${beatId} ${pick}`);
  }
  for (const [beatId, right, wrongs] of [['post-guess', 'asa', ['sas']], ['step8-guess', 'cpct', ['asa', 'given']], ['third-guess', 'yes', ['no', 'cant']], ['kite-angles', 'eq', ['ninety', 'nothing']]]) {
    const seen = new Set();
    for (const o of [right, ...wrongs]) {
      await goTo(page, await idx(page, beatId)); await settle(page);
      assert.equal(await nextLocked(page), true);
      await page.locator(`[data-opt="${o}"]`).click();
      await finishGuess(page);
      const c = await text(page, '#caption');
      if (o === right) assert.match(c, /^Yes/); else assert.doesNotMatch(c, /^Yes/);
      seen.add(c);
    }
    assert.equal(seen.size, 1 + wrongs.length, `${beatId}: every pick has its own caption`);
  }
  // the proof: eight rows on two pages, row 8's reason filled in after the guess
  await goTo(page, await idx(page, 'proof-p1')); await settle(page); await page.waitForTimeout(300);
  let t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['Given', 'Four Right Angles Theorem', 'Equal Right Angles Theorem']) assert.ok(t.includes(s), `page 1 shows ${s}`);
  assert.equal(await page.$$eval('[data-row][data-cell="s"]', (e) => e.length), 4);
  await goTo(page, await idx(page, 'pattern')); await settle(page);
  await goTo(page, await idx(page, 'step8-guess')); await settle(page);
  await page.locator('[data-opt="cpct"]').click();
  await finishGuess(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['are vertical angles', 'Vertical Angle Theorem', 'A.S.A. Postulate', 'Corresponding parts of congruent triangles are equal']) assert.ok(t.includes(s), `page 2 shows ${s}`);
  assert.equal(await page.$$eval('[data-row][data-cell="s"]', (e) => e.length), 4);
  t = t.replace(/\s+/g, '');
  for (const s of ['5.', '8.', 'AD=CE', '△ABD≅△CBE']) assert.ok(t.includes(s), `page 2 shows ${s}`);
  await ctx.close();
});

test('the lesson\'s own numbers: AD = CE read off the congruence, the third triangle chain, the lake 8.5 against 6', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // AD = CE is built from the congruence's letters (the moving equation leaves only the finished line)
  await goTo(page, await idx(page, 'def-read')); await settle(page); await page.waitForTimeout(300);
  let t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['△ABD≅△CBE', 'Correspondingpartsofcongruenttrianglesareequal.', 'AD=CE']) assert.ok(t.includes(s), `def-read shows ${s}`);
  // the chain AB = GH, GH = DE ends as AB = DE: GH = DE leaves the stage
  await goTo(page, await idx(page, 'third-why')); await settle(page); await page.waitForTimeout(300);
  t = (await page.evaluate(() => window.scene.labels.innerText)).replace(/\s+/g, ''); // the stage's notes, not the caption
  assert.ok(t.includes('AB=DE'), 'third-why shows AB = DE');
  assert.ok(!t.includes('GH=DE') && !t.includes('AB=GH'), 'third-why leaves only AB = DE');
  await goTo(page, await idx(page, 'third-sas')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['AB=DE', 'AC=DF', '∡A=∡D', '△ABC≅△DEF(S.A.S.)']) assert.ok(t.includes(s), `third-sas shows ${s}`);
  await goTo(page, await idx(page, 'third-name')); await settle(page); await page.waitForTimeout(300);
  assert.match((await shown(page)).replace(/\s+/g, ' '), /Third Triangle Theorem Two triangles congruent to a third triangle are congruent to each other\./);
  // the lavender arcs of ∠1 and ∠2 leave once the right-angle squares take their place
  await goTo(page, await idx(page, 'kite-right')); await settle(page); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.scene.mobs.filter((m) => m.space !== 'hud' && m.style && m.style.stroke === '#c08ce8').length), 0, 'no lavender arcs left at kite-right');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['LP+PK≈8.5', 'LK=6']) assert.ok(t.includes(s), `your-turn-why shows ${s}`);
  await goTo(page, await idx(page, 'lake-proof')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['△PLK≅△PL′K′(S.A.S.)', 'L′K′=LK']) assert.ok(t.includes(s), `lake-proof shows ${s}`);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  assert.ok((await shown(page)).replace(/\s+/g, '').includes('AD=CE'));
  await ctx.close();
});

test('your turn: adding the walks gets its own explanation and a cross, then the next step compares 8.5 with 6', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="add"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Tempting, but adding the walks measures their bent path, not the lake/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
  await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^LP \+ PK is the bent walk through P, about 8\.5 units on this drawing, while LK is 6/);
  await ctx.close();
  for (const [o, re] of [['copy', /^Yes: walking on past P as far again copies the triangle/], ['angle', /^An angle alone doesn't give a length/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${o}"]`).click();
    await finishGuess(b.page);
    assert.match(await text(b.page, '#caption'), re);
    await b.page.evaluate(() => document.getElementById('next').click());
    await b.page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
    await settle(b.page); await b.page.waitForTimeout(300);
    assert.match(await text(b.page, '#caption'), /^Why not add the walks\? LP \+ PK, about 8\.5 units on this drawing/);
    await b.ctx.close();
  }
});

test('first-timer order, no confession, the takeaway and the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('canyon', 'map'); before('ride3', 'which-dist'); before('two-tri', 'post-guess'); before('vertical', 'post-guess');
  before('cpct', 'def-back'); before('def-back', 'def-read'); before('proof-p2', 'step8-guess'); before('step8-guess', 'any-b'); before('any-b', 'pattern');
  // the idea comes before the ride that builds it, and after the beat that shows why AD can't be ridden
  before('across', 'idea'); before('idea', 'ride1'); before('ride1', 'ride2'); before('ride3', 'which-dist');
  assert.equal(ids.filter((x) => /^koa-/.test(x)).length, 0, 'the △KOA ≅ △AEK drill is gone: the lake is the one your-turn');
  assert.equal(ids.filter((x) => /^your-turn$/.test(x)).length, 1);
  before('third-setup', 'third-guess'); before('third-why', 'third-sas'); before('third-sas', 'third-name'); before('kite-fig', 'kite-given'); before('kite-given', 'kite-goal'); before('kite-cong', 'kite-angles');
  before('lake-fig', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'resolve'); before('resolve', 'takeaway');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.match(g['third-name'].learn, /Third Triangle Theorem\*: two triangles congruent to a third triangle are congruent to each other/);
  assert.match(g['kite-right'].learn, /Equal Pair Theorem/);
  assert.equal((all.match(/I have to confess/g) || []).length, 0);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.doesNotMatch(all, /\b(colour|grey|centre|metre|labelled)\b/i);
  const i = ids.indexOf('takeaway');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = (await shown(page)).replace(/\s+/g, ' ');
  assert.match(t, /Corresponding parts of congruent triangles are equal\./);
  assert.doesNotMatch(all, /If two triangles are congruent, their corresponding parts are equal/);
  assert.match(t, /prove the triangles congruent/);
  assert.match(t, /Third Triangle Theorem: two triangles congruent to a third triangle are congruent to each other\./);
  assert.equal(g.teaser.teach, 'Next: The Isosceles Triangle Theorem');
  await ctx.close();
});

test('drag B: the triangles follow a whole stride at a time, CE stays 9 strides like AD, and Continue opens', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-b'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  let t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['BA=CB=6strides', '∡ABD=∡CBE=56', 'CE=9,AD=9strides']) assert.ok(t.includes(s), `any-b starts with ${s}`);
  await drag(page, [-3, 0], [-1.9, 0.4]); // off the edge on purpose: B stays on it
  await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['BA=CB=4strides', 'CE=9,AD=9strides']) assert.ok(t.includes(s), `after the drag: ${s}`);
  const v = await page.evaluate(() => window.scene.mobs.find((m) => m.el && m.el.getAttribute && m.el.getAttribute('role') === 'slider').p);
  assert.deepEqual(v, [-2, 0]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wherever B is, CE comes out 9 strides, as long as AD/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('color-linked captions: a part is named in its color, never more than three tinted symbols, never green or red', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const tinted = () => page.evaluate(() => {
    const cap = document.querySelector('#caption');
    // one symbol per tinted word span; inside a formula, the glyphs of one color in one formula are one symbol
    const out = [], inTex = new Map();
    for (const el of cap.querySelectorAll('*')) {
      const c = el.style && el.style.color;
      if (!c) continue;
      let up = el.parentElement, nested = false;
      while (up && up !== cap) { if (up.style && up.style.color) { nested = true; break; } up = up.parentElement; }
      if (nested) continue;
      const tex = el.closest('.katex');
      if (!tex) { out.push({ text: el.textContent.trim(), color: c }); continue; }
      const key = [tex, c];
      const hit = [...inTex.keys()].find((k) => k[0] === tex && k[1] === c);
      if (hit) inTex.get(hit).text += el.textContent.trim(); else { const o = { text: el.textContent.trim(), color: c }; inTex.set(key, o); out.push(o); }
    }
    return out;
  });
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    const ts = await tinted();
    assert.ok(new Set(ts.map((x) => x.text)).size <= 3, `${id}: ${ts.map((x) => x.text).join(', ')}`);
    for (const x of ts) assert.ok(!/131, 193, 103|252, 98, 85/.test(x.color), `${id}: ${x.text} is green or red`);
  }
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); return tinted(); };
  const has = (ts, text, rgb) => ts.some((x) => x.text === text && x.color === rgb);
  const GOLD = 'rgb(240, 172, 95)', TEAL = 'rgb(92, 208, 179)', PINK = 'rgb(238, 143, 198)', VIOLET = 'rgb(140, 147, 245)';
  let ts = await at('ride1');
  assert.equal(ts.length, 0, 'nothing is colored before the gold ticks');
  ts = await at('ride2');
  assert.ok(has(ts, 'CB', GOLD) && has(ts, 'BA', GOLD), 'ride2: CB and BA gold');
  ts = await at('vertical');
  assert.ok(has(ts, '∠ABD', TEAL) && has(ts, '∠CBE', TEAL), 'vertical: the angles at B teal');
  ts = await at('cpct');
  assert.ok(has(ts, 'AD', PINK) && has(ts, 'CE', PINK), 'cpct: AD and CE pink');
  ts = await at('third-setup');
  assert.equal(ts.length, 0, 'a new figure starts with no colors');
  ts = await at('third-why');
  assert.ok(has(ts, 'AB', GOLD) && has(ts, 'GH', GOLD) && has(ts, 'DE', GOLD), 'third-why: AB, GH and DE gold');
  ts = await at('your-turn-why');
  assert.ok(has(ts, 'LP', GOLD) && has(ts, 'PK', PINK) && has(ts, 'LK', VIOLET), 'your-turn-why: the walks gold and pink, the lake violet');
  ts = await at('resolve');
  assert.ok(has(ts, 'CE', PINK) && has(ts, 'AD', PINK), 'resolve: CE and AD pink again');
  await ctx.close();
});

test('a tinted name never lights up inside a triangle\'s name (△PL′K′ stays white in the lake proof)', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'lake-proof')); await settle(page);
  const spans = await page.$$eval('#caption .tint', (els) => els.map((e) => e.textContent));
  assert.deepEqual(spans.sort(), ['LK', 'L′K′']);
  await ctx.close();
});
