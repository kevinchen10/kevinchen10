// CH7 (src/ch7.js): the pure helpers in Node, then the figures and widgets in a browser on the fixture in test/fixture-ch7,
// driven with real mouse drags and clicks on a laptop (1093 x 530) and real touch drags and taps on a phone (360 x 740).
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
const CH7 = require('../src/ch7.js');

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-9, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };
const sum = (a) => a.reduce((x, y) => x + y, 0);

// ---------------------------------------------------------------- pure helpers
const SQUARE = [[0, 0], [2, 0], [2, 2], [0, 2]];
const RECT = [[-3, -1.8], [3, -1.8], [3, 1.8], [-3, 1.8]];
const RHOMBUS = [[-2.6, -1.4], [0.9, -1.4], [2.908, 1.467], [-0.592, 1.467]];
const PARA = [[-3, -1.6], [2, -1.6], [3.4, 1.8], [-1.6, 1.8]];
const TRAP = [[-3, -1.5], [3, -1.5], [2, 1.5], [-1, 1.5]];
const ISO = [[-3.2, -1.6], [3.2, -1.6], [1.8, 1.6], [-1.8, 1.6]];
const QUAD = [[-3.6, -2.2], [3.4, -2.6], [2.2, 2.6], [-1.8, 1.8]];
const DART = [[0, 0], [4, 2], [0, 4], [1, 2]];

test('CH7.meet: where two lines cross, null when parallel', () => {
  closePt(CH7.meet([0, 0], [2, 2], [0, 2], [2, 0]), [1, 1]);
  closePt(CH7.meet([-3, -1.6], [3.4, 1.8], [2, -1.6], [-1.6, 1.8]), [0.2, 0.1], 1e-9, 'E of the 7.2 parallelogram');
  closePt(CH7.meet([0, 0], [1, 0], [5, -3], [5, 7]), [5, 0], 1e-9, 'lines, not segments');
  assert.equal(CH7.meet([0, 0], [1, 1], [0, 1], [2, 3]), null);
  assert.equal(CH7.meet([0, 0], [1, 0], [3, 0], [9, 0]), null, 'the same line');
});

test('CH7.parallel: either orientation, within tol degrees', () => {
  assert.equal(CH7.parallel([0, 0], [4, 0], [1, 1], [3, 1]), true);
  assert.equal(CH7.parallel([0, 0], [4, 0], [3, 1], [1, 1]), true, 'opposite orientation');
  assert.equal(CH7.parallel([0, 0], [4, 0], [0, 1], [4, 1.05]), false, '0.7 degrees off');
  assert.equal(CH7.parallel([0, 0], [4, 0], [0, 1], [4, 1.05], 1), true, 'a wider tol');
  assert.equal(CH7.parallel([0, 0], [0, 3], [2, 5], [2, -1]), true, 'upright');
});

test('CH7.angles: interior angles, a reflex one at a dent, either orientation', () => {
  assert.deepEqual(CH7.angles(SQUARE), [90, 90, 90, 90]);
  const q = CH7.angles(QUAD);
  for (const [a, b] of q.map((v, i) => [v, [69.0, 73.7, 91.7, 125.5][i]])) close(a, b, 0.05, 'the 7.1 angles');
  close(sum(q), 360, 1e-6);
  const d = CH7.angles(DART);
  close(d[3], 360 - Math.acos(-0.6) * 180 / Math.PI, 1e-6, 'the dart is reflex at the dent');
  assert.ok(d[3] > 180);
  close(sum(d), 360, 1e-6);
  const back = CH7.angles(DART.slice().reverse());
  close(back[0], d[3], 1e-9, 'clockwise too');
  close(sum(CH7.angles([[0, 0], [4, 0], [1, 3]])), 180, 1e-9, 'a triangle');
});

test('CH7.convex: same turn everywhere, no straight corners, no stars', () => {
  assert.equal(CH7.convex(SQUARE), true);
  assert.equal(CH7.convex(SQUARE.slice().reverse()), true);
  assert.equal(CH7.convex(QUAD), true);
  assert.equal(CH7.convex(DART), false);
  assert.equal(CH7.convex([[0, 0], [1, 0], [2, 0], [1, 2]]), false, 'three in a line');
  assert.equal(CH7.convex([[0, 0], [1, 1], [1, 0], [0, 1]]), false, 'a bow tie');
  const star = [0, 2, 4, 1, 3].map((k) => [Math.cos(k * 72 * Math.PI / 180 + Math.PI / 2), Math.sin(k * 72 * Math.PI / 180 + Math.PI / 2)]);
  assert.equal(CH7.convex(star), false, 'a five-pointed star turns twice');
  assert.equal(CH7.convex([[0, 0], [4, 0], [1, 3]]), true);
});

test('CH7.classify: the five special shapes, an isosceles trapezoid, a plain quadrilateral and the dart', () => {
  const c = (p) => CH7.classify(p);
  let r = c(SQUARE);
  assert.equal(r.best, 'square'); assert.deepEqual(r.names, ['parallelogram', 'rhombus', 'rectangle', 'square']);
  assert.equal(r.parallelPairs, 2); assert.equal(r.equalOpposite, 2); assert.equal(r.equalAll, true); assert.equal(r.anglesEqual, true);
  r = c(RECT);
  assert.equal(r.best, 'rectangle'); assert.deepEqual(r.names, ['parallelogram', 'rectangle']); assert.equal(r.equalAll, false);
  r = c(RHOMBUS);
  assert.equal(r.best, 'rhombus'); assert.deepEqual(r.names, ['parallelogram', 'rhombus']); assert.equal(r.anglesEqual, false);
  r = c(PARA);
  assert.equal(r.best, 'parallelogram'); assert.deepEqual(r.names, ['parallelogram']); assert.equal(r.equalOpposite, 2);
  r = c(TRAP);
  assert.equal(r.best, 'trapezoid'); assert.deepEqual(r.names, ['trapezoid']); assert.equal(r.parallelPairs, 1);
  r = c(ISO);
  assert.equal(r.best, 'isoTrapezoid'); assert.deepEqual(r.names, ['trapezoid', 'isoTrapezoid']); assert.equal(r.equalOpposite, 1);
  r = c(QUAD);
  assert.equal(r.best, 'quadrilateral'); assert.deepEqual(r.names, []); assert.equal(r.parallelPairs, 0); assert.equal(r.convex, true);
  r = c(DART);
  assert.equal(r.best, 'concave'); assert.equal(r.convex, false); assert.deepEqual(r.names, []);
  assert.equal(c([[0, 0], [2, 0], [2, 2.03], [0, 2]]).best, 'rhombus', 'sides within 2% are equal; the angles are not within 0.5 degrees');
  assert.equal(CH7.classify([[0, 0], [2, 0], [2, 2.03], [0, 2]], { ltol: 0.02 }).equalAll, true, '1.5% is within 2%');
  assert.throws(() => CH7.classify([[0, 0], [1, 0], [0, 1]]));
});

test('CH7.round: whole numbers that add up to the total', () => {
  const q = CH7.angles(QUAD);
  assert.deepEqual(CH7.round(q, 360), [69, 74, 92, 125], 'the 7.1 angles');
  assert.deepEqual(CH7.round([1.5, 1.5, 1], 4), [2, 1, 1], 'a tie goes to the earlier index');
  assert.deepEqual(CH7.round([33.4, 33.3, 33.3], 100), [34, 33, 33]);
  assert.deepEqual(CH7.round([60, 60, 60], 180), [60, 60, 60]);
  assert.deepEqual(CH7.round([0.9, 0.9, 0.9], 2), [1, 1, 0], 'fewer than the floors give');
  for (let k = 0; k < 50; k++) {
    const v = [Math.random() * 100, Math.random() * 100, Math.random() * 100];
    const t = Math.round(sum(v));
    assert.equal(sum(CH7.round(v, t)), t);
  }
});

test('CH7.FAMILY and familyRegion: every anchor in its region, in both layouts, with and without the trapezoids', () => {
  const W0 = CH7.FAMILY.wide, T0 = CH7.FAMILY.tall;
  assert.deepEqual(W0.box, [-6.4, -3.6, 6.4, 3.6]);
  assert.deepEqual(T0.box, [-3.6, -8.05, 3.6, 5.0]);
  assert.deepEqual(W0.circles.rect, [-3.45, -0.3, 1.85]);
  assert.deepEqual(W0.circles.rhom, [-1.35, -0.3, 1.85]);
  assert.deepEqual(T0.circles.rect, [0, 0.85, 1.7], 'tall: the rect circle stacked over the rhom circle');
  assert.deepEqual(T0.circles.rhom, [0, -0.85, 1.7]);
  assert.deepEqual(T0.circles.iso, [0, -6.2, 1.2]);
  for (const name of ['wide', 'tall']) {
    const L = CH7.FAMILY[name];
    for (const id of Object.keys(L.anchors)) {
      assert.equal(CH7.familyRegion(name, L.anchors[id]), id, `${name} ${id}`);
      assert.equal(CH7.familyRegion(L, L.anchors[id]), id, `${name} ${id} (layout object)`);
    }
    const noTrap = ['quad', 'para', 'rect', 'rhom'];
    for (const id of ['quad', 'para', 'rect', 'rhom', 'square']) assert.equal(CH7.familyRegion(name, L.anchors[id], noTrap), id, `${name} ${id} without trapezoids`);
    assert.equal(CH7.familyRegion(name, L.anchors.trap, noTrap), 'quad', `${name}: the trapezoid anchor is in the box`);
    assert.equal(CH7.familyRegion(name, L.anchors.iso, noTrap), 'quad', `${name}: so is the isosceles anchor`);
    assert.equal(CH7.familyRegion(name, L.anchors.iso, [...noTrap, 'trap']), 'trap', `${name}: a hidden circle is part of the region around it`);
    assert.equal(CH7.familyRegion(name, L.anchors.square, ['quad', 'para', 'rect']), 'rect', `${name}: no square without the rhombus circle`);
    assert.equal(CH7.familyRegion(name, L.anchors.rect, ['quad']), 'quad');
    assert.equal(CH7.familyRegion(name, [L.box[2] + 0.1, 0]), null, 'outside the box');
    for (const id of Object.keys(L.labels)) {
      assert.ok(L.labels[id].text && L.labels[id].at.length === 2 && L.labels[id].maxW > 0, `${name} label ${id}`);
      if (!L.labels[id].align) assert.equal(CH7.familyRegion(name, L.labels[id].at), id, `${name}: the ${id} label sits in its own region`);
    }
    // each circle fits in the one around it, and the box holds them all
    const inside = (a, b, gap) => Math.hypot(a[0] - b[0], a[1] - b[1]) + a[2] + gap <= b[2];
    for (const id of ['rect', 'rhom']) assert.ok(inside(L.circles[id], L.circles.para, 0.2), `${name}: ${id} inside para`);
    assert.ok(inside(L.circles.iso, L.circles.trap, 0.2), `${name}: iso inside trap`);
    for (const id of ['para', 'trap']) { const [x, y, r] = L.circles[id]; assert.ok(x - r > L.box[0] && x + r < L.box[2] && y - r > L.box[1] && y + r < L.box[3], `${name}: ${id} inside the box`); }
    // the rect-only and rhom-only crescents are as wide as the distance between the two centers: room for "Rectangles"
    assert.ok(Math.hypot(L.circles.rect[0] - L.circles.rhom[0], L.circles.rect[1] - L.circles.rhom[1]) >= 1.7 * (name === 'wide' ? 1.2 : 1), `${name}: crescents wide enough`);
  }
});

// ---------------------------------------------------------------- browser
const BEAT = { poly: 0, pick1: 1, pick2: 2, pickAngle: 3, free: 4, para: 5, rect: 6, hinge: 7, iso: 8, tri: 9, crossBisect: 10, crossPerp: 11, crossEqual: 12, crossAll: 13, family: 14, familyNoTrap: 15, card: 16, keep: 17, scratch: 18 };
const VPS = ['laptop125', 'phone360'];
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ch7-fixture-'));
  cpSync(join(root, 'test/fixture-ch7'), dir, { recursive: true });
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
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player);
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  await h.goto(beat, state);
  await page.evaluate(() => {
    // a synthetic drag through the element's own pointer handlers (client px)
    window.__drag = (el, from, to, steps = 4) => {
      const o = { bubbles: true, pointerId: 77, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1 };
      el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({}, o, { clientX: from[0], clientY: from[1] })));
      for (let i = 1; i <= steps; i++) el.dispatchEvent(new PointerEvent('pointermove', Object.assign({}, o, { clientX: from[0] + (to[0] - from[0]) * i / steps, clientY: from[1] + (to[1] - from[1]) * i / steps })));
      el.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, o, { clientX: to[0], clientY: to[1] })));
    };
    window.__client = (p) => { const r = scene.svg.getBoundingClientRect(), q = scene.cam.toScreen(p); return [r.left + q[0], r.top + q[1]]; };
    window.__frames = () => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  });
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => __frames());
const texts = async (h) => { await frames(h); return h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +l.style.opacity > 0.5).map((l) => l.textContent.replace(/ /g, ' '))); };
const play = (h, expr, instant = true) => h.ev(async ([e, inst]) => { scene.instant = inst; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, [expr, instant]);
const handleAt = (h, sel) => h.center(`[data-handle="${sel}"]`);

for (const vp of VPS) {
  test(`CH7.poly: lookups, segments, marks and items land where the plan says (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.poly });
    assert.deepEqual(await h.ev(() => __t.T.ids), ['A', 'B', 'C', 'D']);
    assert.equal(await h.ev(() => typeof __t.T.p('A')), 'function', 'p(id) is a function point');
    closePt(await h.ev(() => __t.T.pt('C')), [2.2, 2.6]);
    const ang = await h.ev(() => ['A', 'B', 'C', 'D'].map((v) => __t.T.angle(v)));
    assert.deepEqual(ang.map((a) => Math.round(a * 10) / 10), [69, 73.7, 91.7, 125.5]);
    assert.equal(await h.ev(() => __t.T.kind()), 'quadrilateral');
    const e = await h.ev(() => __t.E.p());
    closePt(e, CH7.meet(QUAD[0], QUAD[2], QUAD[1], QUAD[3]), 1e-9, 'E = AC x BD');
    assert.equal(await h.ev(() => __t.T.side('BA') === __t.T.side('AB')), true, 'either orientation');
    assert.equal(await h.ev(() => __t.T.side('DA') === __t.T.seg('A', 'D')), true, 'the closing side');
    assert.equal(await h.ev(() => __t.T.seg('C', 'A') === __t.AC), true, 'seg is cached');
    await assert.rejects(h.ev(() => __t.T.side('AC')), /not a side/);
    assert.equal(await h.ev(() => __t.T.side('DA').line.style.stroke), '#f0ac5f', 'side options');
    // the angle mark is the interior one, without a right-angle square
    close(await h.ev(() => __t.mA.deg()), 69.04, 0.01);
    // names are upright, outside the figure
    assert.ok(await h.ev(() => [...document.querySelectorAll('#labels .lbl')].some((l) => l.textContent === 'D' && l.querySelector('.mathrm'))));
    const nb = await h.ev(() => { const m = __t.T._vertex('D').nameMob, r = m.el.getBoundingClientRect(), s = scene.svg.getBoundingClientRect(); return [r.x + r.width / 2 - s.x, r.y + r.height / 2 - s.y]; });
    const dS = await h.toScreen([-1.8, 1.8]);
    assert.ok(nb[1] < dS[1] && nb[0] < dS[0] + 4, `D is named up and out (${nb} vs ${dS})`);
    // parallel marks: two open arrowheads pointing from B toward C, 8 px apart
    const pr = await h.ev(() => __t.pr.mob.lines.map((l) => l.map((p) => scene.cam.toScreen(p))));
    assert.equal(pr.length, 2);
    const dir = [2.2 - 3.4, 2.6 + 2.6], L = Math.hypot(...dir), u = [dir[0] / L, -dir[1] / L];
    close((pr[1][1][0] - pr[0][1][0]) * u[0] + (pr[1][1][1] - pr[0][1][1]) * u[1], 8, 0.01, 'spacing');
    const arm = Math.hypot(pr[0][0][0] - pr[0][1][0], pr[0][0][1] - pr[0][1][1]);
    close(arm, 10, 0.01, 'arrowhead size');
    assert.ok((pr[0][1][0] - pr[0][0][0]) * u[0] + (pr[0][1][1] - pr[0][0][1]) * u[1] > 0, 'the tip points toward C');
    // ticks and the shade
    assert.equal(await h.ev(() => __t.tk.mob.segs.length), 2);
    assert.equal(await h.ev(() => __t.sh.mob.pts.length), 3);
    // morph: every vertex moves; the marks follow
    await play(h, '__t.T.morph([[-3, -1.8], [3, -1.8], [3, 1.8], [-3, 1.8]], { runTime: 0.3 })', false);
    assert.equal(await h.ev(() => __t.T.kind()), 'rectangle');
    close(await h.ev(() => __t.mA.deg()), 90, 1e-9);
    closePt(await h.ev(() => __t.E.p()), [0, 0], 1e-9, 'E follows the morph');
    const box = await h.ev(() => __t.T.region());
    assert.ok(box[0] < -3 && box[2] > 3 && box[1] < -1.8 && box[3] > 1.8);
    await play(h, '__t.T.hide()');
    assert.equal(await h.ev(() => __t.T.mobs.filter((m) => scene.has(m)).length), 0, 'hide removes everything the figure made');
    assert.deepEqual(await texts(h), []);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH7.pick: real taps pick a side; need 2 drops the oldest; reveal draws blue copies (${vp})`, async () => {
    let h = await open(vp, { beat: BEAT.pick1, state: 'asking' });
    assert.equal(await h.locked(), true);
    assert.equal(await h.ev(() => document.querySelectorAll('[data-pick]').length), 4);
    assert.equal(await h.ev(() => document.querySelector('[data-pick="DA"]').getAttribute('aria-label')), 'side DA');
    const at = (a, b, t = 0.35) => h.ev(([x, y, k]) => { const p = __t.T.pt(x), q = __t.T.pt(y); return __client([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }, [a, b, t]);
    let p = await at('A', 'B');
    await h.tapAt(...p);
    assert.equal(await h.ev(() => __t.w.draft), 'AB');
    assert.equal(await h.ev(() => __t.T.side('AB').line.style.stroke), '#FFFF00', 'the pick turns yellow');
    assert.equal(await h.ev(() => __t.T.side('AB').line.style.width), 3.5, 'at pickWidth');
    p = await at('D', 'A');
    await h.tapAt(...p);
    assert.equal(await h.ev(() => __t.w.draft), 'DA', 'need 1: a new pick replaces the old');
    assert.equal(await h.ev(() => __t.T.side('AB').line.style.stroke), '#FFFFFF');
    await h.tapAt(...p);
    assert.equal(await h.ev(() => __t.w.draft), undefined, 'a second tap takes it back');
    assert.equal(await h.locked(), true);
    await h.tapAt(...(await at('C', 'D')));
    assert.equal(await h.ev(() => document.querySelector('[data-pick="CD"]').getAttribute('aria-pressed')), 'true');
    assert.equal(await h.locked(), false);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    await frames(h);
    // wrong: the blue copy sits on DA, the pick stays yellow, no mark without markWrong
    assert.equal(await h.ev(() => __t.v), 'CD');
    assert.equal(await h.ev(() => __t.T.side('CD').line.style.stroke), '#FFFF00');
    assert.equal(await h.ev(() => __t.w.mobs.filter((m) => m.style && m.style.stroke === '#58C4DD' && scene.has(m)).length), 1, 'one blue copy');
    assert.equal(await h.ev(() => __t.w.mobs.filter((m) => m instanceof E.Glyph).length), 0, 'no cross without markWrong');
    assert.equal(await h.ev(() => __t.w.judge('DA')), false);
    assert.equal(await h.ev(() => document.querySelector('[data-pick="AB"]').getAttribute('tabindex')), '-1', 'locked');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();

    h = await open(vp, { beat: BEAT.pick2, state: 'asking' });
    const at2 = (a, b) => h.ev(([x, y]) => { const p = __t.T.pt(x), q = __t.T.pt(y); return __client([p[0] + (q[0] - p[0]) * 0.3, p[1] + (q[1] - p[1]) * 0.3]); }, [a, b]);
    await h.tapAt(...(await at2('O', 'K')));
    assert.equal(await h.ev(() => __t.w.draft), undefined, 'one of two');
    await h.tapAt(...(await at2('K', 'A')));
    assert.deepEqual(await h.ev(() => __t.w.draft), ['OK', 'KA']);
    await h.tapAt(...(await at2('Y', 'O')));
    assert.deepEqual(await h.ev(() => __t.w.draft), ['KA', 'YO'], 'the oldest pick (OK) is dropped; the draft is in item order');
    assert.equal(await h.ev(() => __t.T.side('OK').line.style.stroke), '#FFFFFF');
    assert.equal(await h.ev(() => __t.w.judge(['YO', 'KA'])), true, 'order does not matter');
    // keyboard: Enter on a focused side picks it (dropping the oldest again)
    await h.ev(() => document.querySelector('[data-pick="AY"]').focus());
    await h.page.keyboard.press('Enter');
    assert.deepEqual(await h.ev(() => __t.w.draft), ['AY', 'YO']);
    await h.ev(() => document.querySelector('[data-pick="KA"]').focus());
    await h.page.keyboard.press(' ');
    assert.deepEqual(await h.ev(() => __t.w.draft), ['KA', 'AY'], 'Space picks too (dropping YO)');
    await h.ev(() => document.querySelector('[data-pick="YO"]').focus());
    await h.page.keyboard.press('Enter');
    assert.deepEqual(await h.ev(() => __t.w.draft), ['KA', 'YO']);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    assert.equal(await h.ev(() => __t.w.mobs.filter((m) => m instanceof E.Glyph && scene.has(m)).length), 2, 'a check beside each pick');
    assert.equal(await h.ev(() => __t.w.mobs.filter((m) => m instanceof E.Glyph && m.style.stroke === '#83c167').length), 2, 'green checks');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();

    h = await open(vp, { beat: BEAT.pickAngle, state: 'asking' });
    // a tap inside the wedge at C (no mark drawn yet) draws a yellow arc there
    const inC = await h.ev(() => { const c = __t.T.pt('C'), b = __t.T.pt('B'), d = __t.T.pt('D'), m = [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2]; return __client([c[0] + (m[0] - c[0]) * 0.18, c[1] + (m[1] - c[1]) * 0.18]); });
    await h.tapAt(...inC);
    assert.equal(await h.ev(() => __t.w.draft), 'C');
    assert.equal(await h.ev(() => { const m = __t.w.mobs.find((x) => x.el && x.el.getAttribute('data-pick') === 'C'); return !!m; }), true);
    assert.equal(await h.ev(() => [...scene.mobs].some((m) => m.parts && m.style.stroke === '#FFFF00')), true, 'a yellow arc at C');
    await h.tapAt(...(await h.ev(() => __client(__t.E.p()))));
    assert.equal(await h.ev(() => __t.w.draft), 'E', 'the point E');
    assert.equal(await h.ev(() => [...scene.mobs].some((m) => m.parts && m.style.stroke === '#FFFF00')), false, 'the arc goes with the pick');
    await h.ev(() => document.querySelector('[data-pick="D"]').focus());
    await h.page.keyboard.press('Enter');
    assert.equal(await h.ev(() => __t.w.draft), 'D');
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    assert.equal(await h.ev(() => [...scene.mobs].some((m) => m.parts && m.style.stroke === '#58C4DD')), true, 'a blue arc at D');
    assert.equal(await h.ev(() => __t.w.mobs.filter((m) => m instanceof E.Glyph && scene.has(m)).length), 1, 'a check');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH7.shape: real drags, keys, and every rule over 200 random drags (${vp})`, async () => {
    const RULES = {
      free: { beat: BEAT.free, minSide: 1.2, minAngle: 20, bounds: [-4.8, -3.4, 4.8, 3.4] },
      para: { beat: BEAT.para, minSide: 1.5, minAngle: 25, bounds: [-4.4, -2.6, 4.4, 2.8] },
      rect: { beat: BEAT.rect, minSide: 0.8, minAngle: 15 },
      hinge: { beat: BEAT.hinge, minSide: 0.8, minAngle: 15 },
      iso: { beat: BEAT.iso, minSide: 0.8, minAngle: 15 },
      tri: { beat: BEAT.tri, minSide: 1.5, minAngle: 20, bounds: [-4.6, -2.6, 4.6, 3.8] },
    };
    for (const name of Object.keys(RULES)) {
      const R = RULES[name];
      const h = await open(vp, { beat: R.beat, state: 'exploring' });
      const hs = await h.ev(() => __t.S.handles.map((H) => H.hit.el.getAttribute('data-handle')));
      const start = await h.ev(() => __t.S.pts());
      // a real drag (mouse on a laptop, touch on a phone) of the first handle
      assert.equal(await h.ev(() => __t.S.draft), undefined);
      const first = hs[0], from = await handleAt(h, first);
      const target = await h.ev(([id, dx]) => { const p = __t.S.pt(id); return __client([p[0] + dx, p[1] + 0.6]); }, [first, name === 'hinge' ? -0.7 : 0.7]);
      await drag(h, from, target);
      assert.notEqual(await h.ev(() => __t.S.draft), undefined, `${name}: a real drag moves the figure`);
      assert.ok(await h.ev(() => __t.S.travel()) > 0.3, `${name}: travel counts`);
      // keyboard: an arrow moves a focused handle
      const before = await h.ev((id) => __t.S.pt(id), hs[hs.length - 1]);
      await h.ev((id) => document.querySelector(`[data-handle="${id}"]`).focus(), hs[hs.length - 1]);
      await h.page.keyboard.press(name === 'hinge' ? 'ArrowUp' : name === 'rect' ? 'ArrowDown' : 'ArrowLeft');
      const after1 = await h.ev((id) => __t.S.pt(id), hs[hs.length - 1]);
      assert.ok(Math.hypot(after1[0] - before[0], after1[1] - before[1]) > 0.01, `${name}: an arrow key moved ${hs[hs.length - 1]}`);
      // 200 random drags through the handles' own pointer handlers
      const out = await h.ev(([nm, Rr, st0]) => {
        const S = __t.S, ids = S.handles.map((H) => H.hit.el.getAttribute('data-handle')), bad = [];
        const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
        const order = Object.keys(S.draft);
        const r0 = d(st0[0], st0[3] || st0[0]);
        let moves = 0, seed = 7;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        for (let k = 0; k < 200; k++) {
          const id = ids[Math.floor(rnd() * ids.length)], H = S.handles[ids.indexOf(id)];
          const p = S.pt(id), q = [p[0] + (rnd() - 0.5) * 6, p[1] + (rnd() - 0.5) * 5];
          const was = JSON.stringify(S.pts());
          __drag(H.hit.el, __client(p), __client(q));
          if (JSON.stringify(S.pts()) !== was) moves++;
          const P = S.pts(), [A, B, C, D] = P, ang = CH7.angles(P);
          const tag = `${nm} drag ${k}`;
          if (!CH7.convex(P)) bad.push(tag + ' not convex');
          for (let i = 0; i < P.length; i++) if (d(P[i], P[(i + 1) % P.length]) < Rr.minSide - 1e-6) bad.push(tag + ' short side');
          if (ang.some((a) => a < Rr.minAngle - 1e-6)) bad.push(tag + ' small angle');
          if (Rr.bounds && P.some((q2) => q2[0] < Rr.bounds[0] - 1e-6 || q2[0] > Rr.bounds[2] + 1e-6 || q2[1] < Rr.bounds[1] - 1e-6 || q2[1] > Rr.bounds[3] + 1e-6)) bad.push(tag + ' out of bounds');
          if (['para', 'rect', 'hinge'].includes(nm) && d(C, [B[0] + D[0] - A[0], B[1] + D[1] - A[1]]) > 1e-9) bad.push(tag + ' C != B + D - A');
          if (nm !== 'free' && nm !== 'tri' && d(A, st0[0]) > 1e-9) bad.push(tag + ' A moved');
          if (nm === 'rect' && ang.some((a) => Math.abs(a - 90) > 1e-6)) bad.push(tag + ' not right');
          if (nm === 'rect' && (Math.abs(B[1] - st0[1][1]) > 1e-9 || Math.abs(D[0] - st0[3][0]) > 1e-9 || B[0] < -1e-9 || B[0] > 4.2 + 1e-9 || D[1] < -0.4 - 1e-9 || D[1] > 2.6 + 1e-9)) bad.push(tag + ' off its line or range');
          if (nm === 'hinge' && (Math.abs(d(A, D) - r0) > 1e-9 || d(B, st0[1]) > 1e-9 || ang[0] < 30 - 1e-6 || ang[0] > 150 + 1e-6)) bad.push(tag + ' hinge');
          if (nm === 'iso' && (Math.abs(d(A, D) - d(B, C)) > 1e-9 || Math.abs(C[1] - D[1]) > 1e-9 || d(B, st0[1]) > 1e-9 || Math.abs(d(A, B) - d(D, C)) < 0.3 - 1e-9 || D[0] < -2.9 - 1e-9 || D[0] > -0.4 + 1e-9 || D[1] < 0.6 - 1e-9 || D[1] > 2.6 + 1e-9)) bad.push(tag + ' iso');
          if (order.length !== P.length) bad.push(tag + ' vertices');
        }
        return { bad: bad.slice(0, 5), nbad: bad.length, moves, moved: S.moved(), kind: S.kind() };
      }, [name, R, start]);
      assert.equal(out.nbad, 0, `${name}: ${out.bad.join('; ')}`);
      assert.ok(out.moves > 60, `${name}: most drags move something (${out.moves})`);
      if (name === 'rect') assert.equal(out.kind === 'rectangle' || out.kind === 'square', true, `rect: ${out.kind}`);
      if (name === 'para') assert.ok(['parallelogram', 'rhombus', 'rectangle', 'square'].includes(out.kind), `para: ${out.kind}`);
      if (name === 'hinge') assert.ok(['rhombus', 'square'].includes(out.kind), `hinge: ${out.kind}`);
      if (name === 'iso') assert.equal(out.kind, 'isoTrapezoid');
      if (name === 'tri') assert.equal(out.kind, 'triangle');
      // progress, then Continue opens
      if (name === 'hinge') assert.ok(await h.ev(() => __t.S.turned()) >= 20, 'turned');
      else if (name === 'iso') assert.ok(await h.ev(() => __t.S.travel()) >= 1);
      else assert.ok(await h.ev(() => __t.S.moved()) >= Math.min(2, hs.length));
      assert.equal(await h.locked(), false, `${name}: the explore is done`);
      // reset slides back to the start exactly
      await play(h, '__t.S.reset({ runTime: 0.2 })', false);
      const back = await h.ev(() => __t.S.pts());
      back.forEach((q, i) => closePt(q, start[i], 1e-9, `${name} reset`));
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    }
  });

  test(`CH7.shape: readout sums add up exactly while dragging; explored state survives a rebuild (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.free, state: 'exploring' });
    const shownSum = () => h.ev(() => { const v = __t.R.values(); return [v.A + v.B + v.C + v.D, v.sum]; });
    assert.deepEqual(await h.ev(() => __t.R.values()), { A: 69, B: 74, C: 92, D: 125, sum: 360 }, 'the 7.1 readout');
    assert.ok((await texts(h)).some((t) => t.includes('corners moved: 0 of 2')));
    for (const [id, dx, dy] of [['A', -0.6, 1.2], ['C', 0.8, 0.4], ['B', 0.3, -0.5], ['D', -0.9, 0.3]]) {
      const from = await handleAt(h, id), to = await h.ev(([i, x, y]) => { const p = __t.S.pt(i); return __client([p[0] + x, p[1] + y]); }, [id, dx, dy]);
      await drag(h, from, to);
      const [s, total] = await shownSum();
      assert.equal(s, 360, `after dragging ${id} the four shown angles add up to 360 (${s})`);
      assert.equal(total, 360);
      // the DOM shows the same numbers
      await frames(h);
      const shown = await h.ev(() => [...document.querySelectorAll('#labels tr[data-row]')].map((r) => r.textContent.replace(/\s/g, '')));
      const v = await h.ev(() => __t.R.values());
      for (const k of ['A', 'B', 'C', 'D']) assert.ok(shown.some((t) => new RegExp(`^∠${k}=${v[k]}[°∘]$`).test(t)), `${k} shows ${v[k]} (${shown})`);
    }
    assert.ok((await texts(h)).some((t) => t.includes('corners moved: 2 of 2')));
    const state = await h.ev(() => __t.S.pts());
    // go on to the next beat: the free beat is replayed as a rebuild, so the explored shape comes back from the store and is locked
    await h.goto(BEAT.para, 'exploring');
    const again = await h.ev(() => player.state.free.state);
    assert.ok(again, 'the explore stored its state');
    const rebuilt = await h.ev(() => { const S = CH7.shape(scene, { A: [-3.6, -2.2], B: [3.4, -2.6], C: [2.2, 2.6], D: [-1.8, 1.8] }); S.setDraft(player.state.free.state); return S.pts(); });
    rebuilt.forEach((q, i) => closePt(q, state[i], 1e-9, 'setDraft restores'));
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH7.cross: every lock holds through real and random drags (${vp})`, async () => {
    for (const [name, beatNo] of [['bisect', BEAT.crossBisect], ['perp', BEAT.crossPerp], ['equal', BEAT.crossEqual], ['all', BEAT.crossAll]]) {
      const h = await open(vp, { beat: beatNo, state: 'exploring' });
      const s0 = await h.ev(() => __t.X.state());
      const hs = await h.ev(() => __t.X.handles.map((H) => H.hit.el.getAttribute('data-handle')));
      assert.deepEqual(hs, name === 'perp' ? ['cross-A', 'cross-B', 'cross-C', 'cross-D'] : ['cross-A', 'cross-B']);
      const from = await handleAt(h, 'cross-A');
      const to = await h.ev(() => { const p = __t.X.p('A')(); return __client([p[0] + 0.5, p[1] + 0.8]); });
      await drag(h, from, to);
      assert.notEqual(await h.ev(() => __t.X.draft), undefined, `${name}: a real drag moved A`);
      await h.ev(() => document.querySelector('[data-handle="cross-B"]').focus());
      const b0 = await h.ev(() => __t.X.p('B')());
      await h.page.keyboard.press('ArrowDown');
      const b1 = await h.ev(() => __t.X.p('B')());
      assert.ok(Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) > 0.01, `${name}: a key moved B`);
      const out = await h.ev(([nm, st0]) => {
        const X = __t.X, bad = [];
        let seed = 11, moves = 0;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const locks = { bisect: nm !== 'perp', perp: nm === 'perp' || nm === 'all', equal: nm === 'equal' || nm === 'all' };
        const rg = { bisect: [[1.2, 4.2], [1.0, 3.2], [25, 155]], perp: [[0.8, 4], [0.8, 2.6], [5, 175]], equal: [[1, 3.5], [1, 3.5], [30, 150]], all: [[1, 3], [1, 3], [5, 175]] }[nm];
        for (let k = 0; k < 200; k++) {
          const H = X.handles[Math.floor(rnd() * X.handles.length)], id = H.hit.el.getAttribute('data-handle').slice(6);
          const p = X.p(id)(), q = [p[0] + (rnd() - 0.5) * 5, p[1] + (rnd() - 0.5) * 5];
          const was = JSON.stringify(X.state());
          __drag(H.hit.el, __client(p), __client(q));
          if (JSON.stringify(X.state()) !== was) moves++;
          const S = X.state(), tag = `${nm} drag ${k}`;
          if (Math.hypot(S.E[0] - st0.E[0], S.E[1] - st0.E[1]) > 1e-12) bad.push(tag + ' E moved');
          if (locks.bisect && (Math.abs(S.ea - S.ec) > 1e-9 || Math.abs(S.eb - S.ed) > 1e-9)) bad.push(tag + ' not bisected');
          if (locks.perp && Math.abs(X.angle() - 90) > 1e-9) bad.push(tag + ' not perpendicular');
          if (locks.perp && Math.abs(((S.deg.a - st0.deg.a) % 360 + 360) % 360) > 1e-9 && Math.abs(((S.deg.a - st0.deg.a) % 360 + 360) % 360 - 360) > 1e-9) bad.push(tag + ' turned');
          if (locks.equal && Math.abs(S.ea + S.ec - S.eb - S.ed) > 1e-9) bad.push(tag + ' not equal');
          for (const v of [S.ea, S.ec]) if (v < rg[0][0] - 1e-9 || v > rg[0][1] + 1e-9) bad.push(tag + ' a out of range');
          for (const v of [S.eb, S.ed]) if (v < rg[1][0] - 1e-9 || v > rg[1][1] + 1e-9) bad.push(tag + ' b out of range');
          if (X.angle() < rg[2][0] - 1e-6 || X.angle() > rg[2][1] + 1e-6) bad.push(tag + ' between');
          // the figure is what the state says
          const Q = X.quad(), h2 = X.halves();
          if (Math.abs(Math.hypot(Q[0][0] - S.E[0], Q[0][1] - S.E[1]) - h2.EA) > 1e-9) bad.push(tag + ' EA');
        }
        const kind = X.kind();
        return { bad: bad.slice(0, 5), nbad: bad.length, moves, kind, moved: X.moved() };
      }, [name, s0]);
      assert.equal(out.nbad, 0, `${name}: ${out.bad.join('; ')}`);
      assert.ok(out.moves > 60, `${name}: most drags move something (${out.moves})`);
      const want = { bisect: ['parallelogram', 'rhombus', 'rectangle', 'square'], perp: null, equal: ['rectangle', 'square'], all: ['square'] }[name];
      if (want) assert.ok(want.includes(out.kind), `${name}: ${out.kind}`);
      assert.equal(await h.locked(), false);
      await play(h, '__t.X.reset({ runTime: 0.2 })', false);
      const s1 = await h.ev(() => __t.X.state());
      for (const k of ['ea', 'ec', 'eb', 'ed']) close(s1[k], s0[k], 1e-9, `${name} reset ${k}`);
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    }
  });

  test(`CH7.family.choice: each anchor tap picks its region; region taps and the reveal (${vp})`, async () => {
    let h = await open(vp, { beat: BEAT.family, state: 'asking' });
    const layout = await h.ev(() => __t.F.layout);
    assert.equal(layout, vp === 'phone360' ? 'tall' : 'wide');
    assert.ok(await h.ev(() => !!document.querySelector('[data-family]')));
    for (const id of ['quad', 'para', 'rect', 'rhom', 'square', 'trap', 'iso']) {
      await h.tap(`[data-region-anchor="${id}"]`);
      assert.equal(await h.ev(() => __t.w.draft), id, `the ${id} anchor`);
      closePt(await h.ev(() => __t.w.dot()), CH7.FAMILY[layout].anchors[id], 1e-9, `the dot sits on the ${id} anchor`);
    }
    assert.equal(await h.ev(() => document.querySelector('[data-region-anchor="rect"]').getAttribute('aria-label')), 'Rectangles');
    // a tap anywhere in a region (not on an anchor)
    const L = CH7.FAMILY[layout];
    const inRect = [L.circles.rect[0] - L.circles.rect[2] * 0.55, L.circles.rect[1] + L.circles.rect[2] * 0.55];
    assert.equal(CH7.familyRegion(layout, inRect), 'rect');
    await h.tapWorld(inRect);
    assert.equal(await h.ev(() => __t.w.draft), 'rect');
    const dp = await h.ev(() => __t.w.dot());
    assert.ok(Math.hypot(dp[0] - inRect[0], dp[1] - inRect[1]) < 0.15, 'the dot is at the tap');
    // keyboard
    await h.ev(() => document.querySelector('[data-region-anchor="square"]').focus());
    await h.page.keyboard.press('Enter');
    assert.equal(await h.ev(() => __t.w.draft), 'square');
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    await frames(h);
    assert.equal(await h.ev(() => __t.w.judge('square')), true);
    assert.equal(await h.ev(() => __t.w.mobs.filter((m) => m instanceof E.Glyph && scene.has(m) && m.style.stroke === '#83c167').length), 1, 'a check by the dot');
    assert.equal(await h.ev(() => [...document.querySelectorAll('#world mask')].length >= 1), true, 'the region is shaded');
    const shade = await h.ev(() => { const g = [...document.querySelectorAll('#world g')].find((x) => x.querySelector('mask')); const p = g.querySelector('path[mask]'); return [p.getAttribute('fill'), p.getAttribute('fill-opacity')]; });
    assert.deepEqual(shade, ['#58C4DD', '0.25']);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();

    h = await open(vp, { beat: BEAT.familyNoTrap, state: 'asking' });
    assert.equal(await h.ev(() => document.querySelectorAll('[data-region-anchor]').length), 5);
    // the empty corner where the trapezoids would be is the box region
    await h.tapWorld(CH7.FAMILY[layout].anchors.trap);
    assert.equal(await h.ev(() => __t.w.draft), 'quad');
    await h.tap('[data-region-anchor="para"]');
    assert.equal(await h.ev(() => __t.w.draft), 'para');
    // 30 px beyond the box's top-right corner (far enough that a phone's touch adjustment does not pull the tap inside)
    const corner = await h.toScreen([L.box[2], L.box[3]]);
    await h.tapAt(Math.min(corner[0] + 30, h.vp.width - 4), Math.max(corner[1] - 30, 4));
    assert.equal(await h.ev(() => __t.w.draft), 'para', 'a tap outside the box changes nothing');
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    assert.equal(await h.ev(() => __t.w.mobs.filter((m) => m instanceof E.Glyph).length), 0, 'no cross without markWrong');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH7.card and CH7.readout: HUD places, insets and docking (${vp})`, async () => {
    for (const mode of ['learn', 'teach']) {
      const h = await open(vp, { mode, beat: BEAT.card });
      const t = await texts(h);
      assert.ok(t.some((s) => s.includes('Rectangle Diagonals Theorem') && s.includes('are equal')), `${t}`);
      const narrow = vp === 'phone360';
      const r = await h.ev(() => __t.C.rect());
      const size = await h.ev(() => scene.size), base = await h.ev(() => scene.baseInsets);
      close(r[2], Math.min(size.w - 64, 760), 1e-6, 'card width');
      close(r[1], base.top + 8, 1e-6, 'card top');
      close(r[0] + r[2] / 2, size.w / 2, 1e-6, 'centered');
      const ui = mode === 'teach' ? 1.25 : 1;
      assert.equal(await h.ev(() => __t.C.text.el.style.fontSize), `${(narrow ? 14 : 17) * ui}px`);
      // the frame is gray and drawn round the text
      assert.equal(await h.ev(() => __t.C.frame.el.getAttribute('stroke')), '#888888');
      const tb = await h.ev(() => { const a = __t.C.text.el.getBoundingClientRect(), s = scene.svg.getBoundingClientRect(); return [a.x - s.x, a.y - s.y, a.width, a.height]; });
      assert.ok(tb[1] >= r[1] && tb[1] + tb[3] <= r[1] + r[3] + 1 && tb[0] >= r[0] && tb[0] + tb[2] <= r[0] + r[2] + 1, `text inside the card (${tb} in ${r})`);
      // readout under it, and its numbers
      assert.deepEqual(await h.ev(() => __t.R.values()), { AC: 7, DB: 7 });
      const rr = await h.ev(() => __t.R.rect());
      assert.ok(rr[1] >= r[1] + r[3], 'the readout sits below the card');
      // the figure is framed below both, once: centered in the room under the readout (the card is not counted twice)
      const fig = await h.ev(() => { const q = __t.T.pts().map((p) => scene.cam.toScreen(p)); return [Math.min(...q.map((a) => a[1])), Math.max(...q.map((a) => a[1]))]; });
      const top = fig[0];
      assert.ok(top > rr[1] + rr[3], 'the figure is clear of the HUD');
      const roomTop = base.top + (await h.ev(() => __t.R.inset().top)), roomBottom = size.h - base.bottom;
      close((fig[0] + fig[1]) / 2, (roomTop + roomBottom) / 2, 3, 'the figure is centered in the room under the readout');
      const nameTop = await h.ev(() => { const sv = scene.svg.getBoundingClientRect(); return Math.min(...__t.T.ids.map((v) => __t.T._vertex(v).nameMob.el.getBoundingClientRect().top - sv.top)); });
      assert.ok(nameTop > rr[1] + rr[3], `the names are clear of the readout (${nameTop})`);
      // on the laptop the height is what limits the frame, so the figure sits right under the readout
      if (!narrow) assert.ok(nameTop - (rr[1] + rr[3]) < 60, `the figure's top name is ${nameTop - (rr[1] + rr[3])} px under the readout`);
      // dock: 0.7 scale against the top edge, text kept
      await play(h, '__t.C.dock({ runTime: 0.2 })', false);
      const d = await h.ev(() => __t.C.rect());
      close(d[2], r[2] * 0.7, 1e-6); close(d[1], base.top + 4, 1e-6);
      assert.equal(await h.ev(() => __t.C.inset().top), Math.ceil(d[1] + d[3] + 8 - base.top));
      await play(h, '__t.C.flash()');
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    }
  });

  test(`CH7.readout: as wide as its table, inside the stage; the free beat frames its figure beside it (${vp})`, async () => {
    for (const mode of ['learn', 'teach']) {
      const h = await open(vp, { mode, beat: BEAT.free, state: 'exploring' });
      const size = await h.ev(() => scene.size), base = await h.ev(() => scene.baseInsets);
      const r = await h.ev(() => __t.R.rect()), ins = await h.ev(() => __t.R.inset());
      assert.ok(r[0] >= base.left - 0.5 && r[0] + r[2] <= size.w - base.right + 0.5, `${mode}: the readout [${r}] lies within ${base.left}..${size.w - base.right}`);
      // the DOM table is the size rect() reports, and every row's right edge is on the stage
      const rows = await h.ev(() => ['A', 'B', 'C', 'D', 'sum', 'n'].map((id) => __t.R.rowRect(id)));
      for (const q of rows) assert.ok(q[0] >= r[0] - 1 && q[0] + q[2] <= r[0] + r[2] + 1 && q[0] + q[2] <= size.w - base.right, `${mode}: row [${q}] inside the readout [${r}]`);
      if (vp === 'phone360') {
        assert.ok(ins.top > 0 && !ins.right, `${mode}: on top on a phone`);
        close(r[0] + r[2] / 2, size.w / 2, 1, `${mode}: centered`);
      } else {
        assert.ok(ins.right > 0 && !ins.top, `${mode}: top-right on a laptop`);
        assert.ok(r[2] < size.w / 3, `${mode}: a top-right readout is narrower than a third of the stage (${r[2]})`);
        close(ins.right, Math.ceil(8 + r[2] + 8), 1, `${mode}: its inset is its own width`);
      }
      // the figure gets the rest of the stage: at least half of it in the direction that limits the frame
      const fig = await h.ev(() => { const q = __t.S.pts().map((p) => scene.cam.toScreen(p)); return [Math.min(...q.map((a) => a[0])), Math.min(...q.map((a) => a[1])), Math.max(...q.map((a) => a[0])), Math.max(...q.map((a) => a[1]))]; });
      const usableW = size.w - base.left - base.right, usableH = size.h - base.top - base.bottom;
      if (vp === 'phone360') assert.ok(fig[2] - fig[0] >= usableW / 2, `${mode}: the figure is ${fig[2] - fig[0]} px wide of ${usableW}`);
      else assert.ok(fig[3] - fig[1] >= usableH / 2, `${mode}: the figure is ${fig[3] - fig[1]} px tall of ${usableH}`);
      assert.ok(vp === 'phone360' ? fig[1] > r[1] + r[3] : fig[2] < r[0], `${mode}: the figure is clear of the readout`);
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    }
  });

  test(`CH7.family: every label at least 12 px, inside its own region, clear of every outline (${vp})`, async () => {
    for (const mode of ['learn', 'teach']) {
      const h = await open(vp, { mode, beat: BEAT.family, state: 'asking' });
      const layout = await h.ev(() => __t.F.layout);
      const L = CH7.FAMILY[layout];
      const labs = await h.ev(() => {
        const sv = scene.svg.getBoundingClientRect();
        return [...document.querySelectorAll('#labels .lbl')].filter((l) => +l.style.opacity > 0.5).map((l) => {
          const b = l.getBoundingClientRect(), pts = [];
          for (let i = 0; i <= 12; i++) {
            const f = i / 12;
            for (const [x, y] of [[b.left + f * b.width, b.top], [b.left + f * b.width, b.bottom], [b.left, b.top + f * b.height], [b.right, b.top + f * b.height]]) pts.push(scene.cam.toWorld([x - sv.left, y - sv.top]));
          }
          return { text: l.textContent.trim(), font: parseFloat(l.style.fontSize), pts };
        });
      });
      const s = await h.ev(() => scene.cam.s);
      const ids = Object.keys(L.labels);
      assert.equal(labs.length, ids.length, `${mode}: ${labs.map((l) => l.text)}`);
      for (const id of ids) {
        const lab = labs.find((l) => l.text === L.labels[id].text);
        assert.ok(lab, `${mode}: the ${id} label is on stage`);
        assert.ok(lab.font >= 12 - 1e-6, `${mode}: ${id} is ${lab.font} px`);
        if (vp === 'phone360' && mode === 'learn') close(lab.font, 13, 1e-6, `${id} keeps its full 13 px on a 360 px phone`);
        for (const p of lab.pts) {
          assert.equal(CH7.familyRegion(layout, p), id, `${mode}: the ${id} label's box reaches [${p}]`);
          for (const k of Object.keys(L.circles)) {
            const c = L.circles[k], d = Math.abs(Math.hypot(p[0] - c[0], p[1] - c[1]) - c[2]) * s;
            assert.ok(d >= 2, `${mode}: the ${id} label is ${d.toFixed(1)} px from the ${k} outline`);
          }
        }
      }
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    }
  });

  test(`CH7 sizes follow scene.uiScale in teaching mode (${vp})`, async () => {
    const h = await open(vp, { mode: 'teach', beat: BEAT.para, state: 'exploring' });
    const r = await h.ev(() => { const H = __t.S.handles[0]; return [H.dot.el.getAttribute('r'), H.hit.el.getAttribute('r')]; });
    assert.deepEqual(r.map(Number), [10, 32.5], 'an 8 px dot and a 26 px hit, x 1.25');
    assert.equal(await h.ev(() => __t.S.poly._vertex('A').nameMob.el.style.fontSize), '23.75px');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH7 instant replay: finish() and the player's rebuild give the played picture (${vp})`, async () => {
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
            if (el.id && /^ch7-mask-/.test(el.id)) el.removeAttribute('id');
            if (el.getAttribute('mask')) el.removeAttribute('mask');
          });
          out.push(c.innerHTML);
        }
        return out.join('\n');
      };
      const Q = { A: [-3.6, -2.2], B: [3.4, -2.6], C: [2.2, 2.6], D: [-1.8, 1.8] };
      const P = () => CH7.poly(scene, Object.keys(Q).map((id) => ({ id, p: Q[id] })), { sides: { AB: { label: 'length' } } });
      const now = (a) => () => a;
      window.__cases = {
        polyShow: () => { const T = P(); return [() => T.show()]; },
        polyAll: () => {
          const T = P(); const E2 = T.point('E', T.meet('A', 'C', 'B', 'D')); const m = T.mark('B', { label: 'measure', color: '#f0ac5f' }); const tk = T.ticks('CD', 1); const pr = T.par('DA', 1); const sh = T.shade(['A', 'B', 'E']);
          return [() => T.show(), () => E2.show(), () => T.seg('A', 'C').show(), () => m.show(), () => tk.show(), () => pr.show(), () => sh.show(), () => T.morph([[-3, -1.8], [3, -1.8], [3, 1.8], [-3, 1.8]])];
        },
        polyHide: () => { const T = P(); const m = T.right('A'); return [() => T.show(), () => m.show(), () => T.hide()]; },
        polyHideEarly: () => { const T = P(); const E2 = T.point('E', [0, 0]); const hide = T.hide(); return [() => T.show(), () => E2.show(), now(hide)]; },
        par: () => { const p = CH7.par(scene, [-3, 0], [3, 1], 3, { color: '#5cd0b3' }); return [() => p.show(), () => p.hide(), () => p.show()]; },
        card: () => { const C = CH7.card(scene, { name: 'Quadrilateral Angle Sum Theorem', text: 'The sum of the angles of a quadrilateral is $360^\\circ$.' }); return [() => C.show(), () => C.flash(), () => C.dock()]; },
        cardBottom: () => { const C = CH7.card(scene, { name: 'Midsegment Theorem', text: 'A midsegment of a triangle is parallel to the third side and half as long.', place: 'bottom' }); return [() => C.show(), () => C.hide()]; },
        readout: () => { const R = CH7.readout(scene, [{ id: 'a', label: '\\angle A', value: () => 69.04, unit: '°' }, { id: 'b', label: '\\angle B', value: () => 290.96, unit: '°' }, { id: 's', label: '\\text{sum}', sum: ['a', 'b'], unit: '°', total: 360 }, { id: 'n', text: () => 'dots moved: 1 of 2' }]); return [() => R.show(), () => R.flash('s')]; },
        family: () => { const F = CH7.family(scene); return [() => F.show(), () => F.shade('rect', { color: '#5cd0b3' }), () => F.label('iso', 'Isosceles trapezoids'), () => F.unshade('rect'), () => F.shade('square')]; },
        familyPart: () => { const F = CH7.family(scene, { show: ['quad', 'para'] }); return [() => F.show(), () => F.add('rect'), () => F.add('rhom'), () => F.shade('para')]; },
        familyHide: () => { const F = CH7.family(scene, { layout: 'tall' }); return [() => F.show(), () => F.shade('trap'), () => F.hide()]; },
        shape: () => { const S = CH7.shape(scene, Q, { mode: 'free' }); return [() => S.show(), () => { S.setDraft({ A: [-3, -2], B: [3, -2], C: [3, 2], D: [-3, 2] }); return S.reset(); }]; },
        shapeLocked: () => { const S = CH7.shape(scene, { A: [-3, -1.6], B: [2, -1.6], C: [3.4, 1.8], D: [-1.6, 1.8] }, { mode: 'parallelogram' }); S.lock(); return [() => S.show(), () => S.hide()]; },
        cross: () => { const X = CH7.cross(scene, { at: [0.2, 0.1], locks: { bisect: true }, a: { deg: 208, ea: 3.62 }, b: { deg: 316.6, eb: 2.48 }, sides: true }); return [() => X.show(), () => X.showSides(), () => { X.setDraft(Object.assign(X.state(), { ea: 2, ec: 2 })); return X.reset(); }]; },
        pick: () => { const T = P(); const w = CH7.pick(scene, T.items({ sides: true, angles: ['A'], points: ['C'] }), { need: 2, markWrong: true }); return [() => T.show(), () => { w.setDraft(['A', 'BC']); w.lock(); return w.reveal(['A', 'CD']); }]; },
        pickHide: () => { const T = P(); const w = CH7.pick(scene, T.items({ angles: true })); return [() => T.show(), () => { w.setDraft('B'); w.lock(); return w.reveal('B'); }, () => w.hide()]; },
        choice: () => { const F = CH7.family(scene); const w = F.choice({ markWrong: true }); return [() => F.show(), () => { w.setDraft('rhom'); w.lock(); return w.reveal('rect'); }]; },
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
        await __frames();
        return { snap: __snap(), left: scene.mobs.length, labels: document.querySelectorAll('#labels .lbl').length };
      };
    });
    const names = await h.ev(() => Object.keys(__cases));
    const EMPTY = ['polyHide', 'polyHideEarly', 'cardBottom', 'familyHide'];
    for (const n of names) {
      const runs = {};
      for (const how of ['play', 'instant', 'finish']) {
        const r = runs[how] = await h.ev(([x, w]) => __run(x, w), [n, how]);
        if (EMPTY.includes(n)) { assert.equal(r.left, 0, `${n} (${how}): nothing is left on stage`); assert.equal(r.labels, 0, `${n} (${how}): no label is left`); }
      }
      assert.equal(runs.instant.snap, runs.play.snap, `${n}: the instant replay matches the played picture`);
      assert.equal(runs.finish.snap, runs.play.snap, `${n}: finish() alone matches the played picture`);
    }
    // the player's own rebuild: 'keep' replays the card beat instantly and keeps its picture
    await h.goto(BEAT.card, 'done');
    await frames(h);
    const shown = await h.ev(() => __snap());
    await h.goto(BEAT.keep, 'done');
    await frames(h);
    assert.equal(await h.ev(() => __snap()), shown, 'the rebuilt card beat is the played one');
    // a resize rebuilds a revealed pick the same way
    await h.goto(BEAT.pick2, 'asking');
    await h.ev(() => __t.w.setDraft(['KA', 'AY']));
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done');
    await frames(h);
    const picked = await h.ev(() => __snap());
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 40, height: size.height - 30 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'done', null, { timeout: 30000 });
    await h.page.setViewportSize(size);
    await h.page.waitForFunction(() => player.rebuilds > 1 && document.body.dataset.mode === 'done', null, { timeout: 30000 });
    await frames(h);
    assert.equal(await h.ev(() => __snap()), picked, 'rebuilt after a resize');
    assert.deepEqual(await h.ev(() => __t.w.draft), ['KA', 'AY']);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}
