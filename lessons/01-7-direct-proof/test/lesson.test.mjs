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
const tmp = join(mkdtempSync(join(tmpdir(), 'direct-proof-')), '01-7-direct-proof'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const IDS = ['quote', 'puzzle', 'machine', 'run', 'run-on', 'always', 'sure-guess', 'certain', 'events', 'links', 'hook', 'letters', 'collapse', 'in-words', 'premises', 'conclusion', 'theorem', 'direct-proof', 'eclipse', 'eclipse-proof', 'cricket', 'missing', 'order', 'first-link', 'scrambled', 'rewrite', 'rewrite-no', 'flip-why', 'flip-idea', 'flip', 'flip-same', 'crocodiles', 'croc-done', 'driver', 'your-turn', 'car-chain', 'confess', 'confess-why', 'resolve', 'takeaway', 'teaser'];
const DALLAS = ['q2', 'q1', 'q4', 'q3'];
const DALLAS_WRONG = ['q1', 'q2', 'q4', 'q3'];
// the right answers, and the wrong ones of each guess beat
const RIGHT = { 'sure-guess': 'links', 'missing': 'm1', 'order': DALLAS, 'flip-idea': 'cp', 'your-turn': 'no' };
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



const visible = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => getComputedStyle(l).opacity !== '0').map((l) => l.textContent.trim()).join(' ').replace(/\s+/g, ' '));
const colored = (page) => page.evaluate(() => [...document.querySelectorAll('#labels .lbl span, #labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
const picks = (page) => page.evaluate(() => [...document.querySelectorAll('[data-link]')].length);

test('the lesson is named Direct Proof: Arguments with Several Premises and starts with the quote', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const name = 'Direct Proof: Arguments with Several Premises';
  assert.equal(await page.evaluate(() => window.LESSON.title), name);
  assert.equal(await page.title(), name);
  assert.deepEqual(await page.evaluate(() => window.LESSON.beats.map((b) => b.id)), IDS);
  assert.match(await page.evaluate(() => document.body.innerText), /Babies are illogical/, 'the quote is on the first beat');
  await settle(page);
  assert.match(await page.evaluate(() => document.body.innerText), /Carroll/, 'with its mathematician');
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
  const cases = [['sure-guess', 'tests'], ['missing', 'm2'], ['missing', 'm3'], ['order', DALLAS_WRONG], ['flip-idea', 'cv'], ['flip-idea', 'iv'], ['your-turn', 'yes']];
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

test('no horizontal scroll at the four sizes', async () => {
  for (const vp of [LAPTOP, { width: 1280, height: 630 }, { width: 390, height: 844, isMobile: true, hasTouch: true }, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    for (const id of ['machine', 'links', 'missing', 'your-turn']) {
      await goTo(page, await idx(page, id)); await settle(page);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${id} at ${vp.width}`);
    }
    await ctx.close();
  }
});

test('the machine: seven stations in a row on a laptop, the labels in order; three rows on a phone', async () => {
  for (const [vp, rows] of [[LAPTOP, 1], [PHONE, 3]]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'machine'));
    await settle(page);
    await page.waitForTimeout(500);
    const labs = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => { const b = l.getBoundingClientRect(); return [l.textContent.trim(), Math.round(b.x), Math.round(b.y)]; }).filter((l) => ['wheelbarrow', 'pulley, wheel', 'pulley, kicking wheel', 'bear', 'toy bird', 'love-bird', 'fan', 'his face'].includes(l[0])));
    assert.deepEqual(labs.map((l) => l[0]).sort(), ['bear', 'fan', 'his face', 'love-bird', vp === PHONE ? 'pulley, wheel' : 'pulley, kicking wheel', 'toy bird', 'wheelbarrow']);
    assert.equal(new Set(labs.map((l) => l[2])).size, rows, `${rows} row(s) at ${vp.width}`);
    await ctx.close();
  }
});

test('the run, in two halves: the toy bird asks Do you love me? only in the second, and the breeze lines are white, never the truth blue', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'run'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.ok(!(await visible(page)).includes('Do you love me?'), 'the first half stops at the bear');
  await goTo(page, await idx(page, 'run-on'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.ok((await visible(page)).includes('Do you love me?'));
  const st = await strokes(page);
  assert.ok(!st.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'blue is kept for the revealed right answer, so the breeze is not blue');
  assert.ok(st.some((c) => /^(#ffffff|#fff|rgb\(255, 255, 255\))$/i.test(c)), 'the breeze is drawn in white');
  await ctx.close();
});

test('sure guess: the right box is framed blue next to the yellow pick (and the caption says what the frames mean); the wrong pick says testing only makes it likely; ticks appear', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sure-guess'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.deepEqual(await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt'))), ['links', 'tests']);
  assert.equal(await nextLocked(page), true);
  await page.click('[data-opt="tests"]');
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(1500);
  const s = await strokes(page);
  assert.ok(s.some((c) => /ffff00|255, 255, 0/i.test(c)), 'the pick is yellow');
  assert.ok(s.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'the right box is framed blue');
  assert.ok(!s.some((c) => /83c167|131, 193, 103|fc6255|252, 98, 85/i.test(c)), 'no green or red on a wrong pick here');
  assert.match(await text(page, '#caption'), /yellow is your pick, blue the true answer/);
  assert.match(await text(page, '#caption'), /Testing only makes a breeze likely/);
  const ticks = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() === '✓').length);
  assert.equal(ticks, 6, 'one tick beside each of the six arrows');
  await ctx.close();
});

test('always, certain, events: suppose every step works; the ticks are explained; the letters a to g sit on the seven pictures, a teal and g gold', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g0 = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide.learn || ''])));
  assert.match(g0.always, /suppose each part always sets off the next/);
  assert.match(g0['sure-guess'], /Tap one of the two boxes/);
  assert.match(g0.certain, /tick marks a step that always works/); assert.match(g0.certain, /\*proof\*/);
  assert.match(g0.events, /\$d\$ the string’s pull \(on its arrow\)/); assert.match(g0.events, /The fan only passes it on/);
  await goTo(page, await idx(page, 'events'));
  await settle(page);
  await page.waitForTimeout(700);
  const lt = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => getComputedStyle(l).opacity !== '0' && /^[a-g]$/.test(l.textContent.trim())).map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.deepEqual(lt.map((x) => x[0]).sort(), ['a', 'b', 'c', 'd', 'e', 'f', 'g']);
  assert.equal(lt.find((x) => x[0] === 'a')[1], rgb('teal')); assert.equal(lt.find((x) => x[0] === 'g')[1], rgb('gold'));
  assert.equal((await visible(page)).includes('✓'), false, 'the ticks have gone');
  const where = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#labels .lbl')].filter((l) => getComputedStyle(l).opacity !== '0' && /^[a-g]$/.test(l.textContent.trim())).map((l) => { const b = l.getBoundingClientRect(); return [l.textContent.trim(), [Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)]]; })));
  const names = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => getComputedStyle(l).opacity !== '0' && ['wheelbarrow', 'pulley, kicking wheel', 'bear', 'toy bird', 'love-bird', 'fan', 'his face'].includes(l.textContent.trim())).map((l) => { const b = l.getBoundingClientRect(); return [l.textContent.trim(), Math.round(b.x + b.width / 2)]; }));
  const nx = Object.fromEntries(names);
  // a, b, c, e, f, g sit over their own pictures (wheelbarrow, pulley, bear, toy bird, love-bird, face); d sits between the bear and the toy bird
  for (const [letter, name] of [['a', 'wheelbarrow'], ['b', 'pulley, kicking wheel'], ['c', 'bear'], ['e', 'toy bird'], ['f', 'love-bird'], ['g', 'his face']]) assert.ok(Math.abs(where[letter][0] - nx[name]) < 12, `${letter} is over the ${name}`);
  assert.ok(where.d[0] > nx.bear + 20 && where.d[0] < nx['toy bird'] - 20, 'd sits on the string between the bear and the toy bird');
  assert.ok(Math.abs(where.d[0] - (nx.bear + nx['toy bird']) / 2) < 30, 'd is about halfway along the string arrow');
  assert.ok(Math.abs(where.e[0] - where.f[0]) > 60 && Math.abs(nx.fan - where.g[0]) > 60, 'the fan has no letter of its own');
  await goTo(page, await idx(page, 'links'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await picks(page), 6, 'six boxes');
  const t = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.replace(/\s+/g, ' ').trim()).filter((s) => /^If /.test(s)));
  assert.equal(t.length, 6);
  const parts = t.map((s) => s.replace(/^If /, '').replace(/\.$/, '').split(/, (?=the )/));
  for (let i = 0; i < 5; i++) assert.equal(parts[i][1], parts[i + 1][0], `link ${i + 1} ends where link ${i + 2} starts`);
  // one row on a laptop: the boxes read left to right in the order of the chain
  const boxes = await page.$$eval('[data-link]', (e) => e.map((x) => { const b = x.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y)]; }));
  assert.equal(new Set(boxes.map((b) => b[1])).size, 1, 'one row');
  assert.deepEqual(boxes.map((b) => b[0]), [...boxes.map((b) => b[0])].sort((a, b) => a - b), 'left to right');
  const cols = await colored(page);
  assert.ok(cols.some(([s, c]) => s === 'the man pushes the wheelbarrow' || (s === 'wheelbarrow' && c === rgb('teal'))), 'the first hypothesis is teal');
  assert.ok(cols.some(([s, c]) => s === 'face' && c === rgb('gold')), 'the last conclusion is gold');
    await ctx.close();
});

test('letters, collapse, in words: six letter boxes, then one box a to g, then that box in words', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'letters'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await picks(page), 6, 'still six boxes, now as letters');
  assert.ok(!squash(await visible(page)).includes('thepulleyspins'), 'the words have become letters');
  await goTo(page, await idx(page, 'collapse'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await picks(page), 1, 'one box is left');
  assert.ok(squash(await visible(page)).includes('a→g'));
  await goTo(page, await idx(page, 'in-words'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await picks(page), 1, 'one box is left');
  const v = squash(await visible(page));
  assert.ok(v.includes(squash('If the man pushes the wheelbarrow, the fan blows a breeze on his face.')));
  assert.ok(!v.includes('thepulleyspins'), 'the middle links are gone');
  await ctx.close();
});

test('hook: the step that names the if-part and the then-part comes after the six if-thens are on screen', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide.learn || ''])));
  assert.match(g.hook, /then-part/); assert.match(g.hook, /if-part/);
  assert.doesNotMatch(g.links, /if-part|then-part|conclusion/, 'the six if-thens are shown before the names');
  assert.match(g.collapse, /In the last lesson two if-thens joined into one/, 'the collapse is tied to the last lesson');
  assert.doesNotMatch(g.collapse, /syllogism/, 'no unexplained jargon');
  assert.match(g.conclusion, /conclusion\* of the whole argument, not just of one if-then/, 'conclusion is kept for the whole argument');
  assert.match(g.hook, /if-part \(its hypothesis\)/); assert.match(g.hook, /then-part \(its conclusion\)/, 'the new words are tied to the ones the learner knows');
  await goTo(page, await idx(page, 'hook'));
  await settle(page);
  assert.equal(await picks(page), 6);
  await ctx.close();
});

test('the names come one per step: six premises, the conclusion a to g, a theorem, a direct proof', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const names = ['six premises', 'the conclusion', 'a theorem', 'direct proof'];
  const steps = ['premises', 'conclusion', 'theorem', 'direct-proof'];
  for (let k = 0; k < steps.length; k++) {
    await goTo(page, await idx(page, steps[k]));
    await settle(page);
    await page.waitForTimeout(500);
    const v = await visible(page);
    for (let j = 0; j < names.length; j++) assert.equal(v.includes(names[j]), j <= k, `${steps[k]}: "${names[j]}" ${j <= k ? 'shown' : 'not yet shown'}`);
    assert.ok(squash(v).includes(squash('a → b, b → c, c → d, d → e, e → f, f → g')));
  }
  const learn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'theorem').guide.learn);
  assert.match(learn, /statement shown true by deduction/, 'the theorem is defined where it is named');
  await ctx.close();
});

test('missing: five links with one dashed gap; the right statement fills it in blue; a true but unconnected one is explained', async () => {
  for (const [pick, re] of [['m1', /ends where the next one begins/], ['m2', /It starts right, but the gap must end where the next link begins: “crickets think it is night”/], ['m3', /This one doesn’t link up/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'missing'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
    assert.equal(await picks(page), 5, 'five boxes, one of them the gap');
    assert.deepEqual(await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt'))), ['m1', 'm2', 'm3']);
    const dashed = await page.$$eval('[data-link="gap"]', (e) => e.map((x) => x.getAttribute('stroke-dasharray')));
    assert.ok(dashed[0], 'the gap is dashed');
    assert.equal(await nextLocked(page), true);
    await page.click(`[data-opt="${pick}"]`);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
    await page.waitForTimeout(1800);
    assert.match(await text(page, '#caption'), re);
    assert.ok((await visible(page)).includes('If the sky becomes dark, crickets think it is night.'), 'the right statement sits in the gap');
    const gap = await page.$$eval('[data-link="gap"]', (e) => [e[0].getAttribute('stroke'), e[0].getAttribute('stroke-dasharray')]);
    assert.match(gap[0], /58c4dd/i); assert.ok(!gap[1], 'solid blue gap');
    await ctx.close();
  }
});

test('eclipse: the theorem comes first, then its proof with a dashed gap, and only then the three answers', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'eclipse'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.ok(squash(await visible(page)).includes(squash('If there is a total eclipse, you can find the temperature without a thermometer.')));
  assert.equal(await picks(page), 0, 'no proof yet');
  await goTo(page, await idx(page, 'eclipse-proof'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await picks(page), 5, 'the proof, gap included');
  const shown = await page.$$eval('[data-opt]', (e) => e.filter((x) => getComputedStyle(x).opacity !== '0' && x.getAttribute('opacity') !== '0').length);
  assert.equal(shown, 0, 'the answers are not shown yet');
  assert.ok(squash(await visible(page)).includes(squash('If the chirps give the temperature, you can do without a thermometer.')), 'the proof ends in the words of the statement');
  const lr = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide.learn || ''])));
  assert.match(lr.cricket, /crickets chirp faster when it is warmer/, 'the cricket fact is its own step');
  assert.doesNotMatch(lr.eclipse, /theorem/, 'the eclipse statement is not called a theorem before it is proved');
  await ctx.close();
});

test('order: four numbered empty places first; Continue stays locked until all four are tapped, then the arrow says check; the right order collapses to the Dallas theorem', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'order'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.match(await text(page, '#caption'), /then the right arrow, which reads check/);
  assert.match(await text(page, '#caption'), /Tap the boxes in chain order, each then-part the next if-part/);
  const nums = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => getComputedStyle(l).opacity !== '0' && /^[1-4]$/.test(l.textContent.trim())).map((l) => l.textContent.trim()));
  assert.deepEqual(nums.sort(), ['1', '2', '3', '4'], 'four numbered places');
  for (let k = 0; k < 4; k++) {
    assert.equal(await nextLocked(page), true, `locked after ${k} taps`);
    await page.click(`[data-link="${DALLAS[k]}"]`);
    await page.waitForTimeout(1100);
  }
  assert.equal(await nextLocked(page), false);
  assert.equal(await text(page, '#next .check'), 'check', 'the arrow says check');
  // placed in plain reading order: one row, left to right
  const row = await page.$$eval(DALLAS.map((d) => `[data-link="${d}"]`).join(','), (e) => e.map((x) => { const b = x.getBoundingClientRect(); return [x.getAttribute('data-link'), Math.round(b.x), Math.round(b.y)]; }));
  const byX = [...row].sort((a, b) => a[1] - b[1]).map((r) => r[0]);
  assert.deepEqual(byX, DALLAS, 'the placed boxes read left to right in chain order');
  assert.equal(new Set(row.map((r) => r[2])).size, 1, 'on one row');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(2200);
  assert.match(await text(page, '#caption'), /Dallas, plane, airport, cabs, taxis/);
  assert.ok(squash(await visible(page)).includes(squash('If you go to Dallas, you see rows of yellow taxis.')));
  await ctx.close();
});

test('order: a wrong order is marked red, then the right chain appears as blue boxes; the caption gives the same rule as the next step', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'order'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  await page.evaluate((d) => window.player.gate.widget.setDraft(d), DALLAS_WRONG);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => [...document.querySelectorAll('#stage path')].some((e) => /fc6255|252, 98, 85/i.test(e.getAttribute('stroke') || '')), null, { timeout: 8000 });
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(500);
  assert.match(await text(page, '#caption'), /That order doesn’t chain\. Start with the link whose if-part is no other link’s then-part: Dallas/);
  const v = squash(await visible(page));
  for (const d of ['If you go to Dallas, you take a plane.', 'If you take a plane, you go to the airport.', 'If you go to the airport, you see the cabs lined up.']) assert.ok(v.includes(squash(d)), d);
  assert.equal(await picks(page), 4, 'the right chain is drawn as four boxes');
  assert.ok((await visible(page)).includes('Your order: plane, Dallas, airport, cabs'), 'the learner\'s own order stays on screen');
  const st = await strokes(page);
  assert.ok(st.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'the right chain has blue frames');
  assert.ok(!st.some((c) => /fc6255|252, 98, 85/i.test(c)), 'the red marks are gone');
  await ctx.close();
});

test('first link: the right Dallas chain is shown again and the caption says why Dallas comes first', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'first-link'));
  await settle(page);
  await page.waitForTimeout(800);
  assert.equal(await picks(page), 4);
  assert.match(await text(page, '#caption'), /No link’s then-part is “you go to Dallas”/);
  assert.ok(squash(await visible(page)).includes(squash('No link ends with Dallas, so it comes first.')));
  await ctx.close();
});

test('scrambled: the sentences are on screen, with the theorem; the caption does not call the quote a proof', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const gl = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'scrambled').guide.learn);
  assert.doesNotMatch(gl, /was a proof/); assert.match(gl, /puzzle/);
  const gp = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'puzzle').guide.learn);
  assert.match(gp, /Illogical: unable to reason well/); assert.match(gp, /Despised: looked down on/);
  await goTo(page, await idx(page, 'scrambled'));
  await settle(page);
  await page.waitForTimeout(900);
  const v = squash(await visible(page));
  for (const s of ['Babies are illogical.', 'Nobody is despised who can manage a crocodile.', 'Illogical persons are despised.', 'Babies cannot manage crocodiles.']) assert.ok(v.includes(squash(s)), s);
  await ctx.close();
});

test('rewrite, rewrite-no, flip-why, flip: the sentences become if-thens one at a time, the crocodile one is shown not to hook, then flipped with the old version kept in gray', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'rewrite'));
  await settle(page);
  await page.waitForTimeout(700);
  assert.equal(await picks(page), 3);
  let v = squash(await visible(page));
  assert.ok(v.includes(squash('If you are a baby, you are illogical.')) && v.includes(squash('If you are illogical, you are despised.')));
  assert.ok(v.includes(squash('Nobody is despised who can manage a crocodile.')), 'the hard one is still as written');
  await goTo(page, await idx(page, 'rewrite-no'));
  await settle(page);
  await page.waitForTimeout(700);
  assert.ok(squash(await visible(page)).includes(squash('If you can manage a crocodile, you are not despised.')));
  await goTo(page, await idx(page, 'flip-why'));
  await settle(page);
  assert.match(await text(page, '#caption'), /hooks onto neither end/);
  await goTo(page, await idx(page, 'flip'));
  await settle(page);
  await page.waitForTimeout(700);
  const vv = await visible(page);
  assert.ok(squash(vv).includes(squash('If you are despised, you cannot manage a crocodile.')));
  assert.ok(squash(vv).includes(squash('was: If you can manage a crocodile, you are not despised.')), 'the old version stays beside the flip');
  assert.equal((vv.match(/↺/g) || []).length, 1, 'one flip mark');
  assert.match(await text(page, '#caption'), /Step two, as in the last lesson/);
  assert.match(await text(page, '#caption'), /contrapositive, or flip/);
  await ctx.close();
});

test('flip idea: before the flip, the learner picks which of three statements means the same; each wrong pick gets its own reason', async () => {
  for (const [pick, re] of [['cp', /Yes: its contrapositive/], ['cv', /That is its converse/], ['iv', /That is its inverse/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'flip-idea'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
    assert.deepEqual(await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt'))), ['cv', 'cp', 'iv']);
    assert.ok(squash(await visible(page)).includes(squash('If you can manage a crocodile, you are not despised.')), 'the statement to replace is on screen');
    assert.doesNotMatch(await text(page, '#caption'), /despised, you cannot/, 'the caption does not give the answer away');
    assert.equal(await nextLocked(page), true);
    await page.click(`[data-opt="${pick}"]`);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
    await page.waitForTimeout(800);
    assert.match(await text(page, '#caption'), re);
    const st = await strokes(page);
    assert.ok(st.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'the contrapositive is framed blue');
    assert.equal(st.some((c) => /ffff00|255, 255, 0/i.test(c)), true, 'the pick is yellow');
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'flip'));
  await settle(page);
  await page.waitForTimeout(700);
  const shown = await page.$$eval('[data-opt]', (e) => e.filter((x) => getComputedStyle(x).opacity !== '0' && x.getAttribute('opacity') !== '0').length);
  assert.equal(shown, 0, 'the three statements leave when the flip is made');
  await ctx.close();
});

test('conclusion: a → g is built from the premises, its a from the first and its g from the last, while the middle letters stay', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'premises'));
  await settle(page);
  await page.waitForTimeout(400);
  const before = squash(await visible(page));
  assert.ok(!before.includes('a→g'), 'no conclusion yet');
  await goTo(page, await idx(page, 'conclusion'));
  // mid-morph: glyphs of the conclusion travel from the premise row; at the end the premises are unchanged
  await settle(page);
  await page.waitForTimeout(600);
  const v = squash(await visible(page));
  assert.ok(v.includes('a→g'), 'the conclusion is written');
  assert.ok(v.includes(squash('a → b, b → c, c → d, d → e, e → f, f → g')), 'the premises stay whole');
  const cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl .katex *')].filter((e) => !e.children.length && /^[ag]$/.test(e.textContent)).map((e) => [e.textContent, getComputedStyle(e).color]));
  assert.ok(cols.filter(([t, c]) => t === 'a' && c === 'rgb(92, 208, 179)').length >= 2, 'a is teal in the premises and the conclusion');
  assert.ok(cols.filter(([t, c]) => t === 'g' && c === 'rgb(240, 172, 95)').length >= 2, 'g is gold in the premises and the conclusion');
  await ctx.close();
});

test('captions are tinted like the screen: a and g, the crocodile ends, the driver’s ends; Dallas stays white until the order is known', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const tints = async () => page.evaluate(() => [...document.querySelectorAll('#caption .tint, #caption .katex [style*="color"]')].map((e) => [e.textContent.trim(), getComputedStyle(e).color]));
  await goTo(page, await idx(page, 'collapse')); await settle(page);
  let t = await tints(page);
  assert.ok(t.some(([s, c]) => s === 'a' && c === rgb('teal')) && t.some(([s, c]) => s === 'g' && c === rgb('gold')), `collapse: ${JSON.stringify(t)}`);
  assert.ok(!t.some(([s]) => s === 'b' || s === 'c'), 'the middle letters stay white');
  await goTo(page, await idx(page, 'order'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  assert.deepEqual(await tints(page), [], 'nothing in the Dallas question is tinted');
  await goTo(page, await idx(page, 'croc-done')); await settle(page);
  t = await tints(page);
  assert.ok(t.some(([s, c]) => s === 'baby' && c === rgb('teal')) && t.some(([s, c]) => s === 'crocodile' && c === rgb('gold')), `croc-done: ${JSON.stringify(t)}`);
  await goTo(page, await idx(page, 'car-chain')); await settle(page);
  t = await tints(page);
  assert.ok(t.some(([s, c]) => /front-wheel|drive/.test(s) && c === rgb('teal')) && t.some(([s, c]) => s === 'expensive' && c === rgb('gold')), `car-chain: ${JSON.stringify(t)}`);
  assert.ok(!t.some(([s]) => s === 'baby'), 'the crocodile tints are gone');
  for (const id of ['puzzle', 'machine', 'run', 'resolve', 'takeaway']) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.ok((await tints(page)).length <= 3, `${id}: at most three tinted pieces`);
  }
  await ctx.close();
});

test('confess, confess-why: the lesson owns up to the two readings the flipped boxes slipped in, and says when the answer still holds', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.match(await text(page, '#caption'), /I have to confess/);
  assert.match(await text(page, '#caption'), /“So it is heavy” and “so it is powerful” were never said/);
  assert.equal(await picks(page), 5, 'the car chain is still on screen');
  assert.ok(squash(await visible(page)).includes(squash('So: if a car is front-wheel drive, it is expensive.')));
  await goTo(page, await idx(page, 'confess-why'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.match(await text(page, '#caption'), /A medium car would break the chain/);
  const v = squash(await visible(page));
  assert.ok(v.includes(squash('holds only if every car is light or heavy, and low- or high-powered')), 'the condition is written');
  assert.ok(v.includes(squash('never said: not light = heavy, not low-powered = powerful')), 'the gray line stays');
  await ctx.close();
});

test('crocodiles, croc-done: the ordered chain stays on screen with its arrows, then ends as the theorem, babies cannot manage crocodiles', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'crocodiles'));
  await settle(page);
  await page.waitForTimeout(900);
  assert.equal(await picks(page), 3, 'the three boxes are still there');
  const row = await page.$$eval('[data-link]', (e) => e.map((x) => { const b = x.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y)]; }));
  assert.equal(new Set(row.map((r) => r[1])).size, 1, 'in one row, left to right');
  assert.ok(squash(await visible(page)).indexOf(squash('If you are illogical, you are despised.')) < squash(await visible(page)).indexOf(squash('If you are despised, you cannot manage a crocodile.')), 'in chain order');
  await goTo(page, await idx(page, 'croc-done'));
  await settle(page);
  await page.waitForTimeout(900);
  assert.equal(await picks(page), 1);
  assert.ok(squash(await visible(page)).includes(squash('If you are a baby, you cannot manage a crocodile.')));
  await ctx.close();
});

test('your turn: the tempting yes gets its own explanation and a red cross; the chain has five links and two flips', async () => {
  for (const [pick, re, cross] of [['yes', /no single belief links front-wheel drive to price/, 1], ['no', /Right\. Chain them, flipping two/, 0]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'your-turn'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
    assert.deepEqual(await page.$$eval('[data-opt]', (e) => e.map((x) => x.getAttribute('data-opt'))), ['yes', 'no']);
    assert.equal(await nextLocked(page), true);
    await page.click(`[data-opt="${pick}"]`);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
    await page.waitForTimeout(3500);
    assert.match(await text(page, '#caption'), re);
    const s = await strokes(page);
    assert.equal(s.filter((c) => /fc6255|252, 98, 85/i.test(c)).length >= 1, cross === 1, 'a red cross only for the wrong pick');
    assert.ok(s.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'the right box is blue');
    assert.equal(await picks(page), 5, 'five boxes');
    const v = await visible(page);
    assert.equal((v.match(/↺/g) || []).length, 2, 'two flips');
    assert.ok(squash(v).includes(squash('If a car grips the road well, it is not light, so it is heavy.')));
    assert.ok(squash(v).includes(squash('If a car has good brakes, it is not low-powered, so it is powerful.')));
    await ctx.close();
  }
});

test('driver: the beliefs and the car come before the question; the answers appear only in the your-turn step', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'driver'));
  await settle(page);
  await page.waitForTimeout(700);
  assert.ok(squash(await visible(page)).includes(squash('Every heavy car has good brakes.')));
  assert.match(await text(page, '#caption'), /front-wheel drive is a car whose engine turns its front wheels/);
  assert.equal(await nextLocked(page), false, 'nothing to answer yet');
  await ctx.close();
});

test('car chain: after the guess the chain stays, with its two flips, and its ends are joined: front-wheel drive, expensive', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'car-chain'));
  await settle(page);
  await page.waitForTimeout(900);
  assert.equal(await picks(page), 5);
  const v = await visible(page);
  assert.ok(squash(v).includes(squash('So: if a car is front-wheel drive, it is expensive.')));
  assert.equal((v.match(/↺/g) || []).length, 2, 'the two flips are still marked');
  await ctx.close();
});

test('takeaway: a step before the teaser lists on screen what to keep', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids.indexOf('takeaway'), ids.indexOf('teaser') - 1, 'the takeaway comes right before the teaser');
  await goTo(page, await idx(page, 'takeaway'));
  await settle(page);
  await page.waitForTimeout(900);
  const v = squash(await visible(page));
  for (const s of ['A direct proof is a chain of if-thens in which each then-part is the next if-part.', 'first if-part', 'last then-part',
    'A theorem is a statement shown true by deduction, starting from statements we already accept.']) assert.ok(v.includes(squash(s)), s);
  for (const k of ['1', '2', '3', '4']) assert.ok((await hudText(page)).includes(k), `line ${k} is numbered`);
  await ctx.close();
});

test('directions name what to tap, never just "tap your answer"', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => window.LESSON.beats.filter((b) => b.id !== 'quote').map((b) => [b.id, b.guide.learn, b.guide.teach]));
  for (const [id, learn, teach] of g) for (const s of [learn, teach]) assert.doesNotMatch(s, /tap your answer|tap it\b/i, id);
  const want = { 'sure-guess': /two boxes/, 'missing': /three boxes/, 'order': /Tap the boxes in chain order/, 'flip-idea': /three boxes/, 'your-turn': /Tap the yes box or the no box/ };
  for (const [id, re] of Object.entries(want)) assert.match(g.find((x) => x[0] === id)[1], re, id);
  await ctx.close();
});

test('resolve: the machine again, with a to g and the word theorem', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(900);
  const v = await visible(page);
  assert.ok(v.includes('theorem') && v.includes('barrow') && v.includes('his face') && v.includes('the proof'));
  assert.ok(squash(v).includes('a→b,b→c,…,f→g'), 'the premises are written as in the earlier steps, not run together');
  assert.ok(v.includes('a') && !/a → b → c/.test(v));
  assert.ok(squash(v).includes('a→g'), 'the theorem a to g stands next to the stamp');
  await ctx.close();
});

// ---- teaching mode on a 360 x 740 phone: type is scaled up, so nothing may run off the screen or sit on top of the answers
const rects = (page, sel) => page.$$eval(sel, (e) => e.map((x) => { const b = x.getBoundingClientRect(); return { id: x.getAttribute('data-link') || x.getAttribute('data-opt'), x: b.x, y: b.y, w: b.width, h: b.height }; }));
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
async function noOverlap(page, what) {
  const boxes = await rects(page, '[data-link]'), opts = await rects(page, '[data-opt]');
  for (const b of boxes) for (const o of opts) assert.ok(!hit(b, o), `${what}: chain box ${b.id} overlaps answer ${o.id}`);
}
async function inside(page, what) {
  const vh = await page.evaluate(() => window.innerHeight);
  for (const b of await rects(page, '[data-link]')) assert.ok(b.y >= 0 && b.y + b.h <= vh, `${what}: box ${b.id} is cut off (${Math.round(b.y)}..${Math.round(b.y + b.h)} of ${vh})`);
}
test('teaching mode, 360 x 740: the six links all fit on the screen', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'links'));
  await settle(page);
  await page.waitForTimeout(700);
  assert.equal(await picks(page), 6);
  await inside(page, 'links');
  await ctx.close();
});
test('teaching mode, 360 x 740: the eclipse proof and the three answers never overlap, before and after the answer', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'missing'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  await page.waitForTimeout(500);
  await noOverlap(page, 'asking');
  await page.click('[data-opt="m1"]');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(1800);
  await noOverlap(page, 'revealed');
  await ctx.close();
});
test('teaching mode, 360 x 740: the crocodile chain and its three relatives never overlap, before and after the answer', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'flip-idea'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  await page.waitForTimeout(500);
  await noOverlap(page, 'asking');
  await inside(page, 'asking');
  await page.click('[data-opt="cp"]');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(1200);
  await noOverlap(page, 'revealed');
  await ctx.close();
});
test('teaching mode, 360 x 740: the driver chain stays above the two answers after the reveal', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'your-turn'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  await page.click('[data-opt="no"]');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(3800);
  assert.equal(await picks(page), 5);
  await noOverlap(page, 'your-turn');
  await inside(page, 'your-turn');
  await ctx.close();
});
test('teaching mode, 360 x 740: in the last picture nothing sits inside the theorem stamp', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(900);
  const labs = await page.$$eval('#labels .lbl', (e) => e.filter((l) => getComputedStyle(l).opacity !== '0').map((l) => { const b = l.getBoundingClientRect(); return { t: l.textContent.trim(), x: b.x, y: b.y, w: b.width, h: b.height }; }));
  const stamp = labs.find((l) => l.t === 'theorem');
  assert.ok(stamp, 'the stamp is shown');
  for (const l of labs) if (l !== stamp) assert.ok(!hit(l, stamp), `"${l.t}" overlaps the stamp`);
  const row1 = labs.filter((l) => ['b,', 'b', 'c,', '…,', 'f'].includes(l.t));
  assert.ok(row1.length >= 4, 'the row of letters is shown');
  assert.equal(new Set(row1.map((l) => Math.round(l.y))).size, 1, 'the row of letters is on one line');
  await ctx.close();
});

test('teaching mode, 360 x 740: in the Dallas ordering the loose statements never sit on the four places; the places are numbered', async () => {
  for (const mode of ['teach', 'learn']) {
    const { ctx, page } = await open(PHONE, `?mode=${mode}`);
    await goTo(page, await idx(page, 'order'));
    await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
    await page.waitForTimeout(900);
    const boxes = await rects(page, '[data-link]');
    const slots = await page.$$eval('#stage path[stroke-dasharray]', (e) => e.map((x) => { const b = x.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }));
    assert.equal(boxes.length, 4);
    assert.ok(slots.length >= 4, 'four dashed places');
    for (const b of boxes) for (const sl of slots) assert.ok(!hit(b, sl), `${mode}: loose statement ${b.id} sits on a dashed place`);
    await inside(page, `${mode} order`);
    await ctx.close();
  }
});
test('eclipse on a phone: the link that rests on the cricket fact is on screen', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'cricket'));
  await settle(page);
  await page.waitForTimeout(900);
  const v = squash(await visible(page));
  assert.ok(v.includes(squash('If crickets start chirping, the chirps give the temperature.')));
  assert.ok(v.includes(squash('so you can find the temperature without a thermometer')));
  await ctx.close();
});
