import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const buildScript = join(here, '..', 'shared', 'build.mjs');
// build the lesson in a temp folder (no teacher's guide: that is built and tested elsewhere)
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'valid-invalid-')), '01-5-valid-and-invalid-deductions'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const IDS = ['quote', 'trial', 'fact', 'black-evidence', 'black-guess', 'as-if-then', 'euler', 'regions', 'place-black', 'black-why', 'white-evidence', 'place-white',
  'argument', 'deduction', 'valid', 'which-valid', 'fold-black', 'black-converse', 'fold-white', 'two-arguments',
  'letters', 'pattern-1', 'pattern-2', 'pattern-3', 'pattern-4', 'patterns', 'confess', 'hidden-if', 'sort-args', 'sort-why',
  'classroom', 'your-turn', 'resolve', 'takeaway', 'teaser'];
// the right answers, and one wrong set per guess beat
const RIGHT = {
  'black-guess': 'not-necessarily',
  'place-black': 'b',
  'place-white': 'out',
  'sort-args': { a1: 'converse', a2: 'inverse', a3: 'valid', a4: 'valid' },
  'your-turn': 'inverse',
};
const ALL_VALID = { a1: 'valid', a2: 'valid', a3: 'valid', a4: 'valid' };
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
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i); // never return the promise: a guess beat waits
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 25000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const captionLines = (page) => page.evaluate(() => {
  const c = document.querySelector('#caption .cap'); if (!c) return 0;
  const lh = parseFloat(getComputedStyle(document.getElementById('caption')).lineHeight);
  return Math.round(c.getBoundingClientRect().height / lh);
});
const directionLines = (page) => page.evaluate(() => {
  const c = document.querySelector('#direction .cap'); if (!c) return 0;
  const lh = parseFloat(getComputedStyle(document.getElementById('direction')).lineHeight);
  return Math.round(c.getBoundingClientRect().height / lh);
});
// open a guess beat, make the guess by setting the widget's draft (the real taps are in check.config.mjs), press Continue
async function guess(page, id, draft) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.equal(await nextLocked(page), true, `${id}: Continue starts locked`);
  await page.evaluate((d) => window.player.gate.widget.setDraft(d), draft);
  assert.equal(await nextLocked(page), false, `${id}: Continue opens after a full guess`);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(500);
}
const hudText = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.trim()).filter(Boolean));
// colors of drawn strokes on the stage
const strokes = (page) => page.evaluate(() => [...document.querySelectorAll('#stage path, #stage circle')].map((e) => (e.getAttribute('stroke') || '').toLowerCase()));

const squash = (t) => String(t).replace(/\s+/g, '');
const rgb = (c) => ({ teal: 'rgb(92, 208, 179)', gold: 'rgb(240, 172, 95)', yellow: 'rgb(255, 255, 0)', blue: 'rgb(88, 196, 221)' }[c] || c);


test('the lesson is named Valid and Invalid Deductions and starts with the quote', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Valid and Invalid Deductions');
  assert.equal(await page.title(), 'Valid and Invalid Deductions');
  assert.deepEqual(await page.evaluate(() => window.LESSON.beats.map((b) => b.id)), IDS);
  assert.match(await page.evaluate(() => document.body.innerText), /Let us calculate/, 'the quote is on the first beat');
  await settle(page);
  assert.match(await page.evaluate(() => document.body.innerText), /Leibniz/, 'with its mathematician');
  await ctx.close();
});

test('every beat has a full guide: learn, teach, ask, answer', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), 'duplicate id ' + b.id); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.length <= 135, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote', 'the quote is the first beat');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const bad = /\x6aacobs|\x68arold|exercise \d/i;
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const all = await page.evaluate(() => window.LESSON.beats.flatMap((b) => Object.values(b.guide)).concat(document.title, window.LESSON.title));
  for (const s of all) assert.doesNotMatch(String(s), bad);
  for (const mode of ['learn', 'teach']) {
    const p = await open(LAPTOP, `?mode=${mode}`);
    const n = await p.page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(p.page, i); await settle(p.page); await p.page.waitForTimeout(100);
      assert.doesNotMatch(await p.page.evaluate(() => document.body.innerText), bad, `beat ${i} in ${mode} mode`);
    }
    await p.ctx.close();
  }
  const src = readFileSync(join(here, 'src', 'lesson.js'), 'utf8') + readFileSync(join(here, 'src', 'figures.js'), 'utf8') + readFileSync(join(here, 'src', 'guide.js'), 'utf8') + readFileSync(join(here, 'check.config.mjs'), 'utf8');
  assert.doesNotMatch(src, /\x6aacobs|\x68arold/i, 'code and comments never name the author');
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every beat shows a one-line direction', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    const cap = await page.evaluate(() => document.getElementById('caption').textContent.trim());
    assert.equal(cap, '', `beat ${i} shows subtitle text in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0, `beat ${i} has no direction`);
    assert.ok((await directionLines(page)) <= 1, `beat ${i} direction wraps at 1093 px`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every reveal', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines before: ${await text(page, '#caption')}`);
      if (RIGHT[id]) {
        await page.evaluate((d) => window.player.gate.widget.setDraft(d), RIGHT[id]);
        await page.evaluate(() => document.getElementById('next').click());
        await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
        await page.waitForTimeout(200);
        assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('every after-reveal caption fits, for each kind of wrong answer', async () => {
  const cases = [['black-guess', 'guilty'], ['place-black', 'out'], ['place-white', 'a'], ['sort-args', ALL_VALID], ['your-turn', 'valid'], ['your-turn', 'converse']];
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const [id, d] of cases) {
      const { ctx, page } = await open(vp, '?mode=learn');
      await guess(page, id, d);
      const lines = await captionLines(page);
      assert.ok(lines <= limit, `${id} ${JSON.stringify(d)} at ${vp.width}: ${lines} lines: ${await text(page, '#caption')}`);
      await ctx.close();
    }
  }
});

test('the trial: a courtroom, two suspect cards, then the one fact on a board', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'trial'));
  await settle(page);
  await page.waitForTimeout(500);
  const t0 = squash(await page.evaluate(() => document.body.innerText));
  for (const s of ['Mr. Black', 'Miss White', 'jury']) assert.ok(t0.includes(squash(s)), `the courtroom shows ${s}`);
  assert.ok(!t0.includes(squash('Whoever committed the crime')), 'the fact waits for its own step');
  await goTo(page, await idx(page, 'fact'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  for (const s of ['Mr. Black', 'Miss White', 'jury', 'Whoever committed the crime is color-blind.']) assert.ok(t.includes(squash(s)), `shows ${s}`);
  const cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.deepEqual(cols.find((c) => c[0] === 'color-blind'), ['color-blind', rgb('gold')], 'color-blind is gold');
  await ctx.close();
});

test('black guess: the right box is framed blue next to the yellow pick, and the wrong pick gets its own caption and no red', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'black-guess'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.deepEqual(await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt'))), ['guilty', 'not-necessarily']);
  assert.equal(await nextLocked(page), true);
  await page.click('[data-opt="guilty"]');
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(900);
  const s = await strokes(page);
  assert.ok(s.some((c) => /ffff00|255, 255, 0/i.test(c)), 'the pick is yellow');
  assert.ok(s.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'the right box is framed blue');
  assert.ok(!s.some((c) => /83c167|131, 193, 103|fc6255|252, 98, 85/i.test(c)), 'no green or red on a wrong pick here');
  assert.match(await text(page, '#caption'), /Tempting: he matches the fact\. But plenty of innocent people are color-blind too/);
  assert.ok(squash(await page.evaluate(() => document.body.innerText)).includes('color-blind'), 'the stamp is on Mr. Black');
  await ctx.close();
});

test('the fact as circles: color-blind (gold) outside, guilty (teal) inside', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'euler'));
  await settle(page);
  await page.waitForTimeout(800);
  const circles = await page.evaluate(() => [...document.querySelectorAll('#stage path')].map((p) => { const b = p.getBoundingClientRect(); return { w: b.width, h: b.height, x: b.x + b.width / 2, y: b.y + b.height / 2, c: p.getAttribute('stroke') }; }).filter((b) => Math.abs(b.w - b.h) < 4 && b.w > 60 && b.c !== 'none'));
  assert.deepEqual(circles.map((c) => c.c), ['#f0ac5f', '#5cd0b3'], 'outer gold, inner teal');
  assert.ok(circles[1].w < circles[0].w * 0.6, 'guilty is the smaller circle');
  assert.ok(Math.abs(circles[1].x - circles[0].x) < circles[0].w / 2 && Math.abs(circles[1].y - circles[0].y) < circles[0].h / 2, 'and sits inside');
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('If a person is guilty, then he or she is color-blind.')));
  assert.ok(t.includes('guilty') && t.includes('color-blind'));
  await ctx.close();
});

test('place Mr. Black: a tap inside the color-blind circle leaves two dashed blue places, a tap outside is corrected', async () => {
  for (const [pick, re] of [['b', /He’s somewhere inside the color-blind circle/], ['out', /Not outside: he is color-blind/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await guess(page, 'place-black', pick);
    assert.match(await text(page, '#caption'), re);
    await page.waitForTimeout(1500);
    const dashed = await page.evaluate(() => [...document.querySelectorAll('#stage circle')].filter((c) => c.getAttribute('stroke-dasharray') || (c.style.strokeDasharray)).length);
    assert.equal(dashed, 2, 'two dashed copies of Mr. Black');
    const t = await hudText(page);
    assert.equal(t.filter((x) => x === '?').length, 2);
    assert.ok(t.includes('Mr. Black'));
    const s = await strokes(page);
    assert.equal(s.filter((c) => /83c167|131, 193, 103/i.test(c)).length, pick === 'b' ? 1 : 0, 'a check mark only for a right tap');
    assert.equal(s.filter((c) => /fc6255|252, 98, 85/i.test(c)).length, 0, 'no cross: that is for the your-turn beat');
    await ctx.close();
  }
});

test('place Miss White: outside both circles is forced, her name settles there', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'place-white', 'out');
  assert.match(await text(page, '#caption'), /Miss White is not guilty: that verdict is forced/);
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const circles = [...document.querySelectorAll('#stage path')].map((p) => p.getBoundingClientRect()).filter((b) => Math.abs(b.width - b.height) < 4 && b.width > 60).sort((a, b) => b.width - a.width);
    const lab = [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() === 'Miss White').map((l) => l.getBoundingClientRect());
    return { c: circles[0], labels: lab.map((b) => [b.x + b.width / 2, b.y + b.height / 2]) };
  });
  const cx = r.c.x + r.c.width / 2, cy = r.c.y + r.c.height / 2, rad = r.c.width / 2;
  // the card is one Miss White label (card or chip name); the settled one is outside the outer circle
  assert.ok(r.labels.some(([x, y]) => Math.hypot(x - cx, y - cy) > rad), `a Miss White label outside the circle: ${JSON.stringify(r.labels)}`);
  await ctx.close();
});

test('two arguments: each folds into one if-then, the converse and the contrapositive', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'two-arguments'));
  await settle(page);
  await page.waitForTimeout(1200);
  const vis = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => getComputedStyle(l).opacity !== '0').map((l) => l.textContent.trim()).join(' ').replace(/\s+/g, ''));
  assert.ok(vis.includes(squash('If a person is color-blind, then he or she is guilty.')), 'Mr. Black folds to the converse');
  assert.ok(vis.includes(squash('If a person is not color-blind, then he or she is not guilty.')), 'Miss White folds to the contrapositive');
  assert.ok(vis.includes('converse') && vis.includes('contrapositive'));
  assert.ok(vis.includes(squash('may be false: not valid')) && vis.includes(squash('equivalent: valid')), 'each folded statement says whether its argument is valid');
  const cols = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#labels .lbl')].filter((l) => /^(may be false: not valid|equivalent: valid)$/.test(l.textContent.trim())).map((l) => [l.textContent.trim(), getComputedStyle(l).color])));
  assert.notEqual(cols['may be false: not valid'], cols['equivalent: valid'], 'the two notes differ in color');
  assert.equal(cols['equivalent: valid'], 'rgb(255, 255, 255)', 'white note');
  assert.ok(!vis.includes(squash('Mr. Black is color-blind.')) && !vis.includes(squash('So Miss White is not guilty.')), 'the two folded lines are gone');
  assert.equal((vis.match(/Ifapersonisguilty,thenheorsheiscolor-blind\./g) || []).length, 2, 'the fact heads both columns');
  await ctx.close();
});

test('four patterns: four diagrams, words in order valid, converse error, inverse error, valid', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'patterns'));
  await settle(page);
  await page.waitForTimeout(800);
  const circles = await page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((p) => /^#(f0ac5f|5cd0b3)$/.test(p.getAttribute('stroke'))).map((p) => p.getBoundingClientRect()).filter((b) => Math.abs(b.width - b.height) < 4 && b.width > 40).length);
  assert.equal(circles, 8, 'two circles in each of four diagrams');
  const words = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => /^(valid|converse error|inverse error)$/.test(l.textContent.trim())).sort((a, b) => a.getBoundingClientRect().x - b.getBoundingClientRect().x).map((l) => l.textContent.trim()));
  assert.deepEqual(words, ['valid', 'converse error', 'inverse error', 'valid']);
  const tex = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex')].length);
  assert.equal(tex, 4, 'one pattern in symbols under each diagram');
  const dashed = await page.evaluate(() => [...document.querySelectorAll('#stage circle')].filter((c) => c.getAttribute('stroke-dasharray')).length);
  assert.equal(dashed, 2, 'the two errors leave a dashed copy; the two valid patterns do not');
  // each diagram sits in its own gray box ("outside both"), and the boxes do not overlap
  const boxes = await page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#888888').map((p) => { const b = p.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }).filter((b) => b.w > 60 && b.h > 60));
  assert.equal(boxes.length, 4, `four gray boxes: ${JSON.stringify(boxes)}`);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!meets(boxes[i], boxes[j]), `gray boxes ${i} and ${j} overlap`);
  await ctx.close();
});

test('the confession: invalid does not mean innocent, and the guilty place brightens', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await page.waitForFunction(() => window.LESSON && document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(500);
  assert.ok(squash(await page.evaluate(() => document.body.innerText)).includes(squash('Invalid does not mean innocent.')));
  const fills = await page.evaluate(() => [...document.querySelectorAll('#stage circle')].map((c) => (c.getAttribute('fill') || c.style.fill || '').toLowerCase()));
  assert.ok(fills.some((f) => /ffffff|255, 255, 255/.test(f)), 'a solid white dot brightens the guilty place');
  assert.ok(!fills.some((f) => /58c4dd|88, 196, 221/.test(f)), 'blue is not used as a fill here: it would read as the answer');
  const cap = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'confess').guide.learn);
  assert.match(cap, /^“Invalid” doesn’t mean Mr. Black is innocent/);
  await ctx.close();
});

test('sorting arguments: the four cards in order, a real drag then taps, 4 of 4 right', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sort-args'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.deepEqual(await page.$$eval('[data-bin]', (e) => e.map((x) => x.getAttribute('data-bin'))), ['valid', 'converse', 'inverse']);
  assert.match(await page.$eval('[data-card]', (e) => e.getAttribute('aria-label')), /^card: If you see spots before your eyes/);
  const box = async (sel) => (await page.locator(sel).first().boundingBox());
  const a = await box('[data-card="a1"]'), b = await box('[data-bin="converse"]');
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  await page.waitForSelector('[data-tag="a1"]');
  for (const [k, id] of [['inverse', 'a2'], ['valid', 'a3'], ['valid', 'a4']]) {
    assert.equal(await nextLocked(page), true, `locked before ${id}`);
    await page.click(`[data-bin="${k}"]`);
    await page.waitForTimeout(150);
  }
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(1500);
  assert.ok((await hudText(page)).includes('4 of 4 right'));
  const t = squash(await page.evaluate(() => document.body.innerText));
  for (const name of ['leopard:', 'moths:', 'Eloise:', 'pencil:']) assert.ok(t.includes(name), `the pattern of the ${name} argument is written above the bins`);
  assert.equal(await page.$$eval('#labels .katex', (e) => e.length), 4, 'four patterns in symbols');
  await ctx.close();
});

test('sorting arguments with all four marked valid: 2 of 4 right, guesses yellow, the truth in blue', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'sort-args', ALL_VALID);
  await page.waitForTimeout(1500);
  assert.ok((await hudText(page)).includes('2 of 4 right'), 'Eloise and the pencil are the only valid ones');
  const colors = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => getComputedStyle(l).color));
  assert.equal(colors.filter((c) => c === rgb('yellow')).length, 4, 'four yellow guesses stay on screen');
  assert.equal(colors.filter((c) => c === rgb('blue')).length, 2, 'two blue truths: the leopard and the moths are errors');
  await ctx.close();
});

test('your turn: the tempting answer (valid) gets its own explanation and a red cross; the other wrong answer another', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await guess(page, 'your-turn', 'valid');
    const cap = await text(page, '#caption');
    assert.match(cap, /It sounds fair, which is why it’s tempting/);
    assert.match(cap, /inverse error/);
    await page.waitForTimeout(1500);
    const s = await strokes(page);
    assert.equal(s.filter((c) => /fc6255|252, 98, 85/i.test(c)).length, 1, 'one red cross beside the wrong pick');
    assert.equal(s.filter((c) => /83c167|131, 193, 103/i.test(c)).length, 0, 'no green check');
    assert.ok(s.some((c) => /ffff00|255, 255, 0/i.test(c)), 'the yellow pick stays');
    assert.ok(s.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'the right box is framed in blue');
    const t = squash(await page.evaluate(() => document.body.innerText));
    assert.equal((await page.$$eval('[data-opt]', (e) => e.length)), 3, 'the three boxes stay under the diagram');
    assert.ok(t.includes('thisclass') && t.includes('beforelunch') && t.includes(squash('stop paying attention')));
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'your-turn', 'converse');
  assert.match(await text(page, '#caption'), /Invalid, yes, but it denies the hypothesis rather than swapping/);
  await ctx.close();
});

test('your turn: the right answer gets a green check and a different explanation', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'your-turn', 'inverse');
  assert.match(await text(page, '#caption'), /Right: the inverse error\. Not boring doesn’t rule out drifting off/);
  await page.waitForTimeout(800);
  const s = await strokes(page);
  assert.equal(s.filter((c) => /83c167|131, 193, 103/i.test(c)).length, 1, 'one green check');
  assert.equal(s.filter((c) => /fc6255|252, 98, 85/i.test(c)).length, 0, 'no red cross');
  await ctx.close();
});

test('the classroom: three pupils at desks and a clock at ten to twelve', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('The students will stop paying attention if the class is boring.')));
  assert.ok(t.includes(squash('The class isn’t boring.')) && t.includes(squash('So the students will pay attention.')));
  assert.deepEqual(await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt'))), ['valid', 'converse', 'inverse']);
  const [pupil, clock] = await page.evaluate(() => [window.FIG.art(window.FIG.ART.pupil, { at: [0, 0], h: 1 }).length, window.FIG.art(window.FIG.ART.clock, { at: [0, 0], h: 1 }).length]);
  assert.ok(pupil >= 4 && clock >= 6);
  await ctx.close();
});

test('locked guess beats ignore a tap on the next zone (teaching mode keeps the direction)', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'sort-args'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  await page.evaluate(() => document.getElementById('next').click());
  assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking');
  assert.match(await text(page, '#direction'), /Drag each card onto a bin below/);
  await ctx.close();
});

test('the verdicts: Miss White is cleared in white, Mr. Black gets no verdict in gray', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(800);
  const cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.deepEqual(cols.find((c) => c[0] === 'not guilty: it follows'), ['not guilty: it follows', 'rgb(255, 255, 255)']);
  assert.deepEqual(cols.find((c) => c[0] === 'no verdict from this evidence'), ['no verdict from this evidence', 'rgb(136, 136, 136)']);
  await ctx.close();
});

test('the teaser: tulips with faces and two if-thens, and the next lesson is named in teaching mode only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.match(await text(page, '#direction'), /Next: Arguments with Two Premises\./);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('too-soft bed → sleepy flowers')) && t.includes(squash('sleepy flowers → silent flowers')) && t.includes('?'));
  const learn = await open(LAPTOP, '?mode=learn');
  await goTo(learn.page, await idx(learn.page, 'teaser'));
  await settle(learn.page);
  assert.doesNotMatch(await learn.page.evaluate(() => document.body.innerText), /Arguments with Two Premises/);
  await learn.ctx.close();
  await ctx.close();
});

test('a resize and a mode switch keep the picture (replay is exact)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'your-turn', 'valid');
  const before = (await hudText(page)).sort().join('|');
  await page.setViewportSize({ width: 1280, height: 630 });
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(1200);
  assert.equal((await hudText(page)).sort().join('|'), before);
  await page.keyboard.press('t');
  await page.waitForTimeout(2000);
  assert.equal((await hudText(page)).sort().join('|'), before, 'switching to teaching mode keeps the revealed answer');
  assert.deepEqual(errors, []);
  await ctx.close();
});

// the boxes of every label or KaTeX block on the stage whose text matches, in px
const boxesOf = (page, sel, re) => page.evaluate(([q, src]) => [...document.querySelectorAll(q)].filter((e) => new RegExp(src).test(e.textContent.trim()) && getComputedStyle(e).opacity !== '0').map((e) => { const r = e.getBoundingClientRect(); return { t: e.textContent.trim(), x: r.x, y: r.y, w: r.width, h: r.height }; }), [sel, re.source]);
const meets = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('four patterns on a phone in teaching mode: no formula or verdict word touches another', async () => {
  for (const vp of [PHONE, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
    const { ctx, page } = await open(vp, '?mode=teach');
    await goTo(page, await idx(page, 'patterns'));
    await settle(page);
    await page.waitForTimeout(800);
    const tex = await boxesOf(page, '#labels .lbl .katex', /./);
    const words = await boxesOf(page, '#labels .lbl', /^(valid|converse error|inverse error)$/);
    assert.equal(tex.length, 4); assert.equal(words.length, 4);
    const all = [...tex.map((b, i) => ({ ...b, n: 'formula ' + i })), ...words.map((b, i) => ({ ...b, n: 'word ' + i }))];
    for (let i = 0; i < all.length; i++) {
      assert.ok(all[i].x >= 0 && all[i].x + all[i].w <= vp.width, `${all[i].n} stays on screen at ${vp.width}`);
      for (let j = i + 1; j < all.length; j++) assert.ok(!meets(all[i], all[j]), `${all[i].n} and ${all[j].n} meet at ${vp.width}: ${JSON.stringify([all[i], all[j]])}`);
    }
    await ctx.close();
  }
});

test('the patterns are written with words, not logic symbols', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'patterns'));
  await settle(page);
  await page.waitForTimeout(600);
  const t = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex')].map((k) => k.textContent));
  for (const x of t) assert.doesNotMatch(x, /[¬∴]/);
  assert.ok(t.some((x) => /not/.test(x)) && t.every((x) => /so/.test(x)));
  await ctx.close();
});

test('place Miss White on a phone in teaching mode: the stamp stays inside her card', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'place-white'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  await page.waitForTimeout(600);
  const r = await page.evaluate(() => {
    const gold = [...document.querySelectorAll('#stage path')].filter((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#f0ac5f').map((p) => p.getBoundingClientRect()).filter((b) => b.width > 40 && b.height < 60 && b.height > 12);
    const cards = [...document.querySelectorAll('#stage path')].filter((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#ffffff').map((p) => p.getBoundingClientRect()).filter((b) => b.width > 100 && b.height > 40 && b.height < 120);
    return { gold: gold.map((b) => [b.x, b.right]), cards: cards.map((b) => [b.x, b.right]) };
  });
  assert.ok(r.gold.length >= 1 && r.cards.length >= 1, JSON.stringify(r));
  const [gx0, gx1] = r.gold[0], [cx0, cx1] = r.cards[0];
  assert.ok(gx0 >= cx0 && gx1 <= cx1, `the stamp ${gx0}..${gx1} sits inside the card ${cx0}..${cx1}`);
  await ctx.close();
});

test('your turn on a phone in teaching mode: no label crosses a circle stroke', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await guess(page, 'your-turn', 'inverse');
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const circles = [...document.querySelectorAll('#stage path')].filter((p) => ['#f0ac5f', '#5cd0b3'].includes((p.getAttribute('stroke') || '').toLowerCase())).map((p) => ({ p, b: p.getBoundingClientRect() })).filter(({ b }) => Math.abs(b.width - b.height) < 4 && b.width > 40).sort((a, b) => b.b.width - a.b.width);
    const labels = [...document.querySelectorAll('#labels .lbl')].filter((l) => /^(class is boring|before lunch\?|\?)$/.test(l.textContent.trim()) && getComputedStyle(l).opacity !== '0').map((l) => ({ t: l.textContent.trim(), b: l.getBoundingClientRect() }));
    const name = (t) => t;
    const ring = (c, b) => ({ cx: c.x + c.width / 2, cy: c.y + c.height / 2, r: c.width / 2 });
    return { circles: circles.map(({ b }) => ring(b, b)), labels: labels.map((l) => ({ t: name(l.t), x0: l.b.x, x1: l.b.right, y0: l.b.y, y1: l.b.bottom })) };
  });
  assert.ok(r.circles.length >= 2 && r.labels.length >= 2, JSON.stringify(r));
  for (const l of r.labels) for (const c of r.circles) {
    const pts = [[l.x0, l.y0], [l.x1, l.y0], [l.x0, l.y1], [l.x1, l.y1]].map(([x, y]) => Math.hypot(x - c.cx, y - c.cy));
    const inside = pts.every((d) => d < c.r - 2), outside = pts.every((d) => d > c.r + 2);
    assert.ok(inside || outside, `label "${l.t}" crosses a circle stroke: ${JSON.stringify([l, c])}`);
  }
  await ctx.close();
});

test('your turn in teaching mode: the diagram has its gray box, and "this class?" sits inside it, clear of the answer boxes', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=teach');
    await guess(page, 'your-turn', 'inverse');
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const rect = (e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
      const gray = [...document.querySelectorAll('#stage path')].filter((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#888888').map(rect).filter((b) => b.w > 100 && b.h > 100);
      const tag = [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() === 'this class?').map(rect)[0];
      const opts = [...document.querySelectorAll('[data-opt]')].map(rect);
      return { gray, tag, top: Math.min(...opts.map((o) => o.y)) };
    });
    assert.equal(r.gray.length, 1, JSON.stringify(r));
    const g = r.gray[0], t = r.tag;
    assert.ok(t.x >= g.x && t.x + t.w <= g.x + g.w && t.y >= g.y && t.y + t.h <= g.y + g.h, `"this class?" inside the gray box at ${vp.width}: ${JSON.stringify(r)}`);
    assert.ok(g.y + g.h <= r.top, `the gray box ends above the answer boxes at ${vp.width}: ${JSON.stringify(r)}`);
    await ctx.close();
  }
});

test('sorting arguments on a phone in teaching mode: no check mark covers a tag, and the headers fit their bins', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await guess(page, 'sort-args', { a1: 'converse', a2: 'inverse', a3: 'valid', a4: 'valid' });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const rect = (e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    const tags = [...document.querySelectorAll('#labels .lbl')].filter((l) => /^(Eloise|pencil|leopard|moths)$/.test(l.textContent.trim()) && getComputedStyle(l).color === 'rgb(255, 255, 0)').map((l) => ({ t: l.textContent.trim(), ...rect(l) }));
    const marks = [...document.querySelectorAll('#stage g')].filter((g) => { const p = g.querySelector('path'); return p && g.children.length === 1 && ['#83c167', '#fc6255'].includes((p.getAttribute('stroke') || '').toLowerCase()); }).map(rect);
    const bins = [...document.querySelectorAll('[data-bin]')].map((b) => ({ id: b.getAttribute('data-bin'), ...rect(b) }));
    const heads = [...document.querySelectorAll('#labels .lbl')].filter((l) => /^(valid|converse error|inverse error)$/.test(l.textContent.trim())).map((l) => { const range = document.createRange(); range.selectNodeContents(l); const b = range.getBoundingClientRect(); return { t: l.textContent.trim(), x: b.x, right: b.right, sw: l.scrollWidth, cw: l.clientWidth }; });
    return { tags, marks, bins, heads };
  });
  assert.equal(r.tags.length, 4); assert.ok(r.marks.length >= 4);
  for (const t of r.tags) for (const m of r.marks) assert.ok(!meets(t, m), `a mark covers the tag ${t.t}: ${JSON.stringify([t, m])}`);
  for (const h of r.heads) {
    const bin = r.bins.find((b) => b.x <= h.x + 1 && h.right <= b.x + b.w + 1);
    assert.ok(bin, `header "${h.t}" sits inside one bin: ${JSON.stringify([h, r.bins])}`);
  }
  await ctx.close();
});

test('takeaway: the step before the teaser lists what to keep', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.length - 2, 'the takeaway comes just before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.match(await text(page, '#caption'), /^What to keep/);
  const t = squash(await page.evaluate(() => document.body.innerText));
  for (const s0 of ['A deduction is valid if its conclusion must be true', 'From a → b: “a, so b” and “not b, so not a” are valid.',
    '“b, so a” is the converse error.', '“not a, so not b” is the inverse error.', 'Invalid does not mean false']) assert.ok(t.includes(squash(s0)), `the takeaway says "${s0}"`);
  for (const k of ['1', '2', '3', '4']) assert.ok((await hudText(page)).includes(k), `row ${k} is numbered`);
  await ctx.close();
});

test('first-timer order: every object is shown, and every word named, before a step asks about it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('fact', 'black-evidence'); before('black-evidence', 'black-guess'); before('as-if-then', 'euler'); before('regions', 'place-black');
  before('white-evidence', 'place-white'); before('argument', 'valid'); before('valid', 'fold-black'); before('letters', 'pattern-1');
  before('pattern-1', 'pattern-2'); before('hidden-if', 'sort-args'); before('classroom', 'your-turn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  // each new word is set in italics (*word*) where it first appears
  const defined = { trial: ['suspects', 'jury'], fact: ['Color-blind'], 'black-evidence': ['prosecutor'], argument: ['argument'], deduction: ['deduction'],
    valid: ['valid', 'invalid'], 'black-converse': ['converse'], 'two-arguments': ['contrapositive'], 'pattern-2': ['converse error'], 'pattern-3': ['inverse error'] };
  for (const [id, words] of Object.entries(defined)) for (const w of words) assert.ok(g[id].learn.includes(`*${w}*`), `${id} defines ${w}`);
  // guess directions name the boxes, the diagram or the cards, and the check arrow
  for (const id of ['black-guess', 'your-turn']) assert.match(g[id].learn, /Tap one of the (two|three) boxes below, then the arrow at right/, id);
  for (const id of ['place-black', 'place-white']) assert.match(g[id].learn, /Tap a spot in the circles or the gray box, then the arrow at right \(check\)\./, id);
  assert.match(g['sort-args'].learn, /Drag each card onto a bin below, then the arrow at right \(check\)\./);
  for (const id of ['black-guess', 'place-black', 'place-white', 'sort-args', 'your-turn']) assert.match(g[id].teach, /^(Your turn: )?(tap|drag) (a|one|each|the diagram)/i, `${id} teach direction names the action and the object`);
  await ctx.close();
});

test('the three places in the diagram are numbered in a gray box before Mr. Black is placed', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'regions'));
  await settle(page);
  await page.waitForTimeout(800);
  const t = await hudText(page);
  for (const k of ['1', '2', '3']) assert.ok(t.includes(k), `place ${k} is numbered`);
  const box = await page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#888888').map((p) => p.getBoundingClientRect()).filter((b) => b.width > 150 && b.height > 100).length);
  assert.ok(box >= 1, 'a gray box frames the circles');
  await ctx.close();
});
