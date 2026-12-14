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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch5l2-')), '05-2-the-exterior-angle-theorem'); // the quote is looked up by folder name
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
const capS = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.replace(/[\s\u2060]+/g, '').replace(/∘/g, '°'); }); // KaTeX draws ^\circ as ∘
// guide text without its $ signs and TeX commands, as a reader sees it
const plain = (s) => s.replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+ ?/g, '').replace(/[{}]/g, '');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// make any guess at all on the current beat
async function anyGuess(page) {
  await page.locator('[data-opt]').first().click();
}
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

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 40);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(plain(b.g.learn).length <= 150, `${b.id} learn is ${plain(b.g.learn).length} characters`);
      assert.ok(plain(b.g.teach).length <= 55, `${b.id} teach is ${plain(b.g.teach).length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'ufo');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Exterior Angle Theorem');
  assert.equal(await page.title(), 'The Exterior Angle Theorem');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; US spelling', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  assert.doesNotMatch(guide, /colour|grey|centre|metre|labelled/i);
  for (let i = 0; i < n; i++) {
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
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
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
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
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
  const PICKS = { 'per-vertex': ['n1', 'n2', 'n3'], 'all-six': ['n3', 'n6', 'n9'], 'which-move': ['slide', 'fold', 'spin'], sas: ['sas', 'asa', 'sss'], 'whole-guess': ['whole', 'trans', 'three'], 'your-turn': ['less', 'eq76', 'more'] };
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const o = await open(vp, '?mode=learn');
    for (const [id, ids] of Object.entries(PICKS)) {
      for (const pk of ids) {
        await guessOn(vp, id, (p) => p.locator(`[data-opt="${pk}"]`).click(), o);
        assert.ok((await lines(o.page, '#caption')) <= limit, `${id}/${pk} at ${vp.width}: ${await text(o.page, '#caption')}`);
      }
    }
    // the held guess comes back in the resolve, one caption per pick
    for (const pk of ['yes', 'catch', 'equal']) {
      await guessOn(vp, 'always', (p) => p.locator(`[data-opt="${pk}"]`).click(), o);
      await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page);
      assert.ok((await lines(o.page, '#caption')) <= limit, `resolve/${pk} at ${vp.width}: ${await text(o.page, '#caption')}`);
    }
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('the watchers: the readouts show the three stops, 29° and 59°, then 112° and 148°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sight-angles')); await settle(page);
  let t = (await labelsText(page)).join('|');
  assert.ok(t.includes('∡1=29°') && t.includes('∡2=59°'), t);
  await goTo(page, await idx(page, 'stops')); await settle(page);
  t = (await labelsText(page)).join('|');
  assert.ok(t.includes('∡1=112°') && t.includes('∡2=148°'), t);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the held guess: "∠1 catches up" is saved, not judged, and the resolve answers it', async () => {
  const o = await guessOn(LAPTOP, 'always', (p) => p.locator('[data-opt="catch"]').click());
  assert.match(await capS(o.page), /Saved\./);
  assert.equal(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#83c167') || document.getElementById('hud').innerHTML.includes('rgb(131, 193, 103)')), false, 'no check mark yet');
  await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page);
  assert.match(await capS(o.page), /neverc?atchesup/);
  assert.match(await capS(o.page), /exteriorangleof△ABC/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('flying the object: Continue stays locked until it has been in all three places', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'fly'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-5, 5], [0, 5]);
  assert.match(await page.evaluate(() => document.body.innerText), /places tried: 2 of 3/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0, 5], [6, 5]);
  assert.match(await page.evaluate(() => document.body.innerText), /places tried: 3 of 3/);
  assert.equal(await nextLocked(page), false);
  assert.match(await capS(page), /Ineveryplace/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('reshaping the triangle: the comparisons follow C live, C snaps onto a right angle, Continue opens after all three kinds', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'reshape'));
  assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  // the measures are not on screen (their sum would give a later lesson away): read them from where the white dot at C is
  const read = async () => {
    const t = (await labelsText(page)).join('|');
    const v = await page.evaluate(() => {
      const e = document.querySelector('[aria-label^="The white dot at C"]'), b = e.getBoundingClientRect(), r = window.scene.svg.getBoundingClientRect();
      const C = window.scene.cam.toWorld([b.left + b.width / 2 - r.left, b.top + b.height / 2 - r.top]);
      return { C, m: window.EXT.reshape(C) };
    });
    return { t, C: v.C, cbd: v.m.cbd, a: v.m.a, c: v.m.c, abc: v.m.abc, kind: (t.match(/(acute|right|obtuse)triangle/) || [])[1], seen: Number((t.match(/kindsseen:(\d)of3/) || [])[1]) };
  };
  const screen = (p) => page.evaluate((w) => { const rc = window.scene.svg.getBoundingClientRect(), v = window.scene.cam.toScreen(w); return [v[0] + rc.left, v[1] + rc.top]; }, p);
  // a jump: one pointer move, so the path cannot pass a right angle on the way
  const jump = async (from, to) => { const a = await screen(from), b = await screen(to); await page.mouse.move(a[0], a[1]); await page.mouse.down(); await page.mouse.move(b[0], b[1]); await page.mouse.up(); await page.waitForTimeout(300); };
  let r = await read();
  assert.deepEqual([Math.round(r.cbd), Math.round(r.a), Math.round(r.c), r.kind], [126, 56, 70, 'acute'], r.t);
  assert.ok(r.t.includes('∡CBD>∡A') && r.t.includes('∡CBD>∡C'), r.t);
  assert.ok(!/∡(CBD|A|C)=\d/.test(r.t), `no measure is shown: ${r.t}`);
  assert.equal(r.seen, 1, r.t);
  // mid-drag: the button is still held, and the comparisons have already moved with C
  const [a, b] = [await screen([-0.6, 3.6]), await screen([-2.6, 3.0])];
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(a[0] + (b[0] - a[0]) * i / 6, a[1] + (b[1] - a[1]) * i / 6);
  await page.waitForTimeout(200);
  r = await read();
  assert.ok(Math.abs(r.a - 82) <= 1 && Math.abs(r.cbd - 147) <= 1 && r.kind === 'acute', r.t);
  await page.mouse.up();
  // straight on to an obtuse angle at A: two kinds seen, Continue still locked, and ∡CBD still beats both
  await jump([-2.6, 3.0], [-4.6, 2.4]);
  r = await read();
  assert.equal(r.kind, 'obtuse', r.t);
  assert.ok(r.a > 90 && r.cbd > r.a && r.cbd > r.c, r.t);
  assert.ok(r.t.includes('∡CBD>∡A') && r.t.includes('∡CBD>∡C'), r.t);
  assert.equal(r.seen, 2, r.t);
  assert.equal(await nextLocked(page), true, 'two kinds are not enough');
  // a few pixels off the upright line through A: C snaps onto it, a right angle at A, exactly 90°
  const off = await page.evaluate(() => 5 * window.scene.uiScale / window.scene.cam.s);
  await jump([-4.6, 2.4], [-3 - off, 2.4]);
  r = await read();
  assert.ok(Math.abs(r.C[0] + 3) < 0.02, `C snapped onto x = -3: ${r.C}`);
  assert.equal(r.kind, 'right', r.t);
  assert.ok(Math.abs(r.a - 90) < 0.5, r.t);
  assert.equal(r.seen, 3, r.t);
  assert.equal(await nextLocked(page), false);
  assert.match(await capS(page), /Itneverbreaks/);
  // near the circle on AB: a right angle at C, held while the pointer stays near it
  const q = [-0.5 + 2.5 * Math.cos(1.2) + off * 0.8 * Math.cos(1.2), 2.5 * Math.sin(1.2) + off * 0.8 * Math.sin(1.2)];
  await jump(r.C, q);
  r = await read();
  assert.equal(r.kind, 'right', r.t);
  assert.ok(Math.abs(r.c - 90) < 0.5, r.t);
  // past B: ∠CBD is acute now, and still the greater
  await jump(r.C, [3.2, 2]);
  r = await read();
  assert.ok(r.cbd < 90 && r.cbd > r.a && r.cbd > r.c && r.kind === 'obtuse', r.t);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('per vertex: one exterior angle is not enough; the second one at B is drawn', async () => {
  const o = await guessOn(LAPTOP, 'per-vertex', (p) => p.locator('[data-opt="n1"]').click());
  assert.match(await capS(o.page), /There’sasecondone:extendsideCBpastB/);
  await o.ctx.close();
});

test('the proof: S.A.S., then whole greater than its part, and a seven-step table', async () => {
  let o = await guessOn(LAPTOP, 'sas', (p) => p.locator('[data-opt="asa"]').click());
  assert.match(await capS(o.page), /A\.S\.A\.needstwopairsofequalangles/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'whole-guess', (p) => p.locator('[data-opt="whole"]').click());
  assert.match(await capS(o.page), /thewhole,∡CBD,isgreaterthanitspart,∡CBP/);
  await goTo(o.page, await idx(o.page, 'proof-table')); await settle(o.page);
  assert.equal(await o.page.evaluate(() => new Set([...document.querySelectorAll('[data-row]')].map((e) => e.dataset.row)).size), 7);
  const t = await o.page.evaluate(() => document.body.innerText);
  for (const s of ['Vertical Angle Theorem', 'S.A.S. (steps 1 and 2)', 'Betweenness of Rays Theorem', 'Whole greater than its part', 'Substitution (steps 4 and 6)']) assert.ok(t.includes(s), s);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('triangle JUD: ∡JDE = 104° and ∡JDU = 76° are given on the figure; no "find x" step', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.ok(!ids.includes('jud-x'), 'jud-x is gone');
  assert.equal(ids[ids.indexOf('jud') + 1], 'your-turn');
  await goTo(page, await idx(page, 'jud'));
  assert.equal(await settle(page), 'done');
  await page.waitForTimeout(200);
  const t = (await labelsText(page)).join('|');
  for (const s of ['104°', '76°']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.doesNotMatch(t, /x/);
  assert.doesNotMatch(JSON.stringify(await page.evaluate(() => window.LESSON.beats.map((b) => b.guide))), /3x|x = 36|x\+40|x \+ 40/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting ∡U = 76° gets its own explanation and a cross; ∡U < 104° a check', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="eq76"]').click());
  const t = await capS(o.page);
  assert.match(t, /76°belongsto∠JDU,theanglerightbeside∠JDEatD/);
  assert.match(t, /∡U<104°/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="less"]').click());
  assert.match(await capS(o.page), /Right\.For∠JDEtheangle∠Uisaremoteinteriorangle/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#83c167') || document.getElementById('hud').innerHTML.includes('rgb(131, 193, 103)')), 'a green check marks the right pick');
  assert.ok((await labelsText(o.page)).some((s) => s.includes('∡U<104°')));
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="more"]').click());
  assert.match(await capS(o.page), /Theotherwayaround/);
  await o.ctx.close();
});

test('first-timer order: each thing is shown before it is named or asked about', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('ufo', 'sight-angles'); before('sight-angles', 'stops'); before('stops', 'always'); before('always', 'fly');
  before('triangle', 'interior-exterior'); before('interior-exterior', 'exterior'); before('exterior', 'linear-pair'); before('linear-pair', 'definition');
  before('definition', 'per-vertex'); before('per-vertex', 'all-six'); before('all-six', 'remote'); before('remote', 'fly-c'); before('fly-c', 'theorem');
  before('theorem', 'proof-figure'); before('proof-figure', 'goal'); before('goal', 'which-move'); before('which-move', 'half-turn'); before('half-turn', 'midpoint'); before('midpoint', 'double'); before('vertical', 'sas'); before('sas', 'matching'); before('split', 'whole-guess'); before('proved', 'proof-table');
  before('proof-table', 'confess'); before('confess', 'other-half'); before('other-half', 'any-kind'); before('any-kind', 'reshape'); before('reshape', 'jud');
  before('jud', 'your-turn'); before('your-turn', 'your-turn-why');
  // the second proof is only stated, as the other half proved the same way
  for (const id of ['other-guess', 'other-copy', 'vertical-swap']) assert.ok(!ids.includes(id), `${id} is gone`);
  assert.equal(ids[ids.indexOf('other-half') + 1], 'any-kind');
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(plain(g.confess.learn), /^I have to confess: we proved only half/);
  assert.match(plain(g['other-half'].learn), /is proved the same way/);
  assert.doesNotMatch(JSON.stringify(g), /BNQ|ANC|∡ABQ|half turn about N/);
  // "remote" and "exterior" are defined where they first appear
  assert.match(g.exterior.learn, /\*exterior\*/); assert.match(g.remote.learn, /Remote means far away/);
  // the answer to the held guess is not given before the guess
  const early = await page.evaluate(() => { const bs = window.LESSON.beats; const k = bs.findIndex((b) => b.id === 'always'); return JSON.stringify(bs.slice(0, k).map((b) => b.guide.learn)); });
  assert.doesNotMatch(early, /always|until it flies out|stays bigger/i);
  await ctx.close();
});

test('a takeaway beat states the theorem on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['makes a linear pair', 'six exterior angles', 'remote interior angles', 'The Exterior Angle Theorem: each exterior angle of a triangle is larger than both of its remote interior angles.', 'sets a limit (a bound), not a measure']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('substitutions move symbols: after the morph, and after an instant replay, only the target line shows and no morph is left', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const morphs = () => page.evaluate(() => document.querySelectorAll('.morph').length);
    const shown = async () => (await labelsText(page)).join('|');
    for (const [id, want, gone] of [['proved', '∡CBD>∡C', ['∡CBD>∡CBP', '∡CBD=∡CBP+∡PBD']], ['other-half', '∡CBD>∡A', ['∡CBD>∡A?']]]) {
      const i = await idx(page, id);
      // animated: the beat plays its morph to the end
      await page.evaluate((k) => { window.player.goTo(k); }, i);
      assert.equal(await settle(page), 'done');
      await page.waitForTimeout(200);
      let t = await shown();
      assert.ok(t.split('|').includes(want), `${id} ends with ${want}: ${t}`);
      for (const g of gone) assert.ok(!t.split('|').includes(g), `${id}: ${g} is left on screen: ${t}`);
      assert.equal(await morphs(), 0, `${id}: a morph layer is left after the animation`);
      // instant replay: the beat is rebuilt with no animation, and the final line simply appears
      await goTo(page, i); await settle(page);
      await page.waitForTimeout(200);
      t = await shown();
      assert.ok(t.split('|').includes(want), `${id} after replay: ${t}`);
      for (const g of gone) assert.ok(!t.split('|').includes(g), `${id} after replay: ${g} is left: ${t}`);
      assert.equal(await morphs(), 0, `${id}: a morph layer is left after a replay`);
      // no glyph of the target is left hidden by the morph
      assert.equal(await page.evaluate(() => [...document.querySelectorAll('.lbl')].some((e) => [...e.querySelectorAll('*')].some((x) => x.style.opacity === '0'))), false, `${id}: a glyph is still held hidden`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
