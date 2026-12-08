// CH9 (src/ch9.js): the pure helpers in Node, then the figures in a browser on the fixture in test/fixture-ch9, driven with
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
const CH9 = require('../src/ch9.js');

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-9, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };

// ---------------------------------------------------------------- pure helpers
test('CH9.area: shoelace area, either orientation', () => {
  assert.equal(CH9.area([[0, 0], [1, 0], [1, 1], [0, 1]]), 1);
  assert.equal(CH9.area([[0, 0], [8, 0], [8, 5], [0, 5]]), 40);
  assert.equal(CH9.area([[0, 0], [4, 0], [0, 3]]), 6);
  assert.equal(CH9.area([[0, 3], [4, 0], [0, 0]]), 6);
  assert.equal(CH9.area([[0, 0], [1, 1], [3, 3]]), 0);
  assert.equal(CH9.area([() => [0, 0], [4, 0], [0, 3]]), 6, 'function points');
});

test('CH9.foot: the foot of a perpendicular, inside or outside the segment', () => {
  let f = CH9.foot([-0.8, 2.5], [-3.5, -2], [3.5, -2]);
  closePt(f.p, [-0.8, -2]); close(f.t, 0.3857, 1e-4); assert.equal(f.inside, true); close(f.d, 4.5);
  f = CH9.foot([3.5, 2], [-3, -2], [1.5, -2]);
  closePt(f.p, [3.5, -2]); close(f.t, 1.4444, 1e-4); assert.equal(f.inside, false); close(f.d, 4);
  f = CH9.foot([1.5, 3], [-3, -2], [1.5, -2]);
  assert.equal(f.inside, true, 'the foot on an endpoint is inside');
  f = CH9.foot([1, 1], [0, 0], [2, 2]);
  closePt(f.p, [1, 1]); close(f.d, 0);
});

test('CH9.heron: s, the four factors, the area and the kind', () => {
  let r = CH9.heron(17, 10, 9);
  assert.equal(r.s, 18); assert.deepEqual(r.f, [18, 1, 8, 9]); close(r.area, 36);
  close(CH9.heron(9, 12, 15).area, 54);
  r = CH9.heron(1000, 1000, 1100);
  assert.equal(r.s, 1550); close(r.area, 459340.56, 0.01); assert.equal(CH9.num(r.area, { dp: 0 }), '459,341');
  close(CH9.heron(5, 5, 6).area, 12); close(CH9.heron(5, 5, 8).area, 12);
  r = CH9.heron(5, 5, 10);
  assert.equal(r.area, 0); assert.equal(r.kind, 'flat');
  r = CH9.heron(4, 4, 10);
  assert.equal(r.area2, -225); assert.ok(Number.isNaN(r.area)); assert.equal(r.kind, 'none');
  close(CH9.heron(4, 10, 10).area, 19.596, 1e-3);
  close(CH9.heron(12, 12, 12).area, 62.354, 1e-3);
  assert.equal(CH9.heron(3, 4, 5).kind, 'triangle');
});

test('CH9.num: rounded, grouped, a true minus', () => {
  assert.equal(CH9.num(459340.8, { dp: 0 }), '459,341');
  assert.equal(CH9.num(12.0), '12');
  assert.equal(CH9.num(56.25, { dp: 2 }), '56.25');
  assert.equal(CH9.num(1296), '1,296');
  assert.equal(CH9.num(3780, { tex: true }), '3{,}780');
  assert.equal(CH9.num(-1), '−1');
  assert.equal(CH9.num(-0.01), '0', 'no minus on a zero');
  assert.equal(CH9.num(2.449), '2.4');
  assert.equal(CH9.num(19.596, { dp: 2 }), '19.6');
  assert.equal(CH9.num(1234567.5, { dp: 1, tex: true }), '1{,}234{,}567.5');
});

test('CH9.onLine and CH9.onCircle: projections clamped to a range', () => {
  const L = CH9.onLine([-4, -1.5], [4, 2.5]);
  const q = L([0, 3]);
  close((q[1] + 1.5) * 8 - (q[0] + 4) * 4, 0, 1e-9, 'on the line');
  closePt(L([20, 20]), [4, 2.5], 1e-9, 'clamped to the end');
  closePt(CH9.onLine([0, 0], [4, 0], { t0: 0.25, t1: 0.75 })([0, 1]), [1, 0]);
  closePt(CH9.onLine([0, 0], [4, 0], { t0: -1, t1: 2 })([-3, 1]), [-3, 0], 1e-9, 'a range past the ends');
  const C = CH9.onCircle([2.5, -2.5], 1, { from: -90, to: 90 });
  closePt(C([4.5, -2.5]), [3.5, -2.5]);
  closePt(C([2.4, 0]), [2.5, -1.5], 1e-9, 'outside the range: the nearer end (90)');
  closePt(C([2.4, -6]), [2.5, -3.5], 1e-9, 'outside the range: the nearer end (-90)');
  const full = CH9.onCircle([0, 0], 2);
  closePt(full([-3, 0]), [-2, 0]);
});

// ---------------------------------------------------------------- browser
const BEAT = { region: 0, regionMove: 1, keep: 2, grid75: 3, grid85: 4, alt: 5, handle: 6, readout: 7, eqs: 8, card: 9, scratch: 10 };
const VPS = ['laptop125', 'phone360'];
let browser, dir;
before(async () => {
  dir = mkdtempSync(join(tmpdir(), 'ch9-fixture-'));
  cpSync(join(root, 'test/fixture-ch9'), dir, { recursive: true });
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
  await page.evaluate(() => { scene.timeScale = 0.35; });
  const h = makeDriver(page, vp, errors);
  h.ctx = ctx;
  h.goto = async (i, s = 'done') => {
    await page.evaluate((k) => { player.goTo(k); }, i);
    await page.waitForFunction(([k, st]) => +document.body.dataset.beat === k && document.body.dataset.mode === st, [i, s], { timeout: 60000 });
    await page.waitForTimeout(150);
  };
  await h.goto(beat, state);
  return h;
}
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const frames = (h) => h.ev(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
// the labels on screen, as text
const texts = async (h) => { await frames(h); return h.ev(() => [...document.querySelectorAll('#labels .lbl')].filter((l) => +l.style.opacity > 0.5).map((l) => l.textContent.replace(/ /g, ' ').replace(/​/g, ''))); };
// play an Anim made by an expression, instantly (finish) or in real time
const play = (h, expr, instant = true) => h.ev(async ([e, inst]) => { scene.instant = inst; try { await scene.play(new Function('return (' + e + ')')()); } finally { scene.instant = false; } }, [expr, instant]);

for (const vp of VPS) {
  test(`CH9.region: show, live area, isometry keeps area, a flip mirrors, play and finish agree (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.region });
    close(await h.ev(() => __t.R.area()), 7);
    assert.ok((await texts(h)).includes('7'), 'the area label reads 7');
    assert.equal(await h.ev(() => __t.R.mobs.every((m) => scene.has(m))), true, 'outline, fill and label on stage');
    assert.equal(await h.ev(() => __t.R.fillMob.el.getAttribute('fill-opacity')), '0.25');
    assert.equal(await h.ev(() => __t.R.line.el.getAttribute('stroke')), '#5cd0b3');
    // a turn and a shift: the area stays put at every sampled frame
    const samples = await h.ev(async () => {
      const R = __t.R, out = [];
      let on = true;
      const tick = () => { if (!on) return; out.push(CH9.area(R.pts())); const p = R.pts(); out.push(Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1])); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      await scene.play(R.isometry({ turn: 70, shift: [1.5, 0.5] }, { runTime: 1.2 }));
      on = false;
      return out;
    });
    assert.ok(samples.length > 10, `sampled ${samples.length / 2} frames`);
    for (let i = 0; i < samples.length; i += 2) { close(samples[i], 7, 1e-9, `area at frame ${i / 2}`); close(samples[i + 1], 4, 1e-9, `side at frame ${i / 2}`); }
    // the end: the centroid turned about itself and moved by the shift
    const c = await h.ev(() => __t.R.centroid());
    closePt(c, [-1 + 1.5, -5 / 6 + 0.5], 1e-9, 'centroid after the motion');
    // a flip across a line: every vertex lands on its mirror image, moving straight across the line
    const flip = await h.ev(async () => {
      const R = __t.R, P0 = R.pts(), p = [0, -4], q = [0, 4], frames = [];
      let on = true;
      const tick = () => { if (!on) return; frames.push(R.pts()); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      await scene.play(R.isometry({ flip: [p, q] }, { runTime: 1 }));
      on = false;
      return { P0, P1: R.pts(), frames, area: R.area() };
    });
    flip.P1.forEach((v, i) => closePt(v, [-flip.P0[i][0], flip.P0[i][1]], 1e-9, `vertex ${i} mirrored`));
    for (const f of flip.frames) f.forEach((v, i) => close(v[1], flip.P0[i][1], 1e-9, 'a fold moves across the line only'));
    close(flip.area, 7, 1e-9, 'the area after the flip');
    // play and finish give the same picture
    const st = await h.ev(async () => {
      const mk = () => CH9.region(scene, [[-3, -2], [1, -2], [-1, 1.5]], { color: '#5cd0b3', label: 'area' });
      const seq = (R) => [R.show(), R.fill('#f0ac5f', { opacity: 0.5 }), R.isometry({ flip: [[1, -2], [-1, 1.5]], turn: 30, shift: [0.5, 0.5] }), R.moveTo([[-4, -3], [0, -3], [-2, 0.5]]), R.flash()];
      const state = (R) => ({ pts: R.pts(), fill: R.fillMob.style.fill, fo: R.fillMob.style.fillOpacity, op: R.fillMob.style.opacity, label: R.label.content, on: R.mobs.map((m) => scene.has(m)), partial: R.line.partial.slice() });
      const A = mk(), B = mk();
      for (const a of seq(A)) await scene.play(a);
      for (const a of seq(B)) a.finish();
      const out = { a: state(A), b: state(B) };
      const C = A.copy({ color: '#b39ddb' });
      out.copy = { pts: C.pts(), on: C.mobs.some((m) => scene.has(m)), stroke: C.line.style.stroke };
      await scene.play(A.hide()); B.hide().finish();
      out.gone = [...A.mobs, ...B.mobs].filter((m) => scene.has(m)).length;
      return out;
    });
    assert.deepEqual(st.a, st.b, 'played and finished states match');
    assert.equal(st.a.fill, '#f0ac5f'); assert.equal(st.a.fo, 0.5); assert.equal(st.a.label, '7');
    assert.deepEqual(st.copy.pts, st.a.pts, 'a copy sits at the same place'); assert.equal(st.copy.on, false, 'not yet shown');
    assert.equal(st.gone, 0, 'hide removes everything');
    await assert.rejects(h.ev(() => __t.R.moveTo([[0, 0], [1, 1]])), /3 vertices/);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH9.region: the player's instant replay lands on the animated picture (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.regionMove });
    const state = () => h.ev(() => ({ R: __t.R.pts(), K: __t.K.pts(), fill: __t.R.fillMob.style.fill, fo: __t.R.fillMob.style.fillOpacity, n: scene.mobs.length }));
    const played = await state();
    await h.goto(BEAT.keep);
    const replayed = await state();
    for (const k of ['R', 'K']) played[k].forEach((p, i) => closePt(replayed[k][i], p, 1e-9, `${k} vertex ${i}`));
    assert.equal(replayed.fill, played.fill); assert.equal(replayed.fo, played.fo); assert.equal(replayed.n, played.n, 'the same mobs on stage');
    closePt(played.R[0], [-4, -3]);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH9.grid: 7.5 by 7.5 counts 56.25; 8 by 5 by rows shows 8, 16, 24, 32, 40; set and morph (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.grid75 });
    assert.equal(await h.ev(() => __t.g.count()), 56.25);
    assert.ok((await texts(h)).includes('56.25'), 'the counter reads 56.25');
    const fr = await h.ev(() => __t.g.cells().map((c) => c.frac));
    assert.equal(fr.length, 64);
    assert.deepEqual([fr.filter((f) => f === 1).length, fr.filter((f) => f === 0.5).length, fr.filter((f) => f === 0.25).length], [49, 14, 1]);
    const corner = await h.ev(() => __t.g.cells().find((c) => c.frac === 0.25).pts);
    closePt(corner[2], [3.75, 3.75], 1e-9, 'the quarter cell reaches the corner');
    // 8 by 5 row by row, sampled every frame
    await h.goto(BEAT.grid85);
    const seen = await h.ev(async () => {
      const g = CH9.grid(scene, [-4, -2.5], [1, 0], [0, 1], 8, 5, { fill: '#f0ac5f', counter: { place: 'hud' }, order: 'row' });
      window.__g2 = g;
      const out = [];
      let on = true;
      const tick = () => { if (!on) return; if (g.counter.scene) out.push(g.counter.el.textContent); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      await scene.play(g.fill());
      on = false;
      out.push(g.counter.el.textContent);
      return out.filter((s, i) => i === 0 || s !== out[i - 1]);
    });
    assert.deepEqual(seen.filter((s) => s !== '0'), ['8', '16', '24', '32', '40'], 'the counter climbs a row at a time');
    // the HUD counter sits inside the stage, clear of the chrome
    const cb = await h.ev(() => { const r = __g2.counter.el.getBoundingClientRect(); return { x: r.x, y: r.y }; });
    const ins = await h.ev(() => scene.baseInsets);
    assert.ok(cb.x >= ins.left && cb.y >= ins.top, 'the counter is inside the chrome insets');
    // finish without playing gives the same end
    const fin = await h.ev(() => {
      const g = CH9.grid(scene, [-4, -2.5], [1, 0], [0, 1], 8, 5, { counter: { place: 'world' } });
      g.fill({ by: 'cell' }).finish();
      scene.render();
      return { n: g.count(), text: g.counter.el.textContent, on: g.mobs.filter((m) => scene.has(m)).length };
    });
    assert.deepEqual(fin, { n: 40, text: '40', on: 41 }, '40 cells and the counter');
    // set: drag-rect calls it every frame; morph: the fish shear
    const s = await h.ev(async () => {
      const g = __g2;
      g.set({ nu: 3, nv: 2, upTo: 'all' });
      const a = g.count();
      g.set({ nu: 2.5, nv: 2 });
      const b = g.count();
      const onStage = g.mobs.filter((m) => scene.has(m)).length;
      const at = () => g.at(1, 1);
      await scene.play(g.morph({ v: [0.6, 1] }, { runTime: 0.5 }));
      await scene.play(g.highlight(0, 0, { color: '#ffffff' }));
      return { a, b, onStage, at: at(), cell: g.cells()[0].pts, n: scene.mobs.length };
    });
    assert.equal(s.a, 6); assert.equal(s.b, 5, 'the shrunk grid keeps its filled cells');
    closePt(s.at, [-4 + 1 + 0.6, -2.5 + 1], 1e-9, 'at() follows the morph');
    closePt(s.cell[3], [-4 + 0.6, -1.5], 1e-9, 'cells follow the morph');
    const un = await h.ev(async () => { await scene.play(__g2.unfill()); return { n: __g2.count(), on: __g2.counter.scene ? 1 : 0 }; });
    assert.deepEqual(un, { n: 0, on: 0 });
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH9.altitude: the obtuse triangle's extension comes and goes under a real drag (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.alt, state: 'exploring' });
    const f = await h.ev(() => __t.alt.foot());
    closePt(f.p, [3.5, -2]); assert.equal(f.inside, false);
    close(await h.ev(() => __t.alt.len()), 4);
    assert.equal(await h.ev(() => __t.alt.ext !== null && __t.alt.extLine.el.getAttribute('opacity') !== '0'), true, 'the dashed extension shows');
    const ext = await h.ev(() => __t.alt.extLine.pts);
    closePt(ext[0], [1.5, -2], 1e-9, 'from B'); closePt(ext[1], [3.5, -2], 1e-9, 'to the foot');
    assert.equal(await h.ev(() => __t.alt.extLine.style.dash), '6 5');
    assert.equal(await h.ev(() => __t.alt.extLine.style.stroke), '#888888');
    assert.ok((await texts(h)).includes('4'), 'the length label');
    assert.ok((await texts(h)).includes('D'), 'the foot is named');
    assert.equal(await h.ev(() => [__t.alt.seg.line, __t.alt.mark, __t.alt.extLine, __t.alt.name, __t.alt.dot].every((m) => scene.has(m))), true);
    // the right-angle mark sits at the foot, toward the base
    const mk = await h.ev(() => __t.alt.mark.pts);
    for (const p of mk) assert.ok(p[0] <= 3.5 + 1e-9 && p[1] >= -2 - 1e-9, 'the mark is in the corner on the base side');
    // drag C back over the segment: the extension goes
    assert.equal(await h.locked(), true);
    await drag(h, await h.toScreen([3.5, 2]), await h.toScreen([-1, 2]));
    const c = await h.ev(() => __t.hC.p());
    closePt(c, [-1, 2], 0.12, 'C followed');
    assert.equal(await h.ev(() => __t.alt.ext), null, 'no extension');
    await frames(h);
    assert.equal(await h.ev(() => __t.alt.extLine.el.getAttribute('opacity')), '0', 'the extension is not drawn');
    closePt(await h.ev(() => __t.alt.foot().p), [c[0], -2], 1e-9, 'the foot followed');
    assert.equal(await h.locked(), false, 'released, so the explore is done');
    // and out again past A
    await drag(h, await h.toScreen(c), await h.toScreen([-3.4, 2]));
    assert.equal(await h.ev(() => __t.alt.ext !== null), true, 'past A the extension is back');
    closePt((await h.ev(() => __t.alt.extLine.pts))[0], [-3, -2], 1e-9, 'now from A');
    // set, then play and finish agree; hide removes it all
    await h.ev(() => __t.alt.set({ color: '#ffffff' }));
    assert.equal(await h.ev(() => __t.alt.seg.line.style.stroke), '#ffffff');
    const st = await h.ev(async () => {
      const mk2 = () => CH9.altitude(scene, [-0.8, 2.5], [-3.5, -2], [3.5, -2], { color: '#ee8fc6', label: 'length', foot: { name: 'E' } });
      const A = mk2(), B = mk2();
      await scene.play(A.show()); B.show().finish();
      const s = (X) => X.mobs.map((m) => scene.has(m) && (m.partial ? m.partial[1] : 1));
      const out = { a: s(A), b: s(B), ext: A.ext, len: A.len() };
      await scene.play(A.hide()); B.hide().finish();
      out.gone = [...A.mobs, ...B.mobs].filter((m) => scene.has(m)).length;
      return out;
    });
    assert.deepEqual(st.a, st.b); assert.equal(st.ext, null); close(st.len, 4.5); assert.equal(st.gone, 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH9.handle: projection, snap, releases, keys and taps with real input (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.handle, state: 'exploring' });
    assert.equal(await h.ev(() => document.querySelectorAll('[data-handle]').length), 4);
    const attrs = await h.ev(() => { const e = document.querySelector('[data-handle="A"]'); return [e.getAttribute('role'), e.getAttribute('tabindex'), e.getAttribute('aria-label')]; });
    assert.deepEqual(attrs, ['slider', '0', 'Drag A along the dashed line']);
    const onLine = (q) => close((q[1] + 1.5) * 8 - (q[0] + 4) * 4, 0, 1e-6, 'A is on its line');
    // three drags of A to points off the line
    const targets = [[1, -2], [-3, 2.5], [3, 3]];
    for (const t of targets) {
      const from = await h.toScreen(await h.ev(() => __t.hA.p()));
      await drag(h, from, await h.toScreen(t));
      onLine(await h.ev(() => __t.hA.p()));
    }
    const rel = await h.ev(() => __t.hA.releases);
    assert.equal(rel.length, 3, 'three drags, three releases');
    rel.forEach(onLine);
    assert.deepEqual(await h.ev(() => __t.hA.lastRelease()), rel[2]);
    assert.equal(await h.ev(() => __rel.length), 3, 'onRelease ran each time');
    closePt(rel[2], [3.4, 2.2], 0.15, 'the last drag ended at the nearest point of the line');
    assert.equal(await h.locked(), false, 'three releases finish the explore');
    // snap 0.5 inside bounds
    await drag(h, await h.toScreen([-2, -3]), await h.toScreen([0.83, -2.71]));
    const b = await h.ev(() => __t.hB.p());
    for (const v of b) close(v * 2, Math.round(v * 2), 1e-9, 'B is on a half');
    closePt(b, [1, -2.5], 1e-9, 'B snapped to the nearest half');
    await drag(h, await h.toScreen(b), await h.toScreen([0, 3]));
    assert.equal((await h.ev(() => __t.hB.p()))[1], -2, 'B stays in its bounds');
    assert.equal(await h.ev(() => document.querySelector('[data-handle="B"]').getAttribute('aria-valuetext')), `x ${await h.ev(() => __t.hB.p()[0])}`);
    // the circle handle stays on its arc
    await drag(h, await h.toScreen(await h.ev(() => __t.hR.p())), await h.toScreen([1, -1]));
    const r = await h.ev(() => __t.hR.p());
    close(Math.hypot(r[0] - 2.5, r[1] + 2.5), 1, 1e-9, 'R on its circle');
    assert.ok(r[0] >= 2.5 - 1e-9, 'R inside its heading range');
    // a tap (touch tap on the phone, a click on the laptop) counts as a release
    const fp = await h.toScreen([-3.5, 2.5]);
    await h.tapAt(fp[0] + 4, fp[1] + 3);
    assert.equal(await h.ev(() => __t.hF.releases.length), 1, 'a tap is a release');
    // arrow keys move by 0.25 (Shift by 1) and count as releases
    const f0 = await h.ev(() => __t.hF.p());
    await h.ev(() => document.querySelector('[data-handle="F"]').focus());
    await h.page.keyboard.press('ArrowRight');
    await h.page.keyboard.press('ArrowUp');
    await h.page.keyboard.press('Shift+ArrowLeft');
    closePt(await h.ev(() => __t.hF.p()), [f0[0] + 0.25 - 1, f0[1] + 0.25], 1e-9, 'keys');
    assert.equal(await h.ev(() => __t.hF.releases.length), 4, 'each key press is a release');
    assert.equal(await h.ev(() => +document.body.dataset.beat), BEAT.handle, 'arrow keys on a handle do not change the beat');
    assert.equal(await h.ev(() => __t.hF.mobs[0].style.opacity), 1, 'the focus ring shows for the keyboard');
    // the handle scales with teaching mode: dot 8 px x uiScale
    const rr = await h.ev(() => +__t.hF.mobs[1].el.getAttribute('r'));
    close(rr, 8 * (await h.ev(() => scene.uiScale)), 1e-6, 'dot radius');
    // locked: a drag does nothing
    await h.ev(() => __t.hA.lock());
    const a0 = await h.ev(() => __t.hA.p());
    await drag(h, await h.toScreen(a0), await h.toScreen([-3, -1]));
    assert.deepEqual(await h.ev(() => __t.hA.p()), a0, 'a locked handle stays');
    assert.equal(await h.ev(() => __t.hA.releases.length), 3);
    // setDraft applies bounds, projection and snap the same way
    await h.ev(() => __t.hB.setDraft([9, -9]));
    assert.deepEqual(await h.ev(() => __t.hB.p()), [4.5, -3.5]);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH9.readout: stacked bars, live values within a frame, mark, inset (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.readout, state: 'exploring' });
    const inset = await h.ev(() => __t.ro.inset());
    if (vp === 'laptop125') assert.deepEqual(Object.keys(inset), ['right']); else assert.deepEqual(Object.keys(inset), ['top']);
    assert.equal(await h.ev(() => __t.ro.value('a')), 9);
    const t0 = await texts(h);
    assert.ok(t0.includes('18'), 'the a² + b² line shows its total, 18');
    assert.ok(t0.some((s) => /a2\s*\+\s*b2/.test(s)), 'the stacked names share a line');
    assert.equal(t0.filter((s) => /^\d+$/.test(s)).length, 2, 'the row without text shows no number');
    // the stacked bar starts where the first ends
    const bars = await h.ev(() => [__t.ro.mobs.filter((m) => m.style && m.style.fill === '#f0ac5f')[0].pts, __t.ro.mobs.filter((m) => m.style && m.style.fill === '#ee8fc6')[0].pts]);
    close(bars[1][0][0], bars[0][1][0], 1e-9, 'end to end'); close(bars[1][0][1], bars[0][0][1], 1e-9, 'on one line');
    // a real drag: the values follow
    await drag(h, await h.toScreen([3, 0]), await h.toScreen([5, 0.6]));
    assert.equal(await h.ev(() => __t.hP.p()[1]), 0);
    const x = await h.ev(() => __t.hP.p()[0]);
    close(await h.ev(() => __t.ro.value('c')), x * x + 9, 1e-9);
    assert.ok((await texts(h)).includes(CH9.num(x * x + 9)), 'the c² number followed the drag');
    // within one frame of a change
    const one = await h.ev(() => new Promise((res) => { __t.hP.setDraft([4, 0]); requestAnimationFrame(() => res([...document.querySelectorAll('#labels .lbl')].map((l) => l.textContent))); }));
    assert.ok(one.includes('25'), 'c² = 25 on the very next frame');
    // the panel fits inside the stage, clear of the chrome
    const box = await h.ev(() => __t.ro.box());
    const ins = await h.ev(() => scene.baseInsets);
    const size = await h.ev(() => scene.size);
    assert.ok(box.x >= ins.left - 0.5 && box.x + box.w <= size.w - ins.right + 0.5 && box.y >= ins.top - 0.5 && box.y + box.h <= size.h - ins.bottom, 'the panel sits inside the insets');
    // mark, rect, flash
    await h.ev(() => __t.ro.mark('c'));
    assert.equal(await h.ev(() => document.querySelectorAll('#hud path[stroke="#58C4DD"]').length), 1, 'a truth-blue frame');
    const rc = await h.ev(() => __t.ro.rect('c'));
    assert.ok(rc.w > 0 && rc.h > 0 && rc.y > box.y);
    await h.ev(() => __t.ro.unmark('c'));
    assert.equal(await h.ev(() => document.querySelectorAll('#hud path[stroke="#58C4DD"]').length), 0);
    const n0 = await h.ev(() => scene.mobs.length);
    await play(h, "__t.ro.flash('b')", false);
    assert.equal(await h.ev(() => scene.mobs.length), n0, 'a flash leaves nothing behind');
    await play(h, '__t.ro.hide()');
    assert.equal(await h.ev(() => __t.ro.mobs.filter((m) => scene.has(m)).length), 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH9.eqs: a rewrite leaves no stray glyphs; inset; narrow stages keep four lines (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.eqs });
    const inset = await h.ev(() => __t.q.inset());
    if (vp === 'laptop125') assert.deepEqual(Object.keys(inset), ['right']); else assert.deepEqual(Object.keys(inset), ['top']);
    assert.deepEqual(await h.ev(() => __t.q.rows()), ['pyth', 'nums']);
    assert.equal(await h.ev(() => __t.q.line('nums').content), '25 = c^2');
    assert.equal(await h.ev(() => document.querySelectorAll('#labels .morph').length), 0, 'no moving glyphs left');
    const t = (await texts(h)).sort();
    assert.deepEqual(t, ['25', '25=c2', 'a2+b2=c2'].sort(), 'only the two lines and the figure label');
    const lines = await h.ev(() => ['pyth', 'nums'].map((id) => { const r = __t.q.line(id).el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }));
    assert.ok(lines[1].y >= lines[0].y + lines[0].h, 'the second line is below the first');
    close(lines[0].x, lines[1].x, 0.5, 'left aligned');
    // the column is inside the stage and clear of the chrome
    const ins = await h.ev(() => scene.baseInsets), size = await h.ev(() => scene.size);
    for (const b of lines) assert.ok(b.x >= ins.left - 1 && b.x + b.w <= size.w - ins.right + 1 && b.y >= ins.top - 1, 'inside');
    // play and finish agree for add, replace and remove
    const st = await h.ev(async () => {
      const run = async (instant) => {
        const q = CH9.eqs(scene, { offset: 200 });
        const go = async (a) => { if (instant) a.finish(); else await scene.play(a); };
        await go(q.add('x = 3', { id: 'x' }).anim);
        await go(q.add('y = x + 1', { id: 'y' }).anim);
        await go(q.replace('y', 'y = 3 + 1', { extra: [q.line('x')], key: [['x', '3']] }));
        await go(q.add('z = 2', { id: 'z' }).anim);
        await go(q.remove('x'));
        scene.render();
        const out = q.rows().map((id) => ({ id, tex: q.line(id).content, at: q.line(id).at.slice(), on: scene.has(q.line(id)) }));
        await go(q.clear());
        out.push(q.mobs.length, scene.mobs.filter((m) => m.el && m.el.classList && m.el.classList.contains('morph')).length);
        return out;
      };
      return { a: await run(false), b: await run(true) };
    });
    assert.deepEqual(st.a, st.b, 'played and finished columns match');
    assert.deepEqual(st.a.slice(0, 2).map((r) => r.tex), ['y = 3 + 1', 'z = 2']);
    // a narrow stage keeps four lines: the oldest fade out from the top
    const many = await h.ev(async () => {
      const q = CH9.eqs(scene, { offset: 0 });
      for (let i = 1; i <= 6; i++) await scene.play(q.add(`x_${i} = ${i}`, { id: 'l' + i }).anim);
      return { rows: q.rows(), onStage: ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'].map((id) => scene.has(q.line(id))) };
    });
    if (vp === 'laptop125') assert.equal(many.rows.length, 6);
    else { assert.deepEqual(many.rows, ['l3', 'l4', 'l5', 'l6']); assert.deepEqual(many.onStage, [false, false, true, true, true, true]); }
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });

  test(`CH9.card: limits, highlight, inset, play and finish agree (${vp})`, async () => {
    const h = await open(vp, { beat: BEAT.card });
    await assert.rejects(h.ev(() => CH9.card(scene, { name: 'x'.repeat(49), text: 'a' })), /49 characters/);
    await assert.rejects(h.ev(() => CH9.card(scene, { name: 'n', text: 'y'.repeat(241) })), /241 characters/);
    await h.ev(() => CH9.card(scene, { name: 'x'.repeat(48), text: 'y'.repeat(240) }));
    const inset = await h.ev(() => __t.c.inset());
    assert.deepEqual(Object.keys(inset), ['top']);
    const box = await h.ev(() => __t.c.box());
    const size = await h.ev(() => scene.size), ins = await h.ev(() => scene.baseInsets);
    assert.ok(box.x >= 0 && box.x + box.w <= size.w && box.y >= ins.top, 'the card is on the stage, below the chrome');
    assert.ok(box.h <= inset.top, 'the inset holds the card');
    const tl = await h.ev(() => { const r = __t.c.textLabel.el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    assert.ok(tl.y + tl.h <= box.y + box.h + 1 && tl.x + tl.w <= box.x + box.w + 1, 'the text sits inside its frame');
    assert.equal(await h.ev(() => getComputedStyle(__t.c.nameLabel.el).fontWeight), '600', 'the name is bold');
    assert.equal(await h.ev(() => [...__t.c.textLabel.el.querySelectorAll('[data-src="hypotenuse"]')].map((s) => s.style.color)[0]), 'rgb(92, 208, 179)', 'the phrase is tinted');
    assert.ok(await h.ev(() => !!__t.c.textLabel.el.querySelector('.katex')), 'the $...$ part is KaTeX');
    await assert.rejects(h.ev(() => __t.c.highlight('triangles', '#ffffff')), /not in the text/);
    const st = await h.ev(async () => {
      const mk = () => CH9.card(scene, { name: 'The Area Postulate', text: 'Every polygonal region has a unique area (a).' }, { place: 'bottom' });
      const A = mk(), B = mk();
      await scene.play(A.show()); await scene.play(A.highlight('(a)', '#f0ac5f'));
      B.show().finish(); B.highlight('(a)', '#f0ac5f').finish();
      scene.render();
      const s = (X) => ({ on: X.mobs.map((m) => scene.has(m)), frame: X.frame.pts, color: X.textLabel.el.querySelector('[data-src="(a)."]').style.color });
      const out = { a: s(A), b: s(B) };
      await scene.play(A.flash());
      await scene.play(A.hide()); B.hide().finish();
      out.gone = [...A.mobs, ...B.mobs].filter((m) => scene.has(m)).length;
      return out;
    });
    assert.deepEqual(st.a, st.b, 'played and finished cards match');
    assert.equal(st.a.color, 'rgb(240, 172, 95)', '"(a)" matched "(a)." and was tinted');
    assert.equal(st.gone, 0);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('CH9.handle: arrow keys move a snapped handle on every press; a numeric snap counts from the low corner of bounds', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const keys = async (id, list) => {
    await h.ev((k) => document.querySelector(`[data-handle="${k}"]`).focus(), id);
    const out = [];
    for (const k of list) { await h.page.keyboard.press(k); out.push(await h.ev((i) => __k[i].p(), id)); }
    return out;
  };
  await h.ev(() => {
    const onX = (q) => { const x = Math.min(4, Math.max(-4, (q[0] - q[1] + 2) / 2)); return [x, 2 - x]; };
    window.__k = {
      // drag-rect: corner (-6, -3.5), whole b and h
      r1: CH9.handle(scene, [2, 1.5], { id: 'r1', label: 'r1', bounds: [-5, -2.5, 6, 3.5], snap: 1 }),
      // snap 0.5 alone, from the origin
      r2: CH9.handle(scene, [1, 1], { id: 'r2', label: 'r2', snap: 0.5 }),
      // on the slanted line x + y = 2, snapped by a function to half units of x
      r3: CH9.handle(scene, [2, 0], { id: 'r3', label: 'r3', project: onX, snap: (q) => { const x = Math.round(q[0] * 2) / 2; return [x, 2 - x]; } }),
      // an explicit snapOrigin
      r4: CH9.handle(scene, [0.2, 0.2], { id: 'r4', label: 'r4', snap: 1, snapOrigin: [0.25, 0.75] }),
    };
  });
  assert.deepEqual(await h.ev(() => __k.r1.p()), [2, 1.5], 'the start keeps h = 5: snapped from the corner of the bounds, not the origin');
  assert.deepEqual(await h.ev(() => __k.r4.p()), [0.25, -0.25], 'snapOrigin');
  const r1 = await keys('r1', ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowDown']);
  assert.deepEqual(r1, [[3, 1.5], [2, 1.5], [2, 2.5], [2, 1.5], [2, 0.5]], 'snap 1: every arrow moves exactly 1');
  assert.equal(await h.ev(() => __k.r1.releases.length), 5, 'each press is a release');
  const r2 = await keys('r2', ['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp']);
  assert.deepEqual(r2, [[0.5, 1], [0.5, 0.5], [1, 0.5], [1, 1]], 'snap 0.5: Left and Down move 0.5 too');
  const r3 = await keys('r3', ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Shift+ArrowLeft']);
  let prev = [2, 0];
  for (const q of r3) {
    close(q[0] + q[1], 2, 1e-9, 'on x + y = 2');
    assert.ok(Math.hypot(q[0] - prev[0], q[1] - prev[1]) > 0.1, `the press moved the point (${prev} to ${q})`);
    prev = q;
  }
  assert.deepEqual(r3.slice(0, 3).map((q) => q[0]), [2.5, 2, 1.5]);
  // at a bound the press still counts, and nothing moves
  await h.ev(() => __k.r1.setDraft([6, 3.5]));
  const edge = await keys('r1', ['ArrowRight']);
  assert.deepEqual(edge, [[6, 3.5]]);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('CH9 review fixes: readout line names, grid fill by kind of cell, a short altitude keeps a small right-angle mark', async () => {
  for (const vp of VPS) {
    const h = await open(vp, { beat: BEAT.scratch });
    // a line named alpha ABCD stacked from two bars
    const ro = await h.ev(() => {
      const ro = CH9.readout(scene, [
        { id: 'abc', tex: '\\alpha\\triangle ABC', name: '\\alpha ABCD', value: () => 6, color: '#5cd0b3', bar: { max: 20 } },
        { id: 'adc', tex: '\\alpha\\triangle ADC', value: () => 4, color: '#b39ddb', stack: 'abc' },
      ]);
      ro.show().finish();
      const two = CH9.readout(scene, [{ id: 'a', tex: 'a', value: () => 1, color: '#5cd0b3' }, { id: 'b', tex: '', value: () => 2, color: '#b39ddb', stack: 'a' }], { place: 'bottom' });
      const labs = ro.mobs.filter((m) => m.content !== undefined).map((m) => m.content);
      const bar = (c) => ro.mobs.filter((m) => m.style && m.style.fill === c)[0].pts;
      return { labs, color: ro.mobs.find((m) => m.content === '\\alpha ABCD').color, a: bar('#5cd0b3'), b: bar('#b39ddb'), two: two.mobs.filter((m) => m.content !== undefined).map((m) => m.content) };
    });
    assert.ok(ro.labs.includes('\\alpha ABCD'), 'the line has its own name');
    assert.ok(!ro.labs.some((s) => s.includes('+')), 'no joined name');
    assert.equal(ro.color.toLowerCase(), '#ffffff', 'the stacked line name is white');
    assert.ok((await texts(h)).some((s) => /^αABCD$/.test(s.replace(/\s/g, ''))), 'αABCD on screen');
    assert.ok((await texts(h)).includes('10'), 'the line total');
    close(ro.b[0][0], ro.a[1][0], 1e-9, 'end to end'); close(ro.b[0][1], ro.a[0][1], 1e-9, 'on one line');
    assert.ok(ro.two.some((s) => /^\\textcolor\{#5cd0b3\}\{a\}$/.test(s)), `an empty tex is left out of the join: ${ro.two}`);
    // whole squares, then halves, then the quarter
    const counts = await h.ev(() => {
      const g = CH9.grid(scene, [-3.75, -3.75], [1, 0], [0, 1], 7.5, 7.5);
      const out = [];
      g.fill({ only: (c) => c.frac === 1 }).finish(); out.push(g.count());
      g.fill({ only: (c) => c.frac === 0.5 }).finish(); out.push(g.count());
      g.fill().finish(); out.push(g.count());
      g.unfill().finish();
      g.fill({ only: (c) => c.frac === 1, upTo: 7 }).finish(); out.push(g.count());
      return out;
    });
    assert.deepEqual(counts, [49, 56, 56.25, 7]);
    // the right-angle mark of a short altitude stays below its top; a long one keeps the 11.2 px square
    const mk = await h.ev(() => {
      const s = CH9.altitude(scene, [0.3, -1.98], [-3.5, -2], [3.5, -2]);
      const L = CH9.altitude(scene, [-0.8, 2.5], [-3.5, -2], [3.5, -2]);
      scene.add(s.mark, L.mark); scene.render();
      return { s: s.mark.pts, L: L.mark.pts, px: 0.7 * 16 * scene.uiScale / scene.cam.s };
    });
    for (const p of mk.s) assert.ok(p[1] <= -2 + 0.45 * 0.02 + 1e-9 && p[1] >= -2 - 1e-9, `the short mark stays under the top: ${p}`);
    close(mk.s[0][0], 0.3, 1e-9, 'the short mark sits at the foot');
    close(mk.L[0][1] + 2, mk.px, 1e-9, 'the long mark keeps its size');
    close(mk.L[2][0] - -0.8, mk.px, 1e-9, 'toward the farther end');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  }
});

test('CH9 figures follow teaching mode: sizes scale with uiScale', async () => {
  const h = await open('laptop125', { mode: 'teach', beat: BEAT.handle, state: 'exploring' });
  assert.equal(await h.ev(() => scene.uiScale), 1.25);
  close(await h.ev(() => +__t.hF.mobs[1].el.getAttribute('r')), 10, 1e-6, 'the dot is 8 x 1.25');
  close(await h.ev(() => +__t.hF.mobs[2].el.getAttribute('r')), 32.5, 1e-6, 'the hit circle is 26 x 1.25');
  await h.goto(BEAT.eqs);
  const fs = await h.ev(() => parseFloat(__t.q.line('pyth').el.style.fontSize));
  close(fs, 25, 0.01, 'eqs text is 20 x 1.25');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
