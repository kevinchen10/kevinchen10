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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l5-')), '04-5-the-isosceles-triangle-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const BEATS = 40;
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
async function drag(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => [window.scene.cam.toScreen(p), window.scene.cam.toScreen(q)], [from, to]);
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await page.mouse.move(b[0], b[1], { steps: 4 });
  await page.mouse.up();
}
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
  const re = /jacobs|harold|exercise \d/i;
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
      if (id === 'plm-sort') tries = [SORT_RIGHT, SORT_U, SORT_P].map((pl) => (p) => sortCards(p, pl));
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
    ['equi-guess', 'yes', ['no', 'sometimes']], ['your-turn', 'notopp', ['yes', 'noteq']],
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

test('the lesson\'s own numbers: FED, the five-row proofs, the converse\'s readings, the friend\'s angles 96.5° and 83.5°', async () => {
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
  await goTo(page, await idx(page, 'converse-name')); await settle(page); await page.waitForTimeout(300);
  assert.match((await shown(page)).replace(/\s+/g, ' '), /Isosceles Triangle Converse If two angles of a triangle are equal, the sides opposite them are equal\./);
  t = await flat(page);
  assert.equal((t.match(/63°/g) || []).length, 2, 'converse-name ends with both base angles 63°');
  assert.equal((t.match(/4\.5/g) || []).length, 2, 'converse-name ends with ED and EF both 4.5');
  await goTo(page, await idx(page, 'converse-asa')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['given', 'the same side', 'the given, backward', 'A.S.A.', 'corresponding sides']) assert.ok(t.includes(s), `converse-asa shows ${s}`);
  t = t.replace(/\s+/g, '');
  for (const s of ['∡D=∡F', 'DF=FD', '∡F=∡D', '△DEF≅△FED', 'ED=EF', '△DEF', '△FED']) assert.ok(t.includes(s), `converse-asa shows ${s}`);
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
  before('opposite-recall', 'claim'); before('claim', 'any-iso'); before('any-iso', 'given-prove'); before('given-prove', 'need-two');
  before('need-two', 'idea'); before('idea', 'two-names'); before('two-names', 'pairs'); before('pairs', 'pairs-equal'); before('pairs-equal', 'pairs-guess');
  before('pairs-guess', 'proof'); before('proof-end', 'confess'); before('confess', 'name'); before('corollary-word', 'equi-guess'); before('equi-why', 'corollary1');
  before('converse', 'converse-why'); before('converse-why', 'converse-pairs'); before('converse-pairs', 'converse-asa'); before('converse-asa', 'converse-name'); before('converse-name', 'corollary2'); before('corollary2', 'plm-fig');
  before('plm-fig', 'plm-sort'); before('plm-sort', 'plm-why'); before('pea-fig', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'fix');
  before('fix', 'resolve'); before('resolve', 'takeaway');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.equal((all.match(/I have to confess/g) || []).length, 1);
  assert.match(g.confess.learn, /^I have to confess: I drew a second triangle, but there's only one/);
  assert.match(g.name.learn, /Isosceles Triangle Theorem\*\. If two sides of a triangle are equal, the angles opposite them are equal\./);
  assert.match(g['corollary-word'].learn, /called a \*corollary\*/);
  assert.match(g['converse-name'].learn, /Isosceles Triangle Converse/);
  // the idea is asked before the construction is shown: the question beat names no mirror, the next one answers it
  assert.match(g.idea.learn, /\?$/);
  assert.doesNotMatch(g.idea.learn, /mirror|looking glass|FED/i);
  assert.match(g['two-names'].learn, /looking glass/);
  // exactly one "your turn"
  assert.equal(ids.filter((x) => /your-turn$/.test(x)).length, 1);
  for (const gone of ['lah-fig', 'lah-guess', 'scalene-guess']) assert.ok(!ids.includes(gone), `${gone} is gone`);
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

test('drag E: ED and EF stay equal, ∡D and ∡F stay equal, and Continue opens', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'any-iso'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  let t = await flat(page);
  assert.equal((t.match(/4\.5/g) || []).length, 2, 'ED and EF start at 4.5');
  assert.equal((t.match(/63°/g) || []).length, 2, '∡D and ∡F start at 63°');
  await drag(page, [0, 2.5], [0.8, 0.5]); // off the middle on purpose: E stays on it
  await page.waitForTimeout(300);
  t = await flat(page);
  assert.equal((t.match(/2\.8/g) || []).length, 2, `ED and EF after the drag: ${t.slice(0, 120)}`);
  assert.equal((t.match(/45°/g) || []).length, 2, '∡D and ∡F after the drag');
  const v = await page.evaluate(() => window.scene.mobs.find((m) => m.el && m.el.getAttribute && m.el.getAttribute('role') === 'slider').p);
  assert.deepEqual(v.map((x) => Math.round(x * 100) / 100), [0, 0.5]);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^However you drag it, .*But trying shapes isn't proving/);
  // Continue goes straight on to the given and the prove, with E back where it started
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.beatId === 'given-prove' && document.body.dataset.mode === 'done', null, { timeout: 60000 });
  t = await flat(page);
  assert.ok(t.includes('Given:') && t.includes('Prove:'), 'given-prove follows');
  assert.ok(!t.includes('2.8') && !t.includes('45°'), 'the readings are gone');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('moving equations: EF = ED and ∡F = ∡D come from the line above read backward; row 4 of the corollary chains row 3', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (const [id, want] of [['pairs-equal', ['ED=EFgiven', '∡E=∡Ethesameangle', 'EF=EDthegiven,backward']], ['converse-pairs', ['∡D=∡Fgiven', 'DF=FDthesameside', '∡F=∡Dthegiven,backward']], ['equi-why', ['3.∡I=∡Gand∡G=∡H', '4.∡I=∡H']]]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300);
    const t = await flat(page);
    for (const s of want) assert.ok(t.includes(s), `${id} shows ${s}`);
    // nothing is left behind by the morph: no stray copy of the line it came from
    if (id !== 'equi-why') assert.equal(t.split(want[0]).length - 1, 1, `${id}: one ${want[0]}`);
  }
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
    assert.ok(new Set(ts.map((x) => x.text)).size <= 3, `${id}: ${ts.map((x) => x.text).join(', ')}`);
    for (const x of ts) assert.ok(!/131, 193, 103|252, 98, 85/.test(x.color), `${id}: ${x.text} is green or red`);
  }
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); return tinted(); };
  const has = (ts, text, rgb) => ts.some((x) => x.text === text && x.color === rgb);
  const GOLD = 'rgb(240, 172, 95)', TEAL = 'rgb(92, 208, 179)', PINK = 'rgb(238, 143, 198)', LAV = 'rgb(192, 140, 232)';
  let ts = await at('iso-mirror');
  assert.equal(ts.length, 0, 'nothing is named in color before the corners have letters');
  ts = await at('opposite-recall');
  assert.ok(has(ts, '∠F', TEAL) && has(ts, 'DE', GOLD) && has(ts, '∠D', TEAL), 'opposite-recall: ∠F and ∠D teal, DE gold');
  ts = await at('any-iso');
  assert.ok(has(ts, '∠D', TEAL) && has(ts, '∠F', TEAL), 'any-iso: ∠D and ∠F teal');
  ts = await at('given-prove');
  assert.ok(has(ts, 'ED', GOLD) && has(ts, 'EF', GOLD), 'given-prove: ED and EF gold');
  ts = await at('pairs');
  assert.ok(has(ts, '∠E', LAV) && has(ts, 'ED', GOLD), 'pairs: ∠E lavender, ED gold');
  ts = await at('converse-pairs');
  assert.ok(ts.some((x) => x.color === PINK) && ts.some((x) => x.color === TEAL), 'converse-pairs: DF = FD pink, the angles teal');
  ts = await at('pea-fig');
  assert.ok(has(ts, 'PE', GOLD) && has(ts, 'EA', GOLD), 'pea-fig: PE and EA gold');
  ts = await at('fix');
  assert.ok(ts.some((x) => x.color === PINK), 'fix: ∡PER = ∡AER pink');
  await ctx.close();
});
