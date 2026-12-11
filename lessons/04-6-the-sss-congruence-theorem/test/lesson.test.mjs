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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l6-')), '04-6-the-sss-congruence-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const BEATS = 45;
const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const shown = (page) => page.evaluate(() => document.body.innerText);
const flat = async (page) => (await shown(page)).replace(/\s+/g, '').replace(/∘/g, '°');
// the stage only: what the figure and its lines show, without the caption and the direction
const stageFlat = (page) => page.evaluate(() => {
  const hid = ['caption', 'direction'].map((id) => document.getElementById(id)).filter(Boolean);
  const was = hid.map((e) => e.style.display);
  hid.forEach((e) => { e.style.display = 'none'; });
  const t = document.body.innerText;
  hid.forEach((e, k) => { e.style.display = was[k]; });
  return t.replace(/\s+/g, '').replace(/∘/g, '°');
});
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// a real mouse drag between two world points
async function drag(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => [window.scene.cam.toScreen(p), window.scene.cam.toScreen(q)], [from, to]);
  await page.mouse.move(a[0], a[1]);
  await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 });
  await page.mouse.move(b[0], b[1], { steps: 4 });
  await page.mouse.up();
}
const TRI_TOP = [-5, 1.098], SQ_TOP = [1, 2];
// the square's top left corner and where a lean of 120° puts it (under the triangle on a phone)
const sqDrag = (page) => page.evaluate(() => { const s = window.FIG.strawsAt(window.scene.size.w < 700); return [s.Q[3], s.at(120)[3]]; });
const pushBoth = async (page) => { await drag(page, TRI_TOP, [-5.979, 1.454]); await page.waitForTimeout(500); await drag(page, ...(await sqDrag(page))); await page.waitForTimeout(500); };
// B of the live proof figure, dragged across and down
const dragB = async (page) => { await drag(page, [-1.2, 3], [0.6, 2]); await page.waitForTimeout(500); };

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'kite');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The S.S.S. Congruence Theorem');
  assert.equal(await page.title(), 'The S.S.S. Congruence Theorem');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; no page errors on any beat', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide))), re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await shown(page), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line at 1093 px (two on a phone)', async () => {
  for (const [vp, limit] of [[LAPTOP, 1], [PHONE, 2]]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i); await settle(page);
      assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
      assert.ok((await text(page, '#direction')).length > 0);
      assert.ok((await lines(page, '#direction')) <= limit, `beat ${i} direction wraps at ${vp.width}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess and push', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (m === 'exploring') {
        if (id === 'push') await pushBoth(page); else await dragB(page);
        assert.equal(await nextLocked(page), false, `${id}: explored`);
        assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after exploring: ${await text(page, '#caption')}`);
        continue;
      }
      if (m !== 'asking') continue;
      const tries = (await page.$$eval('[data-opt]', (els) => els.map((e) => e.dataset.opt))).map((o) => (p) => p.locator(`[data-opt="${o}"]`).first().click());
      assert.ok(tries.length >= 2, `${id} has answers to try`);
      for (let k = 0; k < tries.length; k++) {
        if (k > 0) { await goTo(page, i); await settle(page); await page.waitForTimeout(150); }
        await tries[k](page);
        await finishGuess(page);
        assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after try ${k}: ${await text(page, '#caption')}`);
      }
    }
    // the pick-dependent caption of the step after "your turn"
    await goTo(page, await idx(page, 'your-turn'));
    await page.waitForFunction(() => document.body.dataset.beatId === 'your-turn' && document.body.dataset.mode === 'asking', null, { timeout: 60000 });
    await page.waitForTimeout(150);
    await page.locator('[data-opt="cant"]').click();
    await finishGuess(page);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForTimeout(400);
    assert.ok((await lines(page, '#caption')) <= limit, `after your-turn = cant at ${vp.width}: ${await text(page, '#caption')}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('every guess: each pick gets its own caption; the right ones begin with Yes or Right', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [beatId, right, wrongs] of [
    ['hold-guess', 'tri', ['sq', 'both', 'neither']], ['apc-guess', 'sas', ['asa', 'sss']], ['angles-12', 'eq12', ['eqA', 'nothing']],
    ['final-guess', 'third', ['sas', 'refl']], ['aaa-guess', 'notnec', ['yes']], ['your-turn', 'yes', ['no', 'cant']],
  ]) {
    const seen = new Set();
    for (const o of [right, ...wrongs]) {
      await goTo(page, await idx(page, beatId)); await settle(page);
      assert.equal(await nextLocked(page), true, `${beatId} locks Continue`);
      await page.locator(`[data-opt="${o}"]`).click();
      await finishGuess(page);
      const c = await text(page, '#caption');
      if (o === right) assert.match(c, /^(Yes|Right)/, `${beatId} ${o}`); else assert.doesNotMatch(c, /^(Yes|Right)/, `${beatId} ${o}`);
      seen.add(c);
    }
    assert.equal(seen.size, 1 + wrongs.length, `${beatId}: every pick has its own caption`);
  }
  // the tempting S.S.S. inside its own proof gets its own reason
  await goTo(page, await idx(page, 'apc-guess')); await settle(page);
  await page.locator('[data-opt="sss"]').click(); await finishGuess(page);
  assert.match(await text(page, '#caption'), /^S\.S\.S\. is what we're trying to prove, so we can't use it yet/);
  // after the last guess the two congruences chain on screen into △ABC ≅ △DEF
  await goTo(page, await idx(page, 'final-guess')); await settle(page);
  await page.locator('[data-opt="third"]').click(); await finishGuess(page);
  const st = await stageFlat(page);
  assert.equal(st.split('△ABC≅△DEF').length - 1, 1, 'final-guess ends on △ABC ≅ △DEF');
  for (const s of ['△ABC≅△APC', '△APC≅△DEF']) assert.ok(!st.includes(s), `final-guess no longer shows ${s}`);
  await ctx.close();
});

test('the push: Continue stays locked until both frames are pushed; the square leans, the triangle springs back', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'push'));
  assert.equal(await settle(page), 'exploring');
  await page.waitForTimeout(300);
  assert.equal(await nextLocked(page), true);
  assert.match(await shown(page), /Pushed: 0 of 2/);
  assert.match(await text(page, '#caption'), /^Push each frame: drag the white dot at the top of the triangle/);
  await drag(page, TRI_TOP, [-5.979, 1.454]);
  await page.waitForTimeout(600);
  assert.equal(await nextLocked(page), true, 'one push is not enough');
  assert.match(await shown(page), /Pushed: 1 of 2/);
  await drag(page, SQ_TOP, [-0.75, 1.531]);
  await page.waitForTimeout(600);
  assert.equal(await nextLocked(page), false);
  assert.match(await shown(page), /Pushed: 2 of 2/);
  assert.match(await text(page, '#caption'), /^The square leans over into a new shape\. The triangle won't budge/);
  const lean = await page.evaluate(() => +document.querySelector('[data-pin="3"]').getAttribute('aria-valuenow'));
  assert.ok(Math.abs(lean - 120) <= 3, `the square leans to about 120° (${lean})`);
  // one press of Continue goes straight on to the next step
  const i = await idx(page, 'push');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i, { timeout: 10000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the lesson\'s own numbers: the given, the sixteen rows on three pages, △LEG and △ION, the three ways, HORD', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'setup')); await settle(page); await page.waitForTimeout(300);
  let t = await flat(page);
  for (const s of ['Given:AB=DE,BC=EF,AC=DF', 'Prove:△ABC≅△DEF']) assert.ok(t.includes(s), `setup shows ${s}`);
  const pages = [
    ['proof-p1', ['1.AB=DE,BC=EF,AC=DF', '2.Draw', 'soth', '∡CAP=∡D', '3.ChoosePsothatAP=DE', '4.DrawCP', '5.△APC≅△DEF'], ['Given', 'Protractor Postulate', 'Ruler Postulate', 'Two points determine exactly one line', 'S.A.S. Postulate'], 5],
    ['proof-p2', ['6.DrawBP', '7.AB=AP', '8.∡1=∡2', '9.EF=PC', '10.BC=PC', '11.∡3=∡4'], ['Substitution', 'Isosceles Triangle Theorem', 'Corresponding parts of congruent triangles are equal', 'Transitive property'], 6],
    ['proof-p3', ['12.∡1+∡3=∡2+∡4', '13.∡ABC=∡1+∡3', '∡APC=∡2+∡4', '14.∡ABC=∡APC', '15.△ABC≅△APC', '16.△ABC≅△DEF'], ['Addition property', 'Betweenness of Rays Theorem', 'Substitution', 'S.A.S. Postulate', 'Third Triangle Theorem'], 5],
  ];
  for (const [id, ss, rs, nrows] of pages) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300);
    t = await flat(page);
    for (const s of ss) assert.ok(t.includes(s), `${id} shows ${s}`);
    const words = (await shown(page)).replace(/\s+/g, ' ');
    for (const s of rs) assert.ok(words.includes(s), `${id} shows ${s}`);
    assert.equal(await page.$$eval('[data-row][data-cell="s"]', (e) => e.length), nrows);
  }
  // the moving equations: AB = DE becomes AB = AP, BC = EF becomes BC = PC, ∡1 = ∡2 becomes the sum, the sum becomes ∡ABC = ∡APC
  for (const [id, want, gone] of [['ab-ap', ['AB=AP'], ['AB=DE', 'AP=DE']], ['bc-pc', ['AB=AP', 'BC=PC'], ['BC=EF', 'EF=PC']],
    ['add', ['∡1+∡3=∡2+∡4'], ['∡1=∡2', '∡3=∡4']], ['substitute', ['∡ABC=∡APC', '∡ABC=∡1+∡3', '∡APC=∡2+∡4'], ['∡1+∡3=∡2+∡4']]]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300);
    t = await stageFlat(page);
    for (const s of want) assert.equal(t.split(s).length - 1, 1, `${id} shows ${s} once`);
    for (const s of gone) assert.ok(!t.includes(s), `${id} no longer shows ${s}`);
  }
  await goTo(page, await idx(page, 'sas-again')); await settle(page); await page.waitForTimeout(300);
  t = await flat(page);
  for (const s of ['∡ABC=∡1+∡3', '∡APC=∡2+∡4', '∡ABC=∡APC']) assert.ok(t.includes(s), `sas-again shows ${s}`);
  await goTo(page, await idx(page, 'theorem')); await settle(page); await page.waitForTimeout(300);
  assert.match((await shown(page)).replace(/\s+/g, ' '), /S\.S\.S\. Congruence Theorem If the three sides of one triangle are equal to the three sides of another triangle, the triangles are congruent\./);
  await goTo(page, await idx(page, 'aaa-fig')); await settle(page); await page.waitForTimeout(300);
  const ang = await page.evaluate(() => { const F = window.FIG; return [F.angleAt(F.LEG.L, F.LEG.E, F.LEG.G), F.angleAt(F.LEG.E, F.LEG.L, F.LEG.G), F.angleAt(F.LEG.G, F.LEG.L, F.LEG.E), F.dist(F.ION.I, F.ION.O) / F.dist(F.LEG.L, F.LEG.E)]; });
  assert.deepEqual(ang.map((a) => Math.round(a * 10) / 10), [40, 60, 80, 1.6]);
  await goTo(page, await idx(page, 'three-ways')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['S.A.S.', 'A.S.A.', 'S.S.S.', 'three angles']) assert.ok(t.includes(s), `three-ways shows ${s}`);
  await goTo(page, await idx(page, 'midpoint')); await settle(page); await page.waitForTimeout(300);
  t = await flat(page);
  for (const s of ['Given:HO=HD,OR=DR', '△HOR≅△HDR(S.S.S.)', '∡OHE=∡DHE', '△HOE≅△HDE(S.A.S.)', 'OE=DE']) assert.ok(t.includes(s), `midpoint shows ${s}`);
  await ctx.close();
});

test('your turn: "Can\'t tell without measuring" gets its own explanation and a cross, then the next step explains it again', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="cant"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Measuring would only show this drawing\. The given facts already decide it/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
  await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^No measuring needed\. OE and DE are sides of △HOE and △HDE; S\.A\.S\. matches those two once their angles at H are equal/);
  await ctx.close();
  for (const [o, re] of [['yes', /^Yes: S\.S\.S\. gives △HOR ≅ △HDR/], ['no', /^It must be: two congruences in a row force OE = DE/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${o}"]`).click();
    await finishGuess(b.page);
    assert.match(await text(b.page, '#caption'), re);
    await b.page.evaluate(() => document.getElementById('next').click());
    await b.page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
    await settle(b.page); await b.page.waitForTimeout(300);
    assert.match(await text(b.page, '#caption'), /^Why\? OE and DE are sides of △HOE and △HDE\. S\.A\.S\. can match those two once/);
    await b.ctx.close();
  }
});

test('first-timer order, one confession that takes back the straw evidence, the takeaway and the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  const order = ['kite', 'straws', 'hold-guess', 'push', 'why-rigid', 'claim', 'confess', 'not-post', 'sss-name', 'setup', 'no-angle', 'third', 'plan', 'build-ray', 'build-p',
    'apc-guess', 'proof-p1', 'ab-ap', 'bc-pc', 'need-angle', 'one-triangle', 'draw-bp', 'angles-12', 'angles-34', 'proof-p2', 'add', 'whole', 'substitute', 'sas-again', 'final-guess', 'proof-p3',
    'any-shape', 'theorem', 'aaa-fig', 'aaa-guess', 'three-ways', 'hord-fig', 'your-turn', 'yt-need', 'your-turn-why', 'midpoint', 'resolve', 'takeaway', 'teaser'];
  for (let k = 1; k < order.length; k++) before(order[k - 1], order[k]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.equal((all.match(/I have to confess/g) || []).length, 1);
  assert.match(g.confess.learn, /^I have to confess: I said three straws seem to fit only one way, but I tested one triangle/);
  assert.match(g['why-rigid'].learn, /we say it's \*rigid\*/);
  assert.match(g['not-post'].learn, /^S\.A\.S\. is a postulate, accepted without proof\. Our claim can be proved from postulates and earlier theorems, so it's a theorem/);
  assert.match(g['sss-name'].learn, /S\.S\.S\. Congruence Theorem\*\. S\.S\.S\. stands for side, side, side/);
  assert.match(g.kite.learn, /^Alexander Graham Bell/);
  assert.match(g.resolve.learn, /^Back to the kite/);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  // the construction is discovered, not announced: why the direct way fails and the idea come before the build
  assert.doesNotMatch(all, /The plan:/);
  assert.match(g['no-angle'].learn, /^S\.A\.S\. needs one pair of equal angles and A\.S\.A\. two, but we know none/);
  assert.match(g.plan.learn, /AC = DF, so the copy can share side AC/);
  assert.match(g.third.learn, /How could that help\?$/);
  assert.match(g['need-angle'].learn, /^S\.A\.S\. also needs the angles between those sides/);
  assert.match(g['one-triangle'].learn, /^The Isosceles Triangle Theorem .* How could AB and AP be in one\?$/);
  assert.match(g['your-turn-why'].learn, /^Step one: .* Corresponding parts: ∡OHE = ∡DHE, as E is on HR/);
  // the kite comes back as it was: no wind or gusts the lesson never had
  assert.doesNotMatch(g.resolve.learn, /wind|gust/i);
  // the one "your turn" is the four-sided figure HORD; there is no other practice
  assert.ok(!ids.some((x) => /pak/.test(x)));
  assert.doesNotMatch(all, /\b(colour|grey|centre|metre|labelled)\b/i);
  const i = ids.indexOf('takeaway');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = (await shown(page)).replace(/\s+/g, ' ');
  assert.match(t, /S\.S\.S\. Congruence Theorem: if the three sides of one triangle are equal to the three sides of another triangle, the triangles are congruent\./);
  assert.match(t, /a triangle is rigid, a four-sided frame is not/);
  assert.match(t, /S\.A\.S\., A\.S\.A\. and S\.S\.S\. Three pairs of equal angles are not enough/);
  assert.match(t, /counts as a pair of equal sides/);
  assert.equal(g.teaser.teach, 'Next: Constructions');
  await ctx.close();
});

test('move it and watch: dragging B reshapes △ABC, the copy follows, ∡ABC = ∡APC throughout, and Continue opens', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-shape'));
  assert.equal(await settle(page), 'exploring');
  await page.waitForTimeout(300);
  assert.equal(await nextLocked(page), true);
  const reads = async () => { const m = (await flat(page)).match(/∡ABC=(\d+)°∡APC=(\d+)°/); return m && [+m[1], +m[2]]; };
  const r0 = await reads();
  assert.ok(r0 && r0[0] === r0[1], `the readings before: ${r0}`);
  await drag(page, [-1.2, 3], [-0.4, 3.4]);
  await page.waitForTimeout(300);
  const r1 = await reads();
  assert.ok(r1 && r1[0] === r1[1] && r1[0] !== r0[0], `the readings after a small drag: ${r1}`);
  await drag(page, [-0.4, 3.4], [0.6, 2]);
  await page.waitForTimeout(300);
  assert.deepEqual(await reads(), [96, 96]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^For every shape where BP crosses AC, the same steps go through/);
  // dragged far off, B stops at the edge of its range: BP still crosses AC between A and C
  await drag(page, [0.6, 2], [6, -4]);
  await page.waitForTimeout(300);
  const b = await page.evaluate(() => window.scene.mobs.find((m) => m.attrs && m.attrs.role === 'slider').p.slice());
  assert.deepEqual(b, [1.2, 1.6]);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('color-linked captions: a part is named in its color, never more than three tinted symbols, never green or red', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const tinted = () => page.evaluate(() => {
    const cap = document.querySelector('#caption');
    // one symbol per tinted word span; inside a formula, the glyphs of one color in one formula are one symbol
    const out = [], inTex = new Map();
    for (const el of cap.querySelectorAll('*')) {
      const c = el.style && el.style.color;
      if (!c) continue;
      let up = el.parentElement, nested = false;
      while (up && up !== cap) { if (up.style && up.style.color) { nested = true; break; } up = up.parentElement; }
      if (nested) continue;
      const tex = el.closest('.katex');
      if (!tex) { out.push({ text: el.textContent.trim(), color: c }); continue; }
      const hit = [...inTex.keys()].find((k) => k[0] === tex && k[1] === c);
      if (hit) inTex.get(hit).text += el.textContent.trim(); else { const o = { text: el.textContent.trim(), color: c }; inTex.set([tex, c], o); out.push(o); }
    }
    return out;
  });
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    const ts = await tinted();
    const syms = new Set(ts.flatMap((x) => x.text.split(/[=≅]/).map((y) => y.trim()).filter(Boolean)));
    assert.ok(syms.size <= 3, `${id}: ${[...syms].join(', ')}`);
    for (const x of ts) assert.ok(!/131, 193, 103|252, 98, 85/.test(x.color), `${id}: ${x.text} is green or red`);
  }
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); return tinted(); };
  const has = (ts, text, rgb) => ts.some((x) => x.text === text && x.color === rgb);
  const GOLD = 'rgb(240, 172, 95)', TEAL = 'rgb(92, 208, 179)', PINK = 'rgb(238, 143, 198)', LAV = 'rgb(192, 140, 232)', VIOLET = 'rgb(140, 147, 245)', BLUE = 'rgb(88, 196, 221)';
  let ts = await at('straws');
  assert.equal(ts.length, 0, 'nothing is named in color before the proof figure');
  ts = await at('plan');
  assert.ok(has(ts, 'AC', VIOLET), 'plan: AC violet');
  ts = await at('build-ray');
  assert.ok(has(ts, 'AC', VIOLET) && has(ts, '∠D', TEAL), 'build-ray: AC violet, ∠D teal');
  ts = await at('build-p');
  assert.ok(has(ts, 'AP', GOLD) && has(ts, 'DE', GOLD), 'build-p: AP and DE gold');
  ts = await at('ab-ap');
  assert.ok(has(ts, 'AB', GOLD) && has(ts, 'AP', GOLD), 'ab-ap: AB and AP gold');
  ts = await at('bc-pc');
  assert.ok(has(ts, 'BC', PINK) && has(ts, 'PC', PINK) && has(ts, 'EF', PINK), 'bc-pc: BC, EF and PC pink');
  ts = await at('add');
  assert.ok(has(ts, '∠1', LAV) && has(ts, '∠2', LAV) && !ts.some((x) => /^[∠∡]3$/.test(x.text)), 'add: ∠1 and ∠2 lavender, ∠3 white');
  ts = await at('aaa-fig');
  assert.ok(has(ts, '∡L', TEAL) && has(ts, '∡E', LAV), 'aaa-fig: ∡L teal, ∡E lavender, ∡G white');
  ts = await at('your-turn-why');
  assert.ok(has(ts, 'HR', VIOLET) && has(ts, '∡OHE', TEAL) && has(ts, '∡DHE', TEAL), 'your-turn-why: HR violet, the angles at H teal');
  ts = await at('midpoint');
  assert.ok(has(ts, 'OE', BLUE) && has(ts, 'DE', BLUE), 'midpoint: OE and DE blue');
  await ctx.close();
});
