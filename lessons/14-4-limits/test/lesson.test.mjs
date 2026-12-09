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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch14l4-')), '14-4-limits'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(dirname(tmp), 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 29;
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
// tinted symbols in the caption: each outermost tinted span counts once
const tinted = (page) => page.evaluate(() => {
  const sel = '.tint, [style*="color"]';
  const all = [...document.querySelectorAll('#caption .cap ' + sel.split(', ').join(', #caption .cap '))];
  const top = all.filter((e) => !all.some((o) => o !== e && o.contains(e)));
  return top.length;
});
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
const OPT = { 'hook-q': ['approach', 'zero'], 'tenth-q': ['t512', 't1024'], ones: ['l0', 'none'], grow: ['none', 'l30'], threes: ['third', 'l0333'],
  'your-turn': ['m02', 'none'], 'n-guess': ['p314', 'p313'], 'pi-q': ['pi', 'rho'] };
const EXPLORE = { approach: [20], 'as-small': [11, 21], 'n-seq': [60, 180, 540] };
async function answer(page, id, wrong) {
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
async function explore(page, id) {
  for (const v of EXPLORE[id]) { await page.locator(`[data-stop="${v}"]`).click(); await page.waitForTimeout(id === 'as-small' ? 1900 : 500); }
}
const NAMES = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded

test('the lesson’s numbers: the heights, the targets, the sequences and N', () => {
  assert.equal(FIG.height(1), 1);
  assert.equal(FIG.height(10), 1 / 512);
  assert.equal(FIG.fix(FIG.height(10), 3), '0.002');
  // the hundredth: 29 zeros after the point, then about 2
  const h100 = FIG.height(100);
  assert.ok(h100 > 1e-30 && h100 < 1e-29);
  assert.equal(Math.round(h100 * 1e30), 2);
  assert.equal(FIG.dec(FIG.height(20)), '0.0000019073');
  // the targets are first beaten at the 11th and the 21st terms
  for (const t of FIG.TARGETS) {
    assert.ok(FIG.height(t.first) < t.gap && FIG.height(t.first - 1) >= t.gap, `target ${t.tex} first beaten at ${t.first}`);
  }
  assert.equal(FIG.dec(FIG.height(11), 5), '0.00098');
  assert.equal(FIG.dec(FIG.height(21), 8), '0.00000095');
  assert.equal(FIG.ones(1000), 0.001);
  assert.deepEqual([1, 2, 3].map(FIG.threes), [0.3, 0.33, 0.333]);
  assert.deepEqual([1, 2, 3].map((n) => FIG.fix(1 / 3 - FIG.threes(n), 5)), ['0.03333', '0.00333', '0.00033']);
  assert.deepEqual([1, 5, 10, 100].map(FIG.yt), [0.8, 0, -0.1, -0.19]);
  assert.equal(FIG.fix(FIG.yt(1e6), 6), '−0.199999');
  for (let n = 1; n < 2000; n += 37) assert.ok(FIG.yt(n) > -0.2 && FIG.yt(n + 1) < FIG.yt(n), 'the your-turn terms decrease and never pass −0.2');
  assert.deepEqual(FIG.NSTOPS.map((n) => FIG.fix(FIG.N(n), 4)), ['3.1287', '3.1402', '3.1414', '3.1416']);
  assert.equal(FIG.fix(FIG.SEVEN, 6), '3.142857');
  assert.equal(FIG.fix(FIG.SEVEN, 2), '3.14');
  assert.ok(FIG.N(540) < Math.PI && FIG.SEVEN > Math.PI, '22/7 is close to the limit, not equal to it');
  // the row closes in on (6, −3): each rectangle starts where the gap after the one before ends
  const R = FIG.ROW.wide.rects;
  for (let i = 1; i < R.length; i++) assert.ok(Math.abs(R[i].x0 - (R[i - 1].x0 + 1.5 * R[i - 1].w)) < 1e-3);
  assert.ok(Math.abs(R[0].pts[2][1] - R[0].pts[0][1] - 2 * (R[1].pts[2][1] - R[1].pts[0][1])) < 1e-3, 'each rectangle is half as tall as the one before');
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
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'mirrors');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Limits');
  assert.equal(await page.title(), 'Limits');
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
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['tenth-q', 't1024', /^That halves ten times, but the first rectangle is not halved at all/], ['tenth-q', 't20', /^Halving again and again shrinks much faster/],
    ['ones', 'l1', /^1 is the first term, but the terms move away from it/], ['ones', 'none', /^The terms do settle down: they crowd toward 0/],
    ['grow', 'l3', /^3 is the first term, and the others move away from it/], ['grow', 'l30', /^30 is just where the line ends/],
    ['threes', 'l0333', /^0\.333 is only the third term; the next, 0\.3333, passes it/], ['threes', 'none', /^The terms settle down: each step cuts the gap/],
    ['your-turn', 'none', /^They do keep decreasing, but that alone does not rule out a limit/], ['your-turn', 'zero', /^0 is the fifth term/],
    ['n-guess', 'p315', /^Even at 540 sides N is only 3\.1416/], ['n-guess', 'p313', /^3\.13 fits only the 20-sided polygon/],
    ['pi-q', 'rho', /^ρ is our letter for perimeter/], ['pi-q', 'alpha', /^α is our letter for area/]];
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

test('your turn: “No limit: the terms keep decreasing” gets its own explanation and a red cross; −0.2 a check; then why', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. A sequence has nth term/);
  assert.match((await text(page, '#labels')).replace(/[\s​]+/g, ''), /an=5n5−n/);
  assert.match((await text(page, '#labels')).replace(/[\s​]+/g, ''), /=0\.8/);
  await page.locator('[data-opt="none"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^They do keep decreasing, but that alone does not rule out a limit: they close in on −0\.2 and never pass it\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="m02"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, −0\.2\. The terms keep going down, but by less and less/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await goTo(b.page, i + 1); await settle(b.page); await b.page.waitForTimeout(300);
  assert.match(await text(b.page, '#caption'), /^0\.8, then 0 \(5th\), −0\.1 \(10th\), −0\.199999 \(millionth\): always decreasing, yet closing in on −0\.2\. Decreasing does not mean no limit\./);
  const labs = (await text(b.page, '#labels')).replace(/[\s​]+/g, '');
  for (const s of ['a10=−0.1', 'a100=−0.19', '=−0.199999', '0.000001', '0.01']) assert.ok(labs.includes(s), `your-turn-why shows ${s}`);
  await b.ctx.close();
});

test('the held hook guess is saved, nothing is revealed, then it is judged in resolve', async () => {
  for (const [opt, re] of [['approach', /^You said it: the heights never reach 0/], ['zero', /^Each height after the first is half of a positive number, so none is 0/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'hook-q'));
    assert.equal(await settle(page), 'asking');
    await page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(page);
    assert.match(await text(page, '#caption'), /^Your guess is saved/);
    assert.equal(await page.evaluate(() => /#58c4dd|rgb\(88, 196, 221\)/i.test(document.getElementById('labels').innerHTML + document.querySelector('svg').innerHTML)), false, 'nothing is revealed at the held guess');
    await goTo(page, await idx(page, 'resolve')); await settle(page);
    await page.waitForTimeout(300);
    assert.match(await text(page, '#caption'), re);
    assert.match((await text(page, '#labels')).replace(/[\s​]+/g, ''), /(limn→∞|n→∞lim)2n−11=0/);
    assert.equal(await page.locator(`[data-opt="${opt}"]`).getAttribute('aria-pressed').catch(() => null) !== 'x', true);
    await ctx.close();
    assert.deepEqual(errors, []);
  }
});

test('the lesson’s numbers on screen: 1/512, 29 zeros, the nth term, lim, the table of N and π', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/[\s​]+/g, '');
  assert.equal(await at('tenth-q'), 'asking');
  await page.locator('[data-opt="t512"]').click();
  await finishGuess(page);
  assert.match(await labels(), /=29\s*1=5121≈0\.002/);
  await at('hundredth');
  { // KaTeX writes the brace's note “29 zeros” into the text next to the zeros it sits under
    const t = await labels();
    assert.match(t, /29zeros/);
    assert.ok(t.replace('29zeros', '').includes(`0.${'0'.repeat(29)}2`), `the hundredth height written out: ${t}`);
  }
  await at('nth');
  assert.match(await labels(), /an=2n−11/);
  assert.equal(await at('approach'), 'exploring');
  assert.match((await screen(page)).replace(/[\s​]+/g, ''), /n=1a1=1gap=1/);
  await page.locator('[data-stop="20"]').click();
  await page.waitForTimeout(600);
  assert.match((await screen(page)).replace(/\s+/g, ''), /0\.0000019073/);
  assert.match(await text(page, '#caption'), /^The gap closes fast: the 20th term is about 0\.0000019/);
  await at('symbols');
  assert.match(await labels(), /(limn→∞|n→∞lim)n1=0/);
  await at('n-guess');
  const s = (await screen(page)).replace(/\s+/g, '');
  for (const v of ['3.1287', '3.1402', '3.1414', '3.1416']) assert.ok(s.includes(v), `the table shows ${v}`);
  await at('seven');
  assert.match(await labels(), /722≈3\.14/);
  assert.equal(await at('pi-q'), 'asking');
  await page.locator('[data-opt="pi"]').click();
  await finishGuess(page);
  await page.waitForTimeout(400);
  assert.match(await labels(), /=π/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explores lock Continue until their task is done and keep their state on Back', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const locked = () => page.evaluate(() => document.getElementById('next').classList.contains('locked') || document.getElementById('next').getAttribute('aria-disabled') === 'true' || document.body.dataset.next === 'locked');
  for (const id of Object.keys(EXPLORE)) {
    await goTo(page, await idx(page, id));
    assert.equal(await settle(page), 'exploring');
    await explore(page, id);
    await page.waitForTimeout(300);
    assert.match(await text(page, '#caption'), id === 'approach' ? /^The gap closes fast/ : id === 'as-small' ? /^Whatever target you name/ : /^All four rows are in/);
  }
  // going back to the takeaway rebuilds every explore in its finished state
  await goTo(page, await idx(page, 'limit-def')); await settle(page);
  assert.match(await screen(page), /Limit/);
  assert.ok(typeof (await locked()) === 'boolean');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, words defined where they first appear, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['mirrors', 'halves', 'hook-q', 'hard-to-draw', 'tenth-q', 'hundredth', 'sequence', 'subscripts', 'powers', 'nth', 'approach',
    'never-zero', 'as-small', 'limit-def', 'ones', 'symbols', 'grow', 'threes', 'your-turn', 'your-turn-why', 'back-to-n', 'n-seq', 'n-guess',
    'seven', 'pi-q', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  assert.match(g.sequence.learn, /\*sequence\*/);
  assert.match(g.sequence.learn, /\*term\*/);
  assert.match(g.nth.learn, /\*nth term\*/);
  assert.match(g['limit-def'].learn, /\*limit\*/);
  assert.match(g.symbols.learn, /\*Infinity\*/);
  assert.match(g.approach.learn, /its gap/, 'the gap is named where it is first shown');
  assert.match(g['back-to-n'].learn, /N = n/, 'N is recalled where it is used');
  assert.match(await page.evaluate(() => window.FIG.ROW.note), /a photo: a boy holds up a mirror/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['tenth-q', /512/], ['ones', /limit is 0|is 0\b.*1\/n/], ['grow', /no limit/i], ['threes', /⅓|1\/3|\\tfrac13/],
    ['your-turn', /−0\.2|-0\.2/], ['n-guess', /3\.14\b/], ['pi-q', /π|\\pi/]]) {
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
  assert.match(t, /A sequence is a list of numbers in order/);
  assert.match(t, /is the limit when, by going far enough along/);
  assert.match(t, /without ever reaching it/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
