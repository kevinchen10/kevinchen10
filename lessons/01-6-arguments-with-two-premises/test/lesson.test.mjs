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
const tmp = join(mkdtempSync(join(tmpdir(), 'two-premises-')), '01-6-arguments-with-two-premises'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const IDS = ['quote', 'garden', 'ground', 'lily-argument', 'link', 'third', 'follows-guess', 'circles', 'combine', 'drop-middle', 'try-break', 'premises', 'letters', 'syllogism', 'chain-rule',
  'map', 'whangamata', 'confess', 'still-valid', 'true-premises', 'who', 'who-guess', 'who-need', 'who-idea', 'who-swap', 'who-flip', 'who-contra', 'who-chain', 'spaulding', 'your-turn', 'spaulding-circles',
  'bread', 'breadcrumbs', 'bread-ifs', 'bread-rewrite', 'resolve', 'takeaway', 'teaser'];
// the right answers, and one wrong set per guess beat
const RIGHT = {
  'follows-guess': 'must',
  'who-guess': 'flip',
  'who-idea': 'contra',
  'your-turn': 'o3',
  breadcrumbs: 'two-meanings',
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

const squash = (t) => String(t).replace(/\s+/g, '');
const rgb = (c) => ({ teal: 'rgb(92, 208, 179)', gold: 'rgb(240, 172, 95)', yellow: 'rgb(255, 255, 0)', blue: 'rgb(88, 196, 221)', pink: 'rgb(238, 143, 198)' }[c] || c);


test('the lesson is named Arguments with Two Premises and starts with a mathematician’s quote', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Arguments with Two Premises');
  assert.equal(await page.title(), 'Arguments with Two Premises');
  assert.deepEqual(await page.evaluate(() => window.LESSON.beats.map((b) => b.id)), IDS);
  await page.waitForTimeout(6000);
  const t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /long chains of simple/);
  assert.match(t, /Descartes/);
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
  assert.equal(beats[0].id, 'quote');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const bad = /\x6aacobs|\x68arold|exercise \d/i;
  for (const mode of ['learn', 'teach']) {
    const p = await open(LAPTOP, `?mode=${mode}`);
    const n = await p.page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(p.page, i); await settle(p.page); await p.page.waitForTimeout(100);
      assert.doesNotMatch(await p.page.evaluate(() => document.body.innerText), bad, `beat ${i} in ${mode} mode`);
    }
    const all = await p.page.evaluate(() => window.LESSON.beats.flatMap((b) => Object.values(b.guide)).concat(document.title));
    for (const s of all) assert.doesNotMatch(String(s), bad);
    await p.ctx.close();
  }
  const src = ['lesson.js', 'figures.js', 'guide.js'].map((f) => readFileSync(join(here, 'src', f), 'utf8')).join('') + readFileSync(join(here, 'lesson.config.json'), 'utf8');
  assert.doesNotMatch(src, /\x6aacobs|\x68arold/i);
});

test('teaching mode never shows a subtitle, and every beat shows a one-line direction', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    await settle(page);
    assert.equal(await page.evaluate(() => document.getElementById('caption').textContent.trim()), '', `beat ${i} shows subtitle text in teaching mode`);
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
      assert.ok((await captionLines(page)) <= limit, `${id} at ${vp.width}: ${await captionLines(page)} lines before`);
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

test('every after-reveal caption fits for each kind of wrong answer', async () => {
  const cases = [['follows-guess', 'not-necessarily'], ['who-guess', 'none'], ['who-idea', 'converse'], ['who-idea', 'inverse'], ['your-turn', 'o1'], ['your-turn', 'o2'], ['breadcrumbs', 'false-premise'], ['breadcrumbs', 'valid-true']];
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

test('the Lily: a is teal, b is gold, c is pink in both premises, and the gold phrase is in both', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'lily-argument'));
  await settle(page);
  await page.waitForTimeout(1500);
  const cols = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  assert.equal(cols.filter((c) => c[0] === 'asleep' && c[1] === rgb('gold')).length, 2, 'the word asleep is gold in both premises');
  assert.ok(cols.some((c) => c[0] === 'soft' && c[1] === rgb('teal')));
  assert.ok(cols.some((c) => c[0] === 'talk.' || c[0] === 'talk') && cols.some((c) => c[1] === rgb('pink')));
  await ctx.close();
});

test('follows guess: a wrong pick keeps its yellow frame beside the blue truth and gets no red mark', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'follows-guess', 'not-necessarily');
  const s = await strokes(page);
  assert.ok(s.some((c) => /ffff00/i.test(c)) && s.some((c) => /58c4dd/i.test(c)));
  assert.ok(!s.some((c) => /83c167|fc6255/i.test(c)));
  assert.match(await text(page, '#caption'), /It feels like a leap, but it’s forced/);
  await ctx.close();
});

// the colored circles on the stage, by stroke color
const circlesOf = (page, min = 60) => page.evaluate((m) => [...document.querySelectorAll('#stage path')].map((p) => ({ s: (p.getAttribute('stroke') || '').toLowerCase(), b: p.getBoundingClientRect().toJSON() })).filter((o) => o.b.width > m && Math.abs(o.b.width - o.b.height) < 4 && /f0ac5f|5cd0b3|ee8fc6/.test(o.s)), min);
const insideBox = (t, p) => t.x > p.x && t.right < p.right && t.y > p.y && t.bottom < p.bottom;

test('circles, combine, drop-middle: two diagrams, then one gold circle between teal and pink, then teal inside pink with the gold circle gone', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'circles'));
  await settle(page);
  await page.waitForTimeout(500);
  let circ = await circlesOf(page, 20); // the small gold circle in the right-hand diagram is about 40 px wide
  let by = (c) => circ.filter((o) => o.s === c);
  assert.equal(by('#f0ac5f').length, 2, 'two gold circles, one in each diagram');
  await goTo(page, await idx(page, 'combine'));
  await settle(page);
  await page.waitForTimeout(500);
  circ = await circlesOf(page);
  assert.equal(by('#f0ac5f').length, 1, 'the two gold circles became one');
  assert.ok(insideBox(by('#5cd0b3')[0].b, by('#f0ac5f')[0].b) && insideBox(by('#f0ac5f')[0].b, by('#ee8fc6')[0].b), 'teal inside gold inside pink');
  await goTo(page, await idx(page, 'drop-middle'));
  await settle(page);
  await page.waitForTimeout(500);
  circ = await circlesOf(page);
  assert.equal(by('#f0ac5f').length, 0, 'no gold circle left');
  assert.equal(by('#ee8fc6').length, 1); assert.equal(by('#5cd0b3').length, 1);
  assert.ok(insideBox(by('#5cd0b3')[0].b, by('#ee8fc6')[0].b), 'teal sits inside pink');
  assert.ok(squash(await page.evaluate(() => document.body.innerText)).includes(squash('So: if the bed is too soft, the flowers don’t talk.')), 'the third if-then is written under the premises');
  await ctx.close();
});

test('syllogism: premise, premise, conclusion, then a → b, b → c, a → c and the word', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'syllogism'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes('syllogism') && t.includes('conclusion'));
  assert.equal((await hudText(page)).filter((x) => x === 'premise').length, 2);
  assert.ok(t.includes(squash('a → b')) && t.includes(squash('b → c')) && t.includes(squash('a → c')));
  await ctx.close();
});

test('try-break: the white dot pulls teal, teal pushes gold, gold stops at pink’s edge, and teal never leaves pink', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'try-break'));
    await page.waitForFunction(() => document.body.dataset.mode === 'exploring', null, { timeout: 25000 });
    assert.equal(await nextLocked(page), true, 'Continue starts locked');
    let circ = await circlesOf(page, 20);
    const by = (c) => circ.filter((o) => o.s === c);
    assert.equal(by('#f0ac5f').length, 1, 'the gold circle is back');
    assert.ok(insideBox(by('#5cd0b3')[0].b, by('#f0ac5f')[0].b) && insideBox(by('#f0ac5f')[0].b, by('#ee8fc6')[0].b), 'teal inside gold inside pink');
    // a pull that does not reach the wall leaves Continue locked
    const h = await page.locator('[data-drag="pt"]').first().boundingBox();
    const x0 = h.x + h.width / 2, y0 = h.y + h.height / 2;
    await page.mouse.move(x0, y0); await page.mouse.down();
    await page.mouse.move(x0 + 6, y0 - 4, { steps: 3 }); await page.mouse.up();
    await page.waitForTimeout(200);
    assert.equal(await nextLocked(page), true, 'a small move does not open Continue');
    // a long pull up and to the right: the dot stops short, gold sits against pink's edge, teal is still inside pink
    await page.mouse.move(x0 + 6, y0 - 4); await page.mouse.down();
    await page.mouse.move(x0 + vp.width * 0.6, y0 - vp.height * 0.6, { steps: 10 }); await page.mouse.up();
    await page.waitForTimeout(300);
    circ = await circlesOf(page, 20);
    const t = by('#5cd0b3')[0].b, g = by('#f0ac5f')[0].b, pk = by('#ee8fc6')[0].b;
    assert.ok(insideBox(t, g), 'teal stays inside gold');
    assert.ok(g.right <= pk.right + 2 && g.y >= pk.y - 2, 'gold stays inside pink');
    assert.ok(pk.right - g.right < 30 || g.y - pk.y < 30, 'gold was pushed against pink’s edge');
    assert.ok(squash(await page.evaluate(() => document.body.innerText)).includes(squash('teal inside pink: yes')));
    assert.equal(await nextLocked(page), false, 'Continue opens once gold has met pink’s edge');
    assert.match(await text(page, '#caption'), /Gold hits pink’s edge and stops/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('letters: the conclusion a → c is built from the premises, and the b of each premise is ringed', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'letters'));
  await settle(page);
  await page.waitForTimeout(3500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('a → b')) && t.includes(squash('b → c')) && t.includes(squash('a → c')), 'all three lines in letters');
  assert.ok(!t.includes(squash('If the bed is too soft')), 'the sentences gave way to the letters');
  await goTo(page, await idx(page, 'chain-rule'));
  await settle(page);
  await page.waitForTimeout(1500);
  // the two rings sit on the b glyphs: the end of the first line and the start of the second
  const rb = await page.evaluate(() => {
    const rings = [...document.querySelectorAll('#stage path')].filter((p) => (p.getAttribute('stroke') || '').toLowerCase() === '#888888').map((p) => p.getBoundingClientRect());
    const bs = [...document.querySelectorAll('#labels .katex-html')].flatMap((k) => [...k.querySelectorAll('span')].filter((sp) => sp.children.length === 0 && sp.textContent === 'b')).map((sp) => sp.getBoundingClientRect());
    return { rings: rings.map((r) => [r.x + r.width / 2, r.y + r.height / 2]), bs: bs.map((r) => [r.x + r.width / 2, r.y + r.height / 2]) };
  });
  assert.equal(rb.rings.length, 2, 'two rings');
  assert.equal(rb.bs.length, 2, 'two b glyphs');
  for (const [x, y] of rb.bs) assert.ok(rb.rings.some(([u, v]) => Math.hypot(u - x, v - y) < 10), `a ring sits on the b at ${x}, ${y}: ${JSON.stringify(rb.rings)}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the map argument: Whangamata teal, Auckland gold, New Zealand pink; the confession moves Whangamata out of Auckland but inside New Zealand', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'still-valid'));
  await settle(page);
  await page.waitForTimeout(500);
  const o = await page.evaluate(() => Object.fromEntries([['#5cd0b3', 'wh'], ['#f0ac5f', 'auck'], ['#ee8fc6', 'nz']].map(([c, k]) => {
    const p = [...document.querySelectorAll('#stage path')].find((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && e.getBoundingClientRect().width > 40);
    const b = p.getBoundingClientRect(); return [k, [b.x, b.y, b.right, b.bottom]];
  })));
  const inside = (i, j) => i[0] > j[0] && i[2] < j[2] && i[1] > j[1] && i[3] < j[3];
  assert.ok(inside(o.wh, o.nz), 'Whangamata is inside New Zealand');
  assert.ok(o.wh[0] > o.auck[2] - 20, 'Whangamata sits beside, not inside, Auckland');
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes('valid'));
  const lamps = await page.evaluate(() => [...document.querySelectorAll('#stage circle')].map((c) => [c.getAttribute('fill'), c.getAttribute('stroke')]));
  assert.equal(lamps.length, 3);
  assert.equal(lamps.filter(([, s]) => s === '#888888').length, 1, 'one false lamp');
  assert.equal(lamps.filter(([, s]) => s === '#ffffff').length, 2, 'two true lamps');
  assert.match(await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'confess').guide.learn), /I have to confess/);
  assert.ok((await hudText(page)).some((x) => /^New\u00a0Zealand$/.test(x)), 'New Zealand stays on one line in the conclusion');
  await ctx.close();
});

test('Who’s Who: the second premise is swapped, then denied into its contrapositive, and the conclusion writes on under the dimmed premises', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'who-guess', 'none');
  assert.match(await text(page, '#caption'), /There is one\. As written/);
  await goTo(page, await idx(page, 'who-swap'));
  await settle(page);
  await page.waitForTimeout(500);
  assert.ok(squash(await page.evaluate(() => document.body.innerText)).includes(squash('If you don’t know what’s what, then you’re not sure of where’s where.')), 'the halves are swapped first');
  await goTo(page, await idx(page, 'who-flip'));
  await settle(page);
  await page.waitForTimeout(500);
  const flipped = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(flipped.includes(squash('If you know what’s what, then you’re sure of where’s where.')));
  assert.ok(!flipped.includes(squash('don’t know what’s what, then')), 'the swapped sentence with its nots is gone');
  await goTo(page, await idx(page, 'who-chain'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('So: if your name is in Who’s Who, you’re sure of where’s where.')));
  assert.ok(t.includes(squash('If your name is in Who’s Who, then you know what’s what.')) && t.includes(squash('If you know what’s what, then you’re sure of where’s where.')), 'the two premises stay above the conclusion');
  await ctx.close();
});

test('one color per phrase: only the shared words are in color, so "you" and "Captain Spaulding" stay white in every premise', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const cols = async (id) => {
    await goTo(page, await idx(page, id));
    await settle(page);
    await page.waitForTimeout(1500);
    return page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((l) => [l.textContent.trim(), getComputedStyle(l).color]));
  };
  const who = await cols('who');
  const colored = (c) => [rgb('teal'), rgb('gold'), rgb('pink')].includes(c[1]);
  assert.ok(!who.some((c) => c[0] === 'you' && colored(c)), `"you" is white in both Who’s Who premises: ${JSON.stringify(who.filter((c) => c[0] === 'you'))}`);
  assert.equal(who.filter((c) => c[0] === 'know' && c[1] === rgb('gold')).length, 2, 'know what’s what is gold in both');
  const sp = await cols('spaulding');
  assert.ok(sp.filter((c) => /^(Captain|Spaulding)$/.test(c[0])).every((c) => !colored(c)), 'Captain Spaulding is white in both premises');
  assert.equal(sp.filter((c) => c[0] === 'he' && colored(c)).length, 0, '"he" is white');
  assert.equal(sp.filter((c) => /^can’t$/.test(c[0]) && c[1] === rgb('pink')).length, 2, 'can’t play cards is pink in both');
  await ctx.close();
});

test('still valid: the word "valid" and the key under it have room between them', async () => {
  for (const [vp, q] of [[LAPTOP, '?mode=learn'], [LAPTOP, '?mode=teach'], [PHONE, '?mode=learn'], [PHONE, '?mode=teach']]) {
    const { ctx, page } = await open(vp, q);
    await goTo(page, await idx(page, 'still-valid'));
    await settle(page);
    await page.waitForTimeout(1500);
    const g = await page.evaluate(() => {
      const box = (re) => { const l = [...document.querySelectorAll('#labels .lbl')].find((e) => re.test(e.textContent.trim())); const b = l.getBoundingClientRect(); return [b.top, b.bottom]; };
      return { valid: box(/^valid$/), key: box(/false/) };
    });
    // the boxes include line spacing, so the ink gap is larger than this
    assert.ok(g.key[0] - g.valid[1] >= 4, `${vp.width} ${q}: valid ${g.valid}, key ${g.key}`);
    await ctx.close();
  }
});

test('your turn: the tempting wrong answer gets its own explanation and a red cross; the circles show both pictures', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page } = await open(vp, '?mode=learn');
    await guess(page, 'your-turn', 'o1');
    const cap = await text(page, '#caption');
    assert.match(cap, /Tempting after Who’s Who/);
    assert.match(cap, /no rewrite makes them chain/);
    await page.waitForTimeout(1500);
    const s = await strokes(page);
    assert.equal(s.filter((c) => /fc6255/i.test(c)).length, 1, 'one red cross beside the wrong pick');
    assert.equal(s.filter((c) => /83c167/i.test(c)).length, 0);
    assert.ok(s.some((c) => /ffff00/i.test(c)) && s.some((c) => /58c4dd/i.test(c)));
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'your-turn', 'o2');
  assert.match(await text(page, '#caption'), /That reads a link that isn’t there/);
  await ctx.close();
  const r = await open(LAPTOP, '?mode=learn');
  await guess(r.page, 'your-turn', 'o3');
  assert.match(await text(r.page, '#caption'), /^Right\. .*no “not” to flip/);
  await r.page.waitForTimeout(500);
  assert.equal((await strokes(r.page)).filter((c) => /83c167/i.test(c)).length, 1, 'one green check');
  // the next step draws the circles: jungle (teal) and cheetahs (gold) inside can't play cards (pink)
  await goTo(r.page, await idx(r.page, 'spaulding-circles'));
  await settle(r.page);
  await r.page.waitForTimeout(500);
  const circ = await circlesOf(r.page);
  const by = (c) => circ.filter((o) => o.s === c);
  assert.equal(by('#ee8fc6').length, 1); assert.equal(by('#5cd0b3').length, 1); assert.equal(by('#f0ac5f').length, 1);
  assert.ok(insideBox(by('#5cd0b3')[0].b, by('#ee8fc6')[0].b) && insideBox(by('#f0ac5f')[0].b, by('#ee8fc6')[0].b), 'both inside can’t play cards');
  await r.ctx.close();
});

test('breadcrumbs: the right answer is "nothing" means two things; each pick gets its own feedback; the premises are rewritten with the middle terms unmatched', async () => {
  let { ctx, page } = await open(LAPTOP, '?mode=learn');
  assert.deepEqual(RIGHT.breadcrumbs, 'two-meanings');
  await guess(page, 'breadcrumbs', 'valid-true');
  assert.match(await text(page, '#caption'), /^It isn’t valid/);
  await ctx.close();
  const fp = await open(LAPTOP, '?mode=learn');
  await guess(fp.page, 'breadcrumbs', 'false-premise');
  assert.match(await text(fp.page, '#caption'), /Both premises are believable/);
  await fp.ctx.close();
  const r = await open(LAPTOP, '?mode=learn');
  await guess(r.page, 'breadcrumbs', 'two-meanings');
  assert.match(await text(r.page, '#caption'), /“not one food”/);
  await r.ctx.close();
  ({ ctx, page } = await open(LAPTOP, '?mode=learn'));
  await goTo(page, await idx(page, 'bread-ifs'));
  await settle(page);
  await page.waitForTimeout(500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes(squash('If you have breadcrumbs, you’re better off than with an empty plate.')));
  assert.ok(t.includes(squash('If a food is better than a really good steak, it doesn’t exist.')));
  await ctx.close();
});

test('the hook comes back: the garden at the start, the Lily’s argument and valid at the end', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'resolve'));
  await settle(page);
  await page.waitForTimeout(2500);
  const t = squash(await page.evaluate(() => document.body.innerText));
  assert.ok(t.includes('valid') && t.includes(squash('soft bed')) && t.includes(squash('hard bed')) && t.includes(squash('a → b, b → c, so a → c')));
  await ctx.close();
});

test('the teaser names the next lesson in teaching mode only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=teach');
  await goTo(page, await idx(page, 'teaser'));
  await settle(page);
  assert.match(await text(page, '#direction'), /Next: Direct Proof\./);
  const learn = await open(LAPTOP, '?mode=learn');
  await goTo(learn.page, await idx(learn.page, 'teaser'));
  await settle(learn.page);
  assert.doesNotMatch(await learn.page.evaluate(() => document.body.innerText), /Direct Proof/);
  await learn.ctx.close();
  await ctx.close();
});

test('a resize and a mode switch keep the picture (replay is exact)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await guess(page, 'your-turn', 'o1');
  await page.waitForTimeout(3500);
  const before = (await hudText(page)).sort().join('|');
  await page.setViewportSize({ width: 1280, height: 630 });
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 25000 });
  await page.waitForTimeout(1500);
  assert.equal((await hudText(page)).sort().join('|'), before);
  assert.deepEqual(errors, []);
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
  for (const s0 of ['An argument’s premises are the sentences it starts from', 'a → b, b → c, so a → c is a syllogism', 'Two premises chain when the conclusion of one is the hypothesis of the other',
    'Valid means: if the premises are true, the conclusion must be.', 'A contrapositive can make two premises chain']) assert.ok(t.includes(squash(s0)), `the takeaway says "${s0}"`);
  for (const k of ['1', '2', '3', '4']) assert.ok((await hudText(page)).includes(k), `row ${k} is numbered`);
  await ctx.close();
});

test('first-timer order: every sentence and picture is shown, and every word named, before a step asks about it', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('garden', 'ground'); before('lily-argument', 'link'); before('third', 'follows-guess'); before('circles', 'combine'); before('combine', 'drop-middle');
  before('premises', 'syllogism'); before('letters', 'syllogism'); before('drop-middle', 'try-break'); before('chain-rule', 'map'); before('map', 'whangamata'); before('confess', 'still-valid');
  before('who', 'who-guess'); before('who-guess', 'who-need'); before('who-need', 'who-idea'); before('who-idea', 'who-swap'); before('who-guess', 'who-swap'); before('who-swap', 'who-flip'); before('who-flip', 'who-contra'); before('who-contra', 'who-chain'); before('spaulding', 'your-turn'); before('your-turn', 'spaulding-circles'); before('bread', 'breadcrumbs'); before('breadcrumbs', 'bread-ifs'); before('bread-ifs', 'bread-rewrite');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  // each new word is set in italics (*word*) where it first appears
  const defined = { premises: ['argument', 'premises', 'conclusion'], syllogism: ['syllogism'], 'chain-rule': ['chain'], 'still-valid': ['valid', 'form'], who: ['Who’s Who'], 'who-contra': ['contrapositive'] };
  for (const [id, words] of Object.entries(defined)) for (const w of words) assert.ok(g[id].learn.includes(`*${w}*`), `${id} defines ${w}`);
  // guess directions name the boxes or the cards, and the check arrow
  for (const id of ['follows-guess', 'who-guess', 'who-idea', 'your-turn', 'breadcrumbs']) assert.match(g[id].learn, /Tap one of the (two|three) boxes below, then the arrow at right \(check\)\./, id);
  // why Who's Who chains after a rewrite: its second premise ends in "don't" know what's what
  assert.match(g['who-need'].learn, /don’t\*? know what’s what/);
  assert.match(g['try-break'].learn, /Drag the white dot in teal/);
  for (const id of ['follows-guess', 'try-break', 'who-guess', 'who-idea', 'your-turn', 'breadcrumbs']) assert.match(g[id].teach, /^(Your turn: )?(tap|drag) (a|one|each|the box|the white dot|yes or no)/i, `${id} teach direction names the action and the object`);
  for (const b of Object.values(g)) assert.doesNotMatch(b.learn || '', /tap your answer/i);
  await ctx.close();
});
