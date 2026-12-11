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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch14l2-')), '14-2-the-perimeter-of-a-regular-polygon'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(dirname(tmp), 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 31;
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
const EXPLORE = { doubling: [10, 20, 40] };
async function explore(page, id) {
  if (!EXPLORE[id]) throw new Error(`no explore for ${id}`);
  for (const v of EXPLORE[id]) { await page.locator(`[data-stop="${v}"]`).first().click(); await page.waitForTimeout(350); }
}
const OPT = { 'distance-q': ['d50', 'd10'], idea: ['apothem', 'diag'], 'sine-q': ['sin', 'cos'], 'doubling-q': ['smaller', 'doubles'], 'your-turn': ['c', 'b'] };
// the held guess: a tap on the number line at 60 (right) or 50 (wrong), as in check.config.mjs
async function tapLine(page, c) {
  const p = await page.evaluate((cc) => { const w = window.scene.cam.toScreen([window.FIG.LINE.x(cc)[0], window.FIG.LINE.y]); return w; }, c);
  await page.mouse.click(p[0], p[1]);
}
async function answer(page, id, wrong) {
  if (id === 'radius-q') return tapLine(page, wrong ? 50 : 60);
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
  assert.equal(beats[1].id, 'turtle');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Perimeter of a Regular Polygon');
  assert.equal(await page.title(), 'The Perimeter of a Regular Polygon');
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
  const cases = [['distance-q', 'd10', /^10 cm is one side/], ['distance-q', 'd72', /^72 is the turn in degrees, not a distance/],
    ['idea', 'diag', /^AC makes triangles with no right angle/], ['idea', 'third', /^OC is just another radius/],
    ['sine-q', 'cos', /^The cosine uses the leg next to the angle, OG/],
    ['doubling-q', 'doubles', /^It went from 58\.78 to 61\.80, nowhere near double/], ['doubling-q', 'equal', /^The gains are 3\.02, 0\.77 and 0\.20, far from equal/],
    ['your-turn', 'b', /^More sides helps, but barely: 200 sides and radius 4 gives 25\.13/], ['your-turn', 'a', /^50 sides and radius 4 gives only 25\.12/]];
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

test('your turn: “200 sides, radius 4” gets its own explanation and a red cross; “50 sides, radius 12” a check; then why', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await text(page, '#caption'), /^Your turn\. Which of these regular polygons has the greatest perimeter/);
  assert.equal(await page.evaluate(() => window.scene.mobs.filter((m) => m.space !== 'hud' && m.pts && m.pts.length > 40).length), 0, 'no polygon is drawn before the pick');
  await page.locator('[data-opt="b"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^More sides helps, but barely: 200 sides and radius 4 gives 25\.13, just above 25\.12\. Radius 12 gives 75\.35/);
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  const labels = (await text(page, '#labels')).replace(/\s+/g, '');
  for (const v of ['25.12', '25.13', '75.35']) assert.ok(labels.includes(v), `ρ ≈ ${v} under its polygon`);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="c"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes: 50 sides and radius 12 gives about 75\.35, three times the others/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await goTo(b.page, i + 1); await settle(b.page);
  assert.match(await text(b.page, '#caption'), /^Past 50 sides, N hardly changes: 3\.1395 at 50, 3\.1415 at 200/);
  const l2 = (await text(b.page, '#labels')).replace(/\s+/g, '');
  assert.ok(l2.includes('3.1395') && l2.includes('3.1415'), 'N for 50 and 200 sides on screen');
  await b.ctx.close();
});

test('the held walk guess is saved, then judged in resolve: 60 is close, 50 is not', async () => {
  for (const [c, re] of [[60, /^Close! .*100.*58\.78 cm/], [50, /^[^C].*100.*58\.78 cm.*each side is about 11\.76 cm, not 10/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'radius-q'));
    assert.equal(await settle(page), 'asking');
    await tapLine(page, c);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), /^Your guess is saved/);
    assert.equal(await page.evaluate(() => !!document.querySelector('#labels') && /58\.78/.test(document.querySelector('#labels').textContent)), false, 'nothing is revealed at the held guess');
    await goTo(page, await idx(page, 'resolve')); await settle(page);
    await page.waitForTimeout(300);
    assert.match(await text(page, '#caption'), re);
    assert.ok((await text(page, '#labels')).replace(/\s+/g, '').includes('58.78'), 'the truth 58.78 on the number line');
    await ctx.close();
    assert.deepEqual(errors, []);
  }
});

test('the lesson’s numbers on screen: 50 cm, ρ = ns, the derivation, 42 twice, the doubling table and its gains', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); const m = await settle(page); await page.waitForTimeout(300); return m; };
  const labels = async () => (await text(page, '#labels')).replace(/[\s\u200b]+/g, '');
  assert.equal(await at('distance-q'), 'asking');
  await page.locator('[data-opt="d50"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^50 cm\. It walked five sides of 10 cm each/);
  assert.equal((await labels()).match(/10/g).length >= 5, true);
  assert.match(await labels(), /5⋅10=50/);
  await at('rho-ns');
  assert.match(await labels(), /ρ=ns/);
  await at('apothem-cut');
  assert.match(await labels(), /AG=2s/);
  await at('half-angle');
  assert.match(await labels(), /∡AOG=n180∘/);
  await at('sine');
  assert.match(await labels(), /sinn180∘=r2s/);
  await at('times-2');
  assert.match(await labels(), /s=2rsinn180∘/);
  await at('name-N');
  assert.match(await labels(), /ρ=2Nr/);
  assert.match(await labels(), /N=nsinn180∘/);
  await at('theorem');
  assert.match(await screen(page), /Regular Polygon Perimeter Theorem/);
  await at('hexagon-check');
  assert.equal((await labels()).match(/42/g).length, 2);
  assert.match(await labels(), /ρ=2\(6sin30∘\)\(7\)/);
  await at('turtle-plug');
  assert.match(await labels(), /ρ=2\(5sin36∘\)\(10\)/);
  await at('resolve');
  assert.match(await labels(), /ρ=100sin36∘/);
  assert.match(await labels(), /ρ≈100\(0\.5878\)=58\.78/);
  assert.match(await labels(), /sin36∘≈0\.5878/);
  // the doubling table fills row by row, with a counter
  assert.equal(await at('doubling'), 'exploring');
  assert.match(await screen(page), /rows: 1 of 4/);
  assert.match(await screen(page), /58\.78/);
  for (const [v, p, k] of [[10, '61.80', 2], [20, '62.57', 3], [40, '62.77', 4]]) {
    await page.locator(`[data-stop="${v}"]`).click(); await page.waitForTimeout(700);
    assert.ok((await screen(page)).includes(p), `ρ at n = ${v} should read ${p}`);
    assert.match(await screen(page), new RegExp(`rows: ${k} of 4`));
  }
  assert.equal(await nextLocked(page), false);
  assert.equal(await at('doubling-q'), 'asking');
  await page.locator('[data-opt="smaller"]').click();
  await finishGuess(page);
  await page.waitForTimeout(600);
  for (const g of ['+3.02', '+0.77', '+0.20']) assert.ok((await screen(page)).replace(/\s+/g, '').includes(g.replace('+', '')), `gain ${g}`);
  // the caption's words take the colors of what they name, at most three per caption
  await at('congruent');
  const tinted = await page.$$eval('#caption .tint, #caption [style*="color"]', (els) => els.length);
  assert.ok(tinted <= 3, `congruent tints ${tinted}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, words defined where they first appear, no confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['turtle', 'pentagon-run', 'turns', 'distance-q', 'rho-ns', 'radius-pent', 'radius-q', 'need', 'idea', 'apothem-cut', 'congruent',
    'half-angle', 'sine-q', 'sine', 'times-r', 'times-2', 'substitute', 'regroup', 'name-N', 'theorem', 'hexagon', 'hexagon-check', 'turtle-plug',
    'resolve', 'doubling', 'doubling-q', 'your-turn', 'your-turn-why', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|drag the marker\b/i);
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing is taken back in this lesson');
  assert.match(g['rho-ns'].learn, /\*perimeter\*/);
  assert.match(g.theorem.learn, /Regular Polygon Perimeter Theorem/);
  assert.match(g['name-N'].learn, /Call that number N/);
  assert.match(g.congruent.learn, /HL Congruence Theorem/);
  assert.match(g['apothem-cut'].learn, /Perpendicular Chord Theorem/);
  assert.match(await page.evaluate(() => window.FIG.TURTLE.note), /General Turtle/);
  // nothing before a guess gives its answer away
  for (const [id, re] of [['distance-q', /50/], ['radius-q', /58/], ['idea', /apothem/i], ['sine-q', /\bsine\b/i], ['doubling-q', /smaller/i], ['your-turn', /75|radius 12/]]) {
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
  assert.match(t, /The perimeter of a regular polygon with n sides of length s/);
  assert.match(t, /Regular Polygon Perimeter Theorem/);
  assert.match(t, /The apothem makes a right triangle/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('after the explore, the teaching direction still fits two lines on a 360 px phone', async () => {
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

test('theorem: the readout stays clear of the theorem card in teaching mode on a laptop, and the radius 10 is labeled', async () => {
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
    assert.match((await text(page, '#labels')).replace(/\s+/g, ''), /10/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
