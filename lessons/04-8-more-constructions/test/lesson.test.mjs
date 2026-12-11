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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l8-')), '04-8-more-constructions'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const BEATS = 43;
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
// three releases where PA = PB, from P's start (2.5, 2.5)
const hunt = async (page) => {
  for (const [p, q] of [[[2.5, 2.5], [0.02, 2]], [[0, 2], [0.03, -1.5]], [[0, -1.5], [-0.02, 3.3]]]) { await drag(page, p, q); await page.waitForTimeout(300); }
};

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
  assert.equal(beats[1].id, 'rusty');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'More Constructions');
  assert.equal(await page.title(), 'More Constructions');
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess and the hunt', async () => {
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
        await drag(page, [2.5, 2.5], [1.5, 1]); await page.waitForTimeout(300);
        await fits(`${id} after a release where PA ≠ PB`);
        await drag(page, [1.5, 1], [0.02, 2]); await page.waitForTimeout(300);
        await fits(`${id} after one mark`);
        await drag(page, [0, 2], [0.03, -1.5]); await page.waitForTimeout(300);
        await drag(page, [0, -1.5], [-0.02, 3.3]); await page.waitForTimeout(400);
        assert.equal(await nextLocked(page), false, `${id}: three marks unlock`);
        await fits(`${id} after three marks`);
        continue;
      }
      if (m !== 'asking') continue;
      const opts = await page.$$eval('[data-opt]', (els) => els.map((e) => e.dataset.opt));
      assert.ok(opts.length >= 2, `${id} has answers to try`);
      for (let k = 0; k < opts.length; k++) {
        if (k > 0) { await goTo(page, i); await settle(page); await page.waitForTimeout(150); }
        await page.locator(`[data-opt="${opts[k]}"]`).first().click();
        await finishGuess(page);
        await fits(`${id} after ${opts[k]}`);
      }
    }
    // the pick-dependent captions after a guess
    for (const [beatId, pick, nextId] of [['your-turn', 'yes', 'your-turn-why'], ['hook-q', 'no', 'resolve'], ['equi-guess', 'scatter', 'equi-explore']]) {
      await goTo(page, await idx(page, beatId)); await settle(page); await page.waitForTimeout(150);
      await page.locator(`[data-opt="${pick}"]`).click();
      await finishGuess(page);
      await goTo(page, (await idx(page, nextId)) + (nextId === 'equi-explore' ? 1 : 0)); await settle(page); await page.waitForTimeout(150);
      await fits(`${nextId} after ${beatId} = ${pick}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('every guess: each pick gets its own caption; the right ones begin with Yes or Right', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [beatId, right, wrongs] of [
    ['cd-guess', 'sss', ['sas', 'asa']], ['right-guess', 'right', ['acute', 'cant']], ['open-guess', 'more', ['any', 'exact']],
    ['ang-why-guess', 'sss', ['sas', 'asa']], ['your-turn', 'no', ['yes']],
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
  // the held question and the prediction before the hunt are only saved
  for (const [beatId, pick, re] of [['hook-q', 'no', /^Saved: we'll come back to it at the end/], ['equi-guess', 'mid', /^Saved\. Let's test it/]]) {
    await goTo(page, await idx(page, beatId)); await settle(page);
    assert.equal(await nextLocked(page), true);
    await page.locator(`[data-opt="${pick}"]`).click(); await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
  }
  await ctx.close();
});

test('the hunt: Continue stays locked until three marks; a release where PA ≠ PB leaves none; the caption answers the prediction', async () => {
  for (const [pick, re] of [['line', /^Your marks agree with your guess/], ['mid', /^The midpoint is one such point, but your marks are others/], ['scatter', /^Your marks aren't scattered/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'equi-guess')); await settle(page);
    await page.locator(`[data-opt="${pick}"]`).click(); await finishGuess(page);
    await goTo(page, await idx(page, 'equi-explore'));
    // goTo deletes the explore's own state but keeps the saved prediction of the beat before
    assert.equal(await settle(page), 'exploring');
    await page.waitForTimeout(300);
    assert.equal(await nextLocked(page), true);
    assert.match(await shown(page), /Marks: 0 of 3/);
    assert.match(await shown(page), /Your guess:/);
    await drag(page, [2.5, 2.5], [1.5, 1]); await page.waitForTimeout(300);
    assert.equal(await nextLocked(page), true);
    assert.match(await shown(page), /Marks: 0 of 3/);
    assert.match(await text(page, '#caption'), /^Not yet: PA and PB differ/);
    await drag(page, [1.5, 1], [0.02, 2]); await page.waitForTimeout(300);
    assert.match(await shown(page), /Marks: 1 of 3/);
    // the same spot again does not count
    await drag(page, [0, 2], [0.01, 2.2]); await page.waitForTimeout(300);
    assert.match(await shown(page), /Marks: 1 of 3/);
    await drag(page, [0, 2.2], [0.03, -1.5]); await page.waitForTimeout(300);
    assert.equal(await nextLocked(page), true);
    await drag(page, [0, -1.5], [-0.02, 3.3]); await page.waitForTimeout(500);
    assert.match(await shown(page), /Marks: 3 of 3/);
    assert.equal(await nextLocked(page), false);
    assert.match(await text(page, '#caption'), re);
    const marks = await page.evaluate(() => window.scene.mobs.filter((m) => m.p && m.style && m.style.fill === '#58c4dd').map((m) => m.p));
    assert.equal(marks.length, 3);
    for (const p of marks) assert.equal(p[0], 0, 'every mark sits on the middle line');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the lesson\'s own numbers: the moving equations end where they should, and the readouts agree', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'right-why')); await settle(page); await page.waitForTimeout(300);
  let t = await flat(page);
  assert.ok(t.includes('∡3=∡4'), 'right-why keeps ∡3 = ∡4');
  assert.ok(t.includes('∡3+∡3=180°'), 'the 4 became a 3');
  assert.ok(!t.includes('∡3+∡4=180°'), 'the old line is gone');
  assert.ok(t.includes('∡3=∡4=90°'));
  await goTo(page, await idx(page, 'resolve-same')); await settle(page); await page.waitForTimeout(300);
  t = await flat(page);
  for (const s of ['AA′=BB′', 'A′M=B′M', 'AM=BB′+B′M', 'AM=BM']) assert.ok(t.includes(s), `resolve-same shows ${s} (${t.slice(0, 120)})`);
  assert.ok(!t.includes('AM=AA′+A′M'), 'the morph replaced AA′ + A′M');
  await goTo(page, await idx(page, 'open-guess')); await settle(page);
  await page.locator('[data-opt="more"]').click(); await finishGuess(page);
  t = await flat(page);
  assert.ok(t.includes('opening=2.5cm') && t.includes('AB=3cm'), `the opening ends at 2.5 cm (${t.slice(0, 120)})`);
  await goTo(page, await idx(page, 'ang-any')); await settle(page); await page.waitForTimeout(300);
  t = await flat(page);
  assert.ok(t.includes('∡BAD=25°') && t.includes('∡CAD=25°'), 'the angle comes back to 50°, halves 25°');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  const dots = await page.evaluate(() => window.scene.mobs.filter((m) => m.p && m.style && m.style.fill && m.p[1] === -1.5).map((m) => ({ p: m.p, c: m.style.fill })));
  const foot = dots.find((d) => d.c === '#5cd0b3'), mid = dots.find((d) => d.c === '#ffffff' && Math.abs(d.p[0]) < 1e-9);
  assert.ok(foot && Math.abs(foot.p[0] + 1.293) < 1e-3, 'the teal foot is at x = −1.29');
  assert.ok(mid, 'the white midpoint is at x = 0');
  await ctx.close();
});

test('your turn: "Yes" gets its own explanation and a cross, then the next step explains it again', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="yes"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Tempting, since it bisects the angle\. But halving an angle doesn't halve the side across from it/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
  await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Halving the angle doesn't halve the opposite side\. Watch: the ray meets TU at the teal dot/);
  assert.match(await shown(page), /Your guess: yes, it also bisects TU/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="no"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Right: here it lands left of the middle, nearer T/);
  await b.page.evaluate(() => document.getElementById('next').click());
  await b.page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
  await settle(b.page); await b.page.waitForTimeout(300);
  assert.match(await text(b.page, '#caption'), /^Watch the compass bisect ∠G\. Its ray meets/);
  assert.match(await shown(b.page), /Your guess: no, it doesn't bisect TU/);
  await b.ctx.close();
});

test('the held question comes back at the end, with the learner\'s pick beside Yes', async () => {
  for (const [pick, re] of [['yes', /^You said yes, and it works/], ['no', /^It can be done after all/]]) {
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

test('first-timer order, the one confession, the takeaway and the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['rusty', 'fail', 'hook-q', 'equidistant', 'equi-guess', 'equi-explore', 'perp-bis', 'theorem', 'given', 'proof-need', 'proof-stuck', 'proof-idea',
    'cd-guess', 'angles-12', 'sas-ce', 'right-guess', 'right-why', 'bisects', 'proof-p1', 'proof-p2', 'confess', 'same-side', 'seg-need', 'bisect-seg', 'open-guess', 'draw-cd',
    'ang-need', 'ang-idea', 'bisect-ang', 'ang-arcs', 'ang-why-guess', 'ang-any', 'tug-fig', 'your-turn', 'your-turn-why',
    'resolve-idea', 'resolve-step', 'resolve-arcs', 'resolve-same', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.equal((all.match(/I have to confess/g) || []).length, 1);
  assert.match(g.confess.learn, /^I have to confess: I only drew C and D on opposite sides/);
  assert.match(g.equidistant.learn, /\*equidistant\*/);
  assert.match(g['perp-bis'].learn, /\*perpendicular bisector\*/);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.doesNotMatch(all, /\b(colour|grey|centre|metre|labelled)\b/i);
  assert.doesNotMatch(all, /The plan:/);
  const i = ids.indexOf('takeaway');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = (await shown(page)).replace(/\s+/g, ' ');
  assert.match(t, /Points equidistant from the endpoints of a segment lie on its perpendicular bisector/);
  assert.match(t, /Equidistant Points Theorem: the line through two such points is the perpendicular bisector/);
  assert.match(t, /To bisect a segment/);
  assert.match(t, /To bisect an angle/);
  assert.equal(g.teaser.teach, 'Next chapter: Inequalities');
  assert.match(g.teaser.learn, /^In a New Yorker cartoon, a bartender/); // the cartoon is redrawn only as a stand-in, so the caption names it
  assert.match(g.rusty.learn, /^Ollie's compass sat out in a rainstorm/);
  await ctx.close();
});
