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
const NAME = 'micro-03-5-long-run-costs-and-economies-of-scale';
// the quote is looked up by folder name, so the temporary build folder is named like the lesson; its scripts are reached
// through a symlinked src and a copy of the config whose kit path points at the real kit
const tmp = join(mkdtempSync(join(tmpdir(), 'micro5-')), NAME);
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(tmp, '..', 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null, scripts: cfg.scripts.filter((s) => !/summary/.test(s)) }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 38;
const ORDER = ['quote', 'salsa-offer', 'hook-guess', 'long-run', 'more-fc', 'less-vc', 'at3-guess', 'at9-guess', 'why-flip', 'two-curves', 'cross-drag',
  'best-of-two', 'many-sizes', 'family', 'lowest-at-3', 'lratc', 'touch', 'not-bottom', 'touch-explore', 'b-tap', 'b-to-a', 'y-to-x', 'surge', 'snow-guess',
  'econ-drag', 'scale-names', 'returns-guess', 'returns-names', 'why-economies', 'why-diseconomies', 'brakes', 'sunk-guess', 'sunk-name', 'your-turn',
  'your-turn-why', 'resolve', 'takeaway', 'teaser'];
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(250); };
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
// KaTeX writes its text twice (a hidden MathML copy) and pads words with zero-width marks; read what a person reads
const caption = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\u200b\u2060]/g, '').replace(/\s+/g, ' ').trim(); });
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await labels(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
async function tapWorld(page, a) {
  const p = await page.evaluate((x) => window.scene.cam.toScreen(x), a);
  await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(200);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await at(o.page, id);
  await pickOpt(o.page, opt);
  return o;
}
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  assert.deepEqual(beats.map((b) => b.id), ORDER);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Long-Run Costs and Economies of Scale');
  assert.equal(await page.title(), 'Long-Run Costs and Economies of Scale');
  await ctx.close();
});

// the course book's name, its authors, its publisher and its numbering, built from character codes so no plain text names them
const code = (...n) => String.fromCharCode(...n);
const FORBIDDEN = new RegExp([code(107, 114, 117, 103, 109, 97, 110), code(119, 101, 108, 108, 115), code(109, 97, 114, 103, 97, 114, 101, 116, 32, 114, 97, 121),
  code(97, 110, 100, 101, 114, 115, 111, 110), code(119, 111, 114, 116, 104, 32, 112, 117, 98), '\\bb' + code(102, 119) + '\\b',
  'exercise \\d', 'page \\d', 'module \\d', 'figure \\d+\\.\\d', 'table \\d+\\.\\d', 'section \\d', code(115, 101, 108, 101, 110, 97)].join('|'), 'i');
test('no visible text names the book, its authors or a figure, module or exercise number', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, FORBIDDEN);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), FORBIDDEN, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (let i = 0; i < ORDER.length; i++) {
      await goTo(page, i); await settle(page); await page.waitForTimeout(150);
      const id = ORDER[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      // the phone is the tight one (three lines): every pick is tried there; the laptop is checked before each guess
      if (vp === PHONE && await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt))]);
        for (const o of opts) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${o}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the held guess: the pick is saved at hook-guess and judged in resolve with its own words', async () => {
  for (const [opt, re] of [['depends', /^Right: it depends on her plans/], ['yes', /extra rent costs more than it saves/], ['no', /wage savings beat the extra rent/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-guess', opt);
    assert.match(await caption(page), /^Saved\. We'll work out what the extra equipment does/);
    await at(page, 'resolve');
    assert.match(await caption(page), re);
    assert.ok((await lines(page, '#caption')) <= 2, `resolve after ${opt} wraps`);
    assert.equal(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the two kitchens at 3 and 9 cases: each wrong pick gets its own reason, and the ATC cells fill', async () => {
  for (const [opt, re] of [['k108', /^Right: \$216 ÷ 3 = \$72/], ['k216', /^Its wages are lower/], ['tie', /^No tie/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'at3-guess', opt);
    assert.match(await caption(page), re);
    for (const s of ['72', '90']) await hasL(page, s);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  for (const [opt, re] of [['k216', /^Right: \$702 ÷ 9 = \$78/], ['k108', /^At 9 cases the wage savings are big/], ['tie', /^No tie/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'at9-guess', opt);
    assert.match(await caption(page), re);
    for (const s of ['120', '78']) await hasL(page, s);
    await ctx.close();
  }
});

test('why the order flips: $108 ÷ 3 = $36 and $108 ÷ 9 = $12, with the wage saving $18 then $54', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'why-flip');
  await hasL(page, '$108÷9=$12');
  await hasL(page, '$108−$54=$54');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('cross-drag: 4.25 is right, 6 is wrong with the bottom of ATC2 named; the blue line stays', async () => {
  for (const [to, re] of [[4.25, /^Right: they cross at about 4¼ cases/], [6, /^That's the bottom of ATC/], [8.5, /^They cross at about 4¼ cases, the blue line/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await at(page, 'cross-drag');
    assert.equal(await nextLocked(page), true);
    await dragWorld(page, [1, 0], [to, 0]);
    assert.equal(await nextLocked(page), false);
    await finishGuess(page);
    assert.match(await caption(page), re);
    await hasL(page, 'about4');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the family axes show no dollar numbers and carry an axis-break mark; the two-kitchen axes do show them', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'two-curves');
  assert.ok((await labels(page)).some((t) => t.startsWith('$')), 'two kitchens: dollar ticks');
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-axis-break]').length), 0);
  for (const id of ['many-sizes', 'lratc', 'econ-drag']) {
    await at(page, id);
    const t = await labels(page);
    assert.ok(!t.some((x) => /\$/.test(x)), `${id}: no dollar label ${t.join('|')}`);
    assert.equal(await page.evaluate(() => document.querySelectorAll('[data-axis-break]').length), 1, `${id}: the break mark`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('lowest-at-3 and b-tap: A and B are named; wrong taps explain', async () => {
  for (const [id, good, bad, reGood, reBad] of [['lowest-at-3', [2.5, 1.45], [2.5, 4.45], /^Right: point A, on ATC/, /^The lowest point above 3 cases is A/],
    ['b-tap', [2.5, 4.45], [2.5, 1.45], /^Right: point B, on ATC/, /^A needs a smaller kitchen/]]) {
    for (const [pt, re, name] of [[good, reGood, id === 'b-tap' ? 'B' : 'A'], [bad, reBad, id === 'b-tap' ? 'B' : 'A']]) {
      const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
      await at(page, id);
      assert.equal(await nextLocked(page), true);
      await tapWorld(page, pt);
      await finishGuess(page);
      assert.match(await caption(page), re);
      await hasL(page, name);
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('touch-explore: Continue opens after three releases at different outputs; the live curve follows the cursor', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'touch-explore');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [3.333, 0], [5, 0]);
  await dragWorld(page, [5, 0], [7.5, 0]);
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /outputs: 2 of 3/);
  await dragWorld(page, [7.5, 0], [2.5, 0]);
  assert.equal(await nextLocked(page), false);
  assert.match(await caption(page), /^Every output has its own best kitchen/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('b-to-a, econ-drag, snow, returns, sunk: the right pick and each wrong pick explain themselves', async () => {
  const cases = [['b-to-a', 'smaller', /^Right: with less equipment/], ['b-to-a', 'keep', /^Keeping it leaves her at B/], ['b-to-a', 'bigger', /^A bigger kitchen makes 3 cases/],
    ['snow-guess', 'plows', /^Right: it rarely snows in Washington/], ['snow-guess', 'drivers', /^Drivers aren't the difference/], ['snow-guess', 'snow', /^The snow is the same inch/],
    ['returns-guess', 'falls', /^Right: twice the cost buys more than twice/], ['returns-guess', 'same', /^It would stay the same if output exactly doubled/], ['returns-guess', 'rises', /^Costs only double/],
    ['sunk-guess', 'fix', /^Right: the \$250 is gone either way/], ['sunk-guess', 'replace', /^The \$250 is spent whatever you choose/], ['sunk-guess', 'tie', /^They differ by \$100/]];
  for (const [id, opt, re] of cases) {
    const { ctx, page, errors } = await guessWith(LAPTOP, id, opt);
    assert.match(await caption(page), re, `${id} ${opt}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('econ-drag: LRATC falls until 6 cases; 5 is right, 2.5 and 11 are wrong with their own words', async () => {
  for (const [to, re] of [[5, /^Right: LRATC falls until C, at 6 cases/], [2.5, /^LRATC is still falling there/], [10, /^LRATC is already rising there/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await at(page, 'econ-drag');
    await dragWorld(page, [1.667, 0], [to, 0]);
    await finishGuess(page);
    assert.match(await caption(page), re);
    await hasL(page, 'C');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('sunk-guess after the reveal: $250 + $1,500 becomes $1,500 beside the replacement at $1,600', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'sunk-guess', 'fix');
  await hasL(page, 'fix:$1,500');
  await hasL(page, 'replace:$1,600');
  assert.ok(!(await labels(page)).some((t) => t.includes('$250+')), 'the $250 left the sum');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: choice 2 is $1.30; the tempting choice 3 gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'c3');
  assert.match(await caption(a.page), /^Close, but not the lowest\. Next beat: why choice 3 tempts\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  for (const s of ['$1.36', '$1.30', '$1.34']) await hasL(a.page, s);
  await at(a.page, 'your-turn-why');
  assert.match(await caption(a.page), /^Choice 3 tempts with the lowest AVC, \$0\.25\. But its \$24,000 spread over 22,000 units adds about \$1\.09/);
  await hasL(a.page, '$1.09+$0.25=$1.34');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'c1');
  assert.match(await caption(b.page), /^Its fixed cost is lowest, but its AVC of \$1\.00 is high/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'c2');
  assert.match(await caption(page), /^Right: \$12,000 ÷ 22,000 is about \$0\.55/);
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: the beats, no confession, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 0);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|behaviour/i);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  assert.equal(ORDER[ORDER.indexOf('takeaway') + 1], 'teaser');
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['every input can change', 'LRATC is the lowest ATC at each output when the firm can choose its fixed cost too.', 'Economies of scale', 'A sunk cost']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the guide text never states a dollar value on the family figure', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.filter((b) => ['many-sizes', 'family', 'lowest-at-3', 'lratc', 'touch', 'not-bottom', 'touch-explore', 'b-tap', 'b-to-a', 'y-to-x', 'surge', 'econ-drag', 'scale-names'].includes(b.id)).map((b) => JSON.stringify(b.guide)));
  for (const b of beats) assert.doesNotMatch(b, /\$\d/, b);
  await ctx.close();
});
