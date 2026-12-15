// CH5 (src/ch5.js): the pure helpers in Node, then the figures in a browser on the fixture in test/fixture-ch5, driven with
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
const CH5 = require('../src/ch5.js');

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-9, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };

// ---------------------------------------------------------------- pure helpers
test('CH5.kind: triangle, flat or none from three lengths', () => {
  for (const [a, b, c] of [[7, 4, 4], [5, 6, 3], [3, 4, 5], [4, 6, 8]]) assert.equal(CH5.kind(a, b, c), 'triangle', `${a} ${b} ${c}`);
  for (const [a, b, c] of [[3, 7, 4], [4, 6, 10]]) assert.equal(CH5.kind(a, b, c), 'flat', `${a} ${b} ${c}`);
  for (const [a, b, c] of [[8, 2, 5], [4, 6, 12]]) assert.equal(CH5.kind(a, b, c), 'none', `${a} ${b} ${c}`);
  assert.equal(CH5.kind(3, 4, 7 + 1e-12), 'flat', 'within eps');
  assert.equal(CH5.kind(3, 4, 7 - 1e-3, 1e-2), 'flat', 'a custom eps');
});

test('CH5.apex: the meeting point of two circles, on either side', () => {
  let r = CH5.apex([-2.5, 0], [2.5, 0], 4, 3);
  assert.equal(r.kind, 'triangle'); closePt(r.p, [0.7, 2.4]);
  r = CH5.apex([-3.5, 0], [3.5, 0], 4, 4);
  assert.equal(r.kind, 'triangle'); closePt(r.p, [0, 1.9365], 1e-4);
  r = CH5.apex([-3.5, 0], [3.5, 0], 4, 4, -1);
  closePt(r.p, [0, -1.9365], 1e-4, 'side -1 is the right of P->Q');
  r = CH5.apex([-3.5, 0], [3.5, 0], 3, 4);
  assert.equal(r.kind, 'flat'); closePt(r.p, [-0.5, 0]);
  r = CH5.apex([-4, 0], [4, 0], 2, 5);
  assert.equal(r.kind, 'none'); assert.equal(r.p, null);
  // the distances hold for a tilted base
  r = CH5.apex([1, 1], [4, 5], 4, 3);
  close(Math.hypot(r.p[0] - 1, r.p[1] - 1), 4); close(Math.hypot(r.p[0] - 4, r.p[1] - 5), 3);
  assert.ok((4 - 1) * (r.p[1] - 1) - (5 - 1) * (r.p[0] - 1) > 0, 'side 1 is on the left');
});

test('CH5.gap: how far two circles miss', () => {
  assert.equal(CH5.gap([-4, 0], [4, 0], 2, 5), 1);
  assert.equal(CH5.gap([0, 0], [1, 0], 5, 1), 3);
  assert.equal(CH5.gap([-2.5, 0], [2.5, 0], 4, 3), 0);
  assert.equal(CH5.gap([-3.5, 0], [3.5, 0], 3, 4), 0);
});

test('CH5.opposite: the side opposite a vertex and the vertex opposite a side', () => {
  assert.equal(CH5.opposite('RUM', 'M'), 'RU');
  assert.equal(CH5.opposite('RUM', 'R'), 'UM');
  assert.equal(CH5.opposite('RUM', 'U'), 'RM');
  assert.equal(CH5.opposite('ALE', 'AE'), 'L');
  assert.equal(CH5.opposite('ALE', 'EA'), 'L');
  assert.throws(() => CH5.opposite('RUM', 'X'));
  assert.throws(() => CH5.opposite('RUM', 'RX'));
  assert.throws(() => CH5.opposite('RUM', 'RR'));
  assert.throws(() => CH5.opposite('RUM', 'RUM'));
});

test('CH5.len: a rounded length as KaTeX', () => {
  assert.equal(CH5.len(8), '8');
  assert.equal(CH5.len(5.83), '5.8');
  assert.equal(CH5.len(10, { unit: 'ft' }), '10\\text{ ft}');
  assert.equal(CH5.len(9.42, { unit: 'ft' }), '9.4\\text{ ft}');
  assert.equal(CH5.len(4.667, { unit: 'cm' }), '4.7\\text{ cm}');
  assert.equal(CH5.len(1, { unit: 'cm' }), '1\\text{ cm}');
  assert.equal(CH5.len(3.96, { dp: 2 }), '3.96');
  assert.equal(CH5.len(7.999), '8');
  assert.equal(CH5.len(-0.01), '0');
});

// ---------------------------------------------------------------- browser
const BEAT = { tri: 0, compass3: 1, compass4: 2, ale: 3, ted: 4, roy: 5, ken: 6, keep: 7, choice: 8, scratch: 9 };
const VPS = ['laptop125', 'phone360'];
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ch5-fixture-'));
  cpSync(join(root, 'test/fixture-ch5'), dir, { recursive: true });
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
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
// the labels on screen, as text
const texts = async (h) => { await frames(h); return h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +l.style.opacity > 0.5).map((l) => l.textContent.replace(/\u00a0/g, ' '))); };
// screen box of a label mob
const labBox = (h, expr) => h.ev((e) => { const m = new Function('return (' + e + ')')(); const r = m.el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; }, expr);
const play = (h, expr, instant = true) => h.ev(async ([e, inst]) => { scene.instant = inst; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, [expr, instant]);

for (const vp of VPS) {
  test(`CH5.tri follows a real drag; points, extensions, ticks and marks land where the lessons say (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.tri, state: 'exploring' });
    // the named points
    closePt(await h.ev(() => __t.T.p('M')), [-0.25, 2.2], 1e-9, 'M');
    closePt(await h.ev(() => __t.T.p('P')), [4, 4.4], 1e-9, 'P');
    closePt(await h.ev(() => __t.T.p('D')), [5.5, 0], 1e-9, 'D');
    closePt(await h.ev(() => __t.T.p('E')), [3.68, -2.74], 5e-3, 'E');
    close(await h.ev(() => __t.T.length('B', 'E')), 3.5, 1e-9, 'BE');
    close(await h.ev(() => __t.T.angle('C')), 68.1, 0.05, 'angle C');
    close(await h.ev(() => __t.T.angleAt('B', 'C', 'P')), 68.1, 0.05, 'angle CBP');
    close(await h.ev(() => __t.T.angleAt('B', 'C', 'D')), 128.5, 0.05, 'angle CBD');
    close(await h.ev(() => __t.T.angle('A') + __t.T.angle('B') + __t.T.angle('C')), 180, 1e-9);
    assert.equal(await h.ev(() => __t.T.opposite('C')), 'AB');
    assert.equal(await h.ev(() => __t.T.opposite('CB')), 'A');
    assert.equal(await h.ev(() => __t.T.seg('C', 'A') === __t.T.seg('A', 'C')), true, 'either order');
    assert.equal(await h.ev(() => __t.T.seg('B', 'D') === __t.D), true, 'an extension is a segment of the figure');
    assert.equal(await h.ev(() => typeof __t.T.pt('C')), 'function', 'pt gives the point as given');
    // the gold length label and names are on screen; names are upright
    assert.ok((await texts(h)).includes('5.1'), 'CA = 5.06 shows 5.1');
    assert.ok(await h.ev(() => [...document.querySelectorAll('#labels .lbl')].some((l) => l.textContent === 'M' && l.querySelector('.mathrm'))), 'names are \\mathrm');
    // names sit away from the centroid; the auto side label sits outside the triangle
    const nameC = await labBox(h, "__t.T._vertex('C').nameMob");
    const cScr = await h.toScreen(await h.ev(() => __t.T.p('C')));
    assert.ok(nameC.cy < cScr[1] - 8, 'C is named above C');
    const caLab = await labBox(h, "__t.T.seg('C', 'A').label");
    const caMid = await h.toScreen(await h.ev(() => __t.T.seg('C', 'A').mid()));
    assert.ok(caLab.cx < caMid[0], 'the CA label is on the outside (left) of the side');
    // ticks: one stroke on CM, two on AM, 12 px long
    assert.equal(await h.ev(() => __t.tk1.mob.segs.length), 1); assert.equal(await h.ev(() => __t.tk3.mob.segs.length), 2);
    const tl = await h.ev(() => { const s = __t.tk3.mob.segs[0].map((p) => scene.cam.toScreen(p)); return Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]); });
    close(tl, 12, 0.01, 'tick length in px');
    const tg = await h.ev(() => { const a = __t.tk3.mob.segs[0][0], b = __t.tk3.mob.segs[1][0], p = scene.cam.toScreen(a), q = scene.cam.toScreen(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); });
    close(tg, 5, 0.01, 'tick gap in px');
    // marks
    close(await h.ev(() => __t.aA.deg()), 60.4, 0.05, 'angle A');
    close(await h.ev(() => __t.aX.deg()), 128.5, 0.05, 'the exterior angle');
    // nothing CH5 draws catches the pointer
    assert.equal(await h.ev(() => scene.mobs.filter((m) => m.el && m.el.getAttribute && m.el.getAttribute('pointer-events') !== 'none' && !m.el.matches('.lbl')).length), 1, 'only the drag handle takes pointers');
    // a real drag (mouse on a laptop, touch on a phone): C, M, P, the label, ticks and marks follow
    assert.equal(await h.locked(), true);
    await drag(h, await h.toScreen([-2, 4.4]), await h.toScreen([0, 3]));
    const c = await h.ev(() => __t.T.p('C'));
    closePt(c, [0, 3], 0.08, 'C followed the drag');
    closePt(await h.ev(() => __t.T.p('M')), [(c[0] + 1.5) / 2, c[1] / 2], 1e-9, 'M is still the midpoint');
    const want = (Math.round(Math.hypot(c[0] + 4.5, c[1]) * 10) / 10).toString();
    assert.ok((await texts(h)).includes(want), `the length label reads ${want} after the drag`);
    assert.equal(await h.ev(() => __rel.length), 1, 'released once');
    assert.equal(await h.locked(), false, 'the explore is done');
    const tk = await h.ev(() => __t.tk1.mob.segs[0][0]);
    assert.ok(Math.hypot(tk[0] - (c[0] + (c[0] + 1.5) / 2) / 2, tk[1] - (c[1] + c[1] / 2) / 2) < 0.5, 'the tick moved with CM');
    close(await h.ev(() => __t.aX.deg()), await h.ev(() => __t.T.angleAt('B', 'C', 'D')), 1e-6, 'the mark is live');
    // region holds every named point and extension end
    const box = await h.ev(() => __t.T.region());
    for (const id of ['A', 'B', 'C', 'M', 'P', 'D', 'E']) {
      const p = await h.ev((i) => __t.T.p(i), id);
      assert.ok(p[0] > box[0] && p[0] < box[2] && p[1] > box[1] && p[1] < box[3], `${id} inside the region`);
    }
    // set, flash and hide
    await h.ev(() => __t.T.seg('C', 'A', { unit: 'ft', dp: 2 }));
    const ft = `${CH5.len(await h.ev(() => __t.T.length('C', 'A')), { dp: 2 })} ft`;
    assert.ok((await texts(h)).includes(ft), `seg(a, b, { unit, dp }) restyles the side label to ${ft}`);
    await h.ev(() => __t.T.seg('C', 'A', { unit: '', dp: 1 }));
    await assert.rejects(h.ev(() => __t.T.seg('C', 'A', { ticks: 2 })), /set\(\) cannot change ticks/, 'a key set() does not take throws');
    await h.ev(() => __t.AP.set({ color: '#5cd0b3', dash: '4 4' }));
    await frames(h);
    assert.equal(await h.ev(() => __t.AP.line.el.getAttribute('stroke')), '#5cd0b3');
    const before = await h.ev(() => scene.mobs.length);
    await play(h, '__t.AP.flash()');
    assert.equal(await h.ev(() => scene.mobs.length), before, 'the flash leaves nothing behind');
    await play(h, '__t.T.hide()');
    assert.equal(await h.ev(() => __t.T.mobs.filter((m) => scene.has(m)).length), 0, 'hide removes everything the triangle made');
    assert.deepEqual(await texts(h), [], 'no label is left');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH5.compass: the tip ends on D for both proofs (${vp})`, async () => {
    let h = await open(vp, { beat: BEAT.compass3 });
    const want3 = await h.ev(() => { const C = [-2, 3.4], A = [-3.5, 0], B = [4, 0], r = Math.hypot(A[0] - C[0], A[1] - C[1]), d = Math.hypot(B[0] - C[0], B[1] - C[1]); return [C[0] + r * (B[0] - C[0]) / d, C[1] + r * (B[1] - C[1]) / d]; });
    closePt(await h.ev(() => __t.K.tip()), want3, 1e-6, '05-3 tip');
    closePt(await h.ev(() => __t.K.tip()), [1.233, 1.568], 1e-3, '05-3 D');
    closePt(await h.ev(() => __t.K.at(0)), [-3.5, 0], 1e-9, 'the swing starts at A');
    close(await h.ev(() => __t.T.length('C', 'D')), await h.ev(() => __t.T.length('C', 'A')), 1e-9, 'CD = CA');
    assert.equal(await h.ev(() => scene.has(__t.K.armMob) && scene.has(__t.K.trailMob) && scene.has(__t.K.markMob)), true, 'arm kept, trail and mark drawn');
    assert.equal(await h.ev(() => __t.K.trailMob.style.dash), '6 5');
    assert.equal(await h.ev(() => __t.K.trailMob.style.stroke), '#888888');
    const tr = await h.ev(() => __t.K.trailMob.pts);
    closePt(tr[0], [-3.5, 0], 1e-9, 'trail start'); closePt(tr[tr.length - 1], want3, 1e-9, 'trail end');
    // the angle CAD equals CDA (the isosceles triangle the proof uses)
    close(await h.ev(() => __t.T.angleAt('A', 'C', 'D')), await h.ev(() => __t.T.angleAt('D', 'C', 'A')), 1e-9);
    close(await h.ev(() => __t.T.angleAt('A', 'C', 'D')), 47.9, 0.05);
    // a swing played again (animated) ends in the same place
    await play(h, '__t.K.swing({ runTime: 0.3 })', false);
    closePt(await h.ev(() => __t.K.tip()), want3, 1e-9, 'played again');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();

    h = await open(vp, { beat: BEAT.compass4 });
    const want4 = await h.ev(() => __t.exact.ends()[1]);
    closePt(await h.ev(() => __t.K.tip()), want4, 1e-6, '05-4 tip is AB extended by BC');
    closePt(await h.ev(() => __t.K.tip()), [2.976, 6.976], 1e-3, '05-4 D');
    closePt(await h.ev(() => __t.T.p('D')), [2.98, 6.98], 5e-3, 'extend(B, A, 5.906) gives D');
    assert.equal(await h.ev(() => scene.has(__t.K.armMob)), false, 'keepArm: false fades the arm');
    assert.equal(await h.ev(() => scene.has(__t.arc)), true, 'the static arc is drawn');
    const ap = await h.ev(() => __t.arc.pts);
    const hd = (p) => Math.atan2(p[1] - 2.8, p[0] + 1.2) * 180 / Math.PI;
    close(hd(ap[0]), 25, 1e-6); close(hd(ap[ap.length - 1]), 65, 1e-6);
    const box = await h.ev(() => __t.K.region());
    assert.ok(box[2] > want4[0] && box[3] > want4[1]);
    await play(h, '__t.K.hide()');
    assert.equal(await h.ev(() => __t.K.mobs.filter((m) => scene.has(m)).length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH5.build: triangle, flat and none (${vp})`, async () => {
    let h = await open(vp, { beat: BEAT.ale });
    assert.equal(await h.ev(() => __t.b.kind), 'triangle');
    closePt(await h.ev(() => __t.b.apex), [0.7, 2.4], 1e-9, 'L');
    closePt(await h.ev(() => __t.b.tri.p('L')), [0.7, 2.4], 1e-9, 'L in the triangle');
    assert.equal(await h.ev(() => __t.b.gap), 0);
    let t = await texts(h);
    for (const s of ['A', 'E', 'L', '5 cm', '4 cm', '3 cm']) assert.ok(t.includes(s), `${s} on screen (${t})`);
    close(await h.ev(() => __t.b.tri.angle('L')), 90, 1e-9);
    // the arcs aim at L, 30 degrees each way
    const arcs = await h.ev(() => __t.b.arcs().map((a) => a.pts));
    for (const [pts, c, r] of [[arcs[0], [-2.5, 0], 4], [arcs[1], [2.5, 0], 3]]) for (const p of pts) close(Math.hypot(p[0] - c[0], p[1] - c[1]), r, 1e-9);
    const hP = (p) => Math.atan2(p[1], p[0] + 2.5) * 180 / Math.PI;
    close(hP(arcs[0][0]), Math.atan2(2.4, 3.2) * 180 / Math.PI - 30, 1e-6);
    assert.equal(await h.ev(() => __t.b.base() === __t.b.tri.seg('A', 'E')), true);
    // the base label is below the base, away from L
    const bl = await labBox(h, '__t.b.base().label');
    assert.ok(bl.cy > (await h.toScreen([0, 0]))[1], 'the base label sits below');
    await h.ctx.close();

    h = await open(vp, { beat: BEAT.ted });
    closePt(await h.ev(() => __t.b.apex), [0, Math.sqrt(16 - 12.25)], 1e-9, 'D');
    close(await h.ev(() => __t.b.tri.angle('D')), 122.1, 0.05);
    await h.ctx.close();

    h = await open(vp, { beat: BEAT.roy });
    assert.equal(await h.ev(() => __t.b.kind), 'flat');
    assert.equal(await h.ev(() => __t.b.tri), null);
    closePt(await h.ev(() => __t.b.apex), [-0.5, 0], 1e-9, 'O');
    t = await texts(h);
    for (const s of ['R', 'Y', 'O', '7 cm', '3 cm', '4 cm']) assert.ok(t.includes(s), `${s} on screen (${t})`);
    // the bars lie end to end 4 px above the base and cover RY exactly
    const bars = await h.ev(() => __t.b.bars.map((s) => s.ends().map((p) => scene.cam.toScreen(p))));
    const R = await h.toScreen([-3.5, 0]), Y = await h.toScreen([3.5, 0]), O = await h.toScreen([-0.5, 0]);
    close(bars[0][0][0], R[0], 1e-6); close(bars[0][1][0], O[0], 1e-6); close(bars[1][0][0], O[0], 1e-6); close(bars[1][1][0], Y[0], 1e-6);
    for (const b of bars) for (const p of b) close(R[1] - p[1], 4, 1e-6, '4 px above');
    close(await h.ev(() => __t.b.bars[0].len() + __t.b.bars[1].len()), 7, 1e-9);
    // the arcs aim along the base at the meeting point
    const ra = await h.ev(() => __t.b.arcs()[0].pts);
    close(Math.atan2(ra[0][1], ra[0][0] + 3.5) * 180 / Math.PI, -60, 1e-6);
    await h.ctx.close();

    h = await open(vp, { beat: BEAT.ken });
    assert.equal(await h.ev(() => __t.b.kind), 'none');
    assert.equal(await h.ev(() => __t.b.apex), null);
    assert.equal(await h.ev(() => __t.b.gap), 1);
    t = await texts(h);
    assert.ok(t.includes('1 cm'), `the gap reads 1 cm (${t})`);
    assert.ok(t.includes('8 cm') && t.includes('K') && t.includes('E') && !t.includes('N'), `${t}`);
    // the brace spans (-2, 0) to (-1, 0), above the base, in grey
    const br = await h.ev(() => __t.b.brace.pts);
    closePt([br[0][0], 0], [-2, 0], 1e-9); closePt([br[br.length - 1][0], 0], [-1, 0], 1e-9);
    assert.ok(br.every((p) => p[1] > 0), 'above the base');
    assert.equal(await h.ev(() => __t.b.brace.style.stroke), '#888888');
    const gl = await labBox(h, '__t.b.gapLabel');
    assert.ok(gl.cy < (await h.toScreen([0, 0]))[1] - 10, 'the gap label sits above the brace');
    await play(h, '__t.b.hide()');
    assert.equal(await h.ev(() => __t.b.mobs.filter((m) => scene.has(m)).length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH5.build: ROY and KEN labels clear the arcs in both modes (${vp})`, async () => {
    // how many arc segments cross a label's screen box (grown by 2 px)
    const crossings = (h, expr) => h.ev((e) => {
      const m = new Function('return (' + e + ')')(), r = m.el.getBoundingClientRect();       // cam.toScreen gives page px, like this box
      const x0 = r.x - 2, y0 = r.y - 2, x1 = r.x + r.width + 2, y1 = r.y + r.height + 2;
      const hit = (a, b) => {
        let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
        for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) {
          if (Math.abs(p) < 1e-12) { if (q < 0) return false; continue; }
          const t = q / p; if (p < 0) { if (t > t1) return false; t0 = Math.max(t0, t); } else { if (t < t0) return false; t1 = Math.min(t1, t); }
        }
        return true;
      };
      let n = 0;
      for (const arc of __t.b.arcs()) { const q = arc.pts.map((p) => scene.cam.toScreen(p)); for (let i = 1; i < q.length; i++) if (hit(q[i - 1], q[i])) n++; }
      return n;
    }, expr);
    const nameOf = (letter) => `[...scene.mobs].find((m) => m.el && m.el.matches && m.el.matches('.lbl') && m.el.textContent === '${letter}')`;
    for (const mode of ['learn', 'teach']) {
      let h = await open(vp, { mode, beat: BEAT.roy });
      const bx = await labBox(h, '__t.b.base().label');
      const want = await h.toScreen([1.5, 0]);
      close(bx.cx, want[0], 0.5, `${mode}: the ROY base label is centered at x = 1.5`);
      assert.equal(await crossings(h, '__t.b.base().label'), 0, `${mode}: no arc crosses 7 cm`);
      const o = await labBox(h, nameOf('O')), O = await h.toScreen([-0.5, 0]);
      assert.ok(o.cy > O[1] && o.cx > O[0], `${mode}: O is named below the base, toward Y`);
      assert.equal(await crossings(h, nameOf('O')), 0, `${mode}: no arc crosses the name O`);
      for (const i of [0, 1]) assert.equal(await crossings(h, `__t.b.bars[${i}].label`), 0, `${mode}: no arc crosses bar label ${i}`);
      assert.deepEqual(h.errors, []);
      await h.ctx.close();

      h = await open(vp, { mode, beat: BEAT.ken });
      const kb = await labBox(h, '__t.b.base().label');
      close(kb.cx, (await h.toScreen([1.5, 0]))[0], 0.5, `${mode}: the KEN base label is centered at x = 1.5`);
      assert.equal(await crossings(h, '__t.b.base().label'), 0, `${mode}: no arc crosses 8 cm`);
      assert.equal(await crossings(h, '__t.b.gapLabel'), 0, `${mode}: no arc crosses 1 cm`);
      assert.deepEqual(h.errors, []);
      await h.ctx.close();
    }
  });

  test(`CH5 figures take real taps through W.choice (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.choice, state: 'asking' });
    assert.equal(await h.locked(), true);
    // a tap on side AE (a third of the way along, clear of its label)
    const pAE = await h.toScreen([-0.8, 0]);
    await h.tapAt(pAE[0], pAE[1]);
    assert.equal(await h.ev(() => __t.w.draft), 'AE');
    assert.equal(await h.ev(() => __t.T.seg('A', 'E').line.style.stroke), '#ffff00', 'the picked side turns yellow');
    // a tap on side AL, then on the angle mark at L
    const pAL = await h.toScreen(await h.ev(() => { const a = __t.T.p('A'), l = __t.T.p('L'); return [a[0] + (l[0] - a[0]) * 0.35, a[1] + (l[1] - a[1]) * 0.35]; }));
    await h.tapAt(pAL[0], pAL[1]);
    assert.equal(await h.ev(() => __t.w.draft), 'AL');
    assert.equal(await h.ev(() => __t.T.seg('A', 'E').line.style.stroke), '#FFFFFF', 'the other side is white again');
    const pL = await h.toScreen(await h.ev(() => __t.mL.mid(0.7)));
    await h.tapAt(pL[0], pL[1]);
    assert.equal(await h.ev(() => __t.w.draft), 'L');
    assert.equal(await h.ev(() => __t.mL.style.stroke), '#ffff00', 'the mark turns yellow');
    assert.equal(await h.locked(), false);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH5 sizes follow scene.uiScale in teaching mode (${vp})`, async () => {
    const h = await open(vp, { mode: 'teach', beat: BEAT.tri, state: 'exploring' });
    assert.equal(await h.ev(() => scene.uiScale), 1.25);
    assert.equal(await h.ev(() => __t.T._vertex('A').nameMob.el.style.fontSize), '23.75px', 'names: 19 px x 1.25');
    assert.equal(await h.ev(() => __t.T.seg('C', 'A').label.el.style.fontSize), '21.25px', 'side labels: 17 px x 1.25');
    const tl = await h.ev(() => { const s = __t.tk1.mob.segs[0].map((p) => scene.cam.toScreen(p)); return Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]); });
    close(tl, 15, 0.01, 'ticks: 12 px x 1.25');
    const off = await h.ev(() => { const m = __t.T._vertex('C').nameMob, p = scene.cam.toScreen(__t.T.p('C')), r = m.el.getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(); return Math.hypot(r.x + r.width / 2 - s.x - p[0], r.y + r.height / 2 - s.y - p[1]); });
    assert.ok(off > 16 * 1.25, `the name keeps its gap (${off})`);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH5 instant replay: finish() and the player's rebuild give the played picture (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    await h.ev(() => {
      // a picture of the stage: every element with its attributes, styles in their canonical form
      window.__snap = () => {
        const out = [];
        for (const id of ['world', 'hud', 'labels']) {
          const c = document.getElementById(id).cloneNode(true);
          const orig = [...document.getElementById(id).querySelectorAll('*')];
          [...c.querySelectorAll('*')].forEach((el, i) => {
            const css = orig[i].style ? orig[i].style.cssText : '';
            if (css) el.setAttribute('style', css); else el.removeAttribute('style');
          });
          out.push(c.innerHTML);
        }
        return out.join('\n');
      };
      const F = {
        P: () => CH5.tri(scene, [{ id: 'A', p: [-4.5, 0] }, { id: 'B', p: [1.5, 0] }, { id: 'C', p: [-2, 4.4] }], { sides: { AB: { label: 'length', ticks: 2 }, BC: { label: (l) => `${l.toFixed(2)}` } } }),
      };
      // each case builds a fresh figure and returns thunks, in order; each thunk makes its Anim just before it runs, so a hide() is
      // made after the show() it follows has played (the ...Early cases make their hide() before anything is on stage).
      // A case may list in __gone the mobs that must be off stage at the end.
      const now = (a) => () => a;
      window.__cases = {
        triShow: () => { const T = F.P(); return [() => T.show()]; },
        triAll: () => {
          const T = F.P(); const M = T.point('M', [-0.25, 2.2]); const D = T.extend('B', 'A', 4, { name: 'D' }); const m = T.mark('A', { label: 'measure', color: '#f0ac5f' });
          return [() => T.show(), () => M.show(), () => D.show(), () => m.show(), () => T.seg('A', 'C').flash(), () => T.hide()];
        },
        triHideEarly: () => {
          const T = F.P(); const M = T.point('M', [-0.25, 2.2]); const m = T.mark('A', { label: 'measure', color: '#f0ac5f' }); const hide = T.hide();
          return [() => T.show(), () => M.show(), () => m.show(), now(hide)];
        },
        triPartHide: () => { const T = F.P(); const M = T.point('M', [-0.25, 2.2]); window.__gone = M.mobs; return [() => T.show(), () => M.show(), () => M.hide()]; },
        pointHideEarly: () => { const T = F.P(); const M = T.point('M', [-0.25, 2.2]); const hide = M.hide(); window.__gone = M.mobs; return [() => T.show(), () => M.show(), now(hide)]; },
        segShowFlash: () => { const S = CH5.seg(scene, [-3, -3], [3, -2], { label: 'length', unit: 'ft', ticks: 1, color: '#ee8fc6', dash: '6 5' }); return [() => S.show(), () => S.flash()]; },
        segFlashEarly: () => { const S = CH5.seg(scene, [-3, -3], [3, -2], { label: 'length', unit: 'ft', ticks: 1 }); const f = S.flash(); return [() => S.show(), now(f)]; },
        segHide: () => { const S = CH5.seg(scene, [-3, -3], [3, -2], { label: 'a' }); return [() => S.show(), () => S.hide()]; },
        segHideEarly: () => { const S = CH5.seg(scene, [-3, -3], [3, -2], { label: 'a', ticks: 2 }); const hide = S.hide(); return [() => S.show(), now(hide)]; },
        ticks: () => { const t = CH5.ticks(scene, [0, 0], [3, 3], 3, { color: '#5cd0b3' }); return [() => t.show(), () => t.hide(), () => t.show()]; },
        ticksHideEarly: () => { const t = CH5.ticks(scene, [0, 0], [3, 3], 3); const hide = t.hide(); return [() => t.show(), now(hide)]; },
        compass: () => { const K = CH5.compass(scene, [-2, 3.4], Math.hypot(1.5, 3.4), { from: [-3.5, 0], to: [4, 0] }); const a = K.trailArc(); return [() => K.swing(), () => a.show()]; },
        compassNoArm: () => { const K = CH5.compass(scene, [-1.2, 2.8], 5.906, { from: [4, 0], to: 45, keepArm: false, dir: 'ccw' }); return [() => K.swing(), () => K.hide()]; },
        compassHideEarly: () => {
          const K = CH5.compass(scene, [-2, 3.4], Math.hypot(1.5, 3.4), { from: [-3.5, 0], to: [4, 0] }); const a = K.trailArc(); const hideArc = a.hide(), hide = K.hide();
          return [() => K.swing(), () => a.show(), now(hideArc), () => a.show(), now(hide)];
        },
        buildALE: () => { const b = CH5.build(scene, [-2.5, 0], [2.5, 0], 4, 3, { names: { P: 'A', Q: 'E', X: 'L' } }); return [() => b.show()]; },
        buildROY: () => { const b = CH5.build(scene, [-3.5, 0], [3.5, 0], 3, 4, { names: { P: 'R', Q: 'Y', X: 'O' } }); return [() => b.show()]; },
        buildKEN: () => { const b = CH5.build(scene, [-4, 0], [4, 0], 2, 5, { names: { P: 'K', Q: 'E', X: 'N' } }); return [() => b.show()]; },
        buildKENhide: () => { const b = CH5.build(scene, [-4, 0], [4, 0], 2, 5, { names: { P: 'K', Q: 'E', X: 'N' } }); return [() => b.show(), () => b.hide()]; },
        buildALEhideEarly: () => { const b = CH5.build(scene, [-2.5, 0], [2.5, 0], 4, 3, { names: { P: 'A', Q: 'E', X: 'L' } }); const hide = b.hide(); return [() => b.show(), now(hide)]; },
        buildROYhideEarly: () => { const b = CH5.build(scene, [-3.5, 0], [3.5, 0], 3, 4, { names: { P: 'R', Q: 'Y', X: 'O' } }); const hide = b.hide(); return [() => b.show(), now(hide)]; },
      };
      window.__run = async (name, how) => {
        scene.clear(); scene.render();
        window.__gone = null;
        const steps = __cases[name]();
        for (const step of steps) {
          const a = step();
          if (how === 'finish') a.finish();                      // never played: finish() alone
          else if (how === 'instant') { scene.instant = true; await scene.play(a); scene.instant = false; }
          else { scene.timeScale = 0.15; await scene.play(a); scene.timeScale = 1; }
        }
        scene.render();
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return { snap: __snap(), left: scene.mobs.length, labels: document.querySelectorAll('#labels .lbl').length, gone: (__gone || []).filter((m) => scene.has(m)).length };
      };
    });
    const names = await h.ev(() => Object.keys(__cases));
    // these cases end with everything hidden
    const EMPTY = ['triAll', 'triHideEarly', 'segHide', 'segHideEarly', 'ticksHideEarly', 'compassNoArm', 'compassHideEarly', 'buildKENhide', 'buildALEhideEarly', 'buildROYhideEarly'];
    for (const n of names) {
      const runs = {};
      for (const how of ['play', 'instant', 'finish']) {
        const r = runs[how] = await h.ev(([x, w]) => __run(x, w), [n, how]);
        if (EMPTY.includes(n)) {
          assert.equal(r.left, 0, `${n} (${how}): nothing is left on stage`);
          assert.equal(r.labels, 0, `${n} (${how}): no label is left`);
        }
        assert.equal(r.gone, 0, `${n} (${how}): the hidden part is off stage`);
      }
      assert.equal(runs.instant.snap, runs.play.snap, `${n}: the instant replay matches the played picture`);
      assert.equal(runs.finish.snap, runs.play.snap, `${n}: finish() alone matches the played picture`);
    }
    // the player's own rebuild: the next beat replays the KEN build instantly and keeps it on stage
    await h.goto(BEAT.ken, 'done');
    await frames(h);
    const shown = await h.ev(() => __snap());
    await h.goto(BEAT.keep, 'done');
    await frames(h);
    assert.equal(await h.ev(() => __snap()), shown, 'the rebuilt KEN picture is the played one');
    await h.goto(BEAT.ale, 'done');
    await frames(h);
    const ale = await h.ev(() => __snap());
    // a resize rebuilds the same beat; going back to the size gives the same picture again
    const size = h.page.viewportSize();
    await h.page.setViewportSize({ width: size.width - 40, height: size.height - 30 });
    await h.page.waitForFunction(() => player.rebuilds > 0 && document.body.dataset.mode === 'done', null, { timeout: 20000 });
    await h.page.setViewportSize(size);
    await h.page.waitForFunction(() => player.rebuilds > 1 && document.body.dataset.mode === 'done', null, { timeout: 20000 });
    await frames(h);
    assert.equal(await h.ev(() => __snap()), ale, 'rebuilt after a resize');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}
