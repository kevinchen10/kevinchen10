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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch7l6-')), '07-6-the-midsegment-theorem'); // the quote is looked up by folder name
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
  // animations 5 times faster, as check --fast plays them: the end states are the same
  await page.addInitScript(() => { let sc; Object.defineProperty(window, 'scene', { configurable: true, get: () => sc, set: (v) => { sc = v; if (v) v.timeScale = 0.2; } }); });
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
const labelsText = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\u200b/g, '').replace(/\s/g, '').replace(/∘/g, '°'); }));
// the HUD labels as a reader sees them: rows top to bottom, each row left to right (the if-then phrases move, they are not re-ordered)
const readOrder = (page) => page.evaluate(() => {
  const els = [...document.querySelectorAll('.lbl')].filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).opacity !== '0').map((e) => {
    const r = e.getBoundingClientRect(), c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove());
    return { y: r.top + r.height / 2, x: r.left, t: c.textContent.trim() };
  });
  els.sort((a, b) => (Math.abs(a.y - b.y) < 8 ? a.x - b.x : a.y - b.y));
  return els.map((e) => e.t).join(' ').replace(/\s+([,.])/g, '$1').replace(/\s+/g, ' ');
});
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));

const N = 42;
const IDS = ['quote', 'mirror', 'hook-guess', 'sight', 'sight-lines', 'need-ab', 'midpoints', 'triangle-ecd', 'define', 'how-many', 'mid-guess', 'mid-drag',
  'proof-need', 'proof-idea', 'extend', 'cong-sides', 'cong', 'equal-rf', 'parallel-rf', 'pgram', 'parallel-mn', 'half', 'theorem',
  'tua-guess', 'tua-sides', 'tua-angle', 'callback', 'your-turn', 'your-turn-solve', 'your-turn-x', 'your-turn-why',
  'any-quad', 'varignon-guess', 'varignon-drag', 'varignon-need', 'varignon-why', 'varignon-equal', 'varignon-end', 'resolve', 'resolve-drag', 'takeaway', 'teaser'];
const tapOpt = (id) => (p) => p.locator(`[data-opt="${id}"]`).click();
const hudHas = (page, color) => page.evaluate((c) => { const h = document.getElementById('hud').innerHTML.toLowerCase() + document.getElementById('world').innerHTML.toLowerCase(); return h.includes(c[0]) || h.includes(c[1]); }, color);
const rows = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [e.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop()]; })));
const RED = ['#fc6255', 'rgb(252, 98, 85)'], GREEN = ['#83c167', 'rgb(131, 193, 103)'];
const OPTS = { 'hook-guess': ['tall', 'half', 'dep'], 'how-many': ['n1', 'n2', 'n3', 'n6'], 'mid-guess': ['eq', 'half', 'none'], 'tua-guess': ['para', 'trap', 'rhom'],
  'your-turn': ['m6', 'p25', 'p45'], 'varignon-guess': ['para', 'rect', 'dep'] };
// tinted words in the caption and the direction, operators aside: at most three colored symbols in either
const tinted = (page) => page.evaluate(() => ['#caption', '#direction'].map((s) => [...document.querySelectorAll(`${s} .tint`)].map((e) => e.textContent).filter((t) => !/^[=+−∥≅⊥,.:;]+$/.test(t))));
const colorOf = (page, word) => page.evaluate((w) => { const e = [...document.querySelectorAll('#caption .tint')].find((x) => x.textContent === w); return e ? getComputedStyle(e).color : null; }, word);
const GOLD = 'rgb(240, 172, 95)', PINK = 'rgb(238, 143, 198)', TEAL = 'rgb(92, 208, 179)', LAV = 'rgb(192, 140, 232)';

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, N);
  assert.deepEqual(beats.map((b) => b.id), IDS);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(plain(b.g.learn).length <= 155, `${b.id} learn is ${plain(b.g.learn).length} characters`);
      assert.ok(plain(b.g.teach).length <= 55, `${b.id} teach is ${plain(b.g.teach).length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Midsegment Theorem');
  assert.equal(await page.title(), 'The Midsegment Theorem');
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
    assert.doesNotMatch(t, /colour|grey|centre|metre|labelled|Escher/i, `beat ${i}`);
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
      const [, dir] = await tinted(page);
      assert.ok(dir.length <= 3, `beat ${i} direction tints ${dir.join(' ')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions fit: two lines at 1093 px, three at 360 px; never more than three tinted symbols', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (let i = 0; i < N; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width}: ${await text(page, '#caption')}`);
      const [cap] = await tinted(page);
      assert.ok(cap.length <= 3, `${id} tints ${cap.join(' ')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the captions color each quantity as the figure does, from the beat it is drawn in color', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); };
  await at('sight-lines');
  assert.equal(await colorOf(page, 'E'), null, 'points stay white');
  await at('need-ab');
  assert.equal(await colorOf(page, 'AB'), GOLD);
  await at('triangle-ecd');
  assert.equal(await colorOf(page, 'CD'), PINK);
  await at('define');
  assert.equal(await colorOf(page, 'MN'), GOLD);
  assert.equal(await colorOf(page, 'PQR'), null);
  await at('mid-guess');
  assert.equal(await colorOf(page, 'QR'), PINK);
  await at('cong');
  assert.equal(await colorOf(page, '∡1'), TEAL);
  await at('parallel-rf');
  assert.equal(await colorOf(page, '∡3'), LAV);
  assert.equal(await colorOf(page, 'RF'), null, 'white sides stay white in the words');
  await at('your-turn');
  assert.equal(await colorOf(page, 'RL'), GOLD);
  assert.equal(await colorOf(page, 'TY'), PINK);
  await at('varignon-why');
  assert.equal(await colorOf(page, 'XZ'), PINK);
  assert.equal(await colorOf(page, 'GK'), GOLD);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every after-guess caption fits, one pick at a time, on a laptop and a phone; each pick gets its own explanation', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const o = await open(vp, '?mode=learn');
    const seen = new Set();
    let total = 0;
    for (const [id, ids] of Object.entries(OPTS)) for (const pk of ids) {
      if (id === 'hook-guess' && pk !== 'tall') continue; // held: one saved caption for every pick
      await guessOn(vp, id, tapOpt(pk), o);
      const c = await text(o.page, '#caption');
      seen.add(c); total++;
      assert.ok((await lines(o.page, '#caption')) <= limit, `${id}/${pk} at ${vp.width}: ${c}`);
      const [cap] = await tinted(o.page);
      assert.ok(cap.length <= 3, `${id}/${pk} tints ${cap.join(' ')}`);
    }
    assert.equal(seen.size, total, 'every pick gets its own explanation');
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('the numbers behind the figures: the mirror, △PQR, △TUA, △TYE and WXYZ', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const v = await page.evaluate(() => {
    const F = window.FIG, W = F.W, d = F.dist, r = (x, k = 100) => Math.round(x * k) / k;
    const ang = (pts) => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
      const u = [a[0] - p[0], a[1] - p[1]], w = [b[0] - p[0], b[1] - p[1]];
      return Math.round(Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI); });
    const m0 = F.mirrorAt(W.STAND);
    const walks = [W.WALK[0], -3, W.WALK[1]].map((x) => { const m = F.mirrorAt(x); return [r(m.A[1]), r(m.B[1]), r(d(m.A, m.B))]; });
    const T = W.TUA, Y = W.TYE, q = W.QUAD, mid = F.mid;
    const G = mid(q.W, q.X), H = mid(q.X, q.Y), J = mid(q.Y, q.Z), K = mid(q.Z, q.W);
    return { A: m0.A, B: m0.B, AB: r(d(m0.A, m0.B)), walks, M: W.M, N: W.N, F: W.F, MN: r(W.MN), QR: r(W.QR),
      tua: ang([T.T, T.U, T.A]), TU: r(d(T.T, T.U)), UA: r(d(T.U, T.A)),
      tye: r(d(Y.T, Y.Y) / d(mid(Y.T, Y.E), mid(Y.Y, Y.E))),
      yt: { m6: [W.YT.TY(-6), W.YT.LR(-6)], p25: [W.YT.TY(2.5), W.YT.LR(2.5)], p45: [W.YT.TY(45), W.YT.LR(45)] },
      quad: { GK: r(d(G, K)), HJ: r(d(H, J)), GH: r(d(G, H)), JK: r(d(J, K)) }, quadAng: ang([G, H, J, K]) };
  });
  assert.deepEqual(v.A, [0, 5.2]);
  assert.deepEqual(v.B, [0, 2.5]);
  assert.equal(v.AB, 2.7, 'the mirror is half of 5.4');
  for (const w of v.walks) assert.deepEqual(w, [5.2, 2.5, 2.7], 'A and B stay put wherever the person stands');
  assert.deepEqual(v.M.map((x) => Math.round(x * 100) / 100), [-2.4, 0.7]);
  assert.deepEqual(v.N.map((x) => Math.round(x * 100) / 100), [1.2, 0.7]);
  assert.deepEqual(v.F.map((x) => Math.round(x * 100) / 100), [4.8, 0.7]);
  assert.deepEqual([v.MN, v.QR], [3.6, 7.2]);
  assert.deepEqual(v.tua, [40, 70, 70]);
  assert.deepEqual([v.TU, v.UA], [5, 3.42], 'TU stands for 50, UA for 34');
  assert.equal(v.tye, 2, 'TY is drawn twice RL');
  assert.deepEqual(v.yt.m6, [34, 17]);
  assert.equal(v.yt.p25[0], v.yt.p25[1], 'x = 2.5 makes LR = TY');
  assert.equal(v.yt.p45[1], 2 * v.yt.p45[0], 'x = 45 makes LR = 2 · TY');
  assert.equal(v.quad.GK, v.quad.HJ);
  assert.equal(v.quad.GH, v.quad.JK);
  // a plain parallelogram, not a rhombus or rectangle: the picture must not suggest a special answer
  assert.deepEqual([v.quad.GK, v.quad.GH], [2.64, 3.39]);
  assert.deepEqual(v.quadAng, [110, 70, 110, 70]);
  await ctx.close();
});

test('mid-drag: QR ÷ MN reads 2.00; Continue opens after two corners move, and the ratio stays 2.00', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'mid-drag'));
  assert.equal(await settle(page), 'exploring');
  let r = await rows(page);
  assert.deepEqual([r.MN, r.QR, r.ratio], ['3.6', '7.2', '2.00']);
  assert.match(await bodyText(page), /corners moved: 0 of 2/);
  await dragWorld(page, [-1.2, 3.2], [1.0, 3.0]);
  assert.equal(await nextLocked(page), true, 'one corner is not enough');
  await dragWorld(page, [3.6, -1.8], [2.8, -2.4]);
  assert.match(await bodyText(page), /corners moved: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  r = await rows(page);
  assert.equal(r.ratio, '2.00');
  assert.notEqual(r.MN, '3.6');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: RF = PM becomes RF = MQ; MN = ½ MF becomes MN = ½ QR; the theorem on its card', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'cong')); await settle(page);
  let l = await labelsText(page);
  for (const s of ['MN=NF,PN=NR', '∡1=∡2', '△PMN≅△RFN']) assert.ok(l.includes(s), `${s} in ${l.join('|')}`);
  await goTo(page, await idx(page, 'equal-rf')); await settle(page);
  l = await labelsText(page);
  assert.ok(l.includes('RF=MQ') && l.includes('PM=MQ') && !l.includes('RF=PM'), l.join('|'));
  await goTo(page, await idx(page, 'parallel-rf')); await settle(page);
  l = await labelsText(page);
  assert.ok(l.includes('∡3=∡4') && l.includes('MQ∥RF'), l.join('|'));
  await goTo(page, await idx(page, 'pgram')); await settle(page);
  assert.ok((await bodyText(page)).includes('Parallel-and-Equal Test A quadrilateral is a parallelogram if two opposite sides are both parallel and equal.'));
  await goTo(page, await idx(page, 'half')); await settle(page);
  l = await labelsText(page);
  assert.ok(l.includes('MN=21QR') && !l.includes('MN=21MF') && l.includes('MF=QR'), l.join('|'));
  await goTo(page, await idx(page, 'theorem')); await settle(page);
  assert.ok((await bodyText(page)).includes('The Midsegment Theorem A midsegment of a triangle is parallel to the third side and half as long.'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('△TUA: RUMN is a parallelogram; TU = 50, UA = 34 (17 flies in for RN), UM = 17, ∡RNM = 70°', async () => {
  let o = await guessOn(LAPTOP, 'tua-guess', tapOpt('trap'));
  assert.match(await capS(o.page), /^Bothmidsegmentsgiveaparallelpair/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'tua-guess', tapOpt('para'));
  assert.match(await capS(o.page), /^Yes\./);
  assert.ok(await hudHas(o.page, GREEN), 'a green check marks the right pick');
  await goTo(o.page, await idx(o.page, 'tua-sides')); await settle(o.page);
  let l = await labelsText(o.page);
  for (const s of ['TU=2⋅25=50', 'UA=2⋅17=34', 'TU=50', 'UA=34', '25', '17']) assert.ok(l.includes(s), `${s} in ${l.join('|')}`);
  assert.ok(!l.includes('UA=2⋅RN'), '17 took the place of RN');
  await goTo(o.page, await idx(o.page, 'tua-angle')); await settle(o.page);
  l = await labelsText(o.page);
  for (const s of ['UM=RN=17', '∡RNM=∡U=70°']) assert.ok(l.includes(s), `${s} in ${l.join('|')}`);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('your turn: the tempting x = 45 gets its own explanation and a cross; x = −6 a check; then the algebra', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', tapOpt('p45'));
  assert.match(await capS(o.page), /^x=45makesLRtwiceTY/);
  assert.ok(await hudHas(o.page, RED), 'a red cross marks the wrong pick');
  await goTo(o.page, await idx(o.page, 'your-turn-why')); await settle(o.page);
  assert.match(await capS(o.page), /^Whynot45\?Itcamefrom3x\+35=2\(x\+40\),whichdoublesthesideTY/);
  let l = await labelsText(o.page);
  assert.ok(l.includes('3x+35=2(x+40)') && l.includes('TY=2⋅LR'), l.join('|'));
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', tapOpt('m6'));
  assert.match(await capS(o.page), /^Yes,x=−6/);
  assert.ok(await hudHas(o.page, GREEN), 'a green check marks the right pick');
  await goTo(o.page, await idx(o.page, 'your-turn-solve')); await settle(o.page);
  l = await labelsText(o.page);
  for (const s of ['x+40=2(3x+35)', 'x+40=6x+70']) assert.ok(l.includes(s), `${s} in ${l.join('|')}`);
  assert.ok(!l.includes('TY=2⋅LR'), 'the expressions took the places of TY and LR');
  assert.ok(!l.includes('x=−6'), 'x is found in the next beat');
  await goTo(o.page, await idx(o.page, 'your-turn-x')); await settle(o.page);
  l = await labelsText(o.page);
  for (const s of ['−30=5x', 'x=−6', 'TY=−6+40=34', 'LR=3(−6)+35=17']) assert.ok(l.includes(s), `${s} in ${l.join('|')}`);
  assert.ok(!l.includes('TY=x+40'), 'x was replaced in the label');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the midpoint parallelogram: GK = ½ XZ and HJ = ½ XZ merge into GK = HJ, then the test card', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'varignon-why')); await settle(page);
  let l = await labelsText(page);
  assert.ok(l.includes('GK=21XZ') && l.includes('HJ=21XZ'), l.join('|'));
  await goTo(page, await idx(page, 'varignon-equal')); await settle(page);
  l = await labelsText(page);
  assert.ok(l.includes('GK=HJ') && !l.includes('HJ=21XZ'), l.join('|'));
  await goTo(page, await idx(page, 'varignon-end')); await settle(page);
  assert.ok((await bodyText(page)).includes('Parallel-and-Equal Test'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the hook is held, then resolved: a wrong pick is answered in blue; walking away keeps AB at 2.7', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await goTo(o.page, await idx(o.page, 'hook-guess')); await settle(o.page);
  await o.page.locator('[data-opt="dep"]').click();
  await finishGuess(o.page);
  assert.match(await capS(o.page), /^Saved:we’llcheckyourpickattheend/);
  await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page);
  assert.match(await capS(o.page), /^Halfyourheight\./);
  assert.equal(await o.page.locator('[data-opt="dep"]').count(), 1, 'the boxes are back with the pick');
  await goTo(o.page, await idx(o.page, 'resolve-drag'));
  assert.equal(await settle(o.page), 'exploring');
  let r = await rows(o.page);
  assert.deepEqual([r.dist, r.AB], ['4.0', '2.7']);
  await dragWorld(o.page, [-4, 0], [-6, 0]);
  assert.equal(await nextLocked(o.page), false);
  r = await rows(o.page);
  assert.equal(r.AB, '2.7');
  assert.notEqual(r.dist, '4.0');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
  // every pick's resolve caption fits on the narrowest phone
  for (const pk of ['tall', 'half', 'dep']) {
    const q = await open(PHONE, '?mode=learn');
    await goTo(q.page, await idx(q.page, 'hook-guess')); await settle(q.page);
    await q.page.locator(`[data-opt="${pk}"]`).click();
    await finishGuess(q.page);
    await goTo(q.page, await idx(q.page, 'resolve')); await settle(q.page); await q.page.waitForTimeout(150);
    assert.ok((await lines(q.page, '#caption')) <= 3, `resolve after ${pk}: ${await text(q.page, '#caption')}`);
    if (pk === 'half') assert.match(await capS(q.page), /^Yes,half\./);
    assert.deepEqual(q.errors, []);
    await q.ctx.close();
  }
});

test('first-timer order: no confession, every new name defined where it appears, and no answer given before it is asked', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /tap your answer|tap your guess|tap it\.|drag the marker\b/i);
  assert.doesNotMatch(all, /I have to confess/, 'nothing earlier is taken back');
  for (const [id, word] of [['define', '*midsegment*'], ['theorem', '*the Midsegment Theorem*']]) assert.ok(g[id].learn.includes(word), `${id} defines ${word}`);
  const upTo = (id) => JSON.stringify(IDS.slice(1, IDS.indexOf(id)).map((x) => g[x].learn));
  assert.doesNotMatch(upTo('hook-guess'), /half/i);
  assert.doesNotMatch(upTo('how-many'), /three midsegments|3 midsegments/i);
  assert.doesNotMatch(upTo('mid-guess'), /½|half as long|parallel to/i);
  assert.doesNotMatch(upTo('your-turn'), /x = −6/);
  assert.doesNotMatch(upTo('varignon-guess'), /GHJK is a parallelogram|always a parallelogram/i);
  // each construction opens with what we need and an idea posed as a question
  assert.ok(IDS.indexOf('proof-need') < IDS.indexOf('proof-idea') && IDS.indexOf('proof-idea') < IDS.indexOf('extend'));
  assert.ok(IDS.indexOf('varignon-need') < IDS.indexOf('varignon-why'));
  for (const id of ['proof-idea', 'varignon-need']) assert.match(g[id].learn, /\?$/, `${id} ends with a question`);
  for (const id of ['hook-guess', 'how-many', 'mid-guess', 'tua-guess', 'your-turn', 'varignon-guess']) assert.match(g[id].learn, /[Tt]ap /, `${id} says what to tap`);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = IDS.indexOf('takeaway');
  assert.equal(IDS[i + 1], 'teaser');
  assert.equal(IDS[i - 1], 'resolve-drag');
  assert.equal(i + 2, IDS.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['joins the midpoints of two sides of a triangle', 'parallel to the third side and half as long', 'you always get a parallelogram', 'a mirror half your height is enough']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the teaser points to the next chapter', async () => {
  const o = await open(PHONE, '?mode=learn');
  await goTo(o.page, await idx(o.page, 'teaser')); await settle(o.page);
  assert.match(await capS(o.page), /^Nextchapter:afamouswoodcut/);
  await o.ctx.close();
  const t = await open(LAPTOP, '?mode=teach');
  await goTo(t.page, await idx(t.page, 'teaser')); await settle(t.page);
  assert.equal(await text(t.page, '#direction'), 'Next chapter: reflections.');
  assert.deepEqual(o.errors, []);
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
});
