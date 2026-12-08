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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch7l2-')), '07-2-parallelograms'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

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
// the caption without KaTeX's hidden MathML copy, all white space removed (KaTeX spaces relations with margins, not spaces)
const capS = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.replace(/\s+/g, '').replace(/∘/g, '°'); }); // KaTeX draws ^\circ as ∘
// guide text without its $ signs and TeX commands, as a reader sees it
const plain = (s) => s.replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+ ?/g, '').replace(/[{}]/g, '');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// make any guess at all on the current beat
async function anyGuess(page) { const o = page.locator('[data-opt]'); if (await o.count()) await o.first().click(); else await page.locator('[data-pick]').first().click(); }
async function guessOn(vp, id, act, o) {
  o = o || await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  assert.equal(await nextLocked(o.page), true, `${id} is locked until a guess`);
  await act(o.page);
  assert.equal(await nextLocked(o.page), false, `${id} unlocks after the guess`);
  await finishGuess(o.page);
  return o;
}
// drag from one world point to another, as a learner would with a mouse
async function dragWorld(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => {
    const r = window.scene.svg.getBoundingClientRect(), s = (w) => { const v = window.scene.cam.toScreen(w); return [v[0] + r.left, v[1] + r.top]; };
    return [s(p), s(q)];
  }, [from, to]);
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const labelsText = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, '').replace(/∘/g, '°'); }));

const N = 39;
const IDS = ['quote', 'octopus', 'octo-guess', 'surprise', 'what-share', 'abcd', 'symbol', 'sides-guess', 'sides-drag', 'confess', 'diagonal-db',
  'alt-lines', 'alt-1', 'alt-2', 'asa-parts', 'asa', 'sides-thm', 'consec-guess', 'consec-why', 'consec-all', 'opp-guess', 'angles-thm',
  'diagonals', 'diag-guess', 'diag-drag', 'bisect', 'diag-angles', 'diag-proof', 'diag-thm', 'sled', 'sled-solve', 'stag-guess', 'stag-solve',
  'your-turn', 'your-turn-why', 'your-turn-pairs', 'resolve', 'takeaway', 'teaser'];
const tapOpt = (id) => (p) => p.locator(`[data-opt="${id}"]`).click();
const hudHas = (page, color) => page.evaluate((c) => { const h = document.getElementById('hud').innerHTML.toLowerCase() + document.getElementById('world').innerHTML.toLowerCase(); return h.includes(c[0]) || h.includes(c[1]); }, color);
const rows = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [e.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop()]; })));
const RED = ['#fc6255', 'rgb(252, 98, 85)'], GREEN = ['#83c167', 'rgb(131, 193, 103)'];
const OPTS = { 'octo-guess': ['a', 'b', 'c'], 'sides-guess': ['always', 'some', 'never'], 'consec-guess': ['d90', 'd180', 'd360'], 'opp-guess': ['eq', 'sum', 'none'], 'diag-guess': ['eq', 'gt', 'dep'], 'stag-guess': ['ge-et', 'ge-sa'], 'your-turn': ['x20', 'x35', 'x40'] };

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, N);
  assert.deepEqual(beats.map((b) => b.id), IDS);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(plain(b.g.learn).length <= 150, `${b.id} learn is ${plain(b.g.learn).length} characters`);
      assert.ok(plain(b.g.teach).length <= 55, `${b.id} teach is ${plain(b.g.teach).length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Parallelograms');
  assert.equal(await page.title(), 'Parallelograms');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; US spelling', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // the source's names, kept out of the code
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  assert.doesNotMatch(guide, /colour|grey|centre|metre|labelled/i);
  for (let i = 0; i < N; i++) {
    await goTo(page, i); await settle(page);
    const t = await page.evaluate(() => document.body.innerText);
    assert.doesNotMatch(t, re, `beat ${i}`);
    assert.doesNotMatch(t, /colour|grey|centre|metre|labelled/i, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle; every direction is one line on a laptop, at most two on a phone', async () => {
  for (const [vp, limit] of [[LAPTOP, 1], [PHONE, 2]]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    for (let i = 0; i < N; i++) {
      await goTo(page, i); await settle(page);
      assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
      assert.ok((await text(page, '#direction')).length > 0);
      assert.ok((await lines(page, '#direction')) <= limit, `beat ${i} direction wraps at ${vp.width}: ${await text(page, '#direction')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions fit: two lines at 1093 px, three at 360 px, before every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (let i = 0; i < N; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width}: ${await text(page, '#caption')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('on a phone, a caption never wraps inside an equation', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const eqs = () => page.evaluate(() => { const lh = parseFloat(getComputedStyle(document.querySelector('#caption')).lineHeight); return [...document.querySelectorAll('#caption .cap > .eq')].map((s) => [s.textContent.replace(/\s+/g, ' '), Math.round(s.getBoundingClientRect().height / lh)]); });
  for (const [id, want] of [['your-turn', '∡A = (x + 40)°.'], ['sled-solve', '2x + 10 = 30 − 3x,'], ['opp-guess', null], ['your-turn-why', '3x + (x + 40) = 180:']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    await page.waitForTimeout(150);
    const got = await eqs();
    assert.ok(got.length > 0 || want === null, `${id} ties its equations: ${JSON.stringify(got)}`);
    if (want) assert.ok(got.some(([t]) => t === want), `${id} keeps “${want}” together: ${JSON.stringify(got)}`);
    for (const [t, n] of got) assert.equal(n, 1, `${id}: “${t}” wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every after-guess caption fits, one pick at a time, on a laptop and a phone; each pick gets its own explanation', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const o = await open(vp, '?mode=learn');
    const seen = new Set();
    let total = 0;
    for (const [id, ids] of Object.entries(OPTS)) for (const pk of ids) {
      await guessOn(vp, id, tapOpt(pk), o);
      const c = await text(o.page, '#caption');
      seen.add(c); total++;
      assert.ok((await lines(o.page, '#caption')) <= limit, `${id}/${pk} at ${vp.width}: ${c}`);
    }
    assert.equal(seen.size, total, 'every pick gets its own explanation');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('the octopus: B is the odd one out; a pick of C hears why counting sides misleads, and why the octopus differs', async () => {
  const o = await guessOn(LAPTOP, 'octo-guess', tapOpt('c'));
  assert.match(await capS(o.page), /^Countingsides,Cistheoddone:sixsidesandadent\.Buttheoctopus’seyesworkdifferently/);
  assert.doesNotMatch(await capS(o.page), /Mostpeople/);
  assert.ok((await o.page.evaluate(() => document.body.innerText)).includes('alike to the octopus'));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('▱ABCD: AB = DC = 5.0 and AD = BC = 3.7; reshaping keeps the pairs equal and opens Continue after two corners', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sides-drag'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  let r = await rows(page);
  assert.deepEqual([r.AB, r.DC, r.AD, r.BC], ['5.0', '5.0', '3.7', '3.7']);
  assert.match(await page.evaluate(() => document.body.innerText), /corners moved: 0 of 2/);
  await dragWorld(page, [2, -1.6], [2.6, -2.2]);
  assert.match(await page.evaluate(() => document.body.innerText), /corners moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-1.6, 1.8], [-2.4, 1.4]);
  assert.match(await page.evaluate(() => document.body.innerText), /corners moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.equal(r.AB, r.DC); assert.equal(r.AD, r.BC);
  assert.notEqual(r.AB, '5.0', `the shape changed: ${JSON.stringify(r)}`);
  assert.match(await capS(page), /^EveryshapeyoumadekeptAB=DCandAD=BC/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the diagonals: AE = EC = 3.6 and DE = EB = 2.5, and they stay equal while the shape changes', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'diag-drag'));
  assert.equal(await settle(page), 'exploring');
  let r = await rows(page);
  assert.deepEqual([r.AE, r.EC, r.DE, r.EB], ['3.6', '3.6', '2.5', '2.5']);
  assert.match(await page.evaluate(() => document.body.innerText), /corners moved: 0 of 2/);
  await dragWorld(page, [2, -1.6], [2.6, -2.2]);
  await dragWorld(page, [-1.6, 1.8], [-2.4, 1.4]);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.equal(r.AE, r.EC); assert.equal(r.DE, r.EB);
  assert.notEqual(r.AE, '3.6');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the three Properties appear on cards, by name, with their statements', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (const [id, s] of [['sides-thm', 'Parallelogram Sides Property The opposite sides of a parallelogram are equal.'],
    ['angles-thm', 'Parallelogram Angles Property The opposite angles of a parallelogram are equal, and its consecutive angles are supplementary.'],
    ['diag-thm', 'Parallelogram Diagonals Property The diagonals of a parallelogram bisect each other.']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    assert.ok((await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).includes(s), `${id} shows ${s}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('SLED: x = 4 and SL = ED = 18; STAG: x = −9, GE = ET = 11, GT = 22, SA = 30, SE = EA = 15', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sled-solve')); await settle(page);
  let l = await labelsText(page);
  for (const s of ['2(x+5)=3(10−x)', '2x+10=30−3x', '5x=20', 'x=4']) assert.ok(l.includes(s), `SLED shows ${s}: ${l.join('|')}`);
  assert.equal(l.filter((s) => s === '18').length, 2);
  const o = await guessOn(LAPTOP, 'stag-guess', tapOpt('ge-sa'));
  assert.match(await capS(o.page), /^SAistheotherdiagonal,thewholeofit/);
  await goTo(o.page, await idx(o.page, 'stag-solve')); await settle(o.page);
  l = await labelsText(o.page);
  for (const s of ['x+20=2−x', '2x=−18', 'x=−9', 'GE=ET=11,GT=22', 'SA=2(6+9)=30']) assert.ok(l.includes(s), `STAG shows ${s}: ${l.join('|')}`);
  assert.equal(l.filter((s) => s === '11').length, 2);
  assert.equal(l.filter((s) => s === '15').length, 2);
  assert.deepEqual(errors, []);
  assert.deepEqual(o.errors, []);
  await ctx.close(); await o.ctx.close();
});

test('your turn: the tempting x = 20 gets its own explanation and a cross; CART then reads 105°, 75°, 105°, 75°', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', tapOpt('x20'));
  assert.match(await capS(o.page), /^x=20comesfrom3x=x\+40,treatingthetwoanglesasequal/);
  assert.ok(await hudHas(o.page, RED), 'a red cross marks the wrong pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', tapOpt('x35'));
  assert.match(await capS(o.page), /^Yes\.∠Cand∠Aareconsecutive,so3x\+\(x\+40\)=180:4x=140andx=35\.So∡C=105°and∡A=75°/);
  assert.ok(await hudHas(o.page, GREEN), 'a green check marks the right pick');
  assert.ok((await labelsText(o.page)).includes('3x+(x+40)=180'));
  await goTo(o.page, await idx(o.page, 'your-turn-why')); await settle(o.page);
  assert.match(await capS(o.page), /^CandAareneighborsinCART,so3x\+\(x\+40\)=180:4x=140,x=35/);
  assert.ok((await labelsText(o.page)).includes('4x=140,x=35'));
  await goTo(o.page, await idx(o.page, 'your-turn-pairs')); await settle(o.page);
  assert.match(await capS(o.page), /^Theequalpairsaretheoppositeangles/);
  const l = await labelsText(o.page);
  assert.equal(l.filter((s) => s === '105°').length, 2, l.join('|'));
  assert.equal(l.filter((s) => s === '75°').length, 2, l.join('|'));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('first-timer order, the one confession, and no answer given before it is asked', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  assert.equal(IDS.filter((id) => /I have to confess/.test((g[id] && g[id].learn) || '')).length, 1);
  assert.match(g.confess.learn, /^I have to confess: dragging only checks the shapes we happen to make/);
  assert.match(g['sides-drag'].learn, /^Drag the white dots at B and D/); // what the confession takes back
  for (const [id, word] of [['alt-lines', '*transversal*'], ['alt-1', '*alternate interior angles*'], ['asa', '*congruent*'], ['sides-thm', '*Parallelogram Sides Property*'], ['consec-why', '*supplementary*'], ['angles-thm', '*Parallelogram Angles Property*'], ['bisect', '*bisect*'], ['diag-thm', '*Parallelogram Diagonals Property*']]) assert.ok(g[id].learn.includes(word), `${id} defines ${word}`);
  assert.ok(g.abcd.learn.includes('“∥” means “is parallel to.”'));
  assert.ok(g.symbol.learn.includes('“▱ABCD” means “parallelogram ABCD.”'));
  const upTo = (id) => JSON.stringify(IDS.slice(1, IDS.indexOf(id)).map((x) => g[x].learn));
  assert.doesNotMatch(upTo('octo-guess'), /B is|odd one/);
  assert.doesNotMatch(upTo('sides-guess'), /AB = DC|equal/);
  assert.doesNotMatch(upTo('consec-guess'), /180/);
  assert.doesNotMatch(upTo('opp-guess'), /∡A = ∡C|opposite angles are equal/);
  assert.doesNotMatch(upTo('diag-guess'), /AE = EC|bisect|midpoint/);
  assert.doesNotMatch(upTo('your-turn'), /x = 35|105/);
  for (const id of ['octo-guess', 'sides-guess', 'consec-guess', 'opp-guess', 'diag-guess', 'stag-guess', 'your-turn']) assert.match(g[id].learn, /[Tt]ap (A, B or C|Always|90°|one of the three|one of the two|20, 35 or 40)/, `${id} says what to tap`);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = IDS.indexOf('takeaway');
  assert.equal(IDS[i + 1], 'teaser');
  assert.equal(IDS[i - 1], 'resolve');
  assert.equal(i + 2, IDS.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['In every parallelogram:', 'Both pairs of opposite sides are parallel: that is the definition.', 'Parallelogram Sides Property: the opposite sides of a parallelogram are equal.', 'its consecutive angles are supplementary (they add up to 180°)', 'Parallelogram Diagonals Property: the diagonals of a parallelogram bisect each other.']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the hook is resolved: A and B carry the marks of every property, C is no parallelogram; the teaser names the next lesson', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await goTo(page, await idx(page, 'resolve')); await settle(page);
  assert.match(await capS(page), /^Backtotheoctopus\.Tous,AandBshareallweproved/);
  await goTo(page, await idx(page, 'teaser')); await settle(page);
  assert.match(await capS(page), /^Next:oneperson,inoneroom/);
  await ctx.close();
  const t = await open(LAPTOP, '?mode=teach');
  await goTo(t.page, await idx(t.page, 'teaser')); await settle(t.page);
  assert.equal(await text(t.page, '#direction'), 'Quadrilaterals That Are Parallelograms.');
  assert.deepEqual(errors, []);
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
});
