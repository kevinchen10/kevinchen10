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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch9l3-')), '09-3-triangles'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 44;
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
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, ''); }));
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Triangles');
  assert.equal(await page.title(), 'Triangles');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = /jacobs|harold|exercise \d/i;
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


test('the right triangle: 2 · α△ABC = AB · BC becomes α△ABC = ½ · AB · BC; the inside case ends at ½ · BD · AC', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'halve')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.includes('αABCD=AB⋅BC'), t.join('|'));
  assert.ok(t.includes('α△ABC=21​⋅AB⋅BC') || t.some((x) => /^α△ABC=.*AB⋅BC$/.test(x) && x.includes('1') && x.includes('2')), t.join('|'));
  assert.ok(!t.includes('2⋅α△ABC=AB⋅BC'), 'the halving rewrote the line');
  await goTo(page, await idx(page, 'half')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('αABCD=AB⋅BC') && t.includes('2⋅α△ABC=AB⋅BC'), `the rectangle line stays and its copy became 2 · α△ABC: ${t.join('|')}`);
  await goTo(page, await idx(page, 'betweenness')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.some((x) => /^α△ABC=.*⋅BD⋅AC$/.test(x)), t.join('|'));
  assert.ok(!t.some((x) => x.includes('AD+DC')), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the leaning triangle: "inside" gets its own reason; the altitude lands past C', async () => {
  const { ctx, page } = await guessWith(LAPTOP, 'outside-guess', 'inside');
  assert.match(await text(page, '#caption'), /obtuse/);
  assert.match(await text(page, '#caption'), /past C/);
  await ctx.close();
});

test('B slides along the parallel: Continue opens after 3 spots with one outside, and α stays 15.75', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'live-base')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const steps = [[[-0.8, 2.5], [5.5, 2.5]], [[5.5, 2.5], [-2, 2.5]], [[-2, 2.5], [-6, 2.5]]];
  for (let k = 0; k < steps.length; k++) {
    await dragWorld(page, ...steps[k]);
    assert.match(await page.evaluate(() => document.body.innerText), new RegExp(`spots tried: ${k + 1} of 3`));
    const t = await labels(page);
    assert.ok(t.includes('15.75') && t.includes('7') && t.includes('4.5'), `readout: ${t.join('|')}`);
    assert.equal(await nextLocked(page), k < 2);
  }
  assert.match(await text(page, '#caption'), /stayed 15\.75/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('△LOU: α = ½ · 25 · 24 = 300; 10 is explained as forgetting the ½; ½ · 30 · OS = 300 becomes 15 · OS = 300 and OS = 20', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'lou-area')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.some((x) => /^α△LOU=.*⋅25⋅24$/.test(x)), t.join('|'));
  assert.ok(t.includes('α△LOU=300'), t.join('|'));
  assert.ok(t.includes('OU=25') && !t.includes('OU=7+18'), t.join('|'));
  await goTo(page, await idx(page, 'lou-why')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('15⋅OS=300') && t.includes('OS=20'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
  const g = await guessWith(LAPTOP, 'lou-guess', 'n10');
  assert.match(await text(g.page, '#caption'), /forgets the ½/);
  await g.ctx.close();
});

test('rhombus GERA: ½ · EA(GN + NR) becomes ½ · EA · GR; EA = 4 and GR = 7 give ½ · 4 · 7 = 14', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'rhombus-end')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.some((x) => /^αGERA=.*⋅EA⋅GR$/.test(x)), t.join('|'));
  assert.ok(!t.some((x) => x.includes('GN+NR')), t.join('|'));
  assert.ok(!t.includes('4') && !t.includes('7'), `no bare 4 or 7 beside a half-diagonal: ${t.join('|')}`);
  await goTo(page, await idx(page, 'rhombus-num')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.some((x) => /^αGERA=.*⋅EA⋅GR$/.test(x)), t.join('|'));
  assert.ok(t.includes('EA=4,GR=7'), t.join('|'));
  assert.ok(t.some((x) => /^αGERA=.*⋅4⋅7=14$/.test(x)), t.join('|'));
  assert.ok(!t.includes('4') && !t.includes('7'), `no bare 4 or 7 beside a half-diagonal: ${t.join('|')}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting 5, 5, 10 gets a cross and its own explanation; it lies flat (area 0) and the others tie at 12', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 't10');
  assert.match(await text(a.page, '#caption'), /longest base is tempting/);
  assert.ok(await a.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  const g = await a.page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide.learn])));
  assert.match(g['your-turn-why'], /tempting/);
  assert.match(g['your-turn-why'], /5 \+ 5 = 10/);
  assert.match(g['your-turn-why'], /Triangle Inequality Theorem/);
  assert.match(g['your-turn-why'], /area 0/);
  await goTo(a.page, await idx(a.page, 'your-turn-why')); await settle(a.page); await a.page.waitForTimeout(300);
  let t = await labels(a.page);
  assert.ok(t.includes('α=0'), t.join('|'));
  await goTo(a.page, await idx(a.page, 'your-turn-tie')); await settle(a.page); await a.page.waitForTimeout(300);
  t = await labels(a.page);
  assert.ok(t.some((x) => /⋅6⋅4=12$/.test(x)) && t.some((x) => /⋅8⋅3=12$/.test(x)), t.join('|'));
  assert.ok(t.includes('4') && t.includes('3'), t.join('|'));
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'tie');
  assert.match(await text(b.page, '#caption'), /two of them tie/);
  await b.ctx.close();
});

test('the hinge: Continue opens only once the base passes 9.5; the readout shows 12 at base 6', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'hinge')); await settle(page);
  assert.equal(await nextLocked(page), true);
  assert.match(await page.evaluate(() => document.body.innerText), /widest base so far: 5 cm \(open it to almost 10\)/);
  await dragWorld(page, [2.5, -1.33], [3, -1]); // θ ≈ 36.9°: base 6, altitude 4
  let t = await labels(page);
  assert.ok(t.includes('6cm') && t.includes('4cm') && t.includes('12'), t.join('|'));
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [3, -1], [4.98, 2.56]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /nearly 0/);
  assert.match(await text(page, '#caption'), /12 at base 6/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the sail: the held guess comes back in the resolve, judged, with α = ½ · mast · boom', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sail-guess')); await settle(page);
  await page.locator('[data-opt="three"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /kept/);
  assert.ok(!(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd'))), 'the held guess is not revealed');
  await page.evaluate(() => window.player.goTo(window.LESSON.beats.findIndex((b) => b.id === 'resolve'), { animate: false, fresh: true }));
  await settle(page); await page.waitForTimeout(300);
  const t = await labels(page);
  assert.ok(t.some((x) => /^α=.*⋅mast⋅boom$/.test(x)), t.join('|'));
  assert.ok(await page.evaluate(() => document.querySelector('[data-opt="three"]') !== null));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, one confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('yacht', 'mainsail'); before('right-angle', 'sail-guess'); before('right-tri', 'need'); before('need', 'idea-guess'); before('idea-guess', 'construct');
  before('halve', 'right-thm'); before('not-right', 'altitude'); before('altitude', 'outside-guess'); before('area-thm', 'confess'); before('confess', 'live-base');
  before('live-base', 'corollary'); before('lou-area', 'lou-guess'); before('rhombus', 'rhombus-thm'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'hinge');
  before('hinge', 'resolve');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 1);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states the four results to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText);
  for (const s of ['Right Triangle Area Theorem', 'Triangle Area Theorem', 'Equal Areas Corollary', 'Rhombus Area Theorem']) assert.match(t, new RegExp(s));
  // each theorem keeps one wording: the naming caption, the takeaway line (and the card, checked in the guide's answers)
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide])));
  for (const [id, w] of [['right-thm', 'half of its two legs\' lengths multiplied together'], ['rhombus-thm', 'half of its two diagonals\' lengths multiplied together']]) {
    assert.ok(g[id].learn.includes(w) && g[id].answer.includes(w), `${id} says "${w}"`);
    assert.ok(t.includes(w), `the takeaway says "${w}"`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
