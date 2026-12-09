// CH17 (src/ch17.js): the pure helpers in Node, then the figures in a browser on the fixture in test/fixture-ch17, driven with
// real mouse drags and clicks on a laptop (1093 x 530) and real touch drags and taps on a phone (360 x 740).
// CH17 takes no input itself: the drags move CH10.handle points that plane points, drops and legs follow, and the taps place a
// CH8.pointGuess on the plane. The fixture is built into a temporary folder, so nothing is written into the repository.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, root } from './helpers.mjs';
import { makeDriver, inside } from './widget-helpers.mjs';
import { touchDrag } from './angle-helpers.mjs';
const require = createRequire(import.meta.url);
const CH17 = require('../src/ch17.js');

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-9, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };

// ---------------------------------------------------------------- pure helpers
test('CH17.pairTex: true minus, no trailing zeros, KaTeX passes through', () => {
  assert.equal(CH17.pairTex([3, 4]), '(3,\\ 4)');
  assert.equal(CH17.pairTex([-5, 2]), '(−5,\\ 2)');
  assert.equal(CH17.pairTex([27, 22.5]), '(27,\\ 22.5)');
  assert.equal(CH17.pairTex([3.5, -6.5]), '(3.5,\\ −6.5)');
  assert.equal(CH17.pairTex(['x_1', 'y_1']), '(x_1,\\ y_1)');
  assert.equal(CH17.pairTex([1 / 3, 2]), '(0.33,\\ 2)');
  assert.equal(CH17.pairTex([1 / 3, 2], { dp: 3 }), '(0.333,\\ 2)');
  assert.equal(CH17.pairTex(() => [0, -0]), '(0,\\ 0)', 'a function point; no minus on zero');
});

test('CH17.dist2 and CH17.dist', () => {
  assert.equal(CH17.dist2([0, 7], [15, 10]), 234);
  close(CH17.dist([0, 7], [15, 10]), 15.2971, 1e-4);
  close(CH17.dist([-2, 5], [7, -1]), 10.8167, 1e-4);
  close(CH17.dist([-2, 5], [7, -1]) ** 2, 117, 1e-9, '√117');
});

test('CH17.slope: rise, run, m, reduced tex and the raw fraction', () => {
  assert.deepEqual(CH17.slope([-3, -1], [1, 2]), { rise: 3, run: 4, m: 0.75, tex: '\\tfrac{3}{4}', raw: '\\tfrac{3}{4}' });
  assert.deepEqual(CH17.slope([-6, 2], [-4, -2]), { rise: -4, run: 2, m: -2, tex: '−2', raw: '\\tfrac{−4}{2}' });
  assert.deepEqual(CH17.slope([3, 1], [-2, 3]), { rise: 2, run: -5, m: -0.4, tex: '−\\tfrac{2}{5}', raw: '\\tfrac{2}{−5}' });
  assert.deepEqual(CH17.slope([3, 1], [-2, 3], { ltr: true }), { rise: -2, run: 5, m: -0.4, tex: '−\\tfrac{2}{5}', raw: '\\tfrac{−2}{5}' });
  const v = CH17.slope([2, -3], [2, 4]);
  assert.equal(v.rise, 7); assert.equal(v.run, 0); assert.equal(v.m, null); assert.equal(v.tex, '\\text{undefined}');
  const d = CH17.slope([0, 0], [5, 4.5]);
  assert.equal(d.m, 0.9); assert.equal(d.tex, '0.9');
  assert.throws(() => CH17.slope([1, 1], [1, 1]), /coincide/);
  assert.equal(CH17.slope([0, 0], [15, 12]).raw, '\\tfrac{12}{15}', 'raw stays unreduced');
  assert.equal(CH17.slope([0, 0], [15, 12]).tex, '\\tfrac{4}{5}');
  assert.equal(CH17.slope([0.1, 0], [0.3, 0.2]).tex, '1', 'floating error is cleaned before the integer test');
  assert.equal(CH17.slope([4, 1], [-1, 1]).tex, '0');
});

test('CH17.mid and CH17.quadrant', () => {
  assert.deepEqual(CH17.mid([0, 0], [54, 45]), [27, 22.5]);
  assert.deepEqual(CH17.mid([3, -6], [4, -7]), [3.5, -6.5]);
  assert.deepEqual([[3, 4], [-5, 2], [-3, -2], [2, -3]].map(CH17.quadrant), [1, 2, 3, 4]);
  assert.deepEqual([[3, 0], [0, -2], [0, 0]].map(CH17.quadrant), ['x-axis', 'y-axis', 'origin']);
  assert.equal(CH17.quadrant([1e-10, 5]), 'y-axis', 'within 1e-9 of 0');
});

// ---------------------------------------------------------------- browser
const BEAT = { plane: 0, keep: 1, swing: 2, drops: 3, legs: 4, guess: 5, line: 6, scratch: 7 };
const VPS = ['laptop125', 'phone360'];
const GOLD = '#f0ac5f', PINK = '#ee8fc6', TEAL = '#5cd0b3';
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ch17-fixture-'));
  cpSync(join(root, 'test/fixture-ch17'), dir, { recursive: true });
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
  await page.waitForFunction(() => window.player, null, { timeout: 60000 });
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
const flat = (s) => s.replace(/[\s ​]/g, '');
// the labels on screen, as text without spaces
const texts = async (h) => { await frames(h); return h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +(l.style.opacity || 1) > 0.5).map((l) => l.textContent)).then((a) => a.map(flat)); };
// a label mob's box on screen
const rectOf = (h, expr) => h.ev((e) => { const m = new Function('return (' + e + ')')(); const r = m.el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; }, expr);
const play = (h, expr, instant = true) => h.ev(async ([e, inst]) => { scene.instant = inst; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, [expr, instant]);
const handleAt = (h, id) => h.ev((i) => { const r = document.querySelector(`[data-handle="${i}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, id);
// the number labels of a plane: { text, at (world), rect } for every label whose content is a number
const numbers = (h) => h.ev(() => __t.pl.mobs.filter((m) => m.el && m.el.matches && m.el.matches('.lbl') && /^−?[\d.]+$/.test(m.content) && m.scene).map((m) => {
  const r = m.el.getBoundingClientRect();
  return { text: m.content, at: typeof m.at === 'function' ? m.at() : m.at, vis: +m.el.style.opacity, rect: { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 } };
}));
const num = (s) => Number(String(s).replace('−', '-'));
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
// a KaTeX label's box less 4 px top and bottom: roughly its ink (the box holds the line height)
const ink = (r) => ({ x: r.x, y: r.y + 4, w: r.w, h: r.h - 8 });
const worldBoxOnScreen = async (h, r) => { const a = await h.toScreen([r[0], r[3]]), b = await h.toScreen([r[2], r[1]]); return { x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1] }; };
const within = (r, box, tol = 1) => r.x >= box.x - tol && r.y >= box.y - tol && r.x + r.w <= box.x + box.w + tol && r.y + r.h <= box.y + box.h + tol;

for (const vp of VPS) {
  test(`CH17.plane: axes, grid, numbers below and left, no 0, quadrants, names, points with live coordinates (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.plane });
    const T = await texts(h);
    for (const t of ['A(3,4)', 'B(−5,2)', 'P1(x1,y1)', 'x', 'y', 'O', 'I', 'II', 'III', 'IV']) assert.ok(T.includes(t), `"${t}" is on screen`);
    assert.ok(!T.includes('0'), '0 is never written');
    // A's coordinates in their colors
    const cols = await h.ev(() => [...__t.A.label.el.querySelectorAll('span')].filter((s) => s.style.color && !s.children.length).map((s) => [s.textContent, getComputedStyle(s).color]));
    assert.deepEqual(cols, [['3', 'rgb(240, 172, 95)'], ['4', 'rgb(238, 143, 198)']]);
    assert.equal(await h.ev(() => getComputedStyle(__t.C.label.el).color), 'rgb(92, 208, 179)', 'the point color');
    assert.ok(await h.ev(() => !!__t.A.label.el.querySelector('.mathrm')), 'the name is upright');
    // numbers: x below the x-axis and centered on its tick, y left of the y-axis and centered on its tick
    const O = await h.toScreen([0, 0]);
    const all = await numbers(h);
    assert.deepEqual(all.filter((n) => n.at[1] === 0).map((n) => num(n.text)).sort((a, b) => a - b), [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 'x numbers stop short of the arrowheads');
    assert.deepEqual(all.filter((n) => n.at[0] === 0).map((n) => num(n.text)).sort((a, b) => a - b), [-4, -3, -2, -1, 1, 2, 3, 4]);
    // the numbers that would crowd a small plane are left out (nearest O first): all show on the laptop, some on the phone
    const ns = all.filter((n) => n.vis > 0.5);
    const xs = ns.filter((n) => n.at[1] === 0), ys = ns.filter((n) => n.at[0] === 0);
    if (vp === 'laptop125') assert.equal(ns.length, all.length, 'nothing thinned on a laptop');
    else { assert.ok(xs.length >= 4 && xs.length < 10, `some x numbers thinned on a phone (${xs.length})`); assert.ok(ys.length >= 3); }
    const oRect = await rectOf(h, "__t.pl.mobs.find((m) => m.content === '\\\\mathrm{O}')");
    for (const n of ns) assert.ok(!overlap(ink(n.rect), ink(oRect)), `${n.text} clears O`);
    for (const n of xs) {
      assert.ok(n.rect.y > O[1] + 2, `${n.text} sits below the x-axis`);
      close(n.rect.cx, (await h.toScreen([num(n.text), 0]))[0], 1.5, `${n.text} is centered on its tick`);
    }
    for (const n of ys) {
      assert.ok(n.rect.x + n.rect.w < O[0] - 2, `${n.text} sits left of the y-axis`);
      close(n.rect.cy, (await h.toScreen([0, num(n.text)]))[1], 1.5, `${n.text} is centered on its tick`);
    }
    for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) assert.ok(!overlap(ink(ns[i].rect), ink(ns[j].rect)), `${ns[i].text} and ${ns[j].text} do not overlap`);
    const fs = await h.ev(() => __t.pl.mobs.find((m) => m.content === '1').el.style.fontSize);
    assert.equal(fs, vp === 'laptop125' ? '15px' : '13px', 'size 15, 13 on a narrow stage');
    // the numerals sit in their quadrants
    for (const [n, sx, sy] of [['I', 1, -1], ['II', -1, -1], ['III', -1, 1], ['IV', 1, 1]]) {
      const r = await rectOf(h, `__t.pl.mobs.find((m) => m.content === '\\\\mathrm{${n}}')`);
      assert.ok(Math.sign(r.cx - O[0]) === sx && Math.sign(r.cy - O[1]) === sy, `${n} is in its quadrant`);
    }
    // the grid is gray and faint; axes, ticks and arrowheads white
    assert.equal(await h.ev(() => __t.pl.mobs[0].el.getAttribute('stroke-opacity')), '0.25');
    assert.equal(await h.ev(() => __t.pl.mobs[0].el.getAttribute('stroke')), '#888888');
    assert.equal(await h.ev(() => __t.pl.mobs.filter((m) => m.el && m.el.tagName === 'path' && m.el.getAttribute('stroke') === '#FFFFFF').length), 4 + 4 + 2, 'four half-axes, four arrowheads, two tick sets');
    // everything is on screen and inside region(); the dot sits on its point; nothing takes the pointer
    for (const l of await h.ev(() => [...document.querySelectorAll('#labels .lbl')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }))) assert.ok(inside(l, h.vp), 'a label on screen');
    const reg = await worldBoxOnScreen(h, await h.ev(() => __t.pl.region()));
    for (const n of ns) assert.ok(within(n.rect, reg), `${n.text} is inside region()`);
    for (const id of ['x', 'y', '\\\\mathrm{O}']) assert.ok(within(await rectOf(h, `__t.pl.mobs.find((m) => m.content === '${id}')`), reg, 2), `${id} is inside region()`);
    const dotC = await h.ev(() => { const r = __t.A.mobs[0].el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    closePt(dotC, await h.toScreen([3, 4]), 1, 'A\'s dot');
    const preg = await worldBoxOnScreen(h, await h.ev(() => __t.A.region()));
    assert.ok(within(await rectOf(h, '__t.A.label'), preg, 1.5), 'the point region holds its label');
    // region() takes in the label before show(), so a lesson can frame first
    const [r0, r1] = await h.ev(async () => {
      const Q = __t.pl.point('Q', [3, 4], { coords: true }), before = Q.region();
      scene.instant = true; try { await scene.play(Q.show()); } finally { scene.instant = false; }
      const after = Q.region(); scene.remove(...Q.mobs); return [before, after];
    });
    for (let i = 0; i < 4; i++) close(r0[i], r1[i], 1e-6, `region()[${i}] before and after show()`);
    assert.ok(r0[2] > 3.3 + 0.5, 'the label is in the region before show()');
    assert.equal(await h.ev(() => [...__t.pl.mobs, ...__t.A.mobs].filter((m) => m.el && m.el.getAttribute && m.el.getAttribute('pointer-events') !== null && m.el.getAttribute('pointer-events') !== 'none').length), 0, 'no pointer events');
    // labels away from the origin: A up-right, B up-left, P1 down-left
    const la = await rectOf(h, '__t.A.label'), lb = await rectOf(h, '__t.B.label'), lc = await rectOf(h, '__t.C.label');
    const pa = await h.toScreen([3, 4]), pb = await h.toScreen([-5, 2]), pc = await h.toScreen([-3, -2]);
    assert.ok(la.cx > pa[0] && la.cy < pa[1]); assert.ok(lb.cx < pb[0] && lb.cy < pb[1]); assert.ok(lc.cx < pc[0] && lc.cy > pc[1]);
    // setLabel, moveTo (played), set, a point with no label
    await h.ev(() => __t.A.setLabel(false));
    assert.ok((await texts(h)).includes('A'));
    await h.ev(() => __t.A.setLabel('(a,\\ b)'));
    assert.ok((await texts(h)).includes('A(a,b)'));
    await h.ev(() => __t.A.setLabel(true));
    await h.ev(() => { scene.timeScale = 0.3; });
    await play(h, '__t.A.moveTo([4, -1])', false);
    closePt(await h.ev(() => __t.A.c()), [4, -1], 1e-12, 'moveTo lands');
    assert.ok((await texts(h)).includes('A(4,−1)'), 'the coordinates follow');
    await h.ev(() => __t.A.set(() => [1.5, 2.25]));
    assert.ok((await texts(h)).includes('A(1.5,2.25)'), 'set to a function point');
    assert.equal(await h.ev(() => __t.pl.point('Z', [1, 1], { name: '' }).label), null);
    assert.notEqual(await h.ev(() => __t.pl.point('Z', [1, 1], { name: '', coords: true }).label), null);
    await play(h, '__t.A.hide()');
    assert.equal(await h.ev(() => __t.A.mobs.filter((m) => m.scene).length), 0, 'the point hides');
    await play(h, '__t.pl.hide()');
    assert.equal(await h.ev(() => __t.pl.mobs.filter((m) => m.scene).length), 0, 'the plane hides');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH17.plane in teaching mode: labels, dots and ticks scale with uiScale (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.plane, mode: 'teach' });
    assert.equal(await h.ev(() => scene.uiScale), 1.25);
    const fs = await h.ev(() => __t.pl.mobs.find((m) => m.content === '1').el.style.fontSize);
    assert.equal(fs, vp === 'laptop125' ? '18.75px' : '16.25px');
    assert.equal(await h.ev(() => __t.A.mobs[0].el.getAttribute('r')), '6.25');
    const tick = await h.ev(() => { const t = __t.pl.mobs.find((m) => m.segs && m.segs.length && m.style.stroke === '#FFFFFF' && m.segs[0][0][0] === m.segs[0][1][0]); const s = t.segs[0]; return Math.abs(scene.cam.toScreen(s[0])[1] - scene.cam.toScreen(s[1])[1]); });
    close(tick, 12.5, 0.01, 'a tick is 10 px x 1.25');
    for (const l of await h.ev(() => [...document.querySelectorAll('#labels .lbl')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }))) assert.ok(inside(l, h.vp), 'a label on screen');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH17.plane.swingY: a copy of the x-axis turns up into the y-axis, numbers upright and moving left (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.swing });
    const O = await h.toScreen([0, 0]);
    const ys = (await numbers(h)).filter((n) => n.at[0] === 0 && n.at[1] !== 0 && n.vis > 0.5);
    assert.ok(vp === 'laptop125' ? ys.length === 8 : ys.length >= 3, `${ys.length} y numbers`);
    for (const n of ys) { assert.ok(n.rect.x + n.rect.w < O[0] - 2, `${n.text} left of the axis`); close(n.rect.cy, (await h.toScreen([0, num(n.text)]))[1], 1.5); }
    // halfway: the y-axis points at 45°, its numbers below-left of their ticks, and ticks outside the swinging span are not drawn
    const mid = await h.ev(() => {
      const a = __t.pl.swingY(); a.begin(scene); a.update(0.5); scene.render();
      const halves = __t.pl.mobs.filter((m) => m.pts && m.pts.length === 2 && !m.segs && Math.hypot(m.pts[0][0], m.pts[0][1]) < 1e-9 && Math.abs(m.pts[1][0] - m.pts[1][1]) < 1e-9);
      const n2 = __t.pl.mobs.find((m) => m.content === '2' && typeof m.at === 'function');
      const at = n2.at(), r = n2.el.getBoundingClientRect(), q = scene.cam.toScreen(at);
      const out = { ends: halves.map((m) => m.pts[1]), at, dx: r.x + r.width / 2 - q[0], dy: r.y + r.height / 2 - q[1], tf: n2.el.style.transform };
      a.finish();
      return out;
    });
    assert.equal(mid.ends.length, 2, 'two half-axes on the diagonal');
    const L = Math.max(...mid.ends.map((e) => Math.hypot(e[0], e[1])));
    close(L, 5.5, 1e-9, 'the span is halfway between the x span (6) and the y span (5)');
    closePt(mid.at, [2 * Math.SQRT1_2, 2 * Math.SQRT1_2], 1e-9, 'the number 2 rides the axis');
    assert.ok(mid.dx < -2 && mid.dy > 2, 'the number sits below-left of its tick');
    assert.doesNotMatch(mid.tf, /rotate/, 'numbers stay upright');
    // after finish(): exactly upright again
    const ends = await h.ev(() => scene.render() || __t.pl.mobs.filter((m) => m.pts && m.pts.length === 2 && !m.segs && Math.abs(m.pts[1][0]) < 1e-9 && Math.abs(m.pts[1][1]) > 1).map((m) => m.pts[1]));
    assert.deepEqual(ends.map((e) => Math.round(e[1])).sort(), [-5, 5]);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH17.plane.drops: a real drag of P, live coordinates, feet, values, foot names, marks, zero drops, rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.drops, state: 'exploring' });
    assert.equal(await h.locked(), true, 'the explore waits for a drag');
    assert.ok((await texts(h)).includes('P(2,3)'));
    // a real drag to (4, −2), pulled slightly off the grid point: the handle snaps, P, its label and both drops follow
    const target = await h.toScreen([4.2, -2.15]);
    await drag(h, await handleAt(h, 'P'), target);
    closePt(await h.ev(() => __t.h.p()), [4, -2], 1e-12, 'the handle');
    closePt(await h.ev(() => __t.P.c()), [4, -2], 1e-12, 'the point');
    assert.deepEqual(await h.ev(() => __t.dr.feet()), { x: [4, 0], y: [0, -2] });
    await frames(h);
    const T = await texts(h);
    assert.ok(T.includes('P(4,−2)'), 'the live label');
    assert.equal(await h.ev(() => __ev.filter((e) => e[0] === 'release').length), 1, 'one release');
    assert.equal(await h.locked(), false, 'the explore is done');
    // the drop lines run from P to each axis, dashed, in their colors
    assert.equal(await h.ev(() => __t.dr.mobs.length), 10, 'x: line, foot, mark, value, name; then the same for y');
    assert.ok(await h.ev(() => __t.dr.values.x === __t.dr.mobs[3] && __t.dr.values.y === __t.dr.mobs[8]), 'drops.values: the value chips');
    assert.ok(await h.ev(() => __t.dr.names.x === __t.dr.mobs[4] && __t.dr.names.y === __t.dr.mobs[9]), 'drops.names: the foot names');
    assert.ok(await h.ev(() => { const a = __t.pl.part('arrows'); return a.length === 4 && a.every((m) => m.pts.length === 3 && __t.pl.part(m.pts[1][1] === 0 ? 'x' : 'y').includes(m)); }), 'plane.part: the four arrowheads, each in its axis part');
    const lines = await h.ev(() => [__t.dr.mobs[0], __t.dr.mobs[5]].map((m) => ({ pts: m.pts, dash: m.el.getAttribute('stroke-dasharray'), stroke: m.style.stroke, so: m.style.strokeOpacity })));
    assert.deepEqual(lines[0], { pts: [[4, -2], [4, 0]], dash: '6 5', stroke: GOLD, so: 1 });
    assert.deepEqual(lines[1], { pts: [[4, -2], [0, -2]], dash: '6 5', stroke: PINK, so: 1 });
    assert.deepEqual(await h.ev(() => [__t.dr.mobs[2].style.strokeOpacity, __t.dr.mobs[7].style.strokeOpacity]), [1, 1], 'both right-angle marks show');
    // the value chips cover the gray axis numbers exactly; the foot names sit away from the point
    const O = await h.toScreen([0, 0]);
    const chipX = await rectOf(h, '__t.dr.mobs[3]'), grayX = await rectOf(h, "__t.pl.mobs.find((m) => m.content === '4' && Array.isArray(m.at))");
    close(chipX.cx, grayX.cx, 1, 'x chip over the number'); close(chipX.cy, grayX.cy, 1);
    assert.equal(await h.ev(() => __t.dr.mobs[3].content), '4');
    assert.equal(await h.ev(() => getComputedStyle(__t.dr.mobs[3].el).backgroundColor), 'rgb(0, 0, 0)');
    assert.equal(await h.ev(() => getComputedStyle(__t.dr.mobs[3].el).color), 'rgb(240, 172, 95)');
    assert.ok(await h.ev(() => { const k = [...document.querySelectorAll('#labels .lbl')]; return k.indexOf(__t.dr.mobs[3].el) > k.indexOf(__t.pl.mobs.find((m) => m.content === '4' && Array.isArray(m.at)).el); }), 'the chip is drawn over the number');
    const chipY = await rectOf(h, '__t.dr.mobs[8]'), grayY = await rectOf(h, "__t.pl.mobs.find((m) => m.content === '−2' && typeof m.at === 'function')");
    close(chipY.cx, grayY.cx, 1, 'y chip over the number'); close(chipY.cy, grayY.cy, 1);
    const nameE = await rectOf(h, '__t.dr.mobs[4]'), nameG = await rectOf(h, '__t.dr.mobs[9]');
    assert.ok(nameE.y + nameE.h < O[1], 'E above the x-axis (P is below it)');
    assert.ok(nameG.x + nameG.w < chipY.x, 'G beyond the y value chip (P is right of the y-axis)');
    assert.ok(!overlap(nameG, chipY) && !overlap(nameE, chipX));
    // a drag onto the y-axis: the y drop has length 0 and hides with its foot and mark; the x drop's mark has no corner
    await drag(h, await handleAt(h, 'P'), await h.toScreen([0, 3]));
    closePt(await h.ev(() => __t.P.c()), [0, 3], 1e-12);
    await frames(h);
    assert.deepEqual(await h.ev(() => [__t.dr.mobs[5].style.strokeOpacity, __t.dr.mobs[6].style.fillOpacity, __t.dr.mobs[7].style.strokeOpacity]), [0, 0, 0], 'the y drop hides');
    assert.deepEqual(await h.ev(() => [__t.dr.mobs[0].style.strokeOpacity, __t.dr.mobs[2].style.strokeOpacity]), [1, 0], 'the x drop shows, its mark does not');
    assert.ok((await texts(h)).includes('P(0,3)'));
    // a foot name with no value chip goes past the gray axis number at its foot
    await play(h, "(window.__d2 = __t.pl.drops([2, 3], { to: 'x', footNames: { x: 'E' } })).show()");
    await frames(h);
    assert.ok(await h.ev(() => __d2.values.x === null && __d2.names.x !== null));
    const two = (await numbers(h)).find((n) => n.text === '2' && n.at[1] === 0 && n.vis > 0.5);
    if (two) {
      const e2 = await rectOf(h, '__d2.names.x');
      assert.ok(!overlap(ink(e2), ink(two.rect)), 'the foot name clears the gray 2');
      assert.ok(e2.y > two.rect.y + two.rect.h - 4, 'the foot name sits below the gray 2');
    }
    await play(h, '__d2.hide()');
    // a resize rebuilds the beat; the lesson restores P from ctx.store and locks it
    await h.ev(() => { player.state.drops.saved = [-3, 2]; });
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 30, height: size.height - 20 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'done', null, { timeout: 30000 });
    await frames(h);
    closePt(await h.ev(() => __t.P.c()), [-3, 2], 1e-12, 'restored');
    assert.deepEqual(await h.ev(() => __t.dr.feet()), { x: [-3, 0], y: [0, 2] });
    assert.ok((await texts(h)).includes('P(−3,2)'));
    assert.equal(await h.ev(() => __t.h.locked), true);
    const nG = await rectOf(h, '__t.dr.mobs[9]'), O2 = await h.toScreen([0, 0]);
    assert.ok(nG.x > O2[0], 'G moves right of the y-axis when P is left of it');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH17.legs: run and rise between two dragged points, signed labels on the outside, arrows, zero legs (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.legs, state: 'exploring' });
    assert.deepEqual(await h.ev(() => __t.lg.values()), { run: 4, rise: 3 });
    closePt(await h.ev(() => __t.lg.corner()), [1, -1]);
    assert.equal(await h.ev(() => __t.rd.value('m')), '\\tfrac{3}{4}');
    assert.deepEqual(await h.ev(() => [__t.lg.run.label.content, __t.lg.rise.label.content]), ['4', '3']);
    // a real drag of B to (3, −3)
    await drag(h, await handleAt(h, 'q'), await h.toScreen([3.15, -3.2]));
    closePt(await h.ev(() => __t.hq.p()), [3, -3], 1e-12);
    await frames(h);
    assert.deepEqual(await h.ev(() => __t.lg.values()), { run: 6, rise: -2 });
    assert.deepEqual(await h.ev(() => [__t.lg.run.label.content, __t.lg.rise.label.content]), ['6', '−2']);
    assert.equal(await h.ev(() => __t.rd.value('m')), '−\\tfrac{1}{3}');
    assert.equal(await h.locked(), false);
    // the run (y = −1) has its label above it, away from the rise that goes down; the rise's label is right of it, away from A
    const run = await rectOf(h, '__t.lg.run.label'), rise = await rectOf(h, '__t.lg.rise.label');
    const runY = (await h.toScreen([0, -1]))[1], riseX = (await h.toScreen([3, 0]))[0];
    assert.ok(run.y + run.h < runY, 'run label above the run');
    assert.ok(rise.x > riseX, 'rise label right of the rise');
    assert.equal(await h.ev(() => getComputedStyle(__t.lg.run.label.el).color), 'rgb(240, 172, 95)');
    assert.equal(await h.ev(() => getComputedStyle(__t.lg.rise.label.el).color), 'rgb(238, 143, 198)');
    // the rise's arrowhead points down at B
    const arrow = await h.ev(() => __t.lg.mobs.filter((m) => m.pts && m.pts.length === 3 && m.style.stroke === '#ee8fc6')[0].pts);
    closePt(arrow[1], [3, -3], 1e-9, 'tip at B');
    assert.ok(arrow[0][1] > -3 && arrow[2][1] > -3, 'barbs above the tip: it points down');
    // the corner mark shows
    assert.equal(await h.ev(() => __t.lg.mobs.find((m) => m.pts && m.pts.length === 3 && m.style.stroke === '#FFFFFF').style.strokeOpacity), 1);
    // B level with A: the rise, its label, its arrow and the mark hide
    await drag(h, await handleAt(h, 'q'), await h.toScreen([5, -1]));
    await frames(h);
    assert.deepEqual(await h.ev(() => __t.lg.values()), { run: 8, rise: 0 });
    assert.equal(await h.ev(() => __t.lg.rise.line.style.strokeOpacity), 0);
    assert.equal(await h.ev(() => __t.lg.rise.label.content), '');
    assert.deepEqual(await h.ev(() => __t.lg.mobs.filter((m) => m.pts && m.pts.length === 3).map((m) => [m.style.stroke, m.style.strokeOpacity]).sort()), [['#FFFFFF', 0], ['#ee8fc6', 0], ['#f0ac5f', 1]]);
    assert.equal(await h.ev(() => __t.rd.value('m')), '0');
    // legs built and shown while the rise is 0: the rise's label is on stage, empty, and fills in once a drag makes the rise nonzero
    await play(h, "(window.__l2 = CH17.legs(scene, __t.hp.p, __t.hq.p, { labels: { run: 'value', rise: 'value' } })).show()");
    assert.deepEqual(await h.ev(() => [__l2.rise.label.scene === scene, __l2.rise.label.content]), [true, '']);
    // set, flash, region
    await h.ev(() => __t.lg.set({ colorRun: '#5cd0b3', labels: { run: 'abs', rise: (v) => `\\Delta y = ${v.rise}` } }));
    await frames(h);
    assert.equal(await h.ev(() => __t.lg.run.line.style.stroke), TEAL);
    assert.equal(await h.ev(() => getComputedStyle(__t.lg.run.label.el).color), 'rgb(92, 208, 179)');
    await drag(h, await handleAt(h, 'p'), await h.toScreen([-1, 2]));
    await frames(h);
    assert.deepEqual(await h.ev(() => [__t.lg.run.label.content, __t.lg.rise.label.content]), ['6', '\\Delta y = -3']);
    assert.equal(await h.ev(() => __t.lg.rise.label.scene === scene), true, 'a label that appears later is on stage');
    assert.deepEqual(await h.ev(() => [__l2.rise.line.style.strokeOpacity, __l2.rise.label.scene === scene, __l2.rise.label.content, +__l2.rise.label.el.style.opacity]), [1, true, '−3', 1], 'the rise label of legs shown at rise 0');
    assert.ok((await texts(h)).includes('−3'));
    await play(h, '__l2.hide()');
    const n0 = await h.ev(() => scene.mobs.length);
    await play(h, "__t.lg.flash('rise')", false);
    assert.equal(await h.ev(() => scene.mobs.length), n0, 'flash leaves nothing behind');
    const reg = await h.ev(() => __t.lg.region(0));
    assert.deepEqual(reg, [-1, -1, 5, 2]);
    assert.equal(await h.ev(() => __t.lg.mobs.filter((m) => m.el && m.el.getAttribute && m.el.getAttribute('pointer-events') !== null && m.el.getAttribute('pointer-events') !== 'none').length), 0, 'no pointer events');
    // the vertical-first corner
    const v = await h.ev(() => { const L = CH17.legs(scene, [0, 0], [3, 4], { corner: 'v' }); return { c: L.corner(), run: L.run.ends(), rise: L.rise.ends() }; });
    assert.deepEqual(v, { c: [0, 4], run: [[0, 4], [3, 4]], rise: [[0, 0], [0, 4]] });
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH17.plane with CH8.pointGuess: a real ${vp === 'phone360' ? 'touch tap' : 'click'} places the guess at plane coordinates (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.guess, state: 'asking' });
    await h.tapWorld([3.1, -1.9]);
    assert.deepEqual(await h.ev(() => __t.g.draft), [3, -2], 'snapped to the grid point');
    await h.tapWorld([-5, 4]);
    assert.deepEqual(await h.ev(() => __t.g.draft), [-5, 4]);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH17.plane.line and a first-quadrant plane: no half-axis at O, numbers by fives, clipped line, coinciding points (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.line, state: 'exploring' });
    const ns = await numbers(h);
    assert.deepEqual(ns.filter((n) => n.at[1] === 0).map((n) => n.text).sort(), ['10', '15', '5']);
    assert.deepEqual(ns.filter((n) => typeof n.at[0] === 'number' && n.at[0] === 0 && n.at[1] !== 0).map((n) => n.text).sort(), ['10', '5']);
    assert.equal(await h.ev(() => __t.pl.mobs.filter((m) => m.el && m.el.tagName === 'path' && m.pts && m.pts.length === 3).length), 2, 'two arrowheads: none at O');
    // the line is clipped to box(0.3)
    const ends = await h.ev(() => __t.ln.ends());
    for (const e of ends) assert.ok(e[0] >= -0.3 - 1e-9 && e[0] <= 16.3 + 1e-9 && e[1] >= -0.3 - 1e-9 && e[1] <= 11.3 + 1e-9);
    assert.ok(ends.some((e) => Math.abs(e[0] + 0.3) < 1e-9 || Math.abs(e[1] + 0.3) < 1e-9), 'it reaches the box edge');
    const slope = (ends[1][1] - ends[0][1]) / (ends[1][0] - ends[0][0]);
    close(slope, 0.2, 1e-9, 'the line through (0, 7) and (15, 10)');
    // a real drag of b onto a: the line keeps the last line it had (through a and b's last other spot) and nothing throws
    await drag(h, await handleAt(h, 'b'), await h.toScreen([0, 7]));
    closePt(await h.ev(() => __t.hb.p()), [0, 7], 1e-12);
    await frames(h);
    const ends2 = await h.ev(() => __t.ln.ends());
    assert.ok(ends2.flat().every(Number.isFinite) && Math.hypot(ends2[1][0] - ends2[0][0], ends2[1][1] - ends2[0][1]) > 1, 'a line is still drawn');
    assert.equal(await h.ev(() => __t.ln.mobs[0].scene === scene && __t.ln.mobs[0].el.getAttribute('d').length > 5), true);
    await drag(h, await handleAt(h, 'b'), await h.toScreen([4, 3]));
    await frames(h);
    const ends3 = await h.ev(() => __t.ln.ends());
    close((ends3[1][1] - ends3[0][1]) / (ends3[1][0] - ends3[0][0]), -1, 1e-9, 'the line through (0, 7) and (4, 3)');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH17 instant replay: finish() and the player's rebuild give the played picture (${vp})`, async () => {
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
      const now = (a) => () => a;
      const P = (o) => CH17.plane(scene, Object.assign({ x: [-6, 6], y: [-5, 5] }, o));
      window.__cases = {
        planeShow: () => { const T = P({ grid: true, quadrants: true }); return [() => T.show()]; },
        planeSwing: () => { const T = P(); return [() => T.show({ parts: ['x', 'ticks', 'numbers'] }), () => T.swingY(), () => T.show({ parts: ['names', 'origin'] })]; },
        planeShowY: () => { const T = P(); return [() => T.show({ parts: ['x', 'ticks', 'numbers'] }), () => T.show({ parts: ['y', 'ticks', 'numbers'] }), () => T.show({ parts: ['names', 'origin'] })]; },
        planeHide: () => { const T = P({ grid: true }); return [() => T.show(), () => T.hide()]; },
        planeHideEarly: () => { const T = P({ grid: true }); const hide = T.hide(); return [() => T.show(), now(hide)]; },
        planeHideParts: () => { const T = P({ grid: true }); return [() => T.show(), () => T.hide({ parts: ['grid', 'numbers'] })]; },
        point: () => {
          const T = P(); const A = T.point('A', [3, 4], { coords: true, xColor: '#f0ac5f', yColor: '#ee8fc6' });
          return [() => T.show(), () => A.show(), () => A.moveTo([-2, 1]), () => A.moveTo(() => [1, -3])];
        },
        pointHideEarly: () => { const T = P(); const A = T.point('A', [3, 4]); const hide = A.hide(); const h2 = T.hide(); return [() => T.show(), () => A.show(), now(hide), now(h2)]; },
        drops: () => {
          const T = P(); const A = T.point('A', [3, -2], { coords: true });
          const D = T.drops(A, { colorX: '#f0ac5f', colorY: '#ee8fc6', values: true, footNames: { x: 'E', y: 'G' } });
          return [() => T.show(), () => A.show(), () => D.show(), () => A.moveTo([-4, 3])];
        },
        dropsOne: () => { const T = P(); const D = T.drops([2, 3], { to: 'x', mark: false, feet: false }); return [() => T.show({ parts: ['x', 'y'] }), () => D.show(), () => D.hide()]; },
        legs: () => {
          const L = CH17.legs(scene, [-3, -1], [1, 2], { colorRun: '#f0ac5f', colorRise: '#ee8fc6', labels: { run: 'value', rise: 'abs' }, arrows: true });
          return [() => L.show(), () => L.flash(), () => L.flash('run')];
        },
        legsV: () => { const L = CH17.legs(scene, [3, 1], [-2, 3], { corner: 'v', labels: { run: '\\Delta x', rise: (v) => String(v.rise) } }); return [() => L.show()]; },
        legsHideEarly: () => { const L = CH17.legs(scene, [-3, -1], [1, 2], { labels: { run: 'value' } }); const hide = L.hide(); return [() => L.show(), now(hide)]; },
        line: () => { const T = P(); const ln = T.line([-3, -1], [1, 2], { color: '#c7b8f5', name: 'AB', dash: [6, 5] }); return [() => T.show(), () => ln.show()]; },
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
    const EMPTY = ['planeHide', 'planeHideEarly', 'pointHideEarly', 'legsHideEarly'];
    const played = {};
    for (const n of await h.ev(() => Object.keys(__cases))) {
      const runs = {};
      for (const how of ['play', 'instant', 'finish']) {
        const r = runs[how] = await h.ev(([x, w]) => __run(x, w), [n, how]);
        if (EMPTY.includes(n)) { assert.equal(r.left, 0, `${n} (${how}): nothing left on stage`); assert.equal(r.labels, 0, `${n} (${how}): no label left`); }
      }
      assert.equal(runs.instant.snap, runs.play.snap, `${n}: the instant replay matches the played picture`);
      assert.equal(runs.finish.snap, runs.play.snap, `${n}: finish() alone matches the played picture`);
      played[n] = runs.play;
    }
    assert.equal(played.planeSwing.snap, played.planeShowY.snap, 'swingY ends on exactly the y-axis that show draws');
    assert.ok(played.planeHideParts.left > 0, 'hiding some parts keeps the others');
    // the player's own rebuild: 'keep' replays the plane beat instantly; a resize rebuilds it too
    await h.goto(BEAT.plane, 'done');
    await frames(h);
    const shown = await h.ev(() => __snap());
    await h.goto(BEAT.keep, 'done');
    await frames(h);
    assert.equal(await h.ev(() => __snap()), shown, 'the rebuilt plane picture is the played one');
    await h.goto(BEAT.plane, 'done');
    await frames(h);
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
