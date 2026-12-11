import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
import { tapPart } from './tap.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l5-')), '04-5-the-isosceles-triangle-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const BEATS = 39;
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
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function tapParts(page, ids) { for (const id of ids) { await tapPart(page, id); await page.waitForTimeout(150); } }
// drag the dealt cards of the sorter, one at a time, onto their boxes
async function sortCards(page, plan) {
  for (const [card, bin] of plan) {
    await page.waitForSelector(`[data-card="${card}"]`, { timeout: 15000 });
    await page.waitForTimeout(300);
    // tap the bin's empty lower-left corner: the tags already placed stack from the top and would take the tap
    const b = page.locator(`[data-bin="${bin}"]`).first(), r = await b.boundingBox();
    await b.click({ position: { x: 8, y: r.height - 8 } });
    await page.waitForTimeout(500);
  }
}
const SORT_RIGHT = [['iso', 'must'], ['lmpm', 'must'], ['ang', 'must'], ['lu', 'may'], ['pu', 'may'], ['cong', 'may']];
const SORT_U = [['iso', 'must'], ['lmpm', 'must'], ['ang', 'must'], ['lu', 'must'], ['pu', 'may'], ['cong', 'may']];
const SORT_P = [['iso', 'may'], ['lmpm', 'must'], ['ang', 'must'], ['lu', 'may'], ['pu', 'may'], ['cong', 'may']];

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
  assert.equal(beats[1].id, 'glass');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Isosceles Triangle Theorem');
  assert.equal(await page.title(), 'The Isosceles Triangle Theorem');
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (m !== 'asking') continue;
      // every answer gets its own caption: each option, each pair of sides, each kind of sorting
      let tries;
      if (id === 'lah-guess') tries = [['LA', 'LH'], ['AH', 'LA']].map((ps) => (p) => tapParts(p, ps));
      else if (id === 'plm-sort') tries = [SORT_RIGHT, SORT_U, SORT_P].map((pl) => (p) => sortCards(p, pl));
      else tries = (await page.$$eval('[data-opt]', (els) => els.map((e) => e.dataset.opt))).map((o) => (p) => p.locator(`[data-opt="${o}"]`).first().click());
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
    await page.locator('[data-opt="yes"]').click();
    await finishGuess(page);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForTimeout(400);
    assert.ok((await lines(page, '#caption')) <= limit, `after your-turn = yes at ${vp.width}: ${await text(page, '#caption')}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('every guess: each pick gets its own caption; the right ones begin with Yes or Right', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [beatId, right, wrongs] of [
    ['iso-mirror', 'same', ['other']], ['ask-angles', 'df', ['de', 'nothing']], ['pairs-guess', 'sas', ['asa']],
    ['equi-guess', 'yes', ['no', 'sometimes']], ['scalene-guess', 'no', ['yes']], ['your-turn', 'notopp', ['yes', 'noteq']],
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
  // △LAH: the two sides opposite the equal angles; the side between them gets its own reason
  for (const [ps, re] of [[['LA', 'LH'], /^Yes: .*is opposite ∠A and .*is opposite ∠H\. Equal angles face equal sides\./], [['AH', 'LA'], /joins the two equal angles, so it's opposite neither/]]) {
    await goTo(page, await idx(page, 'lah-guess')); await settle(page);
    assert.equal(await nextLocked(page), true);
    await tapParts(page, ps);
    assert.equal(await nextLocked(page), false);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
    // the yellow picks stay on screen beside the blue answer to the end of the step
    const on = await page.$$eval('[data-part][aria-pressed="true"]', (els) => els.map((e) => e.dataset.part).sort());
    assert.deepEqual(on, [...ps].sort(), 'the picks are still shown after the reveal');
  }
  // △PLM: a card about U in "must", or a card about △PLM in "may", each has its own reason
  for (const [plan, re] of [[SORT_RIGHT, /^All six right/], [SORT_U, /^LU = UM and the other facts about U look true/], [SORT_P, /^△PLM is equilateral, so it's isosceles/]]) {
    await goTo(page, await idx(page, 'plm-sort')); await settle(page);
    assert.equal(await nextLocked(page), true);
    await sortCards(page, plan);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
  }
  await ctx.close();
});

test('the lesson\'s own numbers: FED, the five-row proofs, the scalene triangle, the friend\'s angles 96.5° and 83.5°', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'fed')); await settle(page); await page.waitForTimeout(300);
  let t = await flat(page);
  assert.ok(t.includes('DEF') && t.includes('FED'), 'fed shows both readings');
  await goTo(page, await idx(page, 'proof')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['Given', 'Reflexive property', 'Symmetric property', 'S.A.S. Postulate', 'Corresponding parts of congruent triangles are equal']) assert.ok(t.includes(s), `proof shows ${s}`);
  t = t.replace(/\s+/g, '');
  for (const s of ['1.ED=EF', '2.∡E=∡E', '3.EF=ED', '4.△DEF≅△FED', '5.∡D=∡F']) assert.ok(t.includes(s), `proof shows ${s}`);
  assert.equal(await page.$$eval('[data-row][data-cell="s"]', (e) => e.length), 5);
  await goTo(page, await idx(page, 'equi-why')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['Definition of equilateral', 'Isosceles Triangle Theorem', 'Transitive property', 'Definition of equiangular']) assert.ok(t.includes(s), `equi-why shows ${s}`);
  t = t.replace(/\s+/g, '');
  for (const s of ['GH=HIandHI=GI', '∡I=∡Gand∡G=∡H', '∡I=∡H']) assert.ok(t.includes(s), `equi-why shows ${s}`);
  await goTo(page, await idx(page, 'name')); await settle(page); await page.waitForTimeout(300);
  assert.match((await shown(page)).replace(/\s+/g, ' '), /Isosceles Triangle Theorem If two sides of a triangle are equal, the angles opposite them are equal\./);
  await goTo(page, await idx(page, 'lah-fig')); await settle(page); await page.waitForTimeout(300);
  assert.match((await shown(page)).replace(/\s+/g, ' '), /Isosceles Triangle Converse If two angles of a triangle are equal, the sides opposite them are equal\./);
  await goTo(page, await idx(page, 'converse-asa')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['given', 'the same side', 'the given, backward', 'A.S.A.', 'corresponding sides']) assert.ok(t.includes(s), `converse-asa shows ${s}`);
  t = t.replace(/\s+/g, '');
  for (const s of ['∡D=∡F', 'DF=FD', '∡F=∡D', '△DEF≅△FED', 'ED=EF', '△DEF', '△FED']) assert.ok(t.includes(s), `converse-asa shows ${s}`);
  await goTo(page, await idx(page, 'scalene-guess')); await settle(page); await page.waitForTimeout(300);
  t = await flat(page);
  for (const s of ['3.5', '4.2', '3.2']) assert.ok(t.includes(s), `scalene shows ${s}`);
  await page.locator('[data-opt="no"]').click(); await finishGuess(page); await page.waitForTimeout(300);
  t = await flat(page);
  for (const s of ['79°', '47°', '54°']) assert.ok(t.includes(s), `scalene shows ${s}`);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  t = await flat(page);
  for (const s of ['∡1=96.5°', '∡2=83.5°']) assert.ok(t.includes(s), `your-turn-why ends on ${s}`);
  await goTo(page, await idx(page, 'fix')); await settle(page); await page.waitForTimeout(300);
  t = await flat(page);
  for (const s of ['∡PER=∡AER', '△PER≅△AER(S.A.S.)', '∡1=∡2(correspondingangles)', '∡1=90.0°', '∡2=90.0°']) assert.ok(t.includes(s), `fix shows ${s}`);
  await ctx.close();
});

test('your turn: "Yes" gets its own explanation and a cross, then the next step explains it again', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="yes"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Tempting, since PE = EA\. But check which angles the theorem talks about/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
  await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^The theorem gives only ∡P = ∡A, the angles opposite the equal sides\. ∠1 and ∠2 are at R/);
  await ctx.close();
  for (const [o, re] of [['notopp', /^Right: the theorem gives ∡P = ∡A/], ['noteq', /^PE = EA is given \(the gold ticks\)/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${o}"]`).click();
    await finishGuess(b.page);
    assert.match(await text(b.page, '#caption'), re);
    await b.page.evaluate(() => document.getElementById('next').click());
    await b.page.waitForFunction((k) => +document.body.dataset.beat === k + 1, i);
    await settle(b.page); await b.page.waitForTimeout(300);
    assert.match(await text(b.page, '#caption'), /^The theorem gives ∡P = ∡A \(teal\)\. But ∠1 and ∠2 depend on where R sits/);
    await b.ctx.close();
  }
});

test('first-timer order, one confession that takes back the second triangle, the takeaway and the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('glass', 'scalene-mirror'); before('scalene-mirror', 'iso-mirror'); before('iso-mirror', 'fed'); before('fed', 'ask-angles');
  before('opposite-recall', 'claim'); before('claim', 'given-prove'); before('two-names', 'pairs'); before('pairs', 'pairs-equal'); before('pairs-equal', 'pairs-guess');
  before('pairs-guess', 'proof'); before('proof-end', 'confess'); before('confess', 'name'); before('corollary-word', 'equi-guess'); before('equi-why', 'corollary1');
  before('converse', 'converse-why'); before('converse-why', 'converse-pairs'); before('converse-pairs', 'converse-asa'); before('converse-asa', 'lah-fig'); before('lah-fig', 'lah-guess'); before('lah-guess', 'corollary2'); before('corollary2', 'scalene-guess');
  before('plm-fig', 'plm-sort'); before('plm-sort', 'plm-why'); before('pea-fig', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'fix');
  before('fix', 'resolve'); before('resolve', 'takeaway');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.equal((all.match(/I have to confess/g) || []).length, 1);
  assert.match(g.confess.learn, /^I have to confess: I drew a second triangle, but there's only one/);
  assert.match(g.name.learn, /Isosceles Triangle Theorem\*\. If two sides of a triangle are equal, the angles opposite them are equal\./);
  assert.match(g['corollary-word'].learn, /called a \*corollary\*/);
  assert.match(g['lah-fig'].learn, /Isosceles Triangle Converse/);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.doesNotMatch(all, /\b(colour|grey|centre|metre|labelled)\b/i);
  const i = ids.indexOf('takeaway');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = (await shown(page)).replace(/\s+/g, ' ');
  assert.match(t, /Isosceles Triangle Theorem: if two sides of a triangle are equal, the angles opposite them are equal\./);
  assert.match(t, /Isosceles Triangle Converse: if two angles of a triangle are equal, the sides opposite them are equal\./);
  assert.match(t, /equilateral exactly when it is equiangular/);
  assert.match(t, /only of the angles opposite the equal sides/);
  assert.equal(g.teaser.teach, 'Next: The S.S.S. Congruence Theorem');
  await ctx.close();
});
