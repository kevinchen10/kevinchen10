import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const FIG = createRequire(import.meta.url)('../src/figures.js');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch14l3-')), '14-3-the-area-of-a-regular-polygon'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(dirname(tmp), 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 37;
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
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 90000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// tinted symbols in the caption: each outermost tinted span counts once
const tinted = (page) => page.evaluate(() => {
  const sel = '.tint, [style*="color"]';
  const all = [...document.querySelectorAll('#caption .cap ' + sel.split(', ').join(', #caption .cap '))];
  const top = all.filter((e) => !all.some((o) => o !== e && o.contains(e)));
  // a tinted phrase of several words ("10 cm") is one span per word: count it once
  const cont = (e) => {
    if (!e.classList.contains('tint')) return false;
    let p = e.previousSibling;
    while (p && !(p.classList && p.classList.contains('tint')) && !p.textContent.trim()) p = p.previousSibling;
    return !!(p && p.classList && p.classList.contains('tint'));
  };
  return top.filter((e) => !cont(e)).length;
});
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
const OPT = { idea: ['center', 'corner'], 'h-q': ['cos', 'sin'], 'doubling-q': ['smaller', 'equal'], 'your-turn': ['threeq', 'half'] };
const LINES = { 'map-q': ['MLINE', 870, 200], 'pent-q': ['PLINE', 240, 100] };
// a number-line guess: a tap on the line at the right or the wrong value, as in check.config.mjs
async function tapLine(page, name, c) {
  const p = await page.evaluate(([n, cc]) => window.scene.cam.toScreen(window.FIG[n].x(cc)), [name, c]);
  await page.mouse.click(p[0], p[1]);
}
async function answer(page, id, wrong) {
  if (LINES[id]) return tapLine(page, LINES[id][0], LINES[id][wrong ? 2 : 1]);
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
const NAMES = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded

test('the lesson’s numbers: M, the areas, the gains and the window share', () => {
  assert.equal(FIG.fix(FIG.MAP.one, 1), '43.3');
  assert.equal(FIG.fix(FIG.MAP.total, 0), '866');
  assert.equal(FIG.fix(FIG.PENT.area, 2), '237.76');
  assert.equal(Math.round(500 * 0.588 * 0.809), 238);
  assert.equal(FIG.fix(FIG.SQ.M, 4), '2.0000');
  assert.equal(FIG.fix(FIG.SQ.area, 4), '36.0000');
  assert.deepEqual(FIG.DOUBLE.stops.map((n) => FIG.fix(FIG.area(n, 10), 2)), ['237.76', '293.89', '309.02', '312.87']);
  assert.deepEqual(FIG.DOUBLE.gains(), ['56.13', '15.13', '3.85']);
  assert.equal(FIG.fix(FIG.M(3), 3), '1.299');
  assert.equal(FIG.fix(FIG.area(3, 10 / Math.sqrt(3)), 4), FIG.fix(25 * Math.sqrt(3), 4));
  const hx = FIG.WIN.wide.hex;
  assert.equal(FIG.fix(FIG.area(6, hx.small) / FIG.area(6, hx.r), 4), '0.7500');
  assert.ok(Math.abs(FIG.dist(hx.c, hx.mids[0]) - hx.small) < 2e-3, 'the small hexagon’s corners are the big one’s side midpoints');
  const sq = FIG.WIN.wide.sq;
  const diamond = FIG.dist(sq.mids[0], sq.mids[1]) ** 2;
  assert.ok(Math.abs(diamond / sq.s ** 2 - 0.5) < 1e-3, 'the boarded square keeps half its light');
  assert.equal(FIG.SOLID.count.faces, 20);
  assert.equal(FIG.SOLID.count.edges, 30);
  assert.equal(FIG.MAP.tris.length, 20);
});

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `${b.id} twice`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'map');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Area of a Regular Polygon');
  assert.equal(await page.title(), 'The Area of a Regular Polygon');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, NAMES);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), NAMES, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i);
    const m = await settle(page);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
    if (m === 'asking') {
      await answer(page, id, false);
      await finishGuess(page);
      assert.equal(await text(page, '#caption'), '', `${id}: a subtitle after the guess in teaching mode`);
      assert.ok((await lines(page, '#direction')) <= 1, `${id} direction after the guess wraps: ${await text(page, '#direction')}`);
    }
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess; at most three tinted symbols', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const wrong of [false, true]) {
      const { ctx, page, errors } = await open(vp, '?mode=learn');
      const n = await page.evaluate(() => window.LESSON.beats.length);
      for (let i = 0; i < n; i++) {
        await goTo(page, i);
        const m = await settle(page);
        await page.waitForTimeout(150);
        const id = await page.evaluate(() => document.body.dataset.beatId);
        if (!wrong) {
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
          if (vp === LAPTOP) assert.ok((await tinted(page)) <= 3, `${id} tints ${await tinted(page)} symbols: ${await text(page, '#caption')}`);
        }
        if (m === 'asking') {
          await answer(page, id, wrong);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after (${wrong ? 'wrong' : 'right'}): ${await text(page, '#caption')}`);
          if (vp === LAPTOP) assert.ok((await tinted(page)) <= 3, `${id} after tints ${await tinted(page)} symbols`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['idea', 'corner', /^Diagonals from one corner make triangles of two different shapes/], ['idea', 'strips', /^Strips come in many shapes/],
    ['h-q', 'sin', /^The sine uses the opposite leg, AG/],
    ['doubling-q', 'doubles', /^From 237\.76 to 293\.89 is far from double/], ['doubling-q', 'equal', /^The gains are 56\.13, then 15\.13, then 3\.85/],
    ['your-turn', 'half', /^½ was the square’s answer, but a hexagon’s corners are blunter/], ['your-turn', 'twothirds', /^Close, but it is ¾/]];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: “½ as much” gets its own explanation and a red cross; “¾ as much” a check; then why', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn: a regular hexagonal window is boarded the same way/);
  await page.locator('[data-opt="half"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^½ was the square’s answer, but a hexagon’s corners are blunter, so its corner boards are smaller\. The small hexagon gets ¾ of the light\./);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="threeq"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, ¾\. Boarding the hexagon this way covers only a quarter of it/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await goTo(b.page, i + 1); await settle(b.page);
  assert.match(await text(b.page, '#caption'), /^The small hexagon’s corners are the big one’s side midpoints, so its radius is the big one’s apothem/);
  assert.match((await text(b.page, '#labels')).replace(/[\s​]+/g, ''), /h=rcos30∘/);
  assert.match((await text(b.page, '#labels')).replace(/[\s​]+/g, ''), /30∘/);
  await goTo(b.page, i + 2); await settle(b.page); await b.page.waitForTimeout(300);
  assert.match(await text(b.page, '#caption'), /^Both have six sides, so the same M/);
  assert.match((await text(b.page, '#labels')).replace(/[\s​]+/g, ''), /\(cos30∘\)2/);
  await b.ctx.close();
});

test('the held pentagon guess is saved, then judged in pent-a: 240 is close, 100 is not', async () => {
  for (const [c, re] of [[240, /^Close! .*238 cm²/], [100, /^(?!Close).*238 cm².*Compare your guess/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'pent-q'));
    assert.equal(await settle(page), 'asking');
    await tapLine(page, 'PLINE', c);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), /^Your guess is saved/);
    assert.equal(/238/.test(await text(page, '#labels')), false, 'nothing is revealed at the held guess');
    await goTo(page, await idx(page, 'pent-a')); await settle(page);
    await page.waitForTimeout(300);
    assert.match(await text(page, '#caption'), re);
    assert.ok((await text(page, '#labels')).replace(/\s+/g, '').includes('238'), 'the truth 238 on the number line');
    await ctx.close();
    assert.deepEqual(errors, []);
  }
});

test('the lesson’s numbers on screen: 866, the derivation, α = Mr², 238, 36, the doubling table and its gains, 866 again', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/[\s​]+/g, '');
  assert.equal(await at('map-q'), 'asking');
  await tapLine(page, 'MLINE', 870);
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Close\. By the Equilateral Triangle Area Corollary, each triangle has/);
  assert.match(await labels(), /866/);
  assert.match(await labels(), /43\.3/);
  await at('map-a');
  assert.match(await labels(), /20α=500.*≈866cm2/);
  await at('n-slices');
  assert.match(await labels(), /α=21nsh/);
  await at('rho-h');
  assert.match(await labels(), /α=21ρh/);
  await at('h-r');
  assert.match(await labels(), /h=rcosn180∘/);
  await at('name-M');
  assert.match(await labels(), /α=Mr2/);
  assert.match(await labels(), /M=nsinn180∘cosn180∘/);
  await at('theorem');
  assert.match(await screen(page), /Regular Polygon Area Theorem/);
  assert.match(await screen(page), /measured/);
  await at('pent-plug');
  assert.match(await labels(), /α=\(5sin36∘cos36∘\)\(10\)2/);
  await at('pent-a');
  assert.match(await labels(), /α=500sin36∘cos36∘/);
  assert.match(await labels(), /sin36∘≈0\.588,cos36∘≈0\.809/);
  await at('square-check');
  assert.equal((await labels()).match(/36/g).length >= 2, true);
  assert.match(await labels(), /M=4sin45∘cos45∘=2/);
  assert.equal(await at('doubling-q'), 'asking');
  assert.match(await screen(page), /237\.76/);
  await page.locator('[data-opt="smaller"]').click();
  await finishGuess(page);
  await page.waitForTimeout(600);
  const s = (await screen(page)).replace(/\s+/g, '');
  for (const v of ['293.89', '309.02', '312.87', '56.13', '15.13', '3.85']) assert.ok(s.includes(v), `doubling shows ${v}`);
  await at('resolve');
  assert.match(await labels(), /5\.77/);
  await at('resolve-a');
  assert.match(await labels(), /1\.299/);
  assert.match(await labels(), /43\.3/);
  assert.match(await labels(), /866cm2/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, words defined where they first appear, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['map', 'icosahedron', 'map-q', 'map-a', 'known', 'pent-q', 'need', 'idea', 'slices', 'one-slice', 'n-slices', 'rho-h',
    'need-r', 'right-tri', 'h-q', 'h-r', 'substitute', 'simplify', 'name-M', 'theorem', 'pent-plug', 'pent-a', 'square', 'square-r', 'square-check',
    'doubling-q', 'window', 'window-how', 'window-half', 'your-turn', 'your-turn-why', 'your-turn-ratio', 'resolve', 'resolve-a', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  assert.match(g.icosahedron.learn, /\*icosahedron\*/);
  assert.match(g.slices.learn, /\*slices\*/);
  assert.match(g.slices.learn, /S\.S\.S\./);
  assert.match(g.theorem.learn, /Regular Polygon Area Theorem/);
  assert.match(g['name-M'].learn, /Call it M/);
  assert.match(g.need.learn, /Triangle Area Theorem/);
  assert.match(g['square-r'].learn, /Square Diagonal Corollary/, 'the square’s radius comes with its reason');
  assert.match(g['need-r'].learn, /N = n/, 'N is recalled where ρ = 2Nr is used');
  assert.match(g['your-turn'].teach, /small hexagon’s share/, 'the direction does not point at the smallest share');
  assert.match(g.window.learn, /How\?$/, 'the window puzzle is asked before it is answered');
  assert.match(await page.evaluate(() => window.FIG.MAP.note), /Buckminster Fuller/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['map-q', /866/], ['pent-q', /238/], ['idea', /radii from the center/i], ['h-q', /cosine/i], ['doubling-q', /smaller/i], ['your-turn', /¾|three quarters/i]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
    assert.doesNotMatch(g[id].learn, re, `${id} gives itself away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('resolve-a'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /Cut a regular polygon into n slices from its center/);
  assert.match(t, /Regular Polygon Area Theorem/);
  assert.match(t, /the cosine turns the radius into the apothem/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('theorem: the readout stays clear of the theorem card in teaching mode on a laptop', async () => {
  for (const vp of [LAPTOP, { width: 1280, height: 630 }]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    await goTo(page, await idx(page, 'theorem')); await settle(page);
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const card = document.querySelector('.ch8-card');
      const read = [...document.querySelectorAll('#labels *')].find((e) => e.children.length && e.querySelector('table') && /measured/.test(e.textContent));
      const box = (e) => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
      return { card: card && box(card), read: read && box(read) };
    });
    assert.ok(r.card && r.read, 'the card and the readout are on screen');
    const [a, b] = [r.card, r.read];
    const overlap = a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    assert.equal(overlap, false, `${vp.width}: the readout ${JSON.stringify(b)} overlaps the card ${JSON.stringify(a)}`);
    assert.ok(b[3] <= vp.height, `${vp.width}: the readout runs off the bottom`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
