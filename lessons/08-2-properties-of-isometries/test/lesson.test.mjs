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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch8l2-')), '08-2-properties-of-isometries'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 39;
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
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); await page.waitForTimeout(150); }
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(200);
}
const EXPLORE = {
  'line-drag': [[[-2, -2], [-1, -2]], [[0.6, 3.4], [1.4, 3.6]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { stretch: ['yes', 'no'], 'line-guess': ['between', 'not'], idea: ['tri', 'betw'], triangle: ['sss', 'no'], 'ruler-idea': ['xb2', 'ab2'], 'your-turn': ['yes', 'no'] };
const KEY = [['len', 'kept'], ['straight', 'kept'], ['angle', 'kept'], ['reads', 'changed'], ['place', 'changed']];
async function dragSel(page, from, to) {
  const a = await page.locator(from).first().boundingBox(), b = await page.locator(to).first().boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(500);
}
async function sort(page, pairs) { for (const [c, b] of pairs) await dragSel(page, `[data-card="${c}"]`, `[data-bin="${b}"]`); }
async function answer(page, id, wrong) {
  if (id === 'kept-changed') return sort(page, wrong ? [['len', 'changed'], ...KEY.slice(1)] : KEY);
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
  assert.equal(beats[1].id, 'lettering');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Properties of Isometries');
  assert.equal(await page.title(), 'Properties of Isometries');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, NAMES);
  assert.doesNotMatch(guide, /scott kim|\bkim\b/i, 'the designer’s name stays in the teacher’s background notes');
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
  const cases = [['stretch', 'no', /^The shape did change, but that is allowed/],
    ['line-guess', 'not', /^Here they land on a line/], ['line-guess', 'any', /^They land on a line, and B′ is still between/],
    ['idea', 'betw', /^That one needs the points on a line/], ['idea', 'refl', /^That works for reflections only/],
    ['triangle', 'no', /^Turned over, yes, but a mirror image can still be congruent/], ['triangle', 'cant', /^S\.S\.S\. needs only the three sides/],
    ['ruler-idea', 'ab2', /^A is not on the mirror/], ['ruler-idea', 'xb', /^B goes to B′, not to itself/],
    ['your-turn', 'no', /^True, no single mirror turns A into C/], ['your-turn', 'par', /^Crossing or parallel/]];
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

test('kept-changed: a kept card put in Changed, a changed card put in Kept, and the right sort each get their own caption', async () => {
  const cases = [[[['len', 'changed'], ...KEY.slice(1)], /^Look again: each stroke and its image carry the same teal length/],
    [[...KEY.slice(0, 3), ['reads', 'kept'], ['place', 'changed']], /^The image reads backward and sits somewhere else/],
    [KEY, /^Right\. Every stroke keeps its length and stays straight/]];
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'kept-changed');
  for (const [pairs, re] of cases) {
    await goTo(page, i); await settle(page);
    await sort(page, pairs);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting “not a reflection” gets its own explanation and a red cross; yes gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\..*some isometry/);
  await page.locator('[data-opt="no"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /an isometry need not be one reflection: two in a row also keep every distance/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="yes"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes\. Each reflection keeps every distance, so doing one and then the other keeps them too/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers on screen: CH 3 and C′H′ 2; the sums 1.4 + 2 = 3.4; the proof lines; 42°; stems 1.2 and 2.4', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const count = (t, s) => t.split(s).length - 1;
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  await at('isometry');
  const iso = await text(page, '#labels');
  assert.ok(count(iso, '3') >= 1 && count(iso, '2') >= 1, 'CH reads 3 and C′H′ reads 2');
  assert.equal(await at('line-drag'), 'exploring');
  assert.equal(count(await screen(page), '1.4 + 2 = 3.4'), 2, 'both sums read 1.4 + 2 = 3.4');
  await dragWorld(page, [-2, -2], [-1, -2]);
  assert.equal(count(await screen(page), '2.4 + 1 = 3.4'), 2, 'both sums read 2.4 + 1 = 3.4 after B moves');
  await dragWorld(page, [0.6, 3.4], [1.4, 3.6]);
  assert.equal(count(await screen(page), '2.4 + 1 = 3.4'), 2, 'the image sum still matches after the mirror turns');
  await at('zero');
  const z = await text(page, '#labels');
  for (const re of [/A′B′\s*\+\s*B′C′\s*>\s*A′C′/, /AB\s*\+\s*BC\s*=\s*AC/, /A′B′\s*\+\s*B′C′\s*=\s*A′C′/, /A′B′\s*\+\s*A′C′\s*=\s*B′C′/, /A′B′\s*=\s*0/]) assert.match(z, re);
  await at('cancel-2');
  assert.match(await text(page, '#labels'), /2A′B′\s*=\s*0/);
  await at('sub-2');
  assert.match(await text(page, '#labels'), /A′B′\s*\+\s*\(A′B′\s*\+\s*B′C′\)\s*=\s*B′C′/);
  await at('theorem3');
  assert.equal(count(await text(page, '#labels'), '42∘'), 2, 'both angles read 42°');
  await at('reflection-iso');
  assert.equal(count(await text(page, '#labels'), '1.2'), 2, 'the P’s stem and its image both read 1.2');
  await at('your-turn-why');
  assert.equal(count(await text(page, '#labels'), '2.4'), 2, 'A’s stem and C’s stem both read 2.4');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explore: Continue stays locked until B and the mirror have both moved, with a counter', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'line-drag')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  assert.match(await screen(page), /moved: 0 of 2/);
  await dragWorld(page, [-2, -2], [-1, -2]);
  assert.match(await screen(page), /moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0.6, 3.4], [1.4, 3.6]);
  assert.match(await screen(page), /moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wherever you put them, A′, B′ and C′ stay on a line/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before each trick, names defined, one honest confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  const order = ['lettering', 'kept-changed', 'pairs', 'transformation', 'square', 'stretch', 'isometry', 'reflection-iso', 'line-guess', 'line-drag', 'goal', 'idea', 'suppose',
    'facts', 'substitute', 'contradiction', 'middle-q', 'sub-2', 'cancel-2', 'zero', 'confess', 'theorem2', 'triangle', 'theorem4', 'angle-need', 'angle-idea', 'angle-do', 'theorem3',
    'keeps', 'ruler-need', 'ruler-idea', 'ruler-1', 'ruler-2', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];
  for (let k = 1; k < order.length; k++) before(order[k - 1], order[k]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  const conf = ids.filter((id) => g[id].learn && g[id].learn.includes('I have to confess'));
  assert.deepEqual(conf, ['confess']);
  for (const s of ['Isometry Betweenness Theorem', 'Isometry Triangle Theorem', 'Isometry Angle Theorem', 'Reflection Distance Theorem', 'Triangle Inequality Theorem', 'Betweenness of Points Theorem', 'S.S.S.']) assert.ok(all.includes(s), `names ${s}`);
  assert.match(g.transformation.learn, /\*transformation\*.*\*one-to-one correspondence\*/);
  assert.match(g.isometry.learn, /\*isometry\*.*“iso” means equal, “metry” measure/);
  assert.match(g.theorem2.learn, /collinear points \(points on one line\)/);
  // each trick is a question before it is done
  for (const id of ['goal', 'angle-need']) assert.match(g[id].learn, /\?/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['stretch', /may change the shape|is a transformation too/i], ['line-guess', /stay(s)? on a line|B′ between/], ['idea', /Triangle Inequality/], ['triangle', /S\.S\.S\.|congruent/], ['ruler-idea', /X and B′/], ['your-turn', /isometry image|two in a row/]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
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
  assert.match(t, /transformation pairs the points of two sets so that each point has exactly one partner/);
  assert.match(t, /isometry is a transformation that keeps distance\. Every reflection is an isometry/);
  assert.match(t, /Every isometry keeps collinearity, betweenness and angle measure/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
