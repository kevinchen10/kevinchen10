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
const tmp = join(mkdtempSync(join(tmpdir(), 'conclusions-')), '01-1-drawing-conclusions'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const IDS = ['quote', 'dinner', 'conclusion', 'guest-thoughts', 'literally', 'three-bins', 'false-bin', 'not-certain', 'muggs', 'candy', 'poison', 'major', 'muggs-more', 'muggs-all', 'miss', 'two-pictures', 'both-fit', 'sort-muggs', 'story-arrow', 'confess', 'candy-fits', 'wizard', 'daylight', 'daylight-how', 'trolls', 'your-turn', 'peg', 'takeaway', 'teaser'];
// the right answers, and one wrong set per guess beat
const RIGHT = {
  'guest-thoughts': 'meatballs',
  'sort-muggs': { c1: 'true', c2: 'true', c3: 'false', c4: 'unsure', c5: 'unsure' },
  'your-turn': { t1: 'true', t2: 'false', t3: 'unsure', t4: 'true' },
};
const ALL_TRUE = { c1: 'true', c2: 'true', c3: 'true', c4: 'true', c5: 'true' };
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

test('the lesson is named Drawing Conclusions and starts with the quote', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Drawing Conclusions');
  assert.equal(await page.title(), 'Drawing Conclusions');
  assert.deepEqual(await page.evaluate(() => window.LESSON.beats.map((b) => b.id)), IDS);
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
      assert.ok(b.g.learn.length <= 140, `${b.id} learn is ${b.g.learn.length} characters`);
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
  // and what is really on the screen, beat by beat, in both modes
  for (const mode of ['learn', 'teach']) {
    const p = await open(LAPTOP, `?mode=${mode}`);
    const n = await p.page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(p.page, i); await settle(p.page); await p.page.waitForTimeout(100);
      assert.doesNotMatch(await p.page.evaluate(() => document.body.innerText), bad, `beat ${i} in ${mode} mode`);
    }
    await p.ctx.close();
  }
  const src = readFileSync(join(here, 'src', 'lesson.js'), 'utf8') + readFileSync(join(here, 'src', 'figures.js'), 'utf8') + readFileSync(join(here, 'src', 'guide.js'), 'utf8');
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
      const m = await settle(page);
      void m;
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

test('every after-reveal caption of the guess beats fits, for each kind of wrong answer', async () => {
  const cases = [
    ['guest-thoughts', 'person'],
    ['sort-muggs', ALL_TRUE],
    ['sort-muggs', { c1: 'false', c2: 'true', c3: 'false', c4: 'unsure', c5: 'unsure' }],
    ['sort-muggs', { c1: 'true', c2: 'unsure', c3: 'false', c4: 'unsure', c5: 'unsure' }],
    ['sort-muggs', { c1: 'true', c2: 'true', c3: 'true', c4: 'unsure', c5: 'unsure' }],
    ['sort-muggs', { c1: 'true', c2: 'true', c3: 'false', c4: 'true', c5: 'unsure' }],
    ['sort-muggs', { c1: 'true', c2: 'true', c3: 'false', c4: 'unsure', c5: 'true' }],
    ['your-turn', { t1: 'true', t2: 'false', t3: 'true', t4: 'true' }],
    ['your-turn', { t1: 'true', t2: 'false', t3: 'false', t4: 'true' }],
    ['your-turn', { t1: 'true', t2: 'true', t3: 'unsure', t4: 'true' }],
    ['your-turn', { t1: 'true', t2: 'false', t3: 'unsure', t4: 'unsure' }],
    ['your-turn', { t1: 'false', t2: 'false', t3: 'unsure', t4: 'true' }],
  ];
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

test('the dinner: three thoughts, the meatballs are the only guaranteed one, and the guess stays beside the truth', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'guest-thoughts'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  const opts = await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt')));
  assert.deepEqual(opts, ['meatballs', 'person', 'wife']);
  await page.click('[data-opt="person"]');
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(800);
  const s = await strokes(page);
  assert.ok(s.some((c) => c === '#ffff00' || c === 'rgb(255, 255, 0)'), 'the learner\'s pick is yellow');
  assert.ok(s.some((c) => c === '#58c4dd' || c === 'rgb(88, 196, 221)'), 'the right box is framed blue');
  assert.ok(!s.some((c) => /83c167|131, 193, 103|fc6255|252, 98, 85/i.test(c)), 'a wrong pick gets no green or red mark here');
  assert.match(await text(page, '#caption'), /Only the meatballs are guaranteed/);
  assert.equal((await hudText(page)).filter((t) => t === '?').length >= 2, true, 'a gray ? by each unsettled thought');
  await ctx.close();
});

test('the three bins: true and false are named first, the blank bin is named "not certain" last, and the peg beat shows the thoughts in their bins', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'three-bins'));
  await settle(page);
  await page.waitForTimeout(600);
  let t = await hudText(page);
  assert.ok(t.includes('true') && t.includes('false'), 'three-bins names true and false');
  assert.ok(!t.includes('not certain'), 'the third bin is still blank on three-bins');
  assert.ok(!t.includes('There are no meatballs tonight.'), 'the false thought comes on its own step');
  await goTo(page, await idx(page, 'false-bin'));
  await settle(page);
  await page.waitForTimeout(600);
  t = await hudText(page);
  assert.ok(t.includes('There are no meatballs tonight.') && !t.includes('not certain'), 'false-bin adds the false thought, the third bin still blank');
  await goTo(page, await idx(page, 'not-certain'));
  await settle(page);
  await page.waitForTimeout(600);
  t = await hudText(page);
  for (const s of ['true', 'false', 'not certain', 'There will be meatballs.', 'Peg is a person.', 'Peg is the host’s wife.', 'There are no meatballs tonight.']) assert.ok(t.includes(s), `not-certain shows "${s}"`);
  assert.equal(t.filter((x) => x === '?').length, 0, 'the thought-cloud ? marks fade out with the bins (the thoughts are tags now), and the options and their marks are gone');
  await goTo(page, await idx(page, 'peg'));
  await settle(page);
  await page.waitForTimeout(600);
  t = await hudText(page);
  for (const s of ['true', 'false', 'not certain', 'There will be meatballs.', 'There are no meatballs tonight.', 'Peg is a person.', 'Peg is the host’s wife.']) assert.ok(t.includes(s), `peg shows "${s}"`);
  assert.equal(t.filter((x) => x === '?').length, 1, 'the kitchen door keeps its ? (nobody says who Peg is)');
  await ctx.close();
});

test('Muggs: the counter climbs to 40+, the candles stop at almost 11, and the cards are the five we designed', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'candy'));
  await settle(page);
  await page.waitForTimeout(300);
  assert.ok((await hudText(page)).includes('40+'), 'the gold counter reads 40+');
  await goTo(page, await idx(page, 'muggs-more'));
  await settle(page);
  await page.waitForTimeout(300);
  const t = await hudText(page);
  assert.ok(t.includes('almost 11') && t.includes('Seneca Hotel') && t.includes('East Broad St.'));
  // the numbers are the story's: gold
  const gold = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => /almost 11|40\+/.test(l.textContent)).map((l) => getComputedStyle(l).color));
  assert.ok(gold.length >= 1 && gold.every((c) => c === 'rgb(240, 172, 95)'), `story numbers are gold: ${gold}`);
  // eleven candles, ten whole and the last half height
  const key = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'sort-muggs').guide.answer);
  assert.match(key, /forty/); assert.match(key, /almost eleven/);
  await goTo(page, await idx(page, 'sort-muggs'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.equal(await page.$$eval('[data-bin]', (e) => e.map((x) => x.getAttribute('data-bin')).join(',')), 'true,false,unsure');
  const first = await page.$eval('[data-card]', (e) => e.getAttribute('aria-label'));
  assert.equal(first, 'card: Muggs was an Airedale.');
  await ctx.close();
});

test('sorting Muggs: a real drag places the first card, Continue opens only after all five, and 5 of 5 right is shown', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sort-muggs'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  const box = async (sel) => (await page.locator(sel).first().boundingBox());
  const a = await box('[data-card="c1"]'), b = await box('[data-bin="true"]');
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  await page.waitForSelector('[data-tag="c1"]');
  const order = ['true', 'false', 'unsure', 'unsure'];
  for (let k = 0; k < 4; k++) {
    assert.equal(await nextLocked(page), true, `locked after ${k + 1} cards`);
    await page.click(`[data-bin="${order[k]}"]`);
    await page.waitForTimeout(150);
  }
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(1500);
  assert.ok((await hudText(page)).includes('5 of 5 right'));
  await ctx.close();
});

test('sorting Muggs with everything marked true: 2 of 5 right, the guesses stay yellow and the truth appears in blue', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'sort-muggs', ALL_TRUE);
  await page.waitForTimeout(1500);
  assert.ok((await hudText(page)).includes('2 of 5 right'), 'c1 and c2 are the only true ones');
  const colors = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => getComputedStyle(l).color));
  assert.ok(colors.filter((c) => c === 'rgb(255, 255, 0)').length === 5, 'five yellow guesses stay on screen');
  assert.ok(colors.filter((c) => c === 'rgb(88, 196, 221)').length === 3, 'three blue truths: false for eleven, not certain twice');
  const st = await strokes(page);
  assert.equal(st.filter((c) => /fc6255|252, 98, 85/i.test(c)).length, 0, 'no red cross in the Muggs sort: red crosses appear only on the your-turn beat');
  assert.match(await text(page, '#caption'), /“Almost eleven” is not eleven|Yellow: your pick/, 'the feedback answers the learner’s own mistake');
  await ctx.close();
});

test('the confession: two arrows that point opposite ways', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = await hudText(page);
  assert.equal(t.filter((s) => s === 'bitten').length, 2);
  assert.equal(t.filter((s) => s === 'got candy').length, 2);
  assert.ok(t.includes('Everyone who got candy had been bitten.'));
  // each arrow is a shaft and a head; the head's tip is on the right for the story and on the left for the card
  const arrows = await page.evaluate(() => [...document.querySelectorAll('#stage path')].map((p) => { const b = p.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, d: p.getAttribute('d') }; }).filter((q) => q.w > 40 && q.h < 2).sort((a, b) => a.y - b.y));
  assert.equal(arrows.length, 2, 'two arrow shafts');
  const heads = await page.evaluate(() => [...document.querySelectorAll('#stage path')].map((p) => { const b = p.getBoundingClientRect(); const d = p.getAttribute('d') || ''; const pts = (d.match(/-?\d+\.?\d*/g) || []).map(Number); return { y: b.y, w: b.width, h: b.height, tipX: pts[2], x0: pts[0], x1: pts[4] }; }).filter((q) => q.h > 8 && q.h < 30 && q.w < 30).sort((a, b) => a.y - b.y));
  assert.equal(heads.length, 2, 'two arrow heads');
  assert.ok(heads[0].tipX > heads[0].x0, 'the story arrow points right');
  assert.ok(heads[1].tipX < heads[1].x0, 'the card arrow points left');
  await ctx.close();
});

test('your turn: the tempting wrong answer (stone is true) gets its own explanation and a red cross', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await guess(page, 'your-turn', { t1: 'true', t2: 'false', t3: 'true', t4: 'true' });
    const cap = await text(page, '#caption');
    assert.match(cap, /stone is a guess/);
    assert.match(cap, /doesn’t say how daylight ended them/);
    assert.match(cap, /not certain/);
    await page.waitForTimeout(1200);
    assert.ok((await hudText(page)).includes('3 of 4 right'));
    const s = await strokes(page);
    assert.equal(s.filter((c) => /fc6255|252, 98, 85/i.test(c)).length, 1, 'one red cross, on the stone card');
    assert.equal(s.filter((c) => /83c167|131, 193, 103/i.test(c)).length, 3, 'three green checks');
    const colors = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => getComputedStyle(l).color));
    assert.ok(colors.includes('rgb(88, 196, 221)'), 'the right answer (not certain) appears in blue next to the yellow guess');
    await ctx.close();
  }
});

test('your turn: all four right gets the stone note too, and the other wrong answers are spoken to', async () => {
  const cases = [
    [{ t1: 'true', t2: 'false', t3: 'unsure', t4: 'true' }, /All four right/, /stone is a guess/i],
    [{ t1: 'true', t2: 'true', t3: 'unsure', t4: 'true' }, /heard the trolls plan/, /couldn’t hear/],
    [{ t1: 'true', t2: 'false', t3: 'unsure', t4: 'false' }, /twice over/, /more than once/],
    [{ t1: 'true', t2: 'false', t3: 'false', t4: 'true' }, /False would mean/, /stone is not certain/],
  ];
  for (const [d, a, b] of cases) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await guess(page, 'your-turn', d);
    const cap = await text(page, '#caption');
    assert.match(cap, a); assert.match(cap, b);
    await ctx.close();
  }
});

test('locked guess beats ignore a tap on the next zone (teaching mode keeps the direction)', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'sort-muggs'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  await page.evaluate(() => document.getElementById('next').click());
  assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking');
  assert.match(await text(page, '#direction'), /Drag each card onto a bin/);
  await ctx.close();
});

test('the trolls caption gives the fact behind "Bilbo told his part more than once", and no phone tag says the opposite of its card', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.match(await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'trolls').guide.learn), /twice/);
  await ctx.close();
  const src = readFileSync(join(here, 'src', 'lesson.js'), 'utf8');
  const tags = Object.fromEntries([...src.matchAll(/id: '([ct]\d)', text: '[^']*'[^}]*?tagN: '([^']*)'/g)].map((m) => [m[1], m[2]]));
  assert.equal(tags.t2, 'deaf', 'the dwarves could hear: the false card is "deaf", never "heard"');
  assert.equal(Object.keys(tags).length, 9, 'all nine cards have a phone tag');
  for (const [id, t] of Object.entries(tags)) assert.ok(t.length <= 4, `${id} phone tag "${t}" is at most 4 characters (the check mark must not touch it)`);
});

test('on a phone each story beat ends with every picture its caption names fully in view', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  for (const [id, n] of [['muggs', 1], ['candy', 1], ['poison', 1], ['major', 2], ['muggs-more', 3], ['wizard', 1], ['daylight', 2], ['daylight-how', 2], ['trolls', 3]]) {
    await goTo(page, await idx(page, id));
    await settle(page);
    await page.waitForTimeout(300);
    const frames = await page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#555555' && parseFloat(p.getAttribute('opacity')) > 0.1).map((p) => { const b = p.getBoundingClientRect(); return { x: b.x, r: b.right, y: b.y, b: b.bottom }; }));
    const shown = frames.filter((f) => f.b > 0 && f.y < 740);
    assert.equal(shown.length, n, `${id}: ${shown.length} frames in view`);
    for (const f of shown) assert.ok(f.x >= 40 && f.r <= 320 && f.y >= 0 && f.b <= 740, `${id}: a picture frame is cut off or under an arrow: ${JSON.stringify(f)}`);
  }
  await ctx.close();
});

test('the teaser: the rental sign is teal then gold, and the next lesson is named in teaching mode only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.match(await text(page, '#direction'), /Next: Conditional Statements\./);
  const cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.deepEqual(cols.find((c) => /out of cars/.test(c[0])), ['If we’re out of cars,', 'rgb(92, 208, 179)']);
  assert.deepEqual(cols.find((c) => /competition/.test(c[0])), ['we’ll get you one from our competition.', 'rgb(240, 172, 95)']);
  const learn = await open(LAPTOP, '?mode=learn');
  await goTo(learn.page, await idx(learn.page, 'teaser'));
  await settle(learn.page);
  assert.doesNotMatch(await learn.page.evaluate(() => document.body.innerText), /Conditional Statements/);
  await learn.ctx.close();
  await ctx.close();
});

test('a resize and a mode switch keep the picture (replay is exact)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'your-turn', RIGHT['your-turn']);
  const before = (await hudText(page)).sort().join('|');
  await page.setViewportSize({ width: 1280, height: 630 });
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(900);
  assert.equal((await hudText(page)).sort().join('|'), before);
  await page.keyboard.press('t');
  await page.waitForTimeout(1500);
  assert.equal((await hudText(page)).sort().join('|'), before, 'switching to teaching mode keeps the revealed sort');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the takeaway: just before the teaser, it lists on screen what to keep, in the words the lesson used', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes right before the teaser');
    await goTo(page, await idx(page, 'takeaway'));
    await settle(page);
    await page.waitForTimeout(600);
    const t = await hudText(page);
    for (const s of ['Take the passage literally: only what it says.', 'True: the words guarantee it.', 'False: the words rule it out.', 'Not certain: the words don’t decide it either way (the two-picture test).', 'A statement turned around is a new claim: test it too.', 'The usual mistake: treating not certain as true.']) assert.ok(t.includes(s), `${vp.width}: the takeaway shows "${s}"`);
    // every row is inside the screen and the rows do not overlap
    const boxes = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim()).map((l) => { const b = l.getBoundingClientRect(); return { x: b.x, r: b.right, y: b.y, b: b.bottom }; }).sort((a, b) => a.y - b.y));
    for (const b of boxes) assert.ok(b.x >= 0 && b.r <= vp.width && b.y >= 0 && b.b <= vp.height, `${vp.width}: a takeaway row is off screen ${JSON.stringify(b)}`);
    for (let k = 1; k < boxes.length; k++) assert.ok(boxes[k].y >= boxes[k - 1].b - 1, `${vp.width}: takeaway rows ${k - 1} and ${k} overlap`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('first-timer order: each new word is defined on screen before a step asks the learner to use it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn || '' })));
  const at = (id) => beats.findIndex((b) => b.id === id);
  const defined = (word) => beats.findIndex((b) => b.learn.includes(`*${word}*`));
  for (const [word, before] of [['conclusion', 'guest-thoughts'], ['guaranteed', 'three-bins'], ['literally', 'sort-muggs'], ['not certain', 'sort-muggs'], ['Airedale', 'sort-muggs'], ['two-picture test', 'sort-muggs'], ['passage', 'your-turn'], ['Trolls', 'your-turn'], ['Dwarves', 'your-turn']]) {
    const k = defined(word);
    assert.ok(k > 0 && k < at(before), `"${word}" is defined (step ${k}) before ${before} (step ${at(before)})`);
  }
  // the arrow is explained on its own step before the card's arrow swings round
  assert.ok(at('story-arrow') === at('confess') - 1);
  assert.match(beats[at('story-arrow')].learn, /if bitten, then got candy/);
  // the two-picture test comes before the Muggs sort; the candy card's arrow is explained only after the learner has sorted it
  assert.ok(at('both-fit') < at('sort-muggs'), 'both-fit comes before sort-muggs');
  for (const id of ['story-arrow', 'confess', 'candy-fits']) assert.ok(at(id) > at('sort-muggs'), `${id} comes after sort-muggs`);
  await ctx.close();
});

test('both sorts keep the passage words on screen, and the story pictures are gone', async () => {
  for (const [id, words] of [['sort-muggs', ['What the story says', 'forty or more names', 'almost eleven']], ['your-turn', ['What the passage says', 'made an end of them', 'tell his side twice']]]) {
    for (const [vp, mode] of [[LAPTOP, 'learn'], [PHONE, 'learn'], [LAPTOP, 'teach'], [PHONE, 'teach']]) {
      const { ctx, page } = await open(vp, `?mode=${mode}`);
      await goTo(page, await idx(page, id));
      await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
      await page.waitForTimeout(800);
      const all = (await hudText(page)).join(' | ');
      for (const w of words) assert.ok(all.includes(w), `${id} at ${vp.width} ${mode} shows "${w}": ${all}`);
      // the recap never runs into the dealt card or the bins
      const boxes = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() && getComputedStyle(l).opacity > 0.5).map((l) => { const b = l.getBoundingClientRect(); return { t: l.textContent.trim().slice(0, 20), y: b.y, b: b.bottom, x: b.x, r: b.right }; }));
      const rec = boxes.filter((b) => /^(What the|Muggs, an|Muggs lived|The writer|Old Major|The wizard|The dwarves|Once untied)/.test(b.t));
      const card = await page.$eval('[data-card]', (e) => { const b = e.getBoundingClientRect(); return b.y; });
      for (const r of rec) assert.ok(r.b <= card + 1 && r.y >= 0 && r.x >= 0 && r.r <= vp.width, `${id} at ${vp.width} ${mode}: recap line outside its room ${JSON.stringify(r)} card at ${card}`);
      await ctx.close();
    }
  }
});
