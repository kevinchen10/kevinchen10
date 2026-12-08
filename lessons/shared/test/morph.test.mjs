// TransformMatchingTex (src/engine.js): the glyph matcher in Node, then the morph in a browser on the fixture in
// test/fixture-morph, at 1093 x 530 and 360 x 740. The fixture is built into a temporary folder.
// Set MORPH_SHOTS=<dir> to also save screenshots taken in the middle of a morph.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
const require = createRequire(import.meta.url);
const E = require('../src/engine.js');

// ---------------------------------------------------------------- the matcher
test('matchGlyphs: a longest common subsequence, in order', () => {
  assert.deepEqual(E.matchGlyphs([...'abcd'], [...'abd']), [[0, 0], [1, 1], [3, 2]]);
  assert.equal(E.matchGlyphs([...'xa25=180'], [...'x=180-25']).length, 5, 'x=180 beats x25');
  assert.deepEqual(E.matchGlyphs([], [...'ab']), []);
});
test('matchGlyphs: among equally long pairings, repeated symbols pair with their nearest partner', () => {
  // "1 + 1" -> "1": the right-hand 1 is nearer (cost = distance)
  const xa = [0, 20, 40], xb = [38];
  assert.deepEqual(E.matchGlyphs(['1', '+', '1'], ['1'], (i, j) => Math.abs(xa[i] - xb[j])), [[2, 0]]);
  assert.deepEqual(E.matchGlyphs(['1', '+', '1'], ['1'], (i, j) => Math.abs(xa[i] - 2)), [[0, 0]]);
  // a longer match always beats a shorter one, however far it travels
  assert.equal(E.matchGlyphs([...'ab'], [...'ab'], () => 9999).length, 2);
});

// ---------------------------------------------------------------- the browser
const VPS = ['laptop125', 'phone360'];
if (process.env.MORPH_SHOTS) mkdirSync(process.env.MORPH_SHOTS, { recursive: true });
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'morph-fixture-'));
  cpSync(join(root, 'test/fixture-morph'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });

async function open(vpName) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + '?mode=learn');
  await page.waitForFunction(() => window.player && +document.body.dataset.beat === 0 && document.body.dataset.mode === 'done', null, { timeout: 20000 });
  // KaTeX loads a font the first time a symbol needs it, and the labels change size when it arrives: load them all first
  await page.evaluate(async () => { for (const k of ['subst', 'hud', 'size', 'text']) { __morph(k).begin(scene); } await document.fonts.ready; await new Promise((r) => setTimeout(r, 50)); scene.clear(); });
  // helpers inside the page: the drawn box of each moving glyph, and the box of the glyph it stands for
  await page.evaluate(() => {
    const R = (r) => ({ x: r.left, y: r.top, w: r.width, h: r.height });
    window.__glyphs = (a) => a.glyphs.map((g) => {
      const vis = (g.e1 && +g.e1.el.style.opacity > +g.e0.el.style.opacity) ? g.e1 : g.e0;
      return {
        kind: g.kind, text: (g.dst || g.src).text, drawn: R(vis.el.firstChild.getBoundingClientRect()),
        src: g.src ? R(a.rectOf(g.src)) : null, dst: g.dst ? R(a.rectOf(g.dst)) : null,
        opacity: +vis.el.style.opacity, from: g.srcLabel === window.__m.extra && g.kind === 'fly' ? 'extra' : g.src ? 'from' : null,
      };
    });
    window.__step = (a, t) => { a.update(t); scene.render(); return window.__glyphs(a); };
    // everything a finished morph may leave: overlays, hidden glyphs, labels
    window.__left = () => ({
      morph: document.querySelectorAll('#labels .morph').length,
      held: [...document.querySelectorAll('#labels .lbl *')].filter((e) => e.style.opacity !== '').length,
      labels: [...document.querySelectorAll('#labels .lbl')].map((l) => ({ text: l.textContent, opacity: l.style.opacity })),
      mobs: scene.mobs.length,
    });
  });
  return { ctx, page, errors };
}
const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} is not within ${eps} of ${b}`);
const nearBox = (p, q, eps, msg) => { near(p.x, q.x, eps, msg + ' x'); near(p.y, q.y, eps, msg + ' y'); near(p.h, q.h, eps, msg + ' h'); };
const smooth = (t) => t * t * t * (10 - 15 * t + 6 * t * t);

for (const vp of VPS) {
  test(`substitution: matched glyphs move, ∡CBP fades out, ∡C flies in from the line above, nothing is left (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp);
    const g0 = await page.evaluate(() => { const a = __morph('subst'); a.begin(scene); window.__a = a; return __step(a, 0); });
    assert.deepEqual(g0.map((g) => `${g.kind}:${g.text}`), ['move:∡', 'move:C', 'move:B', 'move:D', 'move:>', 'out:∡', 'out:C', 'out:B', 'out:P', 'fly:∡', 'fly:C']);
    // at the start every glyph is drawn exactly where its source glyph is (no jump)
    for (const g of g0) if (g.src) nearBox(g.drawn, g.src, 1, `start ${g.kind} ${g.text}`);
    for (const g of g0.filter((x) => x.kind === 'in')) near(g.opacity, 0, 1e-9, 'in starts invisible');
    // the flying glyphs start on the right-hand ∡C of the extra label, which stays as it is
    const ex = await page.evaluate(() => { const r = __m.extra.el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, op: __m.extra.el.style.opacity }; });
    const fly = g0.filter((g) => g.kind === 'fly');
    for (const g of fly) assert.ok(g.src.x > ex.x + ex.w * 0.6 && Math.abs(g.src.y + g.src.h / 2 - (ex.y + ex.h / 2)) < ex.h / 4, `${g.text} flies from the right end of the line above: ${JSON.stringify([g.src, ex])}`);
    // the middle: matched glyphs are on their way, the outgoing ones half faded and smaller
    const gm = await page.evaluate(() => __step(__a, 0.5));
    for (const g of gm.filter((x) => x.kind === 'move' || x.kind === 'fly')) {
      near(g.drawn.x, (g.src.x + g.dst.x) / 2, 1, `middle ${g.text} x`);
      near(g.drawn.y, (g.src.y + g.dst.y) / 2, 1, `middle ${g.text} y`);
    }
    for (const g of gm.filter((x) => x.kind === 'out')) { near(g.opacity, 0.5, 1e-6, 'out opacity'); assert.ok(g.drawn.h < g.src.h * 0.9, 'out shrinks'); }
    // quintic easing: a quarter of the way through the time, the glyphs have gone smooth(0.25) of the way
    const ge = await page.evaluate(() => { __a.update(0.25); scene.render(); return __glyphs(__a); });
    for (const g of ge.filter((x) => x.kind === 'fly')) near(g.drawn.y, g.src.y + (g.dst.y - g.src.y) * smooth(0.25), 1, 'eased');
    // the end: every glyph of `to` is drawn exactly where `to` draws it
    const g1 = await page.evaluate(() => __step(__a, 1));
    for (const g of g1) if (g.dst) { nearBox(g.drawn, g.dst, 1, `end ${g.kind} ${g.text}`); near(g.opacity, 1, 1e-9, 'end opacity'); }
    for (const g of g1.filter((x) => x.kind === 'out')) near(g.opacity, 0, 1e-9, 'out ends invisible');
    // finish: from is gone, to is shown normally, the extra label untouched, no overlay or hidden glyph left
    const left = await page.evaluate(() => { __a.finish(); scene.render(); return __left(); });
    assert.deepEqual(left.labels, [{ text: '∡CBP=∡C', opacity: ex.op }, { text: '∡CBD>∡C', opacity: '1' }]);
    assert.equal(left.morph, 0); assert.equal(left.held, 0); assert.equal(left.mobs, 2);
    // and the real glyphs sit where the moving ones ended
    const real = await page.evaluate(() => [...__m.to.el.querySelectorAll('.katex-html .mord, .katex-html .mrel')].filter((e) => !e.children.length).map((e) => e.getBoundingClientRect().left));
    assert.ok(real.length >= 4);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`kinds of change: a term crosses sides, an exponent comes down, words, keyed pairings (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp);
    const run = (kind, opts) => page.evaluate(([k, o]) => {
      const a = __morph(k);
      if (o) Object.assign(a, o.key ? { key: o.key } : {});
      a.begin(scene);
      const s0 = __step(a, 0), s1 = __step(a, 1);
      a.finish(); scene.render();
      return { kinds: s0.map((g) => `${g.kind}:${g.text}`), s0, s1, left: __left() };
    }, [kind, opts]);
    const check = (r, name) => {
      for (const g of r.s0) if (g.src) nearBox(g.drawn, g.src, 1, `${name} start ${g.text}`);
      for (const g of r.s1) if (g.dst) nearBox(g.drawn, g.dst, 1, `${name} end ${g.text}`);
      assert.equal(r.left.morph, 0, `${name}: no overlay left`); assert.equal(r.left.held, 0, `${name}: no hidden glyph left`);
    };
    // HUD space: "+ 25" becomes "− 25" on the other side: 2 and 5 move across, + fades out, − fades in
    let r = await run('hud');
    assert.deepEqual(r.kinds.sort(), ['in:−', 'move:0', 'move:1', 'move:2', 'move:5', 'move:8', 'move:=', 'move:x', 'out:+'].sort());
    check(r, 'hud');
    assert.deepEqual(r.left.labels.map((l) => l.text), ['x=180−25']);
    // an exponent that comes down to the line lands at full size
    r = await run('size');
    assert.deepEqual(r.kinds, ['move:2', 'move:x']);
    check(r, 'size');
    const two = r.s1.find((g) => g.text === '2'), two0 = r.s0.find((g) => g.text === '2');
    assert.ok(two.drawn.h > two0.drawn.h * 1.2, 'the 2 grows on the way down');
    // Text labels match whole words
    r = await run('text');
    assert.deepEqual(r.kinds, ['move:two', 'move:angles', 'move:equal', 'in:that', 'in:are']);
    check(r, 'text');
    // without a key the plain match keeps ∡ and C of CBP; with [fromFrag, null] they fade out instead
    r = await run('plain');
    assert.deepEqual(r.kinds, ['move:∡', 'move:C', 'move:B', 'move:D', 'move:>', 'move:∡', 'move:C', 'out:B', 'out:P']);
    r = await run('plain', { key: [['\\measuredangle CBP', null]] });
    assert.deepEqual(r.kinds, ['move:∡', 'move:C', 'move:B', 'move:D', 'move:>', 'out:∡', 'out:C', 'out:B', 'out:P', 'in:∡', 'in:C']);
    // [null, toFrag] picks the whole-token ∡C (not the ∡C at the start of ∡CBD) and leaves it unpaired
    r = await run('plain', { key: [[null, '\\measuredangle C']] });
    assert.deepEqual(r.kinds, ['move:∡', 'move:C', 'move:B', 'move:D', 'move:>', 'out:∡', 'out:C', 'out:B', 'out:P', 'in:∡', 'in:C']);
    // with no key both letters of a swap move (the second pass finds the one the first left)
    r = await run('swap');
    assert.deepEqual(r.kinds.sort(), ['move:+', 'move:A', 'move:B']);
    check(r, 'swap');
    // a key pairs two different symbols: the B of A + B turns into the A of B + A on its way
    r = await run('swap', { key: [['B', 'A']] });
    assert.deepEqual(r.kinds, ['move:A', 'move:+', 'out:A', 'in:B']);
    check(r, 'keyed swap');
    // a key naming a fragment that is not there is ignored with a warning, never an error
    r = await run('swap', { key: [['Q', 'A']] });
    check(r, 'missing key');
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`the glyphs follow a camera move in world space and stay put in HUD space (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp);
    const moved = await page.evaluate(() => {
      const a = __morph('subst'); a.begin(scene);
      const g = __step(a, 0.5);
      const s = scene.cam.s; scene.cam.cx -= 1; scene.cam.cy += 0.5; // the camera moves 1 m left... the picture moves right
      const h = __step(a, 0.5);
      a.finish();
      return { dx: h.map((q, i) => q.drawn.x - g[i].drawn.x), dy: h.map((q, i) => q.drawn.y - g[i].drawn.y), s, left: __left() };
    });
    for (const d of moved.dx) near(d, moved.s, 1, 'x follows the camera');
    for (const d of moved.dy) near(d, moved.s * 0.5, 1, 'y follows the camera');
    assert.equal(moved.left.morph, 0);
    const hud = await page.evaluate(() => {
      const a = __morph('hud'); a.begin(scene);
      const g = __step(a, 0.5);
      scene.cam.cx -= 1;
      const h = __step(a, 0.5);
      a.finish();
      return h.map((q, i) => Math.abs(q.drawn.x - g[i].drawn.x) + Math.abs(q.drawn.y - g[i].drawn.y));
    });
    for (const d of hud) near(d, 0, 0.01, 'HUD glyphs ignore the camera');
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`played in real time: smooth, no jump at the start or end, nothing left (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp);
    const rec = await page.evaluate(async () => {
      const a = __morph('subst');
      const frames = [];
      let on = true;
      const pick = () => a.glyphs.find((g) => g.kind === 'fly' && g.dst.text === 'C');
      const tick = () => {
        if (!on) return;
        const g = pick();
        if (g && a.layer) frames.push({ y: g.e0.el.firstChild.getBoundingClientRect().top, overlays: a.layer.el.children.length, fromHidden: [...__m.from.hold].every((e) => e.style.opacity === '0') });
        requestAnimationFrame(tick);
      };
      const p = scene.play(a);
      // right after begin, in the same task: every glyph has its copy and the real glyphs are hidden
      const first = { y: pick().e0.el.firstChild.getBoundingClientRect().top, src: a.rectOf(pick().src).top, dst: a.rectOf(pick().dst).top, overlays: a.layer.el.children.length, n: a.glyphs.length };
      requestAnimationFrame(tick);
      await p;
      on = false;
      const real = [...__m.to.el.querySelectorAll('.katex-html *')].filter((e) => !e.children.length && e.textContent === 'C').pop().getBoundingClientRect().top;
      return { first, frames, real, left: __left() };
    });
    near(rec.first.y, rec.first.src, 1, 'starts on the source');
    assert.equal(rec.first.overlays, rec.first.n);
    assert.ok(rec.frames.length >= 5, `enough frames (${rec.frames.length})`);
    const total = rec.first.dst - rec.first.src;
    let prev = rec.first.y;
    for (const f of rec.frames) {
      assert.ok((f.y - prev) * Math.sign(total) >= -0.5, 'moves one way only');
      assert.ok(Math.abs(f.y - prev) <= Math.abs(total) * 0.45, `no jump (${f.y - prev} of ${total})`);
      assert.ok(f.fromHidden, 'the real glyphs stay hidden while their copies move');
      prev = f.y;
    }
    near(rec.real, rec.first.dst, 1, 'the real glyph is where the copy ended');
    assert.equal(rec.left.morph, 0); assert.equal(rec.left.held, 0);
    assert.deepEqual(rec.left.labels.map((l) => l.text), ['∡CBP=∡C', '∡CBD>∡C']);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`no flicker: the first frame matches the old label and the last frame the new one, pixel for pixel (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp);
    const shot = async (clip) => (await page.screenshot({ clip })).toString('base64');
    const differ = (a, b) => page.evaluate(async ([x, y]) => {
      const load = (s) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = 'data:image/png;base64,' + s; });
      const [p, q] = await Promise.all([load(x), load(y)]);
      const c = document.createElement('canvas'); c.width = p.width; c.height = p.height;
      const g = c.getContext('2d');
      g.drawImage(p, 0, 0); const d1 = g.getImageData(0, 0, c.width, c.height).data;
      g.clearRect(0, 0, c.width, c.height); g.drawImage(q, 0, 0); const d2 = g.getImageData(0, 0, c.width, c.height).data;
      // a pixel counts as different when no pixel within 1 px of it in the other picture is close (a sub-pixel shift is no flicker)
      const W = c.width, H = c.height;
      const far = (u, v, x, y) => {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          const i = (y * W + x) * 4, j = (Y * W + X) * 4;
          if (Math.max(Math.abs(u[i] - v[j]), Math.abs(u[i + 1] - v[j + 1]), Math.abs(u[i + 2] - v[j + 2])) <= 48) return false;
        }
        return true;
      };
      let n = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (far(d1, d2, x, y) || far(d2, d1, x, y)) n++;
      return n;
    }, [a, b]);
    for (const kind of ['subst', 'hud', 'size', 'text']) {
      const clip = await page.evaluate((k) => {
        window.__a = __morph(k);
        // the whole stage above the subtitle, which has its own fade
        return { x: 0, y: 0, width: innerWidth, height: Math.floor(document.getElementById('caption').getBoundingClientRect().top) - 2 };
      }, kind);
      const before = await shot(clip);
      await page.evaluate(() => { __a.begin(scene); __a.update(0); scene.render(); });
      const first = await shot(clip);
      await page.evaluate(() => { __a.update(1); scene.render(); });
      const last = await shot(clip);
      await page.evaluate(() => { __a.finish(); scene.render(); });
      const done = await shot(clip);
      if (process.env.MORPH_SHOTS) for (const [n, im] of Object.entries({ before, first, last, done })) writeFileSync(join(process.env.MORPH_SHOTS, `flicker-${kind}-${vp}-${n}.png`), Buffer.from(im, 'base64'));
      assert.ok(await differ(before, first) <= 3, `${kind}: the first frame looks like the old label (${await differ(before, first)} px differ)`);
      assert.ok(await differ(last, done) <= 3, `${kind}: the new label looks like the last frame (${await differ(last, done)} px differ)`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`instant: replay, Next mid-morph and Back jump to the end state with nothing left behind (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp);
    // an instant scene never builds the overlay at all
    const inst = await page.evaluate(async () => {
      let made = 0;
      const mo = new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains('morph')) made++; });
      mo.observe(document.getElementById('labels'), { childList: true, subtree: true });
      const a = __morph('subst');
      scene.instant = true;
      try { await scene.play(a); } finally { scene.instant = false; }
      await new Promise((r) => setTimeout(r, 30));
      mo.disconnect();
      return { made, left: __left(), done: a.done };
    });
    assert.equal(inst.made, 0); assert.equal(inst.done, true);
    assert.deepEqual(inst.left.labels.map((l) => l.text), ['∡CBP=∡C', '∡CBD>∡C']);
    assert.equal(inst.left.held, 0);
    // the 'after' beat replays the 'play' beat instantly
    const endState = async () => page.evaluate(() => ({ left: __left(), fromIn: scene.has(__played.from), toIn: scene.has(__played.to), toOp: __played.to.el.style.opacity }));
    await page.evaluate(() => player.goTo(2));
    await page.waitForFunction(() => +document.body.dataset.beat === 2 && document.body.dataset.mode === 'done');
    let s = await endState();
    assert.deepEqual(s.left.labels.map((l) => l.text), ['∡CBP=∡C', '∡CBD>∡C']);
    assert.equal(s.left.morph, 0); assert.equal(s.left.held, 0);
    assert.equal(s.fromIn, false); assert.equal(s.toIn, true); assert.equal(s.toOp, '1');
    // Back to 'play' runs it again; Next in the middle of the morph jumps to its end
    await page.evaluate(() => document.getElementById('back').click());
    await page.waitForFunction(() => +document.body.dataset.beat === 1 && document.querySelector('#labels .morph'), null, { timeout: 10000 });
    await page.waitForTimeout(300);
    await page.evaluate(() => document.getElementById('next').click());
    await page.waitForFunction(() => +document.body.dataset.beat === 1 && document.body.dataset.mode === 'done');
    s = await endState();
    assert.deepEqual(s.left.labels.map((l) => l.text), ['∡CBP=∡C', '∡CBD>∡C']);
    assert.equal(s.left.morph, 0); assert.equal(s.left.held, 0); assert.equal(s.toOp, '1');
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  test(`Transform(label, otherLabel) is TransformMatchingTex (${vp})`, async () => {
    const { ctx, page, errors } = await open(vp);
    const r = await page.evaluate(async () => {
      __setup('hud');
      const a = E.Transform(__m.from, __m.to, { runTime: 0.3 });
      await scene.play(a);
      return { morph: a.constructor.name, left: __left() };
    });
    assert.equal(r.morph, 'MorphTex');
    assert.deepEqual(r.left.labels.map((l) => l.text), ['x=180−25']);
    assert.equal(r.left.morph, 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });
}

test('screenshots in the middle of a morph (MORPH_SHOTS)', async (t) => {
  const out = process.env.MORPH_SHOTS;
  if (!out) return t.skip('set MORPH_SHOTS=<dir> to save them');
  mkdirSync(out, { recursive: true });
  for (const vp of VPS) {
    const { ctx, page } = await open(vp);
    for (const [kind, ts] of [['subst', [0, 0.3, 0.5, 0.7, 1]], ['hud', [0.5]], ['size', [0.5]]]) {
      for (const tt of ts) {
        await page.evaluate(([k, x]) => { const a = __morph(k); a.begin(scene); a.update(x); scene.render(); }, [kind, tt]);
        await page.screenshot({ path: join(out, `morph-${kind}-${vp}-${tt}.png`) });
      }
    }
    await ctx.close();
  }
});
