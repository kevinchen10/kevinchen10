// Line art and numbers for "Symmetry": a face and the two faces pieced together from its halves, the isosceles triangle
// and its three candidate lines, a segment, an equilateral triangle, a parallelogram, a regular pentagon, block letters,
// a kaleidoscope's toy monkey and its five images, the your-turn triangles and the teaser's map. Everything here is plain
// data and pure maths (CH8 helpers), so it also loads in Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: every line of symmetry lavender (the kaleidoscope's second mirror
// violet); reflected copies and mirrored halves gold; turned copies and turn arcs pink; CA = CB teal; the figures, the
// face and the letters white; candidate lines and tracings gray.
(function (root) {
  const CH8 = root.CH8 || (typeof require !== 'undefined' ? require('../../shared/src/ch8.js') : null);
  const K = {
    white: '#ffffff', muted: '#888888', lav: '#c08ce8', peri: '#8c93f5', gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r3 = (v) => { const r = Math.round(v * 1000) / 1000; return Object.is(r, -0) ? 0 : r; };
  F.r3 = r3;
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  F.sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.centroid = (ps) => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
  const shift = (pts, at) => pts.map(([x, y]) => [r3(at[0] + x), r3(at[1] + y)]);
  const box = (pts, pad = 0) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  F.box = box;
  const ring = (c, rx, ry, n = 24, a0 = 0, a1 = 360) => Array.from({ length: n + 1 }, (_, k) => {
    const a = (a0 + (a1 - a0) * k / n) * RAD;
    return [r3(c[0] + rx * Math.cos(a)), r3(c[1] + ry * Math.sin(a))];
  });

  // ---------------------------------------------------------------- the face
  // Our own line-art face (4.4 wide, 6 tall), centered (0, 0), the same as the teaser of the lesson before, with the left
  // eyebrow 0.25 higher, the nose tip 0.15 right of center, the right mouth corner 0.2 higher, the left ear a little larger
  // and the hair parted left of center. Each part carries a feature tag, so the differing pairs can pulse together.
  const FACE_PARTS = [
    { tag: 'head', pts: ring([0, 0.15], 2.2, 3, 40), closed: false },
    { tag: 'hair', pts: [[-2.05, 1.4], [-1.6, 2.5], [-0.5, 3.1], [-0.35, 2.4]] },
    { tag: 'hair', pts: [[-0.35, 2.4], [0.6, 2.9], [1.6, 2.55], [2.05, 1.4]] },
    { tag: 'brow', pts: [[-1.45, 1.25], [-1.0, 1.42], [-0.5, 1.3]] },
    { tag: 'brow', pts: [[0.5, 1.05], [1.0, 1.17], [1.45, 1.02]] },
    { tag: 'eye', pts: [[-1.35, 0.75], [-1.0, 0.92], [-0.65, 0.75], [-1.0, 0.6], [-1.35, 0.75]] },
    { tag: 'eye', pts: [[0.65, 0.72], [1.0, 0.88], [1.35, 0.72], [1.0, 0.57], [0.65, 0.72]] },
    { tag: 'nose', pts: [[-0.05, 0.6], [-0.15, -0.35], [0.15, -0.5], [0.4, -0.35]] },
    { tag: 'mouth', pts: [[-0.85, -1.35], [-0.3, -1.6], [0.35, -1.58], [0.85, -1.15]] },
    { tag: 'ear', pts: [[-2.15, 0.9], [-2.6, 0.75], [-2.65, -0.2], [-2.15, -0.45]] },
    { tag: 'ear', pts: [[2.15, 0.8], [2.5, 0.65], [2.52, -0.1], [2.15, -0.3]] },
  ];
  // the pieces of a polyline on one side of x = 0 (side −1 left, +1 right), cut where it crosses
  F.clipSide = (pts, side) => {
    const out = [];
    let cur = [];
    const inside = (p) => side * p[0] >= -1e-9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (i > 0) {
        const q = pts[i - 1];
        if (inside(q) !== inside(p)) {
          const t = q[0] / (q[0] - p[0]);
          const x = [0, r3(q[1] + (p[1] - q[1]) * t)];
          if (inside(q)) { cur.push(x); if (cur.length > 1) out.push(cur); cur = []; } else cur = [x];
        }
      }
      if (inside(p)) cur.push(p);
    }
    if (cur.length > 1) out.push(cur);
    return out.filter((c) => c.length > 1 && F.dist(c[0], c[c.length - 1]) + c.length > 2.01);
  };
  // one half of the face (side −1 left, +1 right) as tagged pieces, around the face's own middle
  F.half = (side) => FACE_PARTS.flatMap((p) => F.clipSide(p.pts, side).map((pts) => ({ tag: p.tag, pts })));
  F.FACE = {
    parts: FACE_PARTS,
    // where the real face (f) and the two pieced-together faces (L from the left half, R from the right) sit
    wide: { f: [0, 0], L: [-6.2, 0], R: [6.2, 0], box: [-9.2, -3.3, 9.2, 3.6], faceBox: [-3.2, -3.3, 3.2, 3.6] },
    narrow: { f: [0, 3.4], L: [-2.85, -3.4], R: [2.85, -3.4], box: [-5.8, -6.7, 5.8, 6.9], faceBox: [-3.2, 0.1, 3.2, 7] },
    // the level lines in why-differ: the two eyebrow peaks and the two mouth corners (y), drawn across the face
    levels: { brow: [1.42, 1.17], mouth: [-1.35, -1.15], span: 1.75 },
    // points joined to their images across the middle line of the left-half face (coincide)
    pairs: [[-1.0, 0.92], [-0.85, -1.35], [-2.6, 0.75], [-1.6, 2.5]],
  };
  const at = (parts, c) => parts.map((p) => ({ tag: p.tag, pts: shift(p.pts, c) }));
  F.faceSpec = (id, c) => ({ id, paths: at(FACE_PARTS, c).map((p) => ({ pts: p.pts })), points: {}, tags: FACE_PARTS.map((p) => p.tag) });
  F.halfSpec = (id, side, c) => { const h = at(F.half(side), c); return { id, paths: h.map((p) => ({ pts: p.pts })), points: {}, tags: h.map((p) => p.tag) }; };

  // ---------------------------------------------------------------- the isosceles triangle
  // AC = BC; M the midpoint of AB; N the midpoint of AC (the line BN is one of the gray candidates). C sits low enough
  // that the triangle is plainly not equilateral (AC = BC ≈ 4.14, AB = 5), so folding over BN clearly misses.
  F.ISO = (() => {
    const A = [-2.5, -1.5], B = [2.5, -1.5], C = [0, 1.8], M = [0, -1.5];
    const N = F.mid(A, C).map(r3);
    const lines = { cm: [C, M], bn: [B, N], top: [C, [1, C[1]]] };
    return {
      A, B, C, M, N, lines,
      box: [-4, -2.3, 4, 2.9], boxTop: [-4, -2.3, 4, 5.4], dragBox: [-4.4, -2.3, 4.4, 4.2],
      clip: [-3.9, -2.2, 3.9, 2.8], clipTop: [-3.9, -2.2, 3.9, 5.3],
      cRange: [0.5, 3.6], bRange: [1, 3.8], right: [0, 0.6], wrong: [1.375, -1.005],
    };
  })();
  F.isoPts = (c, bx) => [[-bx, -1.5], [bx, -1.5], [0, c]];
  // hit strips (half-width w) along each candidate line, clipped to `clip`, leaving a gap of `gap` around every
  // crossing with another candidate, so no two strips overlap
  F.strips = (lines, clip, w = 0.25, gap = 0.5) => {
    const ids = Object.keys(lines), out = [];
    for (const id of ids) {
      const l = lines[id];
      const e = clipLine(l[0], l[1], clip);
      if (!e) continue;
      const L = F.dist(e[0], e[1]), u = [(e[1][0] - e[0][0]) / L, (e[1][1] - e[0][1]) / L];
      const cuts = [];
      for (const o of ids) {
        if (o === id) continue;
        const X = CH8.meet(l, lines[o]);
        if (!X) continue;
        const s = (X[0] - e[0][0]) * u[0] + (X[1] - e[0][1]) * u[1];
        if (s > -gap && s < L + gap) cuts.push(s);
      }
      cuts.sort((a, b) => a - b);
      let s0 = 0;
      const spans = [];
      for (const s of cuts) { if (s - gap > s0 + 0.2) spans.push([s0, s - gap]); s0 = Math.max(s0, s + gap); }
      if (L > s0 + 0.2) spans.push([s0, L]);
      const n = [-u[1] * w, u[0] * w];
      for (const [a, b] of spans) {
        const p = [e[0][0] + u[0] * a, e[0][1] + u[1] * a], q = [e[0][0] + u[0] * b, e[0][1] + u[1] * b];
        out.push({ id, poly: [F.add(p, n), F.add(q, n), F.sub(q, n), F.sub(p, n)].map((v) => v.map(r3)) });
      }
    }
    return out;
  };
  // the infinite line through p and q clipped to the box [x0, y0, x1, y1] (as G.clipLine, here for Node too)
  function clipLine(p, q, b) {
    const d = [q[0] - p[0], q[1] - p[1]];
    let t0 = -Infinity, t1 = Infinity;
    for (const [k, lo, hi] of [[0, b[0], b[2]], [1, b[1], b[3]]]) {
      if (Math.abs(d[k]) < 1e-12) { if (p[k] < lo || p[k] > hi) return null; continue; }
      const a = (lo - p[k]) / d[k], c = (hi - p[k]) / d[k];
      t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c));
    }
    if (t0 > t1) return null;
    return [[p[0] + d[0] * t0, p[1] + d[1] * t0], [p[0] + d[0] * t1, p[1] + d[1] * t1]];
  }
  F.clipLine = clipLine;
  F.inPoly = (p, poly) => {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };

  // ---------------------------------------------------------------- the segment
  F.SEG = {
    A: [-2.5, 0], B: [2.5, 0], O: [0, 0],
    lines: { along: [[0, 0], [1, 0]], perp: [[0, 0], [0, 1]], slant: [[0, 0], F.polar([0, 0], 1, 50)] },
    box: [-4, -3, 4, 3], clip: [-3.9, -2.9, 3.9, 2.9],
  };

  // ---------------------------------------------------------------- the equilateral triangle: side 4.4, centered (0, 0)
  F.EQ = (() => {
    const R = 4.4 / Math.sqrt(3);
    const P = [90, 210, 330].map((d) => F.polar([0, 0], R, d).map(r3));
    const lines = P.map((p, i) => [p, F.mid(P[(i + 1) % 3], P[(i + 2) % 3]).map(r3)]);
    return { R: r3(R), P, lines, box: [-3.6, -2.6, 3.6, 3.4], clip: [-3.5, -2.5, 3.5, 3.3] };
  })();

  // ---------------------------------------------------------------- the parallelogram
  F.PAR = {
    A: [-3, -1.5], B: [1.5, -1.5], C: [3, 1.5], D: [-1.5, 1.5], O: [0, 0],
    box: [-4, -2.6, 4, 2.6], bounds: [-3.5, -2, 3.5, 2], tol: 0.4, bBox: [0, -2.2, 3, -0.8],
    midAB: [-0.75, -1.5], midCD: [0.75, 1.5], clip: [-3.9, -2.5, 3.9, 2.5],
  };

  // ---------------------------------------------------------------- the regular pentagon: center O, radius 2.6, a corner on top
  F.PENT = {
    O: [0, 0], R: 2.6,
    P: [0, 1, 2, 3, 4].map((k) => F.polar([0, 0], 2.6, 90 + 72 * k).map(r3)),
    box: [-3.5, -3.2, 3.5, 3.4],
  };

  // ---------------------------------------------------------------- block letters (1.6 wide, 2.4 tall, centered (0, 0))
  const LETTER = {
    A: [{ pts: [[-0.8, -1.2], [0, 1.2], [0.8, -1.2]] }, { pts: [[-0.4, 0], [0.4, 0]] }],
    B: [{ pts: [[-0.8, -1.2], [-0.8, 1.2]] },
      { pts: [[-0.8, 1.2], [0.2, 1.2], ...ring([0.2, 0.6], 0.6, 0.6, 12, 90, -90).slice(1), [-0.8, 0]] },
      { pts: [[-0.8, 0], [0.2, 0], ...ring([0.2, -0.6], 0.6, 0.6, 12, 90, -90).slice(1), [-0.8, -1.2]] }],
    Z: [{ pts: [[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]] }],
    M: [{ pts: [[-0.8, -1.2], [-0.8, 1.2], [0, 0], [0.8, 1.2], [0.8, -1.2]] }],
    U: [{ pts: [[-0.8, 1.2], ...ring([0, -0.4], 0.8, 0.8, 16, 180, 360), [0.8, 1.2]] }],
    E: [{ pts: [[0.8, 1.2], [-0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]] }, { pts: [[-0.8, 0], [0.55, 0]] }],
    D: [{ pts: [[-0.8, 1.2], [-0.1, 1.2], ...ring([-0.1, 0], 0.9, 1.2, 16, 90, -90).slice(1), [-0.8, -1.2], [-0.8, 1.2]] }],
    N: [{ pts: [[-0.8, -1.2], [-0.8, 1.2], [0.8, -1.2], [0.8, 1.2]] }],
  };
  // S: an upper bowl and its half-turn about the middle, so S is its own half-turn and no fold lands it on itself
  {
    const top = ring([0, 0.6], 0.8, 0.6, 14, 20, 270);
    const bottom = top.slice(0, -1).reverse().map(([x, y]) => [r3(-x), r3(-y)]);
    LETTER.S = [{ pts: [...top, ...bottom] }];
  }
  F.LETTER = LETTER;
  // the move that lands each letter on itself: a fold over its vertical or horizontal middle line, or a half-turn
  F.LETTER_KIND = { A: 'vert', B: 'horiz', Z: 'turn', M: 'vert', U: 'vert', E: 'horiz', D: 'horiz', N: 'turn', S: 'turn' };
  F.letterSpec = (id, ch, c) => ({ id, paths: LETTER[ch].map((p) => ({ pts: shift(p.pts, c) })), points: {} });
  F.LETTERS = {
    abz: { wide: { xs: [-4, 0, 4], box: [-6, -2, 6, 2.2] }, narrow: { xs: [-3, 0, 3], box: [-4.5, -2, 4.5, 2.2] } },
    sort: {
      ids: ['M', 'U', 'E', 'D', 'N', 'S'],
      wide: { at: [-6.25, -3.75, -1.25, 1.25, 3.75, 6.25].map((x) => [x, 0]), box: [-7.4, -1.9, 7.4, 1.9] },
      narrow: { at: [[-2.6, 1.7], [0, 1.7], [2.6, 1.7], [-2.6, -1.7], [0, -1.7], [2.6, -1.7]], box: [-3.7, -3.3, 3.7, 3.3] },
    },
  };
  // the move as a motion about the letter's middle c
  F.letterMove = (ch, c) => {
    const k = F.LETTER_KIND[ch];
    if (k === 'vert') return { kind: k, line: [c, [c[0], c[1] + 1]] };
    if (k === 'horiz') return { kind: k, line: [c, [c[0] + 1, c[1]]] };
    return { kind: k, center: c };
  };

  // ---------------------------------------------------------------- the kaleidoscope
  // Two mirrors from O at headings 0° (lavender) and 60° (violet). A toy monkey's face of our own (round face, two ears,
  // eyes, a muzzle and a smile; a tuft on one ear only, so its mirror image differs) between them, its middle 2.4 from O
  // at heading 30°, its top pointing away from O. Its five images: reflected copies at 90°, 330° and 210°, turned copies
  // at 150° and 270°.
  const MONKEY = [
    { pts: ring([0, 0], 0.62, 0.62, 28), closed: true },
    { pts: ring([-0.66, 0.28], 0.22, 0.22, 16), closed: true },
    { pts: ring([0.66, 0.28], 0.22, 0.22, 16), closed: true },
    { pts: [[-0.74, 0.48], [-0.86, 0.74]] }, { pts: [[-0.62, 0.5], [-0.64, 0.78]] }, { pts: [[-0.82, 0.42], [-1.04, 0.6]] },
    { pts: ring([-0.22, 0.17], 0.08, 0.08, 10), closed: true },
    { pts: ring([0.22, 0.17], 0.08, 0.08, 10), closed: true },
    { pts: ring([0, -0.22], 0.34, 0.22, 20), closed: true },
    { pts: [[-0.15, -0.26], [0, -0.33], [0.15, -0.26]] },
  ];
  F.KAL = (() => {
    const O = [0, 0], r = 2.4, h = 30;
    const c = F.polar(O, r, h);
    const place = (p) => { const q = CH8.turn(p, [0, 0], h - 90); return [r3(q[0] + c[0]), r3(q[1] + c[1])]; };
    const art = MONKEY.map((p) => ({ pts: p.pts.map(place), closed: !!p.closed }));
    const m0 = [O, [1, 0]], m60 = [O, F.polar(O, 1, 60)], m120 = [O, F.polar(O, 1, 120)];
    // each image: the motion from the monkey, its heading, and whether it is turned over (reflected)
    const images = [
      { h: 90, T: CH8.reflector(m60), flip: true },
      { h: 150, T: CH8.turner(O, 120), flip: false },
      { h: 210, T: CH8.reflector(m120), flip: true },
      { h: 270, T: CH8.turner(O, 240), flip: false },
      { h: 330, T: CH8.reflector(m0), flip: true },
    ];
    // tuft: the indices of the tuft's three strokes in art
    return { O, r, h, c, art, tuft: [3, 4, 5], images, mirrors: [0, 60], lines: [m0, m60, m120], len: 3.8, box: [-4, -4, 4, 4], clip: [-3.9, -3.9, 3.9, 3.9] };
  })();
  F.monkeySpec = (id) => ({ id, paths: F.KAL.art.map((p) => ({ pts: p.pts, closed: p.closed })), points: {} });

  // ---------------------------------------------------------------- your turn: three triangles
  const YT_TRI = {
    scal: [[-1.6, -1.2], [1.7, -1.2], [0.9, 1.5]],
    iso: [[-1.1, -1.2], [1.1, -1.2], [0, 1.8]],
    equi: [[-1.5, -1.2], [1.5, -1.2], [0, r3(-1.2 + 1.5 * Math.sqrt(3))]],
  };
  F.YT = {
    ids: ['scal', 'iso', 'equi'], names: { scal: 'scalene', iso: 'isosceles', equi: 'equilateral' },
    wide: { at: { scal: [-5, 0], iso: [0, 0], equi: [5, 0] }, box: [-7, -2.2, 7, 2.2], labelDy: -1.75 },
    narrow: { at: { scal: [-1.9, 2], iso: [1.9, 2], equi: [0, -2.6] }, box: [-3.7, -4.6, 3.7, 4.2], labelDy: -1.75 },
    tri: (id, L) => shift(YT_TRI[id], L.at[id]),
  };

  // ---------------------------------------------------------------- the teaser: a rough country, split into regions
  F.MAP = (() => {
    const outline = [[-6.2, 2.3], [-3.6, 2.6], [-0.4, 2.9], [2.6, 3.0], [4.6, 2.5], [5.6, 2.9], [6.3, 1.6], [5.4, 0.4], [5.8, -0.6],
      [4.4, -1.6], [2.8, -1.7], [1.6, -2.9], [0.2, -2.1], [-1.6, -2.4], [-3.4, -2.2], [-5.0, -1.1], [-6.4, -0.4], [-6.6, 1.2]];
    const cuts = [[[-4.4, -4], [-4.0, 4]], [[-2.1, -4], [-2.4, 4]], [[0.3, -4], [0.6, 4]], [[2.8, -4], [2.5, 4]], [[4.7, -4], [4.4, 4]],
      [[-7, 0.6], [7, 0.9]]];
    return { outline, cuts, box: [-7, -3.4, 7, 3.4] };
  })();
  // the pieces of segment pq inside polygon poly
  F.insideParts = (p, q, poly) => {
    const ts = [0, 1];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const d = [q[0] - p[0], q[1] - p[1]], e = [b[0] - a[0], b[1] - a[1]];
      const den = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(den) < 1e-12) continue;
      const t = ((a[0] - p[0]) * e[1] - (a[1] - p[1]) * e[0]) / den, u = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) ts.push(t);
    }
    ts.sort((a, b) => a - b);
    const out = [];
    for (let i = 0; i + 1 < ts.length; i++) {
      const tm = (ts[i] + ts[i + 1]) / 2, m = [p[0] + (q[0] - p[0]) * tm, p[1] + (q[1] - p[1]) * tm];
      if (F.inPoly(m, poly)) out.push([ts[i], ts[i + 1]].map((t) => [r3(p[0] + (q[0] - p[0]) * t), r3(p[1] + (q[1] - p[1]) * t)]));
    }
    return out;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
