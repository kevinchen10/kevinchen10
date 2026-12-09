import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = join(here, '..', 'shared');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the quote is looked up by folder name; "../shared/src/ch6.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch12l5-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '12-5-secant-angles');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 34;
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
// the text as read on screen: KaTeX's hidden MathML copy is left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function keys(page, sel, key, n) {
  await page.locator(sel).first().focus();
  for (let i = 0; i < n; i++) await page.keyboard.press(key);
  await page.waitForTimeout(150);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); }
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(150);
}
// the handle P walks through spots (world coordinates), starting where it sits
async function walk(page, spots) { for (let i = 1; i < spots.length; i++) await dragWorld(page, spots[i - 1], spots[i]); }
const SPOTS = {
  'inside-drag': [[0.8, -0.5], [-1.2, 0.6], [1, 1.2], [0.3, -1.6]],
  'outside-drag': [[0, -4.2], [0.5, -3.6], [-0.5, -4.5], [0.5, -4.4]],
};
async function explore(page, id) {
  if (!SPOTS[id]) throw new Error(`no explore for ${id}`);
  return walk(page, SPOTS[id]);
}
const OPT = { 'sum-guess': ['same', 'more'], 'ext-guess': ['sum', 'diff'], 'outside-guess': ['diff', 'sum'], 'your-turn': ['r90', 'r180'] };
async function answer(page, id, wrong) {
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}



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
  assert.equal(beats[1].id, 'escher');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Secant Angles');
  assert.equal(await page.title(), 'Secant Angles');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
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
          await page.waitForTimeout(300);
          if (await nextLocked(page)) await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true', null, { timeout: 10000 }).catch(() => {});
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['ext-guess', 'diff', /^Not a difference/], ['ext-guess', 'inner', /^Not ∡BPD, the triangle’s own angle at P/],
    ['outside-guess', 'sum', /^Not this time: the near arc takes away/], ['outside-guess', 'far', /^Close, but the near arc takes some away/],
    ['your-turn', 'r180', /^180° is the sum of the arcs\./], ['your-turn', 'r45', /^45° is a quarter of the arcs’ sum\./],
    ['sum-guess', 'more', /^The front arc does grow, but the back arc shrinks just as much/, 'escher-back'],
    ['sum-guess', 'less', /^The back arc does shrink, but the front arc grows just as much/, 'escher-back']];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re, judged] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      // the hook's guess is held: it is judged near the end, in escher-back
      if (judged) { await goTo(page, await idx(page, judged)); await settle(page); await page.waitForTimeout(200); }
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the held guess: sum-guess says it is saved and reveals nothing; escher-back judges it', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sum-guess')); await settle(page);
  await page.locator('[data-opt="same"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box/);
  await goTo(page, await idx(page, 'escher-back')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Right: exactly 120°/);
  assert.ok(await page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting 180° gets its own explanation and a red cross; 90° gets a check; the next beat shows ½ · 180° = 90°', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.match(await screen(page), /m\s*FL\s*\+\s*m\s*SA\s*=\s*180\s*[°∘]/);
  await page.locator('[data-opt="r180"]').click();
  await finishGuess(page);
  assert.equal(await text(page, '#caption'), '180° is the sum of the arcs. The angle at X is half of that sum. Here’s the step.');
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /X is inside the circle, so ∡FXL is half the sum of arc FL and arc SA.*½ · 180° = 90°\. So LS ⊥ FA\./);
  assert.match(await screen(page), /FXL\s*=\s*(1\s*2|2\s*1)\W*⋅\s*180\s*[°∘]\s*=\s*90\s*[°∘]/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="r90"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 90°/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers on screen: 60° + 60°, 120° + 0°, 89° + 31° = 120°; the proofs\' lines', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return screen(page); };
  assert.match(await at('behind-60'), /60\s*[°∘]\s*\+\s*60\s*[°∘]\s*=\s*120\s*[°∘]/);
  assert.match(await at('on-circle'), /120\s*[°∘]\s*\+\s*0\s*[°∘]\s*=\s*120\s*[°∘]/);
  let t = await at('inside-sum');
  assert.match(t, /APB\s*=\s*∡\s*ADB\s*\+\s*∡\s*CBD/); assert.match(t, /exterior angle of/);
  assert.match(await at('inside-tmt'), /APB\s*=\s*(1\s*2|2\s*1)\W*m\s*AB\s*\+\s*(1\s*2|2\s*1)\W*m\s*CD/);
  assert.match(await at('inside-card'), /APB\s*=\s*(1\s*2|2\s*1)\W*\(\s*m\s*AB\s*\+\s*m\s*CD\s*\)/);
  t = await at('outside-do');
  assert.match(t, /ADB\s*=\s*∡\s*APB\s*\+\s*∡\s*CAD/);
  assert.match(await at('outside-sub'), /APB\s*=\s*∡\s*ADB\s*[−-]\s*∡\s*CAD/);
  assert.match(await at('outside-card'), /APB\s*=\s*(1\s*2|2\s*1)\W*\(\s*m\s*AB\s*[−-]\s*m\s*CD\s*\)/);
  t = await at('escher-back');
  assert.match(t, /89\s*[°∘]\s*\+\s*31\s*[°∘]\s*=\s*120\s*[°∘]/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the drags: half the sum stays 60° inside, half the difference 60° outside, and Continue waits for three spots', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const vals = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop().replace(/∘/g, '°')]; })));
  await goTo(page, await idx(page, 'inside-drag')); assert.equal(await settle(page), 'exploring');
  let v = await vals();
  assert.equal(v.ab, '70°'); assert.equal(v.cd, '50°'); assert.equal(v.sum, '120°'); assert.equal(v.half, '60°');
  await walk(page, SPOTS['inside-drag'].slice(0, 3));
  await page.waitForTimeout(300);
  v = await vals();
  assert.equal(v.sum, '120°'); assert.equal(v.half, '60°'); assert.notEqual(v.ab, '70°');
  assert.equal(await nextLocked(page), true, 'two spots keep Continue locked');
  await walk(page, SPOTS['inside-drag'].slice(2));
  await page.waitForTimeout(400);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^The arcs trade sizes, but half their sum stays 60°/);
  await goTo(page, await idx(page, 'outside-drag')); assert.equal(await settle(page), 'exploring');
  v = await vals();
  assert.equal(v.ab, '149°'); assert.equal(v.cd, '29°'); assert.equal(v.diff, '120°'); assert.equal(v.half, '60°');
  await walk(page, SPOTS['outside-drag'].slice(0, 3));
  await page.waitForTimeout(300);
  v = await vals();
  assert.equal(v.diff, '120°'); assert.equal(v.half, '60°');
  assert.equal(await nextLocked(page), true);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need before idea before chord, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  const order = ['escher', 'six-triangles', 'center-60', 'behind-60', 'on-circle', 'sum-guess', 'secant-def', 'secant-angle', 'inside-fig',
    'inside-need', 'inside-idea', 'inside-chord', 'inside-at-b', 'ext-guess', 'inside-sum', 'inside-tmt', 'inside-card', 'inside-drag', 'outside-fig',
    'outside-guess', 'outside-idea', 'outside-chord', 'outside-at-d', 'outside-do', 'outside-sub', 'outside-tmt', 'outside-card', 'outside-drag',
    'your-turn', 'your-turn-why', 'escher-back', 'takeaway', 'teaser'];
  for (let k = 1; k < order.length; k++) before(order[k - 1], order[k]);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  for (const s of ['secant', 'secant angle', 'Inside Secant Angle Theorem', 'Outside Secant Angle Theorem', 'Exterior Angle Sum Theorem', 'Inscribed Angle Theorem', 'Circle Limit IV']) assert.ok(all.includes(s), `names ${s}`);
  // each new word is defined in the beat where it first appears
  assert.match(g['secant-def'].learn, /\*secant\*/);
  assert.match(g['secant-angle'].learn, /\*secant angle\*/);
  // exactly one your-turn beat; this lesson takes nothing back, so no confession
  assert.equal(ids.filter((id) => id === 'your-turn').length, 1);
  assert.doesNotMatch(all, /I have to confess/);
  await ctx.close();
});

test('a takeaway beat states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('escher-back'));
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /Vertex at the center/); assert.match(t, /Vertex on the circle: half of its arc/);
  assert.match(t, /Vertex inside: half the sum/); assert.match(t, /Vertex outside: half the difference, far arc minus near arc/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
