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
const tmp = join(mkdtempSync(join(tmpdir(), 'equiv-')), '01-3-equivalent-statements'); // the quote is looked up by folder name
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
const opt = (id) => (p) => tapSel(p, `[data-opt="${id}"]`);
const ACT = {
  'same-guess': { right: opt('different'), wrong: opt('same') },
  'converse-guess': { right: opt('false'), wrong: opt('true') },
  outside: { right: (p) => tapSel(p, '[data-region-anchor="out"]'), wrong: (p) => tapSel(p, '[data-region-anchor="a"]') },
  'your-turn': { right: opt('f3'), wrong: opt('f2') },
};
// go to a guess beat, answer it, press Continue, and wait for the reveal to finish
async function answer(page, id, which) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await page.waitForTimeout(900);
  await ACT[id][which](page);
  assert.equal(await nextLocked(page), false, `${id}: Continue still locked after the ${which} answer`);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(1200);
}
const GUESS = Object.keys(ACT);

test('the lesson is named by its title only, and has the quote then thirty-eight beats', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.title(), 'Equivalent Statements');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Equivalent Statements');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ['quote', 'tea-party', 'talk', 'same-guess', 'dormouse-says', 'dormouse', 'swap', 'converse', 'lamps', 'lamps-converse', 'converse-guess', 'you-now',
    'two-pictures', 'which-real', 'outside', 'deny', 'contrapositive', 'equivalent', 'any-picture', 'equivalent-name', 'one-more', 'inverse', 'inverse-fits', 'inverse-equiv', 'letters', 'four',
    'confess', 'not-promised', 'recipes', 'recipes-inverse', 'recipes-contra', 'fever', 'your-turn', 'resolve', 'resolve-converse', 'alice-pair', 'alice-differ', 'takeaway', 'teaser']);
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
      assert.ok(b.g.learn.length <= 150, `${b.id} narration is ${b.g.learn.length} characters`);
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
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width}: ${await lines(page, '#caption')} lines: ${await text(page, '#caption')}`);
    }
    for (const id of GUESS) for (const which of ['right', 'wrong']) {
      await answer(page, id, which);
      const k = await lines(page, '#caption');
      assert.ok(k >= 1 && k <= limit, `${id} (${which}) at ${vp.width}: ${k} lines after the reveal: ${await text(page, '#caption')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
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
// the visible text as it reads: pieces grouped into lines by height, left to right, punctuation tucked in
const rows = (page) => page.evaluate(() => {
  const ls = [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() && l.style.opacity !== '0').map((l) => { const r = l.getBoundingClientRect(); return { t: l.textContent.replace(/\s+/g, ' ').trim(), x: r.left, y: r.top + r.height / 2 }; });
  ls.sort((a, b) => a.y - b.y);
  const lines = [];
  for (const l of ls) { const last = lines[lines.length - 1]; if (last && Math.abs(last.y - l.y) < 8) last.items.push(l); else lines.push({ y: l.y, items: [l] }); }
  return lines.map((ln) => ln.items.sort((a, b) => a.x - b.x).map((i) => i.t).join(' ').replace(/ ([,.])/g, '$1').replace(/→/g, '→'));
});
const reach = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(900); };

test('tea party: the four guests are named before anyone speaks', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'tea-party');
  await page.waitForTimeout(2500);
  const l = await labels(page);
  for (const s of ['Hatter', 'March Hare', 'Dormouse', 'Alice']) assert.ok(l.includes(s), s);
  assert.ok(!l.some((t) => t.includes('I see what I eat')), 'no one speaks yet');
  await reach(page, 'talk');
  await page.waitForTimeout(2500);
  assert.ok((await labels(page)).some((t) => t.includes('I see what I eat')), 'the Hatter speaks in the next step');
  await ctx.close();
});

test('tea party: the Hatter\'s pair is the question, and the answer shows a teapot', async () => {
  const r = await open(LAPTOP, '?mode=learn');
  await answer(r.page, 'same-guess', 'right');
  assert.match(await text(r.page, '#caption'), /^They’re different\. You see everything you eat/);
  const l = (await labels(r.page)).join(' | ');
  for (const s of ['I see what I eat', 'I eat what I see', 'seen, never eaten']) assert.ok(l.includes(s), s);
  await r.ctx.close();
});

test('dormouse: the pair is shown, becomes if-thens that trade halves, and only then is the second called the converse', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'dormouse-says');
  let l = (await rows(page)).join(' | ');
  assert.match(l, /I breathe when I sleep\./);
  assert.match(l, /I sleep when I breathe\./);
  await reach(page, 'dormouse');
  await page.waitForTimeout(1500);
  l = (await rows(page)).join(' | ');
  assert.match(l, /If I sleep, then I breathe\./);
  assert.match(l, /If I breathe, then I sleep\./);
  assert.doesNotMatch(l, /converse/, 'not named before the swap is shown');
  await reach(page, 'converse');
  assert.match((await rows(page)).join(' | '), /converse/);
  await ctx.close();
});

test('converse: it is false, the lamp turns gray, and a right and a wrong pick both get the same explanation', async () => {
  for (const which of ['right', 'wrong']) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await answer(page, 'converse-guess', which);
    assert.match(await text(page, '#caption'), /^False for you\. You’re breathing right now, and you’re awake\./);
    const l = await labels(page);
    assert.ok(l.includes('false'), 'the converse lamp reads false');
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'you-now');
  await page.waitForTimeout(1500);
  assert.ok((await labels(page)).includes('you, now'), 'the next step draws you in the diagram');
  await ctx.close();
});

test('colors: "I sleep" is teal and "I breathe" gold in the sentences', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'two-pictures');
  const colors = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((e) => /^(I sleep|I breathe)$/.test(e.textContent.trim())).map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  assert.ok(colors.length >= 2);
  for (const [t, c] of colors) assert.equal(c, t === 'I sleep' ? 'rgb(92, 208, 179)' : 'rgb(240, 172, 95)', t);
  await ctx.close();
});

test('outside: a non-breather is outside both circles; a wrong tap is corrected', async () => {
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'outside', 'wrong');
  assert.match(await text(w.page, '#caption'), /^Not the small circle: sleepers breathe\./);
  const l = (await labels(w.page)).join(' | ');
  assert.match(l, /not breathing → not sleeping/);
  await w.ctx.close();
});

test('contrapositive and inverse: deny is defined first; swap and deny, deny only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'deny');
  await page.waitForTimeout(1500);
  assert.match((await rows(page)).join(' | '), /I do not sleep/);
  assert.match(await text(page, '#caption'), /deny/);
  await reach(page, 'contrapositive');
  assert.match((await rows(page)).join(' | '), /If I do not breathe, then I do not sleep\./);
  await reach(page, 'equivalent-name');
  assert.match((await rows(page)).join(' | '), /logically equivalent/);
  await reach(page, 'inverse');
  const l = (await rows(page)).join(' | ');
  assert.match(l, /If I do not sleep, then I do not breathe\./);
  assert.match(l, /inverse/);
  await ctx.close();
});

test('four: the four statements in letters, bracketed in two pairs', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'four');
  await page.waitForTimeout(3000);
  const l = (await rows(page)).join(' | ');
  for (const re of [/a\s*→\s*b/, /not b\s*→\s*not a/, /b\s*→\s*a/, /not a\s*→\s*not b/]) assert.match(l, re);
  assert.equal((l.match(/logically equivalent/g) || []).length, 2);
  await ctx.close();
});

test('confess: the Dormouse\'s converse holds', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'confess');
  assert.match(await text(page, '#caption'), /^The Dormouse is not like you\. He is always asleep, so for him the converse is true/);
  await ctx.close();
});

test('any picture: Continue waits for a drag; poking the small circle out turns both lamps false together', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-picture'));
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
  await page.waitForTimeout(600);
  assert.equal(await nextLocked(page), true, 'Continue is locked before the drag');
  const before = await labels(page);
  assert.equal(before.filter((t) => t === 'true').length, 2, 'two lamps read true before the drag');
  assert.ok(!before.includes('false'));
  await dragSel(page, '[data-drag="sleep"]', '[data-region-anchor="out"]');
  await page.waitForTimeout(800);
  const after = await labels(page);
  assert.equal(after.filter((t) => t === 'false').length, 2, `both lamps read false after the drag: ${after}`);
  assert.ok(!after.includes('true'), 'neither lamp still reads true');
  assert.match(await text(page, '#caption'), /^Poked out, the gray dot is someone asleep but not breathing\./);
  assert.ok(after.includes('asleep, not breathing'), `the gray dot is named: ${after}`);
  assert.equal(await nextLocked(page), false, 'Continue opens after the drag');
  // the next step puts the circle back inside: both lamps true again, and the name
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'equivalent-name' && document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(600);
  const back = await labels(page);
  assert.equal(back.filter((t) => t === 'true').length, 2, `both lamps true again: ${back}`);
  assert.ok(back.includes('logically equivalent'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('letters: the converse, inverse and contrapositive are each made from a row above, the moved letters landing in place', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const flat = (t) => t.replace(/\s+/g, ' ').replace(/ ?→ ?/g, ' → ').trim();
  await reach(page, 'recipes');
  await page.waitForTimeout(2500);
  let l = (await labels(page)).map(flat);
  for (const s of ['original', 'converse', 'a → b', 'b → a']) assert.ok(l.includes(s), `${s} in ${l}`);
  assert.ok(!l.includes('inverse'), 'the inverse comes in the next step');
  await reach(page, 'recipes-inverse');
  await page.waitForTimeout(2500);
  l = (await labels(page)).map(flat);
  assert.ok(l.includes('not a → not b'), `${l}`);
  await reach(page, 'recipes-contra');
  await page.waitForTimeout(3000);
  l = (await labels(page)).map(flat);
  for (const s of ['a → b', 'b → a', 'not a → not b', 'not b → not a', 'contrapositive']) assert.ok(l.includes(s), `${s} in ${l}`);
  // a is teal and b gold in every row
  const cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex [style*="color"]')].map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  for (const [t, c] of cols.filter(([t]) => t === 'a' || t === 'b')) assert.equal(c, t === 'a' ? 'rgb(92, 208, 179)' : 'rgb(240, 172, 95)', t);
  assert.ok(cols.filter(([t]) => t === 'a').length >= 4);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions take the figure colors: "I sleep" teal, "I breathe" gold, letters a and b likewise, never green or red', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // each word is its own span, so the tinted words of one phrase ("I", "sleep") are joined back when they stand side by side
  const tinted = async () => page.evaluate(() => {
    const out = [];
    let prevW = null;
    for (const e of document.querySelectorAll('#caption .tint, #caption .katex [style*="color"]')) {
      const col = getComputedStyle(e).color, w = e.closest('.w'), last = out[out.length - 1];
      const joined = last && last[1] === col && e.classList.contains('tint') && prevW && w.previousElementSibling === prevW && w.firstElementChild === e;
      if (joined) last[0] += ' ' + e.textContent.trim(); else out.push([e.textContent.trim(), col]);
      prevW = e.classList.contains('tint') && w.lastElementChild === e ? w : null;
    }
    return out;
  });
  await reach(page, 'you-now');
  let t = await tinted();
  assert.deepEqual(t, [['I sleep', 'rgb(92, 208, 179)'], ['I breathe', 'rgb(240, 172, 95)']]);
  await reach(page, 'letters');
  t = await tinted();
  assert.ok(t.some(([s, c]) => s === 'a' && c === 'rgb(92, 208, 179)'), JSON.stringify(t));
  assert.ok(t.some(([s, c]) => s === 'b' && c === 'rgb(240, 172, 95)'), JSON.stringify(t));
  await reach(page, 'fever');
  t = await tinted();
  assert.ok(t.some(([s, c]) => s.replace(/\s/g, ' ') === '103 °F' && c === 'rgb(92, 208, 179)'), JSON.stringify(t));
  await reach(page, 'resolve');
  t = await tinted();
  assert.deepEqual(t.map(([s]) => s), ['I eat it', 'I see it']);
  for (const id of ['tea-party', 'deny', 'any-picture', 'recipes-contra', 'your-turn', 'alice-pair', 'takeaway']) {
    await reach(page, id);
    t = await tinted();
    assert.ok(new Set(t.map(([s]) => s)).size <= 3, `${id}: at most three tinted names: ${JSON.stringify(t)}`);
    assert.ok(t.every(([, c]) => c !== 'rgb(131, 193, 103)' && c !== 'rgb(252, 98, 85)'), `${id}: no green or red`);
  }
  await ctx.close();
});

test('your turn: the tempting inverse gets its own explanation and a cross; the contrapositive does not', async () => {
  const w = await open(LAPTOP, '?mode=learn');
  await answer(w.page, 'your-turn', 'wrong');
  const t = await text(w.page, '#caption');
  assert.match(t, /^Box 2 is the inverse\. It sounds natural, but 101 °F is still a fever/);
  assert.match(t, /the inverse can fail/);
  const red = await w.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.ok(red >= 1, 'a red cross on the wrong pick');
  assert.ok((await labels(w.page)).includes('101 °F'));
  await w.ctx.close();
  const r = await open(LAPTOP, '?mode=learn');
  await answer(r.page, 'your-turn', 'right');
  const t2 = await text(r.page, '#caption');
  assert.match(t2, /^Right: box 3, the contrapositive\./);
  const red2 = await r.page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((e) => /#fc6255|rgb\(252, 98, 85\)/i.test(e.getAttribute('stroke') || '')).length);
  assert.equal(red2, 0);
  await r.ctx.close();
});

test('resolve: the two pairs are rewritten as converses, the Hatter\'s first', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'resolve');
  await page.waitForTimeout(3000);
  const h0 = (await rows(page)).join(' | ');
  assert.ok(h0.includes('If I eat it, I see it.'));
  assert.ok(!h0.includes('converse'), 'the converse comes in the next step');
  await reach(page, 'resolve-converse');
  await page.waitForTimeout(3000);
  const h = (await rows(page)).join(' | ');
  for (const s of ['If I eat it, I see it.', 'If I see it, I eat it.']) assert.ok(h.includes(s), s);
  assert.equal((h.match(/converse/g) || []).length, 1);
  assert.ok((await labels(page)).includes('false'), 'the Hatter\'s converse gets a false lamp');
  await reach(page, 'alice-pair');
  await page.waitForTimeout(3000);
  const l = (await rows(page)).join(' | ');
  for (const s of ['If I eat it, I see it.', 'If I see it, I eat it.', 'If I say it, I mean it.', 'If I mean it, I say it.']) assert.ok(l.includes(s), s);
  assert.equal((l.match(/converse/g) || []).length, 2);
  await ctx.close();
});

test('takeaway: a step before the teaser lists what to keep', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.length - 2, 'the takeaway comes just before the teaser');
  await reach(page, 'takeaway');
  await page.waitForTimeout(4000);
  const l = (await rows(page)).join(' | ');
  for (const s of ['converse', 'inverse', 'contrapositive', 'logically equivalent']) assert.ok(l.toLowerCase().includes(s), s);
  assert.match(await text(page, '#caption'), /^What to keep/);
  await ctx.close();
});

test('teaser: Duck!', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await reach(page, 'teaser');
  assert.ok((await labels(page)).includes('Duck!'));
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
