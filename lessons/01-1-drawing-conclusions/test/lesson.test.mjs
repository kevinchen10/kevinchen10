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
const IDS = ['quote', 'dinner', 'conclusion', 'surprise', 'muggs', 'candy', 'poison', 'major', 'muggs-more', 'muggs-all', 'literally', 'which-sure', 'three-bins', 'false-bin', 'missed-open', 'two-ways', 'miss', 'two-pictures', 'both-fit', 'not-certain', 'candy-card', 'story-arrow', 'confess', 'candy-fits', 'wizard', 'daylight', 'daylight-how', 'trolls', 'your-turn', 'peg', 'takeaway', 'teaser'];
// the right answers, and one wrong set per guess beat
const RIGHT = {
  'which-sure': 'forty',
  'your-turn': { t1: 'true', t2: 'false', t3: 'unsure', t4: 'true' },
};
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
    ['which-sure', 'missed'],
    ['which-sure', 'eleven'],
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

test('which is guaranteed: three conclusions from the Muggs story, only "at least forty" is, and the guess stays beside the truth', async () => {
  for (const [pick, why] of [['eleven', /almost eleven, and that rules out eleven/], ['missed', /fired, never whether he hit/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'which-sure'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
    const opts = await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt')));
    assert.deepEqual(opts, ['missed', 'forty', 'eleven']);
    await page.click(`[data-opt="${pick}"]`);
    assert.equal(await nextLocked(page), false);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
    await page.waitForTimeout(800);
    const s = await strokes(page);
    assert.ok(s.some((c) => c === '#ffff00' || c === 'rgb(255, 255, 0)'), 'the learner\'s pick is yellow');
    assert.ok(s.some((c) => c === '#58c4dd' || c === 'rgb(88, 196, 221)'), 'the right box is framed blue');
    assert.ok(!s.some((c) => /83c167|131, 193, 103|fc6255|252, 98, 85/i.test(c)), 'a wrong pick gets no green or red mark here');
    assert.match(await text(page, '#caption'), why, `the feedback answers the pick "${pick}"`);
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'which-sure', 'forty');
  assert.match(await text(page, '#caption'), /^Yes: .*forty or more names/);
  await ctx.close();
});

test('the three bins: true and false are named first, the blank bin is named "not certain" last, and the peg beat shows only the dinner', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'three-bins'));
  await settle(page);
  await page.waitForTimeout(600);
  let t = await hudText(page);
  assert.ok(t.includes('true') && t.includes('false'), 'three-bins names true and false');
  assert.ok(!t.includes('not certain'), 'the third bin is still blank on three-bins');
  for (const s of ['At least forty bitten.', 'Eleven when he died.', 'The Major missed.']) assert.ok(t.includes(s), `three-bins shows "${s}"`);
  const at = async (s) => page.evaluate((x) => { const l = [...document.querySelectorAll('#labels .lbl')].find((e) => e.textContent.trim() === x); const b = l.getBoundingClientRect(); return [b.x + b.width / 2, b.y]; }, s);
  const binX = async () => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => ['true', 'false'].includes(e.textContent.trim())).map((e) => { const b = e.getBoundingClientRect(); return b.x + b.width / 2; }));
  const [xTrue, xFalse] = await binX();
  assert.ok(Math.abs((await at('At least forty bitten.'))[0] - xTrue) < 40, 'forty sits in the true bin');
  assert.ok((await at('Eleven when he died.'))[0] > xFalse + 100, 'eleven still waits in the blank bin');
  await goTo(page, await idx(page, 'false-bin'));
  await settle(page);
  await page.waitForTimeout(600);
  t = await hudText(page);
  assert.ok(!t.includes('not certain'), 'false-bin: the third bin is still blank');
  assert.ok(Math.abs((await at('Eleven when he died.'))[0] - xFalse) < 40, 'eleven moves into the false bin');
  await goTo(page, await idx(page, 'not-certain'));
  await settle(page);
  await page.waitForTimeout(600);
  t = await hudText(page);
  for (const s of ['true', 'false', 'not certain', 'At least forty bitten.', 'Eleven when he died.', 'The Major missed.', 'What the story says']) assert.ok(t.includes(s), `not-certain shows "${s}"`);
  await goTo(page, await idx(page, 'peg'));
  await settle(page);
  await page.waitForTimeout(600);
  t = await hudText(page);
  for (const s of ['true', 'false', 'not certain', 'At least forty bitten.', 'The Major missed.']) assert.ok(!t.includes(s), `peg no longer shows "${s}"`);
  assert.equal(t.filter((x) => x === '?').length, 3, 'a ? beside the host\'s words (nobody says who Peg is), and each thought cloud keeps one');
  // no kitchen door: the scene has only what the story gives (a table and its bowl, two guests, the host and his words)
  assert.deepEqual(await page.evaluate(() => Object.keys(window.FIG.dinner()).sort()), ['bowl', 'guestL', 'guestR', 'host', 'query', 'table', 'talk', 'thoughtL', 'thoughtR']);
  await ctx.close();
});

test('Muggs: the counter climbs to 40+, "almost 11" is purple and no candles are drawn', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'candy'));
  await settle(page);
  await page.waitForTimeout(300);
  assert.ok((await hudText(page)).includes('40+'), 'the counter reads 40+');
  await goTo(page, await idx(page, 'muggs-more'));
  await settle(page);
  await page.waitForTimeout(300);
  const t = await hudText(page);
  assert.ok(t.includes('almost 11') && t.includes('Seneca Hotel') && t.includes('East Broad St.'));
  // the street's name is no smaller than 12 px on a laptop, so it can be read
  const signPx = await page.evaluate(() => parseFloat(getComputedStyle([...document.querySelectorAll('#labels .lbl')].find((l) => l.textContent.trim() === 'East Broad St.')).fontSize));
  assert.ok(signPx >= 12, `the street sign's words are ${signPx} px`);
  const purple = async () => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => /almost 11/.test(l.textContent)).map((l) => getComputedStyle(l).color));
  assert.deepEqual(await purple(), ['rgb(192, 140, 232)'], '"almost 11" is purple, the color "almost eleven" has in the captions');
  // the candles are gone: the only gold strokes left in the lesson are the ad's, never in the story pictures
  assert.equal((await strokes(page)).filter((c) => /f0ac5f/i.test(c)).length, 0, 'no gold candle flames');
  await goTo(page, await idx(page, 'two-pictures'));
  await settle(page);
  await page.waitForTimeout(300);
  assert.deepEqual(await purple(), ['rgb(192, 140, 232)', 'rgb(192, 140, 232)'], 'both pictures (the miss and the graze) carry "almost 11" in purple');
  // the caption colors "almost eleven" like the label
  const tint = await page.evaluate(() => [...document.querySelectorAll('#caption .tint')].map((e) => [e.textContent, getComputedStyle(e).color]));
  assert.deepEqual(tint, [['almost', 'rgb(192, 140, 232)'], ['eleven', 'rgb(192, 140, 232)']]);
  await ctx.close();
});

test('the story list draws "almost eleven" in purple, so the pulse in false-bin lands on the purple words', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'false-bin'));
  await settle(page);
  await page.waitForTimeout(300);
  const spans = await page.evaluate(() => {
    const l = [...document.querySelectorAll('#labels .lbl')].find((e) => e.textContent.trim() === 'Muggs lived to be almost eleven.');
    return l ? [...l.querySelectorAll('span')].filter((s) => s.textContent.trim()).map((s) => [s.textContent, getComputedStyle(s).color]) : null;
  });
  assert.ok(spans, 'the story list has the line "Muggs lived to be almost eleven."');
  const purple = spans.filter((x) => x[1] === 'rgb(192, 140, 232)').map((x) => x[0]);
  assert.deepEqual(purple, ['almost', 'eleven'], 'exactly "almost eleven" is purple');
  await goTo(page, await idx(page, 'miss'));
  await settle(page);
  await page.waitForTimeout(300);
  const ages = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => /almost 11/.test(l.textContent)).length);
  assert.equal(ages, 1, 'picture one of the two-picture test carries "almost 11", which its caption names');
  await ctx.close();
});

test('the confession: the story line and the card line hold the same two words, swapped', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(500);
  const rows = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex-html')].map((e) => { const b = e.getBoundingClientRect(); return { y: b.y, t: e.textContent.replace(/\s+/g, ' ').trim() }; }).sort((a, b) => a.y - b.y).map((r) => r.t));
  assert.deepEqual(rows, ['bitten→got candy', 'got candy→bitten'], 'the story line on top, the card line below');
  const t = await hudText(page);
  assert.ok(t.includes('Everyone who got candy had been bitten.'));
  assert.ok(t.includes('the story says') && t.includes('the card says'));
  // the words keep their colors as they swap, and the caption colors them the same way
  const cap = await page.evaluate(() => [...document.querySelectorAll('#caption .tint')].map((e) => [e.textContent, getComputedStyle(e).color]));
  assert.deepEqual(cap, [['got', 'rgb(238, 143, 198)'], ['candy', 'rgb(238, 143, 198)'], ['bitten', 'rgb(140, 147, 245)']]);
  // a mode switch (instant replay) rebuilds the same two lines
  await page.keyboard.press('t');
  await page.waitForTimeout(1500);
  const again = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex-html')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()).sort());
  assert.deepEqual(again, ['bitten→got candy', 'got candy→bitten']);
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
  await goTo(page, await idx(page, 'your-turn'));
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
  assert.deepEqual(tags, { t1: 'argued', t2: 'can’t hear', t3: 'stone', t4: 'told twice' }, 'short tags that echo their cards');
  assert.doesNotMatch(tags.t2, /^heard/, 'the dwarves could hear: the false card\'s tag never says "heard"');
  for (const [id, t] of Object.entries(tags)) assert.ok(t.length <= 12, `${id} phone tag "${t}" is short (it may wrap to two lines)`);
});

test('on a phone the your-turn tags sit inside their bins, and no check or cross covers a tag', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await guess(page, 'your-turn', { t1: 'true', t2: 'false', t3: 'true', t4: 'true' });
  await page.waitForTimeout(1200);
  const r = await page.evaluate(() => {
    const box = (e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, r: b.right, b: b.bottom, t: e.textContent.trim() }; };
    const tags = [...document.querySelectorAll('#labels .lbl')].filter((l) => ['argued', 'can’t hear', 'stone', 'told twice'].includes(l.textContent.trim().replace(/\s+/g, ' '))).map(box);
    const bins = [...document.querySelectorAll('[data-bin]')].map(box);
    const marks = [...document.querySelectorAll('#stage path')].filter((p) => /83c167|131, 193, 103|fc6255|252, 98, 85/i.test(p.getAttribute('stroke') || '')).map(box);
    return { tags, bins, marks };
  });
  assert.ok(r.tags.length >= 4, `the four tags show: ${JSON.stringify(r.tags)}`);
  for (const t of r.tags) assert.ok(r.bins.some((b) => t.x >= b.x - 1 && t.r <= b.r + 1 && t.y >= b.y - 1 && t.b <= b.b + 1), `tag "${t.t}" sits inside a bin`);
  for (const m of r.marks) for (const t of r.tags) assert.ok(m.r <= t.x + 1 || m.x >= t.r - 1 || m.b <= t.y + 1 || m.y >= t.b - 1, `a mark covers tag "${t.t}"`);
  await ctx.close();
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

test('the teaser: the ad headline is teal then gold, with nothing drawn around the ad, and the next lesson is named in teaching mode only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.match(await text(page, '#direction'), /Next: Conditional Statements\./);
  const cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.deepEqual(cols.find((c) => /out of cars/.test(c[0])), ['If we’re out of cars,', 'rgb(92, 208, 179)']);
  assert.deepEqual(cols.find((c) => /competition/.test(c[0])), ['we’ll get you one from our competition.', 'rgb(240, 172, 95)']);
  // only the ad: its page, four gray lines of small print and the arrow (no counter, clerk, key rack or car)
  assert.equal(await page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((p) => parseFloat(p.getAttribute('opacity') ?? '1') > 0.1).length), 7);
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
    for (const s of ['Take the passage literally: only what it says.', 'True: the words guarantee it.', 'False: the words rule it out.', 'Not certain: the words don’t decide it either way (the two-picture test).', 'Swap the ends of an if-then and you get a new claim: test it too.', 'The usual mistake: treating not certain as true.']) assert.ok(t.includes(s), `${vp.width}: the takeaway shows "${s}"`);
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
  for (const [word, before] of [['conclusion', 'which-sure'], ['guaranteed', 'three-bins'], ['literally', 'which-sure'], ['Airedale', 'which-sure'], ['not certain', 'candy-fits'], ['two-picture test', 'not-certain'], ['passage', 'your-turn'], ['Trolls', 'your-turn'], ['Dwarves', 'your-turn']]) {
    const k = defined(word);
    assert.ok(k > 0 && k < at(before), `"${word}" is defined (step ${k}) before ${before} (step ${at(before)})`);
  }
  // the arrow is explained on its own step before the card's arrow swings round
  assert.ok(at('story-arrow') === at('confess') - 1);
  assert.match(beats[at('story-arrow')].learn, /if bitten, then got candy/);
  // the two-picture test is discovered, not announced: the problem, then the question, then the pictures, then its name
  assert.ok(at('false-bin') < at('missed-open') && at('missed-open') < at('two-ways') && at('two-ways') < at('miss') && at('both-fit') < at('not-certain'));
  assert.match(beats[at('two-ways')].learn, /\?/, 'the idea is posed as a question');
  // the candy card is shown (and looks true) before its arrow is drawn; the arrows come after the bins are named
  assert.ok(at('not-certain') < at('candy-card') && at('candy-card') === at('story-arrow') - 1);
  // exactly one practice beat
  assert.equal(beats.filter((b) => /your turn/i.test(b.learn)).length, 1, 'one your-turn');
  await ctx.close();
});

test('the guess and the sort keep the passage words on screen, and the story pictures are gone', async () => {
  for (const [id, words] of [['which-sure', ['What the story says', 'forty or more names', 'almost eleven']], ['your-turn', ['What the passage says', 'made an end of them', 'tell his side twice']]]) {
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
      const card = await page.$$eval('[data-card], [data-opt]', (els) => Math.min(...els.map((e) => e.getBoundingClientRect().y)));
      for (const r of rec) assert.ok(r.b <= card + 1 && r.y >= 0 && r.x >= 0 && r.r <= vp.width, `${id} at ${vp.width} ${mode}: recap line outside its room ${JSON.stringify(r)} card at ${card}`);
      await ctx.close();
    }
  }
});
