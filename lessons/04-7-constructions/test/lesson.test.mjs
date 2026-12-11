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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l7-')), '04-7-constructions'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const BEATS = 42;
const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const shown = (page) => page.evaluate(() => document.body.innerText);
const flat = async (page) => (await shown(page)).replace(/\s+/g, '').replace(/∘/g, '°');
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// a real mouse drag between two world points
async function drag(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => [window.scene.cam.toScreen(p), window.scene.cam.toScreen(q)], [from, to]);
  await page.mouse.move(a[0], a[1]);
  await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 });
  await page.mouse.move(b[0], b[1], { steps: 4 });
  await page.mouse.up();
}
// a point on ∠A's upper side (A at (−6, −1), side 4) at heading d
const up = (d) => [-6 + 4 * Math.cos(d * Math.PI / 180), -1 + 4 * Math.sin(d * Math.PI / 180)];
const turnBoth = async (page) => { await drag(page, up(50), up(25)); await page.waitForTimeout(400); await drag(page, up(25), up(105)); await page.waitForTimeout(400); };
// the white dot at C of the live triangle copy (on a phone △ABC sits higher): drag it down and to the right
const dragC = async (page) => {
  const [c, to] = await page.evaluate(() => { const n = window.scene.size.w < 700, c = window.FIG.triAt(n).C; return [c, [c[0] + 1.5, c[1] - 1]]; });
  await drag(page, c, to); await page.waitForTimeout(400);
};
const tapWorld = async (page, p) => { const s = await page.evaluate((q) => window.scene.cam.toScreen(q), p); await page.mouse.click(s[0], s[1]); };

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'tools');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Constructions');
  assert.equal(await page.title(), 'Constructions');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; no page errors on any beat', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide))), re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await shown(page), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line at 1093 px (two on a phone)', async () => {
  for (const [vp, limit] of [[LAPTOP, 1], [PHONE, 2]]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i); await settle(page);
      assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
      assert.ok((await text(page, '#direction')).length > 0);
      assert.ok((await lines(page, '#direction')) <= limit, `beat ${i} direction wraps at ${vp.width}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess, estimate and drag', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    const fits = async (what) => assert.ok((await lines(page, '#caption')) <= limit, `${what} at ${vp.width}: ${await text(page, '#caption')}`);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      await fits(`${id} before`);
      if (m === 'exploring') {
        if (id === 'tri-any') await dragC(page); else await turnBoth(page);
        assert.equal(await nextLocked(page), false, `${id}: explored`);
        await fits(`${id} after the drags`);
        continue;
      }
      if (m !== 'asking') continue;
      if (id === 'seg-guess') {
        for (const p of [[0.12, -2], [4.5, -2]]) {
          await goTo(page, i); await settle(page); await page.waitForTimeout(150);
          await tapWorld(page, p);
          await finishGuess(page);
          await fits(`${id} after a tap at ${p}`);
        }
        continue;
      }
      const opts = await page.$$eval('[data-opt]', (els) => els.map((e) => e.dataset.opt));
      assert.ok(opts.length >= 2, `${id} has answers to try`);
      for (let k = 0; k < opts.length; k++) {
        if (k > 0) { await goTo(page, i); await settle(page); await page.waitForTimeout(150); }
        await page.locator(`[data-opt="${opts[k]}"]`).first().click();
        await finishGuess(page);
        await fits(`${id} after ${opts[k]}`);
      }
    }
    // the pick-dependent captions after "your turn" and of the resolve
    for (const [beatId, pick, nextId] of [['your-turn', 'yes', 'your-turn-why'], ['hook-q', 'no', null]]) {
      await goTo(page, await idx(page, beatId)); await settle(page); await page.waitForTimeout(150);
      await page.locator(`[data-opt="${pick}"]`).click();
      await finishGuess(page);
      await goTo(page, await idx(page, nextId || 'resolve')); await settle(page); await page.waitForTimeout(150);
      await fits(`${nextId || 'resolve'} after ${beatId} = ${pick}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('every guess: each pick gets its own caption; the right ones begin with Yes or Right', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [beatId, right, wrongs] of [
    ['ang-step3', 'de', ['ad', 'none']], ['ang-why-guess', 'sss', ['sas', 'asa']], ['tri-guess', 'bc', ['ac', 'ab']],
    ['diff-guess', 'back', ['on']], ['your-turn', 'no', ['yes']],
  ]) {
    const seen = new Set();
    for (const o of [right, ...wrongs]) {
      await goTo(page, await idx(page, beatId)); await settle(page);
      assert.equal(await nextLocked(page), true, `${beatId} locks Continue`);
      await page.locator(`[data-opt="${o}"]`).click();
      await finishGuess(page);
      const c = await text(page, '#caption');
      if (o === right) assert.match(c, /^(Yes|Right)/, `${beatId} ${o}`); else assert.doesNotMatch(c, /^(Yes|Right)/, `${beatId} ${o}`);
      seen.add(c);
    }
    assert.equal(seen.size, 1 + wrongs.length, `${beatId}: every pick has its own caption`);
  }
  // the held question is only saved
  await goTo(page, await idx(page, 'hook-q')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="no"]').click(); await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved: we'll come back to it at the end/);
  await ctx.close();
});

test('the eye estimate: Continue locked until the dot moves; within half a unit is close, never a cross', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'seg-guess');
  // the gray marker starts a little right of C, so it never hides C's dot
  const start = await page.evaluate(() => window.FIG.SEG_START);
  assert.ok(start >= 0.4, `the marker starts ${start} from C`);
  for (const [p, re] of [[[0.12, -2], /^Close: your CD is nearly as long as AB/], [[4.5, -2], /^Your mark makes CD about 2\.1 times AB: eyes are rough/]]) {
    await goTo(page, i); await settle(page); await page.waitForTimeout(150);
    assert.equal(await nextLocked(page), true);
    await tapWorld(page, p);
    assert.equal(await nextLocked(page), false);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
    assert.ok(!(await page.evaluate(() => document.getElementById('stage').innerHTML.toLowerCase().includes('#fc6255'))), 'no red cross on an estimate');
  }
  // the next steps put D exactly √17 from C, beside the yellow estimate
  await goTo(page, await idx(page, 'seg-copy')); await settle(page); await page.waitForTimeout(200);
  const d = await page.evaluate(() => window.FIG.SEG.D);
  assert.ok(Math.abs(d[0] - 0.123) < 1e-3 && d[1] === -2);
  await ctx.close();
});

test('any angle: Continue stays locked until ∠A is made narrow and wide; ∡B always reads the same as ∡A', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'ang-any'));
  assert.equal(await settle(page), 'exploring');
  await page.waitForTimeout(300);
  assert.equal(await nextLocked(page), true);
  let t = await flat(page);
  assert.ok(t.includes('∡A=50°') && t.includes('∡B=50°'), 'both read 50° at first');
  assert.match(await shown(page), /Tried: 0 of 2/);
  await drag(page, up(50), up(25));
  await page.waitForTimeout(400);
  assert.equal(await nextLocked(page), true, 'narrow only is not enough');
  t = await flat(page);
  assert.ok(t.includes('∡A=25°') && t.includes('∡B=25°'), `both read 25° (${t.slice(0, 80)})`);
  await drag(page, up(25), up(105));
  await page.waitForTimeout(400);
  assert.equal(await nextLocked(page), false);
  t = await flat(page);
  assert.ok(t.includes('∡A=105°') && t.includes('∡B=105°'));
  assert.match(await shown(page), /Tried: 2 of 2/);
  assert.match(await text(page, '#caption'), /^Narrow or wide, ∡B follows ∡A/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('any triangle: Continue stays locked until C is dragged; ∡F always reads the same as ∡C', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'tri-any'));
    assert.equal(await settle(page), 'exploring');
    await page.waitForTimeout(300);
    assert.equal(await nextLocked(page), true);
    let t = await flat(page);
    assert.ok(t.includes('∡C=70°') && t.includes('∡F=70°'), `both read 70° at first (${t.slice(0, 80)})`);
    await dragC(page);
    assert.equal(await nextLocked(page), false);
    t = await flat(page);
    const c = t.match(/∡C=(\d+)°/), f = t.match(/∡F=(\d+)°/);
    assert.ok(c && f && c[1] === f[1] && c[1] !== '70', `the readings moved together (${t.slice(0, 80)})`);
    assert.match(await text(page, '#caption'), /^Any shape: the arcs always take the new AC and BC/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the lesson\'s own numbers: AR − CO on screen, and PUMA\'s four sides at every bend', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'diff-show')); await settle(page); await page.waitForTimeout(300);
  const t = await flat(page);
  for (const s of ['XY=AR', 'YZ=CO', 'XZ=AR−CO']) assert.ok(t.includes(s), `diff-show shows ${s}`);
  assert.ok(!t.includes('XZ=XY−YZ'), 'the morph replaced XY − YZ');
  const sides = await page.evaluate(() => [100, 110, 70].map((a) => { const F = window.FIG, q = F.pumaAt(a); return [F.dist(q.P, q.U), F.dist(q.U, q.M), F.dist(q.M, q.A), F.dist(q.A, q.P)].map((x) => Math.round(x * 100) / 100); }));
  for (const s of sides) assert.deepEqual(s, [4, 3, 3.5, 2.5]);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  // the flexing PUMA has no drag handle, and comes to rest at 70° at U: its pink side UM ends at that shape's M
  assert.equal(await page.evaluate(() => document.querySelector('[data-pin]')), null, 'nothing on the flexing PUMA looks draggable');
  const m = await page.evaluate(() => {
    const um = window.scene.mobs.find((x) => x.pts && x.pts.length === 2 && x.style && x.style.stroke === '#ee8fc6' && Math.hypot(x.pts[0][0] - 2, x.pts[0][1] + 1.5) < 1e-6);
    return um && um.pts[1];
  });
  const m70 = await page.evaluate(() => window.FIG.pumaAt(70).M);
  assert.ok(m && Math.hypot(m[0] - m70[0], m[1] - m70[1]) < 1e-3, `PUMA ends with 70° at U (M at ${m})`);
  await goTo(page, await idx(page, 'tri-f')); await settle(page); await page.waitForTimeout(300);
  const f = await page.evaluate(() => window.FIG.TRI_F);
  assert.deepEqual(f, [2, 1.3]);
  await ctx.close();
});

test('your turn: "Yes, always" gets its own explanation and a cross, then the next step explains it again', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="yes"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Tempting, since three sides fix a triangle\. But M could have gone anywhere on its arc/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
  await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Three sides fix a triangle, but a four-sided frame can flex: the same four sides, different shapes\. S\.S\.S\. is for triangles only/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="no"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right: four sides don't fix a quadrilateral\. Like the straw square/);
  await b.page.evaluate(() => document.getElementById('next').click());
  await b.page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
  await settle(b.page); await b.page.waitForTimeout(300);
  assert.match(await text(b.page, '#caption'), /^Watch it flex: the same four sides, different shapes/);
  await b.ctx.close();
});

test('the held question comes back at the end, with the learner\'s pick beside Yes', async () => {
  for (const [pick, re] of [['yes', /^You said yes, and it's true/], ['no', /^It can be done after all/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'hook-q')); await settle(page);
    await page.locator(`[data-opt="${pick}"]`).click(); await finishGuess(page);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await text(page, '#caption'), re);
    const html = await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase());
    assert.ok(html.includes('#ffff00') || html.includes('rgb(255, 255, 0)'), 'the pick is yellow');
    assert.ok(html.includes('#58c4dd') || html.includes('rgb(88, 196, 221)'), 'Yes is framed blue');
    await ctx.close();
  }
});

test('first-timer order, no confession, the takeaway and the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['tools', 'straightedge', 'compass', 'circle-def', 'arc', 'construction-def', 'hook-q', 'seg-given', 'seg-guess', 'seg-idea', 'seg-set', 'seg-copy', 'seg-why',
    'ang-given', 'ang-need', 'ang-idea', 'ang-arc1', 'ang-arc2', 'ang-step3', 'ang-g', 'ang-why-guess', 'ang-cpct', 'ang-any', 'tri-given', 'tri-idea', 'tri-arc1', 'tri-guess', 'tri-f', 'tri-sss', 'tri-any',
    'diff-q', 'diff-guess', 'diff-show', 'puma-given', 'puma-build', 'puma-a', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /I have to confess/);
  assert.match(g.tools.learn, /^Euclid drew his figures with just two tools/);
  assert.match(g['circle-def'].learn, /\*circle\*.*\*center\*.*\*radius\*/);
  assert.match(g.arc.learn, /\*arc\*/);
  assert.match(g['construction-def'].learn, /\*construction\*/);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.doesNotMatch(all, /\b(colour|grey|centre|metre|labelled)\b/i);
  const i = ids.indexOf('takeaway');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = (await shown(page)).replace(/\s+/g, ' ');
  assert.match(t, /A compass copies a length exactly/);
  assert.match(t, /Copied lengths fix a triangle \(S\.S\.S\.\)/);
  assert.match(t, /Copying a length onward adds it; copying it back takes it away/);
  assert.match(t, /Four sides don't fix a quadrilateral/);
  assert.equal(g.teaser.teach, 'Next: More Constructions');
  assert.match(g.teaser.learn, /rusted/);
  await ctx.close();
});
