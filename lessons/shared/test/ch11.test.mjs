// CH11 (src/ch11.js): the pure helpers in Node, then the figures in a browser on the fixture in test/fixture-ch11, driven with
// real mouse drags and clicks on a laptop (1093 x 530) and real touch drags and taps on a phone (360 x 740).
// The fixture is built in a temp folder next to a link to lessons/shared, the way a Chapter 11 lesson loads
// "../shared/src/ch6.js" and "../shared/src/ch11.js"; nothing is written into the repository.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, symlinkSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
import { makeDriver } from './widget-helpers.mjs';
import { touchDrag } from './angle-helpers.mjs';
const require = createRequire(import.meta.url);
const CH11 = require('../src/ch11.js');

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-9, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };
const RAD = Math.PI / 180;

// ---------------------------------------------------------------- pure helpers
test('CH11.num: places, fixed, leading zero, thousands, true minus, approx', () => {
  assert.equal(CH11.num(0.26795, { dp: 3 }), '0.268');
  assert.equal(CH11.num(0.7, { dp: 3, fixed: true }), '0.700');
  assert.equal(CH11.num(52.2388, { dp: 0 }), '52');
  assert.equal(CH11.num(8100, { tex: true }), '8{,}100');
  assert.equal(CH11.num(8100), '8,100');
  assert.equal(CH11.num(-1.5), '−1.5');
  assert.equal(CH11.num(286.98, { dp: 0, approx: true }), '≈ 287');
  assert.equal(CH11.num(286.98, { dp: 0, approx: true, tex: true }), '\\approx 287');
  assert.equal(CH11.num(0.268), '0.27', 'two places by default');
  assert.equal(CH11.num(-0.0001), '0', 'no minus on a zero');
  assert.equal(CH11.num(1.005, { dp: 2 }), '1.01', 'no float slip');
  assert.equal(CH11.num(14.1, { dp: 2, fixed: true }), '14.10');
  assert.equal(CH11.num(42.4263, { dp: 4 }), '42.4263');
});

test('CH11.surd: simplest radical form, reduced fractions, throws', () => {
  assert.equal(CH11.surd(4, 3), '4\\sqrt{3}');
  assert.equal(CH11.surd(1, 2), '\\sqrt{2}');
  assert.equal(CH11.surd(1, 48), '4\\sqrt{3}');
  assert.equal(CH11.surd(2, 4), '4');
  assert.equal(CH11.surd(1, 3, { den: 2 }), '\\tfrac{\\sqrt{3}}{2}');
  assert.equal(CH11.surd(1, 2, { den: 2 }), '\\tfrac{\\sqrt{2}}{2}');
  assert.equal(CH11.surd(3, 1, { den: 6 }), '\\tfrac{1}{2}');
  assert.equal(CH11.surd(30, 2), '30\\sqrt{2}');
  assert.equal(CH11.surd(6, 3, { den: 3 }), '2\\sqrt{3}');
  assert.equal(CH11.surd(1, 12, { den: 4 }), '\\tfrac{\\sqrt{3}}{2}');
  assert.equal(CH11.surd(-1, 2), '-\\sqrt{2}');
  assert.equal(CH11.surd(5, 0), '0');
  assert.throws(() => CH11.surd(1, -2));
  assert.throws(() => CH11.surd(1.5, 2));
  assert.throws(() => CH11.surd(1, 2, { den: 0 }));
  assert.throws(() => CH11.surd(1, 2, { den: 1.5 }));
});

test('CH11.trig, ratio, angleFor: the table values and the inverse look-ups', () => {
  close(CH11.trig('sin', 30), 0.5, 1e-12);
  close(CH11.trig('tan', 45), 1, 1e-12);
  close(CH11.trig('cos', 60), 0.5, 1e-12);
  assert.throws(() => CH11.trig('sec', 30));
  assert.throws(() => CH11.trig('constructor', 30));
  assert.throws(() => CH11.trig('sin', 90));
  assert.throws(() => CH11.trig('sin', 0));
  assert.deepEqual([CH11.ratio('tan', 15), CH11.ratio('sin', 35), CH11.ratio('cos', 35), CH11.ratio('tan', 35)], [0.268, 0.574, 0.819, 0.7]);
  assert.deepEqual([CH11.ratio('tan', 40), CH11.ratio('sin', 20), CH11.ratio('tan', 39), CH11.ratio('tan', 89)], [0.839, 0.342, 0.81, 57.29]);
  assert.equal(CH11.ratio('tan', 35, 4), 0.7002);
  assert.deepEqual([CH11.angleFor('sin', 0.755), CH11.angleFor('cos', 0.927), CH11.angleFor('tan', 0.156)], [49, 22, 9]);
  assert.deepEqual([CH11.angleFor('sin', 0.34), CH11.angleFor('tan', 1.615), CH11.angleFor('cos', 0.093)], [20, 58, 85]);
  // a tie goes to the smaller angle: halfway between tan 1 and tan 2
  assert.equal(CH11.angleFor('tan', (0.017 + 0.035) / 2), 1);
});

test('CH11.cut: the foot of the altitude and the six lengths', () => {
  const r = CH11.cut([-2.5, 0], [2.5, 0], [0.7, 2.4]);
  closePt(r.D, [0.7, 0]);
  for (const [k, v] of Object.entries({ x: 1.8, y: 3.2, h: 2.4, a: 3, b: 4, c: 5 })) close(r[k], v, 1e-9, k);
  const C = [4 * Math.cos(70 * RAD), -1.5 + 4 * Math.sin(70 * RAD)];
  const s = CH11.cut([-4, -1.5], [4, -1.5], () => C);
  closePt(s.D, [1.368, -1.5], 1e-3);
  for (const [k, v] of Object.entries({ x: 2.632, y: 5.368, h: 3.759, a: 4.589, b: 6.553 })) close(s[k], v, 1e-3, k);
  close(s.c, 8);
  close(s.h ** 2, s.x * s.y, 1e-9, 'h^2 = xy');
  close(s.a ** 2, s.x * s.c, 1e-9, 'a^2 = xc');
});

test('CH11.onSegment and onCircle: projection, clamp and snap', () => {
  const s = CH11.onSegment([1, 0], [5, 0], { snapT: 0.125 });
  closePt(s([3.2, 1]), [3, 0]);
  assert.equal(s.t([3.2, 1]), 0.5);
  closePt(CH11.onSegment([4, 0], [14, 0], { snapT: 0.1 })([20, 3]), [14, 0]);
  const d = CH11.onSegment([1.638, 1.148], [9.828, 6.888], { snapT: 0.1 });
  closePt(d([3, 2]), [3.276, 2.296], 1e-3);
  close(d.t([3, 2]), 0.2);
  const k = CH11.onSegment([0, 0], [10, 0], { t0: 0.1, t1: 0.9 });
  assert.equal(k.t([-5, 0]), 0.1); assert.equal(k.t([50, 0]), 0.9);
  close(k.snapWorld(), 0);
  close(CH11.onSegment([0, 0], [10, 0], { snapT: 0.1 }).snapWorld(), 1);
  const c = CH11.onCircle([0, -1.5], 4, { from: 30, to: 150, snapDeg: 2 });
  closePt(c([1.5, 3]), [1.236, 2.304], 1e-3);
  assert.equal(c.deg([1.5, 3]), 72);
  closePt(CH11.onCircle([0, -1.5], 4, { from: 30, to: 150 })([5, -1.5]), [3.464, 0.5], 1e-3);
  assert.equal(c.deg([-5, -1.6]), 150, 'below on the left: the nearer end');
  close(c.snapWorld(), 4 * 2 * RAD);
  // function points are read on every call
  let o = [0, 0];
  const m = CH11.onCircle(() => o, () => 2);
  closePt(m([5, 0]), [2, 0]);
  o = [1, 1];
  closePt(m([5, 1]), [3, 1]);
});

// ---------------------------------------------------------------- browser
const BEAT = { cut: 0, segment: 1, roles: 2, eqs: 3, table: 4, keep: 5, scratch: 6 };
const VPS = ['laptop125', 'phone360'];
const GOLD = 'rgb(240, 172, 95)', TRUTH = '#58C4DD';
let browser, base, fix;
before(async () => {
  base = mkdtempSync(join(tmpdir(), 'ch11-'));
  fix = join(base, 'fixture-ch11');
  symlinkSync(root, join(base, 'shared'));
  mkdirSync(fix);
  copyFileSync(join(root, 'test/fixture-ch11/lesson.config.json'), join(fix, 'lesson.config.json'));
  symlinkSync(join(root, 'test/fixture-ch11/lesson.js'), join(fix, 'lesson.js'));
  execFileSync('node', [join(root, 'build.mjs'), fix], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); if (base) rmSync(base, { recursive: true, force: true }); });

async function open(vpName, { mode = 'learn', beat = 0, state = 'done' } = {}) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(fix, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player);
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await page.evaluate(() => { scene.timeScale = 0.25; }); // the animations are not under test here: play them fast
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
const labBox = (h, expr) => h.ev((e) => { const m = new Function('return (' + e + ')')(); const r = m.el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; }, expr);
const play = (h, expr, instant = true) => h.ev(async ([e, inst]) => { scene.instant = inst; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, [expr, instant]);
const handleAt = (h, id) => h.ev((i) => { const r = document.querySelector(`[data-handle="${i}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);
const worldBox = (h, expr) => h.ev((e) => { const r = new Function('return (' + e + ')')(); const a = scene.cam.toScreen([r[0], r[3]]), b = scene.cam.toScreen([r[2], r[1]]); return [a[0], a[1], b[0], b[1]]; }, expr);
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
const pressCheck = async (h, id, mobExpr) => {
  const at = await handleAt(h, id);
  if (h.touch) {
    const cdp = await h.ctx.newCDPSession(h.page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] });
    assert.equal(await h.ev((e) => new Function('return (' + e + ')')().el.classList.contains('key-down'), mobExpr), true, 'pressed');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();
  } else {
    await h.page.mouse.move(at[0], at[1]); await h.page.mouse.down();
    assert.equal(await h.ev((e) => new Function('return (' + e + ')')().el.classList.contains('key-down'), mobExpr), true, 'pressed');
    await h.page.mouse.up();
  }
  assert.equal(await h.ev((e) => new Function('return (' + e + ')')().el.classList.contains('key-spring'), mobExpr), true, 'springs back');
};

for (const vp of VPS) {
  test(`CH11.handle on a circle drives CH11.right, its altitude and CH11.readout: drag, snap, clamp, keys, lock, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.cut, state: 'exploring' });
    assert.equal(await h.locked(), true, 'Continue waits for a release');
    const el = '[data-handle="C"]';
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('role'), el), 'slider');
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('aria-label'), el), 'Drag the point');
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('aria-valuetext'), el), '70 degrees');
    // the figure: a right angle at C, D the foot, h^2 = xy on the HUD
    close(await h.ev(() => __t.T.angle('C')), 90, 1e-9, 'angle C');
    closePt(await h.ev(() => __t.alt.D()), [1.368, -1.5], 1e-3, 'D');
    assert.equal(await h.ev(() => __t.rd.value('h2')), '14.13');
    assert.equal(await h.ev(() => __t.rd.value('xy')), '14.13');
    assert.equal(await h.ev(() => __t.rd.value('C')), '90^{\\circ}');
    assert.equal(await h.ev(() => __t.rd.mobs[0].content), 'h^2 = 14.13');
    // the readout sits right of the triangle on a laptop and above it on a phone, inside the stage
    const rect = await h.ev(() => __t.rd.rect('h2')), tri = await worldBox(h, '__t.T.region(0)'), stage = await h.ev(() => scene.size);
    if (vp === 'laptop125') { assert.ok(rect.x > tri[2], 'right of the figure'); assert.ok((await h.ev(() => __t.rd.inset())).right > 0); }
    else { assert.ok(rect.y + rect.h < tri[1], 'above the figure'); assert.ok((await h.ev(() => __t.rd.inset())).top > 0); }
    assert.ok(rect.x >= 0 && rect.x + rect.w <= stage.w, 'inside the stage');
    assert.equal(await h.ev(() => getComputedStyle(__t.rd.mobs[0].el).color), 'rgb(92, 208, 179)', 'the row keeps its color');
    // names sit outside the triangle: each farther from the centroid than its vertex
    const out = await h.ev(() => {
      const P = __t.T.pts(), g = [(P.A[0] + P.B[0] + P.C[0]) / 3, (P.A[1] + P.B[1] + P.C[1]) / 3], G = scene.cam.toScreen(g);
      return ['A', 'B', 'C', 'D'].map((n) => {
        const lab = scene.mobs.find((m) => m.el && m.el.classList && m.el.classList.contains('lbl') && m.el.textContent === n);
        const r = lab.el.getBoundingClientRect(), V = scene.cam.toScreen(n === 'D' ? __t.alt.D() : P[n]);
        return [n, Math.hypot(r.x + r.width / 2 - G[0], r.y + r.height / 2 - G[1]), Math.hypot(V[0] - G[0], V[1] - G[1])];
      });
    });
    for (const [n, dl, dv] of out) assert.ok(dl > dv, `${n} sits outside (${dl.toFixed(1)} > ${dv.toFixed(1)})`);
    // the key-style press, then a tap that moves nothing is a release with moved false
    await pressCheck(h, 'C', '__t.h.mobs[1]');
    assert.equal(await h.ev(() => __t.h.releases.length), 1);
    assert.equal(await h.ev(() => __t.h.releases[0].moved), false);
    assert.equal(await h.ev(() => __t.h.value()), 70, 'the tap left C in place');
    await h.ev(() => { __t.h.releases.length = 0; __ev.length = 0; });
    // a real drag to about 100.7 degrees: C snaps to 100, the angle at C stays right, the readout follows
    await drag(h, await handleAt(h, 'C'), await h.toScreen(polar([0, -1.5], 4.3, 100.7)));
    assert.equal(await h.ev(() => __t.h.value()), 100);
    closePt(await h.ev(() => __t.h.p()), polar([0, -1.5], 4, 100), 1e-9, 'on the circle');
    close(await h.ev(() => __t.T.angle('C')), 90, 1e-9, 'still right');
    const info = await h.ev(() => __t.alt.info());
    close(info.h ** 2, info.x * info.y, 1e-9, 'h^2 = xy');
    await frames(h);
    assert.equal(await h.ev(() => __t.rd.value('h2')), await h.ev(() => __t.rd.value('xy')));
    assert.equal(await h.ev(() => __t.rd.value('h2')), CH11.num(info.h ** 2));
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('aria-valuetext'), el), '100 degrees');
    assert.equal(await h.ev(() => __t.h.releases.length), 1, 'one release');
    assert.ok(await h.ev(() => __ev.filter((e) => e[0] === 'change').length) >= 1, 'change events while dragging');
    assert.deepEqual(await h.ev(() => __ev[__ev.length - 1]), ['release', 100]);
    assert.equal(await h.locked(), false, 'the explore is done');
    // past the ends: clamped to 150 and 30
    await drag(h, await handleAt(h, 'C'), await h.toScreen([-4.4, -1.2]));
    assert.equal(await h.ev(() => __t.h.value()), 150, 'clamped at 150');
    await drag(h, await handleAt(h, 'C'), await h.toScreen([4.4, -1.4]));
    assert.equal(await h.ev(() => __t.h.value()), 30, 'clamped at 30');
    // CD's label sits on the side of the longer piece of AB: at least half its width plus 4 px from both legs, either way past 90
    for (const deg of [130, 50]) {
      await h.ev((d) => __t.h.setDraft(__t.track.at(d)), deg);
      await frames(h);
      const g = await h.ev(() => {
        const P = __t.T.pts(), S = (p) => scene.cam.toScreen(p), r = __t.alt.h.label.el.getBoundingClientRect(), o = scene.svg.getBoundingClientRect();
        return { c: [r.x - o.x + r.width / 2, r.y - o.y + r.height / 2], w: r.width, A: S(P.A), B: S(P.B), C: S(P.C) };
      });
      const toSeg = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2))); return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]); };
      for (const [leg, a] of [['CA', g.A], ['CB', g.B]]) {
        const dd = toSeg(g.c, g.C, a);
        assert.ok(dd >= g.w / 2 + 4, `${deg}°: h is ${dd.toFixed(1)} px from ${leg} (needs ${(g.w / 2 + 4).toFixed(1)})`);
      }
    }
    // no two labels on stage overlap, at 30, 90 and 150 degrees (AB's label c sits in a second row under x, D and y)
    const ovl = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
    for (const deg of [30, 90, 150]) {
      await h.ev((d) => __t.h.setDraft(__t.track.at(d)), deg);
      await frames(h);
      const boxes = await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +getComputedStyle(l).opacity > 0.5 && l.textContent.trim())
        .map((l) => { const r = l.getBoundingClientRect(); return { t: l.textContent, b: [r.left, r.top, r.right, r.bottom] }; }));
      assert.ok(['c', 'D', 'x', 'y', 'h'].every((t) => boxes.some((x) => x.t === t)), `${deg}°: the labels are on stage`);
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        assert.ok(!ovl(boxes[i].b, boxes[j].b), `${deg}°: "${boxes[i].t}" overlaps "${boxes[j].t}" (${boxes[i].b.map(Math.round)} / ${boxes[j].b.map(Math.round)})`);
      }
    }
    // keys: along the circle by one snap (2 degrees), Shift x5; letting go of a key is a release
    await h.ev(() => __t.h.setDraft(__t.track.at(100)));
    const nRel = await h.ev(() => __t.h.releases.length);
    await h.page.focus(el);
    await h.page.keyboard.press('ArrowRight');
    assert.equal(await h.ev(() => __t.h.value()), 98, 'ArrowRight moves C right, down the circle');
    await h.page.keyboard.press('Shift+ArrowLeft');
    assert.equal(await h.ev(() => __t.h.value()), 108, 'Shift+ArrowLeft: five steps back');
    assert.equal(await h.ev(() => __t.h.releases.length), nRel + 2, 'each key release counts');
    assert.equal(await h.ev(() => player.i), BEAT.cut, 'arrow keys on the handle do not change the beat');
    // setDraft: one change, no release
    const ev0 = await h.ev(() => __ev.length), rel0 = await h.ev(() => __t.h.releases.length);
    await h.ev(() => __t.h.setDraft([3, 3]));
    assert.equal(await h.ev(() => __t.h.value()), 56, 'projected and snapped');
    assert.deepEqual(await h.ev((n) => __ev.slice(n), ev0), [['change', 56]]);
    assert.equal(await h.ev(() => __t.h.releases.length), rel0);
    // lock and unlock
    await h.ev(() => __t.h.lock());
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('tabindex'), el), '-1');
    await drag(h, await handleAt(h, 'C'), await h.toScreen(polar([0, -1.5], 4, 120)));
    assert.equal(await h.ev(() => __t.h.value()), 56, 'locked: a drag does nothing');
    await h.ev(() => __t.h.unlock());
    await drag(h, await handleAt(h, 'C'), await h.toScreen(polar([0, -1.5], 4, 120)));
    assert.equal(await h.ev(() => __t.h.value()), 120, 'unlocked again');
    // a resize rebuilds the beat; the lesson restores C from ctx.store
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 30, height: size.height - 20 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
    assert.equal(await h.ev(() => __t.h.value()), 120, 'restored after the rebuild');
    close(await h.ev(() => __t.T.angle('C')), 90, 1e-9);
    await frames(h);
    const i2 = await h.ev(() => __t.alt.info());
    assert.equal(await h.ev(() => __t.rd.value('xy')), CH11.num(i2.x * i2.y));
    // AB's label: in the second row while the altitude is on stage, back in the first once it is hidden
    const cGap = () => h.ev(() => {
      const P = __t.T.pts(), a = scene.cam.toScreen(P.A), b = scene.cam.toScreen(P.B), r = __t.T.side('AB').label.el.getBoundingClientRect(), o = scene.svg.getBoundingClientRect();
      return { gap: (r.y - o.y) - Math.max(a[1], b[1]), h: r.height };
    });
    const row2 = await cGap();
    assert.ok(row2.gap > 30, `c in the second row (${row2.gap.toFixed(1)} px below AB)`);
    await play(h, '__t.alt.hide()', false);
    await frames(h);
    const row1 = await cGap();
    close(row1.gap, 12, 1.5, 'c back in the first row');
    await play(h, '__t.alt.show()');
    await frames(h);
    close((await cGap()).gap, row2.gap, 0.5, 'c in the second row again');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH11.handle on a segment and free in a box: drag, clamp, snap, value text, readout units (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.segment, state: 'exploring' });
    assert.equal(await h.ev(() => document.querySelector('[data-handle="s"]').getAttribute('aria-label')), 'Drag X');
    assert.equal(await h.ev(() => document.querySelector('[data-handle="s"]').getAttribute('aria-valuetext')), '0.5');
    assert.equal(await h.ev(() => document.querySelector('[data-handle="f"]').getAttribute('aria-valuetext')), '−2, 2');
    assert.equal(await h.ev(() => __t.rd.value('px')), '4.0\\text{ ft}', 'fixed places and a unit word');
    // the label X sits above the line
    const xl = await labBox(h, "__t.hs.mobs[3]"), at = await handleAt(h, 's');
    assert.ok(xl.cy < at[1] - 10, 'X above its handle');
    // drag along the line, pulled off it: snaps to tenths
    await drag(h, at, await h.toScreen([2.75, -0.4]));
    assert.equal(await h.ev(() => __t.hs.value()), 0.7);
    closePt(await h.ev(() => __t.hs.p()), [2.6, -1]);
    await frames(h);
    assert.equal(await h.ev(() => __t.rd.value('px')), '5.6\\text{ ft}');
    assert.equal(await h.locked(), false);
    // past the end: t1 = 0.9
    await drag(h, await handleAt(h, 's'), await h.toScreen([6, -1]));
    assert.equal(await h.ev(() => __t.hs.value()), 0.9);
    await drag(h, await handleAt(h, 's'), await h.toScreen([-5, -1]));
    assert.equal(await h.ev(() => __t.hs.value()), 0.1);
    // the free handle: bounds then the half-unit snap
    await drag(h, await handleAt(h, 'f'), await h.toScreen([-0.8, 1.2]));
    assert.deepEqual(await h.ev(() => __t.hf.p()), [-1, 1]);
    await drag(h, await handleAt(h, 'f'), await h.toScreen([3, 6]));
    assert.deepEqual(await h.ev(() => __t.hf.p()), [0, 3], 'kept in its box');
    assert.equal(await h.ev(() => document.querySelector('[data-handle="f"]').getAttribute('aria-valuetext')), '0, 3');
    // keys on a free handle move by its snap
    await h.page.focus('[data-handle="f"]');
    await h.page.keyboard.press('ArrowLeft');
    assert.deepEqual(await h.ev(() => __t.hf.p()), [-0.5, 3]);
    await h.page.keyboard.press('ArrowUp');
    assert.deepEqual(await h.ev(() => __t.hf.p()), [-0.5, 3], 'the box stops it');
    // a tap on the free handle is a release with moved false
    const n = await h.ev(() => __t.hf.releases.length);
    await frames(h); // the key steps above are drawn on the next frame
    await h.tapAt(...await handleAt(h, 'f'));
    assert.equal(await h.ev(() => __t.hf.releases.length), n + 1);
    assert.equal(await h.ev(() => __t.hf.releases[__t.hf.releases.length - 1].moved), false);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH11.right: roles slide between the legs, marks with one and two arcs, setSide, morphTo, fill, hide (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.roles });
    // after set('B'): "opposite" beside CA, "adjacent" beside BC, "hypotenuse" beside AB
    const near = () => h.ev(() => {
      const P = __t.T.pts(), mid = (p, q) => scene.cam.toScreen([(P[p][0] + P[q][0]) / 2, (P[p][1] + P[q][1]) / 2]);
      const sides = { BC: mid('B', 'C'), CA: mid('C', 'A'), AB: mid('A', 'B') };
      const out = {};
      for (const w of ['opposite', 'adjacent', 'hypotenuse']) {
        const r = __t.R.words[w].el.getBoundingClientRect(), c = [r.x + r.width / 2, r.y + r.height / 2];
        out[w] = Object.entries(sides).sort((a, b) => Math.hypot(a[1][0] - c[0], a[1][1] - c[1]) - Math.hypot(b[1][0] - c[0], b[1][1] - c[1]))[0][0];
      }
      return out;
    });
    assert.equal(await h.ev(() => __t.R.id()), 'B');
    assert.deepEqual(await near(), { opposite: 'CA', adjacent: 'BC', hypotenuse: 'AB' });
    // back to A, played for real: the leg words swap sides; "hypotenuse" stays
    const hyp0 = await labBox(h, '__t.R.words.hypotenuse');
    await play(h, "__t.R.set('A')", false);
    assert.deepEqual(await near(), { opposite: 'BC', adjacent: 'CA', hypotenuse: 'AB' });
    const hyp1 = await labBox(h, '__t.R.words.hypotenuse');
    close(hyp1.cx, hyp0.cx, 0.5, 'hypotenuse stays'); close(hyp1.cy, hyp0.cy, 0.5);
    // words sit outside the triangle and clear of the side labels
    const boxes = await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +getComputedStyle(l).opacity > 0.5).map((l) => { const r = l.getBoundingClientRect(); return { t: l.textContent, b: [r.left, r.top, r.right, r.bottom] }; }));
    const ov = (a, b) => a[0] < b[2] - 1 && b[0] < a[2] - 1 && a[1] < b[3] - 1 && b[1] < a[3] - 1;
    for (const w of boxes.filter((x) => ['opposite', 'adjacent', 'hypotenuse'].includes(x.t))) {
      for (const o of boxes) if (o !== w) assert.ok(!ov(w.b, o.b), `"${w.t}" overlaps "${o.t}"`);
      assert.ok(w.b[0] >= -1 && w.b[2] <= h.vp.width + 1, `"${w.t}" inside the screen`);
    }
    // marks: A has one arc with its label, B two arcs; restyle in place
    assert.equal(await h.ev(() => __t.mA.mobs.length), 1);
    assert.equal(await h.ev(() => __t.mB.mobs.filter((m) => m.scene).length), 2);
    close(await h.ev(() => __t.mA.deg()), 35, 0.1, 'the angle at A');
    await h.ev(() => __t.T.mark('B', { arcs: 1, color: '#f0ac5f' }));
    assert.equal(await h.ev(() => __t.mB.mobs.length), 1, 'back to one arc');
    assert.equal(await h.ev(() => __t.mB.arcs[0].style.stroke), '#f0ac5f');
    assert.equal(await h.ev(() => __t.T.mark('B') === __t.mB), true, 'made once');
    // the right-angle mark at C: three points (a square corner)
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.pts && m.pts.length === 3 && m.style.stroke === '#FFFFFF' && m.parts).length >= 1), true);
    // setSide: color, label, ticks
    await h.ev(() => __t.T.setSide('CB', { color: '#5cd0b3', label: '3.5', ticks: 2 }));
    await frames(h);
    assert.equal(await h.ev(() => __t.T.side('BC').line.style.stroke), '#5cd0b3');
    assert.equal(await h.ev(() => __t.T.side('BC').label.content), '3.5');
    assert.equal(await h.ev(() => __t.T.side('BC').ticks.mob.scene === scene), true, 'ticks on stage');
    assert.throws(() => CH11.right(null, {}), /no point/);
    // morphTo lands exactly, played or instant
    await play(h, '__t.T.morphTo({ A: [-3, -1.5], B: [2.5, 3], C: [2.5, -1.5] })', false);
    assert.deepEqual(await h.ev(() => __t.T.pts()), { A: [-3, -1.5], B: [2.5, 3], C: [2.5, -1.5] });
    await play(h, '__t.T.morphTo({ A: [-2.5, -1.5] })');
    assert.deepEqual(await h.ev(() => __t.T.pts().A), [-2.5, -1.5]);
    // fill on, fill off
    await play(h, "__t.T.fill('#ee8fc6', { opacity: 0.3 })");
    assert.equal(await h.ev(() => scene.mobs.some((m) => m.style && m.style.fill === '#ee8fc6' && Math.abs(m.style.fillOpacity - 0.3) < 1e-9)), true);
    await play(h, '__t.T.fill(null)');
    assert.equal(await h.ev(() => scene.mobs.some((m) => m.style && m.style.fill === '#ee8fc6')), false);
    // hide takes everything away, roles and marks included
    await play(h, '__t.T.hide()', false);
    assert.equal(await h.ev(() => scene.mobs.length), 0);
    assert.equal(await h.ev(() => document.querySelectorAll('#labels .lbl').length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH11.eqs: replace and merge leave only the new lines; notes are gray; a narrow stage keeps the last four (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.eqs });
    assert.deepEqual(await h.ev(() => __t.Q.rows()), ['hm', 'n1', 'ab']);
    assert.equal(await h.ev(() => __t.Q.line('hm').content), 'h^2 = 1.8 \\cdot y');
    assert.equal(await h.ev(() => __t.Q.line('ab').content), 'a^2 + b^2 = x c + y c');
    const onStage = await h.ev(() => scene.mobs.filter((m) => m.space === 'hud' && m.el && m.el.matches('.lbl')).map((m) => m.content));
    assert.deepEqual(onStage.sort(), ['a^2 + b^2 = x c + y c', 'h^2 = 1.8 \\cdot y', 'x = 1.8'], 'only the new lines');
    assert.equal(await h.ev(() => document.querySelectorAll('#labels .morph').length), 0, 'no moving glyphs left');
    assert.equal(await h.ev(() => getComputedStyle(__t.Q.line('n1').el).color), 'rgb(136, 136, 136)', 'the note is gray');
    const a = await labBox(h, "__t.Q.line('hm')"), n = await labBox(h, "__t.Q.line('n1')"), b = await labBox(h, "__t.Q.line('ab')");
    assert.ok(a.y + a.h <= n.y + 1 && n.y + n.h <= b.y + 1, 'in order, top to bottom');
    assert.ok(n.h < a.h, 'the note is smaller');
    const tri = await worldBox(h, '__t.T.region(0)');
    if (vp === 'laptop125') assert.ok(a.x > tri[2], 'beside the figure'); else assert.ok(b.y + b.h < tri[1], 'above the figure');
    for (const r of [a, n, b]) assert.ok(r.x >= 0 && r.x + r.w <= h.vp.width, 'inside the stage');
    const rr = await h.ev(() => __t.Q.rect('ab'));
    close(rr.y, b.y - (await h.ev(() => document.getElementById('labels').getBoundingClientRect().top)), 1, 'rect');
    await play(h, "__t.Q.remove('n1')", false);
    assert.deepEqual(await h.ev(() => __t.Q.rows()), ['hm', 'ab']);
    // six more lines: a phone keeps the last four, a laptop all of them
    await h.ev(async () => { for (let i = 1; i <= 6; i++) { scene.instant = true; await scene.play(__t.Q.add(`z_${i} = ${i}`, { id: 'z' + i }).anim); scene.instant = false; } });
    const shown = await h.ev(() => __t.Q.rows().filter((id) => scene.has(__t.Q.line(id))));
    assert.deepEqual(shown, vp === 'laptop125' ? ['hm', 'ab', 'z1', 'z2', 'z3', 'z4', 'z5', 'z6'] : ['z3', 'z4', 'z5', 'z6']);
    await play(h, '__t.Q.clear()');
    assert.deepEqual(await h.ev(() => __t.Q.rows()), []);
    assert.equal(await h.ev(() => __t.Q.mobs.length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH11.table: placed beside or above, scrolls 35 to the middle, a truth-blue highlight, a cell as a source (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.table });
    const n = vp === 'laptop125' ? 9 : 5;
    assert.equal(await h.ev(() => __t.tb.value('tan', 35)), '0.700');
    assert.equal(await h.ev(() => __t.tb.value('sin', 20)), '0.342');
    assert.equal(await h.ev(() => __t.tb.value('tan', 89)), '57.290');
    assert.equal(await h.ev(() => __t.tb.cell('tan', 35).content), '0.700');
    assert.equal(await h.ev(() => __t.tb.cell('tan', 35) === __t.tb.cell('tan', 35)), true, 'one label per cell');
    assert.equal(await h.ev(() => __t.tb.top()), 35 - (n - 1) / 2, 'row 35 in the middle');
    // the rows on stage: the n in the window, each with its angle and three values, in order
    const rows = await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +getComputedStyle(l).opacity > 0.5).map((l) => l.textContent).filter((t) => /^\d+∘$/.test(t)));
    assert.deepEqual(rows, Array.from({ length: n }, (_, i) => `${35 - (n - 1) / 2 + i}∘`));
    const heads = await h.ev(() => __t.tb.mobs.slice(3, 7).map((m) => m.el.textContent));
    assert.deepEqual(heads, ['angle', 'sin', 'cos', 'tan']);
    // the highlight: a truth-blue frame around the tan cell of row 35
    const hl = await h.ev((c) => scene.mobs.filter((m) => m.space === 'hud' && m.style.stroke === c && m.el.getAttribute('opacity') !== '0').map((m) => m.el.getBoundingClientRect()).map((r) => [r.x, r.y, r.width, r.height]), TRUTH);
    assert.equal(hl.length, 1, 'one highlight');
    const cell = await labBox(h, "__t.tb.cell('tan', 35)");
    assert.ok(hl[0][0] <= cell.x && hl[0][1] <= cell.y && hl[0][0] + hl[0][2] >= cell.x + cell.w && hl[0][1] + hl[0][3] >= cell.y + cell.h, 'around the cell');
    // placement and its inset
    const box = await h.ev(() => __t.tb.region(0)), r35 = await h.ev(() => __t.tb.rowRect(35)), stage = await h.ev(() => scene.size), ins = await h.ev(() => __t.tb.inset());
    assert.ok(r35.x >= 0 && r35.x + r35.w <= stage.w && r35.y >= 0, 'row inside the stage');
    if (vp === 'laptop125') { assert.ok(ins.right > 0 && r35.x > stage.w / 2, 'at the right'); }
    else { assert.ok(ins.top > 0 && r35.y < stage.h / 2, 'at the top'); }
    assert.ok(box[2] > box[0]);
    // the equation took its 0.700 from the cell, which stays where it is
    assert.equal(await h.ev(() => __t.Q.line('t').content), '\\tan 35^{\\circ} = 0.700');
    assert.equal(await h.ev(() => scene.has(__t.tb.cell('tan', 35))), true);
    assert.equal(await h.ev(() => document.querySelectorAll('#labels .morph').length), 0);
    // scroll to the ends: the window stops at the first and the last rows; rows outside leave the stage
    await play(h, '__t.tb.scrollTo(2)', false);
    assert.equal(await h.ev(() => __t.tb.top()), 1);
    assert.equal(await h.ev(() => scene.has(__t.tb.cell('tan', 35))), false, 'row 35 left the stage');
    await play(h, '__t.tb.scrollTo(89)');
    assert.equal(await h.ev(() => __t.tb.top()), 89 - n + 1);
    const rowsOn = await h.ev(() => __t.tb.mobs.filter((m) => m.el && /^\d+∘$/.test(m.el.textContent)).length);
    assert.equal(rowsOn, n, 'only the window\'s rows on stage');
    await h.ev(() => __t.tb.unhighlight());
    assert.equal(await h.ev((c) => scene.mobs.filter((m) => m.style && m.style.stroke === c).length, TRUTH), 0);
    assert.throws(() => CH11.table(null, { kinds: ['sec'] }), /kinds/);
    await play(h, '__t.tb.hide()', false);
    assert.equal(await h.ev(() => __t.tb.mobs.filter((m) => m.scene).length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH11 sizes follow scene.uiScale in teaching mode (${vp})`, async () => {
    const h = await open(vp, { mode: 'teach', beat: BEAT.cut, state: 'exploring' });
    assert.equal(await h.ev(() => scene.uiScale), 1.25);
    assert.equal(await h.ev(() => __t.T.mobs.find((m) => m.el && m.el.textContent === 'A').el.style.fontSize), '25px', 'names: 20 px x 1.25');
    assert.equal(await h.ev(() => __t.rd.mobs[0].el.style.fontSize), '25px', 'readout: 20 px x 1.25');
    assert.equal(await h.ev(() => __t.h.mobs[1].el.getAttribute('r')), '10', 'handle dot: 8 px x 1.25');
    assert.equal(await h.ev(() => __t.h.mobs[2].el.getAttribute('r')), '27.5', 'hit area: 22 px x 1.25');
    await drag(h, await handleAt(h, 'C'), await h.toScreen(polar([0, -1.5], 4, 110)));
    assert.equal(await h.ev(() => __t.h.value()), 110, 'a drag works in teaching mode');
    await h.goto(BEAT.table, 'done');
    assert.equal(await h.ev(() => __t.tb.cell('tan', 35).el.style.fontSize), '22.5px', 'table: 18 px x 1.25');
    const r = await h.ev(() => __t.tb.rowRect(35)), stage = await h.ev(() => scene.size);
    assert.ok(r.y + r.h <= stage.h && r.x + r.w <= stage.w, 'the table still fits');
    // the roles beat frames with T.region, which takes in the names, side labels and role words: all inside the safe area
    await h.goto(BEAT.roles, 'done');
    const safe = await h.ev(() => { const o = scene.svg.getBoundingClientRect(), b = scene.baseInsets; return [o.x + b.left, o.x + scene.size.w - b.right]; });
    const labs = await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +getComputedStyle(l).opacity > 0.5).map((l) => { const q = l.getBoundingClientRect(); return [l.textContent, q.left, q.right]; }));
    assert.ok(labs.some((l) => l[0] === 'adjacent'), 'the role words are on stage');
    for (const [t, l, rr] of labs) assert.ok(l >= safe[0] - 0.5 && rr <= safe[1] + 0.5, `"${t}" (${l.toFixed(1)}..${rr.toFixed(1)}) inside the safe area ${safe.map((v) => v.toFixed(1))}`);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH11 instant replay: finish() and the player's rebuild give the played picture (${vp})`, async () => {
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
      const tri = () => CH11.right(scene, { A: [-4, -1.5], B: [4, -1.5], C: [1.368, 2.259] }, { sides: { BC: { color: '#f0ac5f', label: 'a', ticks: 1 }, CA: { color: '#ee8fc6', label: 'b' } } });
      const now = (a) => () => a;
      window.__cases = {
        rightShow: () => { const T = tri(); return [() => T.show()]; },
        rightAll: () => {
          const T = tri(); const m = T.mark('A', { label: '\\alpha' }); const m2 = T.mark('B', { arcs: 2, color: '#f0ac5f' });
          const al = T.altitude({ h: { color: '#5cd0b3', label: 'h' }, x: { color: '#b28fe8', label: 'x' }, y: { color: '#c7b8f5', label: 'y' } });
          const R = T.roles('A');
          return [() => T.show(), () => m.show(), () => m2.show(), () => al.show(), () => R.show(), () => R.set('B'), () => T.flash(), () => T.fill('#5cd0b3', { opacity: 0.3 }),
            () => T.morphTo({ A: [-3, -1.5], B: [3, -1.5], C: [-1.08, 1.27] })];
        },
        rightHide: () => { const T = tri(); const al = T.altitude(); const R = T.roles('B'); return [() => T.show(), () => al.show(), () => R.show(), () => T.hide()]; },
        rightHideEarly: () => { const T = tri(); const m = T.mark('A'); const hide = T.hide(); return [() => T.show(), () => m.show(), now(hide)]; },
        handle: () => { const H = CH11.handle(scene, [1, 1], { id: 'q', label: 'Q', project: CH11.onSegment([0, 0], [4, 0], { snapT: 0.25 }) }); return [() => H.show(), () => H.flash()]; },
        handleHide: () => { const H = CH11.handle(scene, [1, 1], { id: 'q', label: 'Q' }); const hide = H.hide(); return [() => H.show(), now(hide)]; },
        readout: () => { const R = CH11.readout(scene, [{ id: 'a', tex: 'a', value: () => 2.5, color: '#f0ac5f' }, { id: 'k', tex: '\\tan A', value: 0.7, dp: 3, fixed: true }, { id: 'd', tex: '\\measuredangle A', value: 35, unit: '°' }], { title: 'Live' }); R.mark('k'); return [() => R.show(), () => R.flash('a')]; },
        readoutHide: () => { const R = CH11.readout(scene, [{ id: 'a', tex: 'a', value: 1 }]); const hide = R.hide(); R.mark('a'); return [() => R.show(), now(hide)]; },
        eqs: () => {
          const Q = CH11.eqs(scene);
          return [() => Q.add('h^2 = x \\cdot y', { id: 'p' }).anim, () => Q.note('x = 1.8', { id: 'n', near: 'p' }).anim,
            () => Q.replace('p', 'h^2 = 1.8 \\cdot y', { extra: ['n'] }), () => Q.add('a^2 = x c', { id: 'a' }).anim, () => Q.add('b^2 = y c', { id: 'b' }).anim,
            () => Q.merge(['a', 'b'], 'a^2 + b^2 = x c + y c'), () => Q.remove('n')];
        },
        eqsMany: () => { const Q = CH11.eqs(scene, { maxNarrow: 2 }); return [1, 2, 3, 4].map((i) => () => Q.add(`z_${i} = ${i}`).anim); },
        eqsClear: () => { const Q = CH11.eqs(scene); return [() => Q.add('a = b').anim, () => Q.add('c = d').anim, () => Q.clear()]; },
        table: () => { const T = CH11.table(scene, { kinds: ['sin', 'tan'] }); return [() => T.show(), () => T.scrollTo(40), () => T.highlight(40), () => T.highlight(41, { kind: 'tan' }), () => T.scrollTo(70)]; },
        tableHideEarly: () => { const T = CH11.table(scene); const hide = T.hide(); return [() => T.show(), () => T.scrollTo(20), now(hide)]; },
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
    const EMPTY = ['rightHide', 'rightHideEarly', 'handleHide', 'readoutHide', 'eqsClear', 'tableHideEarly'];
    for (const n of await h.ev(() => Object.keys(__cases))) {
      const runs = {};
      for (const how of ['play', 'instant', 'finish']) {
        const r = runs[how] = await h.ev(([x, w]) => __run(x, w), [n, how]);
        if (EMPTY.includes(n)) { assert.equal(r.left, 0, `${n} (${how}): nothing left on stage`); assert.equal(r.labels, 0, `${n} (${how}): no label left`); }
      }
      assert.equal(runs.instant.snap, runs.play.snap, `${n}: the instant replay matches the played picture`);
      assert.equal(runs.finish.snap, runs.play.snap, `${n}: finish() alone matches the played picture`);
    }
    // the player's own rebuild: 'keep' replays the table beat (a scroll, a highlight and a replace) instantly
    await h.goto(BEAT.table, 'done');
    await frames(h);
    const shown = await h.ev(() => __snap());
    await h.goto(BEAT.keep, 'done');
    await frames(h);
    assert.equal(await h.ev(() => __snap()), shown, 'the rebuilt table picture is the played one');
    // and after a resize and back, the roles beat comes back the same
    await h.goto(BEAT.roles, 'done');
    await frames(h);
    const roles = await h.ev(() => __snap());
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 40, height: size.height - 30 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'done', null, { timeout: 30000 });
    await h.page.setViewportSize(size);
    await h.page.waitForFunction(() => player.rebuilds > 1 && document.body.dataset.mode === 'done', null, { timeout: 30000 });
    await frames(h);
    assert.equal(await h.ev(() => __snap()), roles, 'rebuilt after a resize');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}
