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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l2-')), '04-2-congruent-polygons'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const shown = (page) => page.evaluate(() => document.body.innerText);
async function drag(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => [window.scene.cam.toScreen(p), window.scene.cam.toScreen(q)], [from, to]);
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await page.mouse.move(b[0], b[1], { steps: 4 });
  await page.mouse.up();
}
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(200);
}
async function tapParts(page, ids) { for (const id of ids) { await page.locator(`[data-part="${id}"]`).first().click(); await page.waitForTimeout(100); } }

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 36);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'tiling');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Congruent Polygons');
  assert.equal(await page.title(), 'Congruent Polygons');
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (m === 'asking') {
        // every answer gets its own caption: try each option, each part, or (the tiles) two of them
        const opts = await page.$$eval('[data-opt]', (els) => els.map((e) => e.dataset.opt));
        const parts = await page.$$eval('[data-part]', (els) => [...new Set(els.map((e) => e.dataset.part))]);
        const tries = opts.length ? opts.map((o) => (p) => p.locator(`[data-opt="${o}"]`).first().click())
          : parts.length ? parts.map((x) => (p) => tapParts(p, [x]))
            : [[0, 0], [3.98, -2.3]].map((w) => async (p) => { const s = await p.evaluate((q) => window.scene.cam.toScreen(q), w); await p.mouse.click(s[0], s[1]); });
        for (let k = 0; k < tries.length; k++) {
          if (k > 0) { await goTo(page, i); await settle(page); await page.waitForTimeout(150); }
          await tries[k](page);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after try ${k}: ${await text(page, '#caption')}`);
        }
      }
    }
    // the pick-dependent captions of the later beats
    for (const [beatId, pick] of [['your-turn', 'cant'], ['odd-one', 0]]) {
      await goTo(page, await idx(page, beatId));
      // wait for this beat itself: right after goTo the page can still show the last beat's 'done'
      await page.waitForFunction((b) => document.body.dataset.beatId === b && document.body.dataset.mode === 'asking', beatId, { timeout: 30000 });
      await page.waitForTimeout(150);
      if (typeof pick === 'string') await page.locator(`[data-opt="${pick}"]`).click();
      else { const s = await page.evaluate(() => window.scene.cam.toScreen([0, 0])); await page.mouse.click(s[0], s[1]); }
      await finishGuess(page);
      await page.evaluate(() => document.getElementById('next').click());
      await page.waitForTimeout(400);
      assert.ok((await lines(page, '#caption')) <= limit, `after ${beatId} = ${pick} at ${vp.width}: ${await text(page, '#caption')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('reading a congruence: AB = FE, each wrong side gets its own reason; the six equations and the order question', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'read-eq');
  for (const [part, re] of [['ED', /1st and 2nd letters of FED are F and E, so AB = FE, not ED/], ['DF', /not DF/], ['FE', /^Yes: A and B are 1st and 2nd in ABC/]]) {
    await goTo(page, i); await settle(page);
    assert.equal(await nextLocked(page), true);
    await tapParts(page, [part]);
    assert.equal(await nextLocked(page), false);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
  }
  await goTo(page, await idx(page, 'marks')); await settle(page); await page.waitForTimeout(200);
  const t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['△ABC≅△FED', 'AB=FE', 'BC=ED', 'CA=DF', '∡A=∡F', '∡B=∡E', '∡C=∡D']) assert.ok(t.includes(s), `shows ${s}`);
  await goTo(page, await idx(page, 'order-guess')); await settle(page);
  await page.locator('[data-opt="yes"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /pair A with D and claim ∡A = ∡D/);
  await ctx.close();
});

test('the lesson\'s own numbers: 50 vertices; the hinge 3, 4 and 50° then 60°; the rays at 40° and 60°', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'polygon-50')); await settle(page); await page.waitForTimeout(200);
  assert.match(await shown(page), /50 vertices/);
  await goTo(page, await idx(page, 'sas-hinge')); await settle(page); await page.waitForTimeout(200);
  // the arc's label is typeset math: its degree sign reads as a raised ∘ on a line of its own
  let t = (await shown(page)).replace(/\s+/g, ' ').replace(/ ?∘/g, '°');
  for (const s of ['3', '4', '50°', 'Tries: 0 of 3']) assert.ok(t.includes(s), `hinge shows ${s}`);
  await goTo(page, await idx(page, 'sas-guess')); await settle(page); await page.waitForTimeout(200);
  assert.match((await shown(page)).replace(/\s+/g, ' ').replace(/ ?∘/g, '°'), /60°/);
  await goTo(page, await idx(page, 'asa-guess')); await settle(page); await page.waitForTimeout(200);
  t = (await shown(page)).replace(/\s+/g, ' ').replace(/ ?∘/g, '°');
  assert.match(t, /40°/); assert.match(t, /60°/);
  await ctx.close();
});

test('the explores: a drag of under 10° is not a try; Continue unlocks after three tries', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (const [id, moves] of [
    ['sas-hinge', [[[0.571, 1.564], [0.44, 1.65]], [[0.44, 1.65], [-2.695, 2.439]], [[-2.695, 2.439], [1.464, 0.5]], [[1.464, 0.5], [-0.632, 2.259]]]],
    ['asa-explore', [[[0.5, 1.964], [0.62, 2.0]], [[0.62, 2.0], [-0.964, 0.5]], [[-0.964, 0.5], [1.805, 2.439]], [[1.805, 2.439], [-0.328, 1.328]]]],
  ]) {
    await goTo(page, await idx(page, id));
    assert.equal(await settle(page), 'exploring');
    const want = [0, 1, 2, 3];
    for (let k = 0; k < moves.length; k++) {
      await drag(page, moves[k][0], moves[k][1]);
      await page.waitForTimeout(200);
      assert.match(await shown(page), new RegExp(`Tries: ${want[k]} of 3`), `${id} drag ${k}`);
      assert.equal(await nextLocked(page), k < 3, `${id} lock after drag ${k}`);
    }
    assert.match(await text(page, '#caption'), id === 'sas-hinge' ? /as the angle opens, the third side changes length/ : /C slides along the ray from A/);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: "can\'t tell" gets its own explanation and a cross, then the next step shows the shared side', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="cant"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /a third pair is hiding/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
  await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /hides in plain sight.*PN = PN/);
  assert.match((await shown(page)).replace(/\s+/g, ''), /PN=PN/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="sas"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes\. PI = PE, ∡IPN = ∡EPN, and side PN belongs to both triangles/);
  await b.ctx.close();
});

test('the held guess: the odd tile is saved, then judged at the end', async () => {
  for (const [pt, re] of [[[3.98, -2.3], /^You found it: that tile is a mirror image/], [[0, 0], /^The odd one is the mirror image at the lower right/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    const i = await idx(page, 'odd-one');
    await goTo(page, i); await settle(page);
    assert.equal(await nextLocked(page), true);
    const s = await page.evaluate((q) => window.scene.cam.toScreen(q), pt);
    await page.mouse.click(s[0], s[1]);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), /^Saved\./);
    await page.evaluate((k) => window.player.goTo(k, { animate: false }), await idx(page, 'resolve'));
    await settle(page);
    assert.match(await text(page, '#caption'), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('first-timer order, the confession and the takeaway', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('trace', 'confess'); before('slide-fails', 'fit-guess'); before('corr-name', 'congruent-def'); before('parts-equal', 'congruent-def');
  before('congruent-sym', 'read-eq'); before('marks', 'order-guess'); before('sas-hinge', 'sas-post'); before('asa-explore', 'asa-post');
  before('three-pairs', 'your-turn'); before('asa-post', 'your-turn');
  // one practice beat only: the your-turn (PIN and PEN); the extra postulate-naming question is gone
  assert.equal(ids.filter((x) => /your-turn$|name-guess/.test(x)).join(','), 'your-turn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  // the hook's stand-in tiles name the print they stand in for
  assert.match(g.tiling.learn, /M\. C\. Escher/);
  // the quicker test is asked for before the tracing is shown
  assert.match(g['polygon-50'].learn, /Is there a quicker test\?$/);
  assert.match(g['polygon-50'].learn, /Checking two tiles match/);
  // congruent is tied to "exact copy"; the locks are described, not commanded; S.A.S. is spelled out where it is named
  assert.match(g['congruent-def'].learn, /congruent\* polygons are exact copies/);
  assert.match(g['sas-guess'].learn, /^Now the angle between them is locked at 60°/);
  assert.match(g['asa-guess'].learn, /^Now ∠B is locked at 60°/);
  assert.match(g['sas-post'].learn, /S\.A\.S\. Postulate, for side-angle-side/);
  assert.match(g['read-eq'].learn, /letters of △ABC ≅ △FED/);
  assert.match(g.confess.learn, /^I have to confess: I said slide and turn/);
  assert.match(g.trace.learn, /Slide and turn the tracing/);
  const all = JSON.stringify(Object.values(g));
  assert.equal((all.match(/I have to confess/g) || []).length, 1);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.doesNotMatch(all, /\b(colour|grey|centre|metre|labelled)\b/i);
  await goTo(page, ids.indexOf('confess')); await settle(page); await page.waitForTimeout(200);
  assert.match((await shown(page)).replace(/\s+/g, ' '), /if needed, turn it over/);
  const i = ids.indexOf('takeaway');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = (await shown(page)).replace(/\s+/g, ' ');
  assert.match(t, /congruent iff some correspondence of their vertices makes all corresponding sides and angles equal/);
  assert.match(t, /mirror images are congruent/);
  assert.match(t, /S\.A\.S\. \(two sides and the included angle\) or A\.S\.A\. \(two angles and the included side\)/);
  assert.equal(g.teaser.teach, 'Next: Proving Triangles Congruent');
  await ctx.close();
});

test('color-linked captions: AB gold, the shared side PN pink; never more than three tinted symbols in a caption', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  // one entry per tinted name: a plain-word .tint span, or the glyphs of one formula that share a color (KaTeX colors each glyph)
  const tinted = (sel) => page.evaluate((s) => {
    const out = [...document.querySelectorAll(`${s} .tint`)].map((e) => ({ t: e.textContent.trim(), c: getComputedStyle(e).color }));
    document.querySelectorAll(`${s} .katex`).forEach((k) => {
      const by = new Map();
      k.querySelectorAll('[style*="color"]').forEach((e) => { if (e.querySelector('[style*="color"]')) return; const c = getComputedStyle(e).color; by.set(c, (by.get(c) || '') + e.textContent.trim()); });
      for (const [c, t] of by) out.push({ t, c });
    });
    return out;
  }, sel);
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    const names = new Set((await tinted('#caption')).map((x) => x.t).filter(Boolean));
    assert.ok(names.size <= 3, `beat ${i} tints ${[...names].join(', ')}`);
  }
  await goTo(page, await idx(page, 'read-eq')); await settle(page);
  assert.ok((await tinted('#caption')).some((x) => x.t === 'AB' && x.c === 'rgb(240, 172, 95)'), 'AB is gold in the words');
  await goTo(page, await idx(page, 'asa-guess')); await settle(page);
  assert.ok((await tinted('#caption')).some((x) => x.t === '60°' && x.c === 'rgb(192, 140, 232)'), 'the locked 60° at B is lavender in the words');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page);
  assert.ok((await tinted('#caption')).some((x) => x.t === 'PN' && x.c === 'rgb(238, 143, 198)'), 'PN is pink in the words');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('moving equations: the congruence grows out of the correspondence; AB = FE is read off it; F and D trade places', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const top = async () => (await shown(page)).replace(/\s+/g, '');
  await goTo(page, await idx(page, 'congruent-sym')); await settle(page); await page.waitForTimeout(200);
  let t = await top();
  assert.ok(t.includes('△ABC≅△FED') && !t.includes('ABC↔FED'), 'the correspondence became the congruence');
  // read-eq, played through with the right side: AB = FE appears under the congruence
  await goTo(page, await idx(page, 'read-eq')); await settle(page);
  await tapParts(page, ['FE']);
  await finishGuess(page);
  await page.waitForTimeout(300);
  t = await top();
  assert.ok(t.includes('△ABC≅△FED') && t.includes('AB=FE'), 'AB = FE sits under △ABC ≅ △FED');
  await goTo(page, await idx(page, 'order-guess')); await settle(page); await page.waitForTimeout(200);
  t = await top();
  assert.ok(t.includes('△ABC≅△DEF?') && !t.includes('△ABC≅△FED'), 'F and D traded places');
  assert.deepEqual(errors, []);
  await ctx.close();
});
