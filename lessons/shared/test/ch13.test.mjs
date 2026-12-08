// CH13 (src/ch13.js): the pure helpers in Node, then the handle, triangle, circle, families and constructions in a browser on
// the fixture in test/fixture-ch13, driven with real mouse drags and clicks on a laptop (1093 x 530) and real touch drags and
// taps on a phone (360 x 740). The fixture is built into a temporary folder (beside a link named "shared", so its
// "../shared/src/ch6.js" entry resolves), so nothing is written into the repository.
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
const CH13 = require('../src/ch13.js');

const close = (a, b, eps = 1e-3, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-3, msg = '') => { assert.ok(p && q, `${msg}: ${JSON.stringify(p)} vs ${JSON.stringify(q)}`); close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };

// ---------------------------------------------------------------- pure helpers (the plan's test values, to 3 decimals)
test('CH13 helpers: centers, radii, feet', () => {
  closePt(CH13.circumcenter([-2.4, -1], [2, 0.2], [0.6, 3]), [-0.5, 0.7]);
  close(CH13.circumradius([-2.4, -1], [2, 0.2], [0.6, 3]), Math.sqrt(6.5));
  assert.equal(CH13.circumcenter([0, 0], [1, 1], [2, 2]), null);
  assert.equal(CH13.circumradius([0, 0], [1, 1], [2, 2]), null);
  assert.equal(CH13.circleThrough([0, 0], [1, 1], [2, 2]), null);
  const ct = CH13.circleThrough([-2.4, -1], [2, 0.2], [0.6, 3]);
  closePt(ct.c, [-0.5, 0.7]); close(ct.r, 2.550);
  closePt(CH13.incenter([-3, -1.6], [3.2, -1.6], [0.4, 2.8]), [0.273, 0.007]);
  close(CH13.inradius([-3, -1.6], [3.2, -1.6], [0.4, 2.8]), 1.607);
  closePt(CH13.foot([0.273, 0.007], [0.4, 2.8], [-3, -1.6]), [-0.999, 0.990]);
  const A = [-4, -2], B = [3, -2], C = [2, 2.4];
  closePt(CH13.centroid(A, B, C), [0.333, -0.533]);
  closePt(CH13.orthocenter(A, B, C), [2, -0.636]);
  closePt(CH13.circumcenter(A, B, C), [-0.5, -0.482]);
  closePt(CH13.incenter(A, B, C), [0.964, -0.375]);
  assert.equal(CH13.kind(A, B, C), 'acute');
  assert.equal(CH13.kind(A, B, [3.8, 1.6]), 'obtuse');
  closePt(CH13.orthocenter(A, B, [3.8, 1.6]), [3.8, -3.733]);
  assert.equal(CH13.kind(A, B, [3, 1.5]), 'right');
  assert.equal(CH13.kind(A, B, [3.1, 1.5], 0.5), 'obtuse', 'outside the tolerance');
  assert.equal(CH13.orthocenter([0, 0], [1, 1], [2, 2]), null);
  // footT tells when a foot is off the side
  close(CH13.footT([5, 3], [0, 0], [4, 0]), 1.25);
  close(CH13.footT([2, 3], [0, 0], [4, 0]), 0.5);
  // bisectors
  const d = CH13.bisectorDir([0, 0], [4, 0], [0, 3]);
  closePt(d, [Math.SQRT1_2, Math.SQRT1_2]);
  const f = CH13.bisectFoot([0, 0], [4, 0], [0, 3]);
  close(Math.abs(f[0] - f[1]), 0, 1e-9, 'on the bisector');
  close(Math.hypot(f[0] - 4, f[1]) / Math.hypot(f[0], f[1] - 3), 4 / 3, 1e-9, 'cuts the side as the sides');
  // inputs are never changed, and function points are read
  const P = [1, 2];
  const out = CH13.centroid(P, [3, 4], () => [5, 6]);
  assert.deepEqual(P, [1, 2]);
  closePt(out, [3, 4]);
  assert.notEqual(CH13.inBox([0, 0, 9, 9])(P), P);
});

test('CH13 helpers: Ceva, gaps, the equilateral apex', () => {
  const A = [-1.3, 3.879], B = [-2.5, -2], C = [2.5, -2], X = [-2.1, -0.04], Y = [-0.5, -2], Z = [0.871, 0.52];
  const c = CH13.ceva(A, B, C, X, Y, Z);
  close(c.r1, 2); close(c.r2, 0.667); close(c.r3, 0.75); close(c.product, 1.000);
  const ft = CH13.cevianFeet(A, B, C, [-0.685, -0.643]);
  closePt(ft.X, X, 0.01); closePt(ft.Y, Y, 0.01); closePt(ft.Z, Z, 0.01);
  const Y2 = [0, -2];
  close(CH13.ceva(A, B, C, X, Y2, Z).product, 1.5);
  close(CH13.spread([A, Y2], [B, Z], [C, X]), 0.462);
  close(CH13.spread([A, Y], [B, [0.8716, 0.5181]], [C, [-2.0985, -0.0360]]), 0, 0.01, 'concurrent');
  assert.equal(CH13.spread([[0, 0], [1, 0]], [[0, 1], [1, 1]], [[0, 0], [0, 1]]), Infinity, 'two parallel lines');
  assert.equal(CH13.gap([[0, 0], [1, 0]], [[0, 1], [1, 1]], [[0, 0], [0, 1]]), null);
  assert.equal(CH13.gap([[0, 0], [1, 0]], [[0, 0], [0, 1]], [[0, 2], [2, 0]]).length, 3);
  const parallel = CH13.cevianFeet([0, 0], [4, 0], [0, 4], [2, 6]);
  assert.ok(parallel.X === null || Array.isArray(parallel.X));
  closePt(CH13.equilateralApex([-2.4, -1.4], [2.6, -1.4], -1), [0.1, -5.730]);
  closePt(CH13.equilateralApex([-2.4, -1.4], [2.6, -1.4]), [0.1, 2.930], 1e-3, 'left of p to q by default');
});

test('CH13 helpers: projections', () => {
  const oc = CH13.onCircle([0, 0], 3, { from: 25, to: 185, snapDeg: 5 });
  closePt(oc([1, 1.8]), [1.5, 2.598]);
  assert.equal(oc.deg([1, 1.8]), 60);
  closePt(oc([Math.cos(300 * Math.PI / 180), Math.sin(300 * Math.PI / 180)]), [2.719, 1.268], 1e-3, 'the nearer end');
  closePt(oc([-1, -0.3]), [3 * Math.cos(185 * Math.PI / 180), 3 * Math.sin(185 * Math.PI / 180)], 1e-3, 'the other end');
  const whole = CH13.onCircle(() => [1, 1], 2);
  closePt(whole([1, 5]), [1, 3], 1e-9, 'a whole circle, a live center');
  // an arc across heading 0
  const wrap = CH13.onCircle([0, 0], 1, { from: 300, to: 60 });
  closePt(wrap([1, 0.1]), [Math.cos(Math.atan(0.1)), Math.sin(Math.atan(0.1))], 1e-9);
  closePt(wrap([-1, -0.2]), [Math.cos(300 * Math.PI / 180), Math.sin(300 * Math.PI / 180)], 1e-9);
  const os = CH13.onSegment([0, 0], [4, 0], { t0: 0.12, t1: 0.88 });
  assert.deepEqual(os([5, 1]), [3.52, 0]);
  close(os.t([2, 7]), 0.5, 1e-12);
  assert.deepEqual(CH13.onSegment([0, 0], [4, 0], { snapT: 0.25 })([1.4, 3]), [1, 0]);
  const it = CH13.inTriangle([0, 0], [4, 0], [0, 4]);
  assert.deepEqual(it([1, 1]), [1, 1], 'inside stays');
  closePt(it([3, 3]), [2, 2], 1e-9, 'outside goes to the nearest side');
  const shrunk = CH13.inTriangle([0, 0], [4, 0], [0, 4], { margin: 0.5 })([0.1, 0.1]);
  assert.ok(shrunk[0] >= 0.5 - 1e-9 && shrunk[1] >= 0.5 - 1e-9, `kept off the sides: ${shrunk}`);
  assert.deepEqual(CH13.inBox([-1, -1, 1, 1])([3, -0.5]), [1, -0.5]);
});

// ---------------------------------------------------------------- browser
const BEAT = { handle: 0, tri: 1, centers: 2, cevians: 3, construct: 4, construct2: 5, scratch: 6 };
const VPS = ['laptop125', 'phone360'];
const base = mkdtempSync(join(tmpdir(), 'ch13-'));
const fix = join(base, 'fixture-ch13');
let browser;
before(async () => {
  symlinkSync(root, join(base, 'shared'));
  mkdirSync(fix);
  copyFileSync(join(root, 'test/fixture-ch13/lesson.config.json'), join(fix, 'lesson.config.json'));
  symlinkSync(join(root, 'test/fixture-ch13/lesson.js'), join(fix, 'lesson.js'));
  execFileSync('node', [join(root, 'build.mjs'), fix], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); rmSync(base, { recursive: true, force: true }); });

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
  await page.evaluate(() => { player.scene.timeScale = 0.3; });
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b, 10) : h.drag(a, b, 10));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
const handleAt = async (h, id) => h.center(`[data-handle="${id}"]`);
const dragHandle = async (h, id, to) => { await drag(h, await handleAt(h, id), await h.toScreen(to)); await frames(h); };
const rebuild = async (h, state) => {
  await h.ev(() => { player.goTo(player.i, { resize: true, fresh: false }); });
  await h.page.waitForFunction((s) => document.body.dataset.mode === s, state, { timeout: 30000 });
  await frames(h);
};
const play = (h, expr) => h.ev(async (e) => { scene.instant = true; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, expr);
const RAD = Math.PI / 180;
const onArc = (deg) => [3 * Math.cos(deg * RAD), 3 * Math.sin(deg * RAD)];

for (const vp of VPS) {
  test(`CH13.handle: real drags ride the arc, snap, stick to magnets, clamp, and come back on a rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.handle, state: 'exploring' });
    closePt(await h.ev(() => __t.P.draft), [0, 3], 1e-9, 'P starts on top');
    assert.equal(await h.locked(), true, 'Continue waits for a drag');
    assert.equal(await h.ev(() => document.querySelector('[data-handle="P"]').getAttribute('role')), 'slider');
    // P: heading 60.9 rounds to 60 on the circle
    await dragHandle(h, 'P', [1.2, 2.16]);
    closePt(await h.ev(() => __t.P.pt()), [1.5, 2.598], 1e-3, 'P on the arc at 60 degrees');
    assert.equal(await h.ev(() => __t.P.releases()), 1);
    assert.equal(await h.locked(), false, 'a release unlocks Continue');
    const ev = await h.ev(() => __ev.filter((e) => e[0] === 'P').map((e) => e[1]));
    assert.ok(ev.includes('move') && ev[ev.length - 1] === 'release', `move events, then a release: ${ev}`);
    // near the magnet at 150 degrees (145 after the 5 degree step): it lands on the magnet
    await dragHandle(h, 'P', onArc(143));
    closePt(await h.ev(() => __t.P.pt()), onArc(150), 1e-3, 'the magnet holds P');
    // past the end of the arc: the nearer end
    await dragHandle(h, 'P', [0.5, -1.5]);
    closePt(await h.ev(() => __t.P.pt()), onArc(25), 1e-3, 'the nearer end of the arc');
    // Q: clamped to its box, then pulled onto the stone
    await dragHandle(h, 'Q', [4.6, 1.2]);
    closePt(await h.ev(() => __t.Q.pt()), [4, -0.5], 1e-9, 'Q stays in its box');
    await dragHandle(h, 'Q', [-2.7, -2.25]);
    closePt(await h.ev(() => __t.Q.pt()), [-3, -2], 1e-9, 'Q lands on the stone');
    assert.deepEqual(await h.ev(() => __ev.filter((e) => e[0] === 'Q' && Array.isArray(e[1])).pop()[1]), [-3, -2], 'onRelease gets the landed point');
    assert.equal(await h.ev(() => document.querySelector('[data-handle="Q"]').getAttribute('aria-valuetext')), '-3.0, -2.0');
    // the name sits beside the dot, and the dot grows with nothing else on the stage taking the pointer
    const lab = await h.ev(() => { const r = __t.Q.label.el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const dotS = await h.toScreen([-3, -2]);
    assert.ok(lab[0] > dotS[0] && lab[1] > dotS[1], 'Q\'s name is down and right (labelDir -45)');
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.el && m.el.getAttribute && m.el.getAttribute('pointer-events') && m.el.getAttribute('pointer-events') !== 'none').length), 2, 'only the two hit areas take the pointer');
    // a tap without a drag is not a release
    const r0 = await h.ev(() => __t.Q.releases());
    await h.tap('[data-handle="Q"]');
    assert.equal(await h.ev(() => __t.Q.releases()), r0, 'a tap is not a release');
    // a rebuild (resize) puts both back where they were, through setDraft (restored events)
    await rebuild(h, 'exploring');
    closePt(await h.ev(() => __t.P.pt()), onArc(25), 1e-9, 'P restored');
    closePt(await h.ev(() => __t.Q.pt()), [-3, -2], 1e-9, 'Q restored');
    assert.ok(await h.ev(() => __ev.some((e) => e[1] === 'restored')), 'setDraft fired restored');
    assert.equal(await h.ev(() => __t.P.releases() + __t.Q.releases()), 0, 'the counters restart on a rebuild');
    assert.equal(await h.locked(), false, 'progress kept in ctx.store keeps Continue open after a rebuild');
    // lock: muted, no input
    await h.ev(() => __t.Q.lock());
    await frames(h);
    assert.equal(await h.ev(() => document.querySelector('[data-handle="Q"]').getAttribute('aria-disabled')), 'true');
    assert.equal(await h.ev(() => __t.Q.mobs[1].el.getAttribute('fill')), '#888888', 'a locked handle is muted');
    await drag(h, await h.toScreen([-3, -2]), await h.toScreen([0, -1]));
    closePt(await h.ev(() => __t.Q.pt()), [-3, -2], 1e-9, 'a locked handle does not move');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('CH13.handle: arrow keys step 0.1 (Shift 0.5), project, count as releases, and leave a magnet (laptop125)', async () => {
  const h = await open('laptop125', { beat: BEAT.handle, state: 'exploring' });
  await h.ev(() => __t.Q.set([-3, -2]));
  await h.page.focus('[data-handle="Q"]');
  await h.page.keyboard.press('ArrowRight');
  closePt(await h.ev(() => __t.Q.pt()), [-2.9, -2], 1e-9, 'a step away from the magnet leaves it');
  assert.equal(await h.ev(() => __t.Q.releases()), 1, 'a key press is a release');
  assert.equal(await h.locked(), false);
  await h.page.keyboard.press('ArrowLeft');
  closePt(await h.ev(() => __t.Q.pt()), [-3, -2], 1e-9, 'a step toward it lands on it');
  await h.page.keyboard.press('Shift+ArrowUp');
  closePt(await h.ev(() => __t.Q.pt()), [-3, -1.5], 1e-9, 'Shift steps 0.5');
  await h.page.keyboard.press('Shift+ArrowUp');
  closePt(await h.ev(() => __t.Q.pt()), [-3, -1], 1e-9);
  for (let i = 0; i < 3; i++) await h.page.keyboard.press('Shift+ArrowUp');
  closePt(await h.ev(() => __t.Q.pt()), [-3, -0.5], 1e-9, 'keys project into the box too');
  // P's keys project onto the arc
  await h.page.focus('[data-handle="P"]');
  await h.page.keyboard.press('Shift+ArrowRight');
  const p = await h.ev(() => __t.P.pt());
  close(Math.hypot(p[0], p[1]), 3, 1e-9, 'still on the circle');
  assert.ok(p[0] > 0, 'moved right');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const vp of VPS) {
  test(`CH13.tri, circle and perpendicular bisectors: real drags keep the triangle legal, snap, and the dependents follow (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.tri, state: 'exploring' });
    const live = async () => h.ev(() => {
      const p = __t.T.pts(), O = CH13.circumcenter(p.A, p.B, p.C);
      return { O, c: __t.circ.center(), r: __t.circ.radius(), R: CH13.circumradius(p.A, p.B, p.C), meet: __t.fam.meet(), spread: __t.fam.spread(), dot: __t.fam.mobs.find((m) => m.r === 6).vis };
    });
    let L = await live();
    closePt(L.c, L.O, 1e-9, 'the circle is the circumcircle'); close(L.r, L.R, 1e-9);
    closePt(L.meet, L.O, 1e-9, 'the bisectors meet at the circumcenter'); assert.ok(L.spread < 1e-9); assert.equal(L.dot, 1);
    // near a right angle at C: on release C snaps onto the circle with AB as diameter
    await dragHandle(h, 'C', [0.75, 1.55]);
    close(await h.ev(() => __t.T.angles().C), 90, 1e-6, 'a right angle at C');
    assert.equal(await h.ev(() => __t.T.kind()), 'right');
    assert.deepEqual(await h.ev(() => __t.T.kinds()), ['right']);
    L = await live();
    closePt(L.c, [0.1, -1.6], 1e-6, 'the center is the middle of the hypotenuse');
    closePt(L.meet, L.O, 1e-9); assert.equal(L.dot, 1);
    assert.equal(await h.locked(), false, 'a release unlocks Continue');
    // near the equilateral apex: it lands there
    await dragHandle(h, 'C', [0.2, 3.65]);
    const ang = await h.ev(() => __t.T.angles());
    for (const k of ['A', 'B', 'C']) close(ang[k], 60, 1e-6, `angle ${k}`);
    assert.deepEqual(await h.ev(() => __t.T.kinds()), ['right', 'acute']);
    // far past the box: C stops inside it, still a legal triangle
    const top = await h.toScreen([0.4, 4.2]);
    await drag(h, await handleAt(h, 'C'), [top[0], Math.max(2, top[1] - 60)]);
    let C = await h.ev(() => __t.T.pt('C'));
    assert.ok(C[1] <= 4.2 + 1e-9 && C[1] > 3.5, `C stays in the box (${C})`);
    // across AB: the triangle never flips; its angles stay in range
    await dragHandle(h, 'C', [0.4, -2.4]);
    C = await h.ev(() => __t.T.pt('C'));
    assert.ok(C[1] > -1.6, `C stays above AB (${C})`);
    const a2 = await h.ev(() => __t.T.angles());
    for (const k in a2) assert.ok(a2[k] >= 15 - 1e-6 && a2[k] <= 165 + 1e-6, `angle ${k} ${a2[k]}`);
    assert.ok(await h.ev(() => __t.T.kinds().includes('obtuse')), 'a flat triangle is obtuse');
    L = await live();
    closePt(L.c, L.O, 1e-9, 'the circle followed'); closePt(L.meet, L.O, 1e-6, 'the bisectors followed');
    assert.equal(await h.ev(() => __t.T.moved()), 1);
    assert.ok(await h.ev(() => __t.T.releases()) >= 4);
    // the draft is plain JSON with the kinds seen; a rebuild restores it
    const draft = await h.ev(() => JSON.parse(JSON.stringify(__t.T.draft)));
    assert.deepEqual(Object.keys(draft), ['A', 'B', 'C', 'kinds']);
    await rebuild(h, 'exploring');
    closePt(await h.ev(() => __t.T.pt('C')), draft.C, 1e-9, 'C restored');
    assert.deepEqual(await h.ev(() => __t.T.kinds()), draft.kinds, 'kinds restored');
    assert.equal(await h.locked(), false, 'Continue stays open after a rebuild');
    L = await live();
    closePt(L.c, L.O, 1e-9, 'the circle is rebuilt on the restored triangle');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH13.family: medians, altitudes and angle bisectors meet where they should, live through a morph and a rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.centers });
    const check = async () => {
      const r = await h.ev(() => {
        const p = __t.T.pts();
        return { p, G: __t.med.meet(), H: __t.alt.meet(), I: __t.bis.meet(), ic: __t.inc.center(), ir: __t.inc.radius(),
          spreads: [__t.med.spread(), __t.alt.spread(), __t.bis.spread()], running: scene.running.size,
          dots: [__t.med, __t.alt, __t.bis].map((f) => f.mobs.find((m) => m.r === 6)).map((m) => scene.has(m) && m.vis),
          ext: __t.alt.mobs.filter((m) => m.style.dash && scene.has(m) && m.vis === 1).length,
          onStage: [__t.med, __t.alt, __t.bis].every((f) => f.mobs.every((m) => scene.has(m))) };
      });
      closePt(r.p.C, [3.8, 1.6], 1e-9, 'the morph ended');
      closePt(r.G, CH13.centroid(r.p.A, r.p.B, r.p.C), 1e-9, 'medians');
      closePt(r.H, [3.8, -3.733], 1e-3, 'altitudes meet outside');
      closePt(r.I, CH13.incenter(r.p.A, r.p.B, r.p.C), 1e-9, 'angle bisectors');
      closePt(r.ic, r.I, 1e-9, 'the incircle'); close(r.ir, CH13.inradius(r.p.A, r.p.B, r.p.C), 1e-9);
      for (const s of r.spreads) assert.ok(s < 1e-6, `spread ${s}`);
      assert.deepEqual(r.dots, [1, 1, 1], 'the three meeting points show');
      assert.ok(r.ext >= 3, `dashed extensions for the obtuse triangle (${r.ext})`);
      assert.equal(r.onStage, true, 'every member and mark is on stage');
      assert.equal(r.running, 0);
    };
    await check();
    // feet and mids
    closePt(await h.ev(() => __t.med.mid('A')), await h.ev(() => { const p = __t.T.pts(); return [(p.B[0] + p.C[0]) / 2, (p.B[1] + p.C[1]) / 2]; }), 1e-9);
    assert.equal(await h.ev(() => __t.alt.mid('A')), null);
    const ft = await h.ev(() => { const p = __t.T.pts(); return [__t.alt.foot('A'), CH13.foot(p.A, p.B, p.C), CH13.footT(p.A, p.B, p.C)]; });
    closePt(ft[0], ft[1], 1e-9); assert.ok(ft[2] < 0, 'the foot from A is off side BC');
    // colors by kind, marks white; no green or red anywhere
    assert.deepEqual(await h.ev(() => [__t.med.line('A').path.style.stroke, __t.alt.line('A').path.style.stroke, __t.bis.line('A').path.style.stroke]), ['#ee8fc6', '#8c93f5', '#f0ac5f']);
    assert.equal(await h.strokeCount('#83c167'), 0); assert.equal(await h.strokeCount('#fc6255'), 0);
    // the drawn bisector reaches the opposite side
    const e = await h.ev(() => { const p = __t.T.pts(); return [__t.bis.line('A').ends()[1], CH13.bisectFoot(p.A, p.B, p.C)]; });
    closePt(e[0], e[1], 1e-9);
    await rebuild(h, 'done');
    await check();
    // marks grow with teaching mode
    const len0 = await h.ev(() => { const m = __t.med.mobs.find((x) => x.pts && x.pts.length === 2 && x.style.width === 2 && x.style.stroke === '#ffffff'); const a = scene.cam.toScreen(m.pts[0]), b = scene.cam.toScreen(m.pts[1]); return Math.hypot(a[0] - b[0], a[1] - b[1]); });
    close(len0, 10, 0.05, 'a tick is 10 px');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH13.family cevians: real drags of the feet open the gray gap; Ceva's product follows (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.cevians, state: 'exploring' });
    const state = () => h.ev(() => ({ prod: __t.ceva().product, spread: __t.fam.spread(), dot: __t.fam.mobs.find((m) => m.r === 6).vis,
      gap: __t.fam.mobs.find((m) => m.closed && m.style.fill === '#888888').vis, Y: __t.Y.pt() }));
    let s = await state();
    close(s.prod, 1, 1e-3, 'the start is concurrent'); assert.ok(s.spread < 0.02, `spread ${s.spread}`); assert.equal(s.dot, 1); assert.equal(s.gap, 0);
    await dragHandle(h, 'Y', [0, -2]);
    s = await state();
    close(s.Y[1], -2, 1e-9, 'Y stays on BC');
    close(s.Y[0], 0, 0.06, 'Y followed the drag');
    const want = await h.ev(() => CH13.spread([[-1.3, 3.879], __t.Y.pt()], [[-2.5, -2], __t.Z.pt()], [[2.5, -2], __t.X.pt()]));
    close(s.spread, want, 1e-9);
    close(s.spread, 0.462, 0.06); close(s.prod, 1.5, 0.05);
    assert.equal(s.dot, 0, 'no meeting point while they miss'); assert.equal(s.gap, 1, 'the gray gap shows');
    // a drag past A stops at the end of the allowed part of AB
    await dragHandle(h, 'X', [-1.1, 4.3]);
    closePt(await h.ev(() => __t.X.pt()), [-1.3 + 0.12 * (-2.5 + 1.3), 3.879 + 0.12 * (-2 - 3.879)], 1e-9, 'X stops at t = 0.12 from A');
    assert.equal(await h.locked(), false);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH13.construct: recipes draw where the geometry says, the arcs stay gray, and a rebuild redraws them (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.construct });
    const check = async () => {
      const r = await h.ev(() => ({
        cross: __t.pb.cross, mid: __t.pb.mid, ends: __t.pb.line.ends(), stroke: __t.pb.line.path.style.stroke, apex: __t.eq.apex,
        eq: __t.eq.lines.map((l) => l.ends()), ci: [__t.ci.mob.style.stroke, scene.has(__t.ci.mob), __t.ci.mob.pts[0]],
        arcs: __t.K.compass.marks.map((m) => [m.style.stroke, m.style.width, scene.has(m)]),
        glyphs: scene.mobs.filter((m) => m.r === 3.5).length, running: scene.running.size,
      }));
      const { A, B } = { A: [-2.4, -1.4], B: [2.6, -1.4] };
      for (const p of r.cross) close(Math.hypot(p[0] - A[0], p[1] - A[1]), Math.hypot(p[0] - B[0], p[1] - B[1]), 1e-9, 'a crossing is as far from A as from B');
      closePt(r.mid, [0.1, -1.4], 1e-9);
      for (const e of r.ends) close(e[0], 0.1, 1e-9, 'the line is the perpendicular bisector');
      assert.equal(r.stroke, '#c08ce8', 'recolored lavender');
      closePt(r.apex, [0.1, -5.730]);
      closePt(r.eq[0][0], A, 1e-9); closePt(r.eq[0][1], r.apex, 1e-9); closePt(r.eq[1][0], B, 1e-9);
      assert.equal(r.ci[0], '#ffffff', 'the constructed circle is a white figure'); assert.equal(r.ci[1], true);
      close(Math.hypot(r.ci[2][0] - 0.1, r.ci[2][1] + 1.4), 2.5, 1e-9, 'through A and B');
      assert.equal(r.arcs.length, 4, 'two arcs for the bisector, two for the triangle');
      for (const a of r.arcs) assert.deepEqual(a, ['#888888', 1.5, true]);
      assert.equal(r.glyphs, 0, 'no compass is left standing');
      assert.equal(r.running, 0);
    };
    await check();
    await rebuild(h, 'done');
    await check();
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('CH13.construct: angle bisector, perpendiculars, a copied length, clear (laptop125)', async () => {
  const h = await open('laptop125', { beat: BEAT.construct2 });
  const r = await h.ev(() => {
    const t = __t;
    return { X: t.ab.point, rayEnd: t.ab.ray.ends()[1], rayStart: t.ab.ray.ends()[0], foot: CH13.bisectFoot(t.V, t.a, t.b), dir: CH13.bisectorDir(t.V, t.a, t.b),
      pf: t.pf.foot, pfEnds: t.pf.line.ends(), pa: t.pa.line.ends(), cp: t.cp.points, nArcs: t.nArcs, arcsLeft: t.K.compass.marks.length,
      grayOnStage: scene.mobs.filter((m) => m.style && m.style.stroke === '#888888' && m.style.width === 1.5).length,
      names: [...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent) };
  });
  const u = [r.X[0] + 3.5, r.X[1] + 2], L = Math.hypot(u[0], u[1]);
  closePt([u[0] / L, u[1] / L], r.dir, 1e-9, 'the arcs cross on the bisector');
  closePt(r.rayStart, [-3.5, -2], 1e-9); closePt(r.rayEnd, r.foot, 1e-9, 'the ray reaches side ab');
  closePt(r.pf, [1.5, -2], 1e-9, 'the foot from P');
  for (const e of r.pfEnds) close(e[0], 1.5, 1e-9, 'the perpendicular from P is vertical');
  for (const e of r.pa) close(e[0], -1, 1e-9, 'the perpendicular at Q is vertical');
  assert.ok(Math.abs(r.pa[0][1] - r.pa[1][1]) > 2.9, 'it runs both ways from Q');
  assert.deepEqual(r.cp.map((p) => p.map((v) => Math.round(v * 1e9) / 1e9)), [[0.5, -2], [5.5, -2]], 'two copies of VQ from a, in order along the line');
  assert.ok(r.names.includes('E') && r.names.includes('F'));
  assert.ok(r.nArcs >= 8, `arcs were drawn (${r.nArcs})`);
  assert.equal(r.arcsLeft, 0, 'clear() forgets them'); assert.equal(r.grayOnStage, 0, 'and fades them');
  await play(h, '__t.K.clear({ all: true })');
  assert.equal(await h.ev(() => __t.K.mobs.filter((m) => scene.has(m)).length), 0, 'clear({ all }) removes the lines and points too');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('CH13 parts finish exactly without playing, hide, and refuse bad input (laptop125)', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    const out = {};
    const T = CH13.tri(scene, { A: [-3, -1.6], B: [3.2, -1.6], C: [0.4, 2.8] });
    out.hidden = T.mobs.filter((m) => scene.has(m)).length;
    T.show().finish();
    out.shown = ['AB', 'BC', 'CA'].every((k) => scene.has(T.poly.side(k).line)) && Object.values(T.handles).every((H) => H.mobs.every((m) => scene.has(m))) && document.querySelectorAll('[data-handle]').length === 3;
    const fam = CH13.family(scene, { A: T.p('A'), B: T.p('B'), C: T.p('C') }, 'angleBisector', { reach: 'ray', marks: false });
    const circ = CH13.circle(scene, { inscribed: [T.p('A'), T.p('B'), T.p('C')] });
    fam.show().finish(); circ.show().finish();
    T.morphTo({ C: [1, 2] }).finish();
    out.C = T.pt('C');
    out.draftC = T.draft.C;
    scene.render();
    out.I = [fam.meet(), CH13.incenter([-3, -1.6], [3.2, -1.6], [1, 2]), circ.center()];
    out.famOn = fam.mobs.every((m) => scene.has(m));
    const box = CH13.stageBox(scene, 6), e = fam.line('A').ends()[1];
    out.rayAtBox = Math.min(Math.abs(e[0] - box[0]), Math.abs(e[0] - box[2]), Math.abs(e[1] - box[1]), Math.abs(e[1] - box[3]));
    out.collinear = (() => { T.morphTo({ C: [0, -1.6] }, { runTime: 1 }).finish(); scene.render(); return circ.center(); })();
    const H = CH13.handle(scene, [0, 0], { id: 'z', label: 'Z' });
    out.handleHidden = H.mobs.filter((m) => scene.has(m)).length;
    H.show().finish();
    out.handleShown = H.mobs.every((m) => scene.has(m));
    const K = CH13.construct(scene);
    const pb = K.perpBisector([-1, 0], [1, 0]);
    pb.anim.finish();
    out.pbOn = pb.line.mobs.every((m) => scene.has(m));
    out.glyphs = scene.mobs.filter((m) => m.r === 3.5).length;
    for (const a of [T.hide(), fam.hide(), circ.hide(), H.hide(), K.clear({ all: true })]) a.finish();
    out.left = [...T.mobs, ...fam.mobs, ...circ.mobs, ...H.mobs, ...K.mobs].filter((m) => scene.has(m)).length;
    try { CH13.handle(scene, [0, 0], {}); out.noId = 'no throw'; } catch (err) { out.noId = err.message; }
    try { CH13.family(scene, T, 'cevian'); out.noFeet = 'no throw'; } catch (err) { out.noFeet = err.message; }
    return out;
  });
  assert.equal(r.hidden, 0, 'built hidden'); assert.equal(r.shown, true);
  closePt(r.C, [1, 2], 1e-12); closePt(r.draftC, [1, 2], 1e-12, 'the draft follows a morph');
  closePt(r.I[0], r.I[1], 1e-9, 'live through the morph'); closePt(r.I[2], r.I[1], 1e-9);
  assert.equal(r.famOn, true);
  assert.ok(r.rayAtBox < 1e-6, 'a ray reaches the stage edge');
  assert.equal(r.collinear, null, 'no circle for a flat triangle');
  assert.equal(r.handleHidden, 0); assert.equal(r.handleShown, true);
  assert.equal(r.pbOn, true); assert.equal(r.glyphs, 0);
  assert.equal(r.left, 0, 'hide removes everything');
  assert.match(r.noId, /id/); assert.match(r.noFeet, /feet/);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

// ---------------------------------------------------------------- review fixes
for (const vp of VPS) {
  test(`CH13.tri bounds hold only the dragged corner; with no bounds a corner stays on the free stage (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    // the fixed corners A and B lie outside the box that C keeps to
    await h.ev(() => {
      const T = CH13.tri(scene, { A: [-3, -1.6], B: [3.2, -1.6], C: [0.4, 2.8] }, { handles: ['C'], bounds: [-4, 0.3, 4.2, 3.2] });
      T.show().finish(); scene.render();
      window.__s = { T };
    });
    await dragHandle(h, 'C', [0.1, 1.5]);
    closePt(await h.ev(() => __s.T.pt('C')), [0.1, 1.5], 0.06, 'C moves although A and B are outside its box');
    assert.equal(await h.ev(() => __s.T.releases()), 1);
    // and still keeps to the box
    await dragHandle(h, 'C', [0.1, -0.5]);
    const C1 = await h.ev(() => __s.T.pt('C'));
    assert.ok(C1[1] >= 0.3 - 1e-9 && C1[1] < 0.4, `C stops at the bottom of its box (${C1})`);
    await h.ev(() => { __s.T.destroy(); });
    // no bounds: a corner dragged to the window's corner stays inside the free stage, 14 px in
    await h.ev(() => {
      const T = CH13.tri(scene, { A: [-3, -1.6], B: [3.2, -1.6], C: [0.4, 2.8] });
      T.show().finish(); scene.render();
      window.__s = { T };
    });
    await drag(h, await handleAt(h, 'C'), [2, 2]);
    await frames(h);
    const r = await h.ev(() => ({ C: __s.T.pt('C'), box: CH13.stageBox(scene, 14), moved: __s.T.pt('C')[1] !== 2.8 }));
    assert.ok(r.moved, 'C moved');
    const [x0, y0, x1, y1] = r.box;
    assert.ok(r.C[0] >= x0 - 1e-6 && r.C[0] <= x1 + 1e-6 && r.C[1] >= y0 - 1e-6 && r.C[1] <= y1 + 1e-6, `C ${r.C} stays in the free stage ${r.box}`);
    assert.ok(Math.min(r.C[0] - x0, y1 - r.C[1]) < 0.05, `C reached the edge of the free stage (${r.C}, ${r.box})`);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('CH13 review fixes: compass arcs take the short way, meeting dots sit above the sides, copy picks, locks survive a re-show (laptop125)', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    const out = {};
    const K = CH13.construct(scene);
    // the swept angle of a compass arc about its center
    const sweep = (m, c) => {
      let s = 0;
      for (let i = 1; i < m.pts.length; i++) {
        const a0 = Math.atan2(m.pts[i - 1][1] - c[1], m.pts[i - 1][0] - c[0]), a1 = Math.atan2(m.pts[i][1] - c[1], m.pts[i][0] - c[0]);
        let d = a1 - a0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        s += Math.abs(d);
      }
      return s * 180 / Math.PI;
    };
    const firstArc = (fn, c) => { const n0 = K.compass.marks.length; const res = fn(); res.anim.finish(); return sweep(K.compass.marks[n0], c); };
    const V = [-3.5, -2], a = [3, -2], b = [0.5, 3.2], P = [1.5, 3];
    out.bis = [firstArc(() => K.angleBisector(V, a, b), V), firstArc(() => K.angleBisector(V, b, a), V),
      firstArc(() => K.angleBisector([3.2, -1.6], [-3, -1.6], [0.4, 2.8]), [3.2, -1.6])];
    out.perp = [firstArc(() => K.perpFrom(P, V, a), P), firstArc(() => K.perpFrom(P, a, V), P)];
    K.clear({ all: true }).finish();
    // copy: one of the two circle crossings, gray
    const both = K.copy(2, [0, 0], { circle: [[1.5, 0], 1.5] });
    both.anim.finish();
    const n0 = K.compass.marks.length, d0 = K.compass.mobs.length;
    const one = K.copy(2, [0, 0], { circle: [[1.5, 0], 1.5] }, { pick: 'last', name: 'C', colors: ['#888888'] });
    one.anim.finish();
    out.copy = { both: both.points, one: one.points, arcs: K.compass.marks.length - n0,
      dots: K.compass.mobs.slice(d0).filter((m) => m instanceof E.Dot).map((m) => m.style.fill) };
    const two = K.copy(2, [0, 0], { circle: [[1.5, 0], 1.5] }, { pick: [1, 0], colors: [undefined, '#888888'] });
    out.copy.two = two.points;
    K.clear({ all: true }).finish();
    // the meeting dot and its name sit above the sides
    const tri = { A: [-3, -1.6], B: [3, -1.6], C: [0, 1.4] };
    const f1 = CH13.family(scene, tri, 'perpBisector', { meet: { name: 'O' } });
    const f2 = CH13.family(scene, tri, 'altitude', { meet: { name: 'H', z: 20 } });
    out.z = [f1.mobs.filter((m) => m.r === 6 || m instanceof E.Label).map((m) => m.z), f2.mobs.find((m) => m.r === 6).z];
    // a handle locked before show, hidden and shown again, stays out of the tab order
    const H = CH13.handle(scene, [0, 0], { id: 'k' });
    const st = () => [H.el.getAttribute('tabindex'), H.el.getAttribute('aria-disabled')];
    H.lock(); H.show().finish();
    out.lock = [st()];
    H.hide().finish(); H.show().finish();
    out.lock.push(st());
    H.unlock(); H.hide().finish(); H.show().finish();
    out.lock.push(st());
    H.destroy();
    return out;
  });
  for (const s of [...r.bis, ...r.perp]) assert.ok(s < 180, `the first arc sweeps ${s} degrees`);
  close(r.bis[0], r.bis[1], 1e-6, 'either order draws the same arc'); close(r.perp[0], r.perp[1], 1e-6, 'either order draws the same arc');
  assert.equal(r.copy.both.length, 2);
  assert.equal(r.copy.one.length, 1); closePt(r.copy.one[0], r.copy.both[1], 1e-9, 'pick last keeps the second crossing');
  assert.equal(r.copy.arcs, 1, 'one arc for one crossing');
  assert.deepEqual(r.copy.dots, ['#888888'], 'one gray dot');
  assert.deepEqual(r.copy.two.map((p) => p.map((v) => Math.round(v * 1e9))), r.copy.both.map((p) => p.map((v) => Math.round(v * 1e9))), 'an array keeps the crossings in order');
  assert.ok(r.z[0].length === 2 && r.z[0].every((z) => z >= 12), `meeting dot and name above the sides (${r.z[0]})`);
  assert.equal(r.z[1], 20, 'meet.z');
  assert.deepEqual(r.lock, [['-1', 'true'], ['-1', 'true'], ['0', null]]);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('CH13 handles and marks grow with teaching mode (laptop125, teach)', async () => {
  const learn = await open('laptop125', { beat: BEAT.handle, state: 'exploring' });
  const teach = await open('laptop125', { beat: BEAT.handle, state: 'exploring', mode: 'teach' });
  const r = async (h) => h.ev(() => [+__t.P.mobs[1].el.getAttribute('r'), +__t.P.mobs[2].el.getAttribute('r')]);
  const [a, b] = [await r(learn), await r(teach)];
  close(b[0] / a[0], 1.25, 1e-3, 'the dot'); close(b[1] / a[1], 1.25, 1e-3, 'the hit area');
  close(a[0], 8, 1e-9); close(a[1], 26, 1e-9);
  assert.deepEqual(learn.errors, []); assert.deepEqual(teach.errors, []);
  await learn.ctx.close(); await teach.ctx.close();
});
