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
const base = mkdtempSync(join(tmpdir(), 'ch13l2-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '13-2-cyclic-quadrilaterals');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 38;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 120000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
// each world label's own text, one entry per label
const labelTexts = (page) => page.evaluate(() => [...document.querySelectorAll('#labels > *')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }));
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// the readout rows, as text shown ({ PA: '2.55', kind: 'right', ... })
const rows = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 120000 });
  await page.waitForTimeout(200);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(250);
}
const THREE = [[[-2.2, 3.4], [-3.0, 2.8]], [[-3.0, 2.8], [-1.45, 2.65]], [[-1.5, 2.598], [-1.0, 1.2]]];
const EXPLORE = {
  'drag-d': THREE,
  'free-d': THREE,
  'slide-d': [[[-1.5, 2.598], [1.5, 2.598]], [[1.5, 2.598], [-0.521, 2.954]], [[-0.521, 2.954], [-2.819, 1.026]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { 'hook-q': ['yes', 'some'], 'four-guess': ['some', 'always'], 'sum-guess': ['same', 'wobbles'], 'proof-idea': ['insc', 'radii'], zeus: ['n95', 'n190'], 'your-turn': ['no', 'yesc'] };
async function answer(page, id, wrong) {
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
const NAMES = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded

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
  assert.equal(beats[1].id, 'vitruvian');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Cyclic Quadrilaterals');
  assert.equal(await page.title(), 'Cyclic Quadrilaterals');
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
          assert.equal(await nextLocked(page), false, `${id}: Continue unlocks after the explore`);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['four-guess', 'always', /^Sometimes\. Three of the corners already fix the circle/], ['four-guess', 'never', /^Sometimes\. Three of the corners/],
    ['proof-idea', 'radii', /^That doesn’t give the size of an angle on the circle/], ['proof-idea', 'tan', /^That doesn’t give the size/],
    ['zeus', 'n190', /^190° is the whole arc EUS/], ['zeus', 'n65', /not just arc US\. Half of 190° is 95°/], ['zeus', 'n85', /^That’s the angle across from Z/],
    ['your-turn', 'yesc', /^∠E and ∠C share the side EC, so they aren’t opposite/], ['your-turn', 'yess', /^Equal sides aren’t the test/]];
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
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('held guesses: the stance guess is judged at the end, the sum guess after the slide', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'hook-q')); assert.equal(await settle(page), 'asking');
  await page.locator('[data-opt="no"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box/);
  await goTo(page, await idx(page, 'sum-guess')); assert.equal(await settle(page), 'asking');
  await page.locator('[data-opt="wobbles"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Now slide D/);
  await goTo(page, await idx(page, 'slide-d')); assert.equal(await settle(page), 'exploring');
  await explore(page, 'slide-d');
  assert.match(await text(page, '#caption'), /^Each angle changes, but one grows exactly as much as the other shrinks/);
  // pose-resolved rebuilds the beats before it, the saved stance pick included, and judges it
  await goTo(page, await idx(page, 'pose-resolved')); await settle(page);
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'pose-resolved');
  assert.match(await text(page, '#caption'), /^Yes, for anyone standing evenly/);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt]').length), 3);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting “∡E + ∡C = 180°” gets its own explanation and a red cross; “No” gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. ECHO is a rhombus, and ∡E\s*=\s*112∘\. Is ECHO cyclic\?/);
  await page.locator('[data-opt="yesc"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /share the side EC, so they aren’t opposite\. The opposite angles are ∠E and ∠H, and they add to 224°/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await goTo(page, i + 1); await settle(page);
  assert.match(await text(page, '#caption'), /so that says nothing\. The test needs ∠E and ∠H\./);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="no"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right\. A rhombus is a parallelogram, so its opposite angles are equal: ∡H\s*=\s*112∘ too, and 112° \+ 112° = 224°/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson’s numbers on screen: 95° and 85° summing to 180°, the free drag’s sums, ZEUS’s 60°, 130°, 95°, 85°, and the proof lines', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  assert.equal(await at('slide-d'), 'exploring');
  let r = await rows(page);
  assert.equal(r.A, '95°'); assert.equal(r.C, '85°'); assert.equal(r.sum, '180°');
  assert.match(await screen(page), /spots: 0 of 3/);
  await dragWorld(page, [-1.5, 2.598], [1.5, 2.598]);
  r = await rows(page);
  assert.equal(r.A, '65°'); assert.equal(r.C, '115°'); assert.equal(r.sum, '180°');
  assert.match(await screen(page), /spots: 1 of 3/);
  await dragWorld(page, [1.5, 2.598], [1.3, 2.69]);
  assert.match(await screen(page), /spots: 1 of 3/, 'a spot less than 20° from another does not count');
  assert.equal(await at('free-d'), 'exploring');
  r = await rows(page);
  assert.equal(r.place, 'outside'); assert.equal(r.B, '95°'); assert.equal(r.D, '69°'); assert.equal(r.sum, '164°');
  await dragWorld(page, [-2.2, 3.4], [-1.45, 2.65]);
  r = await rows(page);
  assert.equal(r.place, 'onthecircle'); assert.equal(r.D, '85°'); assert.equal(r.sum, '180°');
  await dragWorld(page, [-1.5, 2.598], [-1.0, 1.2]);
  r = await rows(page);
  assert.equal(r.place, 'inside'); assert.ok(Math.abs(parseFloat(r.D) - 119.5) <= 1.5, `inside ∡D ${r.D}`); assert.ok(parseFloat(r.sum) > 200, `inside sum ${r.sum}`); // the drag lands within a pixel of (−1.0, 1.2)
  assert.match(await screen(page), /places: 2 of 3/);
  assert.equal(await nextLocked(page), true);
  await at('whole');
  const w = await text(page, '#labels');
  assert.match(w, /∡\s*A\s*\+\s*∡\s*C\s*=\s*2\s*1[\s​]*\(\s*360∘\s*\)/); assert.match(w, /∡\s*A\s*\+\s*∡\s*C\s*=\s*180∘/);
  assert.equal(await at('zeus'), 'asking');
  const z = await labelTexts(page);
  assert.ok(z.includes('60∘') && z.includes('130∘'), `labels 60° and 130° (${z.join(' | ')})`);
  await at('zeus-u');
  const u = await text(page, '#labels');
  assert.match(u, /95∘\s*\+\s*∡\s*U\s*=\s*180∘/); assert.match(u, /∡\s*U\s*=\s*180∘\s*−\s*95∘\s*=\s*85∘/);
  await at('indirect-eq');
  assert.match(await text(page, '#labels'), /∡\s*AEC\s*=\s*∡\s*D/);
  await at('confess');
  assert.match(await text(page, '#labels'), /∡\s*D\s*>\s*∡\s*AEC/);
  await at('mars-swap');
  assert.match(await text(page, '#labels'), /∡\s*M\s*\+\s*∡\s*R\s*=\s*180∘/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before each proof, words defined, one confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['vitruvian', 'pose', 'hook-q', 'four-guess', 'drag-d', 'cyclic-quad', 'opposite', 'sum-guess', 'slide-d', 'both-pairs', 'proof-need', 'proof-idea',
    'arc-a', 'arc-c', 'add', 'factor', 'whole', 'zeus', 'zeus-u', 'converse-q', 'free-d', 'indirect-need', 'indirect-idea', 'indirect-e', 'indirect-eq', 'contradiction', 'confess',
    'card', 'mars-need', 'mars', 'mars-base', 'mars-swap', 'pose-resolved', 'your-turn', 'your-turn-why', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.equal((all.match(/I have to confess/g) || []).length, 1, 'one confession, where the skipped case is taken up');
  for (const [id, re] of [['cyclic-quad', /\*cyclic quadrilateral\*/], ['opposite', /As in any quadrilateral, .* opposite angles/]]) assert.match(g[id].learn, re, id);
  assert.match(g['mars-need'].learn, /^Is every isosceles trapezoid cyclic\?/, 'the MARS proof opens with what it needs');
  assert.match(g['proof-need'].learn, /\?/, 'the need is posed before the proof');
  assert.match(g['proof-idea'].learn, /\?$/, 'the idea is posed as a question');
  assert.match(g['indirect-idea'].learn, /\?$/, 'the stand-in point is posed as a question before E is drawn');
  assert.match(g.vitruvian.learn, /Leonardo da Vinci/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['hook-q', /isosceles trapezoid|for anyone/i], ['four-guess', /sometimes/i], ['sum-guess', /180|stays the same/i], ['proof-idea', /inscribed/i],
    ['zeus', /95/], ['your-turn', /224|not cyclic/i]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('pose-resolved'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /Every triangle is cyclic, but a quadrilateral may not be/);
  assert.match(t, /cyclic exactly when a pair of its opposite angles add to 180°/);
  assert.match(t, /each opposite angle is half of its arc, and the two arcs make the whole 360° circle/);
  assert.match(t, /Every isosceles trapezoid is cyclic; rhombus ECHO, with opposite angles of 112°, is not/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
