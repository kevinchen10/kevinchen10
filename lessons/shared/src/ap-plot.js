// AP graph kit (sampling curves that never lie): adds AP.plot to window.AP. Inlined only into lessons whose
// lesson.config.json says "course": "ap". Pure: it also loads in Node (module.exports is AP).
//
// FINAL API
//   AP.plot.sample(f, x0, x1, { yLo, yHi, pxPerUnit 50, tolPx 0.5, maxPts 1500, at [] }) -> [[[x, y], ...], ...]
//     One polyline per connected piece of y = f(x) over [x0, x1] (pieces of a single point are dropped).
//     - It starts from 64 even points and splits an interval while the curve's middle is more than tolPx px off the chord
//       (or the chord climbs more than 32 px, so a jump can't hide behind a midpoint that happens to sit on the chord).
//     - It breaks the line where f is not finite, and where a jump does not shrink when bisected 30 times (an asymptote or
//       a jump): no line is ever drawn across one.
//     - Each domain edge is found by bisection (to 1e-15 of the x scale), so √x starts at (0, 0).
//     - With yLo and yHi, y is clipped to [yLo − span, yHi + span] (span = yHi − yLo), so no coordinate is huge.
//     - About maxPts points at most: once the budget is spent it stops splitting.
//     - Every x in `at` that lies in [x0, x1] is a point of the line (a vertex or a corner is never cut).
//     World units are plane units; the plane draws x and y at the same pxPerUnit.
//   AP.plot.niceStep(pxPerUnit, minPx = 48) -> the smallest of 1, 2, 5 × 10^k whose screen length is at least minPx.
(function (root) {
  const AP = root.AP || (root.AP = {});

  const START = 64, MAX_DEPTH = 22, JUMP_PX = 32;

  function sample(f, x0, x1, o = {}) {
    const ppu = o.pxPerUnit ?? 50, tolPx = o.tolPx ?? 0.5, maxPts = o.maxPts ?? 1500;
    const tol = tolPx / ppu, jumpTol = JUMP_PX / ppu;
    const clip = o.yLo != null && o.yHi != null;
    const span = clip ? o.yHi - o.yLo : 0, lo = clip ? o.yLo - span : -Infinity, hi = clip ? o.yHi + span : Infinity;
    const cy = (y) => (y < lo ? lo : y > hi ? hi : y);
    const ok = Number.isFinite;
    const F = (x) => { let y; try { y = f(x); } catch (e) { y = NaN; } return typeof y === 'number' ? y : NaN; };
    const pt = (x) => ({ x, y: F(x) });

    const pieces = [];
    let cur = [], count = 0;
    const emit = (p) => { cur.push([p.x, cy(p.y)]); count++; };
    const brk = () => { if (cur.length >= 2) pieces.push(cur); cur = []; };

    // the last x on the finite side, between a finite point at `fin` and a non-finite one at `non`
    const edge = (fin, non) => {
      let a = fin, b = non;
      const eps = 1e-15 * Math.max(1, Math.abs(x0), Math.abs(x1));
      for (let k = 0; k < 200 && Math.abs(b - a) > eps; k++) {
        const m = (a + b) / 2;
        if (ok(F(m))) a = m; else b = m;
      }
      return pt(a);
    };
    // does the jump between two finite points stay a jump however close they get? (30 bisections, always keeping the
    // half where the curve moves more)
    const isJump = (a, b) => {
      let p = a, q = b;
      for (let k = 0; k < 30; k++) {
        const m = pt((p.x + q.x) / 2);
        if (!ok(m.y)) return true;
        if (Math.abs(m.y - p.y) >= Math.abs(q.y - m.y)) q = m; else p = m;
      }
      return Math.abs(cy(q.y) - cy(p.y)) > tol;
    };
    // the curve's middle, off the chord a-b (perpendicular distance, world units, clipped y)
    const off = (a, m, b) => {
      const ax = a.x, ay = cy(a.y), dx = b.x - ax, dy = cy(b.y) - ay, L = Math.hypot(dx, dy) || 1e-300;
      return Math.abs((m.x - ax) * dy - (cy(m.y) - ay) * dx) / L;
    };

    // a is already emitted (when finite); emit everything after it, up to and including b (when finite)
    function refine(a, b, d) {
      const fa = ok(a.y), fb = ok(b.y);
      if (!fa && !fb) {
        // both outside the domain: look once in between for an island
        if (d < 8) { const m = pt((a.x + b.x) / 2); if (ok(m.y)) { refine(a, m, d + 1); refine(m, b, d + 1); } }
        return;
      }
      if (fa && !fb) {
        const e = edge(a.x, b.x);
        if (e.x !== a.x) refine(a, e, d + 1);
        brk();
        return;
      }
      if (!fa && fb) {
        const e = edge(b.x, a.x);
        brk();
        emit(e);
        if (e.x !== b.x) refine(e, b, d + 1);
        return;
      }
      const m = pt((a.x + b.x) / 2);
      if (!ok(m.y)) {
        if (d >= MAX_DEPTH) { brk(); emit(b); return; }
        refine(a, m, d + 1); refine(m, b, d + 1);
        return;
      }
      const flat = off(a, m, b) <= tol && Math.abs(cy(b.y) - cy(a.y)) <= jumpTol;
      if (flat) { emit(b); return; }
      if (d >= MAX_DEPTH || count >= maxPts) {
        if (isJump(a, b)) brk();
        emit(b);
        return;
      }
      refine(a, m, d + 1); refine(m, b, d + 1);
    }

    const xs = [];
    for (let i = 0; i < START; i++) xs.push(i === START - 1 ? x1 : x0 + (x1 - x0) * i / (START - 1));
    for (const x of o.at || []) if (x > x0 && x < x1 && !xs.includes(x)) xs.push(x);
    xs.sort((a, b) => a - b);
    let prev = pt(xs[0]);
    if (ok(prev.y)) emit(prev);
    for (let i = 1; i < xs.length; i++) {
      const p = pt(xs[i]);
      refine(prev, p, 0);
      prev = p;
    }
    brk();
    return pieces;
  }

  function niceStep(pxPerUnit, minPx = 48) {
    let k = Math.floor(Math.log10(minPx / pxPerUnit)) - 1;
    for (;; k++) {
      for (const m of [1, 2, 5]) {
        const s = k < 0 ? m / 10 ** -k : m * 10 ** k;
        if (s * pxPerUnit >= minPx - 1e-9) return s;
      }
    }
  }

  AP.plot = { sample, niceStep };
  if (typeof module !== 'undefined' && module.exports) module.exports = AP;
})(typeof window !== 'undefined' ? window : globalThis);
