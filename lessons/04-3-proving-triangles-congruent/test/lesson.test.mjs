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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch4l3-')), '04-3-proving-triangles-congruent'); // the quote is looked up by folder name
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const shown = (page) => page.evaluate(() => document.body.innerText);
async function drag(page, from, to) {
  const [a, b] = await page.evaluate(([p, q]) => [window.scene.cam.toScreen(p), window.scene.cam.toScreen(q)], [from, to]);
  await page.mouse.move(a[0], a[1]); await page.mouse.down();
  await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await page.mouse.move(b[0], b[1], { steps: 4 });
  await page.mouse.up();
}
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(200);
}
async function tapParts(page, ids) { for (const id of ids) { await tapPart(page, id); await page.waitForTimeout(100); } }


const PAIRS = { 'mark-sides': [['AC', 'AD'], ['AC', 'BC'], ['BD', 'AB']], 'mark-angles': [['CAB', 'DAB'], ['C', 'D'], ['ABC', 'ABD']] };

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 37);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'names');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Proving Triangles Congruent');
  assert.equal(await page.title(), 'Proving Triangles Congruent');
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
      if (m === 'asking') {
        // every answer gets its own caption: each option, each part, or (two-part picks) a right and two wrong pairs
        const opts = await page.$$eval('[data-opt]', (els) => els.map((e) => e.dataset.opt));
        const parts = await page.$$eval('[data-part]', (els) => [...new Set(els.map((e) => e.dataset.part))]);
        const tries = opts.length ? opts.map((o) => (p) => p.locator(`[data-opt="${o}"]`).first().click())
          : PAIRS[id] ? PAIRS[id].map((pr) => (p) => tapParts(p, pr)) : parts.map((x) => (p) => tapParts(p, [x]));
        for (let k = 0; k < tries.length; k++) {
          if (k > 0) { await goTo(page, i); await settle(page); await page.waitForTimeout(150); }
          await tries[k](page);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after try ${k}: ${await text(page, '#caption')}`);
        }
      }
    }
    // the pick-dependent caption of the step after "your turn"
    await goTo(page, await idx(page, 'your-turn'));
    await page.waitForFunction(() => document.body.dataset.beatId === 'your-turn' && document.body.dataset.mode === 'asking', null, { timeout: 30000 });
    await page.waitForTimeout(150);
    await page.locator('[data-opt="n9"]').click();
    await finishGuess(page);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForTimeout(400);
    assert.ok((await lines(page, '#caption')) <= limit, `after your-turn = n9 at ${vp.width}: ${await text(page, '#caption')}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('marking the given: AC and AD, then ∠CAB and ∠DAB; each wrong pick gets its own reason; the shared side AB', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [beatId, pick, re] of [
    ['mark-sides', ['AD', 'AC'], /^Yes: .+ will get matching marks\.$/], ['mark-sides', ['AC', 'BC'], /the side from A to C and the side from A to D/],
    ['mark-angles', ['DAB', 'CAB'], /^Yes: a bisector cuts ∠CAD into two equal halves/], ['mark-angles', ['C', 'D'], /Those halves, ∠CAB and ∠DAB, are the equal ones/],
    ['third-guess', ['AB'], /^Yes: .+\. No given is needed for that\.$/], ['third-guess', ['BC'], /^BC and BD look equal, but nothing given says so/],
    ['third-guess', ['C'], /^∠C and ∠D look equal, but nothing given says so/], ['third-guess', ['ABC'], /^∠ABC and ∠ABD look equal, but nothing given says so/],
  ]) {
    await goTo(page, await idx(page, beatId)); await settle(page);
    assert.equal(await nextLocked(page), true);
    await tapParts(page, pick.slice(0, 1));
    if (pick.length > 1) { assert.equal(await nextLocked(page), true, `${beatId}: one part must not unlock`); await tapParts(page, pick.slice(1)); }
    assert.equal(await nextLocked(page), false);
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re, `${beatId} ${pick}`);
  }
  await goTo(page, await idx(page, 'reflexive')); await settle(page); await page.waitForTimeout(200);
  const t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['3pairsmarked', 'AB=AB', 'Given:AC=AD', 'Prove:△ABC≅△ABD']) assert.ok(t.includes(s), `shows ${s}`);
  await ctx.close();
});

test('the two proofs: five rows ending in the S.A.S. Postulate, six ending in the A.S.A. Postulate', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'proof1-order')); await settle(page); await page.waitForTimeout(300);
  let t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['Given', 'Definition of angle bisector', 'Reflexive property', 'S.A.S. Postulate']) assert.ok(t.includes(s), `proof 1 shows ${s}`);
  assert.equal(await page.$$eval('[data-row][data-cell="s"]', (e) => e.length), 5);
  await goTo(page, await idx(page, 'name-order')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['Vertical Angle Theorem', 'Definition of midpoint', 'A.S.A. Postulate']) assert.ok(t.includes(s), `proof 2 shows ${s}`);
  assert.equal(await page.$$eval('[data-row][data-cell="s"]', (e) => e.length), 6);
  for (const [beatId, right, wrongs] of [['post-guess', 'sas', ['asa', 'neither']], ['post-guess2', 'asa', ['sas', 'neither']]]) {
    const seen = new Set();
    for (const o of [right, ...wrongs]) {
      await goTo(page, await idx(page, beatId)); await settle(page);
      await page.locator(`[data-opt="${o}"]`).click();
      await finishGuess(page);
      const c = await text(page, '#caption');
      if (o === right) assert.match(c, /^Yes/); else assert.doesNotMatch(c, /^Yes/);
      seen.add(c);
    }
    assert.equal(seen.size, 1 + wrongs.length, `${beatId}: every pick has its own caption`);
  }
  await ctx.close();
});

test('the lesson\'s own numbers: 2x + 3 and 30 − x give x = 9 and 21; y = −14 gives 106°', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'yt-fig')); await settle(page); await page.waitForTimeout(200);
  let t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['△CHI≅△MES', '2x+3', '30−x']) assert.ok(t.includes(s), `shows ${s}`);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['2⋅9+3=21', '30−9=21']) assert.ok(t.includes(s), `shows ${s}`);
  await goTo(page, await idx(page, 'angles-check')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '').replace(/∘/g, '°');
  for (const s of ['y=−14', '36−5(−14)=106°', '3(−14)+148=106°']) assert.ok(t.includes(s), `shows ${s}`);
  await goTo(page, await idx(page, 'your-turn-solve')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['30−3=2x+x', '27=3x', 'x=9']) assert.ok(t.includes(s), `your-turn-solve shows ${s}`);
  await goTo(page, await idx(page, 'angles-solve')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['36−148=3y+5y', '−112=8y', 'y=−14']) assert.ok(t.includes(s), `angles-solve shows ${s}`);
  await ctx.close();
});

test('moving equations: MS = CI becomes 30 − x = 2x + 3 with the lengths flying up from the sides; x and 3, 5y and 148 trade sides; −14 flies into ∡H', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    // record every TransformMatchingTex as it begins: what it turns into, each glyph that flies in (with the label it comes
    // from), and the glyphs that hop across others
    await page.evaluate(() => {
      window.__tmt = [];
      const proto = Object.getPrototypeOf(E.TransformMatchingTex(new E.Label('a'), new E.Label('b')));
      const begin = proto.begin;
      proto.begin = function (sc) {
        begin.call(this, sc);
        const src = (l) => l.content.replace(/\\textcolor\{[^}]*\}/g, '');
        window.__tmt.push({ to: src(this.to), fly: (this.glyphs || []).filter((g) => g.kind === 'fly').map((g) => [g.dst.text, src(g.srcLabel)]), arcs: (this.glyphs || []).filter((g) => g.arc).map((g) => g.dst.text).join('') });
      };
    });
    const i = await idx(page, 'your-turn');
    await page.evaluate((k) => { window.player.goTo(k); }, i); // animated, so the morphs run (not awaited: the beat waits for a guess)
    await page.waitForFunction(() => document.body.dataset.beatId === 'your-turn' && document.body.dataset.mode === 'asking', null, { timeout: 60000 });
    await page.locator('[data-opt="n21"]').click();
    await finishGuess(page);
    for (const id of ['your-turn-solve', 'your-turn-why', 'angles-too', 'angles-solve', 'angles-check']) {
      await page.evaluate(() => document.getElementById('next').click());
      await page.waitForFunction((x) => document.body.dataset.beatId === x && document.body.dataset.mode === 'done', id, { timeout: 60000 });
    }
    const log = await page.evaluate(() => window.__tmt);
    const by = (re) => log.find((r) => re.test(r.to));
    // each glyph lands where its own expression goes: "2x + 3" from side CI, "30 − x" from side MS
    const from = (r) => r.fly.map(([t, l]) => `${t}<${l.replace(/[^\w−-]/g, '')}`).join(' ');
    assert.equal(from(by(/^\{30 - x\} = \{2x \+ 3\}$/)), '3<30-x 0<30-x −<30-x x<30-x 2<2x3 x<2x3 +<2x3 3<2x3', `${vp.width}: the lengths fly up from their own sides`);
    assert.match(by(/^30 - 3 = 2x \+ x$/).arcs, /^(x3|3x)$/, `${vp.width}: x and 3 hop across the equals sign`);
    assert.equal(by(/^2 \\cdot 9 \+ 3$/).fly.map(([t, l]) => `${t}<${l}`).join(' '), '9<x = 9', `${vp.width}: the 9 comes down from the line x = 9`);
    const ang = by(/^36 - 5y = 3y \+ 148$/);
    assert.equal(ang.fly.map(([t, l]) => `${t}${l.includes('H') ? 'H' : 'E'}`).join(''), '3H6H−H5HyH3EyE+E1E4E8E', `${vp.width}: each measure flies down into its own side of the equation`);
    assert.match(by(/^36 - 148 = 3y \+ 5y$/).arcs, /5y|148/, `${vp.width}: 5y and 148 hop across the equals sign`);
    assert.equal(by(/measuredangle H = 36 - 5\(-14\)/).fly.map(([t, l]) => `${t}<${l}`).join(' '), '−<y = -14 1<y = -14 4<y = -14', `${vp.width}: −14 comes down from the line y = −14`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the proof covers every figure: dragging C keeps BC = BD, ∡C = ∡D and ∡ABC = ∡ABD; Continue opens after the drag', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'proof1-drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const read = async () => {
    const t = (await shown(page)).replace(/\s+/g, '');
    return [t.match(/BC=([\d.]+),BD=([\d.]+)/), t.match(/∡C=(\d+)∘,∡D=(\d+)∘/), t.match(/∡ABC=(\d+)∘,∡ABD=(\d+)∘/)];
  };
  const before = await read();
  for (const m of before) { assert.ok(m, 'a reading is shown'); assert.equal(m[1], m[2]); }
  await drag(page, [-3, -0.5], [-1.2, 1.8]);
  await page.waitForTimeout(300);
  const after = await read();
  for (const m of after) assert.equal(m[1], m[2], `still equal after the drag: ${m[0]}`);
  assert.notEqual(after[0][1], before[0][1], 'BC changed');
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^Wherever C goes, BC = BD/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('caption colors: a name is tinted only while the figure shows it in that color, at most three per caption', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  // the colored names in the caption, words and formulas alike: runs of characters drawn in another color than the caption's
  const tints = async () => page.evaluate(() => {
    const cap = document.getElementById('caption'), base = getComputedStyle(cap).color, out = [];
    let run = null;
    const walk = document.createTreeWalker(cap, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      if (n.parentElement.closest('.katex-mathml')) continue;
      const c = getComputedStyle(n.parentElement).color;
      for (const ch of n.data) {
        if (/\s/.test(ch) || c === base) { run = null; continue; }
        if (!run || run[1] !== c) { run = [ch, c]; out.push(run); } else run[0] += ch;
      }
    }
    return out;
  });
  // AB is white until the reflexive step turns it pink
  await goTo(page, await idx(page, 'mark-angles')); await settle(page);
  assert.deepEqual(await tints(), []);
  for (const [id, has] of [['reflexive', 'AB'], ['marks2', 'GH'], ['vertical', '∠1'], ['angles-too', '∡H']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    const t = await tints();
    assert.ok(t.some(([s]) => s === has), `${id} tints ${has}: ${JSON.stringify(t)}`);
    assert.ok(t.every(([, c]) => !/131, 193, 103|252, 98, 85/.test(c)), 'never green or red');
    assert.ok(t.every(([s]) => s !== 'H' && s !== 'C'), `${id}: white points stay white: ${JSON.stringify(t)}`);
  }
  // every caption the lesson can show holds at most three different tinted names
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const names = new Set((await tints()).map(([s]) => s));
    assert.ok(names.size <= 3, `beat ${i}: ${[...names].join(', ')}`);
  }
  await ctx.close();
});

test('your turn: 9 gets its own explanation and a cross, then the next steps solve for x and put it back', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-opt="n9"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /does give x = 9\. But 9 is x, not the length/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  assert.match((await shown(page)).replace(/\s+/g, ''), /x=9/);
  for (const k of [1, 2]) {
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(([b, d]) => +document.body.dataset.beat === b + d, [i, k]);
    await settle(page); await page.waitForTimeout(300);
  }
  assert.match(await text(page, '#caption'), /^Put x = 9 back: CI\s=\s2·9\s\+\s3\s=\s21, and MS\s=\s30\s−\s9\s=\s21/);
  await ctx.close();
  for (const [o, re] of [['n21', /^Yes: C ↔ M and I ↔ S, so MS = CI/], ['n30', /^30 appears in 30 − x, but x isn't 0\. C ↔ M and I ↔ S, so MS = CI/]]) {
    const b = await open(LAPTOP, '?mode=learn');
    await goTo(b.page, i); await settle(b.page);
    await b.page.locator(`[data-opt="${o}"]`).click();
    await finishGuess(b.page);
    assert.match(await text(b.page, '#caption'), re);
    for (const k of [1, 2]) {
      await b.page.evaluate(() => document.getElementById('next').click());
      await b.page.waitForFunction(([c, d]) => +document.body.dataset.beat === c + d, [i, k]);
      await settle(b.page); await b.page.waitForTimeout(300);
    }
    assert.match(await text(b.page, '#caption'), /^Check it: CI\s=\s2·9\s\+\s3\s=\s21/);
    await b.ctx.close();
  }
});

test('the hook and its resolution: S.W.S. is S.A.S.; the French write C.A.C.; six names line up', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [beatId, o, re] of [['name-guess', 'sas', /^Yes: Seite, Winkel, Seite/], ['name-guess', 'asa', /^W, the angle, sits in the middle/], ['french', 'cac', /^Yes: côté, angle, côté/], ['french', 'aca', /^A\.C\.A\. puts the side, côté, in the middle/]]) {
    await goTo(page, await idx(page, beatId)); await settle(page);
    await page.locator(`[data-opt="${o}"]`).click();
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
  }
  await goTo(page, await idx(page, 'meanings')); await settle(page); await page.waitForTimeout(200);
  let t = (await shown(page)).replace(/\s+/g, ' ');
  for (const s of ['Seite', 'Winkel', 'lato', 'angolo', 'kenar', 'açı', 'πλευρά', 'γωνία']) assert.ok(t.includes(s), `meanings shows ${s}`);
  await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
  t = (await shown(page)).replace(/\s+/g, '');
  for (const s of ['S.A.S.', 'S.W.S.', 'L.A.L.', 'K.A.K.', 'Π.Γ.Π.', 'C.A.C.', 'French', 'Greek']) assert.ok(t.includes(s), `resolve shows ${s}`);
  await ctx.close();
});

test('first-timer order, no confession, the takeaway and the teaser', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('names', 'name-guess'); before('ex1-fig', 'mark-sides'); before('given-prove', 'mark-sides'); before('bisect-meaning', 'mark-angles');
  before('two-not-enough', 'third-guess'); before('reflexive', 'post-guess'); before('post-guess', 'proof1'); before('ex2-angles', 'given2');
  before('reflexive', 'takeaway'); before('marks2', 'vertical'); before('vertical', 'post-guess2');
  before('proof1-order', 'proof1-drag'); before('marks2', 'mark-hf'); before('angles-too', 'angles-solve'); before('angles-solve', 'angles-check');
  before('yt-fig', 'your-turn'); before('your-turn', 'your-turn-solve'); before('your-turn-solve', 'your-turn-why'); before('meanings', 'french');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  // "free pair" is defined where every learner reads it, and vertical angles are called one, before the takeaway relies on it
  assert.match(g.reflexive.learn, /shared side is a \*free pair\*/);
  assert.match(g.vertical.learn, /Vertical Angle Theorem\)\. Crossing segments always give this pair free/);
  // the right triangles HON and RNO were a second practice problem: only the one your-turn problem remains
  assert.ok(!ids.some((x) => x.startsWith('hon')), 'no second practice figure');
  assert.equal(ids.filter((x) => x === 'your-turn').length, 1);
  assert.doesNotMatch(all, /\bround to\b/);
  assert.equal((all.match(/I have to confess/g) || []).length, 0);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.doesNotMatch(all, /\b(colour|grey|centre|metre|labelled)\b/i);
  const i = ids.indexOf('takeaway');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = (await shown(page)).replace(/\s+/g, ' ');
  assert.match(t, /S\.A\.S\.: two sides and the included angle\. A\.S\.A\.: two angles and the included side\./);
  assert.match(t, /marking the given/);
  assert.match(t, /a shared side \(by the reflexive property\) and vertical angles/);
  assert.equal(g.teaser.teach, 'Next: Proving Corresponding Parts Equal');
  await ctx.close();
});
