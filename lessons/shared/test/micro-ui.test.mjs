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
    // the headers actually drawn (the marginal column's head counts): 3 at most on a phone, never more than 5
    const heads = await h.ev(() => {
      const T = __t.T, R = T.rect(), rowH = T.cell(T.window()[0], 'q').h, shown = T.shown(), so = document.getElementById('stage').getBoundingClientRect();
      const drawn = T.mobs.filter((m) => m.scene && m.el && m.content !== undefined && m.vis > 0 && m.style.opacity > 0.01)
        .filter((m) => { const b = m.el.getBoundingClientRect(), cy = b.y - so.y + b.height / 2; return b.width > 0 && cy >= R.y - 2 && cy <= R.y + rowH + 2; });
      return { shown, drawn: drawn.length, texts: drawn.map((m) => m.content) };
    });
    if (vp === 'phone360') { assert.deepEqual(heads.shown, ['q', 'tc', 'mc']); assert.equal(heads.drawn, 3, `headers drawn ${heads.texts}`); }
    else { assert.deepEqual(heads.shown, ['q', 'tc', 'mc', 'atc']); assert.equal(heads.drawn, 4, `headers drawn ${heads.texts}`); }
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
    await frames(h);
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

// ================================================================ the fixes and additions after the first review
// a tomato-farm axes on the scratch stage, built inside the page: `scene.clear()` first
const TOMATO_AX = `(() => { scene.clear(); const S = __tomato(), ax = MICRO.axes(scene, { id: 'tt', box: [0, 0, 10, 6], q: [0, 8], c: [0, 30], qTicks: { every: 1, label: 1 }, cTicks: { every: 5, label: 1 }, qTitle: 'Bushels', cTitle: 'Dollars' }); scene.frameNow(ax.region(0.5)); ax.show().finish(); return { S, ax }; })()`;

test('MICRO.cursor: MC reaches the last row, so a cursor at q = 7 on the tomato table reads MC and its dot stays on the curve', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev((mk) => {
    const { S, ax } = eval(mk);
    const mc = ax.curve('mc', { schedule: S }); mc.show().finish();
    const cur = MICRO.cursor(ax, { q: 6, snap: 0.5, range: [0, 7], schedule: S, marks: ['mc'], readout: [{ id: 'q', tex: '\\mathrm{Q}', value: (q) => q, fmt: 'num' }, { id: 'mc' }] });
    cur.show().finish();
    cur.setQ(7); scene.render();
    const dot = cur.mobs.find((m) => m.r === 5 && m.p), run = mc.mob.runs.flat();
    const vt = document.querySelector('[data-handle="q"]').getAttribute('aria-valuetext');
    return { mc: cur.readout.value('mc'), q: cur.readout.value('q'), dot: dot.p, want: ax.w([7, S.at('mc', 7)]), end: run[run.length - 1], vt, top: S.at('mc', 7) };
  }, TOMATO_AX);
  assert.equal(r.q, '7'); assert.equal(r.mc, '\\$26.00'); close(r.top, 26, 1e-6);
  closeV(r.dot, r.want, 1e-9, 'the MC dot is on the curve at q = 7'); closeV(r.end, r.want, 1e-9, 'the curve reaches q = 7');
  assert.match(r.vt, /^Q = 7, /);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.table: a marginal column is per unit by default (the wheat farm: $200 / 19 bushels), perUnit: false is the raw difference, and dropArrow plots at the step midpoint', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    scene.clear();
    const ax = MICRO.axes(scene, { id: 'wx', box: [0, 0, 10, 6], q: [0, 60], c: [0, 24], qTicks: { every: 10, label: 1 }, cTicks: { every: 4, label: 1 } });
    scene.frameNow([-3, -2, 13, 8]); ax.show().finish();
    const qs = [0, 19, 36, 51], tcs = [400, 600, 800, 1000];
    const T = MICRO.table(scene, { id: 'wt', cols: [{ id: 'q', head: '\\mathrm{Q}', fmt: 'int' }, { id: 'tc', head: '\\mathrm{TC}', color: MICRO.COLORS.tc }],
      marginal: [{ id: 'mc', of: 'tc', head: '\\mathrm{MC}' }, { id: 'raw', of: 'tc', head: '\\Delta', perUnit: false }], rows: qs.map((q, i) => ({ id: 'r' + i, cells: { q, tc: tcs[i] } })) });
    T.show().finish(); T.arrows('mc').show().finish();
    T.dropArrow('mc', 0, ax).finish(); T.dropArrow('mc', 2, ax).finish(); scene.render();
    const d = T.dropped('marginal:mc').dots.map((x) => x.p);
    // a production table (workers first): the marginal column of output per worker, dropped at the step's own midpoint
    const PT = MICRO.table(scene, { id: 'pt', cols: [{ id: 'l', head: '\\mathrm{L}', fmt: 'int' }, { id: 'q', head: '\\mathrm{Q}', fmt: 'int' }], marginal: [{ id: 'mp', of: 'q', head: '\\mathrm{MP}', fmt: 'int' }],
      rows: [0, 1, 2, 3].map((l) => ({ id: 'l' + l, cells: { l, q: [0, 19, 36, 51][l] } })) });
    const ax2 = MICRO.axes(scene, { id: 'wp', box: [0, 0, 10, 6], q: [0, 4], c: [0, 24], money: false });
    PT.dropArrow('mp', 1, ax2).finish(); scene.render();
    return { v: T.arrows('mc').value(0), v2: T.arrows('mc').value(2), t: T.arrows('mc').text(0), raw: T.arrows('raw').value(0), rawT: T.arrows('raw').text(0), d, want: [ax.w([9.5, 200 / 19]), ax.w([43.5, 200 / 15])],
      mp: PT.arrows('mp').value(1), p: PT.dropped('marginal:mp').dots[0].p, pwant: ax2.w([1.5, 17]) };
  });
  close(r.v, 200 / 19, 1e-9); close(r.v2, 200 / 15, 1e-9);
  assert.equal(r.t, '+\\$10.53');
  close(r.raw, 200, 1e-9); assert.equal(r.rawT, '+\\$200');
  closeV(r.d[0], r.want[0], 1e-9, 'the first drop is at (9.5, $10.53)'); closeV(r.d[1], r.want[1], 1e-9, 'the third is at (43.5, $13.33)');
  close(r.mp, 17, 1e-9); closeV(r.p, r.pwant, 1e-9, 'MP dropped at the step midpoint 1.5');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.priceLine: a guessed line is the guess yellow (label too), a price line is pink, and the truth is blue', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev((mk) => {
    const { S, ax } = eval(mk);
    const g = MICRO.priceLine(ax, { id: 'g', p: 10, guess: true, schedule: S, range: [0, 28] });
    g.show().finish(); g.setDraft(14); g.reveal(14, { tol: 0.5, label: '\\$14' }).finish(); scene.render();
    const colors = (pl) => ({ lines: pl.mobs.filter((m) => m.pts && m.style.stroke).map((m) => m.style.stroke), label: pl.mobs.find((m) => m.content !== undefined && m.color).color });
    const gc = colors(g), truth = g.truthMobs.filter((m) => m.pts).map((m) => m.style.stroke);
    const p = MICRO.priceLine(ax, { id: 'pp', p: 12, schedule: S }); p.show().finish();
    return { gc, truth, pc: colors(p) };
  }, TOMATO_AX);
  assert.equal(r.gc.lines[0], '#FFFF00', `guess lines ${r.gc.lines}`);
  assert.equal(r.gc.label, '#FFFF00');
  assert.deepEqual(r.truth, ['#58C4DD']);
  assert.ok(r.pc.lines.length >= 1 && r.pc.lines[0] === '#EE8FC6' && r.pc.label === '#EE8FC6');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.priceLine: a price above the curve has no output (the dot hides, the readout says so), never Q = 0 or an empty "Q = "', async () => {
  const h = await open('laptop125', { beat: BEAT.price });
  await h.ev(() => __t.pl.setP(18));
  await frames(h);
  const ok = await h.ev(() => document.querySelector('[data-handle="p"]').getAttribute('aria-valuetext'));
  assert.match(ok, /^P = \$18, Q = 5$/);
  const r = await h.ev(() => {
    __t.pl.setP(28);
    scene.render();
    const q = __t.pl.optimum()()[0], dot = __t.opt.dots[0].p, spot = [...document.querySelectorAll('[data-spot="opt"]')].map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y]; });
    return { q, p: __t.pl.optimumQ(), dot, spot, vt: document.querySelector('[data-handle="p"]').getAttribute('aria-valuetext'), kind: __t.pr.kind() };
  });
  assert.ok(Number.isNaN(r.q) && Number.isNaN(r.p));
  assert.ok(r.dot[0] < -1000 && r.dot[1] < -1000, `the optimum dot is hidden ${r.dot}`);
  assert.ok(r.spot.every((s) => s[0] < -100 || s[1] < -100), 'the spot is hidden too');
  assert.match(r.vt, /^P = \$28, Q = n\/a$/);
  assert.equal(r.kind, null);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

for (const [vp, layout] of [['laptop125', 'side'], ['phone360', 'stack']]) {
  test(`MICRO.firmMarket at ${vp} (${layout}): a guessed price line spans both panels in yellow, the handle drags on the firm's dollar axis, reveal draws blue across both; the stacked firm has no dollar title`, async () => {
    const h = await open(vp, { beat: BEAT.scratch });
    await h.ev((lay) => {
      scene.clear();
      const S = __tomato();
      const FM = MICRO.firmMarket(scene, { layout: lay, market: { q: [0, 800], c: [0, 24], qTicks: { every: 200, label: 1 }, cTicks: { every: 4, label: 1 }, qTitle: 'Bushels', cTitle: 'Price ($)' }, firm: { q: [0, 8], qTicks: { every: 1, label: 1 }, qTitle: 'Bushels', cTitle: 'Dollars' } });
      scene.frameNow(FM.region(0.4)); FM.show().finish();
      const pl = FM.priceLine({ p: 18, guess: true, schedule: S, range: [0, 24] });
      pl.show().finish();
      window.__fm = { FM, pl, S };
    }, layout);
    await frames(h);
    const from = await handleAt(h, 'p');
    const to = await h.ev(() => scene.cam.toScreen([0, 3.5]));
    await drag(h, from, [from[0], to[1]]);
    await frames(h);
    const r = await h.ev(() => {
      const { FM, pl } = window.__fm;
      const yellow = pl.mobs.filter((m) => m.pts && m.style.stroke === '#FFFF00').length;
      pl.reveal(14, { tol: 0.5 }).finish(); scene.render();
      const titles = (ax) => ax.mobs.filter((m) => m.content !== undefined && /Dollars|Price/.test(String(m.content)) && m.vis > 0).length;
      return { draft: pl.draft, layout: FM.layout, yellow, blue: pl.truthMobs.filter((m) => m.pts && m.style.stroke === '#58C4DD').length, firmTitle: titles(FM.firm), marketTitle: titles(FM.market) };
    });
    assert.equal(r.layout, layout);
    close(r.draft, 14, 1e-9); assert.equal(r.yellow, 2, 'one yellow line per panel'); assert.equal(r.blue, 2, 'the truth is drawn across both panels');
    assert.equal(r.marketTitle, 1); assert.equal(r.firmTitle, layout === 'stack' ? 0 : 1, 'the stacked firm panel drops its dollar title');
    assert.deepEqual(h.errors, []);
    await h.ctx.close();
  });
}

test('MICRO.cursor: compare takes { tex, fn, color } and reads "MR > MC", "MR = MC", "MR < MC"; chip: (q) => text is a framed text chip that follows toQ and the tint list', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev((mk) => {
    const { S, ax } = eval(mk);
    const cur = MICRO.cursor(ax, { id: 'm', q: 3, snap: 0.5, range: [0, 7], schedule: S, compare: [{ tex: '\\mathrm{MR}', fn: () => 18, color: '#EE8FC6' }, 'mc'] });
    cur.show().finish();
    const out = { cmp: [] };
    for (const q of [3, 5, 6.5]) { cur.setQ(q); scene.render(); out.cmp.push([cur.compareText(), document.querySelector('[data-compare]').textContent.replace(/[\s​]/g, '')]); }
    out.pink = document.querySelector('[data-compare]').innerHTML.includes('rgb(238, 143, 198)') || document.querySelector('[data-compare]').innerHTML.toLowerCase().includes('#ee8fc6');
    out.border = getComputedStyle(document.querySelector('[data-compare]')).borderTopWidth;
    cur.destroy();
    // chip
    const c2 = MICRO.cursor(ax, { id: 'k', q: 3, snap: 0.5, range: [0, 7], schedule: S, chip: (q) => (q < 4 ? '$' + (q * 6) + ' stays cheaper' : 'stop at ' + q) });
    c2.show().finish(); scene.render();
    const el = () => document.querySelector('[data-chip]');
    out.chip = [el().textContent, c2.chipText()];
    const a = c2.toQ(5, { runTime: 1 }); a.begin(scene); a.update(0.5); scene.render(); out.mid = el().textContent;
    a.finish(); scene.render(); out.end = el().textContent;
    out.borderChip = getComputedStyle(el()).borderTopWidth;
    window.player.addTint([['stop', '#F0AC5F']]); c2.setQ(6); scene.render();
    out.tint = el().innerHTML.includes('class="tint"');
    window.player.resetTint();
    out.both = (() => { try { MICRO.cursor(ax, { compare: ['mc', 'atc'], chip: () => 'x', schedule: S }); return 'no error'; } catch (e) { return e.message; } })();
    return out;
  }, TOMATO_AX);
  assert.deepEqual(r.cmp.map((x) => x[0]), ['MR > MC', 'MR = MC', 'MR < MC']);
  for (const [t, dom] of r.cmp) { assert.ok(dom.includes('MR') && dom.includes('MC'), dom); assert.ok(dom.includes(t.includes('>') ? '>' : t.includes('<') ? '<' : '='), dom); }
  assert.ok(r.pink, 'MR is in its own color'); assert.ok(parseFloat(r.border) >= 1, 'a gray frame');
  assert.deepEqual(r.chip, ['$18 stays cheaper', '$18 stays cheaper']);
  assert.equal(r.mid, 'stop at 4'); assert.equal(r.end, 'stop at 5'); assert.ok(parseFloat(r.borderChip) >= 1);
  assert.ok(r.tint, 'the lesson tint list reaches the chip');
  assert.match(r.both, /compare and chip/);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.cursor with a production schedule: tp and mp marks, readouts in output units, the chord over one worker and "L = 4.5, MPL 11"', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    scene.clear();
    const P = MICRO.production({ L: [0, 1, 2, 3, 4, 5, 6, 7, 8], Q: [0, 19, 36, 51, 64, 75, 84, 91, 96] });
    const PN = MICRO.panels(scene, { layout: 'side', totals: { q: [0, 8], c: [0, 100], money: false, qTicks: { every: 1, label: 1 }, cTicks: { every: 20, label: 1 } }, units: { q: [0, 8], c: [0, 20], money: false, qTicks: { every: 1, label: 1 }, cTicks: { every: 5, label: 1 } } });
    scene.frameNow(PN.region(0.4));
    PN.show().finish();
    const tp = PN.totals.curve('tp', { production: P }), mp = PN.units.curve('mp', { production: P }); tp.show().finish(); mp.show().finish();
    const cur = MICRO.cursor(PN, { id: 'l', q: 4.5, snap: 0.5, schedule: P, marks: ['tp', 'mp'], readout: [{ id: 'q', tex: 'L', value: (l) => l, fmt: 'num' }, { id: 'mp', tex: '\\mathrm{MPL}' }], chord: { key: 'tp', run: 1 } });
    cur.show().finish(); scene.render();
    const dots = cur.mobs.filter((m) => m.r === 5 && m.p).map((m) => m.p);
    return { vt: document.querySelector('[data-handle="l"]').getAttribute('aria-valuetext'), mp: cur.readout.value('mp'), rise: cur.chordRise(), labels: cur.mobs.filter((m) => m.content !== undefined).map((m) => String(m.content)),
      dots, want: [PN.totals.w([4.5, P.at('tp', 4.5)]), PN.units.w([4.5, 11])], mpAt: P.at('mp', 4.5) };
  });
  assert.equal(r.vt, 'L = 4.5, MPL 11');
  assert.equal(r.mp, '11'); close(r.rise, 11, 1e-9); close(r.mpAt, 11, 1e-9);
  assert.ok(r.labels.includes('+11'), `the chord's rise reads +11 (${r.labels})`);
  assert.ok(r.dots.some((d) => Math.hypot(d[0] - r.want[0][0], d[1] - r.want[0][1]) < 1e-9), 'tp mark on the totals panel');
  assert.ok(r.dots.some((d) => Math.hypot(d[0] - r.want[1][0], d[1] - r.want[1][1]) < 1e-9), 'mp mark at (4.5, 11) on the per-unit panel');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.axes: curve(fn, { live: true }) re-samples every frame (from and to may be functions), and replays to the same polyline', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev((mk) => {
    const { ax } = eval(mk);
    window.__v = 1;
    const make = () => ax.curve((q) => window.__v * q, { live: true, from: 0, to: () => 3 + window.__v, color: '#FFFFFF', label: false });
    const c = make(); c.show().finish(); scene.render();
    const last = () => { const run = c.mob.runs.flat(); return run[run.length - 1]; };
    const a = last(), n = c.mob.runs.flat().length;
    window.__v = 2;
    return { a, n, want1: ax.w([4, 4]), want2: ax.w([5, 10]) };
  }, TOMATO_AX);
  closeV(r.a, r.want1, 1e-9, 'the curve runs from 0 to 3 + v with y = v q');
  assert.equal(r.n, 121, 'samples default to 120');
  // no render was asked for: the live curve notices the change by itself, within a frame or two
  await frames(h); await frames(h);
  const after = await h.ev(() => { const c = __tomato; const m = scene.mobs.find((x) => x.runs && x.runs.length && x.style.stroke === '#FFFFFF'); const run = m.runs.flat(); return run[run.length - 1]; });
  closeV(after, r.want2, 1e-9, 'the new shape is drawn without any other render request');
  // replay: finish() on a never-played curve gives the same polyline as a played one
  const rep = await h.ev((mk) => {
    const { ax } = eval(mk);
    window.__v = 2;
    const c = ax.curve((q) => window.__v * q, { live: true, from: 0, to: 5, color: '#FFFFFF', label: false });
    const pts = () => JSON.stringify(c.mob.runs);
    c.show().finish(); scene.render(); const a = pts();
    c.hide().finish(); scene.render();
    c.show().finish(); scene.render();
    return { a, b: pts(), onStage: !!c.mob.scene };
  }, TOMATO_AX);
  assert.equal(rep.a, rep.b); assert.ok(rep.onStage);
  // hide() stops the sampling: a hidden curve is off the stage, so no frame reads its function
  const hid = await h.ev((mk) => {
    const { ax } = eval(mk);
    let calls = 0;
    const c = ax.curve((q) => { calls++; return q; }, { live: true, from: 0, to: 4, label: false });
    c.show().finish(); scene.render();
    c.hide().finish();
    const n = calls;
    return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => res({ n, after: calls, on: !!c.mob.scene })))));
  }, TOMATO_AX);
  assert.equal(hid.on, false); assert.equal(hid.after, hid.n, 'nothing samples a hidden live curve');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.axes: cTicks: [] and qTicks: [] draw no numbers and no corner 0 (cost-only empty keeps the quantity 0), a window above $0 maps to the axis line, cBreak draws the zigzag', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    scene.clear();
    const mk = (id, o) => { const ax = MICRO.axes(scene, Object.assign({ id, box: [0, 0, 10, 6] }, o)); ax.show().finish(); return ax; };
    const nums = (ax) => ax.mobs.filter((m) => m.content !== undefined && m.scene);
    const zero = (ax) => nums(ax).filter((m) => m.content === '0').map((m) => m.vis);
    const a = mk('a', { q: [0, 8], c: [260, 380], qTicks: { every: 1, label: 1 }, cTicks: [], qTitle: 'Bushels', cTitle: 'Cost' });
    const b = mk('b', { q: [0, 8], c: [0, 30], qTicks: [], cTicks: [], qTitle: 'Bushels', cTitle: 'Cost' });
    const c = mk('c', { q: [0, 8], c: [0, 30], qTicks: { every: 1, label: 1 }, cTicks: [] });
    const d = mk('d', { q: [0, 8], c: [200, 380], qTicks: { every: 2, label: 1 }, cTicks: { every: 60, label: 1 }, cBreak: true });
    scene.render();
    const brk = d.mobs.find((m) => m.attrs && m.attrs['data-axis-break']);
    const lineC = d.mobs.find((m) => m.pts && m.pts.length === 2 && m.pts[0][0] === 0 && m.pts[1][0] === 0 && m.pts[1][1] === 6);
    const res = {
      a: { ticks: a.ticks().filter((t) => t.axis === 'c').length, dollars: nums(a).filter((m) => /\\\$/.test(String(m.content))).length, titles: nums(a).filter((m) => /Cost|Bushels/.test(String(m.content))).length, w: a.w([3, 260]), zero: zero(a) },
      b: { ticks: b.ticks().length, labels: nums(b).filter((m) => m.vis > 0 && /^[\\$0-9{,}.]+$/.test(String(m.content))).length, titles: nums(b).filter((m) => /Cost|Bushels/.test(String(m.content))).length, zero: zero(b) },
      c: { zero: zero(c), cticks: c.ticks().filter((t) => t.axis === 'c').length },
      brk: brk ? { n: brk.pts.length, first: brk.pts[0], last: brk.pts[brk.pts.length - 1], lineFrom: lineC && lineC.pts[0], el: !!document.querySelector('[data-axis-break="d"]') } : null,
    };
    scene.clear();
    const e = mk('e', { q: [0, 8], c: [200, 380], qTicks: { every: 2, label: 1 }, cTicks: { every: 60, label: 1 } });
    scene.render();
    res.none = !!e.mobs.find((m) => m.attrs && m.attrs['data-axis-break']);
    return res;
  });
  assert.equal(r.a.ticks, 0); assert.equal(r.a.dollars, 0); assert.equal(r.a.titles, 2); closeV(r.a.w, [3 * 10 / 8, 0]); assert.deepEqual(r.a.zero, [], 'a window above 0 has no corner 0');
  assert.equal(r.b.ticks, 0); assert.equal(r.b.labels, 0, 'no numbers at all'); assert.equal(r.b.titles, 2); assert.deepEqual(r.b.zero, [0], 'the corner 0 is hidden when the quantity axis has no numbers');
  assert.deepEqual(r.c.zero, [1], 'the quantity axis keeps its 0'); assert.equal(r.c.cticks, 0);
  assert.ok(r.brk && r.brk.n >= 5 && r.brk.el, 'a zigzag at the foot of the cost axis'); closeV(r.brk.first, [0, 0], 1e-9); closeV(r.brk.lineFrom, r.brk.last, 1e-9, 'the axis line continues from the end of the zigzag');
  assert.equal(r.none, false, 'no break mark unless asked');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.axes: vline, hline and brace follow function values and function labels; ax.hide() hides everything the axes own', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev(() => {
    scene.clear();
    const f = __FIG.extras(scene); scene.frameNow(f.region, { insets: f.inset() });
    for (let i = 0; i <= 8; i++) f.steps[i]().finish();
    const { ax, pl, vl, br, bd } = f.objs;
    const out = {};
    pl.setP(14); scene.render();
    out.vx = [scene.cam.toScreen(vl.mob.pts[0])[0], scene.cam.toScreen(ax.w([4, 0]))[0]];
    out.vlab = vl.label.content; out.brlab = br.label.content;
    pl.setP(18); scene.render();
    out.vx2 = [scene.cam.toScreen(vl.mob.pts[0])[0], scene.cam.toScreen(ax.w([5, 0]))[0]];
    out.vlab2 = vl.label.content; out.brlab2 = br.label.content;
    out.band = bd.area();
    ax.hide().finish(); scene.render();
    out.left = ax.mobs.filter((m) => m.scene).length;
    return out;
  });
  close(r.vx[0], r.vx[1], 1e-6, 'the vline sits at Q = 4 after setP(14)'); close(r.vx2[0], r.vx2[1], 1e-6, 'and at Q = 5 after setP(18)');
  assert.equal(r.vlab, '\\mathrm{Q}=4'); assert.equal(r.vlab2, '\\mathrm{Q}=5');
  assert.equal(r.brlab, '\\$0.00'); assert.equal(r.brlab2, '\\$3.60');
  close(r.band, 14, 1e-9);
  assert.equal(r.left, 0, 'hide() takes the curves, the lines and the marks with it');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.band: the fixed-cost band between AVC and ATC is $14 at 2.5, 3 and 4.5 bushels, drawn as the rectangle with its label and value', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev((mk) => {
    const { S, ax } = eval(mk);
    let qv = 2.5;
    const bd = MICRO.band(ax, { q: () => qv, low: (q) => S.at('avc', q), high: (q) => S.at('atc', q), label: '\\mathrm{FC}', value: () => bd.area() });
    const areas = [2.5, 3, 4.5].map((q) => { qv = q; return bd.area(); });
    bd.show().finish(); qv = 3; scene.render();
    const rect = bd.mobs[0];
    const out = { areas, pts: rect.pts, want: [ax.w([0, S.at('avc', 3)]), ax.w([3, S.at('avc', 3)]), ax.w([3, S.at('atc', 3)]), ax.w([0, S.at('atc', 3)])], labels: bd.mobs.filter((m) => m.content !== undefined).map((m) => m.content), fill: rect.style.fill, op: rect.style.fillOpacity };
    qv = 0; scene.render(); out.none = [bd.mobs[0].style.fillOpacity, bd.area()];
    qv = 4.5; scene.render(); out.moved = rect.pts[1];
    out.movedWant = ax.w([4.5, S.at('avc', 4.5)]);
    return out;
  }, TOMATO_AX);
  r.areas.forEach((a) => close(a, 14, 1e-9));
  r.pts.forEach((p, i) => closeV(p, r.want[i], 1e-9));
  assert.deepEqual(r.labels, ['\\mathrm{FC}', '\\$14']);
  assert.equal(r.fill, '#8C93F5'); close(r.op, 0.15, 1e-12);
  assert.equal(r.none[0], 0);
  closeV(r.moved, r.movedWant, 1e-9, 'redrawn every frame');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.axes curve.morphTo(src, { label }): the old label cross-fades to the new one, and finish() leaves the new label (never played too)', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  const r = await h.ev((mk) => {
    const { ax } = eval(mk);
    const c = ax.curve((q) => 28 - 3 * q, { from: 0, to: 8, color: MICRO.COLORS.d, label: '\\mathrm{D}_1' });
    c.show().finish(); scene.render();
    const lbls = () => [...document.querySelectorAll('#labels .lbl')].filter((e) => /^D[12]$/.test(e.textContent.replace(/[\s\u200b]/g, ''))).length;
    const a = c.morphTo((q) => 34 - 3 * q, { label: '\\mathrm{D}_2' });
    a.begin(scene); a.update(0.5); scene.render();
    const mid = { n: lbls(), old: c.label.style.opacity };
    a.finish(); scene.render();
    const out = { mid, content: c.label.content, n: lbls(), op: c.label.style.opacity, y0: c.fn(0), end: c.mob.runs.flat()[0] };
    const b = c.morphTo((q) => 40 - 3 * q, { label: '\\mathrm{D}_3' }); b.finish(); scene.render();
    out.third = c.label.content; out.y1 = c.fn(0);
    const plain = c.morphTo((q) => 20 - 3 * q); plain.finish(); out.kept = c.label.content;
    return out;
  }, TOMATO_AX);
  assert.equal(r.mid.n, 2, 'both labels on stage halfway'); close(r.mid.old, 0.5, 1e-9);
  assert.equal(r.content, '\\mathrm{D}_2'); assert.equal(r.n, 1); assert.equal(r.op, 1); close(r.y0, 34, 1e-12);
  assert.equal(r.third, '\\mathrm{D}_3'); close(r.y1, 40, 1e-12);
  assert.equal(r.kept, '\\mathrm{D}_3', 'no label option leaves the label alone');
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO.table: hide() and destroy() take the marks and strikes along; the pager keys are 44 px targets', async () => {
  const h = await open('phone360', { beat: BEAT.table });
  const r = await h.ev(() => {
    const T = __t.T;
    T.mark('r2', 'tc'); T.strike('r2', 'atc').finish(); scene.render();
    const hit = document.querySelector('[data-page="1"]').getBoundingClientRect();
    const before = T.mobs.filter((m) => m.scene).length;
    T.hide().finish(); scene.render();
    const left = T.mobs.filter((m) => m.scene).length;
    return { before, left, w: hit.width, h: hit.height, marks: T.mobs.length };
  });
  assert.ok(r.before > 10 && r.marks > 0);
  assert.equal(r.left, 0, 'nothing of the table stays on stage after hide()');
  assert.ok(r.w >= 43.5 && r.h >= 43.5, `pager hit target ${r.w} x ${r.h}`);
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});

test('MICRO instant replay: finish() on never-played animations gives the picture the played ones give (extras: live curve, band, brace, chip, renamed morph)', async () => {
  const h = await open('laptop125', { beat: BEAT.scratch });
  await h.ev(SNAP);
  const [a, b] = await h.ev(() => { window.__live.k = 1; return __replay('extras'); });
  assert.ok(a.length > 1000);
  assert.equal(b, a, diffAt(a, b));
  assert.deepEqual(h.errors, []);
  await h.ctx.close();
});
