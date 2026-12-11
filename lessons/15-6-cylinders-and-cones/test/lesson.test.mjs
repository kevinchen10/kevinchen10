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
// the quote is looked up by folder name; "../shared/src/ch15.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch15l6-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '15-6-cylinders-and-cones');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 33;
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
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// drag the element matching `from` onto the center of the element matching `to`, in 8 steps
async function dragSel(page, from, to) {
  const c = async (s) => { const r = await page.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const p = await c(from), q = await c(to);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
// the caption as read on screen: KaTeX's hidden MathML copy left out
const captionOf = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\u200b/g, '').trim(); });
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const readout = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, '').replace(/∘/g, '°'); }).join('|'));

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'magritte');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Cylinders and Cones');
  assert.equal(await page.title(), 'Cylinders and Cones');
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
      await settle(page);
      await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt], [data-pick]')].map((e) => e.dataset.opt ? `[data-opt="${e.dataset.opt}"]` : `[data-pick="${e.dataset.pick}"]`));
        for (const sel of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(sel).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${sel}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});


test('the street: the held guess is saved, and the end judges it and shows a strip of one width', async () => {
  for (const [opt, re] of [['never', /^You said never, and that’s right\. Seen from above, the street is a flat strip between parallel lines/], ['far', /^They never meet\. Seen from above, the street is a flat strip/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'street-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    await goTo(page, await idx(page, 'resolve-roof')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), /far things look small\. The roof is truly a cone/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the cone: in a right cone the axis is the altitude; a wrong pick gets its own reason', async () => {
  const a = await guessWith(LAPTOP, 'right-q', 'longer');
  assert.match(await captionOf(a.page), /^That was the leaning cone\. Standing up, the axis is perpendicular to the base, so it is the altitude itself/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'sides-q', 'over');
  assert.match(await captionOf(b.page), /^Its corners stay on the cylinder’s round edges, so it stays inside/);
  await b.ctx.close();
});

test('many sides: B climbs to 12.53 and Bh to 62.65 at 48 sides; Continue opens only at 48', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'many-sides')); await settle(page); await page.waitForTimeout(300);
  const t0 = await readout(page);
  for (const s of ['B=10.39', '12.57', '62.83', '51.96']) assert.ok(t0.includes(s), `${s} in ${t0}`);
  assert.equal(await nextLocked(page), true);
  for (let k = 0; k < 3; k++) { await page.locator('[data-step="1"]').first().click(); await page.waitForTimeout(300); }
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /up to 48 sides: now 24/);
  await page.locator('[data-step="1"]').first().click(); await page.waitForTimeout(400);
  const t1 = await readout(page);
  for (const s of ['B=12.53', '62.65']) assert.ok(t1.includes(s), `${s} in ${t1}`);
  assert.equal(await nextLocked(page), false);
  await goTo(page, await idx(page, 'cone-sides')); await settle(page); await page.waitForTimeout(300);
  const t2 = await readout(page);
  for (const s of ['20.88', '20.94']) assert.ok(t2.includes(s), `${s} in ${t2}`);
  for (const [id, name] of [['cyl-thm', 'Cylinder Volume Theorem'], ['cone-thm', 'Cone Volume Theorem']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the leaning cylinder holds 63π; 21π gets its own reason', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'oblique-q', 'v21');
  assert.match(await captionOf(page), /^21π is a third of the cylinder’s 63π\. The cross sections match at every height, so by Cavalieri’s Principle both hold 63π/);
  assert.match(await readout(page), /V=63π/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('doubling a cone: the radius ×4 from 2.25π to 9π; Continue opens only once the height alone (×2) and both (×8) are found', async () => {
  const a = await guessWith(LAPTOP, 'double-q', 'x2');
  assert.match(await captionOf(a.page), /^If the radius appeared once, yes\. But r is squared/);
  const t = await readout(a.page);
  assert.ok(t.includes('9π') && t.includes('4'), t);
  assert.match(t, /V=4⋅31πr2h/);
  await a.ctx.close();
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'double')); await settle(page); await page.waitForTimeout(300);
  assert.ok((await readout(page)).includes('2.25π'));
  assert.equal(await nextLocked(page), true);
  // the radius alone (×4) was the question before: it does not count
  await dragSel(page, '[data-handle="r"]', '[data-spot="r3"]');
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /height alone: \?,\s+both: \?/);
  // both doubled (×8): still locked, the height alone is missing
  await dragSel(page, '[data-handle="h"]', '[data-spot="h6"]');
  assert.match(await bodyText(page), /height alone: \?,\s+both: ×8/);
  assert.ok((await readout(page)).includes('18π'));
  assert.equal(await nextLocked(page), true);
  // the radius back to 1.5 with the height doubled: ×2 opens Continue
  await dragSel(page, '[data-handle="r"]', '[data-spot="r15"]');
  assert.match(await bodyText(page), /height alone: ×2,\s+both: ×8/);
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the flattened cylinder: a rectangle 2πr by h, lateral area 2πrh, total area 2πrh + 2πr²', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'unroll-q', 'circle');
  assert.match(await captionOf(page), /^The circles are the bases\. The curved surface opens into a rectangle/);
  await goTo(page, await idx(page, 'lat-area')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /lateralarea=2πrh/);
  await goTo(page, await idx(page, 'total-area')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /totalarea=2πrh\+2πr2/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: 8π gets its own explanation and a red cross; 16π is right; each cone is 3 tall, not 6', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'v8');
  assert.match(await captionOf(a.page), /^Each cone is only 3 tall, half the cylinder, so each holds 4π, not 8π\. The space: 24π−2⋅4π=16π/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'v16');
  assert.match(await captionOf(page), /^Yes\. The cylinder holds π⋅22⋅6=24π/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^The trap is the cones’ height: they meet in the middle, so each is 3 inches tall, not 6/);
  const t = await readout(page);
  assert.match(t, /cylinder:π⋅22⋅6=24π/);
  assert.match(t, /eachcone:31π⋅22⋅3=4π/);
  assert.match(t, /space=16π/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, the definition cards, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['magritte', 'street-q', 'circle-region', 'cone-recipe', 'cone-def', 'cone-parts', 'cone-axis', 'oblique-cone', 'cone-alt', 'right-q', 'cyl-recipe',
    'cyl-def', 'cyl-parts', 'vol-need', 'sides-q', 'many-sides', 'cyl-thm', 'oblique-q', 'cone-sides', 'cone-thm', 'double-q', 'double', 'wrap-need', 'unroll-q',
    'lat-area', 'total-area', 'your-turn', 'your-turn-why', 'resolve', 'resolve-roof', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['cone-def', 'Cone (definition)'], ['cyl-def', 'Cylinder (definition)']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser points to the ball of string', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve-roof');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['A cone is built like a pyramid, and a cylinder like a prism, on circular regions', 'Cylinder Volume Theorem', 'Cone Volume Theorem', 'lateral area']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /Luke Roberts/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
