// CH4 (src/ch4.js): the pure helpers in Node, then every widget on a fixture lesson with real mouse and touch input,
// at a 1093 x 530 laptop and a 360 x 740 phone. The fixture is built into a temporary folder, so nothing is written here.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
import { makeDriver } from './widget-helpers.mjs';
import { touchDrag } from './angle-helpers.mjs';

const require = createRequire(import.meta.url);
const CH4 = require('../src/ch4.js');

const near = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} is not ${b}`);
const nearPt = (p, q, eps = 1e-9, msg = '') => { near(p[0], q[0], eps, msg + ' x'); near(p[1], q[1], eps, msg + ' y'); };
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const heading = (v, p) => Math.atan2(p[1] - v[1], p[0] - v[0]) * 180 / Math.PI;

// ------------------------------------------------------------ pure helpers
test('circleX: two crossings (first on the left of c1 -> c2), tangency, none', () => {
  assert.deepEqual(CH4.circleX([0, 0], 5, [6, 0], 5), [[3, 4], [3, -4]]);
  assert.deepEqual(CH4.circleX([-4, 0], 3, [4, 0], 3), []);
  assert.deepEqual(CH4.circleX([0, 0], 2, [4, 0], 2), [[2, 0]], 'outer tangency');
  assert.deepEqual(CH4.circleX([0, 0], 5, [2, 0], 3), [[5, 0]], 'inner tangency');
  assert.deepEqual(CH4.circleX([0, 0], 1, [0.2, 0], 3), [], 'one inside the other');
  assert.deepEqual(CH4.circleX([1, 1], 2, [1, 1], 2), [], 'same center');
  // left of the direction c1 -> c2, for a pair going straight down
  const [p, q] = CH4.circleX([0, 0], 5, [0, -6], 5);
  nearPt(p, [4, -3]); nearPt(q, [-4, -3]);
});

test('rayX: the crossing lies on both rays; parallel or behind gives null', () => {
  const X = CH4.rayX([-2.5, -1.5], 40, [2.5, -1.5], 120);
  assert.ok(X[1] > 0, 'above the x-axis');
  near(heading([-2.5, -1.5], X), 40, 1e-9); near(heading([2.5, -1.5], X), 120, 1e-9);
  assert.equal(CH4.rayX([0, 0], 30, [0, 1], 30), null, 'parallel');
  assert.equal(CH4.rayX([0, 0], 180, [5, 1], 270), null, 'behind the first ray');
  assert.equal(CH4.rayX([0, 0], 0, [5, -1], 270), null, 'behind the second ray');
});

test('reflect, corr and match', () => {
  assert.deepEqual(CH4.reflect([[1, 2], [3, -1]], [0, 0], [0, 1]), [[-1, 2], [-3, -1]]);
  const r = CH4.reflect([[2, 0]], [0, 0], [1, 1]);
  nearPt(r[0], [0, 2]);
  assert.deepEqual(CH4.corr('ABC', 'FED'), { A: 'F', B: 'E', C: 'D' });
  assert.equal(CH4.match('ABC', 'FED', 'AB'), 'FE');
  assert.equal(CH4.match('ABC', 'FED', 'B'), 'E');
  assert.equal(CH4.match('ABC', 'FED', 'CAB'), 'DFE');
  assert.throws(() => CH4.corr('ABC', 'DE'), /lengths/);
  assert.throws(() => CH4.corr('ABA', 'DEF'), /repeats/);
  assert.throws(() => CH4.corr('ABC', 'DED'), /repeats/);
  assert.throws(() => CH4.match('ABC', 'DEF', 'AX'), /not in/);
});

test('isometry: turns, turned-over fits, two points, and a non-congruent pair', () => {
  const tri = [[0, 0], [4, 0], [1, 3]];
  const turned = tri.map(([x, y]) => [Math.cos(0.5) * x - Math.sin(0.5) * y + 2, Math.sin(0.5) * x + Math.cos(0.5) * y - 1]);
  const m = CH4.isometry(tri, turned);
  assert.equal(m.mirror, false);
  near(m.angle, 0.5 * 180 / Math.PI, 1e-9);
  nearPt(m.shift, [2, -1], 1e-9);
  tri.forEach((p, i) => nearPt(m.map(p), turned[i], 1e-9));
  const flipped = CH4.reflect(turned, [0, 5], [3, 7]);
  const f = CH4.isometry(tri, flipped);
  assert.equal(f.mirror, true);
  tri.forEach((p, i) => nearPt(f.map(p), flipped[i], 1e-9));
  near(dist(f.map([10, 10]), f.map([0, 0])), Math.hypot(10, 10), 1e-9, 'map keeps distances everywhere');
  const two = CH4.isometry([[0, 0], [1, 0]], [[5, 5], [5, 6]]);
  assert.equal(two.mirror, false); near(two.angle, 90, 1e-9);
  assert.throws(() => CH4.isometry(tri, [[0, 0], [4, 0], [1, 3.1]]), /not congruent/);
  assert.throws(() => CH4.isometry(tri, tri.slice(0, 2)), /same number/);
});

test('fourBar: closes with the given lengths, follows one branch, null when it cannot close', () => {
  const P = [-2, -1.5], U = [2, -1.5];
  const s = CH4.fourBar(P, U, 3, 3.5, 2.5, 100);
  near(dist(U, s.p3), 3, 1e-9); near(dist(s.p3, s.p4), 3.5, 1e-9); near(dist(s.p4, P), 2.5, 1e-9);
  // interior angle at U between UP and UM is 100 degrees, and the frame runs counterclockwise (M and A above PU)
  const a = Math.abs(((heading(U, P) - heading(U, s.p3)) % 360 + 360) % 360);
  near(a, 100, 1e-9);
  assert.ok(s.p3[1] > 0 && s.p4[1] > -1.5);
  // sweeping the angle with prev never jumps branches
  let prev = s;
  for (let t = 100; t >= 40; t -= 2) {
    const n = CH4.fourBar(P, U, 3, 3.5, 2.5, t, prev);
    if (!n) break;
    assert.ok(dist(n.p4, prev.p4) < 0.5, `a jump at ${t}`);
    prev = n;
  }
  // sides too short to reach back to p1
  assert.equal(CH4.fourBar([0, 0], [4, 0], 1, 1, 1, 90), null);
  // the other branch is chosen when prev sits near it
  const sq = CH4.fourBar([0, 0], [1, 0], 1, 1, 1, 90);
  nearPt(sq.p3, [1, 1], 1e-9); nearPt(sq.p4, [0, 1], 1e-9);
  // prev.branch picks a closing by its index in circleX(p1, l4, p3, l3), whatever prev.p4 says
  for (const b of [0, 1]) {
    const r = CH4.fourBar(P, U, 3, 3.5, 2.5, 100, { branch: b, p4: b ? s.p4 : [100, 100] });
    nearPt(r.p4, CH4.circleX(P, 2.5, r.p3, 3.5)[b], 1e-12, `branch ${b}`);
  }
});

// ------------------------------------------------------------ the fixture in a browser
const BEAT = { poly: 0, pick1: 1, pick2: 2, tools: 3, frames: 4, bend: 5, proof: 6, febPick: 7, ex1Pick: 8, end: 9 };
let browser, fixtureUrl;
before(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'ch4-fixture-'));
  cpSync(join(root, 'test/fixture-ch4'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  fixtureUrl = pathToFileURL(join(dir, 'index.html')).href;
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); });

async function open(vpName, { mode = 'learn', beat = 0, state = 'done' } = {}) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(`${fixtureUrl}?mode=${mode}`);
  await page.waitForFunction(() => window.player && window.scene);
  await page.evaluate(() => { scene.timeScale = 0.3; });
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
// a real drag: a mouse drag on a laptop, a touch drag on a phone
const drag = (h, a, b, steps = 10) => (h.touch ? touchDrag(h, a, b, steps) : h.drag(a, b, steps));
const scr = (h, p) => h.toScreen(p);
const ev = (h, fn, arg) => h.page.evaluate(fn, arg);
const settle = (h) => ev(h, () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const rebuild = async (h, w, ht, state) => {
  const before = await ev(h, () => player.rebuilds);
  await h.page.setViewportSize({ width: w, height: ht });
  await h.page.waitForFunction(([b, s]) => player.rebuilds > b && document.body.dataset.mode === s, [before, state], { timeout: 60000 });
  await settle(h);
};
const strokes = (h, color) => ev(h, (c) => [...document.querySelectorAll('#world path, #world circle')].filter((e) => (e.getAttribute('stroke') || '').toLowerCase() === c && e.getAttribute('opacity') !== '0').length, color);

for (const vp of ['laptop125', 'phone360']) {
  const small = vp === 'phone360' ? [340, 700] : [1000, 500];

  test(`poly: labels, marks, measures, copies, moveOnto turned and turned over, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.poly });
    const check = async () => {
      // the copies land exactly on their targets
      for (const [a, b] of [['A', 'D'], ['B', 'E'], ['C', 'F']]) nearPt(await ev(h, (n) => __t.poly.copy.p(n), a), await ev(h, (n) => __t.poly.def.p(n), b), 1e-9, `copy ${a}`);
      for (const [a, b] of [['A', 'P'], ['B', 'Q'], ['C', 'R']]) nearPt(await ev(h, (n) => __t.poly.copy2.p(n), a), await ev(h, (n) => __t.poly.pqr.p(n), b), 1e-9, `copy2 ${a}`);
      // marks recolor their parts; the cached angle arc is shared by its two keys
      assert.equal(await ev(h, () => __t.poly.abc.side('BA').style.stroke), '#f0ac5f');
      assert.equal(await ev(h, () => __t.poly.abc.side('BC').style.stroke), '#ee8fc6');
      assert.equal(await ev(h, () => __t.poly.abc.side('AC') === __t.poly.abc.side('CA')), true);
      assert.equal(await ev(h, () => __t.poly.abc.angle('A') === __t.poly.abc.angle('BAC') && __t.poly.abc.angle('A') === __t.poly.abc.angle('CAB')), true);
      assert.equal(await strokes(h, '#ee8fc6'), 1 + 2, 'side BC and its two ticks');
      assert.equal(await strokes(h, '#c08ce8'), 2, 'two arcs at C');
      // live measures
      await settle(h);
      assert.equal(await ev(h, () => __t.poly.len.el.textContent.replace(/\s/g, '')), '5');
      assert.ok((await ev(h, () => __t.poly.ang.el.textContent)).startsWith('48.8'), 'angle B measures 48.8 degrees');
      // labels sit outside the figure, the label override is used
      const out = await ev(h, () => ['A', 'B', 'C'].map((n) => {
        const f = __t.poly.abc, L = f.label(n), r = L.el.getBoundingClientRect(), c = [r.x + r.width / 2, r.y + r.height / 2];
        const v = scene.cam.toScreen(f.p(n)), g = scene.cam.toScreen([(f.p('A')[0] + f.p('B')[0] + f.p('C')[0]) / 3, (f.p('A')[1] + f.p('B')[1] + f.p('C')[1]) / 3]);
        return [Math.hypot(c[0] - g[0], c[1] - g[1]) - Math.hypot(v[0] - g[0], v[1] - g[1]), L.el.textContent];
      }));
      for (const [d] of out) assert.ok(d > 8, `label outside (${d})`);
      assert.ok(out[2][1].includes('′'), 'C shows as C′');
      // region holds every label
      const inside = await ev(h, () => {
        const f = __t.poly.abc, r = f.region(0);
        const a = scene.cam.toScreen([r.x0, r.y1]), b = scene.cam.toScreen([r.x1, r.y0]);
        return ['A', 'B', 'C'].every((n) => { const q = f.label(n).el.getBoundingClientRect(); return q.x >= a[0] - 1 && q.right <= b[0] + 1 && q.y >= a[1] - 1 && q.bottom <= b[1] + 1; }) && Array.isArray(r) && r.length === 4;
      });
      assert.ok(inside, 'region covers the labels');
    };
    await check();
    // moveOnto refuses a figure that is not congruent
    const thrown = await ev(h, () => { const big = CH4.poly(scene, { X: [0, 0], Y: [6, 0], Z: [1, 4] }); try { __t.poly.copy.moveOnto(big, 'ABC'); return false; } catch (e) { return /not congruent/.test(e.message); } });
    assert.ok(thrown);
    // setVerts moves sides, labels and marks together; moveTo ends exactly
    await ev(h, async () => { scene.instant = true; await scene.play(__t.poly.copy2.moveTo({ A: [0, 0], B: [1, 0], C: [0, 1] })); scene.instant = false; });
    nearPt(await ev(h, () => __t.poly.copy2.side('AB').pts[1]), [1, 0]);
    // the player's instant replay lands everything in the same place
    await rebuild(h, small[0], small[1], 'done');
    await check();
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`pick (need 1): real taps on sides and angles, keyboard, reveal, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.pick1, state: 'asking' });
    const tapPart = async (id) => h.tapWorld(await ev(h, (i) => __t.pick1.w.pointOf(i), id));
    assert.equal(await h.locked(), true, 'Continue is locked before a pick');
    await tapPart('BC');
    assert.equal(await ev(h, () => __t.pick1.w.draft), 'BC');
    assert.equal(await ev(h, () => __t.pick1.f.side('BC').style.stroke), '#ffff00');
    const ringOf = (id) => ev(h, (i) => document.querySelector(`[data-part="${i}"]`).getAttribute('stroke-opacity'), id);
    await settle(h);
    assert.equal(await ringOf('BC'), '0', 'no dashed ring after a tap');
    assert.equal(await ev(h, () => document.querySelector('[data-part="BC"]').getAttribute('aria-pressed')), 'true');
    for (const id of ['A', 'B', 'C', 'AB', 'CA']) {
      await tapPart(id);
      assert.equal(await ev(h, () => __t.pick1.w.draft), id, `tap ${id}`);
    }
    await tapPart('A');
    assert.equal(await ev(h, () => __t.pick1.w.draft), 'A');
    assert.equal(await ev(h, () => __t.pick1.f.angle('A').style.stroke), '#ffff00', 'the angle arc turns yellow');
    assert.equal(await ev(h, () => __t.pick1.f.side('CA').style.stroke), '#ffffff', 'the old pick goes back to white');
    await tapPart('A');
    assert.equal(await ev(h, () => __t.pick1.w.draft), undefined, 'a second tap takes the pick back');
    assert.equal(await ev(h, () => scene.has(__t.pick1.f.angle('A'))), false, 'an arc that was not shown leaves again');
    assert.equal(await h.locked(), true);
    // keyboard: Tab shows the dashed ring, Enter on a part
    await h.page.focus('[data-part="AB"]');
    await h.page.keyboard.press('Tab');
    await settle(h);
    const focused = await ev(h, () => document.activeElement.dataset.part);
    assert.ok(focused, 'Tab moves to a part');
    assert.equal(await ringOf(focused), '0.75', 'the ring shows keyboard focus');
    await h.page.focus('[data-part="BC"]');
    await h.page.keyboard.press('Enter');
    assert.equal(await ev(h, () => __t.pick1.w.draft), 'BC');
    // hit areas: a 28 px band (x uiScale) and a wedge of 44 px or less than half the shorter side, each a button with a label
    const meta = await ev(h, () => [...document.querySelectorAll('[data-part]')].map((e) => [e.dataset.part, e.getAttribute('role'), e.getAttribute('tabindex'), e.getAttribute('aria-label')]));
    assert.deepEqual(meta.map((m) => m[0]).sort(), ['A', 'AB', 'B', 'BC', 'C', 'CA']);
    assert.ok(meta.every((m) => m[1] === 'button' && m[2] === '0'));
    assert.ok(meta.some((m) => m[3] === 'side B C') && meta.some((m) => m[3] === 'angle A'));
    const band = await ev(h, () => document.querySelector('[data-part="AB"]').getBoundingClientRect().height);
    near(band, 28, 1.5, 'band height');
    assert.equal(await h.locked(), false);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    assert.equal(await ev(h, () => __t.pick1.w.judge()), 'right');
    assert.ok((await strokes(h, '#58c4dd')) >= 1, 'a blue overlay');
    assert.ok((await ev(h, () => [...document.querySelectorAll('#world g path')].filter((p) => p.getAttribute('stroke') === '#83c167').length)) === 1, 'one check mark');
    assert.equal(await ev(h, () => __t.pick1.f.side('BC').style.stroke), '#ffff00', 'the pick stays yellow');
    // rebuild: the saved pick comes back, locked, and the reveal runs again
    await rebuild(h, small[0], small[1], 'done');
    assert.equal(await ev(h, () => __t.pick1.w.draft), 'BC');
    assert.equal(await ev(h, () => __t.pick1.w.judge()), 'right');
    assert.equal(await ev(h, () => document.querySelector('[data-part="BC"]').getAttribute('tabindex')), '-1');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`pick (need 2, markWrong): oldest pick drops, sorted draft, wrong reveal (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.pick2, state: 'asking' });
    const tapPart = async (id) => h.tapWorld(await ev(h, (i) => __t.pick2.w.pointOf(i), id));
    await tapPart('AB');
    assert.equal(await ev(h, () => __t.pick2.w.draft), undefined, 'one pick is not enough');
    assert.equal(await h.locked(), true);
    await tapPart('CA');
    assert.deepEqual(await ev(h, () => __t.pick2.w.draft), ['AB', 'CA']);
    await tapPart('BC');
    assert.deepEqual(await ev(h, () => __t.pick2.w.picked()), ['CA', 'BC'], 'the oldest pick dropped');
    assert.deepEqual(await ev(h, () => __t.pick2.w.draft), ['BC', 'CA'], 'sorted');
    assert.equal(await ev(h, () => __t.pick2.f.side('AB').style.stroke), '#ffffff');
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    assert.equal(await ev(h, () => __t.pick2.w.judge()), 'wrong');
    const marks = await ev(h, () => [...document.querySelectorAll('#world g path')].map((p) => p.getAttribute('stroke')));
    assert.equal(marks.filter((c) => c === '#83c167').length, 1, 'a check beside CA');
    assert.equal(marks.filter((c) => c === '#fc6255').length, 1, 'a cross beside BC');
    assert.equal(await strokes(h, '#58c4dd'), 2, 'AB and CA drawn blue');
    await rebuild(h, small[0], small[1], 'done');
    assert.equal(await ev(h, () => __t.pick2.w.judge()), 'wrong');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`compass and straightedge: end states, arcs that stay, rust, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.tools });
    const check = async () => {
      const st = await ev(h, () => __t.tools.c.state());
      nearPt(st.at, [-4, -2], 1e-9, 'compass point at C');
      near(st.r, Math.hypot(4, 1), 1e-9, 'opening AB');
      const arc = await ev(h, () => ({ pts: __t.tools.arc.mob.pts, in: scene.has(__t.tools.arc.mob) }));
      assert.ok(arc.in, 'the arc stays');
      for (const p of arc.pts) near(dist(p, [-4, -2]), Math.hypot(4, 1), 1e-9);
      near(heading([-4, -2], arc.pts[0]), -25, 1e-6); near(heading([-4, -2], arc.pts[arc.pts.length - 1]), 25, 1e-6);
      const circ = await ev(h, () => __t.tools.circ.mob.pts);
      nearPt(circ[0], circ[circ.length - 1], 1e-9, 'a full turn');
      nearPt(await ev(h, () => __t.tools.l.mob.pts[0]), [-7.5, -2]); nearPt(await ev(h, () => __t.tools.l.mob.pts[1]), [7.5, -2]);
      const ray = await ev(h, () => __t.tools.ray.mob.pts);
      nearPt(ray[0], [-4, -2], 1e-9, 'a ray starts at its first point');
      near(dist(ray[1], [-2, 0]), 1, 1e-9);
      assert.equal(await ev(h, () => scene.has(__t.tools.se.mobs[0])), false, 'the straightedge fades out');
      assert.equal(await ev(h, () => __t.tools.rusty.state().r), 1.5, 'the rusted compass keeps its opening');
      assert.equal(await ev(h, () => __t.tools.c.mobs.find((m) => m.style.stroke === '#f0ac5f' && m.scene) !== undefined), true, 'the opening glows gold');
      assert.equal(await ev(h, () => __t.tools.c.mobs.filter((m) => m.scene).every((m) => m.offset[1] === 0)), true, 'the tool is set down');
    };
    await check();
    await rebuild(h, small[0], small[1], 'done');
    await check();
    // setState is instant; moveTo with a live run ends exactly
    await ev(h, async () => { __t.tools.c.setState({ at: [0, 0], r: 3, heading: 10 }); await scene.play(__t.tools.c.moveTo([1, 1], { runTime: 0.2 })); });
    assert.deepEqual(await ev(h, () => __t.tools.c.state()), { at: [1, 1], r: 3, heading: 10 });
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`frame: a rigid triangle springs back, a square leans as a linkage, keys, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.frames, state: 'exploring' });
    const handle = async (name) => scr(h, await ev(h, (n) => { const f = __t.frames[n]; return f.pts()[n === 'tri' ? 2 : 3]; }, name));
    // the triangle: the handle moves at most 0.15, then springs back
    const t0 = await handle('tri');
    const to = await scr(h, [-5.979, 1.454]);
    if (!h.touch) {
      await h.page.mouse.move(t0[0], t0[1]); await h.page.mouse.down(); await h.page.mouse.move(to[0], to[1], { steps: 8 });
      near(dist(await ev(h, () => __t.frames.tri.pts()[2]), [-5, 1.098]), 0.15, 1e-6, 'held back to 0.15');
      await h.page.mouse.up();
    } else await drag(h, t0, to);
    await h.page.waitForTimeout(700);
    nearPt(await ev(h, () => __t.frames.tri.pts()[2]), [-5, 1.098], 1e-9, 'back home');
    const rel = await ev(h, () => window.__rel.frames.slice());
    assert.equal(rel[0][0], 'tri'); assert.ok(rel[0][1] >= 0.5, `moved ${rel[0][1]}`);
    assert.equal(await h.locked(), true, 'one frame pushed is not enough');
    // the square: Q4 leans to the pointer's side and stays there; every side keeps its length
    const s0 = await handle('sq');
    await drag(h, s0, await scr(h, [-2.6, 1.0]));
    const pts = await ev(h, () => __t.frames.sq.pts());
    nearPt(pts[0], [-1, -1.5]); nearPt(pts[1], [2, -1.5]);
    for (let i = 0; i < 4; i++) near(dist(pts[i], pts[(i + 1) % 4]), 3, 1e-6, `side ${i}`);
    assert.ok(pts[3][0] < -2, `Q4 leaned left (${pts[3]})`);
    near(heading(pts[0], pts[3]), heading([-1, -1.5], [-2.6, 1.0]), 1.5, 'Q4 follows the pointer direction');
    assert.equal(await h.locked(), false, 'both pushed: Continue unlocks');
    // keys turn the driving angle by 2 degrees
    const v0 = +(await ev(h, () => document.querySelector('[data-pin="3"]').getAttribute('aria-valuenow')));
    await h.page.focus('[data-pin="3"]');
    await h.page.keyboard.press('ArrowRight');
    const v1 = +(await ev(h, () => document.querySelector('[data-pin="3"]').getAttribute('aria-valuenow')));
    assert.equal(Math.abs(v1 - v0), 2);
    const lean = await ev(h, () => __t.frames.sq.pts());
    // Continue, then rebuild: the square comes back at its last lean
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    await rebuild(h, small[0], small[1], 'done');
    const again = await ev(h, () => __t.frames.sq.pts());
    for (let i = 0; i < 4; i++) nearPt(again[i], lean[i], 1e-6, `rebuilt vertex ${i}`);
    assert.equal(await ev(h, () => document.querySelector('[data-pin="3"]').getAttribute('tabindex')), '-1', 'locked');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`frame: bendTo through fourBar, a one-pin triangle turns, live equals instant (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.bend, state: 'exploring' });
    const live = await ev(h, () => __t.bend.puma.pts());
    near((await ev(h, () => __t.bend.puma.angles()))[1], 115, 1e-6, 'angle at U');
    const L = [4, 3, 3.5, 2.5];
    for (let i = 0; i < 4; i++) near(dist(live[i], live[(i + 1) % 4]), L[i], 1e-6, `PUMA side ${i}`);
    // drag the turning triangle's handle around its pin
    const tri0 = await ev(h, () => __t.bend.turn.pts());
    const side = [dist(tri0[0], tri0[1]), dist(tri0[1], tri0[2]), dist(tri0[2], tri0[0])];
    const from = await scr(h, tri0[1]), aim = [-5 + 1.5 * Math.cos(70 * Math.PI / 180), 2 + 1.5 * Math.sin(70 * Math.PI / 180)];
    await drag(h, from, await scr(h, [-5 + 1.2 * Math.cos(35 * Math.PI / 180), 2 + 1.2 * Math.sin(35 * Math.PI / 180)]), 6);
    await drag(h, await scr(h, await ev(h, () => __t.bend.turn.pts()[1])), await scr(h, aim), 6);
    const tri1 = await ev(h, () => __t.bend.turn.pts());
    nearPt(tri1[0], [-5, 2], 1e-9, 'the pin stays');
    near(heading(tri1[0], tri1[1]), 70, 1.5, 'the handle points at the pointer');
    near(dist(tri1[0], tri1[1]), side[0], 1e-6); near(dist(tri1[1], tri1[2]), side[1], 1e-6); near(dist(tri1[2], tri1[0]), side[2], 1e-6);
    assert.equal(await h.locked(), false);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    const turned = await ev(h, () => __t.bend.turn.pts());
    // instant replay: the same PUMA pose (same branch) and the same turn
    await rebuild(h, small[0], small[1], 'done');
    const inst = await ev(h, () => __t.bend.puma.pts());
    for (let i = 0; i < 4; i++) nearPt(inst[i], live[i], 1e-6, `PUMA vertex ${i}`);
    const turned2 = await ev(h, () => __t.bend.turn.pts());
    for (let i = 0; i < 3; i++) nearPt(turned2[i], turned[i], 1e-6, `turned vertex ${i}`);
    // a pose that cannot close stops at the nearest one that does
    const stop = await ev(h, () => { const f = CH4.frame(scene, { pts: [[0, 0], [4, 0], [4, 1], [1, 1]], pins: [0, 1], drag: 2 }); f.setAngle(175); const a = f.angle(); f.destroy(); return a; });
    near(stop, Math.acos(-(Math.pow(3 + Math.SQRT2, 2) - 17) / 8) * 180 / Math.PI, 0.01, 'stops where the frame still closes');
    // PUMA (4, 3, 3.5, 2.5) can't open to 125 degrees at U: it stops where M is 6 units from P (cos U = -11/24)
    const pumaMax = await ev(h, () => { const s0 = __t.bend.s0, f = CH4.frame(scene, { pts: [[-2, -1.5], [2, -1.5], s0.p3, s0.p4], pins: [0, 1], drag: 2 }); f.setAngle(125); const a = f.angle(); f.destroy(); return a; });
    near(pumaMax, Math.acos(-11 / 24) * 180 / Math.PI, 0.01, 'PUMA stops');
    // past the stop and back: the frame stays on its closing (same pose as going straight there; it never crosses)
    const br = await ev(h, () => {
      const s0 = __t.bend.s0, mk = () => CH4.frame(scene, { pts: [[-2, -1.5], [2, -1.5], s0.p3, s0.p4], pins: [0, 1], drag: 2 });
      const area = (q) => q.reduce((t, p, i) => t + p[0] * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * p[1], 0);
      const a = mk(), start = area(a.pts());
      a.setAngle(70); a.setAngle(125); const atStop = a.pts(); a.setAngle(70);
      const back = a.pts(); a.destroy();
      const b = mk(); b.setAngle(70); const fresh = b.pts(); b.destroy();
      return { start, stop: area(atStop), back, fresh, backArea: area(back) };
    });
    for (let i = 0; i < 4; i++) nearPt(br.back[i], br.fresh[i], 1e-6, `vertex ${i} after the stop`);
    assert.ok(Math.sign(br.backArea) === Math.sign(br.start) && Math.sign(br.stop) === Math.sign(br.start), `signed area keeps its sign (${br.start}, ${br.stop}, ${br.backArea})`);
    // a new frame is not on stage until show() (only its invisible hit dot)
    const staged = await ev(h, () => { const f = CH4.frame(scene, { pts: [[0, 0], [2, 0], [1, 1.5]], pins: [0, 1], drag: 2 }); const n = f.mobs.filter((m) => scene.has(m)).length; f.destroy(); return n; });
    assert.equal(staged, 1, 'only the hit dot is on stage before show()');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`proof: rows numbered from start, filled statements keep their numbers (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.proof });
    const s = await ev(h, () => ['a', 'b', 'c', 'd'].map((id) => document.querySelector(`[data-row="${id}"][data-cell="s"]`).textContent));
    assert.ok(s[0].startsWith('5.') && s[1].startsWith('6.') && s[2].startsWith('7.'), s.join(' | '));
    assert.ok(s[3].startsWith('8.') && s[3].includes('AD'), s[3]);
    assert.equal(await ev(h, () => document.querySelectorAll('[data-cell="n"]').length), 0, 'no separate number column');
    assert.equal(await ev(h, () => __t.proof.pr.number('d')), 8);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

for (const mode of ['learn', 'teach']) {
  test(`pick on a phone: small angles each get their own tap, at pointOf and at the hit area's center (phone360, ${mode})`, async () => {
    for (const [beat, key, ids] of [[BEAT.febPick, 'febPick', ['F', 'E', 'B']], [BEAT.ex1Pick, 'ex1Pick', ['CAB', 'DAB', 'C', 'D', 'ABC', 'ABD']]]) {
      const h = await open('phone360', { mode, beat, state: 'asking' });
      const s = await ev(h, () => scene.cam.s);
      assert.ok(s <= 25, `framed small (${s} px per unit)`);
      for (const id of ids) {
        await ev(h, (k) => __t[k].w.setDraft(undefined), key);
        await h.tapWorld(await ev(h, ([k, i]) => __t[k].w.pointOf(i), [key, id]));
        assert.equal(await ev(h, (k) => __t[k].w.draft, key), id, `${key}: a tap at pointOf(${id})`);
        await ev(h, (k) => __t[k].w.setDraft(undefined), key);
        await h.tap(`[data-part="${id}"]`);
        assert.equal(await ev(h, (k) => __t[k].w.draft, key), id, `${key}: a tap at the center of [data-part="${id}"]`);
      }
      if (key === 'ex1Pick') {
        // the shared side is drawn once: abd omits AB, and its AB cannot be picked
        assert.equal(await ev(h, () => scene.has(__t.ex1Pick.abc.side('AB'))), true);
        assert.equal(await ev(h, () => scene.has(__t.ex1Pick.abd.side('AB'))), false, 'an omitted side stays off stage');
        assert.equal(await ev(h, () => __t.ex1Pick.abd.mobs.includes(__t.ex1Pick.abd.side('AB'))), false);
        assert.ok(await ev(h, () => { try { CH4.pick(scene, [{ id: 'x', fig: __t.ex1Pick.abd, part: 'AB' }]); return false; } catch (e) { return /omitted/.test(e.message); } }));
        assert.ok(await ev(h, () => { try { CH4.poly(scene, { A: [0, 0], B: [1, 0], C: [0, 1] }, { omit: ['AX'] }); return false; } catch (e) { return /omit/.test(e.message); } }));
      }
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    }
  });
}

test('teaching mode: hit areas and marks grow with uiScale; the whole fixture replays without errors', async () => {
  const h = await open('laptop125', { mode: 'teach', beat: BEAT.pick1, state: 'asking' });
  assert.equal(await ev(h, () => scene.uiScale), 1.25);
  near(await ev(h, () => document.querySelector('[data-part="AB"]').getBoundingClientRect().height), 35, 1.5, 'band 28 x 1.25');
  await h.tapWorld(await ev(h, () => __t.pick1.w.pointOf('B')));
  assert.equal(await ev(h, () => __t.pick1.w.draft), 'B');
  await h.next();
  await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
  await h.goto(BEAT.end, 'done');
  assert.equal(await ev(h, () => __t.pick1.w.draft), 'B', 'replayed with the saved pick');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
