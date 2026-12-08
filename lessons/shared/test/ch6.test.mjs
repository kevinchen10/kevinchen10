// Chapter 6 widgets (src/ch6.js): the pure helpers in Node, then every widget on a fixture lesson with real mouse drags (1093x530)
// and real touch taps and drags (360x740). The fixture is built in a temp folder next to a link to lessons/shared, the way a
// Chapter 6 lesson loads "../shared/src/ch6.js".
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, mkdirSync, symlinkSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
import { makeDriver } from './widget-helpers.mjs';
import { touchDrag } from './angle-helpers.mjs';

const require = createRequire(import.meta.url);
const CH6 = require('../src/ch6.js');
const close = (a, b, eps = 1e-6, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-6, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };

// ------------------------------------------------------------ pure helpers
test('meet: two crossing lines meet at one point; parallel lines give null', () => {
  closePt(CH6.meet([0, 0], [1, 0], [0, 1], [1, 2]), [-1, 0]);
  closePt(CH6.meet([0, 0], [2, 2], [0, 4], [4, 0]), [2, 2]);
  // the supposed meeting of the corresponding-angles proof: line 2 at 30 degrees through B meets line 1 (y = 1.6)
  const B = [-0.746, -1.6], h = 30 * Math.PI / 180;
  closePt(CH6.meet([0.746, 1.6], [1.746, 1.6], B, [B[0] + Math.cos(h), B[1] + Math.sin(h)]), [4.797, 1.6], 1e-3);
  assert.equal(CH6.meet([0, 0], [1, 0], [0, 1], [5, 1]), null);
  assert.equal(CH6.meet([0, 0], [1, 1], [3, 0], [5, 2]), null);
});

test('foot and dist: S (0.8, 3) to the line y = 0', () => {
  closePt(CH6.foot([0.8, 3], [-7, 0], [7, 0]), [0.8, 0]);
  close(CH6.dist([0.8, 3], [-7, 0], [7, 0]), 3);
  close(CH6.dist([0.8, 3], [7, 0], [-7, 0]), 3, 1e-9, 'either order');
  closePt(CH6.foot([0, 2], [0, 0], [2, 2]), [1, 1]);
});

test('circleLine: none, one (tangent) and two points, in order along p->q; the SSA landing spots', () => {
  assert.deepEqual(CH6.circleLine([0, 3], 1, [-5, 0], [5, 0]), []);
  const one = CH6.circleLine([0, 1], 1, [-5, 0], [5, 0]);
  assert.equal(one.length, 1); closePt(one[0], [0, 0]);
  const two = CH6.circleLine([0, 0], 2, [-5, 0], [5, 0]);
  closePt(two[0], [-2, 0]); closePt(two[1], [2, 0]);
  const back = CH6.circleLine([0, 0], 2, [5, 0], [-5, 0]);
  closePt(back[0], [2, 0], 1e-9, 'reversed order'); closePt(back[1], [-2, 0]);
  const h = 35 * Math.PI / 180, spots = CH6.circleLine([5, 0], 3.4, [0, 0], [Math.cos(h), Math.sin(h)]);
  assert.equal(spots.length, 2);
  closePt(spots[0], [1.859, 1.302], 0.001, 'C1'); closePt(spots[1], [4.851, 3.397], 0.001, 'C2');
});

test('circles: the perpendicular constructions, the point left of c1->c2 first', () => {
  // on the line: arcs of radius 3.2 from A (-2, 0) and B (2, 0)
  const on = CH6.circles([-2, 0], 3.2, [2, 0], 3.2);
  closePt(on[0], [0, 2.498], 0.001); closePt(on[1], [0, -2.498], 0.001);
  // off the line: the first arc around P (0.5, 2.5), radius 3.2, meets y = 0 at A and B; arcs of 2.8 from them cross below at C
  const [A, B] = CH6.circleLine([0.5, 2.5], 3.2, [-6, 0], [6, 0]);
  closePt(A, [-1.497, 0], 0.001); closePt(B, [2.497, 0], 0.001);
  const off = CH6.circles(A, 2.8, B, 2.8);
  closePt(off[1], [0.5, -1.962], 0.001, 'C below');
  closePt(off[0], [0.5, 1.962], 0.001);
  assert.deepEqual(CH6.circles([0, 0], 1, [5, 0], 1), [], 'too far apart');
  assert.deepEqual(CH6.circles([0, 0], 5, [1, 0], 1), [], 'one inside the other');
  const t = CH6.circles([0, 0], 1, [2, 0], 1);
  assert.equal(t.length, 1); closePt(t[0], [1, 0]);
});

test('angles3: the sum is 180; the confession triangle is 40.6, 60.6, 78.8', () => {
  const m = CH6.angles3([-3, 0], [3, 0], [1.046, 3.468]);
  close(m.A, 40.6, 0.05); close(m.B, 60.6, 0.05); close(m.C, 78.8, 0.05);
  assert.deepEqual([m.A, m.B, m.C].map(Math.round), [41, 61, 79]);
  close(m.A + m.B + m.C, 180, 1e-9);
  const r = CH6.angles3([0, 0], [4, 0], [0, 3]);
  close(r.A, 90, 1e-9); close(r.A + r.B + r.C, 180, 1e-9);
});

test('crossAngles: t = 65 with h1 = 0, h2 = 10; the pairs of parallel lines', () => {
  const d = CH6.crossAngles(65, 0, 10);
  assert.equal(d[2], 65); assert.equal(d[6], 55);
  assert.equal(d[3], 65); assert.equal(d[1], 115); assert.equal(d[4], 115);
  assert.equal(d[7], 55); assert.equal(d[5], 125); assert.equal(d[8], 125);
  for (const [t, h] of [[65, 0], [65, 10], [100, -20], [30, 25]]) {
    const p = CH6.crossAngles(t, h, h);
    for (const [a, b] of [[1, 5], [2, 6], [3, 7], [4, 8]]) close(p[a], p[b], 1e-9, `corresponding ${a}-${b}`);
    for (const [a, b] of [[3, 6], [4, 5]]) close(p[a], p[b], 1e-9, `alternate interior ${a}-${b}`);
    for (const [a, b] of [[3, 5], [4, 6]]) close(p[a] + p[b], 180, 1e-9, `same-side interior ${a}-${b}`);
    close(p[1] + p[2], 180, 1e-9, 'a linear pair');
  }
  // the turning line of the proof: angle 6 is 65 - h2
  for (const h2 of [-30, -10, 0, 10, 30]) close(CH6.crossAngles(65, 0, h2)[6], 65 - h2, 1e-9);
  // a transversal less steep than the line: the angles stay in (0, 180)
  const s = CH6.crossAngles(20, 30, 30);
  close(s[2], 170, 1e-9); close(s[1], 10, 1e-9);
});

test('fmt: thousands separators and up to three decimals', () => {
  assert.equal(CH6.fmt(114591.6), '114,591.6');
  assert.equal(CH6.fmt(18), '18');
  assert.equal(CH6.fmt(-2.5), '−2.5');
});

// ------------------------------------------------------------ the fixture, in a browser
const base = mkdtempSync(join(tmpdir(), 'ch6-'));
const fix = join(base, 'fixture-ch6');
let browser;
before(async () => {
  symlinkSync(root, join(base, 'shared'));
  mkdirSync(fix);
  copyFileSync(join(root, 'test/fixture-ch6/lesson.config.json'), join(fix, 'lesson.config.json'));
  symlinkSync(join(root, 'test/fixture-ch6/lesson.js'), join(fix, 'lesson.js'));
  execFileSync('node', [join(root, 'build.mjs'), fix], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); });

const BEAT = { pick: 0, turn: 1, compass: 2, slider: 3, triangle: 4, card: 5, lines: 6, meetTilt: 7 };
const GOLD = '#f0ac5f', MUTED = '#888888', GUESS = '#ffff00', TRUTH = '#58c4dd';
async function open(vpName, { mode = 'learn', beat = 0, state = 'asking' } = {}) {
  const vp = VIEWPORTS[vpName];
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(fix, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player && window.LESSON);
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
// a real drag: mouse on a laptop, touch on a phone (screen px)
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const screenOf = (h, p) => h.ev((q) => scene.cam.toScreen(q), p);
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * Math.PI / 180), at[1] + r * Math.sin(deg * Math.PI / 180)];
// labels shown on screen now (two frames after the last change)
const shownText = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res(
  [...document.querySelectorAll('#labels .lbl')].filter((l) => +getComputedStyle(l).opacity > 0.5).map((l) => l.textContent))))));
const waitMode = (h, m) => h.page.waitForFunction((x) => document.body.dataset.mode === x, m, { timeout: 20000 });
// the meeting mark's words (screen box, rows) beside a crossing: its screen point, its name label's box and the screen segments of the lines
const meetLayout = (h, vertex, vertexName) => h.ev(([vk, vn]) => new Promise((res) => { scene.requestRender(); requestAnimationFrame(() => requestAnimationFrame(() => {
  const X = __t.X, el = __t.mm.mobs[4].el, r = el.getBoundingClientRect();
  const lab = [...document.querySelectorAll('#labels .lbl')].find((l) => l.textContent === vn && +getComputedStyle(l).opacity > 0.5);
  const nb = lab ? lab.getBoundingClientRect() : null;
  res({ words: [r.left, r.top, r.right, r.bottom], text: el.textContent, two: __t.mm.mobs[4].content.includes('aligned'), opacity: +getComputedStyle(el).opacity,
    V: scene.cam.toScreen(X.state()[vk]), name: nb && [nb.left, nb.top, nb.right, nb.bottom],
    segs: ['l1', 'l2', 't'].map((id) => X.lines[id].ends().map((p) => scene.cam.toScreen(p))) });
})); }), [vertex, vertexName]);
const overlaps = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
// does segment pq pass through the box (shrunk by 1 px)?
const segHitsBox = ([p, q], b) => {
  const [x0, y0, x1, y1] = [b[0] + 1, b[1] + 1, b[2] - 1, b[3] - 1];
  let t0 = 0, t1 = 1;
  const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [pp, qq] of [[-dx, p[0] - x0], [dx, x1 - p[0]], [-dy, p[1] - y0], [dy, y1 - p[1]]]) {
    if (pp === 0) { if (qq < 0) return false; continue; }
    const r = qq / pp;
    if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
    if (t0 > t1) return false;
  }
  return true;
};
const assertWordsClear = (L, msg, lines = ['l1', 'l2', 't']) => {
  const w = L.words;
  assert.ok(L.opacity > 0.5, `${msg}: the words are shown`);
  assert.ok(!(w[0] < L.V[0] && L.V[0] < w[2]), `${msg}: the words ${w.map(Math.round)} span the crossing's x ${Math.round(L.V[0])}`);
  if (L.name) assert.ok(!overlaps(w, L.name), `${msg}: the words ${w.map(Math.round)} overlap the crossing's name ${L.name.map(Math.round)}`);
  ['l1', 'l2', 't'].forEach((id, i) => { if (lines.includes(id)) assert.ok(!segHitsBox(L.segs[i], w), `${msg}: line ${id} runs through the words ${w.map(Math.round)}`); });
};
const instant = (h, expr) => h.ev(async (e) => { scene.instant = true; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, expr);

for (const vp of ['laptop125', 'phone360']) {
  test(`cross.pick: tap an angle, change it, reveal a right pick; rebuild on resize (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.pick });
    for (const n of [5, 6, 7, 8]) {
      assert.equal(await h.ev((k) => document.querySelector(`[data-angle="${k}"]`).getAttribute('role'), n), 'button');
      assert.equal(await h.ev((k) => document.querySelector(`[data-angle="${k}"]`).getAttribute('aria-label'), n), `angle ${n}`);
    }
    assert.equal(await h.ev(() => document.querySelectorAll('[data-angle="1"]').length), 0, 'only the asked angles are tappable');
    assert.ok(await h.locked(), 'Continue waits for a pick');
    await h.tap('[data-angle="6"]');
    assert.equal(await h.ev(() => __t.w.draft), 6);
    assert.equal(await h.ev(() => __t.X.angle(6).style.stroke), GUESS);
    await h.tap('[data-angle="7"]');
    assert.equal(await h.ev(() => __t.w.draft), 7);
    assert.equal(await h.ev(() => __t.X.angle(6).style.stroke), MUTED, 'the earlier pick goes back to gray');
    assert.equal(await h.ev(() => __t.X.angle(7).style.stroke), GUESS);
    assert.equal(await h.ev(() => document.querySelector('[data-angle="7"]').getAttribute('aria-pressed')), 'true');
    assert.equal(await h.locked(), false);
    await h.next();
    await waitMode(h, 'done');
    assert.equal(await h.ev(() => __t.w.judge()), 'right');
    assert.equal(await h.ev(() => __t.X.angle(7).style.stroke), TRUTH, 'the right arc turns blue');
    assert.ok(await h.strokeCount('#83c167') >= 1, 'a check mark');
    assert.ok(await h.strokeCount(GUESS) >= 1, 'the right pick stays yellow beside the blue');
    assert.equal(await h.strokeCount('#fc6255'), 0);
    assert.equal(await h.ev(() => document.querySelector('[data-angle="7"]').getAttribute('tabindex')), '-1', 'locked after the answer');
    // the player replays the beat instantly on resize: the same picture comes back
    const vpS = VIEWPORTS[vp];
    await h.page.setViewportSize({ width: vpS.width + 40, height: vpS.height + 20 });
    await h.page.waitForFunction(() => player.rebuilds >= 1 && document.body.dataset.mode === 'done', null, { timeout: 20000 });
    await h.page.waitForTimeout(300);
    assert.equal(await h.ev(() => __t.X.angle(7).style.stroke), TRUTH);
    assert.ok(await h.strokeCount('#83c167') >= 1, 'the check mark is rebuilt');
    assert.equal(await h.ev(() => __t.w.locked), true);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`cross.pick: a wrong pick stays yellow and gets a cross with markWrong (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.pick });
    await h.tap('[data-angle="5"]');
    await h.next();
    await waitMode(h, 'done');
    assert.equal(await h.ev(() => __t.w.judge()), 'wrong');
    assert.equal(await h.ev(() => __t.X.angle(5).style.stroke), GUESS);
    assert.equal(await h.ev(() => __t.X.angle(7).style.stroke), TRUTH);
    assert.ok(await h.strokeCount('#fc6255') >= 1, 'a cross beside the wrong pick');
    assert.equal(await h.strokeCount('#83c167'), 0);
    // every number label sits inside the viewport
    const boxes = await h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +getComputedStyle(l).opacity > 0.5).map((l) => { const r = l.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }));
    for (const b of boxes) assert.ok(b[0] >= -1 && b[1] >= -1 && b[2] <= h.vp.width + 1 && b[3] <= h.vp.height + 1, `label inside the screen ${b}`);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`cross.turn and meetMark: drag the handle, clamp, keys, the meeting point (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.turn, state: 'exploring' });
    const B = [-0.746, -1.6];
    assert.equal(await h.ev(() => document.querySelector('[data-turn="l2"]').getAttribute('role')), 'slider');
    assert.ok(await h.locked());
    assert.ok((await shownText(h)).includes('never meet'), 'parallel at the start');
    // the handle sits on line 2, 6 units from B, or a little less where the line's drawn end is nearer
    const at0 = await h.center('[data-turn="l2"]'), w0 = await h.ev((q) => scene.cam.toWorld(q), at0), s0 = await h.ev(() => scene.cam.s);
    close(w0[1], -1.6, 1.5 / s0, 'on the line');
    assert.ok(w0[0] - B[0] <= 6 + 1.5 / s0 && w0[0] - B[0] >= 5, `handle ${w0[0] - B[0]} units from B`);
    assert.ok(at0[0] <= h.vp.width - 48, 'the handle is on the stage, clear of the Continue zone');
    await drag(h, at0, await screenOf(h, polar(B, 6, 10)));
    assert.equal(await h.ev(() => __t.w.draft), 10);
    assert.equal(await h.ev(() => __t.X.deg(6)), 55);
    assert.equal(await h.ev(() => __t.X.deg(2)), 65);
    assert.equal(await h.ev(() => document.querySelector('[data-turn="l2"]').getAttribute('aria-valuenow')), '10');
    const pay = await h.ev(() => __pay[__pay.length - 1]);
    assert.equal(pay.h, 10); assert.equal(pay.deg[6], 55); close(pay.meet[1], 1.6, 1e-9);
    assert.equal(await h.ev(() => __rel.length), 1, 'onRelease once per release');
    assert.equal(await h.locked(), false, 'the explore is done');
    assert.equal(await h.ev(() => __t.mm.state().kind), 'edge');
    assert.ok((await shownText(h)).some((t) => /C:\s*18\s*units\s*from\s*B/.test(t)), 'C is off screen: an arrow and its distance');
    assert.equal(await h.ev(() => __t.X.angle(6).style.stroke), GOLD);
    // past the range: clamped to the nearer end; C is then on screen
    await drag(h, await h.center('[data-turn="l2"]'), await screenOf(h, polar(B, 4, 150))); // the line turns as a whole: 150 is -30
    assert.equal(await h.ev(() => __t.w.draft), -30);
    assert.equal(await h.ev(() => __t.mm.state().kind), 'dot');
    closePt(await h.ev(() => __t.X.meet()), [-0.746 - 3.2 / Math.tan(30 * Math.PI / 180), 1.6], 1e-6);
    assert.ok((await shownText(h)).includes('C'));
    // back to parallel
    await drag(h, await h.center('[data-turn="l2"]'), await screenOf(h, polar(B, 6, 0)));
    assert.equal(await h.ev(() => __t.w.draft), 0);
    assert.equal(await h.ev(() => __t.X.meet()), null);
    assert.ok((await shownText(h)).includes('never meet'));
    // arrow keys turn by one snap step
    await h.ev(() => document.querySelector('[data-turn="l2"]').focus());
    await h.page.keyboard.press('ArrowUp');
    await h.page.keyboard.press('ArrowUp');
    assert.equal(await h.ev(() => __t.w.draft), 2);
    await h.page.keyboard.press('ArrowDown');
    assert.equal(await h.ev(() => __t.w.draft), 1);
    assert.equal(await h.ev(() => document.body.dataset.beat), String(BEAT.turn), 'the arrows did not change the step');
    // lock: the handle stops answering
    await h.ev(() => __t.w.lock());
    await drag(h, await h.center('[data-turn="l2"]'), await screenOf(h, polar(B, 6, 20)));
    assert.equal(await h.ev(() => __t.w.draft), 1);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`cross.turnTo and setHeading: the transversal turns about the middle of AB; ends in place in instant mode (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.turn, state: 'exploring' });
    await instant(h, "__t.X.turnTo('t', 90)");
    const s = await h.ev(() => __t.X.state());
    close(s.A[1], 1.6, 1e-9, 'A stays on line 1'); close(s.B[1], -1.6, 1e-9, 'B stays on line 2');
    close(s.A[0], 0, 1e-9); close(s.B[0], 0, 1e-9); assert.equal(s.t, 90);
    assert.equal(await h.ev(() => __t.X.deg(2)), 90);
    assert.equal(await h.ev(() => __t.X.angle(2).pts.length), 3, 'a right angle is drawn as a square');
    assert.ok(await h.ev(() => __t.X.angle(2).deg()) > 89.9);
    await h.ev(() => __t.X.setHeading('l2', 12));
    assert.equal(await h.ev(() => __t.X.deg(6)), 78);
    // an animated turn ends exactly at its target
    await h.ev(() => scene.play(__t.X.turnTo('l1', -5, { runTime: 0.3 })));
    assert.equal(await h.ev(() => __t.X.state().h1), -5);
    // deg() reads the angle itself; the drawn arc stops short of the lines, and never closes into a ring
    assert.equal(await h.ev(() => __t.X.angle(6).deg()), 78);
    const drawn = await h.ev(() => { scene.render(); const P = __t.X.angle(6).pts, B = __t.X.state().B, hd = (p) => Math.atan2(p[1] - B[1], p[0] - B[0]) * 180 / Math.PI;
      return [hd(P[0]), hd(P[P.length - 1])]; });
    const norm = (d) => ((d % 360) + 360) % 360;
    // angle 6 runs from line 2 (heading 12) up to the transversal (heading 90)
    const sweep = norm(drawn[1] - drawn[0]);
    assert.ok(sweep < 78 && sweep > 50, `gapped sweep ${sweep} (${drawn})`);
    assert.ok(norm(drawn[0] - 12) > 1 && norm(drawn[0] - 12) < 20, `the arc starts past line 2 (${drawn[0]})`);
    assert.ok(norm(90 - drawn[1]) > 1 && norm(90 - drawn[1]) < 20, `the arc stops before the transversal (${drawn[1]})`);
    const reg = await h.ev(() => __t.X.region(0.5));
    [-7, -3.9, 7, 3.9].forEach((v, i) => close(reg[i], v, 1e-9, 'region'));
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`compass: arcs, measure, straightedge and dots; the glyph comes and goes (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.compass, state: 'done' });
    assert.equal(await h.ev(() => __t.kit.marks.length), 4);
    assert.equal(await h.ev(() => __t.kit.marks.every((m) => m.scene && m.partial[1] === 1 && m.style.stroke === '#888888' && m.style.width === 1.5)), true);
    const glyphs = () => h.ev(() => scene.mobs.filter((m) => m.z === 9 || m.z === 10).length);
    assert.equal(await glyphs(), 0, 'no compass is left on the stage');
    const e = await h.ev(() => __t.se.line.ends());
    close(e[0][0], 0, 1e-9); close(e[1][0], 0, 1e-9);
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.closed && m.z === 8).length), 0, 'the ruler faded');
    assert.ok((await shownText(h)).includes('C') && (await shownText(h)).includes('P'));
    await h.ev(() => { window.__p = scene.play(__t.kit.arc([0, 0], 1, 0, 90, { runTime: 1.6 })); });
    await h.page.waitForTimeout(600);
    assert.equal(await glyphs(), 3, 'the compass is drawn while the arc is traced');
    const partial = await h.ev(() => __t.kit.marks[4].partial[1]);
    assert.ok(partial > 0 && partial < 1, `the arc is being drawn (${partial})`);
    await h.ev(() => __p);
    assert.equal(await glyphs(), 0);
    assert.equal(await h.ev(() => __t.kit.marks[4].partial[1]), 1);
    await instant(h, '__t.kit.arc([0, 0], 1.5, 200, 340, { dir: "cw" })');
    assert.equal(await glyphs(), 0, 'instant: the glyph never stays');
    const pts = await h.ev(() => __t.kit.marks[5].pts);
    closePt(pts[0], polar([0, 0], 1.5, 200), 1e-9); closePt(pts[pts.length - 1], polar([0, 0], 1.5, 340), 1e-9);
    assert.ok(pts.some((p) => p[1] > 0), 'cw from 200 to 340 runs over the top');
    await instant(h, '__t.kit.clear()');
    assert.equal(await h.ev(() => __t.kit.marks.length), 0);
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.style && m.style.stroke === '#888888' && m.style.width === 1.5).length), 0);
    // a standing compass and a plain ruler stay until hidden
    await h.ev(() => { window.__g = __t.kit.glyph([0, 0], 2, 30); window.__r = __t.kit.ruler([-3, -0.5], [3, -0.5]); });
    await instant(h, 'new E.AnimGroup([__g.show(), __r.show()])');
    await h.page.waitForTimeout(200);
    assert.equal(await glyphs(), 3, 'a standing compass glyph');
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.closed && m.z === 8).length), 1, 'a standing ruler');
    const legs = await h.ev(() => { scene.render(); return __g.mobs[0].pts; });
    closePt(legs[0], [0, 0], 1e-9, 'the needle'); closePt(legs[2], polar([0, 0], 2, 30), 1e-9, 'the pencil');
    assert.equal(await h.ev(() => __g.mobs.every((m) => m.style.opacity === 1)), true);
    const rp = await h.ev(() => __r.mobs[0].pts);
    assert.ok(rp[0][0] < -3 && rp[1][0] > 3, 'the ruler reaches past both ends');
    await instant(h, 'new E.AnimGroup([__g.hide(), __r.hide()])');
    assert.equal(await glyphs(), 0, 'hidden');
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.closed && m.z === 8).length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`slider: drag along the line with snapping, clamp, keys (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.slider, state: 'exploring' });
    assert.deepEqual(await h.ev(() => __t.s.draft), [-3, 0]);
    assert.equal(await h.ev(() => document.querySelector('[data-slider="F"]').getAttribute('aria-valuenow')), '-3');
    assert.ok((await shownText(h)).includes('F'));
    await drag(h, await h.center('[data-slider="F"]'), await screenOf(h, [0.63, 0.4]));
    const d = await h.ev(() => __t.s.draft);
    closePt(d, [0.6, 0], 1e-9);
    assert.equal(await h.ev(() => document.querySelector('[data-slider="F"]').getAttribute('aria-valuenow')), '0.6');
    const pay = await h.ev(() => __pay[__pay.length - 1]);
    close(pay.t, 0.56, 1e-9);
    assert.equal(await h.ev(() => __rel.length), 1);
    assert.equal(await h.locked(), false);
    assert.equal(await h.ev(() => __t.arc.pts.length), 3, 'F under P: a right angle');
    await drag(h, await h.center('[data-slider="F"]'), await screenOf(h, [9, 0]));
    closePt(await h.ev(() => __t.s.draft), [5, 0], 1e-9, 'clamped to the end');
    await h.ev(() => document.querySelector('[data-slider="F"]').focus());
    await h.page.keyboard.press('ArrowLeft');
    closePt(await h.ev(() => __t.s.draft), [4.9, 0], 1e-9);
    await h.ev(() => __t.s.set([1.234, 2]));
    closePt(await h.ev(() => __t.s.point()), [1.234, 0], 1e-9, 'set projects onto the line');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`triangle: names, measured arcs, ticks, sides and morphTo (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.triangle, state: 'done' });
    const shown = await shownText(h);
    for (const t of ['A', 'B', 'C']) assert.ok(shown.includes(t), `name ${t}`);
    assert.ok(shown.some((t) => t.startsWith('41')) && shown.some((t) => t.startsWith('61')) && shown.some((t) => t.startsWith('78.8')), shown.join('|'));
    const m = await h.ev(() => __t.tri.measures());
    close(m.A + m.B + m.C, 180, 1e-9);
    assert.equal(await h.ev(() => __t.tri.side('BA') === __t.tri.side('AB')), true);
    assert.equal(await h.ev(() => __t.tk.mobs.length), 2);
    await instant(h, '__t.tri.morphTo({ C: [0, 3] })');
    assert.deepEqual(await h.ev(() => __t.tri.pts().C), [0, 3]);
    assert.equal(await h.ev(() => __t.arcs.C.pts.length), 3, 'the arc follows the corner: now a right angle');
    assert.ok((await h.ev(() => __t.tri.side('AC').pts)).some((p) => Math.abs(p[0]) < 1e-9 && Math.abs(p[1] - 3) < 1e-9), 'the side follows the corner');
    await h.ev(() => __t.tri.set({ A: [-4, 0] }));
    assert.deepEqual(await h.ev(() => __t.tri.pts().A), [-4, 0]);
    (await h.ev(() => __t.tri.region(0))).forEach((v, i) => close(v, [-4, 0, 3, 3][i], 1e-9, 'region'));
    await instant(h, '__t.tri.hide()');
    assert.equal(await h.ev(() => __t.tri.mobs.filter((x) => x.scene).length), 0, 'hide takes the arcs and ticks too');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  for (const mode of ['learn', 'teach']) {
    test(`card and keep: inside the stage, sized, stacked (${vp}, ${mode})`, async () => {
      const h = await open(vp, { beat: BEAT.card, state: 'done', mode });
      const ui = await h.ev(() => scene.uiScale);
      const [x, y, w, hh] = await h.ev(() => __t.card.box());
      assert.ok(x >= 0 && x + w <= h.vp.width, 'the card fits the width');
      close(w, Math.min(h.vp.width - 32, 640 * ui), 1e-6, 'card width');
      assert.ok(y >= (await h.ev(() => scene.baseInsets.top)), 'below the top band');
      const ins = await h.ev(() => __t.card.inset());
      assert.ok(ins.top > hh, `inset ${ins.top}`);
      assert.ok(await h.ev(() => !!document.querySelector('#labels .katex')), 'inline KaTeX is rendered');
      // the card's text stays inside its frame
      const tb = await h.ev(() => { const r = __t.card.text.el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
      assert.ok(tb[0] >= x && tb[2] <= x + w && tb[1] >= y && tb[3] <= y + hh, `text inside the card ${tb}`);
      // the list starts below the card and its rows do not overlap
      const rows = await h.ev(() => __t.keep.rows.map((r) => { const b = r.text.el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }));
      assert.equal(rows.length, 5);
      assert.ok(rows[0][1] >= y + hh, 'the list is below the card');
      for (let i = 1; i < rows.length; i++) assert.ok(rows[i][1] >= rows[i - 1][3] - 0.5, `row ${i} below row ${i - 1}`);
      const bottom = await h.ev(() => scene.size.h - scene.baseInsets.bottom);
      for (const r of rows) assert.ok(r[0] >= 0 && r[2] <= h.vp.width && r[3] <= bottom + 1, `row inside the free area ${r}`);
      assert.ok(await h.ev(() => [...document.querySelectorAll('#labels span')].some((s) => s.style.color && s.textContent.includes('Alternate'))), 'colored parts');
      assert.ok(await h.ev(() => document.documentElement.scrollWidth <= window.innerWidth));
      // flash ends where it began
      await instant(h, '__t.card.flash()');
      assert.equal(await h.ev(() => __t.card.frame.style.stroke), MUTED);
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    });
  }

  test(`lines, parallel marks and ticks; the whole fixture rebuilds instantly (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.lines, state: 'done' });
    assert.equal(await h.ev(() => __t.a.heads.length), 2);
    const e = await h.ev(() => __t.a.ends());
    closePt(e[0], [-6, 1.5], 1e-9); closePt(e[1], [6, 1.5], 1e-9);
    const eb = await h.ev(() => __t.b.ends());
    closePt(eb[0], [-4, -1.5], 1e-9); closePt(eb[1], [4, -1.5], 1e-9);
    assert.ok(await h.ev(() => !!__t.b.path.el.getAttribute('stroke-dasharray')), 'a dashed line');
    assert.equal(await h.ev(() => __t.a.heading()), 0);
    assert.equal(await h.ev(() => __t.pm[0].mobs.length), 2);
    assert.equal(await h.ev(() => __t.pm[0].mobs[0].el.getAttribute('stroke-dasharray')), null);
    assert.ok(await h.ev(() => !!__t.pm[1].mobs[0].el.getAttribute('stroke-dasharray')), 'claimed, not yet checked: dashed');
    await h.ev(() => { __t.pm[1].set({ dash: false }); scene.render(); });
    assert.equal(await h.ev(() => __t.pm[1].mobs[0].el.getAttribute('stroke-dasharray')), null);
    assert.equal(await h.ev(() => __t.tk.mobs.length), 3);
    // ticks are 10 px long across the segment (x uiScale)
    const tl = await h.ev(() => { const p = __t.tk.mobs[0].pts.map((q) => scene.cam.toScreen(q)); return Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) / scene.uiScale; });
    close(tl, 10, 1e-6);
    // the arrowheads follow the path's stroke (as W.choice sets it); the dash can change later
    await h.ev(() => { __t.a.path.set({ stroke: '#ffff00' }); scene.render(); });
    assert.deepEqual(await h.ev(() => __t.a.heads.map((m) => m.el.getAttribute('stroke'))), [GUESS, GUESS]);
    await h.ev(() => { __t.a.dash([6, 4]); scene.render(); });
    assert.ok(await h.ev(() => !!__t.a.path.el.getAttribute('stroke-dasharray')), 'dashed later');
    await h.ev(() => { __t.a.dash(null); __t.b.dash(null); scene.render(); });
    assert.equal(await h.ev(() => __t.a.path.el.getAttribute('stroke-dasharray')), null);
    assert.equal(await h.ev(() => __t.b.path.el.getAttribute('stroke-dasharray')), null, 'solid again');
    await instant(h, '__t.a.recolor("#c08ce8")');
    assert.equal(await h.ev(() => __t.a.path.style.stroke), '#c08ce8');
    assert.deepEqual(h.errors, [], 'every earlier beat rebuilt instantly without errors');
    await h.ctx.close();
  });

  for (const mode of ['learn', 'teach']) {
    test(`meetMark: the edge words stay clear of the crossing, its name and the lines (cross, ${vp}, ${mode})`, async () => {
      const h = await open(vp, { beat: BEAT.turn, state: 'exploring', mode });
      for (const h2 of [10, 1, -1, -12, 20, -25]) {
        await h.ev((x) => __t.X.setHeading('l2', x), h2);
        assert.equal(await h.ev(() => __t.mm.state().kind), 'edge', `h2 = ${h2}`);
        const L = await meetLayout(h, 'B', 'B');
        assertWordsClear(L, `h2 = ${h2}`);
        assert.ok(L.words[0] >= -1 && L.words[2] <= h.vp.width + 1, `h2 = ${h2}: the words ${L.words} are on the screen`);
        if (h2 === 10) {
          assert.match(L.text, /C:\s*18\s*units\s*from\s*B/);
          assert.equal(L.two, vp === 'phone360', 'two rows on the phone, one line on the laptop');
        }
      }
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    });

    test(`meetMark: a tilting line over a perpendicular (t at 90); own words; cross dash option (${vp}, ${mode})`, async () => {
      const h = await open(vp, { beat: BEAT.meetTilt, state: 'done', mode });
      assert.equal(await h.ev(() => __t.mm.state().kind), 'edge');
      close(await h.ev(() => __t.mm.state().units), 2 / Math.tan(12 * Math.PI / 180), 1e-9, 'units from D');
      let L = await meetLayout(h, 'B', 'D');
      assert.match(L.text, /C:\s*9\s*units\s*from\s*D/);
      assert.equal(L.two, vp === 'phone360');
      assertWordsClear(L, 'default words');
      // the lesson's own words, to one decimal
      await instant(h, '__t.mm.hide()');
      await h.ev(() => { __t.mm = __t.X.meetMark({ text: (u) => ['\\text{meets }\\ell', `\\text{${CH6.fmt(Math.round(u * 10) / 10)} units}`, '\\text{from }D'] }); });
      await instant(h, '__t.mm.show()');
      L = await meetLayout(h, 'B', 'D');
      assert.match(L.text, /meets\s*ℓ\s*9\.4\s*units\s*from\s*D/);
      assertWordsClear(L, 'own words');
      // a line of the cross can start dashed and turn solid later
      const d = await h.ev(() => {
        const Y = CH6.cross(scene, { A: [0, 2], B: [0, 0], t: 90, h1: 0, h2: 0, box: [-6.5, -1, 6.5, 3.6], dash: { l2: [6, 4] } });
        scene.add(...Y.lines.l2.mobs); scene.render();
        const a = Y.lines.l2.path.el.getAttribute('stroke-dasharray'), b = Y.lines.l1.path.el ? Y.lines.l1.path.el.getAttribute('stroke-dasharray') : null;
        Y.lines.l2.dash(null); scene.render();
        const c = Y.lines.l2.path.el.getAttribute('stroke-dasharray');
        scene.remove(...Y.lines.l2.mobs);
        return [a, b, c];
      });
      assert.ok(d[0], 'dashed from the start'); assert.equal(d[1], null); assert.equal(d[2], null, 'solid again');
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    });
  }
}
