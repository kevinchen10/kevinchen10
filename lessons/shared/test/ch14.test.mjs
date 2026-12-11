// Chapter 14 widgets (src/ch14.js): the pure helpers in Node, then every widget on the fixture in test/fixture-ch14, driven with
// real mouse clicks and drags on a laptop (1093 x 530) and real touch taps and drags on a phone (360 x 740). The fixture is built
// into a temporary folder, so nothing is written into the repository.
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
const CH14 = require('../src/ch14.js');
const close = (a, b, eps = 1e-6, msg = '') => assert.ok(Math.abs(a - b) < eps, `${msg} ${a} is not ${b}`);
const closePt = (p, q, eps = 1e-6, msg = '') => { close(p[0], q[0], eps, msg + ' x'); close(p[1], q[1], eps, msg + ' y'); };

// ------------------------------------------------------------ pure helpers
test('sinDeg and cosDeg', () => {
  close(CH14.sinDeg(30), 0.5, 1e-12); close(CH14.cosDeg(60), 0.5, 1e-12);
  close(CH14.sinDeg(36), 0.587785, 5e-7);
  assert.equal(CH14.cosDeg(90), 0); assert.equal(CH14.sinDeg(180), 0); assert.equal(CH14.sinDeg(-90), -1);
});

test('N(n) = n sin(180°/n)', () => {
  const T = { 3: 2.598076, 4: 2.828427, 5: 2.938926, 10: 3.090170, 12: 3.105829, 20: 3.128689, 24: 3.132629, 40: 3.138364, 50: 3.139526,
    60: 3.140157, 100: 3.141076, 180: 3.141433, 200: 3.141463, 540: 3.141575, 1000: 3.141587, 10000: 3.141593 };
  for (const [n, v] of Object.entries(T)) close(CH14.N(+n), v, 5e-7, `N(${n})`);
  close(CH14.N(6), 3, 1e-12);
});

test('M(n) = n sin(180°/n) cos(180°/n), and M(2k) = N(k)', () => {
  const T = { 3: 1.299038, 5: 2.377641, 6: 2.598076, 10: 2.938926, 20: 3.090170, 24: 3.105829, 40: 3.128689, 100: 3.139526, 1000: 3.141572, 10000: 3.141592 };
  for (const [n, v] of Object.entries(T)) close(CH14.M(+n), v, 5e-7, `M(${n})`);
  close(CH14.M(4), 2, 1e-12); close(CH14.M(12), 3, 1e-12);
  for (let k = 2; k <= 50; k++) close(CH14.M(2 * k), CH14.N(k), 1e-12, `M(${2 * k})`);
});

test('side, apothem, perimeter and area', () => {
  close(CH14.side(6, 7), 7, 1e-12); close(CH14.side(4, 5 * Math.SQRT2), 10, 1e-9);
  close(CH14.apothem(5, 3.4), 2.750658, 5e-7); close(CH14.apothem(6, 3), 2.598076, 5e-7);
  close(CH14.perimeter(5, 10), 58.778525, 5e-7); close(CH14.perimeter(6, 7), 42, 1e-9); close(CH14.perimeter(50, 12), 75.348623, 5e-7);
  close(CH14.perimeter(50, 4), 25.116208, 5e-7); close(CH14.perimeter(200, 4), 25.131708, 5e-7);
  close(CH14.area(5, 10), 237.764129, 5e-7); close(CH14.area(10, 10), 293.892626, 5e-7); close(CH14.area(20, 10), 309.016994, 5e-7);
  close(CH14.area(40, 10), 312.868930, 5e-7); close(CH14.area(4, 3 * Math.SQRT2), 36, 1e-9); close(CH14.area(3, 10 / Math.sqrt(3)), 43.301270, 5e-7);
});

test('verts: the square, the pentagon, and every vertex on the circle', () => {
  const sq = CH14.verts([0, 0], 1, 4, 90);
  [[0, 1], [-1, 0], [0, -1], [1, 0]].forEach((p, i) => closePt(sq[i], p, 1e-12, `vertex ${i}`));
  closePt(CH14.verts([0, 0], 3.2, 5, 90)[1], [-3.043380, 0.988854], 1e-6); // -3.0433809 (the plan prints it cut to 6 places)
  for (const [c, r, n] of [[[1, -2], 3.5, 7], [[0, 0], 10, 12], [[-4, 2], 0.7, 200]]) {
    const V = CH14.verts(c, r, n);
    assert.equal(V.length, n);
    for (const p of V) close(Math.hypot(p[0] - c[0], p[1] - c[1]), r, 1e-12);
  }
});

test('resample: k points evenly along the closed polyline, the first point first', () => {
  const R = CH14.resample([[1, 0], [0, 1], [-1, 0], [0, -1]], 8);
  assert.equal(R.length, 8);
  closePt(R[0], [1, 0], 1e-12); closePt(R[1], [0.5, 0.5], 1e-12); closePt(R[2], [0, 1], 1e-12);
  for (const k of [3, 50, 720]) {
    const P = CH14.verts([2, 1], 3, 5), S = CH14.resample(P, k);
    assert.equal(S.length, k); closePt(S[0], P[0], 1e-12);
  }
});

test('name covers n = 3 to 10', () => {
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9, 10].map(CH14.name), ['equilateral triangle', 'square', 'regular pentagon', 'regular hexagon',
    'regular heptagon', 'regular octagon', 'regular nonagon', 'regular decagon']);
  assert.equal(CH14.name(7), 'regular heptagon'); assert.equal(CH14.name(12), null); assert.equal(CH14.name(2), null);
});

test('fmt: rounding, the Unicode minus, cut with "…", never "-0"', () => {
  assert.equal(CH14.fmt(58.778525, 2), '58.78');
  assert.equal(CH14.fmt(-0.199999, 6), '−0.199999');
  assert.equal(CH14.fmt(CH14.N(3), 5, { cut: true }), '2.59807…');
  assert.equal(CH14.fmt(CH14.N(6), 5, { cut: true }), '3.00000');
  assert.equal(CH14.fmt(CH14.N(1000), 5, { cut: true }), '3.14158…');
  assert.equal(CH14.fmt(CH14.M(12), 5, { cut: true }), '3.00000');
  assert.equal(CH14.fmt(1.005, 2), '1.01');
  assert.equal(CH14.fmt(42, 0), '42');
  for (const v of [-0, -0.0001, -1e-9, -0.004, -1e-12]) for (const dp of [0, 2, 4]) for (const cut of [false, true]) {
    const s = CH14.fmt(v, dp, { cut });
    assert.ok(!/^[−-]0(\.0*)?…?$/.test(s), `fmt(${v}, ${dp}, cut ${cut}) printed ${s}`);
  }
});

// ------------------------------------------------------------ the fixture, in a browser
const base = mkdtempSync(join(tmpdir(), 'ch14-'));
const fix = join(base, 'fixture-ch14');
let browser;
before(async () => {
  symlinkSync(root, join(base, 'shared'));
  mkdirSync(fix);
  copyFileSync(join(root, 'test/fixture-ch14/lesson.config.json'), join(fix, 'lesson.config.json'));
  symlinkSync(join(root, 'test/fixture-ch14/lesson.js'), join(fix, 'lesson.js'));
  execFileSync('node', [join(root, 'build.mjs'), fix], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { if (browser) await browser.close(); });

const BEAT = { ngon: 0, slider: 1, arrows: 2, log: 3, table: 4, turtle: 5, fit: 6 };
async function open(vpName, { mode = 'learn', beat = 0, state = 'exploring' } = {}) {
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
const drag = (h, a, b) => (h.touch ? touchDrag(h, a, b) : h.drag(a, b));
const settle = (h, ms = 900) => h.page.waitForTimeout(ms);
const overlap = (a, b) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
const within = (r, W, H) => r.x >= -0.5 && r.y >= -0.5 && r.x + r.w <= W + 0.5 && r.y + r.h <= H + 0.5;

for (const vpName of ['laptop125', 'phone360']) {
  test(`ngon (${vpName}): toN(12).finish() lands where setN(12) does; 10000 sides draw as 200; a second morph takes over the first`, async () => {
    const h = await open(vpName, { beat: BEAT.ngon });
    try {
      const r = await h.ev(() => {
        const ng = __t.ng, out = (m) => m.pts.map((p) => p.slice());
        // a sequence built ahead of time that comes back to where it started lands there
        ng.setN(5);
        E.Succession([ng.toN(8), ng.toN(5)]).finish();
        const back = { n: ng.n(), pts: ng.part('outline').pts.length };
        ng.toN(12).finish();
        const a = out(ng.part('outline'));
        const got = { n: ng.n(), rho: ng.rho(), alpha: ng.alpha(), radii: ng.parts('radius').filter((m) => m.scene).length, names: ng.parts('name').length };
        ng.setN(5); ng.setN(12);
        const b = out(ng.part('outline'));
        ng.setN(10000);
        const big = { pts: ng.part('outline').pts.length, N: ng.N(), n: ng.n(), radii: ng.parts('radius').length, central: ng.central() };
        ng.setN(5);
        return { a, b, got, big, back, r: ng.r() };
      });
      assert.deepEqual(r.back, { n: 5, pts: 5 }, 'toN(8) then toN(5), built together, ends at 5');
      assert.equal(r.a.length, 12);
      r.a.forEach((p, i) => closePt(p, r.b[i], 1e-12, `outline vertex ${i}`));
      assert.equal(r.got.n, 12);
      close(r.got.rho, CH14.perimeter(12, r.r), 1e-9); close(r.got.alpha, CH14.area(12, r.r), 1e-9);
      assert.equal(r.got.radii, 12, 'the radii come back for the new n');
      assert.equal(r.got.names, 5, 'five names were given');
      assert.equal(r.big.pts, 200); assert.equal(r.big.radii, 200); assert.equal(r.big.n, 10000);
      close(r.big.N, CH14.N(10000), 1e-12); close(r.big.central, 0.036, 1e-12);
      // two morphs, the second started while the first is running: the second wins and nothing is left half-faded
      await h.ev(() => { scene.play(__t.ng.toN(7, { runTime: 0.8 })); return new Promise((res) => setTimeout(() => { scene.play(__t.ng.toN(9)); res(); }, 250)); });
      await settle(h, 1200);
      const m = await h.ev(() => { const ng = __t.ng; return { n: ng.n(), pts: ng.part('outline').pts.length, op: ng.parts('radius').map((x) => x.style.opacity), on: ng.parts('radius').filter((x) => x.scene).length }; });
      assert.equal(m.n, 9); assert.equal(m.pts, 9); assert.equal(m.on, 9);
      assert.ok(m.op.every((o) => o === 1), `radii opacity ${m.op}`);
      // the same there-and-back sequence played (not finished) also ends where it started
      await h.ev(() => { scene.play(E.Succession([__t.ng.toN(6, { runTime: 0.3 }), __t.ng.toN(9, { runTime: 0.3 })])); });
      await settle(h, 1200);
      assert.deepEqual(await h.ev(() => [__t.ng.n(), __t.ng.part('outline').pts.length]), [9, 9], 'played there and back lands back at 9');
      // slices pull out along their bisectors and come back; toR scales about the center
      const s = await h.ev(() => {
        const ng = CH14.ngon(scene, { n: 6, r: 2, c: [1, 0], slices: 'all', fill: CH14.COLORS.PERIWINKLE });
        ng.show().finish();
        const before = ng.part('slice:0').pts.map((p) => p.slice());
        const pull = ng.pull(1); pull.begin(scene); pull.update(0.5);
        const mid = ng.part('slice:0').pts.map((p) => p.slice());
        pull.finish();
        const after = ng.part('slice:0').pts.map((p) => p.slice());
        ng.toR(3).finish();
        const v = ng.verts();
        ng.hide().finish();
        return { before, mid, after, d0: Math.hypot(v[0][0] - 1, v[0][1]), onStage: ng.mobs.filter((m) => m.scene).length };
      });
      s.before.forEach((p, i) => closePt(s.after[i], p, 1e-12));
      close(Math.hypot(s.mid[0][0] - s.before[0][0], s.mid[0][1] - s.before[0][1]), 1, 1e-9, 'pulled out by d at the middle');
      close(s.d0, 3, 1e-12); assert.equal(s.onStage, 0);
      assert.deepEqual(h.errors, []);
    } finally { await h.ctx.close(); }
  });

  test(`slider (${vpName}): every stop is tappable; a tap fires once; a drag snaps; a rebuild restores; lock ignores taps`, async () => {
    const h = await open(vpName, { beat: BEAT.slider });
    try {
      const W0 = h.vp.width, zone = W0 < 700 ? 48 : 64;
      const stops = await h.page.locator('[data-slider="n"] [data-stop]').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { v: +e.dataset.stop, x: r.x, w: r.width }; }));
      assert.deepEqual(stops.map((s) => s.v), [3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20, 24]);
      for (const s of stops) assert.ok(s.x >= zone - 0.5 && s.x + s.w <= W0 - zone + 0.5, `stop ${s.v} reaches into an edge zone`);
      assert.equal(await h.page.locator('[data-slider="n"]').getAttribute('role'), 'slider');
      await h.tap('[data-stop="8"]');
      await settle(h);
      let st = await h.ev(() => ({ on: window.__on.slice(), rel: window.__rel.slice(), v: __t.sl.value(), seen: [...__t.sl.visited()], n: __t.ng.n(), now: document.querySelector('[data-slider="n"]').getAttribute('aria-valuenow') }));
      assert.deepEqual(st.on, [8], 'one tap, one call'); assert.deepEqual(st.rel, [8]);
      assert.equal(await h.locked(), true, 'one stop seen of three');
      assert.equal(st.v, 8); assert.ok(st.seen.includes(8)); assert.equal(st.n, 8); assert.equal(st.now, '8');
      // drag the handle from 8 to near 20
      const from = await h.center('[data-handle="n"]'), to = await h.center('[data-stop="20"]');
      await drag(h, from, [to[0] + 3, from[1] + 4]);
      await settle(h);
      st = await h.ev(() => ({ on: window.__on.slice(), rel: window.__rel.slice(), v: __t.sl.value(), n: __t.ng.n(), d: __t.sl.draft() }));
      assert.equal(st.v, 20); assert.equal(st.d, 20); assert.equal(st.on[st.on.length - 1], 20); assert.equal(st.rel[st.rel.length - 1], 20);
      assert.equal(st.n, 20);
      assert.deepEqual(st.on.slice(0, 2), [8, 9], 'a drag passes through the stops on its way');
      assert.equal(await h.locked(), false, 'the explore is done after three stops');
      await h.tap('[data-stop="12"]');
      await settle(h);
      // a resize rebuilds the beat: the slider and the polygon come back where they were
      await h.page.setViewportSize(vpName === 'phone360' ? { width: 390, height: 844 } : { width: 1280, height: 630 });
      await h.page.waitForFunction(() => document.body.dataset.mode === 'exploring' && window.__t && __t.sl && __t.sl.value() === 12, null, { timeout: 30000 });
      await settle(h, 600);
      st = await h.ev(() => ({ v: __t.sl.value(), n: __t.ng.n(), radii: __t.ng.parts('radius').filter((m) => m.scene).length }));
      assert.deepEqual(st, { v: 12, n: 12, radii: 12 });
      // locked: taps change nothing
      await h.ev(() => { __t.sl.lock(); window.__on.length = 0; });
      await h.tap('[data-stop="4"]');
      await settle(h, 300);
      st = await h.ev(() => ({ v: __t.sl.value(), on: window.__on.length, fill: document.querySelector('[data-handle="n"]').getAttribute('fill') }));
      assert.equal(st.v, 12); assert.equal(st.on, 0); assert.equal(st.fill.toLowerCase(), '#888888');
      assert.deepEqual(h.errors, []);
    } finally { await h.ctx.close(); }
  });

  test(`slider arrows (${vpName}): key buttons step one stop; keys step; 30 stops stay tappable; labels never touch`, async () => {
    const h = await open(vpName, { beat: BEAT.arrows });
    try {
      if (!h.touch) {
        const [x, y] = await h.center('[data-step="1"]');
        await h.page.mouse.move(x, y); await h.page.mouse.down();
        assert.ok(await h.ev(() => document.querySelector('[data-step="1"]').classList.contains('key-down')), 'the face drops on press');
        await h.page.mouse.up();
        await h.page.waitForTimeout(200);
        const after = await h.ev(() => { const f = document.querySelector('[data-step="1"]'); return [getComputedStyle(f).translate, f.classList.contains('key-down'), f.classList.contains('key-spring')]; });
        assert.deepEqual(after, ['none', false, false], 'springs back up and settles well inside 200 ms');
      } else await h.tap('[data-step="1"]');
      await h.tap('[data-step="1"]');
      await settle(h, 200);
      assert.deepEqual(await h.ev(() => [__t.sl.value(), window.__on.slice()]), [3, [2, 3]]);
      await h.tap('[data-step="-1"]');
      await settle(h, 200);
      assert.equal(await h.ev(() => __t.sl.value()), 2);
      // the arrow keys on the focused track step it, and do not turn the page
      await h.ev(() => document.querySelector('[data-slider="k"]').focus());
      await h.page.keyboard.press('ArrowRight');
      await h.page.keyboard.press('ArrowRight');
      await h.page.keyboard.press('ArrowLeft');
      await settle(h, 200);
      assert.equal(await h.ev(() => __t.sl.value()), 3);
      assert.equal(await h.ev(() => +document.body.dataset.beat), BEAT.arrows);
      await h.tap('[data-stop="11"]');
      await settle(h, 200);
      assert.equal(await h.ev(() => __t.sl.value()), 11);
      await h.tap('[data-stop="30"]');
      await h.tap('[data-stop="29"]');
      await settle(h, 200);
      assert.equal(await h.ev(() => __t.sl.value()), 29);
      // printed stop labels: the first and the last, none touching
      const labs = await h.ev(() => __t.sl.mobs.filter((m) => m instanceof E.Label && m.el && /^\d+$/.test(m.el.textContent.trim())).map((m) => { const r = m.el.getBoundingClientRect(); return { t: +m.el.textContent.trim(), x: r.x, w: r.width }; }).sort((a, b) => a.x - b.x));
      assert.equal(labs[0].t, 1); assert.equal(labs[labs.length - 1].t, 30);
      for (let i = 1; i < labs.length; i++) assert.ok(labs[i].x >= labs[i - 1].x + labs[i - 1].w + 2, `labels ${labs[i - 1].t} and ${labs[i].t} touch`);
      if (h.vp.width < 700) assert.ok(labs.length <= 15, `${labs.length} labels on a phone`);
      assert.deepEqual(h.errors, []);
    } finally { await h.ctx.close(); }
  });

  test(`slider log spacing (${vpName}): 10000 sides are drawn as 200; stops spread by log n`, async () => {
    const h = await open(vpName, { beat: BEAT.log });
    try {
      const xs = await h.page.locator('[data-slider="n"] [data-stop]').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return r.x + r.width / 2; }));
      const sx = await h.ev(() => [3, 6, 12, 24, 100, 1000, 10000].map((v) => __t.sl.x(v)));
      const k = (sx[6] - sx[0]) / Math.log(10000 / 3);
      close(sx[3] - sx[0], k * Math.log(8), 1e-6, 'log spacing');
      for (let i = 1; i < xs.length; i++) assert.ok(xs[i] > xs[i - 1]);
      await h.tap('[data-stop="10000"]');
      await settle(h);
      const r = await h.ev(() => ({ n: __t.ng.n(), pts: __t.ng.part('outline').pts.length, N: __t.ng.N(), on: window.__on.slice() }));
      assert.equal(r.n, 10000); assert.equal(r.pts, 200); close(r.N, CH14.N(10000), 1e-12); assert.deepEqual(r.on, [10000]);
      assert.deepEqual(h.errors, []);
    } finally { await h.ctx.close(); }
  });

  test(`table (${vpName}): addRow shows the row; setRows rebuilds the same text; notes, frames and the limit line stay on the stage`, async () => {
    const h = await open(vpName, { beat: BEAT.table });
    try {
      const r = await h.ev(() => {
        const { tb, row } = __t;
        const a = tb.addRow(row(20));
        a.finish();
        const last = [...tb.el.querySelectorAll('tbody tr')].pop();
        const shown = [...last.children].every((td) => getComputedStyle(td).opacity === '1');
        const text = tb.el.querySelector('tbody').textContent;
        const t2 = CH14.table(scene, { cols: [{ id: 'n', head: 'n' }, { id: 'half', head: 'h', fmt: (v) => CH14.fmt(v, 1) + '°' }, { id: 'N', head: 'N', fmt: (v) => CH14.fmt(v, 4) }, { id: 'rho', head: '\\rho', fmt: (v) => CH14.fmt(v, 2) }], narrowCols: ['n', 'N', 'rho'] });
        t2.setRows(tb.rows());
        const text2 = t2.el.querySelector('tbody').textContent;
        t2.hide().finish();
        const R = tb.el.getBoundingClientRect();
        return { shown, text, text2, rows: tb.rows().length, heads: tb.el.querySelectorAll('thead th').length, rect: { x: R.x, y: R.y, w: R.width, h: R.height },
          hl: tb.el.querySelectorAll('.ch14-hl').length, note: tb.el.querySelector('.ch14-note').getBoundingClientRect().right, rule: !!tb.el.querySelector('tfoot .ch14-rule'), W: innerWidth, H: innerHeight };
      });
      assert.ok(r.shown); assert.equal(r.rows, 3); assert.equal(r.text, r.text2);
      assert.ok(r.text.includes('62.57'), r.text);
      assert.equal(r.heads, h.vp.width < 700 ? 3 : 4);
      assert.ok(within(r.rect, r.W, r.H), JSON.stringify(r.rect));
      assert.ok(r.note <= r.W - (r.W < 700 ? 48 : 64), 'the note stays out of the edge zone');
      assert.equal(r.hl, 1); assert.ok(r.rule);
      assert.deepEqual(h.errors, []);
    } finally { await h.ctx.close(); }
  });

  test(`turtle (${vpName}): five sides and five turns bring it home; run().finish() and place() agree with playing`, async () => {
    const h = await open(vpName, { beat: BEAT.turtle });
    try {
      const played = await h.ev(() => { const tu = __t.tu; return { pos: tu.pos(), h: tu.heading(), pts: tu.trailPts(), arcs: tu.mobs.filter((m) => m.parts).map((m) => m.deg()) }; });
      closePt(played.pos, [-2.25, -3], 1e-9); close(((played.h % 360) + 360) % 360, 0, 1e-9);
      assert.equal(played.pts.length, 6);
      assert.deepEqual(played.arcs.map((d) => Math.round(d)), [72, 72, 72, 72, 72], 'each turn mark keeps its own 72°');
      const fin = await h.ev(() => {
        const tu = CH14.turtle(scene, { at: [1, 1], heading: 30 });
        tu.show().finish();
        tu.run([['fd', 10], ['rt', 72]], { repeat: 5 }).finish();
        const pts = tu.trailPts();
        let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        const out = { pos: tu.pos(), h: tu.heading(), n: pts.length, L, arcs: tu.mobs.filter((m) => m.parts).length };
        const tu2 = CH14.turtle(scene, { at: [0, 0], heading: 0 });
        tu2.show().finish();
        tu2.place([1, 1], 30 - 360, pts);
        out.placedArcs = tu2.mobs.filter((m) => m.parts).map((m) => Math.round(m.deg()));
        out.placedPts = tu2.trailPts().length;
        // rebuilt the other way round: place() while off the stage, then show() brings the marks back
        const tu3 = CH14.turtle(scene, { at: [0, 0], heading: 0 });
        tu3.place([1, 1], 30 - 360, pts);
        out.preShow = tu3.mobs.filter((m) => m.parts).length;
        tu3.show().finish();
        const m3 = tu3.mobs.filter((m) => m.parts);
        out.shownArcs = m3.map((m) => Math.round(m.deg()));
        out.shownOn = m3.filter((m) => m.scene && m.style.opacity === 1).length;
        out.shownTrail = !!tu3.trail().scene;
        const g = CH14.turtle(scene, { gray: true });
        g.show().finish(); g.forward(5).finish();
        out.grayTrail = g.trailPts().length; out.grayOn = !!g.trail().scene;
        out.region = tu.region(0);
        for (const t of [tu, tu2, tu3, g]) t.hide().finish();
        return out;
      });
      closePt(fin.pos, [1, 1], 1e-9); close(((fin.h - 30) % 360 + 360) % 360 % 360, 0, 1e-9);
      assert.equal(fin.n, 6); close(fin.L, 5 * 4.5, 1e-9); assert.equal(fin.arcs, 5);
      assert.deepEqual(fin.placedArcs, [72, 72, 72, 72, 72]); assert.equal(fin.placedPts, 6);
      assert.equal(fin.preShow, 0, 'off the stage, place() leaves the marks to show()');
      assert.deepEqual(fin.shownArcs, [72, 72, 72, 72, 72], 'place then show: five marks, each 72°');
      assert.equal(fin.shownOn, 5, 'all five on the stage and fully faded in'); assert.equal(fin.shownTrail, true);
      assert.equal(fin.grayTrail, 1); assert.equal(fin.grayOn, false);
      assert.ok(fin.region[0] < 1 && fin.region[2] > 1);
      assert.deepEqual(h.errors, []);
    } finally { await h.ctx.close(); }
  });

  for (const mode of vpName === 'laptop125' ? ['learn', 'teach'] : ['learn']) {
    test(`slider, table, CH8.eqs and CH8.card fit together (${vpName}, ${mode})`, async () => {
      const h = await open(vpName, { beat: BEAT.fit, mode });
      try {
        const r = await h.ev(() => {
          const { card, tb, eqs, sl } = __t;
          const box = (R) => ({ x: R.x, y: R.y, w: R.width, h: R.height });
          const eq = ['a', 'b'].map((id) => eqs.rowBox(id));
          const ex = Math.min(...eq.map((b) => b.x)), ey = Math.min(...eq.map((b) => b.y));
          const s = sl.rect();
          return {
            card: box(card.box()), table: box(tb.el.getBoundingClientRect()),
            eqs: { x: ex, y: ey, w: Math.max(...eq.map((b) => b.right)) - ex, h: Math.max(...eq.map((b) => b.bottom)) - ey },
            slider: { x: s[0], y: s[1], w: s[2], h: s[3] }, W: innerWidth, H: innerHeight, base: scene.baseInsets,
          };
        });
        const names = ['card', 'table', 'eqs', 'slider'];
        for (const n of names) assert.ok(within(r[n], r.W, r.H - r.base.bottom), `${n} leaves the stage: ${JSON.stringify(r[n])}`);
        for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!overlap(r[names[i]], r[names[j]]), `${names[i]} overlaps ${names[j]}: ${JSON.stringify([r[names[i]], r[names[j]]])}`);
        for (const n of ['table', 'slider']) assert.ok(r[n].x >= r.base.left - 0.5 && r[n].x + r[n].w <= r.W - r.base.right + 0.5, `${n} reaches into an edge zone`);
        assert.ok(await h.ev(() => document.documentElement.scrollWidth <= innerWidth));
        assert.deepEqual(h.errors, []);
      } finally { await h.ctx.close(); }
    });
  }
}
