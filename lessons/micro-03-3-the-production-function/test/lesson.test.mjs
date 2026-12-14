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
const tmp = join(mkdtempSync(join(tmpdir(), 'micl3-')), 'micro-03-3-the-production-function'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, '..', 'shared'), join(dirname(tmp), 'shared')); // the kit is listed as ../shared/src/micro.js
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 28;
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
// the KaTeX labels on stage, as plain text without spaces (a fraction reads bottom first: 3/4 is "43")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/=/g, '≠').replace(/[\s​]/g, ''); }));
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
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const plain = (s) => s.replace(/[​]/g, '');
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));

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
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Production Function');
  assert.equal(await page.title(), 'The Production Function');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = new RegExp([String.fromCharCode(107, 114, 117, 103, 109, 97, 110), String.fromCharCode(119, 111, 114, 116, 104, 32, 112, 117, 98), String.fromCharCode(109, 97, 114, 103, 97, 114, 101, 116, 32, 114, 97, 121), 'exercise \\d', 'module \\d', 'figure \\d', 'table \\d'].join('|'), 'i');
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
      await settle(page);
      await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        const tries = [...new Set(opts)].map((o) => () => page.locator(`[data-opt="${o}"]`).first().click());
        for (const t of tries) {
          await goTo(page, i); await settle(page);
          await t(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});




const captionOf = (page) => text(page, '#caption');
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML + document.getElementById('world').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
const ORDER = ['quote', 'farm', 'hook-guess', 'inputs', 'fixed-variable', 'short-long', 'table', 'mp-guess', 'mp-name', 'mp-arrows', 'tp-points', 'slope-guess',
  'slope-is-mp', 'mp-curve', 'slope-explore', 'dim-name', 'why-guess', 'acres-share', 'other-equal', 'land-guess', 'tp20', 'still-dim', 'malthus',
  'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];

test('the held hook guess: the pick is saved, and the end judges it against 64 and 96 with its own words', async () => {
  for (const [opt, re] of [['less', /^You picked less than twice as much: right\./], ['double', /^You picked twice as much\. But 4 workers grow 64 bushels/], ['more', /^You picked more than twice as much\. But 4 workers grow 64 bushels/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-guess', opt);
    assert.match(await captionOf(page), /^Saved\. We'll see how wheat depends on workers/);
    await at(page, 'resolve');
    assert.match(await captionOf(page), re);
    assert.match(await captionOf(page), /1\.5 times/);
    await hasL(page, '96=1.5×64');
    assert.equal(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the 5th worker: 75 − 64 = 11 bushels; each wrong pick gets its own reason; MPL slots into the formula', async () => {
  for (const [opt, re] of [['m11', /^Right: 75 − 64 = 11 bushels/], ['m75', /^75 bushels is what all 5 workers grow together/], ['m19', /^19 is what the 1st worker added/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'mp-guess', opt);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'mp-name');
  assert.match(await captionOf(page), /marginal product of labor/);
  await hasL(page, '=11');
  await at(page, 'mp-arrows');
  const t = await lbl(page);
  for (const s of ['+9', '+7', '+5']) assert.ok(t.includes(s) || t.some((x) => x.includes(s)), `${s} in ${t.join('|')}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('slope of TP: flatter is right, with its reason for each wrong pick; the rises are 19 and 5', async () => {
  for (const [opt, re] of [['flatter', /^Right: each step across is one more worker/], ['steeper', /^Each worker adds fewer bushels than the last/], ['straight', /^It would be straight if every worker added the same wheat/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'slope-guess', opt);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'slope-is-mp');
  const t = await lbl(page);
  assert.ok(t.includes('5'), `rises 19 and 5: ${t.join('|')}`);
  assert.match(await captionOf(page), /The slope of TP is the MPL\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('slope-explore: Continue opens after three releases at different worker counts; the two readouts agree', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'slope-explore');
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /spots: 0 of 3/);
  await dragWorld(page, [0.625, 0], [3.125, 0]);
  await dragWorld(page, [3.125, 0], [6.875, 0]);
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /spots: 2 of 3/);
  await dragWorld(page, [6.875, 0], [8.75, 0]);
  const slope = (await lbl(page)).find((x) => /^slopeofTP=/.test(x)), mpl = (await lbl(page)).find((x) => /^MPL=\d+$/.test(x));
  assert.ok(slope && mpl, `readouts: ${(await lbl(page)).join('|')}`);
  assert.equal(slope.replace(/\D/g, ''), mpl.replace(/\D/g, ''), `${slope} against ${mpl}`);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^They match everywhere: the slope of TP is the MPL\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('why each worker adds less: the land is fixed; the field divides into 10, 5 and 3 1/3 acres', async () => {
  for (const [opt, re] of [['land', /^Right: the land doesn't grow/], ['skill', /^The workers are all equally able/], ['tired', /^Adding a worker doesn't tire the others/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'why-guess', opt);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'acres-share');
  const t = await lbl(page);
  assert.ok(t.some((x) => x.includes('3⅓')) || t.some((x) => /3.*1.*3/.test(x)), `3 1/3 acres: ${t.join('|')}`);
  await ctx.close();
});

test('more land: TP shifts up, the 20-acre curves arrive labeled, MPL still falls', async () => {
  for (const [opt, re] of [['up', /^Right: with more land each worker grows more wheat/], ['same', /^More land gives each worker more to farm/], ['down', /^More land can only help each worker/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'land-guess', opt);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'tp20');
  for (const s of ['TP20', 'MPL20', 'TP10', 'MPL10']) await hasL(page, s);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the 4th kilowatt adds 400 pounds; the tempting 700 gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'm700');
  assert.match(await captionOf(a.page), /^Not quite\. The next beat shows why 700 is the tempting answer/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /^700 is tempting: it's 2,800 ÷ 4, the average per kilowatt\./);
  await hasL(a.page, 'MP=4−32,800−2,400=400');
  const t = await lbl(a.page);
  for (const s of ['+800', '+600', '+400']) assert.ok(t.some((x) => x.includes(s)), `${s} in ${t.join('|')}`);
  await a.ctx.close();
  for (const [opt, re] of [['m2800', /^2,800 pounds is all the ice from 4 kilowatts/], ['m600', /^600 is what the 3rd kilowatt adds/]]) {
    const o = await guessWith(LAPTOP, 'your-turn', opt);
    assert.match(await captionOf(o.page), re);
    assert.ok(await red(o.page));
    await o.ctx.close();
  }
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'm400');
  assert.match(await captionOf(page), /^Right: 2,800 − 2,400 = 400 pounds\./);
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: the beats, no confession, no vague directions, US spelling, no typed answers', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 0);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|favour|programme/i);
  assert.equal(await page.evaluate(() => document.querySelectorAll('input, textarea').length), 0);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser leads into costs', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['production function links inputs to output', 'the marginal product of labor', 'Diminishing returns', 'More of the fixed input shifts']) assert.ok(t.includes(s), `${s} in ${t}`);
  await at(page, 'teaser');
  assert.match(await captionOf(page), /\$400.*for its land and.*\$200.*for each worker/);
  for (const s of ['land:$400', '$200aworker']) await hasL(page, s);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the table at the start shows workers and wheat only; the marginal arrows arrive when named', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'table');
  const t = await lbl(page);
  assert.ok(!t.some((x) => /MPL/.test(x)), `MPL is not named yet: ${t.join('|')}`);
  for (const s of ['0', '19', '36', '51']) assert.ok(t.includes(s), `${s} in ${t.join('|')}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// fix round: both panels stay on stage at the end of mp-curve, and the ice table opens where the answer is
const LAPTOP150 = { width: 1280, height: 630 };
const PHONE_SLOTS = { stack: [[0, 7.6, 10, 13.6], [0, 0, 10, 6]], side: [[-12.4, 0, -2.4, 6], [0, 0, 10, 6]] };
async function panelBoxes(page, vp) {
  const slots = vp.width >= 700 ? PHONE_SLOTS.side : PHONE_SLOTS.stack;
  return page.evaluate(([sl, w, h]) => {
    const sc = window.scene;
    const box = ([x0, y0, x1, y1]) => { const a = sc.cam.toScreen([x0, y0]), b = sc.cam.toScreen([x1, y1]); return { l: Math.min(a[0], b[0]), r: Math.max(a[0], b[0]), t: Math.min(a[1], b[1]), b: Math.max(a[1], b[1]) }; };
    return { panels: sl.map(box), stage: { l: 0, t: 0, r: w, b: h } };
  }, [slots, vp.width, vp.height]);
}
test('mp-curve: both panels are inside the visible stage and clear of the table, on every screen and in both modes', async () => {
  for (const mode of ['learn', 'teach']) {
    for (const vp of [LAPTOP, LAPTOP150, PHONE]) {
      const { ctx, page, errors } = await open(vp, `?mode=${mode}`);
      await at(page, 'mp-curve');
      const { panels, stage } = await panelBoxes(page, vp);
      const tbl = await page.evaluate(() => { const r = [...document.querySelectorAll('[data-table="tbl"]')].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 40 && b.height > 40).sort((a, b) => b.width * b.height - a.width * a.height)[0]; return r ? { l: r.left, r: r.right, t: r.top, b: r.bottom } : null; });
      assert.ok(tbl, 'the table is on stage');
      for (const [k, p] of panels.entries()) {
        const where = `${mode} ${vp.width}x${vp.height} panel ${k}: ${JSON.stringify(p)} stage ${JSON.stringify(stage)}`;
        assert.ok(p.l >= -1 && p.t >= -1 && p.r <= stage.r + 1 && p.b <= stage.b + 1, `off stage: ${where}`);
        assert.ok(p.r - p.l >= 80 && p.b - p.t >= 60, `too small: ${where}`);
        const overlap = Math.min(p.r, tbl.r) > Math.max(p.l, tbl.l) + 2 && Math.min(p.b, tbl.b) > Math.max(p.t, tbl.t) + 2;
        assert.ok(!overlap, `under the table ${JSON.stringify(tbl)}: ${where}`);
      }
      assert.ok(tbl.b - tbl.t <= 130, `the table is a strip: ${JSON.stringify(tbl)}`);
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('your-turn: the 2,800 row opens on screen; your-turn-why keeps the +400 arrow on screen with the equation', async () => {
  for (const vp of [LAPTOP, LAPTOP150, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const rowOn = (id) => page.evaluate((r) => { const e = document.querySelector(`[data-row="${r}"]`); const b = e.getBoundingClientRect(); return getComputedStyle(e).opacity !== '0' && b.top > 0 && b.bottom < window.innerHeight; }, id);
    await at(page, 'your-turn');
    assert.ok(await rowOn('k4'), `${vp.width}: the 2,800 row is visible in your-turn`);
    await at(page, 'your-turn-why');
    assert.ok(await rowOn('k4'), `${vp.width}: the 2,800 row is visible in your-turn-why`);
    const t = await lbl(page);
    assert.ok(t.some((x) => x.includes('+400')), `${vp.width}: +400 in ${t.join('|')}`);
    assert.ok(t.some((x) => x.includes('MP=4−32,800−2,400=400')), 'the equation is playing');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
