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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch7l1-')), '07-1-quadrilaterals'); // the quote is looked up by folder name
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




const N = 40;
const IDS = ['quote', 'window', 'unreal', 'frames', 'two-outlines', 'quadrilateral', 'abcd', 'sides-angles', 'consecutive', 'opposite', 'opp-side',
  'same-words', 'opp-angle', 'marks', 'parallelogram', 'trapezoid', 'rhombus', 'rectangle', 'square', 'name-it', 'triangle-sum', 'sum-guess', 'sum-explore',
  'diagonal', 'split', 'two-triangles', 'pieces', 'proof', 'confess', 'convex', 'side-lines', 'assume-convex', 'rect-guess', 'corollary', 'your-turn',
  'your-turn-why', 'pane-guess', 'resolve', 'takeaway', 'teaser'];
// a tap on a W.options box or on a CH7.pick item
const tapOpt = (id) => (p) => p.locator(`[data-opt="${id}"]`).click();
const tapPick = async (page, id) => { const b = await page.locator(`[data-pick="${id}"]`).first().boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); };
const hudHas = (page, color) => page.evaluate((c) => { const h = document.getElementById('hud').innerHTML.toLowerCase() + document.getElementById('world').innerHTML.toLowerCase(); return h.includes(c[0]) || h.includes(c[1]); }, color);
const rowsText = (page) => page.evaluate(() => [...document.querySelectorAll('tr[data-row]')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, '').replace(/∘/g, '°'); }));
const RED = ['#fc6255', 'rgb(252, 98, 85)'], GREEN = ['#83c167', 'rgb(131, 193, 103)'];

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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Quadrilaterals');
  assert.equal(await page.title(), 'Quadrilaterals');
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (let i = 0; i < N; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (m === 'asking') {
        await anyGuess(page);
        await finishGuess(page);
        assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('every after-guess caption fits, one pick at a time, on a laptop and a phone', async () => {
  const OPTS = { 'name-it': ['trap', 'para', 'rhom'], 'sum-guess': ['d180', 'd270', 'd360', 'dep'], 'rect-guess': ['d45', 'd90', 'd120', 'dep'], 'your-turn': ['rect', 'square', 'rhom'], 'pane-guess': ['para', 'rect', 'trap'] };
  const PICKS = { 'opp-side': ['DA', 'AB', 'CD', 'BC'], 'opp-angle': ['D', 'C', 'A', 'B'] };
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const o = await open(vp, '?mode=learn');
    const seen = new Set();
    for (const [id, ids] of Object.entries(PICKS)) for (const pk of ids) {
      await guessOn(vp, id, (p) => tapPick(p, pk), o);
      const c = await text(o.page, '#caption');
      seen.add(c);
      assert.ok((await lines(o.page, '#caption')) <= limit, `${id}/${pk} at ${vp.width}: ${c}`);
    }
    for (const [id, ids] of Object.entries(OPTS)) for (const pk of ids) {
      await guessOn(vp, id, tapOpt(pk), o);
      const c = await text(o.page, '#caption');
      seen.add(c);
      assert.ok((await lines(o.page, '#caption')) <= limit, `${id}/${pk} at ${vp.width}: ${c}`);
    }
    assert.equal(seen.size, 25, 'every pick gets its own explanation');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('ABCD: the readout shows 69°, 74°, 92° and 125°, and the sum 360°', async () => {
  const o = await guessOn(LAPTOP, 'sum-guess', tapOpt('dep'));
  assert.match(await capS(o.page), /^Afairguess:eachangledoeschange/);
  await o.page.waitForTimeout(300);
  const t = (await rowsText(o.page)).join('|');
  for (const s of [/∡A=69(\.0)?°/, /∡B=74(\.0)?°/, /∡C=92(\.0)?°/, /∡D=125(\.0)?°/, /sum=360(\.0)?°/]) assert.match(t, s);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('reshaping ABCD: Continue stays locked until two corners have moved; the sum stays 360°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sum-explore'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  assert.match(await page.evaluate(() => document.body.innerText), /corners moved: 0 of 2/);
  await dragWorld(page, [-3.6, -2.2], [-4.2, -1.0]);
  assert.match(await page.evaluate(() => document.body.innerText), /corners moved: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2.2, 2.6], [3.0, 3.0]);
  assert.match(await page.evaluate(() => document.body.innerText), /corners moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  const t = (await rowsText(page)).join('|');
  assert.match(t, /sum=360(\.0)?°/);
  assert.doesNotMatch(t, /∡A=69(\.0)?°/, `∠A changed: ${t}`);
  assert.match(await capS(page), /^Everyshapeyoumadegave360°/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('opposite: DA is opposite BC and ∠D is opposite ∠B; a wrong pick is told why', async () => {
  let o = await guessOn(LAPTOP, 'opp-side', (p) => tapPick(p, 'AB'));
  assert.match(await capS(o.page), /^ABmeetsBCatB,sothetwoareconsecutive/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'opp-angle', (p) => tapPick(p, 'D'));
  assert.match(await capS(o.page), /^Yes:∠D,acrossthefigure/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the marked trapezoid: picking Parallelogram is told that ticks only say equal, and the drawn sides lean together', async () => {
  const o = await guessOn(LAPTOP, 'name-it', tapOpt('para'));
  assert.match(await capS(o.page), /^Ticksonlysayequal,neverparallel\.Theseslantedsidesleantogether/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the proof: diagonal AC, six steps with their reasons, and the theorem card', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'proof')); await settle(page);
  assert.equal(await page.evaluate(() => new Set([...document.querySelectorAll('[data-row]')].map((e) => e.dataset.row).filter((r) => /^p\d$/.test(r))).size), 6);
  const t = await page.evaluate(() => document.body.innerText);
  for (const s of ['Given', 'Two points determine a line', 'Triangle Angle Sum Theorem', 'Addition (step 3)', 'Betweenness of Rays Theorem', 'Substitution (steps 4 and 5)', 'Quadrilateral Angle Sum Theorem']) assert.ok(t.includes(s), s);
  // on a laptop the figure stays beside the table, and the arcs ∠1 to ∠4 that steps 3 to 5 speak of are back on it
  const shown = await page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => +getComputedStyle(e).opacity > 0.5).map((e) => e.textContent.replace(/\s/g, '')));
  for (const k of ['1', '2', '3', '4']) assert.ok(shown.some((x) => x === k || x.startsWith(k + k)), `arc ${k} is labeled on the figure: ${shown.join('|')}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('rectangles: 360° ÷ 4 = 90°, and the Rectangle Corollary card', async () => {
  const o = await guessOn(LAPTOP, 'rect-guess', tapOpt('dep'));
  assert.match(await capS(o.page), /^Rectanglescomelongorshort/);
  assert.ok((await labelsText(o.page)).some((s) => s === '360°÷4=90°'));
  await goTo(o.page, await idx(o.page, 'corollary')); await settle(o.page);
  assert.match(await o.page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')), /Rectangle Corollary Each angle of a rectangle is a right angle\./);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('your turn: the tempting “Square” gets its own explanation and a cross; BOLT then shrinks into a square', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', tapOpt('square'));
  assert.match(await capS(o.page), /^Tempting,butno\.Asquarealsoneedsfourequalsides/);
  assert.ok(await hudHas(o.page, RED), 'a red cross marks the wrong pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', tapOpt('rect'));
  assert.match(await capS(o.page), /^Yes:equalanglesmakeBOLTarectangle/);
  assert.ok(await hudHas(o.page, GREEN), 'a green check marks the right pick');
  await goTo(o.page, await idx(o.page, 'your-turn-why')); await settle(o.page);
  assert.match(await capS(o.page), /^Equalanglessaynothingaboutthesides/);
  assert.ok((await labelsText(o.page)).includes('∡B=∡O=∡L=∡T'));
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('first-timer order, the one confession, and no answer given before it is asked', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  assert.equal(IDS.filter((id) => /I have to confess/.test((g[id] && g[id].learn) || '')).length, 1);
  assert.match(g.confess.learn, /^I have to confess: “a diagonal cuts it into two triangles” isn’t always true/);
  assert.match(g.diagonal.learn, /cuts ABCD into two triangles/); // what the confession takes back
  for (const [id, word] of [['quadrilateral', '*quadrilateral*'], ['abcd', '*vertices*'], ['consecutive', '*consecutive*'], ['opposite', '*opposite*'], ['parallelogram', '*parallelogram*'], ['trapezoid', '*trapezoid*'], ['rhombus', '*rhombus*'], ['rectangle', '*rectangle*'], ['square', '*square*'], ['diagonal', '*diagonal*'], ['proof', '*Quadrilateral Angle Sum Theorem*'], ['convex', '*concave*'], ['corollary', '*corollary*']]) assert.ok(g[id].learn.includes(word), `${id} defines ${word}`);
  const upTo = (id) => JSON.stringify(IDS.slice(1, IDS.indexOf(id)).map((x) => g[x].learn));
  assert.doesNotMatch(upTo('sum-guess'), /360/);
  assert.doesNotMatch(upTo('rect-guess'), /90°|rectangle[^.]*right angle/);
  assert.doesNotMatch(upTo('your-turn'), /BOLT is|BOLT can|BOLT must/);
  assert.doesNotMatch(upTo('pane-guess'), /open pane is|painted as a trapezoid/);
  assert.doesNotMatch(g['two-outlines'].learn, /trapezoid|rectangle/i);
  for (const id of ['opp-side', 'opp-angle', 'name-it', 'sum-guess', 'rect-guess', 'your-turn', 'pane-guess']) assert.match(g[id].learn, /Tap (one of the four|a name in the boxes|a size in the boxes|180°)/, `${id} says what to tap`);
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
  for (const s of ['Consecutive sides meet at a vertex; opposite sides never meet.', 'Trapezoid: exactly one pair parallel.', 'Square: both.', 'Quadrilateral Angle Sum Theorem: the sum of the measures of the angles of a quadrilateral is 360°.', 'Rectangle Corollary', 'convex (no dent)']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the hook is resolved: the open pane is a trapezoid, the closed pane a rectangle', async () => {
  let o = await guessOn(LAPTOP, 'pane-guess', tapOpt('rect'));
  assert.match(await capS(o.page), /^Therealpaneisarectangle,butswungopen/);
  await o.ctx.close();
  o = await guessOn(PHONE, 'pane-guess', tapOpt('trap'));
  assert.match(await capS(o.page), /^Yes\.Itsleftandrightedgesstandupright/);
  await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page);
  assert.match(await capS(o.page), /^Theclosedpanehasfourrightangles:arectangle.*paintedasatrapezoid/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});
