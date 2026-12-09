// CH16 (src/ch16.js): the pure helpers in Node, then the figures in a browser on the fixture in test/fixture-ch16, driven with
// real mouse drags and clicks on a laptop (1093 x 530) and real touch drags and taps on a phone (360 x 740).
// The fixture is built into a temporary folder (with a copy of ch16.js where its lesson.config.json looks for it), so nothing
// is written into the repository.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
import { makeDriver } from './widget-helpers.mjs';
import { touchDrag } from './angle-helpers.mjs';
const require = createRequire(import.meta.url);
const CH16 = require('../src/ch16.js');
const { ll } = CH16;

const close = (a, b, eps = 1e-6, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closeV = (p, q, eps = 1e-6, msg = '') => { assert.equal(p.length, q.length, msg); p.forEach((x, i) => close(x, q[i], eps, `${msg} [${i}]`)); };

// ---------------------------------------------------------------- pure helpers
test('CH16 node export: the pure helpers only', () => {
  assert.deepEqual(Object.keys(CH16).sort(), ['angle', 'arc', 'bowAt', 'bowLen', 'bowPts', 'bowTangent', 'bowTurn', 'circleBasis', 'excess', 'greatPt', 'll', 'meet', 'mid', 'pole', 'slerp', 'smallPt', 'sum', 'toLL', 'turn', 'v3', 'view']);
});

test('CH16 vectors, latitude and longitude', () => {
  closeV(CH16.v3.cross([1, 0, 0], [0, 1, 0]), [0, 0, 1]);
  closeV(CH16.v3.add([1, 2, 3], [1, 1, 1]), [2, 3, 4]); closeV(CH16.v3.sub([1, 2, 3], [1, 1, 1]), [0, 1, 2]);
  closeV(CH16.v3.scale([1, 2, 3], 2), [2, 4, 6]); close(CH16.v3.dot([1, 2, 3], [4, 5, 6]), 32);
  close(CH16.v3.len([3, 4, 0]), 5); closeV(CH16.v3.norm([3, 4, 0]), [0.6, 0.8, 0]);
  closeV(ll(0, 0), [0, -1, 0]); closeV(ll(90, 0), [0, 0, 1]); closeV(ll(0, 90), [1, 0, 0]);
  closeV(ll(40, 20), [0.262003, -0.719846, 0.642788]);
  closeV(CH16.toLL([1, 0, 0]), [0, 90]); closeV(CH16.toLL([0, 0, 1]), [90, 0]);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 50; i++) {
    const lat = -80 + 160 * rnd(), lon = -179 + 358 * rnd();
    closeV(CH16.toLL(ll(lat, lon)), [lat, lon], 1e-9, `toLL(ll(${lat}, ${lon}))`);
  }
});

test('CH16 arcs, midpoints, poles, meeting points and turns', () => {
  close(CH16.arc(ll(0, 0), ll(0, 90)), 1.570796);
  closeV(CH16.slerp(ll(0, 0), ll(0, 90), 0.5), [0.707107, -0.707107, 0]);
  closeV(CH16.mid(ll(0, 0), ll(0, 90)), ll(0, 45));
  assert.throws(() => CH16.mid(ll(0, 0), ll(0, 180)));
  closeV(CH16.pole(ll(0, 0), ll(0, 90)), [0, 0, 1]);
  assert.throws(() => CH16.pole(ll(10, 10), ll(10, 10)));
  assert.throws(() => CH16.pole(ll(0, 0), ll(0, 180)));
  const m = CH16.meet([0, 0, 1], [1, 0, 0]);
  closeV(m[0], [0, 1, 0]); closeV(m[1], [0, -1, 0]);
  assert.throws(() => CH16.meet([0, 0, 1], [0, 0, -2]));
  closeV(CH16.turn([0, -1, 0], [0, 0, 1], 90), [1, 0, 0]);
  const b = CH16.circleBasis([0, 0, 1]);
  closeV(b.u, [1, 0, 0]); closeV(b.w, [0, 1, 0]);
  closeV(CH16.greatPt([0, 0, 1], 90, ll(0, 0)), [1, 0, 0]);
  for (const d of [-150, -20, 0, 37, 120]) closeV(CH16.greatPt([0, 0, 1], d), ll(0, d), 1e-9, `greatPt ${d}`);
  closeV(CH16.smallPt(ll(0, 0), 90, 0), [0, 0, 1]);
  closeV(CH16.smallPt(ll(0, 0), 90, 90), [1, 0, 0]);
  close(CH16.arc(ll(40, 20), CH16.smallPt(ll(40, 20), 50, 123)) / Math.PI * 180, 50, 1e-9, 'smallPt is rad away');
});

test('CH16 angles, sums and excess', () => {
  close(CH16.angle(ll(90, 0), ll(0, -30), ll(0, 30)), 60);
  close(CH16.angle(ll(0, -30), ll(90, 0), ll(0, 30)), 90);
  close(CH16.sum([ll(0, -30), ll(0, 30), ll(90, 0)]), 240);
  close(CH16.sum([ll(0, -45), ll(0, 45), ll(90, 0)]), 270);
  close(CH16.excess([ll(0, -30), ll(0, 30), ll(90, 0)]), 60);
  for (const [v, a, b] of [[ll(10, 5), ll(40, 30), ll(-20, 60)], [ll(70, -40), ll(0, 0), ll(30, 100)]]) close(CH16.angle(v, a, b), CH16.angle(v, b, a), 1e-12, 'symmetric');
  const c = ll(20, 0), tri = (r) => [0, 120, 240].map((d) => CH16.smallPt(c, r, d));
  close(CH16.sum(tri(30)), 202.140405);
  close(CH16.sum(tri(3)), 180.204216);
  // the sphere's Saccheri quadrilateral (16.3) at h = 30
  const A = ll(0, -30), B = ll(0, 30), C = ll(30, 30), D = ll(30, -30);
  close(CH16.angle(D, A, C), 106.102114);
  close(3 * CH16.arc(D, C), 2.686994);
});

test('CH16.view: project, depth, front and unproject', () => {
  const V = CH16.view({ yaw: 0, pitch: 20, R: 3, at: [0, 0] });
  closeV(V.project([0, 0, 1]), [0, 2.819078]);
  close(V.depth([0, 0, 1]), -0.342020);
  closeV(V.project(ll(0, 0)), [0, -1.026060]);
  closeV(V.project(ll(0, 90)), [3, 0]);
  closeV(CH16.view({ yaw: 90, pitch: 20, R: 3, at: [0, 0] }).project(ll(0, 90)), [0, -1.026060]);
  assert.equal(V.front(ll(0, 0)), true); assert.equal(V.front(ll(0, 180)), false);
  assert.equal(V.unproject([3.2, 0]), null);
  const W = CH16.view({ yaw: 25, pitch: 35, R: 2.5, at: [1, -0.5] });
  let seed = 11, n = 0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  while (n < 50) {
    const p = ll(-89 + 178 * rnd(), -180 + 360 * rnd());
    if (!W.front(p)) continue;
    n++;
    closeV(W.unproject(W.project(p)), p, 1e-9, 'unproject(project(p))');
  }
});

test('CH16 bowed segments', () => {
  closeV(CH16.bowPts([-3, 0], [3, 0], 0.08)[24], [0, 0.48]);
  assert.equal(CH16.bowPts([-3, 0], [3, 0], 0.08).length, 49);
  closeV(CH16.bowAt([-3, 0], [3, 0], 0.08, 0.5), [0, 0.48]);
  // the plan's value [0.950062, 0.312008] is off in the fifth place (it is not unit length); 2·atan(0.16) gives these
  closeV(CH16.bowTangent([-3, 0], [3, 0], 0.08, 'p'), [0.950078, 0.312012]);
  closeV(CH16.bowTangent([-3, 0], [3, 0], 0.08, 'q'), [-0.950078, 0.312012]);
  close(CH16.bowTurn(0.08), 18.180554); close(CH16.bowTurn(0.06), 13.685547); close(CH16.bowTurn(0), 0);
  close(CH16.bowLen([-3, 0], [3, 0], 0.08), 6.101881);
  close(CH16.bowLen([0, 0], [6.3, 0], 0.06), 6.360307);
  for (const b of [0, 0.06, -0.08, 0.3]) {
    closeV(CH16.bowAt([-1, 2], [4, -1], b, 0), [-1, 2], 1e-12, `p at b=${b}`);
    closeV(CH16.bowAt([-1, 2], [4, -1], b, 1), [4, -1], 1e-12, `q at b=${b}`);
  }
  close(CH16.bowLen([-1, 2], [4, -1], 0), Math.hypot(5, 3), 1e-12, 'L at b = 0');
  let last = Math.hypot(5, 3);
  for (const b of [0.02, 0.05, 0.1, 0.2]) {
    const L = CH16.bowLen([-1, 2], [4, -1], b);
    assert.ok(L > last, `bowLen grows at ${b}`);
    close(CH16.bowLen([-1, 2], [4, -1], -b), L, 1e-12, 'the same for -b');
    last = L;
  }
  // a negative bow bulges to the right of p->q
  assert.ok(CH16.bowAt([-3, 0], [3, 0], -0.08, 0.5)[1] < 0);
});

// ---------------------------------------------------------------- browser
const diffAt = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return `at ${i}:\n  ${a.slice(Math.max(0, i - 150), i + 250)}\n  ${b.slice(Math.max(0, i - 150), i + 250)}`; };
const BEAT = { sphere: 0, quad: 1, bow: 2, midfig: 3, table: 4, scratch: 5 };
const VPS = ['laptop125', 'phone360'];
let browser, base;
before(async () => {
  base = mkdtempSync(join(tmpdir(), 'ch16-fixture-'));
  mkdirSync(join(base, 'a'));
  mkdirSync(join(base, 'src'));
  cpSync(join(root, 'test/fixture-ch16'), join(base, 'a/f'), { recursive: true });
  cpSync(join(root, 'src/ch16.js'), join(base, 'src/ch16.js'));
  execFileSync('node', [join(root, 'build.mjs'), join(base, 'a/f')], { stdio: 'pipe' });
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
  await page.goto(pathToFileURL(join(base, 'a/f/index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player);
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
const handleAt = (h, id) => h.ev((i) => { const r = document.querySelector(`[data-handle="${i}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);
const SNAP = () => {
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
      // labels of one z share a layer; LaggedStart mounts them in start order when played but in list order when finished,
      // which changes nothing on screen, so the labels layer is compared as a set
      out.push(id === 'labels' ? [...c.children].map((e) => e.outerHTML).sort().join('') : c.innerHTML);
    }
    return out.join('\n');
  };
};

for (const vp of VPS) {
  test(`CH16.sphere: a real drag and tap of a handle on the equator, turns, tracks, marks, spots, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.sphere, state: 'exploring' });
    assert.equal(await h.locked(), true);
    // spots: invisible markers with data-spot and aria-hidden
    assert.deepEqual(await h.ev(() => [...document.querySelectorAll('[data-spot]')].map((e) => [e.getAttribute('data-spot'), e.getAttribute('aria-hidden'), e.getAttribute('pointer-events')])),
      [['a', 'true', 'none'], ['b', 'true', 'none']]);
    // the triangle with two right angles: its sum, its marks at A and B are squares, at P an arc labeled 60
    close(await h.ev(() => __t.tri.sum()), 240);
    assert.deepEqual(await h.ev(() => [__t.mA.path.pts.length, __t.mB.path.pts.length]), [3, 3]);
    assert.ok(await h.ev(() => __t.mP.path.pts.length) > 3);
    assert.equal(await h.ev(() => __t.mP.label.content), '60^{\\circ}');
    // the equator: its near run passes through ll(0, 0), its far run through ll(0, 180)
    const runs = await h.ev(() => __t.l.runs());
    const hits = (rs, p) => rs.some((r) => r.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9));
    const V = CH16.view({ yaw: 0, pitch: 20, R: 3, at: [0, 0] });
    assert.ok(hits(runs.near, V.project(ll(0, 0))) && !hits(runs.far, V.project(ll(0, 0))), 'near through ll(0, 0)');
    assert.ok(hits(runs.far, V.project(ll(0, 180))) && !hits(runs.near, V.project(ll(0, 180))), 'far through ll(0, 180)');
    assert.equal(await h.ev(() => __t.l.far.style.dash), '6 5');
    // the point behind is a gray ring with a gray name
    assert.deepEqual(await h.ev(() => [__t.back.mobs[0].vis, __t.back.mobs[1].vis, __t.back.mobs[2].color]), [0, 1, '#888888']);
    // a real drag of G to the spot at longitude 40
    const tgt = await h.center('[data-spot="b"]');
    await drag(h, await handleAt(h, 'g'), tgt);
    close(await h.ev(() => __t.h.value()), 40, 0.6, 'dragged to 40');
    assert.equal(await h.ev(() => __t.h.releases.length), 1);
    assert.equal(await h.locked(), false, 'the explore is done');
    // past the end of the track: clamped to 50
    await drag(h, await handleAt(h, 'g'), await h.toScreen([3, -0.5]));
    close(await h.ev(() => __t.h.value()), 50, 1e-9, 'clamped to 50');
    // a tap that does not move it is a release that moved nothing
    await h.tapAt(...(await handleAt(h, 'g')));
    assert.equal(await h.ev(() => __t.h.releases[__t.h.releases.length - 1].moved), false);
    // set to 45, then turn the view: the handle keeps its param, every sp.at follows the new view, the region stays
    await h.ev(() => __t.h.setDraft(__t.sp.at(CH16.ll(0, 45))()));
    close(await h.ev(() => __t.h.value()), 45, 1e-9, 'setDraft 45');
    const reg0 = await h.ev(() => __t.sp.region(0.4));
    await h.ev(() => __t.sp.turnTo({ yaw: 30, pitch: 35 }).finish());
    assert.deepEqual(await h.ev(() => __t.sp.region(0.4)), reg0, 'the region is the same in every view');
    const W2 = CH16.view({ yaw: 30, pitch: 35, R: 3, at: [0, 0] });
    for (const p of [ll(0, 45), ll(40, 20), ll(-30, 100), [0, 0, 1]]) closeV(await h.ev((q) => __t.sp.at(q)(), p), W2.project(p), 1e-9, 'sp.at after turnTo');
    closeV(await h.ev(() => __t.h.p()), W2.project(ll(0, 45)), 1e-9, 'the handle rides along');
    closeV(await h.ev(() => __t.track.p3(__t.track.param(__t.h.p()))), ll(0, 45), 1e-7, 'p3(45) is ll(0, 45)');
    // a resize rebuilds the beat (back in the first view); the lesson restores G from ctx.store
    await h.ev(() => { player.state.sphere.saved = CH16.view({ yaw: 0, pitch: 20, R: 3, at: [0, 0] }).project(CH16.ll(0, 30)); });
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 30, height: size.height - 20 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'exploring', null, { timeout: 30000 });
    close(await h.ev(() => __t.h.value()), 30, 1e-6, 'restored after the rebuild');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH16.quad: a real drag of C stretches leg BC; the summit angles follow (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.quad, state: 'exploring' });
    close(await h.ev(() => __t.q.angle('D')), 90, 1e-9); close(await h.ev(() => __t.q.angle('A')), 90);
    assert.equal(await h.ev(() => __t.q.legTicksOn ?? null), null);
    // with equal legs each leg has one tick
    const tickLines = () => h.ev(() => __t.q.mobs.filter((m) => m.lines && m.lines.length && m.style.stroke === '#FFFFFF' && m.z === 7).map((m) => m.lines.length));
    assert.deepEqual(await tickLines(), [2]);
    await drag(h, await handleAt(h, 'C'), await h.toScreen([3.3, 3]));
    close(await h.ev(() => __t.q.legLen('B')), 4.5, 1e-9, 'hB');
    close(await h.ev(() => __t.q.angle('D')), 104.036243, 1e-6, 'angle D');
    close(await h.ev(() => __t.q.angle('C')), 75.963757, 1e-6, 'angle C');
    await frames(h);
    assert.equal(await h.ev(() => __t.q.mark('D').parts.label.content), '104^{\\circ}');
    assert.equal(await h.ev(() => __t.rd.value('d')), '104^{\\circ}');
    assert.deepEqual(await tickLines(), [], 'no ticks once the legs differ');
    assert.equal(await h.locked(), false);
    await h.tapAt(...(await handleAt(h, 'C')));
    assert.equal(await h.ev(() => __t.h.releases.length), 2);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH16 numbers in the browser: tracks, planes, the sphere quadrilateral, quad, bow, midfig, table (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    await h.ev(SNAP);
    const r = await h.ev(() => {
      const sc = scene, { ll } = CH16, out = {};
      const sp = CH16.sphere(sc, { R: 3 });
      out.small0 = sp.onSmall(ll(40, 20), 50).p3(0);
      out.smallArc = CH16.arc(ll(40, 20), out.small0) / Math.PI * 180;
      const pl = sp.plane('p', [0, 0, 1], 0); pl.to(0.6).finish(); out.cut = pl.cutRadius();
      const q = sp.poly('q', [ll(0, -30), ll(0, 30), ll(30, 30), ll(30, -30)]);
      out.sphD = q.angle(3); out.sphSum = q.sum();
      out.dc = sp.arc('dc', ll(30, -30), ll(30, 30)).len();
      out.ab = sp.arc('ab', ll(0, -30), ll(0, 30)).len();
      out.longArc = sp.arc('ab2', ll(0, -30), ll(0, 30), { long: true }).len();
      const pP = sp.point('P', ll(0, 0)); pP.moveTo(ll(0, 90)).finish(); out.moved = pP.p3();
      const g = sp.great('g', [ll(0, 0), ll(0, 90)]); out.gpole = g.pole();
      const a = sp.angle('a', ll(90, 0), ll(0, -30), ll(0, 30)); out.angA = a.value();
      sp.destroy();
      const Q = CH16.quad(sc, { A: [-3, -1.5], B: [3, -1.5], hA: 3, hB: 3, bow: 0.08 });
      out.qD = Q.angle('D'); out.qC = Q.angle('C'); out.qS = Q.summitLen(); out.qN = Q.mid().N(); out.qM = Q.mid().M();
      Q.set({ hB: 4.5, bow: 0 }); out.qD2 = Q.angle('D'); out.qC2 = Q.angle('C');
      Q.set({ hB: 3, bow: 0.08 });
      const pts = () => ['A', 'B', 'C', 'D'].map((k) => Q.p(k)()).concat(Q.summit.pts());
      Q.to({ bow: -0.08 }).finish(); const viaTo = pts(); out.qDobtuse = Q.angle('D');
      Q.set({ bow: 0.3 }); Q.set({ bow: -0.08 }); out.toEqSet = JSON.stringify(viaTo) === JSON.stringify(pts());
      Q.destroy();
      const bw = CH16.bow(sc, [-3, 0], [3, 0], { bow: 0.08 });
      out.bTurn = bw.turn(); out.bTip = bw.tip('p', 0.4)(); out.bLen = bw.len(); out.bMid = bw.mid()();
      bw.toBow(-0.06).finish(); out.bBow = bw.bow();
      const M = CH16.midfig(sc, { A: [0, 3], B: [-3.5, -2], C: [2.8, -2], bow: 0.06 });
      out.mf = Object.fromEntries(['D', 'E', 'G', 'F', 'H'].map((k) => [k, M.p(k)()]));
      out.mfBow = M.bc.bow();
      return out;
    });
    closeV(r.small0, [0, 0, 1], 1e-9, 'onSmall p3(0) is toward the top'); close(r.smallArc, 50, 1e-9);
    close(r.cut, 2.4, 1e-9, 'cutRadius');
    close(r.sphD, 106.102114); close(r.dc, 2.686994); close(r.ab, Math.PI, 1e-9); close(r.longArc, 5 * Math.PI, 1e-9);
    assert.ok(r.sphSum > 360);
    closeV(r.moved, ll(0, 90), 1e-9, 'moveTo'); closeV(r.gpole, [0, 0, 1]); close(r.angA, 60);
    close(r.qD, 71.819446); close(r.qC, 71.819446); close(r.qS, 6.101881);
    closeV(r.qN, [0, 1.02], 1e-9, 'N'); closeV(r.qM, [0, -1.5], 1e-9, 'M');
    close(r.qD2, 104.036243); close(r.qC2, 75.963757); close(r.qDobtuse, 108.180554);
    assert.equal(r.toEqSet, true, 'to().finish() equals set() point for point');
    close(r.bTurn, 18.180554); close(r.bLen, 6.101881); closeV(r.bMid, [0, 0.48]);
    close(Math.hypot(r.bTip[0] + 3, r.bTip[1]), 0.4, 2e-3, 'tip 0.4 along'); close(r.bBow, -0.06, 1e-12);
    closeV(r.mf.D, [-1.75, 0.5]); closeV(r.mf.E, [1.4, 0.5]); closeV(r.mf.G, [0, 0.5]); closeV(r.mf.F, [-3.5, 0.5]); closeV(r.mf.H, [2.8, 0.5]);
    close(r.mfBow, 0.06, 1e-12, 'BC bends toward A');
    // sp.cap: the visible parts of the halves above and below the equator at pitch 20, then from straight above
    const cap = await h.ev(() => {
      const { ll } = CH16, sp = CH16.sphere(scene, { R: 3, pitch: 20 });
      const nC = sp.cap('n', [0, 0, 1], { color: '#5cd0b3' }), sC = sp.cap('s', [0, 0, -1], { color: '#f0ac5f' });
      sp.show().finish(); scene.render();
      const areaOf = (P) => Math.abs(P.reduce((t, p, i) => { const q = P[(i + 1) % P.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
      const inside = (P, w) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > w[1]) !== (b[1] > w[1]) && w[0] < (b[0] - a[0]) * (w[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
      const V = sp.view(), up = V.project(ll(45, 0)), down = V.project(ll(-45, 0));
      const out = { n: areaOf(nC.fillMob.pts), s: areaOf(sC.fillMob.pts), nIn: [inside(nC.fillMob.pts, up), inside(nC.fillMob.pts, down)], sIn: [inside(sC.fillMob.pts, up), inside(sC.fillMob.pts, down)],
        pole: sC.pole(), z: nC.fillMob.z, fill: [nC.fillMob.style.fill, nC.fillMob.style.fillOpacity] };
      sp.setView({ pitch: 90 }); scene.render();
      out.top = [areaOf(nC.fillMob.pts), nC.fillMob.vis, sC.fillMob.vis];
      sp.destroy();
      return out;
    });
    const sin20 = Math.sin(20 * Math.PI / 180);
    close(cap.n, 9 * Math.PI * (1 + sin20) / 2, 0.02, 'the north half: half the disk and half the equator ellipse');
    close(cap.s, 9 * Math.PI * (1 - sin20) / 2, 0.02, 'the south half');
    assert.deepEqual(cap.nIn, [true, false]); assert.deepEqual(cap.sIn, [false, true]);
    closeV(cap.pole, [0, 0, -1]); assert.equal(cap.z, 4); assert.deepEqual(cap.fill, ['#5cd0b3', 0.15]);
    close(cap.top[0], 9 * Math.PI, 0.02, 'from above, the north half is the whole disk'); assert.deepEqual(cap.top.slice(1), [1, 0]);
    // quad: the built-in right-angle marks and leg ticks are reachable; a shade waits until it plays
    const qd = await h.ev(() => {
      scene.clear();
      const Q = CH16.quad(scene, { A: [-3, -1.5], B: [3, -1.5], bow: 0.08 });
      const n0 = Q.mobs.length, mA = Q.mark('A', { color: '#ee8fc6' }), mA2 = Q.mark('A'), mB = Q.mark('B');
      const out = { same: mA === mA2, differ: mA !== mB, n: Q.mobs.length - n0, stroke: mA.style.stroke, ticks: Q.legTicks.mob === Q.legTicks.mobs[0] && Q.mobs.includes(Q.legTicks.mob) };
      Q.show().finish();
      const f = Q.legTicks.flash(); out.flash = typeof f.finish === 'function'; f.begin(scene); f.update(0.5); out.wide = Q.legTicks.mob.style.width > 2; f.finish(); out.back = Q.legTicks.mob.style.width;
      const fills = () => scene.mobs.filter((m) => m.style && m.style.fill === '#5cd0b3');
      const a = E.Succession([Q.hide(), Q.show(), Q.shade('#5cd0b3')]);
      out.before = fills().length; a.begin(scene); a.update(0.3); out.early = fills().length; a.finish(); out.after = fills().map((m) => [m.style.opacity, m.style.fillOpacity]);
      const b = Q.shade('#5cd0b3', { half: 'left' }); out.kept = fills().length; b.finish(); out.swapped = fills().length;
      Q.shade(null); out.cleared = fills().length;
      Q.destroy();
      return out;
    });
    assert.deepEqual(qd, { same: true, differ: true, n: 0, stroke: '#ee8fc6', ticks: true, flash: true, wide: true, back: 2, before: 0, early: 0, after: [[1, 0.15]], kept: 1, swapped: 1, cleared: 0 });
    // midfig: pieces of drawn segments flash too, in the stroke of the segment they lie on; FH as its three parts
    const fl = await h.ev(() => {
      scene.clear();
      const M = CH16.midfig(scene, { A: [0, 3], B: [-3.5, -2], C: [2.8, -2], bow: 0.06, colors: { de: '#f0ac5f', fh: '#5cd0b3' } });
      M.setStage('legs');
      const a = M.flash(['DG', 'GE', 'AD', 'FH']), before = new Set(scene.mobs);
      const out = { n: a.anims.length };
      a.begin(scene); a.update(0.5);
      out.copies = scene.mobs.filter((m) => !before.has(m) && m.pts && m.partial[1] > m.partial[0]).map((m) => [m.style.stroke, Math.hypot(m.pts[1][0] - m.pts[0][0], m.pts[1][1] - m.pts[0][1]) > 0.1]);
      a.finish(); out.left = scene.mobs.filter((m) => !before.has(m)).length;
      out.thrown = [];
      for (const ids of [['DZ'], ['Q'], ['ABC']]) { try { M.flash(ids); out.thrown.push(null); } catch (e) { out.thrown.push(/CH16.midfig/.test(e.message)); } }
      M.destroy();
      return out;
    });
    assert.equal(fl.n, 4);
    assert.deepEqual(fl.copies.slice(0, 3), [['#f0ac5f', true], ['#f0ac5f', true], ['#FFFFFF', true]], 'DG, GE on DE; AD on AB');
    assert.ok(fl.copies.length >= 4 && fl.copies.slice(3).every(([c]) => c === '#5cd0b3'), `FH in colors.fh ${JSON.stringify(fl.copies)}`);
    assert.equal(fl.left, 0, 'the flashes leave nothing behind');
    assert.deepEqual(fl.thrown, [true, true, true]);
    // midfig: setStage('quad') gives the picture of the stages finished in order
    const stages = await h.ev(() => {
      const make = () => CH16.midfig(scene, { A: [0, 3], B: [-3.5, -2], C: [2.8, -2], bow: 0.06, colors: { de: '#f0ac5f', bc: '#ee8fc6', fh: '#f0ac5f', ag: '#5cd0b3', legs: '#c7b8f5' } });
      scene.clear();
      const a = make();
      for (const s of ['tri', 'mid', 'foot', 'ends', 'legs', 'quad']) a.stage(s).finish();
      scene.render(); const one = __snap(), list = a.stages();
      scene.clear();
      const b = make(); b.setStage('quad'); scene.render(); const two = __snap();
      b.setStage('mid'); scene.render();
      const three = b.stages(), deColor = b.seg('DE').style.stroke;
      return { one, two, list, three, deColor };
    });
    assert.equal(stages.two, stages.one, 'setStage(quad) equals the stages in order');
    assert.deepEqual(stages.list, ['tri', 'mid', 'foot', 'ends', 'legs', 'quad']);
    assert.deepEqual(stages.three, ['tri', 'mid']); assert.equal(stages.deColor, '#f0ac5f');
    // table: fill(...).finish() equals setCell(...)
    const tb = await h.ev(() => {
      const make = () => CH16.table(scene, { cols: ['Euclidean', 'Lobachevskian', 'Riemannian'], rows: [{ id: 'sum', label: 'summit angles of a Saccheri quadrilateral', cells: ['\\text{right}', null, null] }] });
      scene.clear(); const a = make(); a.show().finish(); a.fill('sum', 1, '\\text{acute}', { color: '#f0ac5f' }).finish(); scene.render(); const one = __snap();
      scene.clear(); const b = make(); b.show().finish(); b.setCell('sum', 'Lobachevskian', '\\text{acute}', { color: '#f0ac5f' }); scene.render(); const two = __snap();
      const cell = b.cell('sum', 1);
      let thrown = null; try { b.setCell('sum', 2, '\\text{a cell that is far too long to fit}'); } catch (e) { thrown = e.message; }
      return { one, two, cell, thrown, rows: b.rows() };
    });
    assert.equal(tb.two, tb.one, 'fill().finish() equals setCell()');
    assert.equal(tb.cell.tex, '\\text{acute}'); assert.equal(tb.cell.color, '#f0ac5f'); assert.ok(tb.cell.w > 0 && tb.cell.h > 0);
    assert.match(tb.thrown, /max 24/);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH16.table with a readout and W.options: fits the stage, no overlap, a real tap picks (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.table, state: 'asking' });
    const g = await h.ev(() => {
      const S = scene.size, t = __t.tb.rect(), opts = ['e', 'l', 'r'].map((id) => __t.opts.rect(id)), ro = ['a', 'b'].map((id) => __t.rd.rect(id));
      const svg = document.getElementById('stage').getBoundingClientRect();
      const labels = [...document.querySelectorAll('#labels .lbl')].filter((l) => +(l.style.opacity || 1) > 0.5).map((l) => { const r = l.getBoundingClientRect(); return { x: r.x - svg.x, y: r.y - svg.y, w: r.width, h: r.height }; });
      return { S, t, opts, ro, labels, scroll: document.documentElement.scrollWidth <= window.innerWidth, place: __t.tb.inset() };
    });
    // the text size on screen: at least 14 px on a 360 px phone (the stacked layout pads cells 4 px a side)
    const px = await h.ev(() => __t.tb.mobs.filter((m) => m.el && m.content !== undefined).map((m) => parseFloat(m.el.style.fontSize) * m.scale));
    if (vp === 'phone360') assert.ok(Math.min(...px) >= 14, `table text ${Math.min(...px).toFixed(2)} px`);
    const inStage = (r) => r.x >= -1 && r.y >= -1 && r.x + r.w <= g.S.w + 1 && r.y + r.h <= g.S.h + 1;
    const apart = (a, b) => a.x + a.w <= b.x + 1 || b.x + b.w <= a.x + 1 || a.y + a.h <= b.y + 1 || b.y + b.h <= a.y + 1;
    assert.ok(inStage(g.t), `the table is on stage ${JSON.stringify(g.t)}`);
    for (const r of [...g.opts, ...g.ro]) { assert.ok(inStage(r), 'on stage'); assert.ok(apart(g.t, r), `the table misses ${JSON.stringify(r)}`); }
    for (const l of g.labels) assert.ok(inStage(l), `label on stage ${JSON.stringify(l)}`);
    assert.equal(g.scroll, true, 'no horizontal scroll');
    if (vp === 'laptop125') assert.ok(g.place.bottom > 0, 'under the figure on a wide stage');
    else assert.ok(g.place.top > 0, 'in place of the figure on a narrow stage');
    // stacked rows on a narrow stage: a row label sits above its cells
    const lab = await h.ev(() => { const r = __t.tb; const c = r.cell('par', 0); const L = [...document.querySelectorAll('#labels .lbl')].find((e) => e.textContent.startsWith('parallels')).getBoundingClientRect(); const s = document.getElementById('stage').getBoundingClientRect(); return { cy: c.y, ly: L.y - s.y + L.height }; });
    if (vp === 'phone360') assert.ok(lab.ly <= lab.cy + 1, 'label above its cells');
    else assert.ok(lab.ly > lab.cy, 'label beside its cells');
    // a real tap on an option is the learner's pick
    await h.tap('[data-opt="l"]');
    assert.equal(await h.ev(() => __t.opts.draft), 'l');
    // mark, strike, shrink and grow
    await h.ev(() => { __t.tb.mark('sum', 1); return __t.tb.strike('par', 2).finish(); });
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.style && m.style.stroke === '#58C4DD').length), 1, 'a truth-blue frame');
    await h.ev(() => __t.tb.unmark('sum', 1));
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.style && m.style.stroke === '#58C4DD').length), 0);
    // a mark and a strike come back with the table after a hide; marking again adds nothing
    const blues = () => h.ev(() => scene.mobs.filter((m) => m.style && m.style.stroke === '#58C4DD').length);
    await h.ev(() => { __t.tb.mark('sum', 1); __t.tb.hide().finish(); });
    assert.equal(await blues(), 0, 'hidden with the table');
    await h.ev(() => __t.tb.show().finish());
    assert.equal(await blues(), 1, 'back with show()');
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.style && m.style.stroke === '#888888' && m.style.width === 2.5).length), 1, 'the strike is back');
    await h.ev(() => { __t.tb.mark('sum', 1); __t.tb.hide().finish(); __t.tb.mark('sum', 1); });
    assert.equal(await blues(), 1, 'mark() after a hide puts the frame back');
    await h.ev(() => { __t.tb.show().finish(); __t.tb.mark('sum', 1); });
    assert.equal(await blues(), 1, 'one frame');
    await h.ev(() => __t.tb.unmark('sum', 1));
    const full = await h.ev(() => __t.tb.rect());
    await h.ev(() => __t.tb.shrink().finish());
    const small = await h.ev(() => __t.tb.rect());
    close(small.w, full.w / 2, 1); assert.ok(small.x < full.x + 1 && small.y < full.y);
    await h.ev(() => __t.tb.grow().finish());
    assert.deepEqual(await h.ev(() => __t.tb.rect()), full);
    const n0 = await h.ev(() => __t.tb.rect().h);
    await h.ev(() => __t.tb.addRow({ id: 'x', label: 'a fourth row', cells: ['1', '2', '3'] }).finish());
    assert.ok(await h.ev(() => __t.tb.rect().h) > n0, 'addRow makes room');
    assert.deepEqual(await h.ev(() => __t.tb.rows()), ['par', 'sum', 'tri', 'x']);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH16 sizes follow scene.uiScale in teaching mode (${vp})`, async () => {
    const r = {};
    for (const mode of ['learn', 'teach']) {
      const h = await open(vp, { mode, beat: BEAT.sphere, state: 'exploring' });
      await frames(h);
      r[mode] = await h.ev(() => ({ ui: scene.uiScale, dot: +__t.pt.mobs[0].el.getAttribute('r'), font: parseFloat(__t.pt.mobs[2].el.style.fontSize), spot: +document.querySelector('[data-spot="a"]').getAttribute('r') }));
      await h.ctx.close();
    }
    const k = r.teach.ui / r.learn.ui;
    assert.ok(k > 1.1, 'teaching mode is bigger');
    close(r.teach.dot / r.learn.dot, k, 0.02, 'dot'); close(r.teach.font / r.learn.font, k, 0.02, 'name'); close(r.teach.spot / r.learn.spot, k, 0.02, 'spot');
  });

  test(`CH16 instant replay: finish() and the player's rebuild give the played picture (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    await h.ev(SNAP);
    await h.ev(() => {
      const { ll } = CH16;
      const now = (a) => () => a;
      window.__cases = {
        sphere: () => {
          const sp = CH16.sphere(scene, { R: 3 });
          sp.great('l', [0, 0, 1], { color: '#5cd0b3' });
          const t = sp.poly('t', [ll(0, -30), ll(0, 30), ll(90, 0)], { color: '#f0ac5f', fill: '#f0ac5f', names: ['A', 'B', 'P'] });
          t.mark(2, { label: 'measure' });
          const p = sp.point('Q', ll(40, 20), { name: 'Q' });
          const s = sp.small('s', ll(20, 0), 30);
          const pl = sp.plane('p', [0, 0, 1], 0.2);
          sp.axis('ax', [0, 0, 1]); sp.seg3('r', [0, 0, 0], ll(0, 0), { dash: true }); sp.label('o', [0, 0, 0], 'O');
          const g = sp.great('m', [1, 0, 0], { from: -60, to: 60 });
          return [() => sp.show(), () => sp.turnTo({ yaw: 40, pitch: 30 }), () => p.moveTo(ll(10, 150)), () => s.to(50), () => pl.to(0.6), () => g.sweep({ from: 0 }), () => t.flash(), () => p.flash()];
        },
        sphereHide: () => { const sp = CH16.sphere(scene); sp.point('A', ll(0, 0), { name: 'A' }); sp.great('l', [0, 0, 1]); const hide = sp.hide(); return [() => sp.show(), now(hide)]; },
        quad: () => {
          const Q = CH16.quad(scene, { A: [-3, -1.5], B: [3, -1.5], bow: 0.08, measures: 'kind', colors: { summit: '#f0ac5f' } });
          const ml = Q.midline({ color: '#c7b8f5' });
          const P = Q.point('E', [1, 1]); const S = Q.seg('DE', 'D', 'E', { color: '#888888', dash: true });
          return [() => Q.show(), () => Q.to({ hB: 4, bow: -0.08 }), () => Q.mark('A', { color: '#ee8fc6', label: '1' }).show(), () => ml.show(), () => P.show(), () => S.show(), () => Q.shade('#5cd0b3', { half: 'right' }), () => Q.flash()];
        },
        bow: () => { const B = CH16.bow(scene, [-3, 0], [3, 0], { bow: 0.08, ticks: 1, label: 'a', color: '#ee8fc6' }); return [() => B.show(), () => B.toBow(-0.06), () => B.flash()]; },
        midfig: () => {
          const M = CH16.midfig(scene, { A: [0, 3], B: [-3.5, -2], C: [2.8, -2], bow: 0.06, colors: { de: '#f0ac5f', bc: '#ee8fc6', fh: '#f0ac5f' } });
          const steps = ['tri', 'mid', 'foot', 'ends', 'legs', 'quad'].map((s) => () => M.stage(s));
          return [...steps, () => M.angle(1).show(), () => M.summitAngle('C', { color: '#5cd0b3' }).show(), () => M.tri(['A', 'D', 'G'], { fill: '#5cd0b3' }).show(), () => M.flash(['DE', 'G'])];
        },
        table: () => {
          const T = CH16.table(scene, { cols: ['Euclidean', 'Lobachevskian', 'Riemannian'], rows: [{ id: 'par', label: 'parallels through a point off a line', cells: ['\\text{exactly one}', null, '\\text{none}'] }] });
          return [() => T.show(), () => T.addRow({ id: 'sum', label: 'angle sum of a triangle', cells: ['180^{\\circ}', null, null] }), () => T.fill('par', 1, '\\text{more than one}'), () => T.strike('sum', 0), () => T.flash('par'), () => T.shrink()];
        },
        tableHide: () => { const T = CH16.table(scene, { cols: ['a', 'b'], rows: [{ id: 'r', label: 'row', cells: ['1', '2'] }] }); return [() => T.show(), () => T.hide()]; },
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
    const EMPTY = ['sphereHide', 'tableHide'];
    for (const n of await h.ev(() => Object.keys(__cases))) {
      const runs = {};
      for (const how of ['play', 'instant', 'finish']) {
        const r = runs[how] = await h.ev(([x, w]) => __run(x, w), [n, how]);
        if (EMPTY.includes(n)) { assert.equal(r.left, 0, `${n} (${how}): nothing left on stage`); assert.equal(r.labels, 0, `${n} (${how}): no label left`); }
      }
      assert.ok(runs.instant.snap === runs.play.snap, `${n}: the instant replay matches the played picture, ${diffAt(runs.instant.snap, runs.play.snap)}`);
      assert.ok(runs.finish.snap === runs.play.snap, `${n}: finish() alone matches the played picture, ${diffAt(runs.finish.snap, runs.play.snap)}`);
    }
    // the player's own rebuild after a resize gives the played picture of the midfig beat
    await h.goto(BEAT.midfig, 'done');
    await frames(h);
    const shown = await h.ev(() => __snap());
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 40, height: size.height - 30 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'done', null, { timeout: 30000 });
    await h.page.setViewportSize(size);
    await h.page.waitForFunction(() => player.rebuilds > 1 && document.body.dataset.mode === 'done', null, { timeout: 30000 });
    await frames(h);
    assert.equal(await h.ev(() => __snap()), shown, 'rebuilt after a resize');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}
