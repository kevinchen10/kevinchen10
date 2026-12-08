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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch10l6-')), '10-6-the-angle-bisector-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 32;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
// the KaTeX labels on stage, as plain text without spaces (a fraction reads bottom first: 3/4 is "43")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/=/g, '≠').replace(/[\s​]/g, ''); }));
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
async function tapWorld(page, a) {
  const p = await page.evaluate((x) => window.scene.cam.toScreen(x), a);
  await page.mouse.click(p[0], p[1]);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const plain = (s) => s.replace(/[​]/g, '');
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Angle Bisector Theorem');
  assert.equal(await page.title(), 'The Angle Bisector Theorem');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = /jacobs|harold|exercise \d/i;
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    for (let i = 0; i < ids.length; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        const tries = [...new Set(opts)].map((o) => () => page.locator(`[data-opt="${o}"]`).first().click());
        for (const t of tries) {
          await goTo(page, i); await settle(page);
          await t(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});


const captionOf = (page) => text(page, '#caption');
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const has = async (page, s) => { const t = (await labels(page)).map(plain); assert.ok(t.includes(s), `${s} not in ${t.join('|')}`); };

test('the plane: the held guess is saved, then judged after AD/DC = 7/8; each wrong pick gets its own reason', async () => {
  for (const [opt, re] of [['equal', /^AD = DC would need equal front edges/], ['r87', /^8\/7 pairs each piece with the far edge/], ['r78', /^You guessed .*: right\. The 7-inch edge gets the shorter piece/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'edges-guess', opt);
    assert.match(await captionOf(page), /^Saved\. Your guess waits in its box until the end/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.ok(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), 'the saved guess is back in its box');
    if (opt === 'r78') await has(page, 'DCAD=87');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the reshaping: Continue opens only after three different places; AD/DC always equals AB/BC (0.875 at the start, 1 when AB = BC)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-apex')); await settle(page);
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /tries: 0 of 3/);
  let t = (await labels(page)).map(plain);
  assert.ok(t.includes('DCAD=0.875') && t.includes('BCAB=0.875'), t.join('|'));
  await dragWorld(page, [-4, 0], [-6, 1]);
  assert.match(await bodyText(page), /tries: 1 of 3/);
  t = (await labels(page)).map(plain);
  const v = (s) => t.find((x) => x.startsWith(s));
  assert.equal(v('DCAD=').slice(5), v('BCAB=').slice(5), t.join('|'));
  assert.notEqual(v('DCAD='), 'DCAD=0.875');
  // a tap that leaves B where it is does not count
  await tapWorld(page, [-6, 1]); await page.waitForTimeout(300);
  assert.match(await bodyText(page), /tries: 1 of 3/);
  await dragWorld(page, [-6, 1], [-2, -1.5]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-2, -1.5], [-4, -1.183]);
  assert.match(await bodyText(page), /tries: 3 of 3/);
  t = (await labels(page)).map(plain);
  assert.ok(t.includes('DCAD=1') && t.includes('BCAB=1'), t.join('|'));
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /In every shape/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: not necessarily similar (A.A. and S.A.S. get their own reasons); ∡3 = ∡4, BE = BC, then AD/DC = AB/BC', async () => {
  const a = await guessWith(LAPTOP, 'similar-try', 'aa');
  assert.match(await captionOf(a.page), /^A\.A\. needs two pairs of equal angles/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'similar-try', 'sas');
  assert.match(await captionOf(b.page), /^S\.A\.S\. Similarity needs the sides around .* in proportion\. Nothing gives us that, and the angles at A and C differ: 73° and 57°/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'similar-try', 'no');
  assert.match(await captionOf(page), /^Not necessarily: only .* is sure\. Here △ABD's other angles are 73° and 82°, and △DBC's are 57° and 98°/);
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
  await at('split'); await has(page, 'DCAD=BEAB');
  await at('angles-chain'); await has(page, '∡3=∡4');
  await at('iso-sides'); await has(page, 'BE=BC');
  await at('substitute'); await has(page, 'DCAD=BCAB');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('△AON: NA = 40 (22.5 and 35 get their own reasons), then OU = 14 and UN = 16', async () => {
  const a = await guessWith(LAPTOP, 'aon-guess', 'a225');
  assert.match(await captionOf(a.page), /^22\.5 pairs .*OR.* with NA, the side it doesn't touch/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'aon-guess', 'a35');
  assert.match(await captionOf(b.page), /^35 adds 5/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'aon-guess', 'a40');
  assert.match(await captionOf(page), /^40\. The theorem gives/);
  await has(page, '2015=NA30'); await has(page, '15⋅NA=600'); await has(page, 'NA=40'); await has(page, '40');
  await goTo(page, await idx(page, 'aon-second')); await settle(page); await page.waitForTimeout(300);
  await has(page, 'AO=15+20=35'); await has(page, '35'); await has(page, 'UNOU=ANAO=87');
  await goTo(page, await idx(page, 'aon-parts')); await settle(page); await page.waitForTimeout(300);
  await has(page, '30÷15=2'); await has(page, 'OU=7⋅2=14'); await has(page, 'UN=8⋅2=16'); await has(page, '14'); await has(page, '16');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: swapping RO and RE gets its own explanation and a red cross; RO = 30 and RE = 45; △OER is isosceles', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'r45');
  const c = await captionOf(a.page);
  assert.match(c, /^That swaps them\. .*OV.* touches RO, so RO goes with the shorter piece/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'r375');
  assert.match(await captionOf(b.page), /^Equal sides would put V at the middle of OE, but 18 ≠ 27/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'r30');
  assert.match(await captionOf(page), /^Right\. .* and RO \+ RE = 120 − 18 − 27 = 75, which is 2 \+ 3 = 5 parts of 15/);
  assert.equal(await red(page), false);
  await has(page, '30'); await has(page, '45'); await has(page, 'RO+RE=75');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^Each side goes with the piece it touches/);
  await goTo(page, await idx(page, 'oer-kind')); await settle(page); await page.waitForTimeout(300);
  await has(page, 'OE=18+27=45=RE'); await has(page, '45');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the theorem card says "(in a triangle)", and the name beat recalls the earlier fact', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'theorem')); await settle(page);
  assert.match(await bodyText(page), /The Angle Bisector Theorem \(in a triangle\)/);
  await goTo(page, await idx(page, 'name')); await settle(page); await page.waitForTimeout(300);
  assert.ok((await labels(page)).map(plain).includes('eachhalfishalfthewhole'));
  assert.match(await captionOf(page), /each half of a bisected angle is half the whole/);
  await goTo(page, await idx(page, 'midpoint')); await settle(page); await page.waitForTimeout(300);
  const t = (await labels(page)).map(plain);
  assert.ok(t.includes('DCAD=1') && t.includes('BCAB=1'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['contest', 'symmetric', 'lopsided', 'flat', 'edges-guess', 'bisects', 'drag-apex', 'theorem', 'name', 'similar-try', 'need-parallel', 'idea',
    'extend', 'split', 'isosceles-guess', 'corr', 'alt', 'angles-chain', 'iso-sides', 'substitute', 'aon', 'aon-guess', 'aon-second', 'aon-parts', 'your-turn',
    'your-turn-why', 'oer-kind', 'resolve', 'midpoint', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.doesNotMatch(all, /I have to confess/);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = (await labels(page)).map(plain).join(' ');
  for (const s of ['Abisectorofatriangle', 'intheratiooftheothertwosides', 'Eachpiecegoeswiththesideittouches.']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
