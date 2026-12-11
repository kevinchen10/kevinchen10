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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch9l6-')), '09-6-herons-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 42;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// the KaTeX labels on stage, as plain text without spaces
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s\u200b]/g, ''); }));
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
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await o.page.locator(`[data-opt="${opt}"]`).first().click();
  await finishGuess(o.page);
  return o;
}

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 150, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Heron\'s Theorem');
  assert.equal(await page.title(), 'Heron\'s Theorem');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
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
    const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    for (let i = 0; i < ids.length; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        // every choice's explanation must fit, the long wrong ones included
        for (const o of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click();
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id}/${o} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
      void m;
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

// the colors in the subtitle: at most 3 tinted quantities in any caption, and never green or red
test('captions are tinted like the figure, with at most 3 colors each, never green or red', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (let i = 1; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    const cols = await page.evaluate(() => [...new Set([...document.querySelectorAll('#caption [style*="color"]')].map((e) => getComputedStyle(e).color))].filter((c) => c !== 'rgb(255, 255, 255)'));
    assert.ok(cols.length <= 3, `beat ${i}: ${cols.join(' ')}`);
    assert.ok(!cols.includes('rgb(131, 193, 103)') && !cols.includes('rgb(252, 98, 85)'), `beat ${i}`);
  }
  await goTo(page, await idx(page, 'semiperimeter')); await settle(page);
  assert.ok(await page.evaluate(() => [...document.querySelectorAll('#caption [style*="color"]')].some((e) => getComputedStyle(e).color === 'rgb(92, 208, 179)')), 's is teal in the words');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('17, 10, 9: s = 18, gaps 1, 8 and 9; the area is √(18 · 1 · 8 · 9) = √1,296 = 36, and 1,296 gets its own explanation', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 's-minus')); await settle(page); await page.waitForTimeout(300);
  const t = await labels(page);
  for (const s of ['s=18', 's−a=1', 's−b=8', 's−c=9', 'ρ=17+10+9=36']) assert.ok(t.includes(s), `${s}: ${t.join('|')}`);
  assert.deepEqual(errors, []);
  await ctx.close();
  const g = await guessWith(LAPTOP, 'example-guess', 'n1296');
  assert.match(await text(g.page, '#caption'), /product under the root/);
  await g.page.waitForTimeout(2500);
  const t2 = await labels(g.page);
  assert.ok(t2.some((x) => x.includes('18⋅1⋅8⋅9')) && t2.some((x) => /1,296=36$/.test(x)), t2.join('|'));
  await g.ctx.close();
  const h = await guessWith(LAPTOP, 'example-guess', 'n18');
  assert.match(await text(h.page, '#caption'), /semiperimeter itself/);
  await h.ctx.close();
});

test('the product rule for roots is shown inside the worked example: √(18 · 1 · 8 · 9) = √(18 · 8) · √(1 · 9) = 12 · 3 = 36', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'root-rule')); await settle(page); await page.waitForTimeout(300);
  const t = await labels(page);
  assert.ok(t.some((x) => x.includes('18⋅1⋅8⋅9') && /1,296=36$/.test(x)), t.join('|'));
  assert.ok(t.some((x) => x.includes('18⋅8') && x.includes('1⋅9') && /12⋅3=36$/.test(x)), t.join('|'));
  assert.ok(t.some((x) => /^\(12⋅3\)⋅\(12⋅3\)=144⋅9=1,296$/.test(x)), t.join('|'));
  assert.ok(!t.some((x) => /16⋅81/.test(x)), 'no other numbers are split');
  const g = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'root-rule').guide.learn);
  assert.match(g, /our example/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('9, 12, 15: Heron gives √2,916 = 54, and ½ · 9 · 12 = 54', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'check-right')); await settle(page); await page.waitForTimeout(300);
  const t = await labels(page);
  assert.ok(t.some((x) => /18⋅9⋅6⋅3=54$/.test(x)) && t.some((x) => /9⋅12=54$/.test(x)), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the drag: Continue opens after 3 spots, and Heron\'s value equals ½ · c · h at each', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'live')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const steps = [[[-0.8, 2.2], [2.5, 1.2]], [[2.5, 1.2], [-4, 3]], [[-4, 3], [0, 0.6]]];
  for (let k = 0; k < steps.length; k++) {
    await dragWorld(page, ...steps[k]);
    assert.match(await page.evaluate(() => document.body.innerText), new RegExp(`spots: ${k + 1} of 3`));
    const C = steps[k][1];
    const area = 0.5 * 6 * (C[1] + 2);
    const t = await labels(page);
    const fmt = String(Math.round(area * 100) / 100);
    assert.ok(t.filter((x) => x === fmt).length >= 2, `Heron and ½ · c · h both read ${fmt}: ${t.join('|')}`);
    assert.equal(await nextLocked(page), k < 2);
  }
  assert.match(await text(page, '#caption'), /agree/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: the lines it shows, from the two right triangles to Heron\'s Theorem', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return labels(page); };
  let t = await at('proof-x');
  assert.ok(t.includes('h2+x2=a2') && t.includes('h2+(c−x)2=b2'), t.join('|'));
  // subtracting drops h², shown as its own line before x
  assert.ok(t.includes('x2−(c−x)2=a2−b2') && t.some((x) => x.startsWith('x=')), t.join('|'));
  // the captions name the lines they mean, never "the first line"
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide.learn])));
  for (const id of ['proof-pyth', 'proof-x', 'proof-sq']) assert.doesNotMatch(g[id], /(first|second|third) line/, id);
  t = await at('proof-diff');
  assert.ok(t.includes('h2=(a−x)(a+x)') && t.includes('a+x') && t.includes('a−x'), t.join('|'));
  t = await at('proof-s');
  assert.ok(t.includes('4c2h2=2(s−a)⋅2(s−c)⋅2(s−b)⋅2s'), t.join('|'));
  t = await at('proof-16');
  assert.ok(t.includes('4c2h2=16⋅s(s−a)(s−b)(s−c)'), t.join('|'));
  t = await at('proof-end');
  assert.ok(t.includes('(21⋅c⋅h)2=s(s−a)(s−b)(s−c)'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting 4, 4, 10 gets a cross and its own explanation; it asks for √(−225); 4, 10, 10 gives √384', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 't4410');
  assert.match(await text(a.page, '#caption'), /tempting/);
  assert.ok(await a.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  const g = await a.page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide.learn])));
  assert.match(g['your-turn-why'], /can't meet/);
  assert.match(g['your-turn-why'], /4 \+ 4 < 10/);
  await goTo(a.page, await idx(a.page, 'your-turn-why')); await settle(a.page); await a.page.waitForTimeout(300);
  let t = await labels(a.page);
  assert.ok(t.some((x) => /=−225$/.test(x)) && t.some((x) => /=9$/.test(x)), t.join('|'));
  await goTo(a.page, await idx(a.page, 'your-turn-fix')); await settle(a.page); await a.page.waitForTimeout(300);
  t = await labels(a.page);
  assert.ok(t.some((x) => /12⋅8⋅2⋅2=384≈19\.6$/.test(x)), t.join('|'));
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'either');
  assert.match(await text(b.page, '#caption'), /Not either one/);
  await b.ctx.close();
});

test('the equilateral triangle: (a²/4)√3, and perimeter 36 gives 36√3 ≈ 62.4', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'equi-corollary')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.some((x) => /^α=4a2/.test(x)), t.join('|'));
  await goTo(page, await idx(page, 'equi-example')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('=363≈62.4') && t.filter((x) => x === '12').length === 3, t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the Bermuda Triangle: the held guess comes back in the resolve, judged; s = 1,550 and about 460,000', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'size-guess')); await settle(page);
  await page.locator('[data-opt="n3100"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /kept/);
  // the three areas are worded alike, so none gives itself away
  const page0 = (await page.evaluate(() => document.body.innerText)).replace(/\u00a0/g, ' ');
  for (const o of ['About 3,100 sq mi', 'About 460,000 sq mi', 'About 1,100,000 sq mi']) assert.ok(page0.includes(o), o);
  assert.ok(!(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd'))), 'the held guess is not revealed');
  await page.evaluate(() => window.player.goTo(window.LESSON.beats.findIndex((b) => b.id === 'resolve'), { animate: false, fresh: true }));
  await settle(page); await page.waitForTimeout(300);
  assert.ok(await page.evaluate(() => document.querySelector('[data-opt="n3100"]') !== null));
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd')), 'the resolve reveals the answer');
  const t = await labels(page);
  assert.ok(t.includes('s=3,100/2=1,550') && t.some((x) => x.includes('1,550⋅550⋅550⋅450')) && t.includes('≈459,341≈460,000'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, one confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('bermuda', 'sides'); before('sides', 'size-guess'); before('size-guess', 'sss-guess'); before('perimeter', 'semiperimeter');
  before('semiperimeter', 's-minus'); before('s-minus', 'theorem'); before('theorem', 'example-guess'); before('live', 'proof-need');
  before('proof-need', 'proof-idea'); before('proof-idea', 'proof-pyth'); before('proof-sq', 'proof-diff'); before('proof-end', 'confess');
  before('triangle-ineq', 'your-turn'); before('your-turn', 'your-turn-why'); before('root-rule', 'equi-corollary'); before('equi-multiply', 'equi-corollary');
  before('four-sides', 'resolve'); before('equi-multiply', 'root-need'); before('root-need', 'root-rule');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, ...b.guide })));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.deepEqual(g.filter((x) => /I have to confess/.test(x.learn || '')).map((x) => x.id), ['confess']);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  // the example's area is never given before it is asked
  for (const id of ['perimeter', 'semiperimeter', 's-minus', 'theorem']) assert.doesNotMatch(g.find((x) => x.id === id).learn, /1,296/, id);
  for (const id of ['s-minus', 'theorem']) assert.doesNotMatch(g.find((x) => x.id === id).learn, /\b36\b/, id);
  await ctx.close();
});

test('a takeaway beat states the results to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = (await page.evaluate(() => document.body.innerText)).replace(/ /g, ' ');
  for (const s of ['semiperimeter', 's = (a + b + c)/2', 'Heron\'s Theorem', '√(s(s − a)(s − b)(s − c))', 'Equilateral Triangle Area Corollary', '(a²/4)√3']) assert.ok(t.includes(s), `the takeaway says "${s}"`);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide])));
  const w = 'if the sides of a triangle measure a, b and c, and s is its semiperimeter, its area is √(s(s − a)(s − b)(s − c))';
  assert.ok(g.theorem.answer.toLowerCase().includes(w.toLowerCase()) && t.includes(w), 'one wording of the theorem');
  assert.deepEqual(errors, []);
  await ctx.close();
});
