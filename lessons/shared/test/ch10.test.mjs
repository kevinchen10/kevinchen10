// CH10 (src/ch10.js): the pure helpers in Node, then the figures in a browser on the fixture in test/fixture-ch10, driven with
// real mouse drags and clicks on a laptop (1093 x 530) and real touch drags and taps on a phone (360 x 740).
// The fixture is built into a temporary folder, so nothing is written into the repository.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
import { makeDriver } from './widget-helpers.mjs';
import { touchDrag } from './angle-helpers.mjs';
const require = createRequire(import.meta.url);
const CH10 = require('../src/ch10.js');

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-9, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };
const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// ---------------------------------------------------------------- pure helpers
test('CH10.frac: lowest terms, the sign on n, KaTeX', () => {
  assert.deepEqual(CH10.frac(560, 28), { n: 20, d: 1, tex: '20' });
  assert.deepEqual(CH10.frac(36, 48), { n: 3, d: 4, tex: '\\tfrac{3}{4}' });
  assert.deepEqual(CH10.frac(-4, 6), { n: -2, d: 3, tex: '−\\tfrac{2}{3}' });
  assert.deepEqual(CH10.frac(4, -6), { n: -2, d: 3, tex: '−\\tfrac{2}{3}' });
  assert.deepEqual(CH10.frac(0, 5), { n: 0, d: 1, tex: '0' });
  assert.equal(CH10.frac(-7, 1).tex, '−7');
  assert.equal(CH10.frac(8100, 1).tex, '8{,}100');
  assert.throws(() => CH10.frac(1, 0));
  assert.throws(() => CH10.frac(1.5, 2));
  assert.throws(() => CH10.frac(1, 2.5));
});

test('CH10.ratioTex: a fraction when one is near, else decimals', () => {
  assert.equal(CH10.ratioTex(0.875), '\\tfrac{7}{8}');
  assert.equal(CH10.ratioTex(2 / 3), '\\tfrac{2}{3}');
  assert.equal(CH10.ratioTex(Math.PI), '3.14');
  assert.equal(CH10.ratioTex(1.5), '\\tfrac{3}{2}');
  assert.equal(CH10.ratioTex(20), '20');
  assert.equal(CH10.ratioTex(7 / 3 + 5e-7), '\\tfrac{7}{3}', 'within 1e-6');
  assert.equal(CH10.ratioTex(1 / 13), '0.08', 'beyond maxDen');
  assert.equal(CH10.ratioTex(1 / 13, { maxDen: 13 }), '\\tfrac{1}{13}');
  assert.equal(CH10.ratioTex(1 / 13, { dp: 3 }), '0.077');
  assert.equal(CH10.ratioTex(-0.5), '−\\tfrac{1}{2}');
});

test('CH10.num: rounded, trailing zeros dropped, thousands grouped, true minus', () => {
  assert.equal(CH10.num(2486), '2,486');
  assert.equal(CH10.num(3.14159, { dp: 4 }), '3.1416');
  assert.equal(CH10.num(8100, { tex: true }), '8{,}100');
  assert.equal(CH10.num(-1), '−1');
  assert.equal(CH10.num(28.0), '28');
  assert.equal(CH10.num(2.5), '2.5');
  assert.equal(CH10.num(0.004), '0');
  assert.equal(CH10.num(-0.004), '0', 'no minus on a zero');
  assert.equal(CH10.num(-2.345), '−2.35', 'halves round away from zero');
  assert.equal(CH10.num(1234567.891, { dp: 1 }), '1,234,567.9');
});

test('CH10.split: the points of a parallel cut', () => {
  const { D, E } = CH10.split([-0.8, 4.4], [-4, -1.6], [4.2, -1.6], 0.4);
  closePt(D, [-2.08, 2.0]); closePt(E, [1.2, 2.0]);
  const f = CH10.split(() => [0, 0], () => [4, 0], () => [0, 4], 0.25);
  closePt(f.D, [1, 0]); closePt(f.E, [0, 1]);
});

test('CH10.foot: the foot of a perpendicular, its fraction and distance', () => {
  let r = CH10.foot([1.2, 2.0], [-0.8, 4.4], [-4, -1.6]);
  closePt(r.p, [-1.354, 3.362], 1e-3); close(r.t, 0.173, 1e-3); assert.equal(r.inside, true); close(r.d, 2.894, 1e-3);
  r = CH10.foot([-4, -1.6], [-2.08, 2.0], [1.2, 2.0]);
  closePt(r.p, [-4, 2]); close(r.t, -0.585, 1e-3); assert.equal(r.inside, false); close(r.d, 3.6);
  r = CH10.foot([1, 5], [0, 0], [1, 0]);
  assert.equal(r.inside, true, 't = 1 is inside');
});

test('CH10.sim: scale, turn, move, and turning over', () => {
  let s = CH10.sim([0, 0], [3, 0.9], [9.6, 3.2], [4.91, 3.471]);
  close(s.k, 1.5, 1e-3); close(s.deg, 160, 0.05); assert.equal(s.flip, false);
  closePt(s.map([2.9, 2.3]), [4.332, 1.446], 2e-3);
  closePt(s.map([0, 0]), [9.6, 3.2]); closePt(s.map([3, 0.9]), [4.91, 3.471], 1e-9);
  closePt(s.inv(s.map([1.6, 3.0])), [1.6, 3.0], 1e-9, 'inv undoes map');
  s = CH10.sim([2.263, 1.131], [0, 0], [-3.6, 1.2], [0, 0], { flip: true });
  close(s.k, 1.5, 1e-3); assert.equal(s.flip, true);
  closePt(s.map([2.263, -0.754]), [-3.2, -1.6], 2e-3);
  closePt(s.inv(s.map([1, 0.3])), [1, 0.3], 1e-9, 'inv undoes a flip');
  // turning over reverses the orientation
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const tri = [[0, 0], [2.263, 1.131], [2.263, -0.754]];
  assert.ok(Math.sign(area(...tri)) !== Math.sign(area(...tri.map(s.map))));
  // a half turn is +180, never -180
  close(CH10.sim([0, 0], [1, 0], [0, 0], [-1, 0]).deg, 180);
  assert.throws(() => CH10.sim([1, 1], [1, 1], [0, 0], [1, 0]));
  assert.throws(() => CH10.sim([0, 0], [1, 0], [2, 2], [2, 2]));
});

test('CH10.motion: every frame similar, exact ends, a fold through the flat moment', () => {
  const tri = [[0, 0], [3, 0.9], [2.9, 2.3]];
  const s = CH10.sim([0, 0], [3, 0.9], [9.6, 3.2], [4.91, 3.471]);
  const f = CH10.motion(tri, s);
  assert.deepEqual(f(0), tri);
  assert.deepEqual(f(1), tri.map(s.map));
  const sides = (t) => [d(t[0], t[1]), d(t[1], t[2]), d(t[2], t[0])];
  for (const t of [0.25, 0.5, 0.75]) {
    const a = sides(tri), b = sides(f(t));
    close(b[0] / a[0], b[1] / a[1], 1e-9, `t=${t}`); close(b[1] / a[1], b[2] / a[2], 1e-9, `t=${t}`);
    close(b[0] / a[0], s.k ** t, 1e-9, `scale at t=${t}`);
  }
  const g = CH10.motion([[0, 0], [2.263, 1.131], [2.263, -0.754]], CH10.sim([2.263, 1.131], [0, 0], [-3.6, 1.2], [0, 0], { flip: true }));
  const m = g(0.5);
  const cross = (m[1][0] - m[0][0]) * (m[2][1] - m[0][1]) - (m[1][1] - m[0][1]) * (m[2][0] - m[0][0]);
  close(cross, 0, 1e-9, 'collinear at the fold');
  closePt(g(1)[2], [-3.2, -1.6], 2e-3, 'N lands on U');
  // a points array: straight lines
  const h = CH10.motion([[0, 0], [1, 0]], [[2, 2], [3, 4]]);
  closePt(h(0.5)[1], [2, 2]); assert.deepEqual(h(1), [[2, 2], [3, 4]]);
  assert.throws(() => CH10.motion([[0, 0]], [[1, 1], [2, 2]]));
});

test('CH10.onSegment, onRay, onCircle: projection, clamp and snap', () => {
  let p = CH10.onSegment([1, 2], [8, 2], { snapT: 1 / 14 });
  closePt(p([4.9, 3]), [5, 2], 1e-12);
  close(p.t([4.9, 3]), 8 / 14, 1e-12);
  p = CH10.onSegment([0, 0], [5.6, 2]);
  closePt(p([9, 9]), [5.6, 2]); assert.equal(p.t([9, 9]), 1);
  p = CH10.onSegment([0, 0], [5.6, 2], { t0: 0.05, snapT: 0.05 });
  assert.equal(p.t([-3, -3]), 0.05, 'clamped to t0');
  // function points are re-read
  let B = [4, 0];
  p = CH10.onSegment([0, 0], () => B);
  closePt(p([2, 5]), [2, 0]); B = [0, 4]; closePt(p([2, 5]), [0, 4]);
  closePt(p.at(0.5), [0, 2]);
  const r = CH10.onRay([-2.5, -1.5], [1, 0], { min: 1.5, max: 9, snap: 0.75 });
  closePt(r([20, 0]), [6.5, -1.5], 1e-12); assert.equal(r.s([20, 0]), 9);
  closePt(r([-9, 0]), [-1, -1.5], 1e-12, 'clamped to min');
  closePt(r([0.4, 3]), [0.5, -1.5], 1e-12, 's = 2.9 snaps to 3');
  let c = CH10.onCircle([0.5, -1], 3, { from: 30, to: 135, snapDeg: 5 });
  closePt(c([2.1, 1.6]), [2.0, 1.598], 1e-3); assert.equal(c.deg([2.1, 1.6]), 60);
  c = CH10.onCircle([0.5, -1], 3, { from: 30, to: 135 });
  closePt(c([-3, -1]), [-1.621, 1.121], 1e-3, 'clamped to 135');
  close(c.deg([4, -1.5]), 30, 1e-12, 'below the range: the nearer end');
  const full = CH10.onCircle([0, 0], () => 2);
  close(full.deg([-1, -0.0001]), -180 + 0.0057, 1e-3, 'the full turn keeps (-180, 180]');
});

// ---------------------------------------------------------------- browser
const BEAT = { poly: 0, flip: 1, splitter: 2, handles: 3, eqs: 4, keep: 5, eqsMany: 6, card: 7, shrink: 8, scratch: 9 };
const VPS = ['laptop125', 'phone360'];
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ch10-fixture-'));
  cpSync(join(root, 'test/fixture-ch10'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });

async function open(vpName, { mode = 'learn', beat = 0, state = 'done' } = {}) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player);
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
// the labels on screen, as text
const texts = async (h) => { await frames(h); return h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +(l.style.opacity || 1) > 0.5).map((l) => l.textContent.replace(/ /g, ' '))); };
const labBox = (h, expr) => h.ev((e) => { const m = new Function('return (' + e + ')')(); const r = m.el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; }, expr);
const play = (h, expr, instant = true) => h.ev(async ([e, inst]) => { scene.instant = inst; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, [expr, instant]);
const handleAt = (h, id) => h.ev((i) => { const r = document.querySelector(`[data-handle="${i}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);

for (const vp of VPS) {
  test(`CH10.poly: names outside, sides, marks, fill, moveTo onto the image, flip and hide (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.poly });
    // the big pentagon is the image of the small one
    const sPts = await h.ev(() => __t.small.pts()), bPts = await h.ev(() => __t.big.pts());
    const want = await h.ev(() => __t.P0.map(__t.s.map));
    bPts.forEach((p, i) => closePt(p, want[i], 1e-12, `vertex ${i}`));
    closePt(bPts[2], [4.332, 1.446], 2e-3, 'J');
    // every name sits farther from the centroid than its corner, outside the polygon
    for (const [poly, ids] of [['small', 'ABCDE'], ['big', 'HIJFG']]) {
      const c = await h.toScreen(await h.ev((n) => __t[n].centroid(), poly));
      for (const id of ids) {
        const box = await h.ev(([n, v]) => { const m = [...scene.mobs].find((x) => x.el && x.el.matches && x.el.matches('.lbl') && x.el.textContent === v && x.at && __t[n].mobs.includes(x)); const r = m.el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [poly, id]);
        const v = await h.toScreen(await h.ev(([n, v]) => __t[n].pt(v)(), [poly, id]));
        assert.ok(d(box, c) > d(v, c) + 8, `${id} is named outside (${poly})`);
      }
    }
    assert.ok(await h.ev(() => [...document.querySelectorAll('#labels .lbl')].some((l) => l.textContent === 'A' && l.querySelector('.mathrm'))), 'names are \\mathrm');
    // sides: AB carries its label and one tick, EA its own color, the rest the polygon's
    assert.equal(await h.ev(() => __t.small.side('BA') === __t.small.side('AB')), true, 'either letter order');
    assert.equal(await h.ev(() => __t.small.side('AB').ticks.mob.segs.length), 1);
    assert.equal(await h.ev(() => __t.small.side('EA').line.style.stroke), '#5cd0b3');
    assert.equal(await h.ev(() => __t.small.side('CD').line.style.stroke), '#ee8fc6');
    assert.ok((await texts(h)).includes('AB'), 'the side label is on screen');
    await assert.rejects(h.ev(() => __t.small.side('AC')), /no side "AC"/);
    close(await h.ev(() => __t.mA.deg()), 60.5, 0.05, 'the mark at A');
    assert.equal(await h.ev(() => scene.has(__t.small.mobs[0]) && __t.small.mobs[0].style.fill), '#ee8fc6', 'the fill is on stage');
    assert.equal(await h.ev(() => __t.big.mobs.filter((m) => scene.has(m) && m.r === 4).length), 1, 'one dot (H)');
    // setSide: two ticks and a new color, instantly
    await h.ev(() => __t.small.setSide('CD', { ticks: 2, color: '#5cd0b3', label: 'x' }));
    assert.equal(await h.ev(() => __t.small.side('CD').ticks.mob.segs.length), 2);
    assert.equal(await h.ev(() => scene.has(__t.small.side('CD').ticks.mob)), true);
    assert.equal(await h.ev(() => __t.small.side('CD').ticks.mob.style.stroke), '#5cd0b3');
    assert.ok((await texts(h)).includes('x'));
    // nothing CH10.poly draws takes the pointer
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.el && m.el.getAttribute && m.el.getAttribute('pointer-events') && m.el.getAttribute('pointer-events') !== 'none').length), 0);
    // flash and fill leave the picture as it was
    const n0 = await h.ev(() => scene.mobs.length);
    await play(h, '__t.small.flash()', false);
    assert.equal(await h.ev(() => scene.mobs.length), n0);
    assert.equal(await h.ev(() => __t.small.side('AB').line.style.width), 2);
    await play(h, "__t.big.fill('#f0ac5f', { opacity: 0.3 })");
    assert.equal(await h.ev(() => scene.has(__t.big.mobs[0]) && __t.big.mobs[0].style.fillOpacity), 0.3);
    await play(h, '__t.big.fill(null)');
    assert.equal(await h.ev(() => scene.has(__t.big.mobs[0])), false, 'fill(null) takes the fill away');
    // moveTo (played): the small pentagon lands exactly on the big one, the mark and names follow
    await h.ev(() => { scene.timeScale = 0.3; });
    await play(h, '__t.small.moveTo(__t.s)', false);
    const moved = await h.ev(() => __t.small.pts());
    moved.forEach((p, i) => closePt(p, want[i], 1e-12, `moved ${i}`));
    close(await h.ev(() => __t.mA.deg()), 60.5, 0.05, 'the mark is unchanged by a similarity');
    closePt(await h.ev(() => __t.small.pt('A')()), [9.6, 3.2], 1e-12);
    await h.ev(() => __t.small.follow());
    closePt(await h.ev(() => __t.small.pt('A')()), [0, 0], 1e-12, 'follow() reads p again');
    const cp = await h.ev(() => { const c = __t.small.copy({ color: '#5cd0b3' }); window.__cp = c; return c.pts(); });
    assert.deepEqual(cp, sPts);
    const reg = await h.ev(() => __t.big.region());
    for (const p of bPts) assert.ok(p[0] > reg[0] && p[0] < reg[2] && p[1] > reg[1] && p[1] < reg[3]);
    await play(h, '__t.small.hide()');
    assert.equal(await h.ev(() => __t.small.mobs.filter((m) => scene.has(m)).length), 0, 'hide removes everything');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH10.poly flip: the copy turns over onto RTU, its image (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.flip });
    const pts = await h.ev(() => __t.c.pts());
    closePt(pts[0], [0, 0], 1e-12, 'R stays'); closePt(pts[1], [-3.6, 1.2], 1e-12, 'I onto T'); closePt(pts[2], [-3.2, -1.6], 2e-3, 'N onto U');
    const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const orig = await h.ev(() => __t.tri.pts());
    assert.ok(Math.sign(area(...orig)) !== Math.sign(area(...pts)), 'turned over');
    assert.equal(await h.ev(() => __t.c.mobs.filter((m) => scene.has(m) && m.el.matches && m.el.matches('.lbl')).length), 0, 'a copy has no names');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH10.handle and CH10.readout: a real drag of D along AB, snap, release, keys, lock, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.splitter, state: 'exploring' });
    assert.equal(await h.locked(), true);
    const el = '[data-handle="D"]';
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('role'), el), 'slider');
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('aria-label'), el), 'Drag D');
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('aria-valuetext'), el), '−2.08, 2');
    // the readout: two ratios as fractions (2/3 at t = 0.4), placed right on a laptop and on top on a phone
    assert.equal(await h.ev(() => __t.rd.value('ad')), '\\tfrac{2}{3}');
    assert.equal(await h.ev(() => __t.rd.value('ab')), '6.8\\text{ cm}');
    const ins = await h.ev(() => __t.rd.inset()), rect = await h.ev(() => __t.rd.rect('ad'));
    const stage = await h.ev(() => scene.size), base = await h.ev(() => scene.baseInsets);
    const triBox = await h.ev(() => { const r = __t.tri.region(0); const a = scene.cam.toScreen([r[0], r[3]]), b = scene.cam.toScreen([r[2], r[1]]); return [a[0], a[1], b[0], b[1]]; });
    if (vp === 'laptop125') {
      assert.ok(ins.right > 0 && !ins.top, 'a right inset');
      assert.ok(rect.x > triBox[2], 'the readout sits right of the triangle');
      assert.ok(rect.x + rect.w <= stage.w - base.right + 1, 'inside the edge zone');
    } else {
      assert.ok(ins.top > 0 && !ins.right, 'a top inset');
      assert.ok(rect.y + rect.h < triBox[1], 'the readout sits above the triangle');
      assert.ok(rect.x >= 0 && rect.x + rect.w <= stage.w);
    }
    assert.equal(await h.ev(() => getComputedStyle(__t.rd.mobs[0].el).color), 'rgb(240, 172, 95)', 'the row keeps its color');
    // the key-style press: the dot drops while held and springs back on release
    const at = await handleAt(h, 'D');
    if (h.touch) {
      const cdp = await h.ctx.newCDPSession(h.page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] });
      assert.equal(await h.ev(() => __t.h.mobs[1].el.classList.contains('key-down')), true, 'pressed');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
    } else {
      await h.page.mouse.move(at[0], at[1]); await h.page.mouse.down();
      assert.equal(await h.ev(() => __t.h.mobs[1].el.classList.contains('key-down')), true, 'pressed');
      await h.page.mouse.up();
    }
    assert.equal(await h.ev(() => __t.h.mobs[1].el.classList.contains('key-spring')), true, 'springs back');
    // a tap that does not move it is a release that moved nothing
    assert.equal(await h.ev(() => __t.h.releases.length), 1);
    assert.equal(await h.ev(() => __t.h.releases[0].moved), false);
    close(await h.ev(() => __t.h.value()), 0.4, 1e-12, 'the tap left D in place');
    await h.ev(() => { __t.h.releases.length = 0; __ev.length = 0; });
    // a real drag to t = 0.7, pulled off the side: D snaps onto AB at 0.7, E follows, both ratios read 7/3
    const target = await h.toScreen([-0.8 + 0.7 * -3.2 + 0.25, 4.4 + 0.7 * -6 - 0.1]);
    await drag(h, at, target);
    close(await h.ev(() => __t.h.value()), 0.7, 1e-12, 't');
    closePt(await h.ev(() => __t.h.p()), [-3.04, 0.2], 1e-12, 'D');
    closePt(await h.ev(() => __t.E()), [2.7, 0.2], 1e-12, 'E');
    await frames(h);
    assert.equal(await h.ev(() => __t.rd.value('ad')), '\\tfrac{7}{3}');
    assert.equal(await h.ev(() => __t.rd.value('ae')), '\\tfrac{7}{3}');
    assert.equal(await h.ev(() => __t.rd.mobs[0].content), '\\tfrac{AD}{DB} = \\tfrac{7}{3}');
    assert.equal(await h.ev(() => __t.h.releases.length), 1, 'one release');
    assert.ok(await h.ev(() => __ev.filter((e) => e[0] === 'change').length) >= 1, 'change events while dragging');
    assert.deepEqual(await h.ev(() => __ev[__ev.length - 1]), ['release', 0.7]);
    assert.equal(await h.locked(), false, 'the explore is done');
    // past the end: clamped to t1 = 0.9
    await drag(h, await handleAt(h, 'D'), await h.toScreen([-4.5, -2.5]));
    close(await h.ev(() => __t.h.value()), 0.9, 1e-12, 'clamped');
    // keys: ArrowUp moves D toward A by one snap (0.1), and letting go is a release
    const nRel = await h.ev(() => __t.h.releases.length);
    await h.page.focus(el);
    await h.page.keyboard.press('ArrowUp');
    close(await h.ev(() => __t.h.value()), 0.8, 1e-12, 'ArrowUp');
    await h.page.keyboard.press('Shift+ArrowDown');
    close(await h.ev(() => __t.h.value()), 0.9, 1e-12, 'Shift+ArrowDown stops at t1');
    assert.equal(await h.ev(() => __t.h.releases.length), nRel + 2, 'each key release counts');
    assert.equal(await h.ev(() => player.i), BEAT.splitter, 'arrow keys on the handle do not change the beat');
    // mark / set / lock
    await h.ev(() => __t.rd.mark('ad'));
    assert.equal(await h.ev(() => __t.rd.mobs.find((m) => m.style && m.style.stroke === '#58C4DD') ? 1 : 0), 1, 'a truth-blue frame');
    await h.ev(() => __t.rd.set('ab', { color: '#ee8fc6', unit: 'in' }));
    assert.equal(await h.ev(() => __t.rd.value('ab')), '6.8\\text{ in}');
    await h.ev(() => __t.rd.unmark('ad'));
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.style && m.style.stroke === '#58C4DD').length), 0);
    await h.ev(() => __t.h.setDraft([-2.08, 2.0]));
    close(await h.ev(() => __t.h.value()), 0.4, 1e-12, 'setDraft');
    await h.ev(() => __t.h.lock());
    await drag(h, await handleAt(h, 'D'), await h.toScreen([-3.04, 0.2]));
    close(await h.ev(() => __t.h.value()), 0.4, 1e-12, 'locked: a drag does nothing');
    await h.ev(() => __t.h.unlock());
    await drag(h, await handleAt(h, 'D'), await h.toScreen([-1.44, 3.2]));
    close(await h.ev(() => __t.h.value()), 0.2, 1e-12, 'unlocked again');
    // a resize rebuilds the beat; the lesson restores D from ctx.store
    await h.ev(() => { player.state.splitter.saved = __t.h.p(); });
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 30, height: size.height - 20 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'exploring', null, { timeout: 20000 });
    close(await h.ev(() => __t.h.value()), 0.2, 1e-12, 'restored after the rebuild');
    assert.equal(await h.ev(() => __t.rd.value('ad')), '\\tfrac{1}{4}');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH10.handle on a ray, on a circle and free in a box: drags, clamps, snaps, taps (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.handles, state: 'exploring' });
    // the ray handle: dragged far right it stops at s = 9 (in steps of 0.75)
    await drag(h, await handleAt(h, 'r'), await h.toScreen([9, -1]));
    closePt(await h.ev(() => __t.hr.p()), [6.5, -1.5], 1e-12, 'ray end');
    await drag(h, await handleAt(h, 'r'), await h.toScreen([1.3, -1.2]));
    closePt(await h.ev(() => __t.hr.p()), [1.25, -1.5], 1e-12, 's = 3.8 snaps to 3.75');
    // the circle handle: to 100 degrees, then past 135 (clamped)
    const c = [0.5, -1], on = (deg, r = 3) => [c[0] + r * Math.cos(deg * Math.PI / 180), c[1] + r * Math.sin(deg * Math.PI / 180)];
    await drag(h, await handleAt(h, 'c'), await h.toScreen(on(101, 3.3)));
    close(await h.ev(() => __t.hc.value()), 100, 1e-9, 'deg');
    closePt(await h.ev(() => __t.hc.p()), on(100), 1e-9);
    assert.equal(await h.ev(() => document.querySelector('[data-handle="c"]').getAttribute('aria-valuetext')), '100 degrees');
    await drag(h, await handleAt(h, 'c'), await h.toScreen(on(178, 2.5)));
    close(await h.ev(() => __t.hc.value()), 135, 1e-9, 'clamped to 135');
    // the free handle: kept in its box, snapped to halves
    await drag(h, await handleAt(h, 'f'), await h.toScreen([6.3, 4]));
    closePt(await h.ev(() => __t.hf.p()), [6.5, 2], 1e-12, 'bounds then snap');
    await drag(h, await handleAt(h, 'f'), await h.toScreen([4.8, 0.7]));
    closePt(await h.ev(() => __t.hf.p()), [5, 0.5], 1e-12);
    assert.equal(await h.locked(), false);
    // keys on the circle: ArrowLeft turns it toward larger angles? no: Left runs against the tangent's x, so the angle grows
    await h.page.focus('[data-handle="c"]');
    await h.page.keyboard.press('ArrowRight');
    close(await h.ev(() => __t.hc.value()), 130, 1e-9, 'ArrowRight at 135 degrees moves clockwise by one snap');
    await h.page.focus('[data-handle="f"]');
    await h.page.keyboard.press('ArrowUp');
    closePt(await h.ev(() => __t.hf.p()), [5, 1], 1e-12, 'ArrowUp by the snap');
    // the hit area is 22 px: a tap 18 px off the handle's center still grabs it (and leaves it in place)
    const n0 = await h.ev(() => __t.hr.releases.length), at = await handleAt(h, 'r');
    await h.tapAt(at[0] + 18, at[1]);
    assert.equal(await h.ev(() => __t.hr.releases.length), n0 + 1);
    closePt(await h.ev(() => __t.hr.p()), [1.25, -1.5], 1e-12);
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.el && m.el.getAttribute && m.el.getAttribute('pointer-events') === 'all').length), 3, 'only the three hit circles take the pointer');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH10.eqs: replace and merge leave only the new lines; a narrow stage keeps the last four (${vp})`, async () => {
    let h = await open(vp, { beat: BEAT.eqs });
    assert.deepEqual(await h.ev(() => __t.Q.rows()), ['p', 'n', 'xy']);
    assert.equal(await h.ev(() => __t.Q.line('p').content), 'a\\,d = b\\,c');
    assert.equal(await h.ev(() => __t.Q.line('xy').content), '\\frac{560}{28} = \\frac{200}{10}');
    const onStage = await h.ev(() => scene.mobs.filter((m) => m.el && m.el.matches && m.el.matches('.lbl') && m !== __t.tri && !__t.tri.mobs.includes(m)).map((m) => m.content));
    assert.equal(onStage.length, 3, `three lines on stage (${onStage})`);
    assert.equal(await h.ev(() => document.querySelectorAll('#labels .morph').length), 0, 'no moving glyphs left');
    assert.equal(await h.ev(() => getComputedStyle(__t.Q.line('n').el).color), 'rgb(136, 136, 136)', 'the note is gray');
    const pBox = await labBox(h, "__t.Q.line('p')"), nBox = await labBox(h, "__t.Q.line('n')"), xBox = await labBox(h, "__t.Q.line('xy')");
    assert.ok(pBox.y + pBox.h <= nBox.y + 1 && nBox.y + nBox.h <= xBox.y + 1, 'in order, top to bottom');
    const tri = await h.ev(() => { const r = __t.tri.region(0); const a = scene.cam.toScreen([r[0], r[3]]), b = scene.cam.toScreen([r[2], r[1]]); return [a[0], a[1], b[0], b[1]]; });
    if (vp === 'laptop125') assert.ok(pBox.x > tri[2], 'beside the figure');
    else assert.ok(xBox.y + xBox.h < tri[1], 'above the figure');
    for (const b of [pBox, nBox, xBox]) assert.ok(b.x >= 0 && b.x + b.w <= h.vp.width, 'inside the stage');
    await play(h, "__t.Q.remove('n')", false);
    assert.deepEqual(await h.ev(() => __t.Q.rows()), ['p', 'xy']);
    await play(h, '__t.Q.clear()');
    assert.deepEqual(await h.ev(() => __t.Q.rows()), []);
    assert.equal(await h.ev(() => __t.Q.mobs.length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();

    h = await open(vp, { beat: BEAT.eqsMany });
    assert.equal((await h.ev(() => __t.Q.rows())).length, 6);
    const shown = await h.ev(() => __t.Q.rows().filter((id) => scene.has(__t.Q.line(id))));
    assert.deepEqual(shown, vp === 'laptop125' ? ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'] : ['e3', 'e4', 'e5', 'e6']);
    const b3 = await labBox(h, "__t.Q.line(__t.Q.rows()[" + (vp === 'laptop125' ? 0 : 2) + "])");
    const top = await h.ev(() => scene.baseInsets.top);
    assert.ok(b3.y >= top && b3.y < top + 30, 'the first line shown sits at the top of the column');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH10.card: placed off the figure and above the caption, shrinks to the corner (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.card });
    const r = await h.ev(() => __t.K.rect()), stage = await h.ev(() => scene.size), base = await h.ev(() => scene.baseInsets);
    assert.ok(r.x >= base.left - 1 && r.x + r.w <= stage.w - base.right + 1, 'inside the edge zones');
    const t = await h.ev(() => { const b = __t.K.mobs[2].el.getBoundingClientRect(); return { y: b.y, h: b.height }; });
    assert.ok(t.y + t.h <= r.y + r.h + 1, 'the text fits in the frame');
    const tri = await h.ev(() => { const g = __t.tri.region(0); return [scene.cam.toScreen([g[0], g[3]])[1], scene.cam.toScreen([g[2], g[1]])[1]]; });
    if (vp === 'laptop125') {
      assert.ok(r.y + r.h <= stage.h - base.bottom + 1, 'above the caption');
      assert.ok(r.y > tri[1], 'below the figure');
      assert.ok((await h.ev(() => __t.K.inset())).bottom > r.h);
    } else {
      assert.ok(r.y >= base.top && r.y + r.h < tri[0], 'at the top, above the figure');
      assert.ok((await h.ev(() => __t.K.inset())).top > r.h);
    }
    assert.ok((await texts(h)).includes('Side-Splitter Theorem'));
    assert.ok(await h.ev(() => !!__t.K.mobs[2].el.querySelector('.katex')), 'KaTeX inside the text');
    await h.goto(BEAT.shrink, 'done');
    const s = await h.ev(() => __t.K.rect());
    close(s.w, r.w / 2, 0.5, 'half size'); close(s.x, base.left + 8, 0.5); close(s.y, base.top + 8, 0.5);
    assert.equal(await h.ev(() => getComputedStyle(__t.K.mobs[1].el).color), 'rgb(136, 136, 136)', 'gray');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH10 sizes follow scene.uiScale in teaching mode (${vp})`, async () => {
    const h = await open(vp, { mode: 'teach', beat: BEAT.splitter, state: 'exploring' });
    assert.equal(await h.ev(() => scene.uiScale), 1.25);
    assert.equal(await h.ev(() => __t.tri.mobs.find((m) => m.el && m.el.textContent === 'A').el.style.fontSize), '25px', 'names: 20 px x 1.25');
    assert.equal(await h.ev(() => __t.rd.mobs[0].el.style.fontSize), '25px', 'readout: 20 px x 1.25');
    assert.equal(await h.ev(() => __t.h.mobs[1].el.getAttribute('r')), '10', 'handle dot: 8 px x 1.25');
    assert.equal(await h.ev(() => __t.h.mobs[2].el.getAttribute('r')), '27.5', 'hit area: 22 px x 1.25');
    await drag(h, await handleAt(h, 'D'), await h.toScreen([-3.04, 0.2]));
    close(await h.ev(() => __t.h.value()), 0.7, 1e-12, 'a drag works in teaching mode');
    await h.goto(BEAT.card, 'done');
    assert.equal(await h.ev(() => __t.K.mobs[1].el.style.fontSize), '18.75px', 'card name: 15 px x 1.25');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH10.eqs glyph, rect and strike; readout rows, degrees and strike; HUD offsets (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    await h.ev(() => {
      // a glyph's rect as the browser draws it, relative to the stage (the svg)
      window.__live = (lab, ch) => {
        const svg = scene.svg.getBoundingClientRect(), rg = document.createRange();
        const w = document.createTreeWalker(lab.el.querySelector('.katex-html'), NodeFilter.SHOW_TEXT);
        for (let n; (n = w.nextNode());) {
          const k = n.data.indexOf(ch);
          if (k >= 0) { rg.setStart(n, k); rg.setEnd(n, k + 1); const r = rg.getBoundingClientRect(); return { x: r.left - svg.left, y: r.top - svg.top, w: r.width, h: r.height }; }
        }
        return null;
      };
      window.__box = (lab) => { const svg = scene.svg.getBoundingClientRect(), r = lab.el.getBoundingClientRect(); return { x: r.left - svg.left, y: r.top - svg.top, w: r.width, h: r.height }; };
      window.__inst = async (a) => { scene.instant = true; try { await scene.play(a); } finally { scene.instant = false; } };
      window.__strikes = () => scene.mobs.filter((m) => m instanceof E.PathMob && m.style.stroke === '#888888' && m.pts.length === 2);
    });
    const sameRect = (a, b, msg) => { for (const k of ['x', 'y', 'w', 'h']) close(a[k], b[k], 1, `${msg} ${k}`); };
    // the four terms of a proportion, each where the browser draws it
    await h.ev(async () => { window.Q = CH10.eqs(scene, { maxNarrow: 2 }); await __inst(Q.add('\\frac{a}{b} = \\frac{c}{d}', { id: 'p' }).anim); window.G = Object.fromEntries(['a', 'b', 'c', 'd'].map((c) => [c, Q.glyph('p', c)])); });
    const g = {};
    for (const c of ['a', 'b', 'c', 'd']) {
      g[c] = await h.ev((x) => G[x](), c);
      sameRect(g[c], await h.ev((x) => __live(Q.line('p'), x), c), `glyph ${c}`);
    }
    assert.ok(g.a.y + g.a.h <= g.b.y + 1 && g.c.y + g.c.h <= g.d.y + 1, 'numerators over denominators');
    assert.ok(Math.abs((g.a.x + g.a.w / 2) - (g.b.x + g.b.w / 2)) < 3, 'a over b');
    assert.ok(g.b.x + g.b.w < g.c.x, 'the first fraction left of the second');
    sameRect(await h.ev(() => Q.rect('p')), await h.ev(() => __box(Q.line('p'))), 'rect');
    assert.equal(await h.ev(() => { const f = CH10.eqs(scene); f.add('x + x', { id: 'z' }); const r0 = f.glyph('z', 'x')(), r1 = f.glyph('z', 'x', { nth: 1 })(); return r1.x > r0.x; }), true, 'nth counts left to right');
    // strike: a gray line across the line; a replace takes it away, the glyphs follow the new line
    await h.ev(() => __inst(Q.strike('p')));
    const sp = await h.ev(() => __strikes().map((m) => m.pts)), pr = await h.ev(() => Q.rect('p'));
    assert.equal(sp.length, 1, 'one strike');
    assert.ok(sp[0][0][0] < pr.x && sp[0][1][0] > pr.x + pr.w && sp[0][0][1] > sp[0][1][1], 'lower left to upper right, across the line');
    await h.ev(() => __inst(Q.strike('p')));
    assert.equal(await h.ev(() => __strikes().length), 1, 'striking twice draws one line');
    await h.ev(() => __inst(Q.replace('p', 'a\\,d = b\\,c')));
    assert.equal(await h.ev(() => __strikes().length), 0, 'replace takes the strike away');
    for (const c of ['a', 'd']) sameRect(await h.ev((x) => G[x](), c), await h.ev((x) => __live(Q.line('p'), x), c), `after replace ${c}`);
    // two more lines: on a phone (maxNarrow 2) line p collapses and x moves up; the glyphs follow
    await h.ev(async () => { await __inst(Q.add('x = 1', { id: 'x' }).anim); window.GX = Q.glyph('x', '1'); await __inst(Q.strike('x')); });
    const x0 = await h.ev(() => GX());
    await h.ev(() => __inst(Q.add('y = 2', { id: 'y' }).anim));
    const x1 = await h.ev(() => GX());
    sameRect(x1, await h.ev(() => __live(Q.line('x'), '1')), 'after the collapse');
    if (vp === 'phone360') {
      assert.ok(x1.y < x0.y - 10, 'line x moved up');
      assert.equal(await h.ev(() => scene.has(Q.line('p'))), false, 'line p left');
      assert.ok(Number.isFinite((await h.ev(() => G.a())).x), 'a glyph of a line that left still gives a rect');
    } else close(x1.y, x0.y, 0.5, 'the column keeps line x');
    const sx = await h.ev(() => __strikes().map((m) => m.pts)), rx = await h.ev(() => Q.rect('x'));
    close((sx[0][0][1] + sx[0][1][1]) / 2, rx.y + rx.h / 2, 1, 'the strike moved with its line');
    // a merge into x: the glyph follows, the strike goes
    await h.ev(() => __inst(Q.merge(['x', 'y'], 'x + 1 = y')));
    sameRect(await h.ev(() => GX()), await h.ev(() => __live(Q.line('x'), '1')), 'after the merge');
    assert.equal(await h.ev(() => __strikes().length), 0, 'merge takes the strike away');
    await h.ev(() => __inst(Q.clear()));

    // readout: degrees with no space, a hidden row takes no room, rows open and close, a row is struck out
    await h.ev(() => { window.R = CH10.readout(scene, [{ id: 'a', tex: '\\angle P', value: 67.9, unit: '°' }, { id: 'b', tex: 'AB', value: 2.5, hidden: true }]); });
    assert.equal(await h.ev(() => R.value('a')), '67.9^{\\circ}');
    assert.deepEqual(await h.ev(() => R.inset()), await h.ev(() => CH10.readout(scene, [{ id: 'a', tex: '\\angle P', value: 67.9, unit: '°' }]).inset()), 'a hidden row takes no room');
    await h.ev(() => __inst(R.show()));
    assert.equal(await h.ev(() => scene.has(R.mobs[1])), false, 'show() leaves the hidden row out');
    assert.ok(!(await texts(h)).some((t) => t.includes('67.9 °')), 'no space before the degree sign');
    await h.ev(() => __inst(R.showRow('b')));
    const ra = await h.ev(() => R.rect('a')), rb = await h.ev(() => R.rect('b'));
    assert.equal(await h.ev(() => scene.has(R.mobs[1]) && R.mobs[1].style.opacity), 1, 'row b is open');
    assert.ok(rb.y >= ra.y + ra.h || rb.x >= ra.x + ra.w, 'b clear of a');
    await h.ev(() => __inst(R.add({ id: 'c', tex: 'c', value: 3 }, { after: 'a' })));
    assert.deepEqual(await h.ev(() => R.rows()), ['a', 'c', 'b']);
    const rc = await h.ev(() => R.rect('c'));
    assert.ok(rc.y >= ra.y + ra.h || rc.x >= ra.x + ra.w, 'c after a');
    await h.ev(() => __inst(R.strike('c')));
    assert.equal(await h.ev(() => __strikes().length), 1, 'row c struck out');
    await h.ev(() => R.unmark('c'));
    assert.equal(await h.ev(() => __strikes().length), 0, 'unmark takes the strike away');
    await h.ev(() => __inst(R.hideRow('a')));
    assert.equal(await h.ev(() => scene.has(R.mobs[0])), false, 'row a closed');
    const rc2 = await h.ev(() => R.rect('c'));
    if (vp === 'laptop125') close(rc2.y, ra.y, 0.5, 'c moved up into the room a left');
    else assert.ok(rc2.x < rc.x, 'c moved left into the room a left');
    await h.ev(() => __inst(R.hide()));

    // offsets: a card stacked under another HUD object, or moved sideways; eqs and readout the same
    const cards = await h.ev(() => {
      const plain = CH10.card(scene, { name: 'N', text: 'T' }, { place: 'top', width: 300 }).rect();
      const moved = CH10.card(scene, { name: 'N', text: 'T' }, { place: 'top', width: 300, offset: { top: 40, x: () => 30 } });
      const low = CH10.card(scene, { name: 'N', text: 'T' }, { place: 'bottom', width: 300 }).rect();
      const up = CH10.card(scene, { name: 'N', text: 'T' }, { place: 'bottom', width: 300, offset: { bottom: 25 } }).rect();
      return { plain, moved: moved.rect(), ins: moved.inset(), low, up };
    });
    close(cards.moved.y - cards.plain.y, 40, 1e-6); close(cards.moved.x - cards.plain.x, 30, 1e-6); close(cards.up.y - cards.low.y, -25, 1e-6);
    close(cards.ins.top, cards.moved.y + cards.moved.h - (await h.ev(() => scene.baseInsets.top)) + 8, 1e-6, 'the inset covers the moved card');
    const eo = await h.ev(() => [CH10.eqs(scene, { place: 'top' }).inset().top, CH10.eqs(scene, { place: 'top', offset: { top: 50 } }).inset().top]);
    close(eo[1] - eo[0], 50, 1e-6, 'eqs inset with an offset');
    const ro = await h.ev(() => [CH10.readout(scene, [{ id: 'a', tex: 'a', value: 1 }], { place: 'top' }).rect('a'), CH10.readout(scene, [{ id: 'a', tex: 'a', value: 1 }], { place: 'top', offset: { top: 20 } }).rect('a')]);
    close(ro[1].y - ro[0].y, 20, 1e-6, 'readout offset');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH10 instant replay: finish() and the player's rebuild give the played picture (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    await h.ev(() => {
      window.__snap = () => {
        const out = [];
        for (const id of ['world', 'hud', 'labels']) {
          const c = document.getElementById(id).cloneNode(true);
          const orig = [...document.getElementById(id).querySelectorAll('*')];
          [...c.querySelectorAll('*')].forEach((el, i) => {
            const css = orig[i].style ? orig[i].style.cssText : '';
            if (css) el.setAttribute('style', css); else el.removeAttribute('style');
            el.removeAttribute('class');
          });
          out.push(c.innerHTML);
        }
        return out.join('\n');
      };
      const P0 = [[0, 0], [3.0, 0.9], [2.9, 2.3], [1.6, 3.0], [0.5, 2.2]];
      const pent = (o) => CH10.poly(scene, ['A', 'B', 'C', 'D', 'E'].map((id, i) => ({ id, p: P0[i] })), Object.assign({ color: '#ee8fc6', fill: '#ee8fc6', sides: { AB: { label: 'c', ticks: 2 } } }, o));
      const S = () => CH10.sim([0, 0], [3.0, 0.9], [9.6, 3.2], [4.91, 3.471]);
      const now = (a) => () => a;
      window.__cases = {
        polyShow: () => { const T = pent(); return [() => T.show()]; },
        polyAll: () => {
          const T = pent(); const m = T.mark('B', { color: '#f0ac5f', label: 'b' });
          return [() => T.show(), () => m.show(), () => T.moveTo(S()), () => T.flash(), () => T.fill('#5cd0b3', { opacity: 0.4 })];
        },
        polyFlip: () => { const T = CH10.poly(scene, [{ id: 'R', p: [0, 0] }, { id: 'I', p: [2.263, 1.131] }, { id: 'N', p: [2.263, -0.754] }]); return [() => T.show(), () => T.moveTo(CH10.sim([2.263, 1.131], [0, 0], [-3.6, 1.2], [0, 0], { flip: true }))]; },
        polyHide: () => { const T = pent(); const m = T.mark('A'); return [() => T.show(), () => m.show(), () => T.hide()]; },
        polyHideEarly: () => { const T = pent(); const m = T.mark('A'); const hide = T.hide(); return [() => T.show(), () => m.show(), now(hide)]; },
        handle: () => { const H = CH10.handle(scene, [1, 1], { id: 'q', label: 'Q', project: CH10.onSegment([0, 0], [4, 0], { snapT: 0.25 }) }); return [() => H.show(), () => H.flash()]; },
        handleHide: () => { const H = CH10.handle(scene, [1, 1], { id: 'q', label: 'Q' }); const hide = H.hide(); return [() => H.show(), now(hide)]; },
        readout: () => { const R = CH10.readout(scene, [{ id: 'a', tex: 'a', value: () => 2.5, color: '#f0ac5f' }, { id: 'k', tex: 'k', value: 0.875, frac: true }], { title: 'Live' }); R.mark('k'); return [() => R.show(), () => R.flash('a')]; },
        readoutHide: () => { const R = CH10.readout(scene, [{ id: 'a', tex: 'a', value: 1 }]); const hide = R.hide(); R.mark('a'); return [() => R.show(), now(hide)]; },
        eqs: () => {
          const Q = CH10.eqs(scene);
          return [() => Q.add('\\frac{a}{b} = \\frac{c}{d}', { id: 'p' }).anim, () => Q.note('\\times\; b\\,d', { id: 'n', near: 'p' }).anim,
            () => Q.replace('p', 'a\\,d = b\\,c', { extra: ['n'] }), () => Q.add('x = 1', { id: 'x' }).anim, () => Q.add('y = 2', { id: 'y' }).anim,
            () => Q.merge(['x', 'y'], 'x + 1 = y'), () => Q.remove('n')];
        },
        eqsMany: () => { const Q = CH10.eqs(scene, { maxNarrow: 2 }); return [1, 2, 3, 4].map((i) => () => Q.add(`z_${i} = ${i}`).anim); },
        eqsClear: () => { const Q = CH10.eqs(scene); const steps = [() => Q.add('a = b').anim, () => Q.add('c = d').anim]; return [...steps, () => Q.clear()]; },
        eqsStrike: () => {
          const Q = CH10.eqs(scene, { maxNarrow: 2 });
          return [() => Q.add('\\frac{12}{IN} = \\frac{24}{18}', { id: 'p' }).anim, () => Q.strike('p'), () => Q.add('x = 1', { id: 'x' }).anim, () => Q.strike('x'),
            () => Q.replace('x', 'x = 2'), () => Q.strike('x'), () => Q.add('y = 3', { id: 'y' }).anim, () => Q.strike('y')];
        },
        eqsStrikeClear: () => { const Q = CH10.eqs(scene); return [() => Q.add('a = b', { id: 'a' }).anim, () => Q.strike('a'), () => Q.clear()]; },
        readoutRows: () => {
          const R = CH10.readout(scene, [{ id: 'a', tex: '\\tfrac{AB}{ED}', value: 0.61, color: '#f0ac5f' }, { id: 'b', tex: 'b', value: 2, hidden: true }]);
          return [() => R.show(), () => R.showRow('b'), () => R.add({ id: 'c', tex: '\\angle D', value: 67.9, unit: '°' }, { after: 'a' }), () => R.strike('a'), () => R.hideRow('b')];
        },
        readoutStrikeHide: () => { const R = CH10.readout(scene, [{ id: 'a', tex: 'a', value: 1 }]); return [() => R.show(), () => R.strike('a'), () => R.hide()]; },
        card: () => { const K = CH10.card(scene, { name: 'Ratio', text: 'The ratio of $a$ to $b$ is $\\tfrac{a}{b}$.' }); return [() => K.show(), () => K.flash(), () => K.shrink({ to: 'corner' })]; },
        cardHideEarly: () => { const K = CH10.card(scene, { name: 'Ratio', text: 'Words.' }); const hide = K.hide(); return [() => K.show(), now(hide)]; },
      };
      window.__run = async (name, how) => {
        scene.clear(); scene.render();
        const steps = __cases[name]();
        for (const step of steps) {
          const a = step();
          if (how === 'finish') a.finish();
          else if (how === 'instant') { scene.instant = true; await scene.play(a); scene.instant = false; }
          else { scene.timeScale = 0.15; await scene.play(a); scene.timeScale = 1; }
        }
        scene.render();
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return { snap: __snap(), left: scene.mobs.length, labels: document.querySelectorAll('#labels .lbl').length };
      };
    });
    const EMPTY = ['polyHide', 'polyHideEarly', 'handleHide', 'readoutHide', 'eqsClear', 'cardHideEarly', 'eqsStrikeClear', 'readoutStrikeHide'];
    for (const n of await h.ev(() => Object.keys(__cases))) {
      const runs = {};
      for (const how of ['play', 'instant', 'finish']) {
        const r = runs[how] = await h.ev(([x, w]) => __run(x, w), [n, how]);
        if (EMPTY.includes(n)) { assert.equal(r.left, 0, `${n} (${how}): nothing left on stage`); assert.equal(r.labels, 0, `${n} (${how}): no label left`); }
      }
      assert.equal(runs.instant.snap, runs.play.snap, `${n}: the instant replay matches the played picture`);
      assert.equal(runs.finish.snap, runs.play.snap, `${n}: finish() alone matches the played picture`);
    }
    // the player's own rebuild: 'keep' replays the eqs beat (writes, a replace and a merge) instantly
    await h.goto(BEAT.eqs, 'done');
    await frames(h);
    const shown = await h.ev(() => __snap());
    await h.goto(BEAT.keep, 'done');
    await frames(h);
    assert.equal(await h.ev(() => __snap()), shown, 'the rebuilt eqs picture is the played one');
    await h.goto(BEAT.poly, 'done');
    await frames(h);
    const poly = await h.ev(() => __snap());
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 40, height: size.height - 30 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'done', null, { timeout: 20000 });
    await h.page.setViewportSize(size);
    await h.page.waitForFunction(() => player.rebuilds > 1 && document.body.dataset.mode === 'done', null, { timeout: 20000 });
    await frames(h);
    assert.equal(await h.ev(() => __snap()), poly, 'rebuilt after a resize');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

// A card's words stay inside its frame: a long name wraps (its height counts), and a formula wider than the card's
// text column is set smaller to fit, as eqs lines are, on upright phones in both modes
const LONG_CARDS = [
  { name: 'Multiplying and dividing rational expressions', text: '${(A + B)^2 = A^2 + 2AB + B^2},$ ${(A - B)^2 = A^2 - 2AB + B^2},$ and ${(A + B)(A - B) = A^2 - B^2}.$' },
  { name: 'Absolute value inequalities', text: 'To make ${x^2 + bx}$ a perfect square, add ${\\Bigl(\\tfrac{b}{2}\\Bigr)^2}$: ${x^2 + bx + \\Bigl(\\tfrac{b}{2}\\Bigr)^2 = \\Bigl(x + \\tfrac{b}{2}\\Bigr)^2}.$' },
];
for (const vp of ['phone360', 'phone']) {
  for (const mode of ['learn', 'teach']) {
    test(`CH10.card: a long name and a wide formula stay inside the frame (${vp}, ${mode})`, async () => {
      const h = await open(vp, { mode, beat: BEAT.card });
      for (const [i, c] of LONG_CARDS.entries()) {
        await h.ev(([c, i]) => { __t.K.destroy(); window.__L = CH10.card(scene, c, { place: i ? 'bottom' : 'top', width: 560 }); }, [c, i]);
        await play(h, '__L.show()');
        await frames(h);
        const got = await h.ev(() => {
          const svg = scene.svg.getBoundingClientRect(), r = __L.rect();
          const glyphs = (el) => {
            const out = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange();
            for (let n = w.nextNode(); n; n = w.nextNode()) {
              if (!n.textContent.trim()) continue;
              rg.selectNodeContents(n);
              for (const b of rg.getClientRects()) if (b.width > 0) out.push({ t: n.textContent, x: b.x - svg.x, y: b.y - svg.y, r: b.right - svg.x, b: b.bottom - svg.y });
            }
            return out;
          };
          return { r, name: glyphs(__L.mobs[1].el), text: glyphs(__L.mobs[2].el) };
        });
        const { r } = got, bad = [];
        for (const [part, gs] of [['name', got.name], ['text', got.text]]) {
          assert.ok(gs.length > 0, `${part} drawn`);
          for (const g of gs) {
            if (g.x < r.x - 0.5 || g.r > r.x + r.w + 0.5) bad.push(`${part} "${g.t}" across [${g.x.toFixed(1)}, ${g.r.toFixed(1)}] not in [${r.x.toFixed(1)}, ${(r.x + r.w).toFixed(1)}]`);
            if (g.y < r.y - 0.5 || g.b > r.y + r.h + 0.5) bad.push(`${part} "${g.t}" down [${g.y.toFixed(1)}, ${g.b.toFixed(1)}] not in [${r.y.toFixed(1)}, ${(r.y + r.h).toFixed(1)}]`);
          }
        }
        assert.deepEqual(bad, [], `card ${i}: every word inside the frame`);
        const nameBottom = Math.max(...got.name.map((g) => g.b)), textTop = Math.min(...got.text.map((g) => g.y));
        assert.ok(textTop >= nameBottom - 0.5, `card ${i}: the text starts below the name (${textTop.toFixed(1)} vs ${nameBottom.toFixed(1)})`);
        await h.ev(() => __L.destroy());
      }
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    });
  }
}
