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
const tmp = join(mkdtempSync(join(tmpdir(), 'definitions-')), '01-4-definitions'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const IDS = ['quote', 'duck', 'reactions', 'two-meanings', 'context', 'why-define', 'duck-bird', 'definition', 'same-meaning', 'as-if-then', 'turn-around', 'flip-guess', 'one-circle',
  'test-idea', 'new-year', 'holiday', 'gift', 'birthday', 'if-picture', 'only-if-picture', 'holiday-gift', 'reword', 'letters', 'point-test', 'only-arrow', 'a-if-b', 'if-arrow',
  'iff', 'iff-short', 'double-arrow', 'duck-iff', 'goose', 'confess', 'exactly', 'lodge', 'your-turn', 'resolve', 'takeaway', 'teaser'];
// the right answers, and one wrong set per guess beat
const RIGHT = {
  'flip-guess': 'must',
  birthday: 'different',
  'your-turn': 'may-refuse',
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
// the explore beat moves straight on once its explore is done, so the caption tests read it while it waits for the drag
const waitMode = (page, m) => page.waitForFunction((x) => document.body.dataset.mode === x, m, { timeout: 25000 });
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

test('the lesson is named Definitions and starts with the quote', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Definitions');
  assert.equal(await page.title(), 'Definitions');
  assert.deepEqual(await page.evaluate(() => window.LESSON.beats.map((b) => b.id)), IDS);
  assert.match(await page.evaluate(() => document.body.innerText), /neither more nor less/, 'the quote is on the first beat');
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

test('every after-reveal caption of the guess beats fits, for each kind of wrong answer', async () => {
  const cases = [['flip-guess', 'might-not'], ['birthday', 'same'], ['your-turn', 'must']];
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

test('the hook: three friends, a hockey puck, one crouch; the comic strip is named; the two meanings come back at the end', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'duck'));
  await settle(page);
  await page.waitForTimeout(400);
  assert.ok((await page.evaluate(() => document.body.innerText)).includes('Duck!'), 'the balloon says Duck!');
  assert.match(await text(page, '#caption'), /comic strip Broom-Hilda/, 'the original gag is named in the caption');
  assert.match(await text(page, '#caption'), /hockey puck/);
  // the flying thing is a puck (a filled dark disk), not a ball: no white dot on the stage
  const puck = async () => page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((p) => (p.getAttribute('fill') || '').toLowerCase() === '#555555').map((p) => { const b = p.getBoundingClientRect(); return [b.x + b.width / 2, b.width / b.height]; }));
  let pk = await puck();
  assert.equal(pk.length, 2, 'the puck is its edge band and its top face');
  assert.ok(pk.every(([, r]) => r > 1.6), `a puck is wide and flat: ${JSON.stringify(pk)}`);
  assert.equal(await page.evaluate(() => document.querySelectorAll('#stage circle').length), 0, 'no ball');
  const x0 = pk[0][0];
  await goTo(page, await idx(page, 'reactions'));
  await settle(page);
  await page.waitForTimeout(300);
  pk = await puck();
  assert.ok(pk[0][0] > x0 + 300, `the puck has flown across to the right: ${x0} -> ${pk[0][0]}`);
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('duck (verb): get down')));
  assert.ok(t.includes(squash('duck (noun): a bird')));
  assert.ok(t.includes(squash('An animal is a duck if and only if it is an aquatic bird with a flat bill and webbed feet.')));
  await ctx.close();
});

test('the duck is drawn and its parts tagged before the definition names them', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'duck-bird'));
  await settle(page);
  await page.waitForTimeout(600);
  const t = await hudText(page);
  for (const s0 of ['flat bill', 'webbed feet', 'water']) assert.ok(t.includes(s0), `the duck picture tags "${s0}"`);
  assert.ok(!t.some((x) => /aquatic/.test(x)), 'the definition is not written yet');
  await ctx.close();
});

test('the duck definition: teal word, gold definition, then "means exactly the same as" between them', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'definition'));
  await settle(page);
  await page.waitForTimeout(1200);
  let cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.deepEqual(cols.find((c) => c[0] === 'duck'), ['duck', rgb('teal')]);
  assert.deepEqual(cols.find((c) => /aquatic bird/.test(c[0])), ['an aquatic bird with a flat bill and webbed feet', rgb('gold')]);
  assert.ok(!cols.some((c) => /means exactly the same as/.test(c[0])), 'one idea per step: the "same meaning" row comes next');
  await goTo(page, await idx(page, 'same-meaning'));
  await settle(page);
  await page.waitForTimeout(1200);
  cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.ok(cols.some((c) => /means exactly the same as/.test(c[0])));
  await ctx.close();
});

test('flip guess: the converse is shown before the question, a wrong pick keeps its yellow frame next to the blue truth, gets no red mark, and the circles end as one', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'turn-around'));
  await settle(page);
  await page.waitForTimeout(400);
  const shown = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(shown.includes(squash('If an animal is an aquatic bird with a flat bill and webbed feet, then it is a duck.')), 'the converse is on screen before the question');
  assert.ok(!(await hudText(page)).includes('Yes, it must be true.'), 'no answer boxes before the question');
  assert.equal(await page.evaluate(() => document.body.dataset.mode), 'done', 'nothing is asked yet');
  await goTo(page, await idx(page, 'flip-guess'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.deepEqual(await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt'))), ['must', 'might-not']);
  assert.match(await text(page, '#caption'), /Tap a box below, then the arrow at right/);
  assert.equal(await nextLocked(page), true);
  await page.click('[data-opt="might-not"]');
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(1000);
  const s = await strokes(page);
  assert.ok(s.some((c) => /ffff00|255, 255, 0/i.test(c)), 'the pick is yellow');
  assert.ok(s.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'the right box is framed blue');
  assert.ok(!s.some((c) => /83c167|131, 193, 103|fc6255|252, 98, 85/i.test(c)), 'no green or red on a wrong pick here');
  assert.match(await text(page, '#caption'), /Usually a converse can fail, but not here/);
  // next step: the two circles coincide (their boxes are the same)
  await goTo(page, await idx(page, 'one-circle'));
  await settle(page);
  await page.waitForTimeout(800);
  const boxes = await page.evaluate(() => [...document.querySelectorAll('#stage path')].map((p) => { const b = p.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; }).filter((b) => b[2] > 150 && b[2] < 500 && Math.abs(b[2] - b[3]) < 4));
  assert.ok(boxes.length >= 2 && boxes.every((b) => Math.abs(b[0] - boxes[0][0]) <= 2 && Math.abs(b[2] - boxes[0][2]) <= 2), `circle boxes ${JSON.stringify(boxes)}`);
  const t = await hudText(page);
  assert.ok(t.includes('duck') && t.includes('aquatic bird, flat bill, webbed feet'));
  await ctx.close();
});

test('New Year: the first definition works both ways, the second fails, and the calendar shows a summer date', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'new-year'));
  await settle(page);
  await page.waitForTimeout(800);
  const t0 = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t0.includes(squash('true both ways: a good definition')) && t0.includes('Jan1'), 'the good definition comes first, alone');
  assert.ok(!t0.includes(squash('a holiday')), 'the holiday pair waits for its own step');
  await goTo(page, await idx(page, 'holiday'));
  await settle(page);
  await page.waitForTimeout(800);
  const t = squash(await page.evaluate(() => document.body.innerText));
  for (const s0 of ['If it is New Year’s Day, then it is January 1.', 'If it is January 1, then it is New Year’s Day.', 'If it is New Year’s Day, then it is a holiday.', 'If it is a holiday, then it is New Year’s Day.', 'true both ways: a good definition', 'false: not a definition', 'Jul 4']) assert.ok(t.includes(squash(s0)), `new-year shows "${s0}"`);
  assert.doesNotMatch(t, /Jan 1/, 'the calendar has flipped away from January');
  // one filled lamp (true) and one empty ring (false)
  const lamps = await page.evaluate(() => [...document.querySelectorAll('#stage circle')].map((c) => [c.getAttribute('fill'), c.getAttribute('stroke')]));
  assert.equal(lamps.length, 2, 'two lamps');
  assert.ok(lamps.some(([, s]) => s === '#ffffff') && lamps.some(([, s]) => s === '#888888'), `a white lamp for true and a grey one for false: ${JSON.stringify(lamps)}`);
  await ctx.close();
});

test('birthday: the two sentences, the wrong pick "same" is corrected, and the two diagrams nest the opposite ways', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'gift'));
  await settle(page);
  assert.ok(!squash(await page.evaluate(() => document.body.innerText)).includes(squash('Only if')), 'the "if" sentence comes alone first');
  await guess(page, 'birthday', 'same');
  assert.match(await text(page, '#caption'), /They differ\. The first allows presents on other days too\./);
  await goTo(page, await idx(page, 'holiday-gift'));
  await settle(page);
  await page.waitForTimeout(1500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('If it’s your birthday, then you get presents.')) && t.includes(squash('Only if it’s your birthday do you get presents.')));
  assert.ok(t.includes('holiday'), 'a holiday gift lands in the presents ring');
  const circles = await page.evaluate(() => [...document.querySelectorAll('#stage path')].map((p) => { const b = p.getBoundingClientRect(); return { x: b.x + b.width / 2, w: b.width, h: b.height }; }).filter((b) => Math.abs(b.w - b.h) < 4 && b.w > 40));
  assert.ok(circles.length >= 4, 'four circles in two diagrams');
  const cols = await page.evaluate(() => [...document.querySelectorAll('#stage path')].filter((p) => { const b = p.getBoundingClientRect(); return Math.abs(b.width - b.height) < 4 && b.width > 40 && /#f0ac5f|#5cd0b3/i.test(p.getAttribute('stroke') || ''); }).map((p) => p.getAttribute('stroke')));
  assert.deepEqual(cols.slice(0, 2), ['#5cd0b3', '#f0ac5f'], 'first diagram ("a if b"): presents (a, teal) outside, birthday (b, gold) inside');
  assert.deepEqual(cols.slice(2), ['#f0ac5f', '#5cd0b3'], 'second diagram ("a only if b"): birthday outside, presents inside, as a inside b');
  await goTo(page, await idx(page, 'reword'));
  await settle(page);
  await page.waitForTimeout(1500);
  const after = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(after.includes(squash('You get presents only if it’s your birthday.')), 'the "only if" sentence is reworded with presents first');
  assert.ok(!after.includes(squash('Only if it’s your birthday do')), 'the old order is gone: its words moved, none is left behind');
  const lc = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.deepEqual(lc.find((c) => c[0] === 'presents'), ['presents', rgb('teal')], 'presents is a (teal), as in the letter pictures');
  assert.deepEqual(lc.find((c) => c[0] === 'birthday'), ['birthday', rgb('gold')], 'birthday is b (gold)');
  await ctx.close();
});

test('letters: each row is rewritten by moving its symbols, and the duck definition ends as an iff', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const rows = async () => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.querySelector('.katex') && getComputedStyle(l).opacity > 0.5).map((l) => l.textContent.replace(/\s+/g, '')));
  const expect = { letters: ['aonlyifb'], 'only-arrow': ['aonlyifb', 'a→b'], 'a-if-b': ['aifb'], 'if-arrow': ['aifb', 'b→a'], iff: ['aifandonlyifb', 'b→a'], 'iff-short': ['aiffb', 'b→a'], 'double-arrow': ['aiffb', 'a↔b'] };
  for (const [id, want] of Object.entries(expect)) {
    await goTo(page, await idx(page, id));
    await settle(page);
    await page.waitForTimeout(500);
    const r = await rows();
    for (const w of want) assert.ok(r.includes(w), `${id}: the row ${w} is on screen: ${JSON.stringify(r)}`);
    assert.ok(r.filter((x) => !/means/.test(x)).length === want.length, `${id}: no row is left behind: ${JSON.stringify(r)}`);
  }
  // the two rows keep one left edge, so a row that is rewritten never re-centers
  const lefts = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.querySelector('.katex') && !/means/.test(l.textContent)).map((l) => Math.round(l.getBoundingClientRect().left)));
  assert.ok(lefts.length === 2 && Math.abs(lefts[0] - lefts[1]) <= 1, `rows start at one left edge: ${lefts}`);
  // a is teal and b gold in every row
  const cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex [style*="color"]')].map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  for (const [t, c] of cols.filter(([t]) => t === 'a' || t === 'b')) assert.equal(c, rgb(t === 'a' ? 'teal' : 'gold'), t);
  assert.ok(squash(await page.evaluate(() => document.body.innerText)).includes(squash('a↔b means a→b and b→a')), 'the note says what the double arrow means');
  await goTo(page, await idx(page, 'duck-iff'));
  await settle(page);
  await page.waitForTimeout(800);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('An animal is a duck if and only if it is an aquatic bird with a flat bill and webbed feet.')));
  const lc = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.deepEqual(lc.find((c) => c[0] === 'An'), ['An', rgb('teal')], 'the word being defined is teal');
  assert.deepEqual(lc.find((c) => c[0] === 'aquatic'), ['aquatic', rgb('gold')], 'the definition is gold');
  assert.ok(lc.some((c) => c[0] === 'a' && c[1] === rgb('teal')) && lc.some((c) => c[0] === 'b' && c[1] === rgb('gold')), 'the diagram keeps its letters');
  assert.ok(t.includes(squash('a↔b means a→b and b→a')), 'the meaning of the double arrow stays on screen');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the point in the letter diagram: Continue waits until the dot has been in a, in the ring and outside; inside a is always inside b', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'point-test'));
  await waitMode(page, 'exploring');
  assert.match(await text(page, '#caption'), /^Drag the white dot/);
  assert.equal(await nextLocked(page), true, 'locked before any drag');
  const read = async () => squash(await page.evaluate(() => document.body.innerText));
  assert.ok((await read()).includes(squash('inside circle a: yes')) && (await read()).includes(squash('inside circle b: yes')));
  for (const [to, inA, inB] of [['b', 'no', 'yes'], ['out', 'no', 'no']]) {
    const a = await page.locator('[data-drag="pt"]').boundingBox(), b = await page.locator(`[data-region-anchor="${to}"]`).first().boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(200);
    const t = await read();
    assert.ok(t.includes(squash(`inside circle a: ${inA}`)) && t.includes(squash(`inside circle b: ${inB}`)), `${to}: ${t}`);
  }
  assert.equal(await nextLocked(page), false, 'open once the dot has been in all three places');
  assert.match(await text(page, '#caption'), /^Never\. Inside circle .* is always inside .*, wherever the dot goes/);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'only-arrow', null, { timeout: 25000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the converse comes down word by word: one copy of each word, the halves traded, no word left over', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'turn-around'));
    await settle(page);
    await page.waitForTimeout(400);
    const words = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl.text')].filter((l) => getComputedStyle(l).opacity > 0.3).map((l) => { const b = l.getBoundingClientRect(); return [l.textContent.trim(), Math.round(b.y), Math.round(b.x)]; }));
    const ducks = words.filter(([w]) => w === 'duck' || w === 'duck,' || w === 'duck.');
    assert.equal(ducks.length, 2, `one "duck" in each sentence: ${JSON.stringify(ducks)}`);
    const aq = words.filter(([w]) => w === 'aquatic');
    assert.equal(aq.length, 2, 'one "aquatic" in each sentence');
    // in the first sentence "duck" comes before "aquatic"; in the converse after it
    const lines = [...new Set(words.map((w) => w[1]))].sort((a, b) => a - b);
    const order = (w) => [w[1], w[2]];
    const [d1, d2] = ducks.map(order).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const [a1, a2] = aq.map(order).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    assert.ok(d1[0] < a1[0] || (d1[0] === a1[0] && d1[1] < a1[1]), 'first sentence: duck, then the definition');
    assert.ok(a2[0] < d2[0] || (a2[0] === d2[0] && a2[1] < d2[1]), 'converse: the definition, then duck');
    assert.ok(lines.length >= 2);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions take the figure colors (duck teal, its definition gold, presents teal, birthday gold, letters a and b), at most three tinted names, never green or red', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // each word is its own span, so the tinted words of one phrase ("crazy", "about", "chocolate") are joined back when they stand side by side
  const tinted = async () => page.evaluate(() => {
    const out = [];
    let prevW = null;
    for (const e of document.querySelectorAll('#caption .tint, #caption .katex-html [style*="color"]')) {
      const col = getComputedStyle(e).color, w = e.closest('.w'), last = out[out.length - 1];
      const joined = last && last[1] === col && e.classList.contains('tint') && prevW && w.previousElementSibling === prevW && w.firstElementChild === e;
      if (joined) last[0] += ' ' + e.textContent.trim(); else out.push([e.textContent.trim(), col]);
      prevW = e.classList.contains('tint') && w.lastElementChild === e ? w : null;
    }
    return out;
  });
  const at = async (id) => { await goTo(page, await idx(page, id)); await page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 25000 }); return tinted(); };
  let t = await at('definition');
  assert.deepEqual(t, [['duck', rgb('teal')]]);
  t = await at('as-if-then');
  assert.ok(t.some(([s, c]) => s === 'duck' && c === rgb('teal')) && t.some(([s, c]) => s === 'its definition' && c === rgb('gold')), JSON.stringify(t));
  t = await at('gift');
  assert.ok(t.some(([s, c]) => /birthday/.test(s) && c === rgb('gold')) && t.some(([s, c]) => /presents/.test(s) && c === rgb('teal')), JSON.stringify(t));
  t = await at('a-if-b');
  assert.ok(t.some(([s, c]) => s === 'a' && c === rgb('teal')) && t.some(([s, c]) => s === 'b' && c === rgb('gold')), JSON.stringify(t));
  t = await at('your-turn');
  assert.ok(t.some(([s, c]) => s === 'crazy about chocolate' && c === rgb('gold')), JSON.stringify(t));
  t = await at('resolve');
  assert.deepEqual(t, [], 'the closing scene has no colored words');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i);
    await page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 25000 });
    t = await tinted();
    const id = await page.evaluate(() => document.body.dataset.beatId);
    assert.ok(new Set(t.map(([s]) => s.toLowerCase())).size <= 3, `${id}: at most three tinted names: ${JSON.stringify(t)}`);
    assert.ok(t.every(([, c]) => c !== 'rgb(131, 193, 103)' && c !== 'rgb(252, 98, 85)'), `${id}: no green or red`);
  }
  await ctx.close();
});

test('the confession: the goose ends inside the duck circle, and the three words were each answered yes', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await page.waitForFunction(() => window.LESSON && document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const circles = [...document.querySelectorAll('#stage path')].map((p) => p.getBoundingClientRect()).filter((b) => Math.abs(b.width - b.height) < 4 && b.width > 60);
    const c = circles[0];
    const goose = [...document.querySelectorAll('#labels .lbl')].find((l) => l.textContent.trim() === 'goose').getBoundingClientRect();
    return { c: [c.x, c.y, c.width, c.height], g: [goose.x + goose.width / 2, goose.y + goose.height / 2] };
  });
  assert.ok(r.g[0] > r.c[0] && r.g[0] < r.c[0] + r.c[2] && r.g[1] > r.c[1] && r.g[1] < r.c[1] + r.c[3], `goose label ${r.g} inside circle ${r.c}`);
  const cap = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'confess').guide.learn);
  assert.match(cap, /^I have to confess/);
  const all = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide.learn || ''));
  assert.equal(all.filter((l) => /I have to confess/.test(l)).length, 1, 'the confession happens once');
  // the confession ties the goose to the converse test, and the next step says what to do about it
  assert.match(cap, /its converse fails, so my definition is too loose/);
  assert.match(await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'exactly').guide.learn), /a word means its definition, no more, no less.*Test a definition before you use it/);
  await ctx.close();
});

test('the goose checklist: each "yes" stands clear to the right of every word, in both modes, on a phone and a laptop', async () => {
  for (const vp of [PHONE, LAPTOP]) {
    for (const mode of ['teach', 'learn']) {
      const { ctx, page } = await open(vp, `?mode=${mode}`);
      await goTo(page, await idx(page, 'goose'));
      await settle(page);
      await page.waitForTimeout(600);
      const r = await page.evaluate(() => {
        const box = (s) => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() === s).map((l) => l.getBoundingClientRect());
        const words = ['aquatic bird', 'flat bill', 'webbed feet'].flatMap(box), yes = box('yes'), duck = box('duck');
        return { right: Math.max(...words.map((b) => b.right)), yesLeft: Math.min(...yes.map((b) => b.left)), n: yes.length, top: Math.min(...words.map((b) => b.top)), duckBottom: Math.max(...duck.map((b) => b.bottom)) };
      });
      assert.equal(r.n, 3, 'three yeses');
      assert.ok(r.yesLeft - r.right >= 6, `${vp.width}/${mode}: "yes" starts ${r.yesLeft - r.right}px after the longest word`);
      if (vp === PHONE) assert.ok(r.top - r.duckBottom >= 12, `${mode}: the list starts ${r.top - r.duckBottom}px under the circle's "duck" label`);
      await ctx.close();
    }
  }
});

test('your turn: the tempting wrong answer (they must let him in) gets its own explanation and a red cross', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await guess(page, 'your-turn', 'must');
    const cap = await text(page, '#caption');
    assert.match(cap, /Tempting, but “only if” is one-way/);
    assert.match(cap, /They may say no/);
    await page.waitForTimeout(1500);
    const s = await strokes(page);
    assert.equal(s.filter((c) => /fc6255|252, 98, 85/i.test(c)).length, 1, 'one red cross beside the wrong pick');
    assert.equal(s.filter((c) => /83c167|131, 193, 103/i.test(c)).length, 0, 'no green check');
    assert.ok(s.some((c) => /ffff00|255, 255, 0/i.test(c)), 'the yellow pick stays');
    assert.ok(s.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'the right box is framed in blue');
    const t = squash(await page.evaluate(() => document.body.innerText));
    assert.ok(t.includes('Kermit') && t.includes('member?') && t.includes(squash('crazy about chocolate')) && t.includes(squash('Someone becomes a member only if they are crazy about chocolate.')));
    await ctx.close();
  }
});

test('your turn: the lodge and its rule come first; Kermit and the question come next, with a direction that names the boxes', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'lodge'));
  await settle(page);
  await page.waitForTimeout(600);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('Someone becomes a member only if they are crazy about chocolate.')) && t.includes(squash('Lodge of the Chocolate Moose')));
  assert.ok(!t.includes('Kermit'), 'Kermit waits for the question');
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.ok((await hudText(page)).includes('Kermit'));
  assert.match(await text(page, '#caption'), /^Your turn\..*Tap a box below, then the arrow at right/);
  await ctx.close();
});

test('your turn: the right answer gets a green check and a different explanation', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'your-turn', 'may-refuse');
  assert.match(await text(page, '#caption'), /Right\. “Only if” puts members inside chocolate lovers\./);
  await page.waitForTimeout(800);
  const s = await strokes(page);
  assert.equal(s.filter((c) => /83c167|131, 193, 103/i.test(c)).length, 1, 'one green check');
  assert.equal(s.filter((c) => /fc6255|252, 98, 85/i.test(c)).length, 0, 'no red cross');
  await ctx.close();
});

test('locked guess and explore beats ignore a tap on the next zone (teaching mode keeps the direction)', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'flip-guess'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  await page.evaluate(() => document.getElementById('next').click());
  assert.equal(await page.evaluate(() => document.body.dataset.mode), 'asking');
  assert.match(await text(page, '#direction'), /Tap “Yes” or “No”/);
  await goTo(page, await idx(page, 'point-test'));
  await waitMode(page, 'exploring');
  await page.evaluate(() => document.getElementById('next').click());
  assert.equal(await page.evaluate(() => document.body.dataset.mode), 'exploring');
  assert.match(await text(page, '#direction'), /Drag the white dot/);
  await ctx.close();
});

test('the teaser: a trial board and two suspects, and the next lesson is named in teaching mode only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.match(await text(page, '#direction'), /Next: Valid and Invalid Deductions\./);
  const t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /The culprit is color-blind\./); assert.match(t, /Mr\. Black/); assert.match(t, /Miss White/);
  const learn = await open(LAPTOP, '?mode=learn');
  await goTo(learn.page, await idx(learn.page, 'teaser'));
  await settle(learn.page);
  assert.doesNotMatch(await learn.page.evaluate(() => document.body.innerText), /Valid and Invalid Deductions/);
  await learn.ctx.close();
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
  for (const s0 of ['mean exactly the same thing', 'its converse is true too', '“a only if b” means a → b', '“a if b” means b → a', '“a iff b”', 'a ↔ b', 'Definitions are written this way']) assert.ok(t.includes(squash(s0)), `the takeaway says "${s0}"`);
  for (const k of ['1', '2', '3', '4']) assert.ok((await hudText(page)).includes(k), `row ${k} is numbered`);
  await ctx.close();
  // on a phone in teaching mode (the biggest text on the smallest stage) no arrow statement breaks across two lines
  const ph = await open(PHONE, '?mode=teach');
  await goTo(ph.page, await idx(ph.page, 'takeaway'));
  await settle(ph.page);
  await ph.page.waitForTimeout(600);
  const bad = await ph.page.evaluate(() => {
    const ls = [...document.querySelectorAll('#labels .lbl')].map((l) => ({ t: l.textContent.trim(), b: l.getBoundingClientRect() }));
    const cy = (b) => b.top + b.height / 2;
    const arrows = ls.filter((l) => l.t === '→' || l.t === '↔');
    const near = (A, side) => ls.some((l) => /^[ab]$/.test(l.t) && Math.abs(cy(l.b) - cy(A.b)) < 3 && (side < 0 ? Math.abs(A.b.left - l.b.right) < 4 : Math.abs(l.b.left - A.b.right) < 4));
    return { n: arrows.length, broken: arrows.filter((A) => !near(A, -1) || !near(A, 1)).length };
  });
  assert.equal(bad.n, 3, 'three arrows in the takeaway');
  assert.equal(bad.broken, 0, 'every arrow sits on one line with its two letters');
  await ph.ctx.close();
});

test('first-timer directions: every guess step names the boxes or cards, and new words are defined where they first appear', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  for (const id of ['flip-guess', 'birthday', 'your-turn']) assert.match(g[id].learn, /Tap a box below, then the arrow at right \(check\)\./, id);
  assert.match(g['point-test'].learn, /^Drag the white dot/);
  assert.match(g['point-test'].teach, /^Drag the white dot/);
  for (const [id, re] of [['definition', /\*definition\* says exactly what a word means/], ['definition', /\*Aquatic\* means/], ['duck-bird', /\*webbed feet\*: toes joined by skin/],
    ['turn-around', /\*converse\*/], ['iff-short', /the four words “if and only if” fold into one, \*iff\*/], ['lodge', /\*lodge\* is a club/], ['teaser', /\*culprit\*, whoever did the crime/]]) assert.match(g[id].learn, re, id);
  for (const b of Object.values(g)) for (const k of ['learn', 'teach']) assert.doesNotMatch(b[k] || '', /tap your answer|tap one\b|colour|grey|centre/i);
  await ctx.close();
});

test('a resize and a mode switch keep the picture (replay is exact)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'your-turn', 'must');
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
