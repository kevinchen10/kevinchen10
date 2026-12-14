import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch14l1-')), '14-1-regular-polygons'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(dirname(tmp), 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 38;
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
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
// the explores, as in check.config.mjs: stops on the slider
const EXPLORE = { 'more-sides': [12, 24], 'central-n': [4, 6, 10] };
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const v of EXPLORE[id]) { await page.locator(`[data-stop="${v}"]`).first().click(); await page.waitForTimeout(350); }
}
const OPT = { 'circle-q': ['all', 'some'], 'sides-angles': ['both', 'sides'], 'four-q': ['no', 'yes'], idea: ['od', 'look'], sas: ['sas', 'sss'],
  'apothem-q': ['mid', 'depends'], 'central-q': ['a72', 'a108'], 'your-turn': ['false', 'true'] };
async function answer(page, id, wrong) {
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}
const NAMES = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded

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
  assert.equal(beats[1].id, 'flakes');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Regular Polygons');
  assert.equal(await page.title(), 'Regular Polygons');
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess and explore', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const wrong of [false, true]) {
      const { ctx, page, errors } = await open(vp, '?mode=learn');
      const n = await page.evaluate(() => window.LESSON.beats.length);
      for (let i = 0; i < n; i++) {
        await goTo(page, i);
        const m = await settle(page);
        await page.waitForTimeout(150);
        const id = await page.evaluate(() => document.body.dataset.beatId);
        if (!wrong) assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
        if (m === 'asking') {
          await answer(page, id, wrong);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after (${wrong ? 'wrong' : 'right'}): ${await text(page, '#caption')}`);
        } else if (m === 'exploring') {
          if (wrong) continue;
          await explore(page, id);
          assert.equal(await nextLocked(page), false, `${id}: Continue unlocks after the explore`);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['sides-angles', 'sides', /^The sides are equal, and so are the angles: each one measures 120°/], ['sides-angles', 'angles', /^The angles are equal, each 120°, and so are the sides/],
    ['four-q', 'yes', /^This rhombus has four sides of 3, yet its angles are 60° and 120°/],
    ['idea', 'right', /^A right angle at D would not put D on the circle/], ['idea', 'look', /^A drawing can be off by a hair/],
    ['sas', 'sss', /^S\.S\.S\. needs OD = OA, which is what we want to prove/], ['sas', 'none', /^We have enough: OB = OC/],
    ['apothem-q', 'near', /^It meets DE exactly halfway/], ['apothem-q', 'depends', /^It is always the midpoint: every side is a chord/],
    ['central-q', 'a108', /^108° is the pentagon’s angle at a corner, not at its center/], ['central-q', 'a60', /^60° fits a hexagon/],
    ['your-turn', 'true', /^It sounds like our theorem, but it runs the other way/]];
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

test('your turn: “True” gets its own explanation and a red cross; “False” gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. We proved that every regular polygon is cyclic/);
  assert.match(await screen(page), /Every cyclic polygon is regular\./);
  await page.locator('[data-opt="true"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^It sounds like our theorem, but it runs the other way\. This rectangle is cyclic, yet its sides are 4 and 2/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="false"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^False\. This rectangle is cyclic/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  // why: the converse, and the half-diagonal √5
  await goTo(b.page, i + 1); await settle(b.page);
  assert.match(await text(b.page, '#caption'), /^The converse is false/);
  assert.match(await text(b.page, '#caption'), /Each diagonal is √\(4² \+ 2²\) = √20; they bisect each other, so where they cross is √5 from every corner/);
  assert.match(await text(b.page, '#labels'), /half/, 'the half-diagonal equation is on screen');
  // KaTeX draws the radical sign as an SVG path, so the label's text is just "5"
  assert.ok(await b.page.$$eval('#labels .katex', (ks) => ks.some((k) => k.querySelector('.sqrt') && /5/.test(k.textContent))), 'a √5 label on a half-diagonal');
  await b.ctx.close();
});

test('the held snowflake guess is judged at the end: “yes” is confirmed, another pick is answered', async () => {
  for (const [pick, re] of [['all', /^You said yes, and it is so/], ['some', /^One circle does pass through all six tips/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'circle-q'));
    assert.equal(await settle(page), 'asking');
    await page.locator(`[data-opt="${pick}"]`).click();
    await finishGuess(page);
    assert.match(await text(page, '#caption'), /^Your guess is saved/);
    assert.equal(await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].some((e) => /#58c4dd/i.test(e.getAttribute('stroke') || ''))), false, 'nothing is revealed at the held guess');
    await goTo(page, await idx(page, 'resolve')); await settle(page);
    assert.match(await text(page, '#caption'), re);
    await ctx.close();
    assert.deepEqual(errors, []);
  }
});

test('the lesson’s numbers on screen: sides 3 and angles 120°, the rhombus’s 60° and 120°, 72° each, 360°/n live, 60° in the hexagon', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/\s+/g, '');
  assert.equal(await at('sides-angles'), 'asking');
  await page.locator('[data-opt="both"]').click();
  await finishGuess(page);
  assert.equal((await labels()).match(/120∘/g).length, 6);
  assert.equal((await labels()).match(/3/g).length, 2);
  assert.equal(await at('four-q'), 'asking');
  await page.locator('[data-opt="no"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Right\. This rhombus has four sides of 3/);
  assert.doesNotMatch(await text(page, '#caption'), /lean/i, 'no hinged frame: the square does not lean over');
  assert.equal((await labels()).match(/60∘/g).length, 2);
  assert.equal((await labels()).match(/120∘/g).length, 2);
  await at('rectangle');
  assert.match(await screen(page), /regular/);
  // more sides: the counter, then 24 sides
  assert.equal(await at('more-sides'), 'exploring');
  assert.match(await screen(page), /goal: reach 24 sides/);
  assert.match(await screen(page), /equilateral triangle/);
  await page.locator('[data-stop="7"]').click(); await page.waitForTimeout(300);
  assert.match(await screen(page), /regular heptagon/);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-stop="16"]').click(); await page.waitForTimeout(300);
  assert.match(await screen(page), /regular 16-gon/);
  await page.locator('[data-stop="24"]').click(); await page.waitForTimeout(300);
  assert.match(await screen(page), /24 sides reached/);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^More and more like a circle/);
  // the proof's equations
  await at('three-four');
  assert.match(await labels(), /∡3=∡4/);
  await at('od');
  assert.match(await labels(), /OD=OA/);
  // the caption's words take the colors of what they name: gold radii, lavender central angles, at most three per caption
  await at('central-equal');
  // (a tinted phrase may be wrapped one word at a time)
  const tinted = await page.$$eval('#caption .tint', (els) => els.map((e) => `${e.textContent.trim()} ${getComputedStyle(e).color}`));
  assert.deepEqual(tinted.sort(), ['angles rgb(192, 140, 232)', 'central rgb(192, 140, 232)', 'radii rgb(240, 172, 95)']);
  await at('circle-abc');
  assert.ok((await page.$$eval('#caption .tint', (els) => els.length)) <= 3, 'circle-abc tints at most three words');
  // central angles: 72° each, then 360°/n live
  assert.equal(await at('central-q'), 'asking');
  await page.locator('[data-opt="a72"]').click();
  await finishGuess(page);
  assert.equal((await labels()).match(/72∘/g).length, 5);
  assert.equal(await at('central-n'), 'exploring');
  assert.match(await screen(page), /stops: 0 of 3/);
  for (const [v, a, k] of [[4, '90.0°', 1], [6, '60.0°', 2], [10, '36.0°', 3]]) {
    await page.locator(`[data-stop="${v}"]`).click(); await page.waitForTimeout(900);
    const t = (await screen(page)).replace(/\s+/g, '');
    assert.ok(t.includes(a.replace('°', '')), `central angle at n = ${v} should read ${a}: ${t}`);
    assert.match(await screen(page), new RegExp(`stops: ${k} of 3`));
  }
  assert.equal(await nextLocked(page), false);
  await at('central-rule');
  assert.match(await labels(), /centralangle=n360∘/);
  await at('resolve-side');
  assert.equal((await labels()).match(/60∘/g).length, 6);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, words defined where they first appear, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['flakes', 'hexagon', 'circle-q', 'sides-angles', 'convex', 'regular', 'triangles', 'four-q', 'rectangle', 'family', 'more-sides',
    'need', 'idea', 'two-triangles', 'circle-abc', 'isosceles', 'subtract', 'three-four', 'sas', 'od', 'e-too', 'theorem', 'center-radius', 'apothem',
    'apothem-q', 'central', 'central-equal', 'central-q', 'central-n', 'central-rule', 'your-turn', 'your-turn-why', 'resolve', 'resolve-side',
    'side-radius', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  assert.match(g.hexagon.learn, /\*hexagon\*, a polygon with six sides/, 'hexagon is said where it first appears');
  assert.match(g.regular.learn, /\*regular\*: convex, equilateral \(all sides equal\) and equiangular \(all angles equal\)/);
  assert.match(g.family.learn, /\*heptagon\* has 7 sides, an \*octagon\* 8, a \*nonagon\* 9 and a \*decagon\* 10/);
  assert.match(g.need.learn, /\*cyclic\*/);
  assert.match(g.theorem.learn, /Regular Polygon Circle Theorem/);
  assert.match(g['center-radius'].learn, /\*center\*.*\*radius\*/);
  assert.match(g.apothem.learn, /\*apothem\* \(say AP-uh-thum\)/);
  assert.match(g.central.learn, /\*central angle\*/);
  // the snowflakes are stand-in drawings: the screen names the original
  assert.match(await page.evaluate(() => window.FIG.FLAKES.note), /a farmer-meteorologist in Vermont/);
  assert.doesNotMatch(await page.evaluate(() => window.FIG.FLAKES.note + JSON.stringify(window.LESSON.beats.map((b) => b.guide))), /Bentley/, 'the photographer is not named');
  assert.match(g.idea.learn, /Circumcircle Theorem/, 'the idea beat says why a circle passes through three corners');
  assert.doesNotMatch(JSON.stringify(g), /fourth corner/, 'no rhombus counterexample in the proof');
  assert.match(g.flakes.learn, /yet they share a shape\.$/, 'the hook poses its question');
  // nothing before a guess gives its answer away
  for (const [id, re] of [['circle-q', /one circle passes/i], ['sides-angles', /120|equal sides/i], ['four-q', /rhombus|60°/], ['idea', /OD = OA/],
    ['sas', /S\.A\.S/], ['apothem-q', /midpoint|bisect/i], ['central-q', /72/], ['your-turn', /rectangle|converse/i]]) {
    for (const p of ids.slice(Math.max(1, ids.indexOf(id) - 2), ids.indexOf(id))) assert.doesNotMatch(g[p].learn, re, `${p} gives ${id} away`);
    assert.doesNotMatch(g[id].learn, re, `${id} gives itself away`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep, after the hook is resolved and just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('resolve'), 'the takeaway comes after the hook is resolved');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /A regular polygon is convex, equilateral and equiangular/);
  assert.match(t, /Regular Polygon Circle Theorem: every regular polygon is cyclic/);
  assert.match(t, /apothem perpendicular to a side/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('after each explore, the teaching direction still fits two lines on a 360 px phone', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=teach');
  for (const id of Object.keys(EXPLORE)) {
    await goTo(page, await idx(page, id)); assert.equal(await settle(page), 'exploring');
    await explore(page, id);
    await page.waitForTimeout(200);
    assert.equal(await nextLocked(page), false, `${id}: Continue unlocks`);
    assert.ok((await lines(page, '#direction')) <= 2, `${id} direction after the explore: ${await text(page, '#direction')}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
