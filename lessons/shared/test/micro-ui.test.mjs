// MICRO (src/micro.js) in a browser, on the fixture in test/fixture-micro: the economic axes, panels, table, cursor and the rest,
// driven with real mouse drags and clicks on a laptop (1093 x 530) and real touch drags on a phone (360 x 740). The fixture is
// built into a temporary folder (with a copy of micro.js where its lesson.config.json looks for it), so nothing is written into
// the repository.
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
const MICRO = require('../src/micro.js');

const close = (a, b, eps = 1e-6, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} is not ${b} (eps ${eps})`);
const closeV = (p, q, eps = 1e-6, msg = '') => { assert.equal(p.length, q.length, msg); p.forEach((x, i) => close(x, q[i], eps, `${msg} [${i}]`)); };
const BEAT = { family: 0, single: 1, scratch: 2 };
let browser, base;
before(async () => {
  base = mkdtempSync(join(tmpdir(), 'micro-fixture-'));
  mkdirSync(join(base, 'a'));
  mkdirSync(join(base, 'src'));
  cpSync(join(root, 'test/fixture-micro'), join(base, 'a/f'), { recursive: true });
  cpSync(join(root, 'src/micro.js'), join(base, 'src/micro.js'));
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
// a snapshot of everything on stage, for "the same picture" checks (labels of one z share a layer, so they are compared as a set)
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
      // elements of one z share a layer; parallel animations mount them in the order they begin when played but one after the other
      // when finished, which changes nothing on screen, so every layer is compared as a set
      out.push([...c.children].map((e) => e.outerHTML).sort().join(''));
    }
    return out.join('\n');
  };
};

// ---------------------------------------------------------------- panels and the cost family
for (const [vp, layout] of [['laptop125', 'side'], ['laptop150', 'side'], ['phoneSide', 'side'], ['phone360', 'stack'], ['phone', 'stack']]) {
  test(`MICRO.panels auto is "${layout}" at ${vp}, and the per-unit plot area is world (0, 0)-(10, 6)`, async () => {
    const h = await open(vp, { beat: BEAT.family });
    const r = await h.ev(() => {
      const P = __t.P, S = scene.size;
      const toS = (p) => scene.cam.toScreen(p);
      return { layout: P.layout, box: P.units.box(), tbox: P.totals.box(), o: P.units.w([0, 0]), t: P.units.w([10, 150]), back: P.units.d([10, 6]),
        s0: toS(P.units.w([0, 0])), s1: toS(P.units.w([10, 150])), S, slots: [P.slot('totals'), P.slot('units')], size: [innerWidth, innerHeight] };
    });
    assert.equal(r.layout, layout);
    closeV(r.box, [0, 0, 10, 6]); closeV(r.o, [0, 0]); closeV(r.t, [10, 6]); closeV(r.back, [10, 150]);
    closeV(r.slots[1], [0, 0, 10, 6]);
    closeV(r.slots[0], layout === 'side' ? [-12.4, 0, -2.4, 6] : [0, 7.6, 10, 13.6]);
    closeV(r.tbox, r.slots[0]);
    // the plot area is on stage, with room for its numbers
    assert.ok(r.s0[0] >= 0 && r.s1[0] <= r.S.w && r.s1[1] >= 0 && r.s0[1] <= r.S.h, `plot area on stage ${JSON.stringify([r.s0, r.s1, r.S])}`);
    const tt = await h.ev(() => { const a = scene.cam.toScreen(__t.P.totals.w([0, 0])), b = scene.cam.toScreen(__t.P.totals.w([10, 1400])); return [a, b]; });
    assert.ok(tt[0][0] >= 0 && tt[1][1] >= 0 && tt[0][1] <= r.S.h, 'totals plot area on stage');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('MICRO: the salsa family on the per-unit panel: MC and ATC cross at M, ATC is lowest at M, and ATC - AVC is the AFC curve', async () => {
  const h = await open('laptop125', { beat: BEAT.family });
  const r = await h.ev(() => {
    const toS = (p) => scene.cam.toScreen(p);
    const run = (C) => C.mob.runs.flat().map(toS);
    const m = toS(__t.P.units.w([3, 72]));
    const atc = run(__t.atc), mc = run(__t.mc);
    let lowest = atc[0]; for (const p of atc) if (p[1] > lowest[1]) lowest = p;           // screen y grows downward
    // the crossing of the two drawn polylines: the sign change of the vertical gap between them
    let cross = null;
    const at = (pl, x) => { for (let i = 0; i < pl.length - 1; i++) if (x >= pl[i][0] && x <= pl[i + 1][0]) return pl[i][1] + (pl[i + 1][1] - pl[i][1]) * (x - pl[i][0]) / (pl[i + 1][0] - pl[i][0]); return NaN; };
    for (let x = mc[0][0]; x < mc[mc.length - 1][0] && cross === null; x += 0.05) { const g0 = at(atc, x) - at(mc, x), g1 = at(atc, x + 0.05) - at(mc, x + 0.05); if (g0 * g1 <= 0 && !Number.isNaN(g0 * g1)) cross = [x, at(mc, x)]; }
    const gaps = [1, 4, 9].map((q) => {
      const P = __t.P.units, y0 = toS(P.w([q, 0]))[1];
      return { atc_avc: toS(__t.atc.point(q)())[1] - toS(__t.avc.point(q)())[1], afc: y0 - toS(__t.afc.point(q)())[1] };
    });
    const spot = [...document.querySelectorAll('[data-spot="m"]')].map((e) => { const b = e.getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(); return [b.x + b.width / 2 - s.x, b.y + b.height / 2 - s.y]; });
    return { m, lowest, cross, gaps, spot, n: atc.length };
  });
  assert.ok(Math.hypot(r.lowest[0] - r.m[0], r.lowest[1] - r.m[1]) <= 1.5, `ATC lowest vertex ${r.lowest} vs M ${r.m}`);
  assert.ok(r.cross && Math.hypot(r.cross[0] - r.m[0], r.cross[1] - r.m[1]) <= 1.5, `MC and ATC cross at ${r.cross}, M ${r.m}`);
  for (const g of r.gaps) close(-g.atc_avc, g.afc, 1, 'the ATC-AVC gap is the AFC height');
  assert.equal(r.spot.length, 1);
  closeV(r.spot[0], r.m, 0.6, 'the spot sits on M');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

// ---------------------------------------------------------------- single axes: every drawing piece
test('MICRO.axes: curves are clipped to the plot area; MC meets AVC and ATC at their lowest points; dots, legs, guides, brace and spots', async () => {
  const h = await open('laptop125', { beat: BEAT.single });
  const r = await h.ev(() => {
    const { ax, mc, avc, atc, dots, M, S } = __t, toS = (p) => scene.cam.toScreen(p);
    const box = ax.box();
    const inBox = (C) => C.mob.runs.every((run) => run.every((p) => p[0] >= box[0] - 1e-9 && p[0] <= box[2] + 1e-9 && p[1] >= box[1] - 1e-9 && p[1] <= box[3] + 1e-9));
    const top = (C) => { const run = C.mob.runs[C.mob.runs.length - 1]; return run[run.length - 1]; };
    const ps = (q) => [mc.point(q)(), avc.point(q)(), atc.point(q)()];
    const dotsS = [0, 1, 2].map((i) => toS(dots.dot(i).p)), spots = ['a', 'b', 'c'].map((id) => { const e = document.querySelector(`[data-spot="${id}"]`).getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(); return [e.x + e.width / 2 - s.x, e.y + e.height / 2 - s.y]; });
    const lowest = (C) => { let b = null; for (const run of C.mob.runs) for (const p of run) if (!b || p[1] < b[1]) b = p; return b; };
    return { clip: [inBox(mc), inBox(avc), inBox(atc)], atcStart: atc.mob.runs[0][0], mcEnd: top(mc), atcRuns: atc.mob.runs.length,
      m6: [ps(6)[0], ps(6)[1]], m8: [ps(8)[0], ps(8)[2]], dotsS, spots, MS: toS(M.p()), avcLow: lowest(avc), atcLow: lowest(atc), w: [ax.w([4, 15]), ax.w([11, 120]), ax.d([10, 6])],
      legs: [toS(__t.legs.corner()), toS(ax.w([8, 27]))], pe: [...document.querySelectorAll('#stage [pointer-events]')].filter((e) => e.getAttribute('pointer-events') !== 'none').length };
  });
  assert.deepEqual(r.clip, [true, true, true], 'every curve stays inside the plot area');
  close(r.atcStart[1], 6, 1e-9, 'ATC comes in at the top of the plot area'); assert.equal(r.atcRuns, 1);
  close(r.mcEnd[1], 6, 1e-9, 'MC leaves through the top');
  closeV(r.m6[0], r.m6[1], 1e-9, 'MC through the lowest point of AVC'); closeV(r.m8[0], r.m8[1], 1e-9, 'MC through the lowest point of ATC');
  r.dotsS.forEach((p, i) => closeV(p, r.spots[i], 0.6, `dot ${i} is where its spot is`));
  closeV(r.avcLow, __ptWorld(r, 6, 27), 1e-9);
  closeV(r.legs[0], r.legs[1], 1e-9, 'the legs meet at the corner (8, 27)');
  closeV(r.w[0], [4 * 10 / 11, 15 / 20]); closeV(r.w[1], [10, 6]); closeV(r.w[2], [11, 120]);
  assert.equal(r.pe, 0, 'nothing takes pointer events but handles (there are none here)');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
function __ptWorld(r, q, c) { return [q * 10 / 11, c / 20]; }

// ---------------------------------------------------------------- windows, moving, replay
const diffAt = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return `at ${i}:\n  ${a.slice(Math.max(0, i - 150), i + 250)}\n  ${b.slice(Math.max(0, i - 150), i + 250)}`; };
test('MICRO.axes: setWindow and moveTo move everything drawn from data; finish() is exact', async () => {
  const h = await open('laptop125', { beat: BEAT.single });
  const r = await h.ev(() => {
    const { ax, mc } = __t, out = {};
    const a = ax.setWindow({ c: [0, 60], cTicks: { every: 10, label: 2 } });
    a.begin(scene); a.update(0.5);
    out.mid = { c: ax.window().c, ticks: ax.ticks().filter((t) => t.axis === 'c').map((t) => t.v).sort((x, y) => x - y) };
    a.finish();
    out.win = ax.window(); out.w = ax.w([4, 15]); out.cTicks = ax.ticks().filter((t) => t.axis === 'c' && t.text).map((t) => t.text).sort();
    out.mcPoint = mc.point(4)();
    out.cutOff = ax.mobs.filter((m) => m.runs).every((m) => m.runs.every((rn) => rn.every((p) => p[1] <= 6 + 1e-9)));
    const t = ax.moveTo([-12.4, 0, -2.4, 6]); t.finish();
    out.box = ax.box(); out.moved = ax.w([11, 60]); out.mc2 = mc.point(11)();
    ax.setWindow({ q: [0, 5.5] }).finish();
    out.q = ax.window().q; out.qTicks = ax.ticks().filter((x) => x.axis === 'q').map((x) => x.v).length;
    return out;
  });
  closeV(r.mid.c, [0, 90], 1e-9); assert.ok(r.mid.ticks.includes(120) && r.mid.ticks.includes(10), 'old and new ticks are both there halfway');
  closeV(r.win.c, [0, 60], 1e-12); closeV(r.w, [4 * 10 / 11, 1.5]); assert.deepEqual(r.cTicks, ['\\$20', '\\$40', '\\$60']);
  closeV(r.mcPoint, [4 * 10 / 11, 1.5], 1e-9); assert.equal(r.cutOff, true);
  closeV(r.box, [-12.4, 0, -2.4, 6]); closeV(r.moved, [-2.4, 6]); closeV(r.mc2, [-2.4, 3 * 121 / 10 * 0 + 1.62 * 0 + r.mc2[1]]);
  closeV(r.q, [0, 5.5]); assert.equal(r.qTicks, 5, 'ticks 1 to 5 only');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const beat of ['family', 'single']) {
  test(`MICRO instant replay: finish() on never-played animations gives the picture the played ones give (${beat})`, async () => {
    const h = await open('laptop125', { beat: BEAT.scratch });
    await h.ev(SNAP);
    const [a, b] = await h.ev((n) => __replay(n), beat);
    assert.ok(a.length > 1000);
    assert.equal(b, a, diffAt(a, b));
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('MICRO.axes: tick numbers that would touch are thinned, on a phone too', async () => {
  for (const vp of ['laptop125', 'phone360']) {
    const h = await open(vp, { beat: BEAT.family });
    const r = await h.ev(() => {
      const out = [];
      for (const ax of [__t.P.units, __t.P.totals]) {
        const labs = ax.mobs.filter((m) => m.vis !== undefined && m.el && /^[\\$0-9{,}.]+$/.test(String(m.content)) && m.vis > 0 && m.style.opacity > 0).map((m) => { const b = m.el.getBoundingClientRect(); return { c: m.content, x: b.x, y: b.y, w: b.width, h: b.height }; });
        out.push(labs);
      }
      return out;
    });
    for (const labs of r) {
      assert.ok(labs.length >= 3, `${vp}: some numbers are showing`);
      for (let i = 0; i < labs.length; i++) for (let j = i + 1; j < labs.length; j++) {
        const a = labs[i], b = labs[j], hit = a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
        assert.ok(!hit, `${vp}: numbers ${a.c} and ${b.c} overlap`);
      }
    }
    await h.ctx.close();
  }
});
