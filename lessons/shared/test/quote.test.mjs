import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, root, pageUrl, noHScroll } from './helpers.mjs';

const dir = join(root, 'test/fixture-quote');
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const LAPTOP = { width: 1093, height: 530 };
const build = (d) => execFileSync('node', [join(root, 'build.mjs'), d], { stdio: 'pipe' });
let browser;
before(async () => { build(dir); browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function open(vp, mode) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pageUrl(`test/fixture-quote/index.html?mode=${mode}`));
  await page.waitForFunction(() => window.player && window.LESSON);
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 15000 });
  return { ctx, page, errors };
}
// every quote label: inside the screen, not clipped, clear of the two side zones
const boxes = (page) => page.evaluate(() => {
  const zones = [...document.querySelectorAll('.zone')].map((e) => e.getBoundingClientRect());
  return [...document.querySelectorAll('#labels .lbl')].map((l) => {
    const r = l.getBoundingClientRect();
    return {
      text: l.textContent.trim(), left: r.left, right: r.right, top: r.top, bottom: r.bottom,
      clipped: l.scrollWidth > l.clientWidth + 1, italic: getComputedStyle(l).fontStyle, size: parseFloat(getComputedStyle(l).fontSize),
      underZone: zones.some((z) => r.left < z.right && r.right > z.left && r.top < z.bottom && r.bottom > z.top),
    };
  });
});

for (const [vp, label] of [[PHONE, '360 px'], [LAPTOP, '1093 px']]) {
  for (const mode of ['learn', 'teach']) {
    test(`quote beat at ${label} in ${mode} mode: the quote and its byline show, whole and unclipped`, async () => {
      const { ctx, page, errors } = await open(vp, mode);
      const bs = await boxes(page);
      assert.equal(bs.length, 2, 'the quote and the byline');
      assert.equal(bs[0].text, 'Fixture quote text for the build tests.');
      assert.equal(bs[1].text, '— Nobody (1 BC - 2 AD)');
      for (const b of bs) {
        assert.ok(b.left >= 0 && b.right <= vp.width && b.top >= 0 && b.bottom <= vp.height, `inside the screen: ${JSON.stringify(b)}`);
        assert.equal(b.clipped, false, 'not clipped');
        assert.equal(b.underZone, false, 'clear of the side zones');
        assert.equal(b.italic, 'italic');
      }
      assert.ok(bs[1].top >= bs[0].bottom - 1, 'byline below the quote');
      const mid = (bs[0].top + bs[1].bottom) / 2;
      assert.ok(Math.abs(mid - vp.height / 2) < vp.height * 0.2, `roughly centered (mid ${mid})`);
      const base = vp.width < 700 ? 21 : 30;
      assert.ok(Math.abs(bs[0].size - base * (mode === 'teach' ? 1.25 : 1)) < 0.6, `font size ${bs[0].size}`);
      assert.equal(await page.evaluate(() => document.getElementById('caption').textContent.trim()), '');
      if (mode === 'teach') assert.equal(await page.evaluate(() => document.getElementById('direction').textContent.trim()), 'Read the quote aloud, then continue.');
      assert.ok(await noHScroll(page));
      assert.deepEqual(errors, []);
      await ctx.close();
    });
  }
}

test('the quote is gone after Continue, and a replay of later beats does not bring it back', async () => {
  const { ctx, page } = await open(PHONE, 'learn');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => +document.body.dataset.beat === 1 && document.body.dataset.mode === 'done', null, { timeout: 15000 });
  assert.equal((await boxes(page)).length, 0);
  await ctx.close();
});

test('an "attributed" quote says so in the byline', async () => {
  const d = mkdtempSync(join(tmpdir(), 'q-'));
  const lesson = join(d, 'attr-lesson');
  mkdirSync(lesson);
  for (const f of ['lesson.js', 'guide.js']) writeFileSync(join(lesson, f), readFileSync(join(dir, f)));
  const cfg = JSON.parse(readFileSync(join(dir, 'lesson.config.json'), 'utf8'));
  cfg.quote = { ...cfg.quote, attributed: true, ask: 'Why?', answer: 'Because.' };
  writeFileSync(join(lesson, 'lesson.config.json'), JSON.stringify(cfg));
  build(lesson);
  const page = await (await browser.newContext({ viewport: LAPTOP })).newPage();
  await page.goto(`file://${join(lesson, 'index.html')}?mode=learn`);
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 15000 });
  assert.equal((await boxes(page))[1].text, '— attributed to Nobody (1 BC - 2 AD)');
  const g = await page.evaluate(() => window.LESSON.beats[0].guide);
  assert.deepEqual([g.learn, g.teach, g.ask, g.answer], ['', 'Read the quote aloud, then continue.', 'Why?', 'Because.']);
});

test('a very long quote shrinks to fit a phone in teaching mode', async () => {
  const d = mkdtempSync(join(tmpdir(), 'q-'));
  const lesson = join(d, 'long-lesson');
  mkdirSync(lesson);
  for (const f of ['lesson.js', 'guide.js']) writeFileSync(join(lesson, f), readFileSync(join(dir, f)));
  const cfg = JSON.parse(readFileSync(join(dir, 'lesson.config.json'), 'utf8'));
  cfg.quote = { ...cfg.quote, text: 'Geometry is the art of correct reasoning on incorrect figures, and those who practice it learn to see what is true behind what is drawn. '.repeat(2).trim() };
  writeFileSync(join(lesson, 'lesson.config.json'), JSON.stringify(cfg));
  build(lesson);
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`file://${join(lesson, 'index.html')}?mode=teach`);
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 20000 });
  for (const b of await boxes(page)) assert.ok(b.top >= 0 && b.bottom <= 740 && b.left >= 0 && b.right <= 360 && !b.clipped, JSON.stringify(b));
  await ctx.close();
});

test('a quote that wraps to four or more lines keeps its byline close, even on first load', async () => {
  const d = mkdtempSync(join(tmpdir(), 'q-'));
  const lesson = join(d, 'wrap-lesson');
  mkdirSync(lesson);
  for (const f of ['lesson.js', 'guide.js']) writeFileSync(join(lesson, f), readFileSync(join(dir, f)));
  const cfg = JSON.parse(readFileSync(join(dir, 'lesson.config.json'), 'utf8'));
  cfg.quote = { ...cfg.quote, text: 'It has often been said that geometry is the art of reasoning well from badly drawn figures.' };
  writeFileSync(join(lesson, 'lesson.config.json'), JSON.stringify(cfg));
  build(lesson);
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`file://${join(lesson, 'index.html')}?mode=teach`);
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 20000 });
  const bs = await boxes(page);
  assert.ok(bs[0].bottom - bs[0].top > bs[0].size * 1.25 * 3.5, 'the quote wraps to four lines or more');
  const gap = bs[1].top - bs[0].bottom;
  assert.ok(gap <= bs[0].size * 1.0, `gap ${gap} between quote and byline (font ${bs[0].size})`);
  await ctx.close();
});

test('a quote near a line break does not run into the name line (learning mode, 360 px)', async () => {
  const d = mkdtempSync(join(tmpdir(), 'q-'));
  const lesson = join(d, 'break-lesson');
  mkdirSync(lesson);
  for (const f of ['lesson.js', 'guide.js']) writeFileSync(join(lesson, f), readFileSync(join(dir, f)));
  const cfg = JSON.parse(readFileSync(join(dir, 'lesson.config.json'), 'utf8'));
  cfg.quote = { ...cfg.quote, text: "\u2026trilateral figures being those contained by three, quadrilateral those contained by four, and multilateral those contained by more than four straight lines." };
  writeFileSync(join(lesson, 'lesson.config.json'), JSON.stringify(cfg));
  build(lesson);
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`file://${join(lesson, 'index.html')}?mode=learn`);
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 20000 });
  const bs = await boxes(page);
  assert.ok(bs[0].bottom <= bs[1].top + 0.5, `quote bottom ${bs[0].bottom} is above name top ${bs[1].top}`);
  await ctx.close();
});

test('the build fails, naming the lesson, when it has no quote', () => {
  const d = mkdtempSync(join(tmpdir(), 'q-'));
  const lesson = join(d, 'no-such-lesson-name');
  mkdirSync(lesson);
  writeFileSync(join(lesson, 'lesson.js'), readFileSync(join(dir, 'lesson.js')));
  writeFileSync(join(lesson, 'lesson.config.json'), JSON.stringify({ title: 'T', scripts: ['lesson.js'], guide: null }));
  let err = null;
  try { build(lesson); } catch (e) { err = String(e.stderr || e.message); }
  assert.ok(err, 'build threw');
  assert.match(err, /no opening quote for lesson "no-such-lesson-name"/);
  assert.match(err, /quotes\.json/);
  assert.equal(existsSync(join(lesson, 'index.html')), false, 'no half-built lesson');
});

test('quotes.json entries are well formed', () => {
  const all = JSON.parse(readFileSync(join(root, 'quotes.json'), 'utf8'));
  for (const [name, q] of Object.entries(all)) {
    assert.match(name, /^[a-z0-9][a-z0-9-]*$/, `folder name ${name}`);
    assert.ok(q.text && q.who && q.source && typeof q.attributed === 'boolean', `${name} has text, who, source, attributed`);
    for (const k of ['ask', 'answer']) assert.ok(q[k] === undefined || typeof q[k] === 'string', `${name}.${k}`);
  }
});

test('the teacher\'s guide shows the quote and its source in the overview, and the quote as step 1', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 630 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(pageUrl('test/fixture-quote/guide.html'));
  const q = await page.$eval('#overview #quote', (e) => e.textContent.replace(/\s+/g, ' ').trim());
  assert.ok(q.includes('Fixture quote text for the build tests.'));
  assert.ok(q.includes('— Nobody (1 BC - 2 AD)'));
  assert.ok(q.includes('Source: Fixture, 1999'));
  const first = await page.$eval('#overview', (e) => e.children[1].id);
  assert.equal(first, 'quote', 'the quote comes right after the heading');
  const rows = await page.$$eval('#script tbody tr', (els) => els.map((e) => ({ id: e.dataset.beat, n: e.children[0].textContent.trim(), dir: e.children[2].textContent.trim(), say: e.children[3].textContent.trim(), ask: e.children[4].textContent.trim() })));
  assert.deepEqual(rows.map((r) => [r.n, r.id]), [['1', 'quote'], ['2', 'two']]);
  assert.equal(rows[0].dir, 'Read the quote aloud, then continue.');
  assert.equal(rows[0].say, '');
  assert.equal(rows[0].ask, 'What do you think the quote means?');
  assert.deepEqual(errors, []);
  await ctx.close();
});
