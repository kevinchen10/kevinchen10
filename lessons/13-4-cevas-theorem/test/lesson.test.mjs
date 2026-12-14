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
const base = mkdtempSync(join(tmpdir(), 'ch13l4-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '13-4-cevas-theorem');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 36;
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
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\u2060/g, '').replace(/[\s\u200B]+/g, ' ').trim(); }, sel); // the player puts a word joiner before punctuation after a formula
// each world label's own text, one entry per label
const labelTexts = (page) => page.evaluate(() => [...document.querySelectorAll('#labels > *')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/[\s\u200B]+/g, ' ').trim(); }));
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// the readout rows, as text shown ({ r1: '2.00', prod: '1.50', meets: 'meetings:0of2', ... })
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
  'ratio-explore': [[[0, -2], [-0.45, -2]], [[0.871, 0.519], [1.233, -0.04]], [[-0.5, -2], [-0.05, -2]]],
};
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const [a, b] of EXPLORE[id]) await dragWorld(page, a, b);
}
const OPT = { 'hook-q': ['yes', 'cant'], 'proof-idea': ['sim', 'cong'], 'your-turn': ['n6', 'n5'] };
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
  assert.equal(beats[1].id, 'euclid-known');
  assert.equal(await page.evaluate(() => window.LESSON.title), "Ceva's Theorem");
  assert.equal(await page.title(), "Ceva's Theorem");
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, NAMES);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    const m = await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), NAMES, `beat ${i}`);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    if (m === 'asking') { await answer(page, id, false); await finishGuess(page); }
    else if (m === 'exploring') await explore(page, id);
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
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    if (m === 'asking') { await answer(page, id, false); await finishGuess(page); }
    else if (m === 'exploring') await explore(page, id);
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
        } else if (!wrong) {
          // a beat whose caption changes after its own reveal (the held guess judged at the end)
          await page.waitForTimeout(100);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} at the end: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['proof-idea', 'cong', /^Congruent triangles give equal lengths, not ratios/], ['proof-idea', 'pyth', /^The Pythagorean Theorem gives squares of lengths, not ratios/],
    ['your-turn', 'n5', /^5 comes from adding 2 and 3\. But Ceva’s Theorem multiplies the ratios/], ['your-turn', 'n16', /^That’s IA\s*AP\s*, upside down/],
    ['your-turn', 'n15', /^That divides 3 by 2\. Ceva’s Theorem multiplies/]];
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

test('the held guess: saved at the two triangles (miss and meet), judged at the end by measuring the drawing, 4/2 · 2/3 · 3/4 = 1', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'hook-q')); assert.equal(await settle(page), 'asking');
  assert.match(await text(page, '#caption'), /^In one triangle the cevians miss; in the other they meet\. Could the six pieces on the sides alone tell which is which\?/);
  assert.match(await screen(page), /Yes, the lengths decide.*No, angles matter too.*Can’t tell without drawing/);
  const labs = await labelTexts(page);
  assert.ok(labs.includes('they miss') && labs.includes('they meet'), `the two triangles are named (${labs.join(' | ')})`);
  for (const s of ['4', '2', '3']) assert.ok(!labs.includes(s), `no made-up lengths before the guess (${labs.join(' | ')})`);
  assert.equal(labs.filter((x) => x === 'A').length, 2, 'two triangles ABC');
  await page.locator('[data-opt="cant"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box/);
  await goTo(page, await idx(page, 'hook-resolved'));
  assert.equal(await settle(page), 'done');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt]').length), 3);
  assert.match(await text(page, '#caption'), /^The lengths decide it\. Measured where the cevians meet, the product is 1; where they missed, it was 1\.5/);
  const labs2 = await labelTexts(page);
  for (const [s, k] of [['4', 2], ['2', 2], ['3', 2]]) assert.equal(labs2.filter((x) => x === s).length, k, `two measured labels ${s} (${labs2.join(' | ')})`);
  const eq = await text(page, '#labels');
  assert.match(eq, /2\s*4\s*⋅\s*3\s*2\s*⋅\s*4\s*3/); assert.match(eq, /=\s*1/);
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, await idx(b.page, 'hook-q')); await settle(b.page);
  await b.page.locator('[data-opt="yes"]').click();
  await finishGuess(b.page);
  await goTo(b.page, await idx(b.page, 'hook-resolved')); await settle(b.page);
  await b.page.waitForTimeout(300);
  assert.match(await text(b.page, '#caption'), /^Right\. Measured where the cevians meet, the product is 1; where they missed, it was 1\.5/);
  await b.ctx.close();
});

test('your turn: the tempting 5 gets its own explanation and a red cross; 6 gets a check; the why multiplies 2 and 3', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. Cevians PR, OA and IE of △POI meet at one point\. EO = 2 [·⋅] PE and RI = 3 [·⋅] OR\. IA is how many times AP\?/);
  const labs = await labelTexts(page);
  for (const s of ['PE', '2⋅PE', 'OR', '3⋅OR', '?']) assert.ok(labs.includes(s), `label ${s} (${labs.join(' | ')})`);
  await page.locator('[data-opt="n5"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /5 comes from adding 2 and 3.*the 2 and the 3 multiply/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await goTo(page, i + 1); await settle(page);
  await page.waitForTimeout(300);
  const why = await text(page, '#labels');
  assert.match(why, /2\s*1\s*⋅\s*3\s*1\s*⋅\s*AP\s*IA\s*=\s*1/);
  assert.match(why, /AP\s*IA\s*=\s*2\s*⋅\s*3\s*=\s*6/);
  assert.match(await text(page, '#caption'), /Ratios multiply; they don’t add\.$/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="n6"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right: IA = 6 [·⋅] AP/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson’s numbers on screen: ratios 2, 1, 0.75 and product 1.50; meetings at 1.00; the proof lines; Y′C = YC', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  await at('three-ratios');
  let r = await rows(page);
  assert.equal(r.r1, '2.00'); assert.equal(r.r2, '1.00'); assert.equal(r.r3, '0.75');
  assert.equal(await at('ratio-explore'), 'exploring');
  r = await rows(page);
  assert.equal(r.prod, '1.50');
  assert.match(await screen(page), /meetings: 0 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0, -2], [-0.45, -2]);
  r = await rows(page);
  assert.equal(r.r2, '0.67'); assert.equal(r.prod, '1.00', 'Y clicks onto the spot that makes the product 1');
  assert.match(await screen(page), /meetings: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0.871, 0.519], [1.233, -0.04]);
  r = await rows(page);
  assert.equal(r.r3, '0.50'); assert.equal(r.prod, '0.67', 'they miss');
  assert.match(await screen(page), /meetings: 1 of 2/);
  await dragWorld(page, [-0.5, -2], [-0.05, -2]);
  r = await rows(page);
  assert.equal(r.r2, '1.00'); assert.equal(r.prod, '1.00');
  assert.match(await screen(page), /meetings: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Each time they met, the product of the ratios was exactly 1/);
  await at('sim-4');
  const four = await labelTexts(page);
  for (const re of [/^XB\s*AX\s*=\s*BD\s*AP$/, /^ZA\s*CZ\s*=\s*AP\s*CE$/, /^BC\s*BY\s*=\s*CE\s*YP$/, /^YC\s*BC\s*=\s*YP\s*BD$/]) assert.ok(four.some((s) => re.test(s)), `a line ${re} (${four.join(' | ')})`);
  await at('cancel-right');
  assert.ok((await labelTexts(page)).some((s) => /^XB\s*AX\s*⋅\s*YC\s*BY\s*⋅\s*ZA\s*CZ\s*=\s*1$/.test(s)), 'the product is 1');
  await at('divide');
  assert.ok((await labelTexts(page)).some((s) => /^Y′C\s*BY′\s*=\s*YC\s*BY$/.test(s)), 'BY′/Y′C = BY/YC');
  await at('means-extremes');
  assert.ok((await labelTexts(page)).some((s) => /^BC\s*⋅\s*YC\s*=\s*BC\s*⋅\s*Y′C$/.test(s)), 'BC · YC = BC · Y′C');
  await at('same-length');
  assert.ok((await labelTexts(page)).some((s) => /^Y′C\s*=\s*YC$/.test(s)), 'Y′C = YC');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need and idea before each trick, words defined, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['euclid-known', 'ceva-new', 'cevian-word', 'six-pieces', 'meet-or-miss', 'hook-q', 'three-ratios', 'ratio-explore', 'ceva-card', 'two-ways',
    'proof-need', 'proof-idea', 'parallels', 'd-and-e', 'sim-1', 'sim-2', 'sim-3', 'sim-4', 'multiply', 'cancel-left', 'cancel-right',
    'converse-need', 'converse-idea', 'two-products', 'divide', 'add-one', 'bc', 'means-extremes', 'same-length', 'same-point', 'hook-resolved', 'your-turn', 'your-turn-why', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back, so no confession');
  assert.match(g['cevian-word'].learn, /\*cevian\*/);
  assert.match(g['proof-need'].learn, /share no lengths/, 'the need is stated before the trick');
  assert.match(g['proof-idea'].learn, /\?$/, 'the idea is posed as a question');
  assert.match(g['converse-need'].learn, /Must AY pass through P too\?/);
  assert.match(g['converse-idea'].learn, /^Which cevian from A surely passes through P\?.*Is Y′ the point Y\?$/);
  assert.match(g['add-one'].learn, /^Each top lacks its bottom piece to make all of BC/, 'the purpose comes before the trick');
  for (const [id, name] of [['sim-1', 'A.A. Similarity Theorem'], ['ceva-card', 'Ceva’s Theorem'], ['means-extremes', 'Means-Extremes Property'], ['same-point', 'Ruler Postulate'], ['euclid-known', 'Euclid'], ['ceva-new', 'Giovanni Ceva']]) assert.ok(g[id].learn.includes(name), `${id} names ${name}`);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['hook-q', /product|lengths decide/i], ['proof-idea', /similar/i], ['your-turn', /\b6\b|six times/i]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('hook-resolved'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /A cevian runs from a corner of a triangle to a point on the side across from it/);
  assert.match(t, /Three cevians meet exactly when the three side ratios, read going around, multiply to 1/);
  assert.match(t, /parallels make similar triangles, and the lengths cancel/);
  assert.match(t, /test whether cevians meet from lengths alone/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
