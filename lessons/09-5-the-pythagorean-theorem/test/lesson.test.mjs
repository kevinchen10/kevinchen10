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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch9l5-')), '09-5-the-pythagorean-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 40;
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Pythagorean Theorem');
  assert.equal(await page.title(), 'The Pythagorean Theorem');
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



test('legs 3 and 4: the squares count 9 and 16, the tilted one 5 · 5 = 25, and 9 + 16 = 25', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'count')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.includes('9') && t.includes('16') && t.includes('5⋅5=25'), t.join('|'));
  await goTo(page, await idx(page, 'add')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('9+16=25'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the legs drag: Continue opens after 3 new shapes, and a² + b² equals c² at each', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const steps = [[[1.5, -1], [2.5, -1], [4, 4]], [[-1.5, 3], [-1.5, 1.5], [4, 2.5]], [[2.5, -1], [0.5, -1], [2, 2.5]]];
  for (let k = 0; k < steps.length; k++) {
    const [from, to, [a, b]] = steps[k];
    await dragWorld(page, from, to);
    assert.match(await page.evaluate(() => document.body.innerText), new RegExp(`shapes tried: ${k + 1} of 3`));
    const t = await labels(page);
    const fmt = (v) => String(Math.round(v * 100) / 100);
    assert.ok(t.includes(fmt(a * a)) && t.includes(fmt(b * b)), `a², b²: ${t.join('|')}`);
    assert.ok(t.filter((x) => x === fmt(a * a + b * b)).length >= 2, `a² + b² and c² both read ${fmt(a * a + b * b)}: ${t.join('|')}`);
    assert.equal(await nextLocked(page), k < 2);
  }
  assert.match(await text(page, '#caption'), /exactly equal/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: 4T + c² and 4T + a² + b², equal; taking 4T from both sides leaves c² = a² + b²', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'hole')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.includes('areaoffirstsquare=4T+c2'), t.join('|'));
  await goTo(page, await idx(page, 'equal')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('areaofsecondsquare=4T+a2+b2') && t.includes('4T+c2=4T+a2+b2'), t.join('|'));
  await goTo(page, await idx(page, 'subtract')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('c2=a2+b2') && !t.includes('4T+c2=4T+a2+b2'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
  const g = await guessWith(LAPTOP, 'idea-guess', 'c');
  assert.match(await text(g.page, '#caption'), /ends up inside the square/);
  await g.ctx.close();
});

test('the hinge: it opens at 120° with c² = 37, not matched; Continue opens at 90°, where c² reads 25', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'angle-drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  let t = await labels(page);
  assert.ok(t.includes('37') && t.includes('120∘'), `c² = 37 at 120° to start: ${t.join('|')}`);
  assert.match(await page.evaluate(() => document.body.innerText), /bars matched: not yet/);
  await dragWorld(page, [-3.5, 1.964], [0.5, 1.964]);
  t = await labels(page);
  assert.ok(t.includes('13') && t.includes('60∘'), `c² = 13 at 60°: ${t.join('|')}`);
  assert.equal(await nextLocked(page), true);
  assert.match(await page.evaluate(() => document.body.innerText), /bars matched: not yet/);
  await dragWorld(page, [0.5, 1.964], [-1.5, 2.5]);
  t = await labels(page);
  assert.ok(t.filter((x) => x === '25').length >= 2, t.join('|'));
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /only at 90°/);
  await goTo(page, await idx(page, 'converse-equal')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('c′2=c2') && t.includes('c2=a2+b2'), t.join('|'));
  await goTo(page, await idx(page, 'converse-sss')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('c′=c') && t.includes('c′2=c2'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('7, 24, 25: "No" gets its own explanation, and the squares become 49 + 576 = 625', async () => {
  const g = await guessWith(LAPTOP, 'converse-guess', 'no');
  assert.match(await text(g.page, '#caption'), /Check the squares/);
  await goTo(g.page, await idx(g.page, 'converse-check')); await settle(g.page); await g.page.waitForTimeout(300);
  const t = await labels(g.page);
  assert.ok(t.includes('49+576=625'), t.join('|'));
  // the your turn's 225 and 289 are not shown before it
  for (const id of ['converse-guess', 'converse-check']) {
    const g2 = await g.page.evaluate((x) => JSON.stringify(window.LESSON.beats.find((b) => b.id === x).guide), id);
    assert.doesNotMatch(g2, /225|289|\b8\b|\b15\b|\b17\b/, id);
  }
  assert.deepEqual(g.errors, []);
  await g.ctx.close();
});

test('your turn: the tempting 22.7 gets a cross and its own explanation; x² + 225 = 289 gives x² = 64 and x = 8', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'n22');
  assert.match(await text(a.page, '#caption'), /from adding 225 \+ 289/);
  assert.ok(await a.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  const g = await a.page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide.learn])));
  assert.match(g['your-turn-why'], /treats 289 as a leg's square/);
  assert.match(g['your-turn-why'], /sits on the hypotenuse/);
  await goTo(a.page, await idx(a.page, 'your-turn-why')); await settle(a.page); await a.page.waitForTimeout(300);
  let t = await labels(a.page);
  assert.ok(t.includes('x2+225=289'), t.join('|'));
  await goTo(a.page, await idx(a.page, 'your-turn-solve')); await settle(a.page); await a.page.waitForTimeout(300);
  t = await labels(a.page);
  assert.ok(t.includes('x2=289−225=64'), t.join('|'));
  assert.ok(t.some((x) => /^x=.*64.*=8$/.test(x)), t.join('|'));
  assert.ok(t.includes('64') && t.includes('x=8'), t.join('|'));
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'n64');
  assert.match(await text(b.page, '#caption'), /third square's area/);
  await b.ctx.close();
  const c = await guessWith(LAPTOP, 'your-turn', 'n8');
  assert.match(await text(c.page, '#caption'), /^8\./);
  await c.ctx.close();
});

test('the signal: the held guess comes back in the resolve, judged; the bars of 9 and 16 match 25', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'compare-guess')); await settle(page);
  await page.locator('[data-opt="bigger"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /kept/);
  assert.ok(!(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd'))), 'the held guess is not revealed');
  await page.evaluate(() => window.player.goTo(window.LESSON.beats.findIndex((b) => b.id === 'resolve'), { animate: false, fresh: true }));
  await settle(page); await page.waitForTimeout(300);
  assert.ok(await page.evaluate(() => document.querySelector('[data-opt="bigger"]') !== null));
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd')), 'the resolve reveals the answer');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, one confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('figure', 'names'); before('names', 'square-areas'); before('square-areas', 'compare-guess'); before('compare-guess', 'simplest');
  before('add', 'drag'); before('drag', 'pythagoras'); before('pythagoras', 'confess'); before('confess', 'need'); before('need', 'idea-guess');
  before('need', 'copies'); before('copies', 'idea-guess'); before('square2', 'square2-why'); before('square2-why', 'square2-area');
  before('converse-why', 'converse-build'); before('converse-build', 'converse-equal');
  before('idea-guess', 'square1'); before('square1-why', 'hole'); before('hole', 'square2'); before('equal', 'subtract');
  before('angle-drag', 'converse'); before('converse', 'converse-why'); before('converse-sss', 'converse-angle'); before('converse-angle', 'converse-guess');
  before('your-turn', 'your-turn-why'); before('your-turn-why', 'your-turn-solve'); before('your-turn-solve', 'resolve');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, ...b.guide })));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  const conf = g.filter((x) => /I have to confess/.test(x.learn || ''));
  assert.deepEqual(conf.map((x) => x.id), ['confess']);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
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
  const t = (await page.evaluate(() => document.body.innerText)).replace(/\u00a0/g, ' ');
  for (const s of ['Pythagorean Theorem', 'c² = a² + b²', 'across from the right angle', 'converse']) assert.ok(t.includes(s), `the takeaway says "${s}"`);
  // the theorem keeps one wording: the card's beat, its answer, and the takeaway line
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide])));
  const w = 'the square of the hypotenuse\'s length equals the squares of the two legs\' lengths added together';
  assert.ok(g.pythagoras.answer.includes(w));
  assert.ok(t.includes(w), `the takeaway says "${w}"`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
