import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from '../../shared/test/helpers.mjs';
const FIG = createRequire(import.meta.url)('../src/figures.js');

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = join(here, '..', 'shared');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the quote is looked up by folder name; "../shared/src/ch6.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch11l2-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '11-2-the-pythagorean-theorem-revisited');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 34;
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
// corner C rides the half circle on AB: center (0, −1.5), radius 4; theta 70 is home (∡A = 35°)
const onC = (deg) => [4 * Math.cos(deg * RAD), -1.5 + 4 * Math.sin(deg * RAD)];
async function explore(page, id) {
  if (id === 'drag-proof') { await dragWorld(page, onC(70), onC(50)); await dragWorld(page, onC(50), onC(110)); await dragWorld(page, onC(110), onC(90)); return; }
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'hook-question': ['yes', 'no'], 'idea-guess': ['leg', 'alt'], 'leg-b': ['cy', 'cx'], 'pieces-guess': ['c', 'ab'], 'your-turn': ['c10', 'c14'] };
const TAP = {};
async function answer(page, id, wrong) {
  if (TAP[id]) return tapWorld(page, TAP[id][wrong ? 1 : 0]);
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
  assert.equal(beats[1].id, 'oldest-book');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Pythagorean Theorem Revisited');
  assert.equal(await page.title(), 'The Pythagorean Theorem Revisited');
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
  const cases = [['idea-guess', 'alt', /^That gives the altitude’s square\. For a leg’s square, use the Leg Mean Corollary/],
    ['idea-guess', 'aa', /^A\.A\. gives similar triangles, but no square by itself\./],
    ['leg-b', 'cx', /^x is the other leg’s projection\. Leg b’s own projection is y/], ['leg-b', 'xy', /^The product of the two pieces is the altitude’s square\./],
    ['pieces-guess', 'h', /^h stands up from AB; it isn’t made of the pieces\./], ['pieces-guess', 'ab', /^The legs together are longer than the hypotenuse\./],
    ['your-turn', 'c100', /^100 is c\s*2, not c\. Take the root that isn’t negative: c\s*=\s*√?\s*100[\s​]*=\s*10\s*\./]];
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

test('your turn: the tempting 14 gets its own explanation and a red cross; 10 gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="c14"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^14 adds the sides, but the theorem adds their squares: 6\s*2\s*\+\s*8\s*2\s*=\s*100\s*,\s*so the diagonal is 10\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  // the next two beats say why: squares add, not the legs; and 14 breaks the Triangle Inequality Theorem
  await goTo(page, i + 1); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Why not 14\? The diagonal is a hypotenuse, and the theorem adds the legs’ squares/);
  let t = await screen(page);
  assert.match(t, /36\s*\+\s*64\s*=\s*100/); assert.match(t, /100[\s​]*=\s*10/);
  await goTo(page, i + 2); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^The legs’ squares add up to c\s*2, but the legs themselves don’t add up to c: by the Triangle Inequality Theorem, c is less than 6\s*\+\s*8/);
  assert.match(await screen(page), /6\s*\+\s*8\s*=\s*14/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="c10"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^It’s 10: 6\s*2\s*\+\s*8\s*2\s*=\s*36\s*\+\s*64\s*=\s*100\s*=\s*c\s*2\s*,\s*so c\s*=\s*√?\s*100[\s​]*=\s*10\s*\./);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the held guess: the hook pick waits, until the resolve judges it', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'hook-question')); await settle(page);
  await page.locator('[data-opt="no"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box until the end of the lesson\./);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Moving areas is one way, not the only way\. Proportions of similar triangles gave/);
  assert.match(await screen(page), /9\s*\+\s*16\s*=\s*25/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the lesson\'s numbers and moving equations: 3² = 5 · 1.8, 4² = 5 · 3.2, 5 · (1.8 + 3.2) = 25; then c(x + y) = c · c = c²', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const T = FIG.T345, c = FIG.cut(T.A, T.B, T.C), r = (v) => Math.round(v * 1000) / 1000;
  assert.deepEqual([r(c.a), r(c.b), r(c.c), r(c.x), r(c.y)], [3, 4, 5, 1.8, 3.2]);
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return screen(page); };
  let t = await at('do-345-alt');
  assert.match(t, /1\.8/); assert.match(t, /3\.2/);
  t = await at('do-345-a');
  assert.match(t, /3\s*2\s*=\s*5\s*⋅\s*1\.8/); assert.match(t, /both sides are 9/);
  t = await at('do-345-b');
  assert.match(t, /4\s*2\s*=\s*5\s*⋅\s*3\.2/);
  t = await at('do-345-fill');
  assert.match(t, /5\s*⋅\s*\(1\.8\s*\+\s*3\.2\)/); assert.match(t, /=\s*5\s*⋅\s*5\s*=\s*25/);
  t = await at('factor');
  assert.match(t, /c\(x\s*\+\s*y\)/);
  t = await at('substitute');
  assert.match(t, /a\s*2\s*\+\s*b\s*2\s*=\s*c\s*⋅\s*c/);
  t = await at('square');
  assert.match(t, /a\s*2\s*\+\s*b\s*2\s*=\s*c\s*2/);
  t = await at('scale-k-2');
  assert.match(t, /\(ka\)\s*2\s*\+\s*\(kb\)\s*2\s*=\s*\(kc\)\s*2/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explore: Continue stays locked until C has made three new shapes, and the readout keeps each pair equal', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-proof')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, onC(70), onC(50));
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, onC(50), onC(70));
  assert.equal(await nextLocked(page), true, 'going back home is not a new shape');
  const pairs = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent; }).filter((s) => /=.*=/.test(s)));
  assert.equal(pairs.length, 3, `three readout rows: ${pairs}`);
  for (const p of pairs) { const n = p.match(/\d+\.\d\d/g); assert.equal(n.length, 2, p); assert.equal(n[0], n[1], `a pair stays equal: ${p}`); }
  await dragWorld(page, onC(70), onC(110));
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, onC(110), onC(90));
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Every shape agrees\. Now let’s see why it must/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, numbers before letters, names and words defined, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('squares-recall', 'hook-question'); before('hook-question', 'resolve'); before('need', 'idea-guess'); before('idea-guess', 'do-345-alt');
  before('do-345-fill', 'general'); before('project', 'drag-proof'); before('drag-proof', 'leg-a'); before('leg-a', 'leg-b'); before('leg-b', 'add');
  before('add', 'factor'); before('factor', 'pieces-guess'); before('pieces-guess', 'substitute'); before('substitute', 'square'); before('square', 'qed');
  before('triple-def', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'your-turn-short'); before('scale-copy', 'scale-k'); before('scale-k', 'resolve');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  // the similarity facts rest on the Side-Splitter Theorem, proved with areas: the proof is new in method, not area-free
  assert.doesNotMatch(all, /similar triangles alone|with no areas?\b(?! cut)|no area at all|proportions alone|by themselves/i);
  assert.ok(!ids.some((id) => g[id].learn && g[id].learn.includes('I have to confess')), 'this lesson takes nothing back');
  for (const s of ['Leg Mean Corollary', 'Means-Extremes Property', 'distributive property', 'Betweenness of Points Theorem', 'Triangle Inequality Theorem', 'Converse of the Pythagorean Theorem']) assert.ok(all.includes(s), `names ${s}`);
  assert.ok(g['triple-def'].learn.includes('*Pythagorean triple*'));
  assert.match(g['scale-k'].learn, /any counting number \$k\$ \(1, 2, 3, …\)/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['hook-question', /for every right triangle/i], ['idea-guess', /geometric mean|Leg Mean/], ['leg-b', /b\^2 = c\\,y/], ['pieces-guess', /x \+ y = c/], ['your-turn', /\b10\b/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 3), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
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
  assert.match(t, /Each leg’s square is c times its projection/);
  assert.match(t, /the pieces fill the hypotenuse/);
  assert.match(t, /A Pythagorean triple times any counting number is still a triple: 3, 4, 5 gives 6, 8, 10\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});
