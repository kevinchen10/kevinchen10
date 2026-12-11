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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch9l4-')), '09-4-parallelograms-and-trapezoids'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 43;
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Parallelograms and Trapezoids');
  assert.equal(await page.title(), 'Parallelograms and Trapezoids');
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


test('the parallelogram: 2 · α△ABD becomes 2 · ½ · AD · BE, then AD · BE, then 6 · 3.5 = 21', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'tri-area')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.includes('α▱ABCD=2⋅α△ABD'), t.join('|'));
  await goTo(page, await idx(page, 'double')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.some((x) => /^α▱ABCD=2⋅.*⋅AD⋅BE$/.test(x)), t.join('|'));
  assert.ok(!t.includes('α▱ABCD=2⋅α△ABD'), t.join('|'));
  await goTo(page, await idx(page, 'cancel')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('α▱ABCD=AD⋅BE'), t.join('|'));
  await goTo(page, await idx(page, 'para-num')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('α▱ABCD=AD⋅BE') && t.includes('α▱ABCD=6⋅3.5=21'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the top side slides: Continue opens after 3 spots spread apart, and α stays 21; leaning grows ρ from 19', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'shear-drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const steps = [[[-2, 1.5], [-6, 1.5]], [[-6, 1.5], [0.5, 1.5]], [[0.5, 1.5], [-3, 1.5]]];
  for (let k = 0; k < steps.length; k++) {
    await dragWorld(page, ...steps[k]);
    assert.match(await page.evaluate(() => document.body.innerText), new RegExp(`spots tried: ${k + 1} of 3`));
    const t = await labels(page);
    assert.ok(t.includes('21') && t.includes('6') && t.includes('3.5'), `readout: ${t.join('|')}`);
    assert.equal(await nextLocked(page), k < 2);
  }
  assert.match(await text(page, '#caption'), /stayed 21/);
  assert.deepEqual(errors, []);
  await ctx.close();
  const g = await guessWith(LAPTOP, 'perim-guess', 'same');
  assert.match(await text(g.page, '#caption'), /area stayed the same, not the perimeter/);
  await g.page.waitForTimeout(4000);
  const t = await labels(g.page);
  assert.ok(t.includes('ρ') && t.includes('24.2'), `the perimeter readout ends at the far lean: ${t.join('|')}`);
  await g.ctx.close();
});

test('the trapezoid: BE takes DF\'s place, ½ · BE comes out front, the letters give ½ · h(a + b) and the numbers 19.25', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'trap-sum')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.some((x) => /^αABCD=.*⋅AD⋅BE\+.*⋅BC⋅DF$/.test(x)), t.join('|'));
  assert.ok(t.includes('DF=BE'), t.join('|'));
  await goTo(page, await idx(page, 'trap-sub')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.some((x) => /^αABCD=.*⋅AD⋅BE\+.*⋅BC⋅BE$/.test(x)), t.join('|'));
  await goTo(page, await idx(page, 'trap-factor')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.some((x) => /^αABCD=.*⋅BE\(AD\+BC\)$/.test(x)), t.join('|'));
  await goTo(page, await idx(page, 'trap-letters')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.some((x) => /^αABCD=.*⋅h\(a\+b\)$/.test(x)), t.join('|'));
  assert.ok(!t.includes('DF=BE'), t.join('|'));
  await goTo(page, await idx(page, 'trap-num')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('b=8,a=3,h=3.5'), t.join('|'));
  assert.ok(t.some((x) => /^αABCD=.*⋅3.5\(3\+8\)=19.25$/.test(x)), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
  const g = await guessWith(LAPTOP, 'trap-guess', 'bh');
  assert.match(await text(g.page, '#caption'), /parallelogram on the long base, too big/);
  await g.ctx.close();
});

test('C slides: Continue opens only after both ends; the area is 14 at a = 0 and 28 at a = 8', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'trap-morph')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [1, 1.5], [-2.5, 1.5]);
  let t = await labels(page);
  assert.ok(t.includes('0') && t.includes('14'), t.join('|'));
  assert.match(await page.evaluate(() => document.body.innerText), /ends reached: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-2, 1.5], [6.5, 1.5]);
  t = await labels(page);
  assert.ok(t.includes('8') && t.includes('28'), t.join('|'));
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /Does the formula still fit them\?/);
  // the two ends go into the formula: 0, then b, flies into a's place
  await goTo(page, await idx(page, 'trap-tri')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.some((x) => /^αABCD=.*⋅h\(0\+b\)=.*⋅hb$/.test(x)), t.join('|'));
  await goTo(page, await idx(page, 'trap-para')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.some((x) => /^αABCD=.*⋅h\(b\+b\)=hb$/.test(x)), t.join('|'));
  assert.ok(!t.some((x) => /h\(0\+b\)/.test(x)), t.join('|'));
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide.learn])));
  assert.match(g['trap-morph'], /white dot at C along the dashed line/);
  assert.match(g['shear-drag'], /white dot at B along the dashed line/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: each wrong pick gets a cross and its own explanation; the frame keeps ρ = 20 as α falls to 18; VERD has ρ = 23', async () => {
  for (const [opt, re] of [['yes', /^Tempting, but no/], ['rect', /^Rectangles fail too/]]) {
    const a = await guessWith(LAPTOP, 'your-turn', opt);
    assert.match(await text(a.page, '#caption'), re);
    assert.ok(await a.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
    await a.ctx.close();
  }
  const b = await guessWith(LAPTOP, 'your-turn', 'no');
  assert.match(await text(b.page, '#caption'), /^Right/);
  await b.page.waitForTimeout(300);
  let t = await labels(b.page);
  assert.ok(t.some((x) => /^α▱RAVE=6⋅3=18$/.test(x)) && t.some((x) => /^α▱HOLS=7⋅2=14$/.test(x)), t.join('|'));
  const g = await b.page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide.learn])));
  assert.match(g['your-turn'], /must their areas be equal\?/);
  assert.match(g['your-turn-why'], /hinged/);
  assert.match(g['two-ways'], /reverse/);
  await goTo(b.page, await idx(b.page, 'your-turn-why')); await settle(b.page); await b.page.waitForTimeout(300);
  t = await labels(b.page);
  assert.ok(t.includes('18') && t.includes('20') && t.includes('3') && !t.includes('24'), t.join('|'));
  await goTo(b.page, await idx(b.page, 'two-ways')); await settle(b.page); await b.page.waitForTimeout(300);
  t = await labels(b.page);
  assert.ok(t.some((x) => /^α▱VERD=9⋅2=18$/.test(x)) && t.some((x) => /ρ=23/.test(x)), t.join('|'));
  await b.ctx.close();
});

test('the fish: the held guess comes back in the resolve, judged; the slanted fish has the same area', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'size-guess')); await settle(page);
  await page.locator('[data-opt="slanted"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /kept/);
  assert.ok(!(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd'))), 'the held guess is not revealed');
  await page.evaluate(() => window.player.goTo(window.LESSON.beats.findIndex((b) => b.id === 'resolve'), { animate: false, fresh: true }));
  await settle(page); await page.waitForTimeout(300);
  assert.ok(await page.evaluate(() => document.querySelector('[data-opt="slanted"]') !== null));
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd')), 'the resolve reveals the answer');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('fish2', 'size-guess'); before('para', 'alt-def'); before('same-height', 'para-guess'); before('para-guess', 'need'); before('need', 'diagonal');
  before('cancel', 'para-thm'); before('para-thm', 'any-base'); before('any-base', 'para-num'); before('para-thm', 'shear-drag');
  before('trap-morph', 'trap-tri'); before('trap-tri', 'trap-para'); before('trap-para', 'your-turn'); before('shear-drag', 'perim-guess'); before('trap-height', 'trap-guess');
  before('trap-need', 'trap-idea'); before('trap-idea', 'trap-perp'); before('trap-letters', 'trap-thm'); before('trap-thm', 'trap-morph');
  before('your-turn', 'your-turn-why'); before('your-turn-why', 'two-ways'); before('two-ways', 'resolve');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states the results to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText);
  for (const s of ['Parallelogram Area Theorem', 'Trapezoid Area Theorem', 'same perimeter']) assert.match(t, new RegExp(s));
  // each theorem keeps one wording: the naming caption, its answer, and the takeaway line
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide])));
  for (const [id, w] of [['para-thm', 'a base\'s length times the length of the altitude drawn to it'], ['trap-thm', 'half of its altitude\'s length times the sum of its two bases\' lengths']]) {
    assert.ok(g[id].learn.includes(w) && g[id].answer.includes(w), `${id} says "${w}"`);
    assert.ok(t.includes(w), `the takeaway says "${w}"`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
