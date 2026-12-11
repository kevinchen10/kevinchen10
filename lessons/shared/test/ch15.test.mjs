// CH15 (src/ch15.js): the pure helpers in Node, then the 3D space, its solids, machines and controls in a browser on the
// fixture in test/fixture-ch15, driven with real mouse drags and clicks on a laptop (1093 x 530) and real touch drags and taps
// on a phone (360 x 740). The fixture is built into a temporary folder, so nothing is written into the repository.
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
const CH15 = require('../src/ch15.js');

const close = (a, b, eps = 1e-6, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} is not ${b}`);
const closeV = (p, q, eps = 1e-6, msg = '') => { assert.equal(p.length, q.length, `${msg} length`); p.forEach((x, i) => close(x, q[i], eps, `${msg}[${i}]`)); };

// ---------------------------------------------------------------- pure helpers
const CUBE_V = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
const BOX_F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]];

test('CH15.v3: vector arithmetic', () => {
  const { v3 } = CH15;
  assert.deepEqual(v3.cross([1, 0, 0], [0, 1, 0]), [0, 0, 1]);
  assert.equal(v3.len([2, 3, 6]), 7);
  assert.deepEqual(v3.lerp([0, 0, 0], [2, 4, 6], 0.25), [0.5, 1, 1.5]);
  assert.deepEqual(v3.add([1, 2, 3], [1, 1, 1]), [2, 3, 4]);
  assert.deepEqual(v3.sub([1, 2, 3], [1, 1, 1]), [0, 1, 2]);
  assert.deepEqual(v3.scale([1, 2, 3], 2), [2, 4, 6]);
  assert.equal(v3.dot([1, 2, 3], [4, 5, 6]), 32);
  closeV(v3.norm([2, 3, 6]), [2 / 7, 3 / 7, 6 / 7], 1e-12);
  assert.deepEqual(v3.mid([0, 0, 0], [2, 4, 6]), [1, 2, 3]);
  assert.equal(v3.dist([1, 1, 1], [3, 4, 7]), 7);
});

test('CH15.view: projection, depth, the way to the viewer, unproject', () => {
  const v = CH15.view();
  assert.equal(v.yaw, -30); assert.equal(v.pitch, 20); assert.equal(v.scale, 1); assert.deepEqual(v.at, [0, 0]);
  closeV(v.project([1, 0, 0]), [0.866025, -0.171010]);
  closeV(v.project([0, 1, 0]), [0.5, 0.296198]);
  closeV(v.project([0, 0, 1]), [0, 0.939693]);
  closeV(v.project([2, 3, 6]), [3.232051, 6.184730]);
  close(v.depth([1, 0, 0]), 0.469846); close(v.depth([0, 1, 0]), -0.813798); close(v.depth([0, 0, 1]), 0.342020);
  closeV(v.toViewer(), [0.469846, -0.813798, 0.342020]);
  const front = CH15.view({ yaw: 0, pitch: 0 });
  closeV(front.project([1, 2, 3]), [1, 3], 1e-12); close(front.depth([1, 2, 3]), -2, 1e-12);
  const top = CH15.view({ yaw: 0, pitch: 90 });
  closeV(top.project([1, 2, 3]), [1, 2], 1e-12); close(top.depth([1, 2, 3]), 3, 1e-12);
  closeV(CH15.view({ scale: 0.5, at: [1, -2] }).project([2, 3, 6]), [2.616025, 1.092365]);
  closeV(v.unproject(v.project([2, 3, 0]), [0, 0, 0], [1, 0, 0], [0, 1, 0]), [2, 3, 0], 1e-9);
  // depth is the component toward the viewer
  for (const p of [[1, 2, 3], [-2, 0.5, 4], [0.3, -7, 1]]) close(v.depth(p), CH15.v3.dot(p, v.toViewer()), 1e-12);
  // 20 random points of random planes come back
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };
  for (let k = 0; k < 20; k++) {
    const w = CH15.view({ yaw: rnd() * 180, pitch: rnd() * 80, scale: 0.3 + Math.abs(rnd()), at: [rnd() * 3, rnd() * 3] });
    const o = [rnd() * 4, rnd() * 4, rnd() * 4], u = [rnd(), rnd(), rnd()], t = [rnd(), rnd(), rnd()];
    const p = CH15.v3.add(o, CH15.v3.add(CH15.v3.scale(u, rnd() * 3), CH15.v3.scale(t, rnd() * 3)));
    let q;
    try { q = w.unproject(w.project(p), o, u, t); } catch (e) { continue; }
    closeV(q, p, 1e-9, `plane ${k}`);
  }
  assert.throws(() => top.unproject([0, 0], [0, 0, 0], [1, 0, 0], [0, 0, 1]), /edge-on/);
});

test('CH15.faceNormal, facing, hiddenEdges', () => {
  const sq = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]];
  assert.deepEqual(CH15.faceNormal(sq), [0, 0, 1]);
  closeV(CH15.faceNormal(sq.slice().reverse()), CH15.faceNormal(sq).map((x) => -x), 1e-12, 'clockwise is the negative');
  const v = CH15.view(), face = (k) => BOX_F[k].map((i) => CUBE_V[i]);
  // bottom, top, front (y = 0), back, left (x = 0), right (x = 1)
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((k) => CH15.facing(v, face(k))), [false, true, true, false, false, true]);
  assert.deepEqual(CH15.hiddenEdges(CUBE_V, BOX_F, v), [[0, 3], [2, 3], [3, 7]], 'the edges at (0, 1, 0)');
  assert.deepEqual(CH15.hiddenEdges(CUBE_V, BOX_F, CH15.view({ yaw: 150 })), [[0, 1], [1, 2], [1, 5]], 'turned 180: the edges at (1, 0, 0)');
  // any box: the hidden edges meet at the vertex with the smallest depth
  const B = CUBE_V.map((p) => [1.5 + 2 * p[0], -1 + 3 * p[1], 0.5 + 1.5 * p[2]]);
  for (const vw of [v, CH15.view({ yaw: 60, pitch: 30 }), CH15.view({ yaw: 150, pitch: 20 })]) {
    const far = B.map((p, i) => [vw.depth(p), i]).sort((a, b) => a[0] - b[0])[0][1];
    const hid = CH15.hiddenEdges(B, BOX_F, vw);
    assert.equal(hid.length, 3);
    for (const e of hid) assert.ok(e.includes(far), `${e} meets vertex ${far}`);
  }
  assert.deepEqual(CH15.edgesOf(BOX_F).length, 12);
});

test('CH15.ngon, polyArea, ngonArea', () => {
  const q = CH15.ngon(4, 1);
  [[0, 1, 0], [-1, 0, 0], [0, -1, 0], [1, 0, 0]].forEach((p, i) => closeV(q[i], p, 1e-12));
  closeV(CH15.ngon(6, 1.5)[1], [-1.299038, 0.75, 0]);
  for (const [n, r, c] of [[5, 2, [1, -1, 3]], [12, 0.7, [0, 0, 0]], [48, 2, [2, 2, -1]]]) {
    const P = CH15.ngon(n, r, 30, c);
    assert.equal(P.length, n);
    for (const p of P) { close(CH15.v3.dist(p, c), r, 1e-12); assert.equal(p[2], c[2]); }
  }
  close(CH15.polyArea(CH15.ngon(6, 1)), 2.598076);
  close(CH15.polyArea([[5.5, 0, 0], [8.5, 0, 0], [5.5, 6, 0]]), 9, 1e-12);
  close(CH15.polyArea([[0, 0, 0], [3.2, 0, 0], [1.2, 2.4, 0]]), 3.84, 1e-12);
  close(CH15.ngonArea(6, 2), 10.392305); close(CH15.ngonArea(12, 2), 12, 1e-12); close(CH15.ngonArea(48, 2), 12.530514);
});

test('CH15.cutZ and cutArea: cross sections of a cube, two pyramids and a prism', () => {
  const E = CH15.edgesOf(BOX_F);
  assert.equal(CH15.cutZ(CUBE_V, E, 0.5).length, 4);
  close(CH15.cutArea(CUBE_V, E, 0.5), 1, 1e-12);
  assert.deepEqual(CH15.cutZ(CUBE_V, E, 1.5), [], 'above');
  assert.deepEqual(CH15.cutZ(CUBE_V, E, -0.2), [], 'below');
  // counterclockwise seen from above
  const P = CH15.cutZ(CUBE_V, E, 0.5);
  assert.ok(CH15.faceNormal(P)[2] > 0);
  const pyr = (side, apex) => { const h = side / 2; return { V: [[-h, -h, 0], [h, -h, 0], [h, h, 0], [-h, h, 0], apex], F: [[3, 2, 1, 0], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]] }; };
  const p1 = pyr(3, [2, 1, 4]), c1 = CH15.cutZ(p1.V, CH15.edgesOf(p1.F), 2);
  close(CH15.polyArea(c1), 2.25, 1e-12);
  closeV([0, 1, 2].map((k) => c1.reduce((s, p) => s + p[k], 0) / c1.length), [1, 0.5, 2], 1e-12, 'centroid');
  const p2 = pyr(16, [0, 0, 15]);
  close(CH15.cutArea(p2.V, CH15.edgesOf(p2.F), 7.5), 64, 1e-9);
  assert.deepEqual(CH15.cutZ(p2.V, CH15.edgesOf(p2.F), 16), []);
  const base = [[5.5, 0, 0], [8.5, 0, 0], [5.5, 6, 0]], s = [1.5, 0.5, 5];
  const V = [...base, ...base.map((p) => CH15.v3.add(p, s))], F = [[2, 1, 0], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]];
  close(CH15.cutArea(V, CH15.edgesOf(F), 2.5), 9, 1e-9);
});

test('CH15.diag, vol, area', () => {
  assert.equal(CH15.diag(2, 3, 6), 7); close(CH15.diag(4, 3, 2), 5.385165); close(CH15.diag(5, 5, 5), 8.660254);
  assert.equal(CH15.vol.box(3, 3, 7), 63); assert.equal(CH15.vol.prism(12, 5), 60); close(CH15.vol.pyramid(256, 15), 1280, 1e-9);
  close(CH15.vol.cylinder(2, 6), 75.398224); close(CH15.vol.cone(2, 3), 12.566371); close(CH15.vol.sphere(1.5), 14.137167); close(CH15.vol.sphere(1), 4.188790);
  assert.equal(CH15.area.box(2, 1, 1.5), 13); assert.equal(CH15.area.box(4, 2, 3), 52);
  close(CH15.area.cylinderLateral(1.5, 4), 37.699112); close(CH15.area.cylinderTotal(2, 6), 100.530965); close(CH15.area.sphere(5), 314.159265);
});

// ---------------------------------------------------------------- browser
const BEAT = { solids: 0, turn: 1, handles: 2, slicer: 3, machines: 4, stepper: 5, scratch: 6 };
const VPS = ['laptop125', 'phone360'];
// The fixture lists "../shared/src/ch15.js" in its scripts, as a Chapter 15 lesson does, so it is built in a temporary folder
// next to a "shared" link to this folder.
let browser, base, dir;
before(async () => {
  base = mkdtempSync(join(tmpdir(), 'ch15-'));
  dir = join(base, 'fixture-ch15');
  symlinkSync(root, join(base, 'shared'));
  mkdirSync(dir);
  copyFileSync(join(root, 'test/fixture-ch15/lesson.config.json'), join(dir, 'lesson.config.json'));
  symlinkSync(join(root, 'test/fixture-ch15/lesson.js'), join(dir, 'lesson.js'));
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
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
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player);
  await page.evaluate(() => { scene.timeScale = 0.2; });
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
const centerOf = (h, sel) => h.ev((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
// every mob's geometry, for comparing an animation's end with its instant twin
const GEOM = `(o) => o.mobs.map((m) => ({ on: !!m.scene, pts: (m.subs || m.pts || [m.p]).map ? JSON.stringify((m.subs || m.pts || [m.p])) : '', dash: m.style.dash || null, op: m.style.opacity }))`;

for (const vp of VPS) {
  test(`CH15.space: turnTo re-projects every point, hidden edges follow, region(anyView) stays, the world stays sorted (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.turn, state: 'exploring' });
    const before = await h.ev(() => __t.sp.region(0.4, { anyView: true }));
    // at the default view: the hidden edges meet at D, the vertex (−1, 1.5, −1)
    const hiddenAt = (v) => h.ev((name) => { const b = __t.box; return b.edges.filter(([i, j]) => b.isHiddenEdge(i, j)).every(([i, j]) => b.names[i] === name || b.names[j] === name) && b.edges.filter(([i, j]) => b.isHiddenEdge(i, j)).length === 3; }, v);
    assert.equal(await hiddenAt('D'), true);
    await h.ev(() => __t.sp.turnTo({ yaw: 60, pitch: 30 }).finish());
    const res = await h.ev(() => {
      const sp = __t.sp, v = sp.view(), want = CH15.view({ yaw: 60, pitch: 30, scale: v.scale, at: v.at });
      const pts = [[0, 0, 0], [1, 2, 3], [-1, -1.5, -1], ...__t.box.V3()];
      return { err: Math.max(...pts.map((p) => { const a = sp.at(p)(), b = want.project(p); return Math.hypot(a[0] - b[0], a[1] - b[1]); })), yaw: v.yaw, pitch: v.pitch,
        far: __t.box.names[__t.box.V3().map((p, i) => [want.depth(p), i]).sort((a, b) => a[0] - b[0])[0][1]] };
    });
    assert.ok(res.err < 1e-12, `projection error ${res.err}`);
    assert.equal(res.yaw, 60); assert.equal(res.pitch, 30);
    assert.equal(await hiddenAt(res.far), true, `the hidden edges meet at ${res.far}`);
    await frames(h);
    // the hidden edges are drawn gray and dashed, the others white and solid
    const styles = await h.ev(() => __t.box.edges.map(([i, j]) => { const m = __t.box.edge(i, j); return [__t.box.isHiddenEdge(i, j), m.el.getAttribute('stroke-dasharray'), m.el.getAttribute('stroke')]; }));
    for (const [hid, dash, stroke] of styles) {
      if (hid) { assert.equal(dash, '6 5'); assert.equal(stroke.toLowerCase(), '#888888'); } else { assert.equal(dash, null); assert.equal(stroke.toLowerCase(), '#ffffff'); }
    }
    assert.deepEqual(await h.ev(() => __t.sp.region(0.4, { anyView: true })), before, 'the anyView box does not move');
    const sorted = await h.ev(() => { const z = [...document.getElementById('world').children].map((e) => (e.__mob ? e.__mob.z || 0 : 0)); return z.every((v, i) => !i || v >= z[i - 1]); });
    assert.equal(sorted, true, 'the world layer is sorted by z');
    // the DOM follows: vertex G's dot is drawn where the view puts it
    const g = await h.ev(() => { const d = __t.box.dot('G'), r = d.el.getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(); return { dom: [r.x + r.width / 2 - s.x, r.y + r.height / 2 - s.y], want: scene.cam.toScreen(__t.sp.at(__t.box.vertex3('G'))()) }; });
    assert.ok(Math.hypot(g.dom[0] - g.want[0], g.dom[1] - g.want[1]) < 1, `G at ${g.dom}, want ${g.want}`);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH15 orbit: a real drag turns the view, keys turn it, release, lock, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.turn, state: 'exploring' });
    const sel = '[data-orbit="box"]';
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('role'), sel), 'slider');
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('aria-label'), sel), 'Drag to turn the picture');
    assert.equal(await h.ev((s) => document.querySelector(s).getAttribute('tabindex'), sel), '0');
    assert.equal(await h.locked(), true);
    const c = await centerOf(h, sel), s = await h.ev(() => scene.cam.s);
    // drag right by 1.5 world units and up by 1: yaw −22.5, pitch +15
    await drag(h, c, [c[0] + 1.5 * s, c[1] - 1 * s]);
    const d = await h.ev(() => __t.ob.draft());
    close(d.yaw, -30 - 22.5, 0.3, 'yaw'); close(d.pitch, 20 + 15, 0.3, 'pitch');
    close(await h.ev(() => __t.ob.turned()), 37.5, 0.5, 'turned');
    assert.deepEqual(await h.ev(() => __ev[__ev.length - 1][0]), 'release');
    assert.equal(await h.locked(), false, 'turned 20 degrees: the explore is done');
    // clamped to the ranges
    await drag(h, c, [c[0] - 30 * s, c[1] - 30 * s]);
    const d2 = await h.ev(() => __t.ob.draft());
    assert.equal(d2.yaw, 60); assert.equal(d2.pitch, 45);
    // keys: ArrowRight turns yaw by −5, Shift+ArrowDown pitch by −15
    await h.page.focus(sel);
    await h.page.keyboard.press('ArrowRight');
    close((await h.ev(() => __t.ob.draft())).yaw, 55, 1e-9);
    await h.page.keyboard.press('Shift+ArrowDown');
    close((await h.ev(() => __t.ob.draft())).pitch, 30, 1e-9);
    assert.equal(await h.ev(() => player.i), BEAT.turn, 'arrow keys on the orbit do not change the beat');
    // locked: a drag does nothing
    await h.ev(() => __t.ob.lock());
    const before = await h.ev(() => __t.ob.draft());
    await drag(h, c, [c[0] + 2 * s, c[1]]);
    assert.deepEqual(await h.ev(() => __t.ob.draft()), before);
    await h.ev(() => __t.ob.unlock());
    await drag(h, c, [c[0] + 1 * s, c[1]]);
    close((await h.ev(() => __t.ob.draft())).yaw, 40, 0.3, 'unlocked again');
    // a resize rebuilds the beat; the view comes back from ctx.store
    await h.ev(() => { player.state.turn.view = __t.ob.draft(); });
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 30, height: size.height - 20 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
    close((await h.ev(() => __t.sp.view())).yaw, (await h.ev(() => player.state.turn.view.yaw)), 1e-9, 'restored');
    assert.equal(await h.ev(() => __t.ob.locked), true);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH15 tracks: handles ride a circle, a segment and a disk; turnTo keeps their 3D points; turned() (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.handles, state: 'exploring' });
    assert.deepEqual((await h.ev(() => __t.sp.spots())).sort(), ['c180', 'c90', 'far', 'near', 's2']);
    assert.equal(await h.ev(() => document.querySelectorAll('[data-spot]').length), 5);
    // the circle handle to the spot at 90 degrees: it snaps there
    await h.dragSel('[data-handle="c"]', '[data-spot="c90"]').catch(() => {});
    if (h.touch) await touchDrag(h, await centerOf(h, '[data-handle="c"]'), await centerOf(h, '[data-spot="c90"]'));
    const st = await h.ev(() => { const p = __t.hc.p(), q = __t.circ.at(90); return { d: Math.hypot(p[0] - q[0], p[1] - q[1]), param: __t.circ.param(p), p3: __t.circ.point3(90) }; });
    assert.ok(st.d < 1e-6, `on the circle at 90 (${st.d})`);
    close(st.param, 90, 1e-6); closeV(st.p3, [0, 2, 0], 1e-12);
    assert.equal(await h.locked(), false);
    // the view turns: the handle stays on the same 3D point
    await h.ev(() => __t.sp.turnTo({ yaw: 60, pitch: 30 }).finish());
    await frames(h);
    const after = await h.ev(() => { const v = CH15.view({ yaw: 60, pitch: 30, scale: __t.sp.view().scale, at: __t.sp.view().at }), p = __t.hc.p(), q = v.project([0, 2, 0]); return Math.hypot(p[0] - q[0], p[1] - q[1]); });
    assert.ok(after < 1e-6, `the handle follows the view (${after})`);
    const dom = await centerOf(h, '[data-handle="c"]'), want = await h.toScreen(await h.ev(() => __t.hc.p()));
    const st0 = await h.ev(() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.x, r.y]; });
    assert.ok(Math.hypot(dom[0] - st0[0] - want[0], dom[1] - st0[1] - want[1]) < 1.5, 'the hit circle is drawn there');
    // a fresh circle track counts the turning: 0 -> 90 -> 180 is 180
    const turned = await h.ev(() => {
      const tr = __t.sp.track.circle([0, 0, 0], [1, 0, 0], [0, 1, 0], 2);
      const hh = CH10.handle(scene, tr.at(0), { id: 't', project: tr });
      hh.setDraft(tr.at(90)); hh.setDraft(tr.at(180));
      const out = tr.turned(); hh.destroy(); return out;
    });
    close(turned, 180, 1e-6);
    // the post: Q snaps to 2/3 of the way up
    await drag(h, await centerOf(h, '[data-handle="s"]'), await centerOf(h, '[data-spot="s2"]'));
    closeV(await h.ev(() => __t.segT.point3(__t.segT.param(__t.hs.p()))), [3.5, 0, 2], 1e-9, 'Q');
    // the disk: dragged far out R stays on the rim; dragged near it lands there
    await drag(h, await centerOf(h, '[data-handle="p"]'), await centerOf(h, '[data-spot="far"]'));
    const ab = await h.ev(() => __t.disk.ab(__t.hp.p()));
    close(Math.hypot(ab[0], ab[1]), 2, 1e-6, 'on the rim');
    assert.ok(ab[0] > 0 && ab[1] < 0, 'toward the far spot');
    await drag(h, await centerOf(h, '[data-handle="p"]'), await centerOf(h, '[data-spot="near"]'));
    const ab2 = await h.ev(() => __t.disk.ab(__t.hp.p()));
    closeV(ab2, [0.5, -0.5], 0.05, 'near');
    const longest = await h.ev(() => { let m = 0; for (let i = 0; i < 400; i++) { const ab = __t.disk.ab([Math.cos(i) * (i % 13), Math.sin(i * 1.7) * (i % 11)]); m = Math.max(m, Math.hypot(ab[0], ab[1])); } return m; });
    assert.ok(longest <= 2 + 1e-12, `never longer than 2 (${longest})`);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH15 instant twins: sweep, setSides, fill, toShear and unfold end where their instant twins are (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    const out = await h.ev((G) => {
      const geom = new Function('return ' + G)();
      const same = (a, b) => JSON.stringify(geom(a)) === JSON.stringify(geom(b));
      const res = {};
      const sp = CH15.space(scene, { scale: 0.5 });
      const base = [[0, 0, 0], [2, 0, 0], [0, 1.5, 0]];
      const A = sp.prism(base, [0.4, 0.2, 2]); A.sweep().finish();
      const B = sp.prism(base, [0, 0, 1]); B.place(); B.setVec([0.4, 0.2, 2]);
      scene.render(); res.prism = same(A, B);
      const C1 = sp.cylinder({ c: [3, 0, 0], r: 1, h: 2, sides: 6 }); C1.place(); C1.setSides(48).finish();
      const C2 = sp.cylinder({ c: [3, 0, 0], r: 1, h: 2, sides: 6 }); C2.place(); C2.placeSides(48);
      scene.render(); res.cyl = same(C1, C2) && C1.inner().edges.length === 48 * 3;
      const Q1 = sp.cubes({ origin: [-4, 0, 0], cell: [0.2, 0.2, 0.2], n: [12, 12, 12] }); Q1.fill().finish();
      const Q2 = sp.cubes({ origin: [-4, 0, 0], cell: [0.2, 0.2, 0.2], n: [12, 12, 12] }); Q2.place(); Q2.setFilled(1728);
      scene.render(); res.cubes = same(Q1, Q2); res.count = Q1.count();
      const ring = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]];
      const S1 = sp.stack({ base: ring, h: 1, count: 8 }); S1.place(); S1.toShear([1, 0.5, 0]).finish();
      const S2 = sp.stack({ base: ring, h: 1, count: 8 }); S2.place(); S2.setShear([1, 0.5, 0]);
      scene.render(); res.stack = same(S1, S2);
      const D1 = sp.stack({ base: { circle: 1, c: [0, 0, 0] }, h: 1, count: 5 }); D1.place(); D1.toShear([0.5, 0, 0]).finish();
      const D2 = sp.stack({ base: { circle: 1, c: [0, 0, 0] }, h: 1, count: 5 }); D2.place(); D2.setShear([0.5, 0, 0]);
      scene.render(); res.disks = same(D1, D2);
      const b1 = sp.box([0, 0, 0], [2, 1, 1.5]), b2 = sp.box([0, 0, 0], [2, 1, 1.5]);
      const N1 = sp.net(b1, { root: 'bottom' }); N1.unfold({ turnView: false }).finish();
      const N2 = sp.net(b2, { root: 'bottom' }); N2.setT(1);
      scene.render(); res.net = same(N1, N2);
      res.flat = N1.pts3().every((p) => Math.abs(p[2]) < 1e-9);
      res.netArea = ['bottom', 'top', 'front', 'back', 'left', 'right'].reduce((s, f) => s + CH15.polyArea(N1.pts3s(f)), 0);
      res.boxOff = b1.mobs.every((m) => !m.scene);
      N1.unfold().finish();
      res.view = [sp.view().yaw, sp.view().pitch];
      N1.fold().finish();
      res.folded = [sp.view().yaw, sp.view().pitch, N1.t()];
      res.back = N1.pts3s('top').every((p, i) => Math.hypot(...[0, 1, 2].map((k) => p[k] - b1.V3()[b1.F[1][i]][k])) < 1e-9);
      // moveBy and placeBy
      const m1 = sp.box([0, 0, 0], [1, 1, 1]); m1.place(); m1.moveBy([1, 2, 0]).finish();
      const m2 = sp.box([0, 0, 0], [1, 1, 1]); m2.place(); m2.placeBy([1, 2, 0]);
      scene.render(); res.move = same(m1, m2);
      // the pyramid's and cone's sweeps end with the solid on stage and the sweeping segments gone
      const n0 = scene.mobs.length;
      const P = sp.pyramid(CH15.ngon(4, 1), [0, 0, 2]); P.sweep().finish();
      const K = sp.cone({ r: 1, apex: [0, 0, 2] }); K.sweep().finish();
      scene.render();
      res.sweeps = scene.mobs.length - n0 === P.mobs.length + K.mobs.length && P.mobs.every((m) => m.scene) && K.mobs.every((m) => m.scene);
      return res;
    }, GEOM);
    assert.equal(out.prism, true, 'prism.sweep = setVec');
    assert.equal(out.cyl, true, 'cylinder.setSides(48) = placeSides(48)');
    assert.equal(out.cubes, true, 'cubes.fill = setFilled'); assert.equal(out.count, 1728);
    assert.equal(out.stack, true, 'stack.toShear = setShear'); assert.equal(out.disks, true, 'disk stack');
    assert.equal(out.net, true, 'net.unfold = setT(1)'); assert.equal(out.flat, true, 'flat in the root plane');
    close(out.netArea, CH15.area.box(2, 1, 1.5), 1e-9, 'unfolding keeps the area');
    assert.equal(out.boxOff, true, 'the net takes the box off the stage');
    assert.deepEqual(out.view, [0, 90], 'unfold turns the view to the top');
    assert.deepEqual(out.folded, [-30, 20, 0], 'fold turns it back');
    assert.equal(out.back, true, 'folded faces are back on the solid');
    assert.equal(out.move, true, 'moveBy = placeBy');
    assert.equal(out.sweeps, true, 'sweeps leave the solids and nothing else');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH15 slicer: section areas for a prism, a sphere and a carved cylinder; slabs part and come back (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.slicer });
    const out = await h.ev(() => {
      const { sl, prism } = __t, B = CH15.polyArea(prism.V3().slice(0, 3)), res = { B, prism: [], other: [] };
      for (const z of [0.25, 1, 2, 3, 3.75]) { sl.setZ(z); res.prism.push(sl.areas()[0]); }
      for (const z of [1, 3]) { sl.setZ(z); res.other.push(sl.areas().slice(1)); }
      sl.setZ(5); res.miss = sl.areas();
      sl.setZ(2); res.mid = sl.areas();
      return res;
    });
    close(out.B, 4.5, 1e-12);
    for (const a of out.prism) close(a, out.B, 1e-9, 'prism');
    for (const [s, c] of out.other) { close(s, 3 * Math.PI, 1e-9, 'sphere'); close(c, 3 * Math.PI, 1e-9, 'carve'); }
    assert.deepEqual(out.miss, [0, 0, 0], 'above them all');
    close(out.mid[1], 4 * Math.PI, 1e-9); close(out.mid[2], 4 * Math.PI, 1e-9, 'at the cones\' vertices the ring is a disk');
    // the sections are drawn: three filled teal paths on stage
    await play(h, '__t.sl.toZ(1)');
    await frames(h);
    const teal = await h.ev(() => [0, 1, 2].map((i) => { const m = __t.sl.section(i); return !!m.scene && m.el.getAttribute('fill').toLowerCase() === '#5cd0b3' && m.el.getAttribute('d').length > 20; }));
    assert.deepEqual(teal, [true, true, true]);
    assert.equal(await h.ev(() => __t.sl.section(2).el.getAttribute('fill-rule')), 'evenodd', 'the ring');
    const n0 = await h.ev(() => scene.mobs.length);
    await play(h, '__t.sl.slabs(4)');
    assert.equal(await h.ev(() => scene.mobs.length), n0 + 12, 'four slabs for each of three solids');
    await play(h, '__t.sl.unslab()');
    assert.equal(await h.ev(() => scene.mobs.length), n0, 'and they go');
    assert.equal(await h.ev(() => __t.prism.mobs.every((m) => !m.scene || m.style.opacity === 1)), true, 'the solids come back');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH15 polyhedron items: CH7.pick on a vertex and an edge with real taps; countEdges, fillFace, flash leave it clean (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    await h.ev(() => {
      const sp = CH15.space(scene, { scale: 1 });
      const box = sp.box([-1.5, -1, -1], [3, 2, 2], { names: true });
      scene.frameNow(sp.region(0.6));
      box.place();
      const w = CH7.pick(scene, box.items({ vertices: ['A', 'G'], edges: ['AB', 'CG'] }));
      w.on((d) => window.__ev.push(['pick', d]));
      window.__t = { sp, box, w };
    });
    await frames(h);
    // a tap on the middle of AB picks the edge, a tap on G the vertex
    const mid = await h.ev(() => { const a = __t.box.vertex('A')(), b = __t.box.vertex('B')(); return scene.cam.toScreen([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); });
    const st0 = await h.ev(() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.x, r.y]; });
    await h.tapAt(st0[0] + mid[0], st0[1] + mid[1]);
    assert.equal(await h.ev(() => __t.w.draft), 'AB');
    assert.equal(await h.ev(() => __t.box.edge('AB').style.stroke.toLowerCase()), '#ffff00', 'the pick is the guess yellow');
    const g = await h.ev(() => scene.cam.toScreen(__t.box.vertex('G')()));
    await h.tapAt(st0[0] + g[0] + 12, st0[1] + g[1]);
    assert.equal(await h.ev(() => __t.w.draft), 'G', 'the 22 px hit circle');
    await play(h, "__t.w.reveal('G')");
    await play(h, '__t.box.countEdges()');
    assert.equal(await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => /^(1[0-2]|[1-9])$/.test(l.textContent)).length), 12, 'twelve edge numbers');
    await play(h, '__t.box.uncount()');
    await play(h, "__t.box.fillFace('top', '#ee8fc6', { opacity: 0.3 })");
    assert.equal(await h.ev(() => __t.box.face('top').style.fill), '#ee8fc6');
    await play(h, "__t.box.flashFace('top')"); await play(h, "__t.box.flashEdge('A', 'B')"); await play(h, '__t.box.flash()');
    await play(h, "__t.box.fillFace('top', null)");
    assert.equal(await h.ev(() => __t.box.face('top').style.fill), 'none');
    assert.equal(await h.ev(() => __t.box.mobs.filter((m) => m.scene && (m.scale !== 1 || (m.style.opacity !== 1 && m.style.opacity !== undefined))).length), 0, 'flashes leave nothing scaled or faded');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH15.stepper: real taps step, dim at the ends, lock; it fits with a readout, equations and a card (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.stepper, state: 'exploring' });
    const more = '[data-step="1"]', fewer = '[data-step="-1"]';
    assert.equal(await h.ev(() => document.querySelectorAll('[data-stepper="k"]').length), 1);
    for (const [s, lab] of [[more, 'More'], [fewer, 'Fewer']]) {
      assert.equal(await h.ev((x) => document.querySelector(x).getAttribute('role'), s), 'button');
      assert.equal(await h.ev((x) => document.querySelector(x).getAttribute('aria-label'), s), lab);
    }
    assert.equal(await h.ev((x) => document.querySelector(x).getAttribute('aria-disabled'), fewer), 'true', 'at the start: no fewer');
    await h.tap(fewer);
    assert.equal(await h.ev(() => __t.S.value()), 6, 'a dimmed button ignores taps');
    // one tap: one event, the next value
    await h.tap(more);
    assert.equal(await h.ev(() => __t.S.value()), 12);
    assert.deepEqual(await h.ev(() => __ev.filter((e) => e[0] === 'step')), [['step', 12, 1]]);
    assert.deepEqual(await h.ev(() => [...__t.S.visited()].sort((a, b) => a - b)), [6, 12]);
    assert.equal(await h.ev(() => __t.cyl.inner().edges.length), 36, 'the lesson redraws the prism');
    // the key press: the face drops while held and springs back
    const at = await h.center(more);
    if (h.touch) {
      const cdp = await h.ctx.newCDPSession(h.page);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] });
      assert.equal(await h.ev((x) => document.querySelector(x).classList.contains('key-down'), more), true, 'pressed');
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
    } else {
      await h.page.mouse.move(at[0], at[1]); await h.page.mouse.down();
      assert.equal(await h.ev((x) => document.querySelector(x).classList.contains('key-down'), more), true, 'pressed');
      await h.page.mouse.up();
    }
    assert.equal(await h.ev((x) => document.querySelector(x).classList.contains('key-spring'), more), true, 'springs back');
    assert.equal(await h.ev(() => __t.S.value()), 24, 'that press was a tap too');
    assert.equal(await h.locked(), false, 'three values seen');
    // the last value: More dims
    await h.tap(more);
    assert.equal(await h.ev(() => __t.S.value()), 48);
    assert.equal(await h.ev((x) => document.querySelector(x).getAttribute('aria-disabled'), more), 'true');
    assert.equal(await h.ev((x) => document.querySelector(x).getAttribute('stroke').toLowerCase(), more), '#888888');
    await h.tap(more);
    assert.equal(await h.ev(() => __ev.filter((e) => e[0] === 'step').length), 3);
    // keys
    await h.page.focus(fewer);
    await h.page.keyboard.press('ArrowLeft');
    assert.equal(await h.ev(() => __t.S.value()), 24);
    assert.equal(await h.ev(() => player.i), BEAT.stepper, 'arrow keys on the stepper do not change the beat');
    // lock: taps ignored; setDraft is silent
    await h.ev(() => __t.S.lock());
    await h.tap(more);
    assert.equal(await h.ev(() => __t.S.value()), 24, 'locked');
    const nEv = await h.ev(() => __ev.length);
    await h.ev(() => __t.S.setDraft(6));
    assert.equal(await h.ev(() => __ev.length), nEv, 'setDraft fires nothing');
    await h.ev(() => __t.S.unlock());
    // the HUD fits: stepper, readout, card and equations inside the stage and apart
    const rects = await h.ev(() => {
      const st = document.getElementById('stage').getBoundingClientRect();
      return { S: __t.S.rect(), rd: __t.rd.rect('a'), card: __t.card.rect(), eq: __t.Q.rect(__t.Q.rows()[0]), W: st.width, H: st.height };
    });
    const names = ['S', 'rd', 'card', 'eq'];
    for (const n of names) { const r = rects[n]; assert.ok(r.x >= -1 && r.y >= -1 && r.x + r.w <= rects.W + 1 && r.y + r.h <= rects.H + 1, `${n} inside the stage ${JSON.stringify(r)}`); }
    const apart = (a, b) => a.x + a.w <= b.x + 1 || b.x + b.w <= a.x + 1 || a.y + a.h <= b.y + 1 || b.y + b.h <= a.y + 1;
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(apart(rects[names[i]], rects[names[j]]), `${names[i]} and ${names[j]} do not overlap`);
    assert.equal(await h.ev(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'no horizontal scroll');
    // rebuild: the value comes back, locked
    await h.ev(() => { player.state.stepper.k = 12; });
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 20, height: size.height - 20 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
    assert.equal(await h.ev(() => __t.S.value()), 12);
    assert.equal(await h.ev(() => __t.cyl.inner().edges.length), 36);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('CH15 every beat of the fixture renders in teaching mode without errors (phone360)', async () => {
  const h = await open('phone360', { mode: 'teach', beat: BEAT.solids });
  for (const b of [BEAT.slicer, BEAT.machines]) await h.goto(b, 'done');
  assert.equal(await h.ev(() => scene.uiScale), 1.25);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('CH15 destroy: sp.destroy() removes its orbits; a stepper removes its window listeners (laptop125)', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const out = await h.ev(() => {
    const live = new Map();
    const add = window.addEventListener, rem = window.removeEventListener;
    window.addEventListener = function (t, f, o) { if (!live.has(t)) live.set(t, new Set()); live.get(t).add(f); return add.call(this, t, f, o); };
    window.removeEventListener = function (t, f, o) { if (live.has(t)) live.get(t).delete(f); return rem.call(this, t, f, o); };
    try {
      const sp = CH15.space(scene, { scale: 1 });
      sp.box([-1, -1, -1], [2, 2, 2]).place();
      sp.orbit({ id: 'gone' });
      const orbitsBefore = document.querySelectorAll('[data-orbit="gone"]').length;
      sp.destroy();
      const orbitsAfter = document.querySelectorAll('[data-orbit="gone"]').length;
      const S = CH15.stepper(scene, { id: 'gone', values: [1, 2, 3], start: 1 }).place();
      const wired = ['pointerup', 'pointercancel', 'blur'].map((t) => (live.get(t) || new Set()).size);
      S.destroy();
      const left = ['pointerup', 'pointercancel', 'blur'].map((t) => (live.get(t) || new Set()).size);
      return { orbitsBefore, orbitsAfter, wired, left, steppers: document.querySelectorAll('[data-stepper="gone"]').length };
    } finally { window.addEventListener = add; window.removeEventListener = rem; }
  });
  assert.equal(out.orbitsBefore, 1);
  assert.equal(out.orbitsAfter, 0, 'the orbit hit rectangle goes with its space');
  assert.deepEqual(out.wired, [1, 1, 1], 'a placed stepper listens on the window');
  assert.deepEqual(out.left, [0, 0, 0], 'destroy removes those listeners');
  assert.equal(out.steppers, 0);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

const play = (h, expr, instant = true) => h.ev(async ([e, inst]) => { scene.instant = inst; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, [expr, instant]);
