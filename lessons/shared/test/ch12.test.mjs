// Chapter 12 widgets (src/ch12.js): the pure helpers in Node, then every widget on a fixture lesson with real mouse drags (1093x530)
// and real touch taps and drags (360x740). The fixture is built in a temp folder next to a link to lessons/shared, the way a
// Chapter 12 lesson loads "../shared/src/ch6.js".
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, symlinkSync, copyFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
import { makeDriver } from './widget-helpers.mjs';
import { touchDrag } from './angle-helpers.mjs';

const require = createRequire(import.meta.url);
const CH12 = require('../src/ch12.js');
const close = (a, b, eps = 1e-6, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-6, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };
const S3 = 1.5 * Math.sqrt(3); // 2.598...

// ------------------------------------------------------------ pure helpers
test('norm: the same direction in [0, 360)', () => {
  assert.equal(CH12.norm(-90), 270);
  assert.equal(CH12.norm(370), 10);
  assert.equal(CH12.norm(360), 0);
  assert.equal(CH12.norm(-720), 0);
  assert.equal(CH12.norm(359.5), 359.5);
});

test('arcDeg and minorArc', () => {
  assert.equal(CH12.arcDeg([0, 0], [1, 0], [0, 1]), 90);
  assert.equal(CH12.arcDeg([0, 0], [0, 1], [1, 0]), 270);
  assert.equal(CH12.arcDeg([0, 0], [2, 0], [5, 0]), 0);
  close(CH12.arcDeg([0, 0], [S3, 1.5], [-S3, 1.5]), 120, 1e-9);
  // the plan's rounded coordinates (2.598, 1.5) sit 0.0007 degrees off 30 and 150
  close(CH12.arcDeg([0, 0], [2.598, 1.5], [-2.598, 1.5]), 120, 0.002);
  assert.equal(CH12.minorArc([0, 0], [3, 0], [-3, 0]), 180);
  close(CH12.minorArc([0, 0], [-S3, 1.5], [S3, 1.5]), 120, 1e-9);
  close(CH12.minorArc([0, 0], [-2.598, 1.5], [2.598, 1.5]), 120, 0.002);
  close(CH12.arcDeg(() => [1, 1], [2, 1], () => [1, 2]), 90, 1e-12, 'function points');
});

test('hits: two, one (touching) or none; sorted by t; P on the circle gives t = 0', () => {
  const a = CH12.hits([0, 0], 3, [0.8, -0.5], 120);
  assert.equal(a.length, 2);
  closePt(a[0].p, [1.867, -2.348], 0.001); assert.ok(a[0].t < 0);
  closePt(a[1].p, [-1.100, 2.791], 0.001); assert.ok(a[1].t > 0);
  const b = CH12.hits([0, 0], 3, [0, -4.2], 60);
  assert.equal(b.length, 2);
  closePt(b[0].p, [0.747, -2.905], 0.001); close(b[0].t, 1.495, 0.001);
  closePt(b[1].p, [2.890, 0.805], 0.001); close(b[1].t, 5.780, 0.001);
  close(b[0].t * b[1].t, 8.64, 1e-9, 't1 t2 is the power of P');
  const c = CH12.hits([0, 0], 3, [0, -3], 0);
  assert.equal(c.length, 1); closePt(c[0].p, [0, -3], 1e-12); assert.equal(c[0].t, 0);
  assert.deepEqual(CH12.hits([0, 0], 3, [0, 4.2], 0), []);
  const d = CH12.hits([0, 0], 3, [0, -3], 30);
  assert.equal(d.length, 2);
  assert.deepEqual(d[0].p, [0, -3]); assert.equal(d[0].t, 0);
  closePt(d[1].p, [S3, -1.5], 1e-9); close(d[1].t, 3, 1e-9);
  // a function point and a function heading are read on the call
  assert.equal(CH12.hits(() => [0, 0], 3, () => [0, 0], () => 90).length, 2);
});

test('onCircle: direction, range (wrapping past 0), nearer end, snap', () => {
  const p = CH12.onCircle([0, 0], 3, { snapDeg: 5 });
  closePt(p([2, 1.1]), [S3, 1.5], 1e-9); assert.equal(p.deg([2, 1.1]), 30);
  const w = CH12.onCircle([0, 0], 3.6, { from: 140, to: 400, snapDeg: 5 });
  closePt(w([0, -1]), [0, -3.6], 1e-9); assert.equal(w.deg([0, -1]), 270);
  closePt(w([3, 0.5]), [3.545, 0.625], 0.001); assert.equal(w.deg([3, 0.5]), 370);
  const n = CH12.onCircle([0, 0], 3.6, { from: 140, to: 400 });
  closePt(n([-1, 3]), [-2.758, 2.314], 0.001, 'clamped to 140'); assert.equal(n.deg([-1, 3]), 140);
  const low = CH12.onCircle([0, -3], 2.4, { from: -60, to: 60, snapDeg: 5 });
  closePt(low([2, -1.85]), [2.078, -1.8], 0.001); assert.equal(low.deg([2, -1.85]), 30);
  assert.equal(low.deg([-2, -3.1]), -60, 'outside the range: the nearer end around the circle');
  const C = [1, 1], live = CH12.onCircle(() => C, () => 2);
  closePt(live([5, 1]), [3, 1]);
  C[0] = 2; closePt(live([5, 1]), [4, 1], 1e-12, 'the center is read again');
});

test('onSegment, inDisk, outDisk', () => {
  const s = CH12.onSegment([0, 0], [0, -3.2], { snapT: 1 / 32 });
  closePt(s([0.5, -1.83]), [0, -1.8], 1e-12); assert.equal(s.t([0.5, -1.83]), 0.5625);
  assert.deepEqual(CH12.onSegment([2.4, 0.2], [2.4, 2.9])([9, 9]), [2.4, 2.9]);
  assert.deepEqual(CH12.onSegment([0, 0], [4, 0], { t0: 0.25, t1: 0.5 })([-3, 1]), [1, 0]);
  const d = CH12.inDisk([0, 0], 3, { margin: 0.5 });
  closePt(d([3, 4]), [1.5, 2], 1e-12); assert.deepEqual(d([1, 1]), [1, 1]);
  assert.deepEqual(CH12.inDisk([0, 0], 3, { snap: 0.5 })([1.12, 0.87]), [1, 1]);
  const o = CH12.outDisk([0, 0], 3, { margin: 0.3, box: [-0.6, -4.6, 0.6, -3.35] });
  assert.deepEqual(o([0, 0]), [0, -3.35]); assert.deepEqual(o([2, -6]), [0.6, -4.6]);
  closePt(CH12.outDisk([0, 0], 2, { margin: 0.6, box: [-2.6, -3, 5.2, 3] })([1, 0.5]), [2.326, 1.163], 0.001);
  assert.deepEqual(CH12.outDisk([0, 0], 2, { margin: 0.6 })([0, 0]), [0, -2.6]);
  assert.deepEqual(CH12.outDisk([0, 0], 2)([5, 5]), [5, 5]);
});

test('CH12 never picks yellow, blue, green or red itself', () => {
  const src = readFileSync(join(root, 'src/ch12.js'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  for (const c of ['#ffff00', '#58c4dd', '#83c167', '#fc6255']) assert.ok(!src.toLowerCase().includes(c), `ch12.js uses ${c}`);
});

test('build.mjs loads ch12.js with the shared scripts, after the other widget files', () => {
  const b = readFileSync(join(root, 'build.mjs'), 'utf8');
  for (const list of ['SHARED_SCRIPTS', 'GUIDE_SCRIPTS']) {
    const line = b.split('\n').find((l) => l.startsWith(`const ${list}`));
    assert.ok(line.indexOf("'src/ch12.js'") > line.indexOf("'src/ch7.js'"), `${list} lists ch12.js after ch7.js`);
  }
});

// ------------------------------------------------------------ the fixture, in a browser
const base = mkdtempSync(join(tmpdir(), 'ch12-'));
const fix = join(base, 'fixture-ch12');
let browser;
before(async () => {
  symlinkSync(root, join(base, 'shared'));
  mkdirSync(fix);
  copyFileSync(join(root, 'test/fixture-ch12/lesson.config.json'), join(fix, 'lesson.config.json'));
  symlinkSync(join(root, 'test/fixture-ch12/lesson.js'), join(fix, 'lesson.js'));
  execFileSync('node', [join(root, 'build.mjs'), fix], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); });

const BEAT = { circle: 0, tracks: 1, anim: 2, secants: 3, eqs: 4 };
async function open(vpName, { mode = 'learn', beat = 0, state = 'exploring' } = {}) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(fix, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player && window.LESSON);
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const screenOf = (h, p) => h.ev((q) => scene.cam.toScreen(q), p);
const handleAt = (h, id) => h.center(`[data-handle="${id}"]`);
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * Math.PI / 180), at[1] + r * Math.sin(deg * Math.PI / 180)];
const frames = (h) => h.ev(() => new Promise((res) => { scene.requestRender(); requestAnimationFrame(() => requestAnimationFrame(() => res())); }));
const instant = (h, expr) => h.ev(async (e) => { scene.instant = true; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, expr);
// screen boxes of the visible labels, by text
const labelBoxes = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(
  [...document.querySelectorAll('#labels .lbl')].filter((l) => +getComputedStyle(l).opacity > 0.5).map((l) => { const r = l.getBoundingClientRect(); return { text: l.textContent, box: [r.left, r.top, r.right, r.bottom] }; }))))));
const overlaps = (a, b) => a[0] < b[2] - 0.5 && b[0] < a[2] - 0.5 && a[1] < b[3] - 0.5 && b[1] < a[3] - 0.5;
const quiet = (h) => assert.deepEqual(h.errors.filter((e) => !/favicon/i.test(e)), [], 'no errors or warnings in the console');

for (const vp of ['laptop125', 'phone360']) {
  test(`handle on a circle: drag (${vp === 'phone360' ? 'touch' : 'mouse'}), live arc and radius, key style, keys, tap, rebuild on resize (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.circle });
    assert.equal(await h.ev(() => document.querySelector('[data-handle="A"]').getAttribute('role')), 'slider');
    assert.equal(await h.ev(() => document.querySelector('[data-handle="A"]').getAttribute('aria-label')), 'A');
    assert.equal(await h.ev(() => document.querySelector('[data-handle="A"]').getAttribute('aria-valuetext')), '30 degrees');
    assert.equal(await h.ev(() => Math.round(__t.arc.measure())), 170, 'arc A to B, 30 to 200 counterclockwise');
    assert.ok(await h.locked(), 'Continue waits for a release');
    // drag A to about 118 degrees: it snaps to 120 on the circle
    const from = await handleAt(h, 'A'), to = await screenOf(h, polar([0, 0], 3.4, 118));
    await drag(h, from, to);
    await frames(h);
    assert.equal(await h.ev(() => __t.circ.deg('A')), 120);
    closePt(await h.ev(() => __t.h.p()), polar([0, 0], 3, 120), 1e-9);
    close(await h.ev(() => __t.arc.measure()), 80, 1e-9);
    close(await h.ev(() => __t.seg.len()), 3, 1e-9, 'the radius follows');
    assert.equal(await h.ev(() => __rel.length), 1, 'one release');
    closePt(await h.ev(() => __rel[0].p), polar([0, 0], 3, 120), 1e-9);
    assert.equal(await h.ev(() => document.querySelector('[data-handle="A"]').getAttribute('aria-valuetext')), '120 degrees');
    assert.equal(await h.locked(), false, 'the explore is done');
    // the arc's label shows the measure and sits outside the circle, clear of B's name
    const L = await labelBoxes(h);
    const m = L.find((l) => l.text === '80∘'), B = L.find((l) => l.text === 'B');
    assert.ok(m && B, `labels ${L.map((l) => l.text)}`);
    assert.ok(!overlaps(m.box, B.box), 'the measure is clear of B');
    // a tap on the handle is a release that does not move it
    await h.tapAt(...(await handleAt(h, 'A')));
    assert.equal(await h.ev(() => __rel.length), 2);
    assert.equal(await h.ev(() => __t.circ.deg('A')), 120, 'a tap leaves A where it was');
    if (!h.touch) {
      // grab and release in the key style: the dot goes down while held and springs back
      const c = await handleAt(h, 'A');
      await h.page.mouse.move(...c); await h.page.mouse.down();
      assert.ok(await h.ev(() => __t.h.mobs[1].el.classList.contains('key-down')), 'held: key-down');
      await h.page.mouse.up();
      assert.ok(await h.ev(() => __t.h.mobs[1].el.classList.contains('key-spring')), 'let go: key-spring');
      // arrow keys: one snap step (5 degrees) along the circle; Shift x5; letting go of the key is a release
      const n0 = await h.ev(() => __rel.length);
      await h.page.focus('[data-handle="A"]');
      await h.page.keyboard.press('ArrowRight');
      assert.equal(await h.ev(() => __t.circ.deg('A')), 125);
      await h.page.keyboard.down('Shift'); await h.page.keyboard.press('ArrowLeft'); await h.page.keyboard.up('Shift');
      assert.equal(await h.ev(() => __t.circ.deg('A')), 100);
      assert.equal(await h.ev(() => __rel.length), n0 + 2, 'each key let go is one release');
    }
    // resize: the player replays the beat instantly; the lesson restores the point from ctx.store
    const want = await h.ev(() => __t.circ.deg('A'));
    const n = await h.ev(() => player.rebuilds);
    const v = VIEWPORTS[vp];
    await h.page.setViewportSize({ width: v.width - 40, height: v.height - 20 });
    await h.page.waitForFunction((k) => player.rebuilds > k && document.body.dataset.mode === 'exploring', n, { timeout: 20000 });
    await frames(h);
    assert.equal(await h.ev(() => __t.circ.deg('A')), want, 'the same point after the rebuild');
    close(await h.ev(() => __t.arc.measure()), CH12.norm(200 - want), 1e-9);
    assert.equal(await h.ev(() => document.querySelectorAll('[data-handle="A"]').length), 1, 'one handle after the rebuild');
    // the handle carries the name A: a short arc's measure keeps off it as well as off B
    for (const deg of [190, 185, 180]) {
      await h.ev((d) => __t.h.setDraft([3 * Math.cos(d * Math.PI / 180), 3 * Math.sin(d * Math.PI / 180)]), deg);
      await frames(h);
      const LB = await labelBoxes(h), want = `${200 - deg}∘`;
      const mm = LB.find((l) => l.text === want), A = LB.find((l) => l.text === 'A'), B2 = LB.find((l) => l.text === 'B');
      assert.ok(mm && A && B2, `labels ${LB.map((l) => l.text)}`);
      assert.ok(!overlaps(mm.box, A.box), `${want} is clear of the handle's A`);
      assert.ok(!overlaps(mm.box, B2.box), `${want} is clear of B`);
    }
    quiet(h);
    await h.ctx.close();
  });

  test(`handles on a segment, inside and outside a disk, and free with bounds and snap (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.tracks });
    // S: along the segment from (0, 0) to (0, -3.2) in steps of t = 1/32
    await drag(h, await handleAt(h, 'S'), await screenOf(h, [1.2, -1.83]));
    const S = await h.ev(() => __t.segS.draft());
    closePt(S.p, [0, -1.8], 1e-9); close(S.value, 1.8, 1e-9);
    // D: dragged far outside its disk stays 0.3 inside the edge, toward the pointer
    await drag(h, await handleAt(h, 'D'), await screenOf(h, [6.5, 0]));
    const D = await h.ev(() => __t.inD.p());
    closePt(D, [5.2, 0], 0.05, 'D on the inner edge'); close(Math.hypot(D[0] - 4, D[1]), 1.2, 1e-9);
    // X: dragged into the disk is pushed out to 1.8 from the center
    await drag(h, await handleAt(h, 'X'), await screenOf(h, [4, -0.4]));
    const X = await h.ev(() => __t.outD.p());
    close(Math.hypot(X[0] - 4, X[1]), 1.8, 1e-9, 'X on the outer edge');
    // F: free, in its box, on a half-unit grid
    await drag(h, await handleAt(h, 'F'), await screenOf(h, [3, 3]));
    assert.deepEqual(await h.ev(() => __t.free.p()), [-0.5, 2.5]);
    assert.deepEqual(await h.ev(() => __rel.map((r) => r.id)), ['S', 'D', 'X', 'F']);
    // setDraft: projected, one change, no release; lock and unlock
    const evs = await h.ev(() => { const out = []; __t.segS.on('change', (e) => out.push(e)); __t.segS.setDraft([3, -9]); return { out, rel: __rel.length }; });
    assert.equal(evs.out.length, 1); assert.deepEqual(evs.out[0].p, [0, -3.2]); assert.equal(evs.rel, 4);
    await h.ev(() => __t.segS.lock());
    assert.equal(await h.ev(() => document.querySelector('[data-handle="S"]').getAttribute('tabindex')), '-1');
    assert.equal(await h.ev(() => __t.segS.locked), true);
    await h.ev(() => __t.segS.unlock());
    await drag(h, await handleAt(h, 'S'), await screenOf(h, [0, -0.4]));
    closePt(await h.ev(() => __t.segS.p()), [0, -0.4], 1e-9, 'unlocked: it moves again');
    quiet(h);
    await h.ctx.close();
  });

  test(`circle motion, arcs, names and handle.moveTo land exactly in instant mode (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.anim, state: 'done' });
    const st = await h.ev(() => ({ c: __t.circ.c(), r: __t.circ.r(), P: __t.circ.deg('P'), Q: __t.circ.deg('Q'), major: __t.major.measure(), minor: __t.minor.measure(), cw: __t.cw.measure(), M: __t.h.p() }));
    assert.deepEqual(st.c, [0.5, -0.5]); assert.equal(st.r, 3);
    close(st.P, 330, 1e-9); close(st.Q, 90, 1e-9);
    close(st.major, 240, 1e-9, 'P to Q through R (200)'); close(st.minor, 5, 1e-9); close(st.cw, 240, 1e-9, 'P to Q clockwise');
    // M rides the circle's lower half: (3, -2.5) is 300 degrees about the new center
    closePt(st.M, polar([0.5, -0.5], 3, CH12.norm(Math.atan2(-2, 2.5) * 180 / Math.PI)), 1e-9);
    // names sit outside the circle and the two arc labels stay clear of each other and of the names
    const L = await labelBoxes(h);
    const texts = L.map((l) => l.text);
    for (const t of ['H', 'P', 'Q', 'R', 'S', '240∘', '5∘']) assert.ok(texts.includes(t), `${t} shown (${texts})`);
    const arcs = L.filter((l) => l.text.endsWith('∘')), names = L.filter((l) => ['H', 'P', 'Q', 'R', 'S'].includes(l.text));
    for (const a of arcs) for (const n of names) assert.ok(!overlaps(a.box, n.box), `${a.text} overlaps ${n.text}`);
    for (const n of names.filter((x) => x.text !== 'H')) {
      const cx = (n.box[0] + n.box[2]) / 2, cy = (n.box[1] + n.box[3]) / 2;
      const w = await h.ev((q) => scene.cam.toWorld(q), [cx, cy]);
      assert.ok(Math.hypot(w[0] - 0.5, w[1] + 0.5) > 3.1, `${n.text} sits outside the circle`);
    }
    // instant replays of every Anim, never played: each lands on its final state
    await instant(h, '__t.circ.to({ c: [0, 0], r: 2 })');
    assert.deepEqual(await h.ev(() => [__t.circ.c(), __t.circ.r()]), [[0, 0], 2]);
    close(await h.ev(() => __t.circ.deg('P')), 330, 1e-9, 'P keeps its degrees');
    await instant(h, '__t.circ.moveTo("Q", 10, { dir: "ccw" })');
    close(await h.ev(() => __t.circ.deg('Q')), 10, 1e-9);
    await instant(h, '__t.h.moveTo([-5, 0])');
    closePt(await h.ev(() => __t.h.p()), [-2, 0], 1e-9, 'projected onto the half circle (180)');
    await h.ev(() => { __t.circ.follow('S', __t.h.p); });
    await frames(h);
    closePt(await h.ev(() => __t.circ.pt('S')()), [-2, 0], 1e-9, 'S follows the handle');
    await h.ev(() => { __t.circ.follow('S', null); __t.h.setDraft([0, -5]); });
    closePt(await h.ev(() => __t.circ.pt('S')()), [-2, 0], 1e-9, 'frozen where it was');
    // on a full circle a scripted move goes the short way round (350 to 10 passes 0), or the way dir says
    const way = await h.ev(() => {
      const c = CH12.circle(scene, { r: 2 }), at = (d) => CH12.onCircle([0, 0], 2).at(d);
      const w = CH12.handle(scene, at(350), { id: 'W', project: CH12.onCircle(c.c, c.r) });
      const deg = () => Math.round(CH12.norm(Math.atan2(w.p()[1], w.p()[0]) * 180 / Math.PI) * 1e6) / 1e6;
      const out = {};
      for (const dir of ['short', 'ccw', 'cw']) {
        w.setDraft(at(350));
        const a = w.moveTo(at(10), dir === 'short' ? {} : { dir });
        a.begin(scene); a.update(0.5); out[dir] = deg(); a.finish(); out[dir + 'End'] = deg();
      }
      w.destroy();
      return out;
    });
    assert.deepEqual(way, { short: 0, shortEnd: 10, ccw: 0, ccwEnd: 10, cw: 180, cwEnd: 10 });
    await instant(h, '__t.minor.recolor("#888888")');
    assert.equal(await h.ev(() => __t.minor.path.style.stroke), '#888888');
    await instant(h, '__t.circ.hide()');
    assert.equal(await h.ev(() => __t.circ.mobs.filter((m) => m.scene).length), 0, 'hide takes every part away');
    await instant(h, '__t.circ.show()');
    assert.ok(await h.ev(() => __t.circ.mobs[0].scene && __t.circ.mobs[0].partial[1] === 1), 'shown again, fully drawn');
    // a hide made before anything is on stage still removes what is there when it runs
    await h.ev(() => { const c2 = CH12.circle(scene, { r: 1, c: [3, 3] }); window.__c2 = c2; window.__h2 = c2.hide(); });
    await instant(h, '__c2.show()');
    await instant(h, '__h2');
    assert.equal(await h.ev(() => __c2.mobs.filter((m) => m.scene).length), 0);
    // teaching mode scales the handle with uiScale
    quiet(h);
    await h.ctx.close();
    const t = await open(vp, { beat: BEAT.anim, state: 'done', mode: 'teach' });
    const ui = await t.ev(() => scene.uiScale);
    assert.equal(ui, 1.25);
    assert.equal(await t.ev(() => +__t.h.mobs[1].el.getAttribute('r')), 10, 'dot 8 px x 1.25');
    assert.equal(await t.ev(() => +document.querySelector('[data-handle="M"]').getAttribute('r')), 27.5, 'hit area 22 px x 1.25');
    quiet(t);
    await t.ctx.close();
  });

  test(`secants: drag P, chords stay live, the products agree, outside with a rename (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.secants });
    const prod = () => h.ev(() => [__t.sec.len('A') * __t.sec.len('B'), __t.sec.len('C') * __t.sec.len('D')]);
    let [ab, cd] = await prod();
    close(ab, 9 - 0.89, 1e-9, 'PA PB = r^2 - OP^2'); close(cd, ab, 1e-9);
    assert.equal(await h.ev(() => __t.sec.inside()), true);
    assert.equal(await h.ev(() => __t.sec.count(0)), 2);
    close(await h.ev(() => __t.sec.angle()), 100, 1e-9, 'rays at 120 and 20');
    await drag(h, await handleAt(h, 'P'), await screenOf(h, [-1, 1.2]));
    await frames(h);
    const P = await h.ev(() => __t.h.p());
    [ab, cd] = await prod();
    close(ab, 9 - (P[0] ** 2 + P[1] ** 2), 1e-9); close(cd, ab, 1e-9);
    closePt(await h.ev(() => __t.pieces[0].ends()[1]), await h.ev(() => __t.circ.pt('A')()), 1e-12, 'piece PA follows A');
    close(await h.ev(() => __t.pieces[1].len()), await h.ev(() => __t.sec.len('B')), 1e-12);
    // P can't leave its disk by dragging
    await drag(h, await handleAt(h, 'P'), await screenOf(h, [0, -4.8]));
    const P2 = await h.ev(() => __t.h.p());
    close(Math.hypot(P2[0], P2[1]), 2.6, 1e-9);
    assert.equal(await h.ev(() => __rel.length), 2);
    // outside: P follows a scripted path (instant), line 1 turns to miss, names swap on line 0
    await h.ev(() => { __t.h.lock(); __t.sec.setP([0, -4.2]); __t.sec.setHeading(0, 60); });
    await frames(h);
    assert.equal(await h.ev(() => __t.sec.inside()), false);
    const before = await h.ev(() => [__t.circ.pt('A')(), __t.circ.pt('B')()]);
    await h.ev(() => __t.sec.rename(0, ['B', 'A']));
    await frames(h);
    closePt(await h.ev(() => __t.circ.pt('B')()), before[0], 1e-12, 'B is now the far crossing');
    closePt(await h.ev(() => __t.circ.pt('A')()), before[1], 1e-12, 'A the near one');
    close(await h.ev(() => __t.sec.len('A') * __t.sec.len('B')), 8.64, 1e-9, 'secant segments: 4.2^2 - 9');
    close(await h.ev(() => __t.sec.len('A')), 1.495, 0.001);
    await instant(h, '__t.sec.turnTo(1, 180)');
    assert.equal(await h.ev(() => __t.sec.count(1)), 0, 'line 1 misses');
    assert.ok(await h.ev(() => Number.isNaN(__t.sec.len('C')) && Number.isNaN(__t.sec.len('D'))));
    assert.ok(await h.ev(() => Number.isNaN(__t.sec.angle())));
    const hidden = await h.ev(() => new Promise((res) => requestAnimationFrame(() => res(['C', 'D'].map((n) => __t.circ._entry(n).label.el.style.opacity)))));
    assert.deepEqual(hidden, ['0', '0'], 'the names of a missing line are hidden');
    assert.equal(await h.ev(() => __t.pieces[2].line.el.getAttribute('opacity')), '0', 'and its pieces');
    // touching: from P = (0, -3) on the circle, heading 0 is the tangent; only the ahead name shows
    await h.ev(() => { __t.sec.setP([0, -3]); __t.sec.setHeading(1, 0); });
    assert.equal(await h.ev(() => __t.sec.count(1)), 1);
    assert.deepEqual(await h.ev(() => [__t.circ.visible('C'), __t.circ.visible('D')]), [true, false]);
    closePt(await h.ev(() => __t.circ.pt('C')()), [0, -3], 1e-12);
    await instant(h, '__t.sec.moveTo([0.5, 0.5], { runTime: 0.5 })');
    closePt(await h.ev(() => __t.sec.pt('P')()), [0.5, 0.5], 1e-12);
    await instant(h, '__t.sec.hide()');
    assert.equal(await h.ev(() => __t.sec.mobs.filter((m) => m.scene).length), 0);
    await instant(h, '__t.sec.show()');
    assert.ok(await h.ev(() => __t.sec.mobs.filter((m) => m.scene).length > 6));
    // names move between lines: inside [A, D] and [B, C]; outside rename(0, ['A', 'C']) then rename(1, ['B', 'D'])
    const out = await h.ev(() => {
      const c = CH12.circle(scene, { r: 3 });
      const s = CH12.secants(scene, c, { P: [0.8, -0.5], lines: [{ h: 120, names: ['A', 'D'] }, { h: 60, names: ['B', 'C'] }] });
      s.moveTo([0, -4.2]).finish();
      s.rename(0, ['A', 'C']);
      const mid = { C: c.pt('C')(), D: c.pt('D')() };
      s.rename(1, ['B', 'D']);
      // a name another point of the circle holds is refused, and nothing changes
      c.add('Z', 30);
      let refused = '';
      try { s.rename(0, ['Z', 'B']); } catch (e) { refused = e.message; }
      const ids = [...'ABCDZ'].filter((n) => c.has(n)).join('');
      return { mid, C: c.pt('C')(), D: c.pt('D')(), A: c.pt('A')(), BA: c.arc('B', 'A').measure(), CD: c.arc('C', 'D').measure(), refused, ids };
    });
    closePt(out.mid.C, [-0.747, -2.905], 0.001, 'C after the first rename'); closePt(out.mid.D, [0.747, -2.905], 0.001, 'D moved to line 1');
    closePt(out.C, [-0.747, -2.905], 0.001, 'C'); closePt(out.D, [0.747, -2.905], 0.001, 'D');
    closePt(out.A, [-2.890, 0.805], 0.001, 'A');
    close(out.BA, 148.85, 0.05, 'arc BA'); close(out.CD, 28.85, 0.05, 'arc CD');
    assert.match(out.refused, /Z/); assert.equal(out.ids, 'ABCDZ', 'a refused rename leaves every name in place');
    // with center: false the id O is free for an outside point; while the center is marked it stays the center's
    const o = await h.ev(() => {
      const c = CH12.circle(scene, { r: 3, center: false });
      const before = c.pt('O')();
      c.add('O', [-4.219, 0]); c.add('A', 90);
      const s = c.seg('O', 'A');
      const marked = CH12.circle(scene, { r: 3 }), named = CH12.circle(scene, { r: 3, center: 'H' });
      const refuse = (k) => { try { k.add('O', [5, 0]); return ''; } catch (e) { return e.message; } };
      return { before, O: c.pt('O')(), ends: s.ends(), has: c.has('O'), marked: refuse(marked), named: refuse(named), H: named.pt('H')() };
    });
    assert.deepEqual(o.before, [0, 0], 'O is the center until a point takes the id');
    assert.deepEqual(o.O, [-4.219, 0]); assert.deepEqual(o.ends[0], [-4.219, 0]); closePt(o.ends[1], [0, 3], 1e-9);
    assert.equal(o.has, true);
    assert.match(o.marked, /center/); assert.match(o.named, /center/); assert.deepEqual(o.H, [0, 0]);
    quiet(h);
    await h.ctx.close();
  });

  test(`eqs: add, note, replace with an extra, append, merge, narrow overflow, tint; instant replays leave nothing behind (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.eqs, state: 'done' });
    const narrow = vp === 'phone360';
    const rows = await h.ev(() => __t.Q.rows());
    assert.deepEqual(rows, ['sum', 'src', 'z0', 'z1', 'z2', 'z3']);
    assert.ok(await h.ev(() => __t.Q.line('sum').content.includes('36')));
    assert.ok(await h.ev(() => __t.Q.line('src').content.includes('OL')), 'the note stays (an extra is untouched)');
    assert.equal(await h.ev(() => document.querySelectorAll('#labels .morph').length), 0, 'no moving glyphs left');
    const shown = (await labelBoxes(h)).map((l) => l.text);
    assert.equal(shown.filter((t) => t.startsWith('z')).length, 4);
    assert.equal(shown.some((t) => t.includes('36')), !narrow, narrow ? 'older lines fade off the top on a phone' : 'all lines stay beside the figure');
    // the tint colors x in the lines
    assert.ok(await h.ev(() => __t.Q.line('sum').content.includes('\\textcolor{#5cd0b3}{x}')), 'x is tinted in the TeX');
    if (!narrow) {
      const xColor = await h.ev(() => { const l = __t.Q.line('sum'); const sp = [...l.el.querySelectorAll('.katex-html *')].find((e) => !e.children.length && e.textContent === 'x'); return sp && getComputedStyle(sp).color; });
      assert.equal(xColor, 'rgb(92, 208, 179)', 'and drawn teal');
    }
    // the inset is beside the figure on a laptop and above it on a phone
    const ins = await h.ev(() => __t.Q.inset());
    assert.ok(narrow ? ins.top > 0 : ins.right > 0, JSON.stringify(ins));
    assert.equal(await h.ev(() => __t.Q.region()), null);
    // replace, append and merge, never played (instant): only the new line on stage
    await instant(h, '__t.Q.replace("z3", "z_3 = 4")');
    await instant(h, '__t.Q.append("z3", "+ 1")');
    assert.equal(await h.ev(() => __t.Q.line('z3').content), 'z_3 = 4 + 1');
    await instant(h, '__t.Q.merge(["z2", "z3"], "z = 7", { id: "zz" })');
    assert.deepEqual(await h.ev(() => __t.Q.rows().slice(-3)), ['z0', 'z1', 'zz']);
    const texts = (await labelBoxes(h)).map((l) => l.text);
    assert.equal(texts.filter((t) => /^z3|^z2/.test(t.replace(/\s/g, ''))).length, 0, `no leftovers: ${texts}`);
    await instant(h, '__t.Q.remove("zz")');
    assert.deepEqual(await h.ev(() => __t.Q.rows().slice(-1)), ['z1']);
    await instant(h, '__t.Q.clear()');
    assert.deepEqual(await h.ev(() => __t.Q.rows()), []);
    assert.equal(await h.ev(() => __t.Q.mobs.length), 0);
    // played for real: append writes only the new glyphs
    await h.ev(async () => { const a = __t.Q.add('w = 2', { id: 'w' }); await scene.play(a.anim); });
    await h.ev(async () => { await scene.play(__t.Q.append('w', '\\cdot 3')); });
    assert.equal(await h.ev(() => __t.Q.line('w').content), 'w = 2 \\cdot 3');
    quiet(h);
    await h.ctx.close();
  });
}
