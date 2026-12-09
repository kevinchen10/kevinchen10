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
const base = mkdtempSync(join(tmpdir(), 'ch6l2-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '06-2-perpendicular-lines');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 43;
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
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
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
// finish the explore on the current beat with the keyboard
async function explore(page, id) {
  if (id === 'turn-tower') await keys(page, '[data-ray="tw"]', 'ArrowLeft', 5);        // 95 -> 90
  else if (id === 'slide-foot') await keys(page, '[data-slider="F"]', 'ArrowRight', 36); // x -3 -> 0.6
  else throw new Error(`no explore for ${id}`);
}
const OPT = { 'how-many': ['one', 'many'], spokes: ['inf', 'eight'], 'off-guess': ['one', 'two'], sas: ['sas', 'asa'], 'no-more': ['par', 'perp'], 'on-why': ['eq', 'look'], 'your-turn': ['par', 'perp'] };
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
  assert.equal(beats[1].id, 'tower');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Perpendicular Lines');
  assert.equal(await page.title(), 'Perpendicular Lines');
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

test('the lesson\'s numbers: P 3 above the line, 39.8° at A, Q = (0.6, −3), and the construction points', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => ({ ang: window.FIG.angleAtF(-3), pr: window.FIG.PROOF, on: window.FIG.ON, off: window.FIG.OFFC, yt: window.FIG.YT }));
  assert.equal(Math.round(F.ang * 10) / 10, 39.8);
  assert.equal(Math.round(F.pr.ang * 10) / 10, 39.8);
  assert.ok(Math.abs(F.pr.Q[0] - 0.6) < 1e-9 && Math.abs(F.pr.Q[1] + 3) < 1e-9, `Q is (${F.pr.Q})`);
  // the triangles of the proof match: AP = AQ, and D lies on both PQ and the line
  assert.ok(Math.abs(Math.hypot(F.pr.P[0] - F.pr.A[0], F.pr.P[1] - F.pr.A[1]) - Math.hypot(F.pr.Q[0] - F.pr.A[0], F.pr.Q[1] - F.pr.A[1])) < 1e-9);
  assert.deepEqual(CH6.meet(F.pr.P, F.pr.Q, [0, 0], [1, 0]).map((v) => Math.round(v * 1000) / 1000), [0.6, 0]);
  // on the line: A, B 2 from P; C 3.2 from both, at (0, 2.498)
  assert.equal(Math.round(F.on.C[1] * 1000) / 1000, 2.498);
  const near = (p, q, r) => Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - r) < 1e-9;
  assert.ok(near(F.on.C, F.on.A, 3.2) && near(F.on.C, F.on.B, 3.2));
  // off the line: A (-1.497, 0), B (2.497, 0) 3.2 from P; C (0.5, -1.962) 2.8 from both
  assert.equal(Math.round(F.off.A[0] * 1000) / 1000, -1.497);
  assert.equal(Math.round(F.off.B[0] * 1000) / 1000, 2.497);
  assert.equal(Math.round(F.off.C[1] * 1000) / 1000, -1.962);
  assert.ok(near(F.off.A, F.off.P, 3.2) && near(F.off.C, F.off.A, 2.8) && near(F.off.C, F.off.B, 2.8));
  // your turn: the constructed points lie straight above B and straight below A
  assert.ok(Math.abs(F.yt.bC[0] - F.yt.B[0]) < 1e-12 && Math.abs(F.yt.aC[0] - F.yt.A[0]) < 1e-12);
  // on screen: the tower reads 95° at the start; Continue stays locked until 90°, and then the other side reads 90° too
  await goTo(page, await idx(page, 'turn-tower'));
  assert.equal(await settle(page), 'exploring');
  assert.match(await screen(page), /95\s*[°∘]/);
  assert.equal(await nextLocked(page), true);
  await keys(page, '[data-ray="tw"]', 'ArrowLeft', 4);
  assert.match(await screen(page), /91\s*[°∘]/);
  assert.equal(await nextLocked(page), true, 'still locked at 91°');
  await keys(page, '[data-ray="tw"]', 'ArrowLeft', 1);
  assert.equal(await nextLocked(page), false, 'unlocked at 90°');
  await page.waitForTimeout(1500);
  const t = (await page.evaluate(() => document.getElementById('labels').innerText)).replace(/\s+/g, ' ');
  assert.equal((t.match(/90\s*[°∘]/g) || []).length, 2, `both gold angles read 90°: ${t}`);
  assert.match(await text(page, '#caption'), /^Only at 90°/);
  // the foot: 39.8° at the start, 90° right under P, and only there
  await goTo(page, await idx(page, 'slide-foot'));
  assert.equal(await settle(page), 'exploring');
  assert.match(await screen(page), /39\.8\s*[°∘]/);
  await keys(page, '[data-slider="F"]', 'ArrowRight', 35);
  assert.equal(await nextLocked(page), true, 'still locked at x = 0.5');
  await keys(page, '[data-slider="F"]', 'ArrowRight', 1);
  assert.match(await screen(page), /90\s*[°∘]/);
  assert.equal(await nextLocked(page), false, 'unlocked right under P');
  assert.match(await text(page, '#caption'), /passes 90° just once/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the protractor\'s 90 sits beside the upright ray, not on it; the two tools are named', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const id of ['protractor', 'why-one']) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.waitForTimeout(300);
      const px = (await page.evaluate(() => window.scene.cam.toScreen([0, 0])))[0];
      const nums = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((e) => ({ t: e.textContent.replace(/\s/g, ''), r: e.getBoundingClientRect().toJSON() })).filter((n) => /^(0|90|180)+$/.test(n.t) && n.r.width > 0));
      const ninety = nums.find((n) => /^(90)+$/.test(n.t));
      assert.ok(ninety, `${id} at ${vp.width}: the 90 is on screen`);
      assert.ok(ninety.r.left > px + 2, `${id} at ${vp.width}: the 90 (left ${ninety.r.left}) is clear of the ray at x = ${px}`);
      assert.equal(nums.length, 3, `${id} at ${vp.width}: 0, 90 and 180 are on screen`);
    }
    await goTo(page, await idx(page, 'tools')); await settle(page);
    await page.waitForTimeout(300);
    const t = await screen(page);
    assert.match(t, /straightedge/); assert.match(t, /compass/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the wheel: "Eight, one per spoke" and "One" each get their own reason', async () => {
  for (const [opt, re] of [['eight', /Eight are drawn/], ['one', /In one flat plane, yes/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'spokes')); await settle(page);
    assert.equal(await nextLocked(page), true);
    await page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(page);
    const t = await text(page, '#caption');
    assert.match(t, re); assert.match(t, /infinitely many/);
    await ctx.close();
  }
});

test('the proof: ASA and SSS are each explained, and the right angles at D come from an equal linear pair', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sas')); await settle(page);
  await page.locator('[data-opt="sss"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /we don’t know that PD = QD/);
  await goTo(page, await idx(page, 'right-at-d')); await settle(page);
  await page.waitForTimeout(300);
  assert.match(await screen(page), /∡\s*ADP\s*=\s*∡\s*ADQ\s*=\s*90\s*[°∘]/);
  await ctx.close();
});

test('colors in the words: the gold angle at A and its copy, the pink angles at D; the row at D grows in place', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const tints = async () => page.evaluate(() => [...document.querySelectorAll('#caption .tint')].map((e) => ({ t: e.textContent, c: e.style.color })));
    // the protractor's teal 0 is teal in the words; the teal goes with the protractor
    await goTo(page, await idx(page, 'protractor')); await settle(page);
    assert.deepEqual(await tints(), [{ t: '0', c: 'rgb(92, 208, 179)' }]);
    await goTo(page, await idx(page, 'theorem-on')); await settle(page);
    assert.deepEqual(await tints(), []);
    await goTo(page, await idx(page, 'copy-angle')); await settle(page);
    const gold = await tints();
    assert.deepEqual(gold.map((x) => x.t), ['∡CAB', '∡PAB']);
    assert.ok(gold.every((x) => x.c === 'rgb(240, 172, 95)'), JSON.stringify(gold));
    // (right-at-d first, so the math font is loaded before the row is laid out)
    await goTo(page, await idx(page, 'right-at-d')); await settle(page);
    await goTo(page, await idx(page, 'equal-at-d')); await settle(page);
    await page.waitForTimeout(300);
    const pink = await tints();
    assert.deepEqual(pink.map((x) => x.t), ['∡ADP', '∡ADQ']);
    assert.ok(pink.every((x) => x.c === 'rgb(238, 143, 198)'), JSON.stringify(pink));
    // the ∡ of ∡ADP keeps its place when "= 90°" is added
    const left = () => page.evaluate(() => {
      const rows = [...document.querySelectorAll('#hud .katex, #labels .katex')].filter((e) => /ADP/.test(e.textContent) && e.getBoundingClientRect().width > 0);
      return rows.length ? rows[rows.length - 1].getBoundingClientRect().left : null;
    });
    const a = await left();
    // on to right-at-d in the same playthrough (Continue), so the row really is rewritten in place
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.beatId === 'right-at-d' && document.body.dataset.mode === 'done', null, { timeout: 60000 });
    await page.waitForTimeout(300);
    const b = await left();
    assert.ok(a != null && b != null && Math.abs(a - b) < 1.5, `the row's left edge moved from ${a} to ${b} at ${vp.width}`);
    assert.match(await screen(page), /∡\s*ADP\s*=\s*∡\s*ADQ\s*=\s*90\s*[°∘]/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting "perpendicular" gets its own explanation and a cross; "parallel" gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="perp"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /^Each was drawn perpendicular to BY, not to the other/);
  assert.match(t, /are parallel/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="par"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Parallel\. Both are perpendicular to BY/);
  await b.ctx.close();
});

test('first-timer order: things are shown before they are named or asked about; directions name the control', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('ground-line', 'positions'); before('perp-word', 'how-many'); before('how-many', 'turn-tower'); before('protractor', 'why-one');
  before('why-one', 'theorem-on'); before('wheel', 'spokes'); before('off-line', 'off-guess'); before('off-guess', 'slide-foot');
  before('two-halves', 'aim'); before('aim', 'idea'); before('idea', 'mirror'); before('mirror', 'line-ap'); before('draw-pq', 'two-triangles'); before('two-triangles', 'sas'); before('suppose-two', 'no-more');
  before('tools', 'con-idea'); before('con-idea', 'on-arc1'); before('on-arc2', 'on-why'); before('off-arc2', 'your-turn');
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /I have to confess/);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g['turn-tower'].learn, /white handle/); assert.match(g['turn-tower'].teach, /white handle/);
  assert.match(g['slide-foot'].learn, /white dot F along ℓ/); assert.match(g['slide-foot'].teach, /white dot F along line ℓ/);
  // the theorem names, as in the chapter plan, and the earlier ideas they lean on
  for (const s of ['Perpendicular Through a Point on a Line', 'Two Perpendiculars Test', 'Protractor Postulate', 'Ruler Postulate']) assert.ok(all.includes(s), `names ${s}`);
  // the theorem cards are in the lesson's own words
  assert.match(g['theorem-on'].answer, /a line has exactly one perpendicular through each of its points/);
  assert.match(g['theorem-off'].answer, /a line has exactly one perpendicular through each point that is not on it/);
  assert.doesNotMatch(all, /there is exactly one line perpendicular to the line/);
  // ∡ is explained where it first appears
  const first = ids.find((id) => g[id] && g[id].learn && g[id].learn.includes('∡'));
  assert.match(g[first].learn, /∡ means “the measure of”/);
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /In a plane, through a point on a line: exactly one perpendicular/);
  assert.match(t, /Through a point off a line: exactly one perpendicular/);
  assert.match(t, /In space, a line has infinitely many perpendiculars/);
  assert.match(t, /an arc around P and two equal arcs/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
