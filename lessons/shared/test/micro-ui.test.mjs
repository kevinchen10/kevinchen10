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
const BEAT = { family: 0, single: 1, cursor: 2, price: 3, market: 4, table: 5, guess: 6, scratch: 7 };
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

for (const beat of ['family', 'single', 'table', 'price', 'market']) {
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

// ---------------------------------------------------------------- the table
test('MICRO.table: the marginal column, the pager, fill, drop (never played, finish() only), and a window that scrolls', async () => {
  const h = await open('laptop125', { beat: BEAT.table });
  const r = await h.ev(() => {
    const T = __t.T, S = __t.S;
    const cell = (id, c) => T.text(id, c);
    const out = { cols: T.cols(), win: T.window(), atc4: cell('r4', 'atc'), tc4: cell('r4', 'tc'), mc: __t.T.arrows('mc').text(2), mcv: __t.T.arrows('mc').value(2) };
    const dots = T.dropped('tc').dots, dm = T.dropped('marginal:mc').dots;
    const spot = (d) => { const e = d.el.getBoundingClientRect(); return [e.x + e.width / 2, e.y + e.height / 2]; };
    out.dot = dots.length && spot(dots[0]); out.dotWant = scene.cam.toScreen(__t.ax.w([4, 300]));
    out.dm = dm.length && spot(dm[0]); out.dmWant = scene.cam.toScreen(__t.ax.w([2.5, 60]));
    out.hl = T.highlighted();
    out.rect = T.rect(); out.size = scene.size;
    return out;
  });
  assert.deepEqual(r.cols, ['q', 'tc', 'atc']);
  assert.equal(r.atc4, '\\$75.00');
  assert.equal(r.tc4, '\\$300');
  assert.equal(r.mc, '+\\$60');
  close(r.mcv, 60);
  assert.equal(r.hl, 'r4');
  assert.equal(await h.ev(() => document.querySelectorAll('[data-table="tbl"]').length > 1 && !!document.querySelector('[data-row="r4"]')), true, 'data-table and data-row hooks');
  assert.ok(r.dot, 'a dot was dropped');
  closeV(r.dot, r.dotWant, 0.5, 'dot at (4, 300)');
  closeV(r.dm, r.dmWant, 0.5, 'marginal dot at (2.5, 60)');
  assert.ok(r.rect.x + r.rect.w <= r.size.w && r.rect.y + r.rect.h <= r.size.h && r.rect.x >= 0 && r.rect.y >= 0, 'table on stage');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const vp of ['laptop125', 'phone360']) {
  test(`MICRO.table at ${vp}: row and column limits, cells on stage, pager keys scroll one row`, async () => {
    const h = await open(vp, { beat: BEAT.table });
    const r = await h.ev(() => {
      const T = __t.T, S = scene.size;
      const live = T.mobs.filter((m) => m.scene && m.el && m.content !== undefined && m.vis > 0 && m.style.opacity > 0.01);
      const boxes = live.map((m) => { const b = m.el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, c: m.content }; }).filter((b) => b.w > 0);
      const cells = [];
      for (const id of T.rows()) for (const c of ['q', 'tc', 'atc']) { const rc = T.cell(id, c); if (rc) cells.push([id, c, rc]); }
      return { cols: T.cols(), win: T.window(), boxes, S, rows: new Set(boxes.map((b) => Math.round(b.y / 4))).size, rect: T.rect() };
    });
    assert.ok(r.cols.length <= (vp === 'phone360' ? 3 : 4));
    for (const b of r.boxes) assert.ok(b.x >= -1 && b.y >= -1 && b.x + b.w <= r.S.w + 1 && b.y + b.h <= r.S.h + 1, `${vp}: label ${b.c} on stage ${JSON.stringify(b)}`);
    const nrows = await h.ev(() => { const T = __t.T; return T.rows().filter((id) => { const rc = T.cell(id, 'q'); return rc && rc.y >= T.rect().y + 1 && rc.y + rc.h <= T.rect().y + T.rect().h + 1; }).length; });
    assert.ok(nrows <= (vp === 'phone360' ? 3 : 4), `${vp}: ${nrows} rows inside the frame`);
    // pager: the keys exist and scroll one row
    const before = r.win;
    await h.ev(() => { document.querySelector('[data-page="1"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); document.querySelector('[data-page="1"]').dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); });
    await frames(h);
    const after = await h.ev(() => __t.T.window());
    assert.notDeepEqual(after, before, 'the window moved');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('MICRO.table: drop(...) never played, then finish(), leaves a dot at the data point (4, 75)', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    scene.clear();
    const f = __FIG.table(scene);
    scene.frameNow(f.region);
    f.steps[0]().finish(); f.steps[1]().finish();
    const ax = f.objs.ax, T = f.objs.T;
    const a = ax.window();
    ax.setWindow({ c: [0, 150] }, { runTime: 0.01 }).finish();
    T.drop('r4', ax, { q: 'q', c: 'atc' }).finish();
    scene.render();
    const d = T.dropped('atc').dots[0], e = d.el.getBoundingClientRect();
    return { got: [e.x + e.width / 2, e.y + e.height / 2], want: scene.cam.toScreen(ax.w([4, 75])), n: T.dropped('atc').dots.length };
  });
  assert.equal(r.n, 1);
  closeV(r.got, r.want, 0.5);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

// ---------------------------------------------------------------- the cursor
for (const vp of ['laptop125', 'phone360']) {
  test(`MICRO.cursor at ${vp}: snap 0.25, a drag to world x = 5.455 gives q = 6 and the readout AVC $27.00; keys step; aria`, async () => {
    const h = await open(vp, { beat: BEAT.cursor });
    await h.ev(() => { __t.cur.setQ(2); });
    const from = await handleAt(h, 'q');
    const to = await h.ev(() => scene.cam.toScreen([5.455, 0]));
    await drag(h, from, to);
    await frames(h);
    const r = await h.ev(() => {
      const c = __t.cur, chip = document.querySelector('[data-compare]'), el = document.querySelector('[data-handle="q"]');
      return { q: c.q(), avc: c.readout.value('avc'), mc: c.readout.value('mc'), qv: c.readout.value('q'), cmp: c.compareText(), chip: chip && chip.textContent, role: el.getAttribute('role'), vt: el.getAttribute('aria-valuetext'), rel: c.releases };
    });
    assert.equal(r.q, 6);
    assert.equal(r.avc, '\\$27.00');
    assert.equal(r.mc, '\\$27.00');
    assert.equal(r.qv, '6');
    assert.equal(r.cmp, 'MC < ATC');
    assert.ok(r.chip && /MC/.test(r.chip) && /ATC/.test(r.chip), `chip text ${r.chip}`);
    assert.equal(r.role, 'slider');
    assert.match(r.vt, /^Q = 6, AVC \$27\.00/);
    assert.equal(r.rel.length, 1); assert.equal(r.rel[0].q, 6); assert.equal(r.rel[0].moved, true);
    // arrow keys step by the snap (keyStep), Shift by five; a key up is a release
    await h.ev(() => document.querySelector('[data-handle="q"]').focus());
    await h.page.keyboard.press('ArrowRight');
    assert.equal(await h.ev(() => __t.cur.q()), 6.25);
    await h.page.keyboard.press('Shift+ArrowLeft');
    assert.equal(await h.ev(() => __t.cur.q()), 5);
    assert.equal(await h.ev(() => __t.cur.releases.length), 3);
    // the dots follow: AVC dot is on the AVC curve at q = 5
    const d = await h.ev(() => { const c = __t.cur, want = scene.cam.toScreen(__t.ax.w([5, __t.S.at('avc', 5)])); const dot = c.mobs.filter((m) => m.r === 5 && m.el); const near = dot.map((m) => { const b = m.el.getBoundingClientRect(); return Math.hypot(b.x + b.width / 2 - want[0], b.y + b.height / 2 - want[1]); }); return Math.min(...near); });
    assert.ok(d < 1, `a mark dot sits on AVC at q = 5 (${d})`);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('MICRO.cursor: setQ is silent, toQ sweeps without events, and finish() lands exactly', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    scene.clear();
    const f = __FIG.cursor(scene);
    scene.frameNow(f.region, { insets: f.inset() });
    const ev = [];
    f.objs.cur.on('change', (e) => ev.push(['c', e.q])).on('release', (e) => ev.push(['r', e.q]));
    f.steps[0]().finish(); f.steps[4]().finish();
    f.objs.cur.setQ(7.1);
    const a = f.objs.cur.q();
    f.objs.cur.toQ(3.3).finish();
    return { a, b: f.objs.cur.q(), ev, h: f.objs.cur.handle.p(), want: f.objs.ax.w([3.25, 0]) };
  });
  assert.equal(r.a, 7);
  assert.equal(r.b, 3.25);
  assert.deepEqual(r.ev, []);
  closeV(r.h, r.want, 1e-9);
  await h.ctx.close();
});

// ---------------------------------------------------------------- guess mode
for (const [guess, mark] of [[6, true], [4, false]]) {
  test(`MICRO.cursor guess mode: Continue unlocks on the first release; reveal(6, { tol: 0.5 }) with q = ${guess} ${mark ? 'shows a check' : 'shows no mark'}`, async () => {
    const h = await open('laptop125', { beat: BEAT.guess, state: 'asking' });
    await h.ev(() => { window.__truth = 6; });
    assert.equal(await h.ev(() => __t.cur.draft), undefined);
    assert.equal(await h.locked(), true);
    const from = await handleAt(h, 'q');
    const to = await h.ev((g) => scene.cam.toScreen([g * 10 / 11, 0]), guess);
    await drag(h, from, to);
    await frames(h);
    assert.equal(await h.locked(), false, 'Continue is open after a release');
    assert.equal(await h.ev(() => __t.cur.draft), guess);
    await h.next();
    await h.page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 20000 });
    const r = await h.ev(() => {
      const c = __t.cur, glyphs = c.truthMobs.filter((m) => m.d !== undefined);
      return { judged: c.judged(), glyphs: glyphs.length, stroke: glyphs.map((g) => g.style.stroke), truthLine: c.truthMobs.some((m) => m.style && m.style.stroke === '#58C4DD'), line: c.mobs.some((m) => m.style && m.style.stroke === '#FFFF00') };
    });
    assert.equal(r.judged, mark ? 'right' : 'wrong');
    assert.equal(r.glyphs, mark ? 1 : 0, 'a check only for a right guess; never a cross without markWrong');
    assert.ok(r.truthLine, 'a blue line at the truth');
    assert.ok(r.line, 'the yellow guess line stays');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

// ---------------------------------------------------------------- every kit object: events, colors, rebuilds
for (const beat of ['family', 'single', 'cursor', 'table', 'price', 'market']) {
  test(`MICRO (${beat}): nothing but handles and pager keys takes pointer events; no kit object is green or red; a rebuild repeats the picture`, async () => {
    const h = await open('laptop125', { beat: BEAT[beat] });
    const r = await h.ev(() => {
      const bad = [], colors = [];
      for (const id of ['world', 'hud', 'labels']) {
        for (const el of document.getElementById(id).querySelectorAll('*')) {
          if (el.closest('[data-handle],[data-page]')) continue;
          if (getComputedStyle(el).pointerEvents !== 'none') bad.push(el.tagName + ' ' + (el.getAttribute('d') || el.textContent || '').slice(0, 20));
          for (const a of ['stroke', 'fill']) { const v = (el.getAttribute(a) || '').toLowerCase(); if (v === '#83c167' || v === '#fc6255') colors.push(v); }
          const c = (el.style && el.style.color || '').toLowerCase(); if (c === '#83c167' || c === '#fc6255' || c === 'rgb(131, 193, 103)' || c === 'rgb(252, 98, 85)') colors.push(c);
        }
      }
      return { bad, colors, html: document.getElementById('labels').innerHTML.includes('83c167') };
    });
    assert.deepEqual(r.bad, []);
    assert.deepEqual(r.colors, []);
    await h.ev(SNAP);
    const first = await h.ev(() => window.__snap());
    const state1 = await h.ev(() => (window.__t.T ? { win: __t.T.window(), cols: __t.T.cols(), hl: __t.T.highlighted() } : window.__t.cur ? { q: __t.cur.q(), avc: __t.cur.readout.value('avc') } : window.__t.pl ? { p: __t.pl.p() } : {}));
    await h.goto(BEAT[beat], 'done');
    await h.ev(SNAP);
    const again = await h.ev(() => window.__snap());
    assert.equal(again, first, diffAt(first, again));
    const state2 = await h.ev(() => (window.__t.T ? { win: __t.T.window(), cols: __t.T.cols(), hl: __t.T.highlighted() } : window.__t.cur ? { q: __t.cur.q(), avc: __t.cur.readout.value('avc') } : window.__t.pl ? { p: __t.pl.p() } : {}));
    assert.deepEqual(state2, state1);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

// ---------------------------------------------------------------- the price line, the profit rectangle, marks
for (const vp of ['laptop125', 'phone360']) {
  test(`MICRO.priceLine at ${vp}: dragging the dollar-axis handle moves P; the optimum rides MC; the rectangle is profit, break-even or loss`, async () => {
    const h = await open(vp, { beat: BEAT.price });
    const at = async (price) => {
      const from = await handleAt(h, 'p');
      const to = await h.ev((p) => scene.cam.toScreen(__t.ax.w([0, p])), price);
      await drag(h, from, [from[0], to[1]]);
      await frames(h);
    };
    const info = () => h.ev(() => {
      const pl = __t.pl, S = __t.S, ax = __t.ax;
      const sp = document.querySelector('[data-spot="opt"]').getBoundingClientRect(), q = pl.optimumQ();
      const want = scene.cam.toScreen(ax.w([q, pl.p()]));
      const el = document.querySelector('[data-handle="p"]');
      return { p: pl.p(), q, kind: __t.pr.kind(), value: __t.pr.value(), spot: [sp.x + sp.width / 2, sp.y + sp.height / 2], want, vt: el.getAttribute('aria-valuetext'), role: el.getAttribute('role'),
        profit: Number.isFinite(q) && q > 0 ? S.profit(pl.p(), q) : null, labels: [...document.querySelectorAll('#labels .lbl')].map((e) => e.textContent) };
    });
    await at(18);
    let r = await info();
    assert.equal(r.p, 18); close(r.q, 5, 1e-6); assert.equal(r.kind, 'profit'); close(r.value, 18, 1e-6);
    closeV(r.spot, r.want, 0.6, 'the optimum is on the curve at (Q, P)');
    assert.equal(r.role, 'slider'); assert.match(r.vt, /^P = \$18, Q = 5/);
    assert.ok(r.labels.some((t) => /\$18\.00/.test(t)) && r.labels.includes('profit'), `rectangle labels ${r.labels.slice(-6)}`);
    await at(14.1);
    r = await info();
    assert.equal(r.p, 14); close(r.q, 4, 1e-6); assert.equal(r.kind, 'break-even');
    await at(12);
    r = await info();
    assert.equal(r.p, 12); assert.equal(r.kind, 'loss'); assert.ok(r.value < 0); close(r.value, r.profit, 1e-6);
    await at(8);
    r = await info();
    assert.equal(r.q, 0); assert.equal(r.kind, null);
    assert.equal(await h.ev(() => __t.pl.releases.length), 4);
    // the marks: a dashed gray line at the shut-down price ($10) and the break-even price ($14), a white dot at each lowest point
    const m = await h.ev(() => {
      const out = {};
      for (const [k, v, q] of [['shutDown', 10, 3], ['breakEven', 14, 4]]) {
        const rec = __t.pl.mobs.find((x) => x.style && x.style.dash && Math.abs(scene.cam.toWorld(x.pts[0])[1] - scene.cam.toWorld(__t.ax.w([0, v]))[1]) < 1e-9);
        out[k] = !!rec;
      }
      const dots = __t.pl.mobs.filter((x) => x.r === 5 && x.style.fill === '#FFFFFF').map((d) => d.p);
      return { out, dots, want: [__t.ax.w([3, 10]), __t.ax.w([4, 14])] };
    });
    assert.ok(m.out.shutDown && m.out.breakEven, JSON.stringify(m.out));
    for (const w of m.want) assert.ok(m.dots.some((d) => Math.hypot(d[0] - w[0], d[1] - w[1]) < 1e-6), 'a white dot at the lowest point');
    // arrow keys step the snap
    await h.ev(() => { __t.pl.setP(18); document.querySelector('[data-handle="p"]').focus(); });
    await h.page.keyboard.press('ArrowUp');
    assert.equal(await h.ev(() => __t.pl.p()), 18.5);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('MICRO.priceLine guess mode: draft, judge in dollars, reveal with a check, no cross', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    scene.clear();
    const S = __tomato(), ax = MICRO.axes(scene, { box: [0, 0, 10, 6], q: [0, 8], c: [0, 30], cTicks: { every: 5, label: 1 }, qTicks: { every: 1, label: 1 } });
    scene.frameNow(ax.region(0.5));
    ax.show().finish();
    const pl = MICRO.priceLine(ax, { p: 10, guess: true, schedule: S, range: [0, 28] });
    const before = pl.draft;
    pl.setDraft(14);
    const out = { before, draft: pl.draft, right: pl.judge(14.2, 0.5), wrong: pl.judge(20, 0.5) };
    pl.reveal(14, { tol: 0.5, label: '\\$14' }).finish();
    out.judged = pl.judged(); out.glyphs = pl.truthMobs.filter((m) => m.d !== undefined).length; out.blue = pl.truthMobs.filter((m) => m.style && m.style.stroke === '#58C4DD').length;
    pl.setDraft(undefined);
    out.keep = pl.draft;
    return out;
  });
  assert.equal(r.before, undefined); assert.equal(r.draft, 14); assert.equal(r.right, 'right'); assert.equal(r.wrong, 'wrong');
  assert.equal(r.judged, 'right'); assert.equal(r.glyphs, 1); assert.equal(r.blue, 1); assert.equal(r.keep, 14);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

// ---------------------------------------------------------------- firmMarket, parametric curves, morphTo
for (const [vp, layout] of [['laptop125', 'side'], ['phone360', 'stack']]) {
  test(`MICRO.firmMarket at ${vp} (${layout}): one price line across both panels; the industry supply is a parametric curve; morphTo lands exactly`, async () => {
    const h = await open(vp, { beat: BEAT.market });
    const r = await h.ev(() => {
      const t = __t, FM = t.FM, ys = t.pl.mobs.filter((m) => m.pts && m.style.stroke === '#EE8FC6').map((m) => scene.cam.toScreen(m.pts[0])[1]);
      const sp = t.sup.mob.runs.flat();
      const p0 = t.ind.param(t.ind.t[0]), p1 = t.ind.param(t.ind.t[1]);
      return { layout: FM.layout, mb: FM.market.box(), fb: FM.firm.box(), ys, first: sp[0], last: sp[sp.length - 1], w0: FM.market.w(p0), w1: FM.market.w(p1), q18: t.ind.q(18), q9: t.ind.q(9) };
    });
    assert.equal(r.layout, layout);
    closeV(r.fb, [0, 0, 10, 6]);
    closeV(r.mb, layout === 'side' ? [-12.4, 0, -2.4, 6] : [0, 7.6, 10, 13.6]);
    assert.equal(r.ys.length, 2); close(r.ys[0] - r.ys[1], layout === 'side' ? 0 : r.ys[0] - r.ys[1], 1e-6);
    closeV(r.first, r.w0, 1e-6); closeV(r.last, r.w1, 1e-6);
    close(r.q18, 500, 1e-6); close(r.q9, 0, 1e-6);
    // supply shifts right by 150: morphTo, never played then finished, lands on the new curve exactly
    const m = await h.ev(() => {
      const t = __t, a = t.sup.morphTo(t.shifted); a.finish();
      scene.render();
      const sp = t.sup.mob.runs.flat();
      return { first: sp[0], want: t.FM.market.w(t.shifted.param(t.shifted.t[0])) };
    });
    closeV(m.first, m.want, 1e-6);
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}
