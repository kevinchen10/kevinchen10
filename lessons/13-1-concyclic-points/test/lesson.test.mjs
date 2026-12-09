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
const base = mkdtempSync(join(tmpdir(), 'ch13l1-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '13-1-concyclic-points');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 41;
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
const EXPLORE = {
  'two-stones': [[[-1.6, 1.0], [-0.5, 0.7]], [[-0.5, 0.7], [-0.1, -0.75]]],
  'drag-shape': [[[0.8, 2.0], [1.2, 0.69]], [[1.2, 0.69], [-3.4, 1.2]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { 'how-many': ['three', 'two'], 'prove-idea': ['sas', 'radii'], 'third-guess': ['through', 'near'], 'right-guess': ['mid', 'inside'], 'right-need': ['rect', 'rhombus'], 'build-idea': ['pb', 'ab'], 'your-turn': ['five', 'rt73'] };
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
  assert.equal(beats[1].id, 'stonehenge');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Concyclic Points');
  assert.equal(await page.title(), 'Concyclic Points');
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
  const cases = [['prove-idea', 'sss', /^S\.S\.S\. needs PA = PB already/], ['prove-idea', 'radii', /^That assumes the very circle we are trying to prove exists/],
    ['third-guess', 'near', /^It always passes through P exactly/], ['third-guess', 'depends', /^It always passes through P exactly/],
    ['build-idea', 'ab', /^Those lines don’t keep equal distances from the corners/], ['build-idea', 'perp', /^Those lines don’t keep equal distances/],
    ['your-turn', 'rt73', /^That used all of KR = 8 as a leg/], ['your-turn', 'three', /^OK is the longest side of a right triangle whose legs are 3 and 4/],
    ['your-turn', 'four', /^OK is the longest side of a right triangle/],
    ['right-need', 'rhombus', /^A rhombus’s diagonals cut each other in half, but they needn’t be equal/], ['right-need', 'trap', /^A trapezoid’s diagonals don’t cut each other in half/]];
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

test('held guesses: the stone count is judged after the third stone, the right-triangle guess after the drag', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'how-many')); assert.equal(await settle(page), 'asking');
  await page.locator('[data-opt="two"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box/);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt]').length), 4);
  // three-stones rebuilds the beats before it, the saved pick included, and judges it
  await goTo(page, await idx(page, 'three-stones')); await settle(page);
  assert.equal(await page.evaluate(() => document.body.dataset.beatId), 'three-stones');
  assert.match(await text(page, '#caption'), /^Two stones leave a whole line of possible centers/);
  await goTo(page, await idx(page, 'right-guess')); assert.equal(await settle(page), 'asking');
  await page.locator('[data-opt="inside"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Now test it/);
  await goTo(page, await idx(page, 'drag-shape'));
  assert.equal(await settle(page), 'exploring');
  await explore(page, 'drag-shape');
  assert.match(await text(page, '#caption'), /^For a right triangle P lands exactly on the midpoint of the longest side/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting √73 gets its own explanation and a red cross; 5 gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. O is the circumcenter of △PKR, and E is the midpoint of KR\. KR = 8 and OE = 3\. How long is OK\?/);
  await page.locator('[data-opt="rt73"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /all of KR = 8 as a leg.*KE as a leg, which is only half of KR/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="five"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right: OK = 5/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson’s numbers on screen: PA = PB on l1, the 90° snap, KR = 8 and OE = 3, OK² = 4² + 3², OK = 5', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  assert.equal(await at('two-stones'), 'exploring');
  assert.match(await screen(page), /spots: 0 of 2/);
  await dragWorld(page, [-1.6, 1.0], [-0.5, 0.7]);
  let r = await rows(page);
  assert.equal(r.PA, '2.55'); assert.equal(r.PB, '2.55');
  assert.match(await screen(page), /spots: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-0.5, 0.7], [-0.5, 1.2]);
  assert.match(await screen(page), /spots: 1 of 2/, 'a spot too close to the first does not count');
  assert.match(await text(page, '#caption'), /^That’s the same spot as before\. Try one farther along/, 'a spot too close to the first is called the same spot');
  await dragWorld(page, [-0.5, 1.2], [-0.1, -0.75]);
  r = await rows(page);
  assert.equal(r.PA, r.PB);
  assert.match(await screen(page), /spots: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.equal(await at('drag-shape'), 'exploring');
  r = await rows(page);
  assert.equal(r.kind, 'acute'); assert.equal(r.A, '47°'); assert.equal(r.B, '64°'); assert.equal(r.C, '69°');
  assert.match(await screen(page), /shapes: 1 of 3/);
  await dragWorld(page, [0.8, 2.0], [1.2, 0.69]);
  r = await rows(page);
  assert.equal(r.kind, 'right'); assert.equal(r.C, '90°');
  await dragWorld(page, [1.2, 0.69], [-3.4, 1.2]);
  r = await rows(page);
  assert.equal(r.kind, 'obtuse'); assert.equal(r.A, '108°');
  assert.match(await screen(page), /shapes: 3 of 3/);
  assert.equal(await at('your-turn'), 'asking');
  const yt = await labelTexts(page);
  assert.ok(yt.includes('8') && yt.includes('3'), `labels 8 and 3 (${yt.join(' | ')})`);
  await at('your-turn-why');
  assert.match(await text(page, '#labels'), /OK\s*2\s*=\s*4\s*2\s*\+\s*3\s*2/);
  assert.ok((await labelTexts(page)).includes('4'), 'the label 4 on KE');
  await at('your-turn-done');
  const d = await text(page, '#labels');
  assert.match(d, /OK\s*2\s*=\s*25/); assert.match(d, /OK\s*=\s*5/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before each trick, words defined, one confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['stonehenge', 'concyclic', 'how-many', 'one-stone', 'two-stones', 'two-line', 'chord-centers', 'third-stone', 'three-stones', 'prove-need', 'prove-idea',
    'sas-ab', 'sas-bc', 'chain', 'cyclic', 'words', 'theorem', 'third-guess', 'third-why', 'concurrent', 'right-guess', 'drag-shape', 'right-need', 'right-why', 'right-rect', 'right-angles', 'right-equal', 'right-circle',
    'confess', 'build-need', 'build-idea', 'build-1', 'build-2', 'build-3', 'stonehenge-back', 'your-turn', 'your-turn-why', 'your-turn-done', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.equal((all.match(/I have to confess/g) || []).length, 1, 'one confession, where the drawing is taken back');
  for (const [id, re] of [['concyclic', /\*concyclic\*/], ['cyclic', /\*cyclic\*/], ['words', /\*inscribed\*.*\*circumscribed\*.*\*circumcircle\*.*\*circumcenter\*/], ['concurrent', /\*concurrent\*/]]) assert.match(g[id].learn, re, id);
  assert.match(g['prove-need'].learn, /\?/, 'the need is posed before the proof');
  assert.match(g['right-need'].learn, /\?$/, 'the need is posed before D is built');
  assert.match(g['right-why'].learn, /^Make one: extend BM/);
  assert.match(g['build-idea'].learn, /^What should we construct first/, 'the idea is posed as a question');
  // nothing before a guess gives its answer away
  for (const [id, re] of [['how-many', /three stones|3 stones/i], ['prove-idea', /S\.A\.S/], ['third-guess', /through P too|passes through P/i], ['right-guess', /longest side/i],
    ['build-idea', /perpendicular bisectors of two/i], ['your-turn', /OK = 5|is 5/], ['right-need', /rectangle/i]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('stonehenge-back'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /Every triangle is cyclic/);
  assert.match(t, /circumcenter, is where the perpendicular bisectors of the sides meet/);
  assert.match(t, /Acute: inside\. Right: the midpoint of the longest side\. Obtuse: outside/);
  assert.match(t, /construct two perpendicular bisectors, then open the compass from their crossing to a corner/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
