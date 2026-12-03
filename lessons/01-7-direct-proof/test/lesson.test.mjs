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
const IDS = ['quote', 'machine', 'run', 'sure-guess', 'links', 'letters', 'theorem', 'missing', 'order', 'confess', 'crocodiles', 'your-turn', 'resolve', 'teaser'];
const DALLAS = ['q2', 'q1', 'q4', 'q3'];
const DALLAS_WRONG = ['q1', 'q2', 'q4', 'q3'];
// the right answers, and the wrong ones of each guess beat
const RIGHT = { 'sure-guess': 'links', 'missing': 'm1', 'order': DALLAS, 'your-turn': 'no' };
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
      assert.ok(b.g.learn.length <= 135, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote', 'the quote is the first beat');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const bad = /jacobs|harold|exercise \d/i;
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
  assert.doesNotMatch(src, /jacobs|harold/i, 'code and comments never name the author');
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
  const cases = [['sure-guess', 'tests'], ['missing', 'm2'], ['missing', 'm3'], ['order', DALLAS_WRONG], ['your-turn', 'yes']];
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

test('the machine: seven stations in a row on a laptop, six arrows, the labels in order; three rows on a phone', async () => {
  for (const [vp, rows] of [[LAPTOP, 1], [PHONE, 3]]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'machine'));
    await settle(page);
    await page.waitForTimeout(500);
    const labs = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => { const b = l.getBoundingClientRect(); return [l.textContent.trim(), Math.round(b.x), Math.round(b.y)]; }).filter((l) => ['barrow', 'pulley', 'bear', 'toy bird', 'love-bird', 'fan', 'his face'].includes(l[0])));
    assert.deepEqual(labs.map((l) => l[0]).sort(), ['barrow', 'bear', 'fan', 'his face', 'love-bird', 'pulley', 'toy bird']);
    assert.equal(new Set(labs.map((l) => l[2])).size, rows, `${rows} row(s) at ${vp.width}`);
    await ctx.close();
  }
});

test('the run: the toy bird asks Do you love me? and the breeze lines are white, never the truth blue', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'run'));
  await settle(page);
  await page.waitForTimeout(600);
  assert.ok((await visible(page)).includes('Do you love me?'));
  const st = await strokes(page);
  assert.ok(!st.some((c) => /58c4dd|88, 196, 221/i.test(c)), 'blue is kept for the revealed right answer, so the breeze is not blue');
  assert.ok(st.some((c) => /^(#ffffff|#fff|rgb\(255, 255, 255\))$/i.test(c)), 'the breeze is drawn in white');
  await ctx.close();
});

test('sure guess: the right box is framed blue next to the yellow pick; the wrong pick says testing is not proof; ticks appear', async () => {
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
  assert.match(await text(page, '#caption'), /Testing many times makes the breeze likely, not sure/);
  const ticks = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => l.textContent.trim() === '✓').length);
  assert.equal(ticks, 7, 'one tick over each of the seven parts');
  await ctx.close();
});

test('links: six if-thens, each conclusion the next hypothesis, a teal and g gold', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'links'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await picks(page), 6, 'six boxes');
  const t = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent.replace(/\s+/g, ' ').trim()).filter((s) => /^If /.test(s)));
  assert.equal(t.length, 6);
  const parts = t.map((s) => s.replace(/^If /, '').replace(/\.$/, '').split(/, (?=the )/));
  for (let i = 0; i < 5; i++) assert.equal(parts[i][1], parts[i + 1][0], `link ${i + 1} ends where link ${i + 2} starts`);
  const cols = await colored(page);
  assert.ok(cols.some(([s, c]) => s === 'the man pushes the wheelbarrow' || (s === 'wheelbarrow' && c === rgb('teal'))), 'the first hypothesis is teal');
  assert.ok(cols.some(([s, c]) => s === 'face' && c === rgb('gold')), 'the last conclusion is gold');
  await ctx.close();
});

test('letters: the six links become a to g, then one box that says the man pushes and the fan blows', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'letters'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.equal(await picks(page), 1, 'one box is left');
  const v = squash(await visible(page));
  assert.ok(v.includes(squash('If the man pushes the wheelbarrow, the fan blows a breeze on his face.')));
  assert.ok(!v.includes('thepulleyturns'), 'the middle links are gone');
  await ctx.close();
});

test('theorem: six premises, the conclusion a to g, a theorem, a direct proof', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'theorem'));
  await settle(page);
  await page.waitForTimeout(500);
  const v = await visible(page);
  for (const s of ['six premises', 'the conclusion', 'a theorem', 'direct proof']) assert.ok(v.includes(s), s);
  assert.ok(squash(v).includes(squash('a → b, b → c, c → d, d → e, e → f, f → g')));
  await ctx.close();
});

test('missing: five links with one dashed gap; the right statement fills it in blue; a true but unconnected one is explained', async () => {
  for (const [pick, re] of [['m1', /it hooks onto both neighbors/], ['m2', /True or not, it doesn’t connect/], ['m3', /True or not, it doesn’t connect/]]) {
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

test('order: Continue stays locked until all four are tapped; the right order collapses to the Dallas theorem', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'order'));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 25000 });
  for (let k = 0; k < 4; k++) {
    assert.equal(await nextLocked(page), true, `locked after ${k} taps`);
    await page.click(`[data-link="${DALLAS[k]}"]`);
    await page.waitForTimeout(500);
  }
  assert.equal(await nextLocked(page), false);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(2200);
  assert.match(await text(page, '#caption'), /Dallas, plane, airport, cabs, taxis/);
  assert.ok(squash(await visible(page)).includes(squash('If you go to Dallas, you see rows of yellow taxis.')));
  await ctx.close();
});

test('order: a wrong order shows the right one in blue and says where to start', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'order', DALLAS_WRONG);
  await page.waitForTimeout(1500);
  assert.match(await text(page, '#caption'), /hypothesis appears nowhere else: Dallas/);
  const v = squash(await visible(page));
  assert.ok(v.includes(squash('Dallas → plane → airport → cabs → taxis')), 'the right order is written out, short');
  assert.ok((await strokes(page)).some((c) => /ffff00|255, 255, 0/i.test(c)), 'the learner order stays yellow');
  await ctx.close();
});

test('confess: the scrambled sentences are on screen, with the theorem', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'confess'));
  await settle(page);
  await page.waitForTimeout(900);
  const v = squash(await visible(page));
  for (const s of ['Babies are illogical.', 'Nobody is despised who can manage a crocodile.', 'Illogical persons are despised.', 'Babies cannot manage crocodiles.']) assert.ok(v.includes(squash(s)), s);
  await ctx.close();
});

test('crocodiles: the chain ends as the theorem, babies cannot manage crocodiles', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'crocodiles'));
  await settle(page);
  await page.waitForTimeout(700);
  assert.equal(await picks(page), 1);
  assert.ok(squash(await visible(page)).includes(squash('If you are a baby, you cannot manage a crocodile.')));
  await ctx.close();
});

test('your turn: the tempting yes gets its own explanation and a red cross; the chain has five links and two flips', async () => {
  for (const [pick, re, cross] of [['yes', /Tempting: no belief joins drive to price/, 1], ['no', /Right\. Chain them, flipping two/, 0]]) {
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

test('resolve: the machine again, with a to g and the word theorem', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(900);
  const v = await visible(page);
  assert.ok(v.includes('theorem') && v.includes('barrow') && v.includes('his face') && v.includes('the proof'));
  assert.ok(squash(v).includes('a→b→c→d→e→f→g'));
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
  const row1 = labs.filter((l) => ['b', 'c', 'd', 'e', 'f'].includes(l.t));
  assert.equal(new Set(row1.map((l) => Math.round(l.y))).size, 1, 'the row of letters is on one line');
  await ctx.close();
});
