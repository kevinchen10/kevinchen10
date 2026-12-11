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
const tmp = join(mkdtempSync(join(tmpdir(), 'cond-')), '01-2-conditional-statements'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BOOK = /\x6aacobs|\x68arold|exercise \d/i;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s), c = el.querySelector('.cap'); if (!c) return 0;
  return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
}, sel);
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() && l.style.opacity !== '0').map((l) => l.textContent.replace(/\s+/g, ' ').trim()));
// what is on screen as one string, in reading order: the visible labels sorted by row then left edge (LG.ifThen draws each piece as its own label)
const screenText = (page) => page.evaluate(() => {
  const ls = [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() && l.style.opacity !== '0').map((l) => { const r = l.getBoundingClientRect(); return { t: l.textContent.replace(/\s+/g, ' ').trim(), row: Math.round(r.top / 8), x: r.left }; });
  ls.sort((a, b) => a.row - b.row || a.x - b.x);
  return ls.map((l) => l.t).join(' ').replace(/\s+([,.])/g, '$1');
});
// a real tap on the middle of an element (the Euler anchors are invisible dots, so a tap lands on the region under them)
async function tapSel(page, sel) {
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error('no element ' + sel);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}
async function dragSel(page, from, to) {
  const a = await page.locator(from).first().boundingBox(), b = await page.locator(to).first().boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
}
// a tap on the lower part of a bin: on a small bin the middle is where the first placed tag sits, and a tap on a tag takes it back
async function tapBin(page, id) {
  const b = await page.locator(`[data-bin="${id}"]`).first().boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height - 14);
}
const bins = (a, b, c) => async (p) => { await dragSel(p, '[data-card="x1"]', `[data-bin="${a}"]`); await tapBin(p, b); await tapBin(p, c); };
const opt = (id) => (p) => tapSel(p, `[data-opt="${id}"]`);
const part = (id) => (p) => tapSel(p, `[data-part="${id}"]`);
// what a learner does on each guess beat: the right answer and a wrong one
const ACT = {
  when: { right: part('a'), wrong: part('b') },
  mars: { right: part('b'), wrong: part('a') },
  ghost: { right: opt('g1'), wrong: opt('g2') },
  'your-turn': { right: part('a'), wrong: part('b') },
  texas: { right: bins('not', 'shows', 'shows'), wrong: bins('shows', 'not', 'shows') },
};
// go to a guess beat, answer it, press Continue, and wait for the reveal to finish
async function answer(page, id, which) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await page.waitForTimeout(500);
  await ACT[id][which](page);
  assert.equal(await nextLocked(page), false, `${id}: Continue still locked after the ${which} answer`);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(1200);
}
const GUESS = Object.keys(ACT);

const ORDER = ['quote', 'ad', 'promise', 'when', 'then', 'parts', 'conditional', 'symbols', 'implies', 'mars',
  'ozarks', 'draw-it', 'apart', 'where-teal', 'euler', 'walk-in', 'euler-name', 'circle-rule', 'regions',
  'hidden', 'confess', 'ghost', 'ghost-circles', 'if-middle', 'your-turn',
  'texas-fact', 'texas-diagram', 'texas-shows', 'texas', 'texas-out', 'texas-ring',
  'resolve', 'only-teal', 'takeaway', 'teaser'];

test('the lesson is named by its title only, and has the quote then 34 beats in order', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.title(), 'Conditional Statements');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Conditional Statements');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.length, 35, 'the quote and 34 designed beats');
  assert.deepEqual(ids, ORDER);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every beat has a full guide: learn, teach, ask, answer', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), 'duplicate id ' + b.id); ids.add(b.id);
    // the opening quote has no narration, and its answer is optional
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    for (const k of ['learn', 'teach', 'ask', 'answer']) assert.doesNotMatch(b.g[k] || '', BOOK, `${b.id} guide.${k} names the book`);
    if (b.id !== 'quote') {
      assert.ok(b.g.teach.length <= 55, `${b.id} direction is ${b.g.teach.length} characters`);
      assert.ok(b.g.learn.length <= 135, `${b.id} narration is ${b.g.learn.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote', 'the quote is the first beat');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise, in either mode', async () => {
  for (const mode of ['learn', 'teach']) {
    const { ctx, page } = await open(LAPTOP, `?mode=${mode}`);
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      const all = await page.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label')).join(' ') + ' ' + document.title);
      assert.doesNotMatch(all, BOOK, `beat ${i} (${mode})`);
    }
    await ctx.close();
  }
});

test('teaching mode never shows a subtitle, and every beat shows a one-line direction', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows subtitle text in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0, `beat ${i} has no direction`);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps at 1093 px`);
  }
  for (const id of GUESS) {
    await answer(page, id, 'wrong');
    assert.equal(await text(page, '#caption'), '', `${id}: subtitle after the reveal in teaching mode`);
    assert.ok((await lines(page, '#direction')) === 1, `${id}: direction after the reveal is ${await lines(page, '#direction')} lines: ${await text(page, '#direction')}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after the reveal, whichever way the learner answers', async () => {
  const bad = [];
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      const k = await lines(page, '#caption');
      if (k > limit) bad.push(`${id} at ${vp.width}: ${k} lines: ${await text(page, '#caption')}`);
    }
    for (const id of GUESS) for (const which of ['right', 'wrong']) {
      await answer(page, id, which);
      const k = await lines(page, '#caption');
      if (!(k >= 1 && k <= limit)) bad.push(`${id} (${which}) at ${vp.width}: ${k} lines after the reveal: ${await text(page, '#caption')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('guess beats keep Continue locked until the learner answers', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const id of GUESS) {
    await goTo(page, await idx(page, id));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    assert.equal(await nextLocked(page), true, `${id}: unlocked before a guess`);
    await page.evaluate(() => document.getElementById('next').click());
    assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking', `${id}: a press on a locked Continue moved on`);
  }
  await ctx.close();
});

// ---- this lesson's own numbers and wording
test('when: the hook asks which half of the ad says when the promise applies; a right pick is checked, a wrong one told why', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // the ad is on screen first: its headline, with no "then" yet
  await goTo(page, await idx(page, 'ad'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.match(await screenText(page), /If we’re out of cars, we’ll get you one from our competition\./);
  assert.match(await text(page, '#caption'), /^An old magazine ad from Avis, a car-rental company/);
  await answer(page, 'when', 'right');
  assert.match(await text(page, '#caption'), /^Yes: only on a day they are out of cars\. The ad’s small print says they own 35,000 cars/);
  const blue = await page.evaluate(() => [...document.querySelectorAll('#hud path, #stage path')].filter((e) => /#58c4dd|rgb\(88, 196, 221\)/i.test(e.getAttribute('stroke') || '')).length);
  const green = await page.evaluate(() => [...document.querySelectorAll('#hud path, #stage path')].filter((e) => /#83c167|rgb\(131, 193, 103\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(blue >= 1, 'a blue underline');
  assert.ok(green >= 1, 'a green check');
  await ctx.close();

  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'when', 'wrong');
  assert.match(await text(w.page, '#caption'), /^That half is what you get\. Blue marks the half that says when: only on a day they are out of cars\./);
  // a red cross belongs to the your-turn step only
  const red = await w.page.evaluate(() => [...document.querySelectorAll('#hud path, #stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.equal(red, 0, 'no cross on a wrong pick here');
  await w.ctx.close();
});

test('parts: the sentence names its hypothesis and conclusion, then shrinks to a → b, "if a, then b" and "a implies b"', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // the missing "then" is put back first
  await goTo(page, await idx(page, 'then'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.match(await screenText(page), /If we’re out of cars, then we’ll get you one from our competition\./);
  // then each half gets its name, one beat before the name "conditional statement"
  await goTo(page, await idx(page, 'parts'));
  await settle(page);
  await page.waitForTimeout(500);
  let l = await screenText(page);
  assert.match(l, /hypothesis/); assert.match(l, /conclusion/);
  assert.doesNotMatch(l, /a\s*→\s*b/, 'the letters come after the names');
  await goTo(page, await idx(page, 'conditional'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.match(await screenText(page), /a conditional statement/);
  await goTo(page, await idx(page, 'implies'));
  await settle(page);
  await page.waitForTimeout(500);
  l = await screenText(page);
  assert.match(l, /hypothesis/); assert.match(l, /conclusion/);
  assert.match(l, /a\s*→\s*b/);
  assert.match(l, /if a, then b/);
  assert.match(l, /a implies b/);
  // every letter a (in the big a → b and in the lines below it) is teal, every b gold
  const colors = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex-html span')].filter((e) => /^(a|b)$/.test(e.textContent.trim()) && !e.children.length).map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  assert.ok(colors.length >= 6, `letters found: ${colors.length}`);
  for (const [t, col] of colors) assert.equal(col, t === 'a' ? 'rgb(92, 208, 179)' : 'rgb(240, 172, 95)', `${t} has the color of its part`);
  assert.ok(colors.some(([t]) => t === 'a') && colors.some(([t]) => t === 'b'));
  await ctx.close();
});

test('mars: the conclusion is "it will come as news to you"; a wrong tap is corrected, a right tap checked', async () => {
  const r = await open(LAPTOP, '?mode=learn');
  // the ad is a stand-in page like the first one: no picture, only the headline and gray lines
  await goTo(r.page, await idx(r.page, 'mars'));
  await settle(r.page);
  assert.equal(await r.page.evaluate(() => window.scene.mobs.filter((m) => typeof m.d === 'string' && m.box).length), 0, 'no drawing beside the ad');
  await answer(r.page, 'mars', 'right');
  assert.match(await text(r.page, '#caption'), /^Yes: the conclusion is “it will come as news to you”/);
  const marks = await r.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#83c167|rgb\(131, 193, 103\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(marks >= 1, 'a check mark');
  await r.ctx.close();
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'mars', 'wrong');
  assert.match(await text(w.page, '#caption'), /^Not quite\. Blue marks the conclusion, the part that follows/);
  const marks2 = await w.page.evaluate(() => [...document.querySelectorAll('#hud path, #stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.equal(marks2, 0, 'no cross: red crosses belong to the your-turn step only');
  await w.ctx.close();
});

// the white dot of the walk-in step: world point -> screen point, and a real mouse drag from one to the other
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function dragWorld(page, from, to) {
  const a = await toScreen(page, from), b = await toScreen(page, to);
  await page.mouse.move(a[0], a[1]);
  await page.mouse.down();
  await page.mouse.move(b[0], b[1], { steps: 10 });
  await page.mouse.up();
}

test('apart, then inside: the two circles start side by side, then the teal one slides into the gold one', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'apart'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = (await labels(page)).join(' | ');
  assert.match(l, /people in the United States/); assert.match(l, /people in the Ozarks/);
  // the caption names the two circles in their colors (teal Ozarks, gold United States), and nothing else
  // (a name of two words may be tinted word by word: the words of each color are joined)
  const tints = await page.evaluate(() => {
    const by = {};
    for (const e of document.querySelectorAll('#caption .tint')) { const c = getComputedStyle(e).color; by[c] = ((by[c] || '') + ' ' + e.textContent.trim()).trim(); }
    return by;
  });
  assert.deepEqual(tints, { 'rgb(92, 208, 179)': 'Ozarks', 'rgb(240, 172, 95)': 'United States' });
  await ctx.close();
});

test('walk-in: the dragged dot reads yes/yes in teal, no/yes in the gold ring, no/no outside; Continue opens after all three', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'walk-in'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
  await page.waitForTimeout(800);
  let l = (await labels(page)).join(' | ');
  assert.match(l, /lives in the Ozarks: yes/); assert.match(l, /lives in the United States: yes/);
  assert.equal(await nextLocked(page), true, 'locked before the drag');
  await dragWorld(page, [-1.12, -0.72], [2.2, 1.4]);
  await page.waitForTimeout(300);
  l = (await labels(page)).join(' | ');
  assert.match(l, /lives in the Ozarks: no/); assert.match(l, /lives in the United States: yes/);
  assert.equal(await nextLocked(page), true, 'still locked with two parts tried');
  await dragWorld(page, [2.2, 1.4], [4.7, -3.6]);
  await page.waitForTimeout(300);
  l = (await labels(page)).join(' | ');
  assert.match(l, /lives in the Ozarks: no/); assert.match(l, /lives in the United States: no/);
  assert.equal(await nextLocked(page), false, 'open after all three parts');
  assert.match(await text(page, '#caption'), /^Inside teal, both lines always say yes/);
  // back into teal: both lines say yes again, never "Ozarks: yes" with "United States: no"
  await dragWorld(page, [4.7, -3.6], [-1.0, -0.6]);
  await page.waitForTimeout(300);
  l = (await labels(page)).join(' | ');
  assert.match(l, /lives in the Ozarks: yes/); assert.match(l, /lives in the United States: yes/);
  // the regions are numbered two steps later
  await goTo(page, await idx(page, 'regions'));
  await settle(page);
  await page.waitForTimeout(500);
  const r = await labels(page);
  for (const s of ['1', '2', '3']) assert.ok(r.includes(s), 'label ' + s);
  await ctx.close();
});

test('confess: leap years and ghosts, and the first becomes an if-then', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = await screenText(page);
  assert.match(l, /No ghost has a shadow\./);
  assert.doesNotMatch(l, /Koala/);
  assert.match(l, /If a year is a leap year, then it has 366 days\./);
  assert.doesNotMatch(l, /All leap years have 366 days\./);
  assert.match(await text(page, '#caption'), /^A leap year has one extra day, February 29\./);
  await ctx.close();
});

test('ghost: "If a creature is a ghost, it has no shadow" is right; the converse is explained', async () => {
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'ghost', 'wrong');
  const t = await text(w.page, '#caption');
  assert.match(t, /^Blue marks the answer\. Yours says every shadowless thing is a ghost/);
  assert.match(t, /a stone in the dark/);
  const cross = await w.page.evaluate(() => [...document.querySelectorAll('#hud path, #stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.equal(cross, 0, 'no cross: red crosses belong to the your-turn step only');
  // the circles come in the next step
  await goTo(w.page, await idx(w.page, 'ghost-circles'));
  await settle(w.page);
  await w.page.waitForTimeout(500);
  const l = (await labels(w.page)).join(' | ');
  assert.match(l, /ghosts/); assert.match(l, /no shadow/);
  await w.ctx.close();
});

test('your turn: the tempting wrong answer ("it is cold outside") gets its own explanation and a cross; the right one does not', async () => {
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'your-turn', 'wrong');
  const t = await text(w.page, '#caption');
  assert.match(t, /^“It is cold” comes first, but “if” marks the hypothesis: “it is snowing”\./);
  assert.match(t, /Cold is the conclusion\./);
  const red = await w.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(red >= 1, 'a red cross on the wrong tap');
  assert.match(await screenText(w.page), /If it is snowing, then it is cold outside\./, 'the sentence rearranges');
  await w.ctx.close();
  const r = await open(LAPTOP, '?mode=learn');
  await answer(r.page, 'your-turn', 'right');
  const t2 = await text(r.page, '#caption');
  assert.match(t2, /^Right: “if” marks the hypothesis, wherever it sits\./);
  assert.doesNotMatch(t2, /tempting/);
  const red2 = await r.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.equal(red2, 0);
  await r.ctx.close();
});

test('texas: the first statement is not shown, the second and third are; the counter reads 3 of 3 or 1 of 3', async () => {
  const r = await open(LAPTOP, '?mode=learn');
  await answer(r.page, 'texas', 'right');
  assert.ok((await labels(r.page)).includes('3 of 3 right'));
  assert.match(await text(r.page, '#caption'), /^Yes\. Cards 2 and 3 are shown\. Card 1 is not/);
  // the two reasons get a step each: someone who pays the tax, then someone elsewhere who pays none
  await goTo(r.page, await idx(r.page, 'texas-out'));
  await settle(r.page);
  await r.page.waitForTimeout(500);
  assert.match((await labels(r.page)).join(' | '), /pays the tax/);
  await goTo(r.page, await idx(r.page, 'texas-ring'));
  await settle(r.page);
  await r.page.waitForTimeout(500);
  const l = (await labels(r.page)).join(' | ');
  assert.match(l, /lives elsewhere, pays none/); assert.match(l, /pays the tax/);
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'texas', 'wrong');
  assert.ok((await labels(w.page)).includes('1 of 3 right'));
  assert.match(await text(w.page, '#caption'), /^Blue marks the right bin\. Cards 2 and 3 are shown/);
  await r.ctx.close(); await w.ctx.close();
});

test('resolve: the ad’s headline as circles answers the opening question: the promise applies only inside teal', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'only-teal'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = await labels(page);
  for (const s of ['days out of cars', 'days you get a rival’s car', 'outside teal, the promise says nothing']) assert.ok(l.includes(s), s);
  assert.match(await screenText(page), /If we’re out of cars, then we’ll get you one from our competition\./);
  assert.match(await text(page, '#caption'), /^So when does the promise apply\? Only on days out of cars/);
  await ctx.close();
});

test('takeaway: a closing step before the teaser states on screen what to keep', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes right before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = (await labels(page)).join(' | ');
  assert.match(l, /conditional statement/);
  assert.match(l, /hypothesis/); assert.match(l, /conclusion/);
  assert.match(l, /“If” marks the hypothesis/);
  assert.match(l, /It promises b only when a is true/);
  assert.match(l, /Euler diagram/);
  assert.match(await text(page, '#caption'), /^What to keep/);
  await ctx.close();
});

test('teaser: the tea-party sentences and the question', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForTimeout(500);
  const l = await labels(page);
  for (const s of ['I see what I eat', 'I eat what I see', 'same?']) assert.ok(l.includes(s), s);
  await ctx.close();
});

for (const vp of [LAPTOP, PHONE]) {
  test(`no beat has text running off the screen or a horizontal scroll (${vp.width} px)`, async () => {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 1; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(700);
      const bad = await page.evaluate(() => {
        const out = [];
        for (const l of document.querySelectorAll('#labels .lbl')) {
          if (!l.textContent.trim() || l.style.opacity === '0') continue;
          const r = l.getBoundingClientRect();
          if (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) out.push(l.textContent.trim() + ' off screen');
        }
        if (document.documentElement.scrollWidth > innerWidth) out.push('horizontal scroll');
        return out;
      });
      assert.deepEqual(bad, [], `beat ${i} at ${vp.width}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}
