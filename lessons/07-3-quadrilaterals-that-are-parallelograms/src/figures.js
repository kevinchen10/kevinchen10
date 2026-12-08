// Line art and world constants for "Quadrilaterals That Are Parallelograms": the two photos of one room, the room's floor
// plans (as it looks and as it is built), its back wall seen face-on, ABCD, the crossing diagonals, BUIC, the five small
// marked figures (HUD, for the summary and the takeaway) and the gray-square face of the teaser.
// Everything is stroke-only and white, 2 px, drawn on with Create; the photo frames are gray. World units, y up.
// Pure numbers live in FIG.W so the tests can read them.
(function (root) {
  const { PathMob, Line, Create, FadeIn, LaggedStart, AnimGroup } = E;
  const K = {
    text: '#ffffff', muted: '#888888', dim: '#555555', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3', lav: '#c08ce8', violet: '#8c93f5',
  };
  const F = { K };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.lerp = (a, b, t) => a + (b - a) * t;
  F.add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  F.lerpPt = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.dist = dist;

  // ---------------------------------------------------------------- the world
  const W = {
    // two photos of the same room: side by side when wide, stacked on a phone; each frame is 12 x 7.2
    PHOTOS: {
      wide: { c: [[-6.6, 0], [6.6, 0]], box: [-12.8, -3.8, 12.8, 3.8] },
      narrow: { c: [[0, 4], [0, -4]], box: [-6.2, -7.8, 6.2, 7.8] },
    },
    // the room as the camera sees it, relative to a photo's center (the same room the last lesson ended with)
    ROOM: {
      frame: [[-6, -3.6], [6, -3.6], [6, 3.6], [-6, 3.6]],
      back: [[-3.5, -2], [3.5, -2], [3.5, 2], [-3.5, 2]],
      corners: [[[-3.5, -2], [-6, -3.6]], [[3.5, -2], [6, -3.6]], [[3.5, 2], [6, 3.6]], [[-3.5, 2], [-6, 3.6]]],
      windows: [[[-2.1, 0], [-1, 0], [-1, 1.3], [-2.1, 1.3]], [[1, 0], [2.1, 0], [2.1, 1.3], [1, 1.3]]],
      // one person, really 2.4 tall on the scale of the face-on wall below: the left corner is 1.3 times as far as it seems,
      // the right one 0.7 times, so the photos show them 2.4 / 1.3 and 2.4 / 0.7 tall
      PERSON: 2.4,
      small: { feet: [-2.85, -2], h: 1.85 },  // photo 1: in the left back corner
      big: { feet: [2.85, -2], h: 3.43 },     // photo 2: in the right back corner, the head close under the ceiling
    },
    // floor plans seen from above, relative to each plan's center: the room as it looks, and as it is built
    PLANS: {
      wide: { c: [[-3.4, 0], [3.4, 0]], box: [-6.4, -2.6, 6.4, 2.2] },
      narrow: { c: [[0, 2.5], [0, -2.5]], box: [-2.6, -5.2, 2.6, 4.9] },
    },
    SEEN: { walls: [[-1.5, -0.8], [-1.5, 1.0], [1.5, 1.0], [1.5, -0.8]], cam: [0, -1.6] },
    // each built back corner lies on the camera's sight line through the seen one, 1.3 and 0.7 times as far
    BUILT: { walls: [[-1.5, -0.8], [-1.95, 1.75], [1.05, 0.25], [1.5, -0.8]], cam: [0, -1.6] },
    // the back wall face-on: its left edge 5.2 tall, its right edge 2.8 (the ratio 1.3 : 0.7 of the plan's distances)
    WALL: [[-3.5, -2.6], [3.5, -1.4], [3.5, 1.4], [-3.5, 2.6]],
    WALL_BOX: [-4.4, -3.1, 4.4, 3.1],
    // ABCD: the parallelogram of the last lesson. AB = DC = 5.0, AD = BC = 3.68; the diagonals cross at E (0.2, 0.1)
    ABCD: { A: [-3, -1.6], B: [2, -1.6], C: [3.4, 1.8], D: [-1.6, 1.8] },
    E: [0.2, 0.1],
    ABCD_BOX: [-4.6, -2.6, 4.6, 2.8],
    ABCD_TIGHT: [-3.5, -1.9, 3.9, 2.1],
    HINGE: [35, 145],                         // ∡A stays between these while the frame bends
    // where D slides in the Parallel-and-Equal guess (C follows at D + (B − A)), inside ABCD_TIGHT
    PE_SLIDE: [[-3.3, 1.3], [-1.2, 2.0]],
    // shapes the Opposite Angles guess morphs through, all parallelograms (∡A = ∡C, ∡B = ∡D): ∡A about 55° and 120°
    ANG_MORPH: [
      { A: [-3.2, -1.3], B: [1.9, -1.3], C: [3.62, 1.16], D: [-1.48, 1.16] },
      { A: [-1.8, -1.6], B: [2.5, -1.6], C: [0.9, 1.17], D: [-3.4, 1.17] },
    ],
    // the crossing diagonals: E (0.2, 0.1); AC at 208° with halves 3.62, DB at 316.6° with halves 2.48
    CROSS: { at: [0.2, 0.1], a: { deg: 208, ea: 3.62, ec: 3.62 }, b: { deg: 316.6, eb: 2.48, ed: 2.48 }, range: { a: [1.2, 4.2], b: [1.0, 3.2], between: [25, 155] } },
    CROSS_BOX: [-4.6, -3.4, 4.6, 3.6],
    // BUIC: BC and UI upright and 3.6 long; the counterexample moves U and I to make BU = CI = 4.87 with UI = 2.0
    BUIC: { B: [-2.4, -1.8], U: [2.4, -1.2], I: [2.4, 2.4], C: [-2.4, 1.8] },
    BUIC2: { U: [2.4, -1.0], I: [2.4, 1.0] },
    BUIC_BOX: [-3.4, -2.4, 3.4, 2.9],
    // the trapezoid beside ABCD when the false cards are explained
    TRAP: { P: [-2.6, -1.4], Q: [2.6, -1.4], R: [1.4, 1.4], S: [-1.0, 1.4] },
  };
  F.W = W;
  W.ABCD_SIDES = { AB: dist(W.ABCD.A, W.ABCD.B), AD: dist(W.ABCD.A, W.ABCD.D) };

  // a closed outline whose points follow a function
  F.live = (fn, o = {}) => {
    const m = new PathMob(fn(), Object.assign({ closed: true, stroke: K.text, width: 2, z: 6, join: 'miter' }, o));
    m.addUpdater(() => { m.pts = fn(); });
    return m;
  };

  // ---------------------------------------------------------------- a person (gray outline)
  F.person = (feet, h, o = {}) => {
    const [x, y] = feet, c = o.color || K.muted, w = o.width || 1.6;
    const head = [];
    for (let i = 0; i <= 28; i++) { const th = 2 * Math.PI * i / 28; head.push([x + 0.11 * h * Math.cos(th), y + 0.87 * h + 0.11 * h * Math.sin(th)]); }
    const sh = 0.72 * h, hip = 0.42 * h, bw = 0.15 * h;
    const body = [[x - bw, hip], [x - bw * 1.1, sh - 0.04 * h], [x - bw * 0.6, sh + 0.02 * h], [x + bw * 0.6, sh + 0.02 * h], [x + bw * 1.1, sh - 0.04 * h], [x + bw, hip]].map(([a, b]) => [a, y + b]);
    const legs = [[[x - 0.07 * h, y + hip], [x - 0.08 * h, y]], [[x + 0.07 * h, y + hip], [x + 0.08 * h, y]]];
    const mobs = [
      new PathMob(head, { stroke: c, width: w, z: 7 }),
      new PathMob(body, { closed: true, stroke: c, width: w, z: 7 }),
      ...legs.map(([p, q]) => Line(p, q, { stroke: c, width: w, z: 7 })),
    ];
    return { mobs, show: () => LaggedStart(mobs.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }) };
  };

  // ---------------------------------------------------------------- one photo of the room
  // which: 'small' (photo 1) or 'big' (photo 2); c the photo's center; k its scale
  F.photo = (ctx, c, k, which) => {
    const R = W.ROOM, w = ctx.narrow ? 1.6 : 2;
    const P = (p) => [c[0] + k * p[0], c[1] + k * p[1]];
    const frame = new PathMob(R.frame.map(P), { closed: true, stroke: K.muted, width: 1.5, z: 5, join: 'miter' });
    const back = new PathMob(R.back.map(P), { closed: true, stroke: K.text, width: w, z: 6, join: 'miter' });
    const corners = R.corners.map(([p, q]) => Line(P(p), P(q), { stroke: K.text, width: w, z: 6 }));
    const windows = R.windows.map((pts) => new PathMob(pts.map(P), { closed: true, stroke: K.text, width: w * 0.8, z: 6, join: 'miter' }));
    const who = R[which];
    const person = F.person(P(who.feet), k * who.h);
    const mobs = [frame, back, ...corners, ...windows, ...person.mobs];
    const show = () => LaggedStart([
      Create(frame, { runTime: 0.5 }),
      Create(back, { runTime: 0.7 }),
      LaggedStart(corners.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.25 }),
      AnimGroup(windows.map((m) => Create(m, { runTime: 0.5 }))),
    ], { lagRatio: 0.6 });
    // the back wall's left and right edges, for the beats that point at them
    const edges = [[R.back[3], R.back[0]], [R.back[2], R.back[1]]].map(([p, q]) => [P(p), P(q)]);
    return { frame, back, corners, windows, person, mobs, show, edges, P };
  };

  // ---------------------------------------------------------------- a floor plan (seen from above)
  // kind: 'seen' or 'built'; c the plan's center
  F.plan = (ctx, c, kind) => {
    const D = kind === 'seen' ? W.SEEN : W.BUILT, w = ctx.narrow ? 1.8 : 2.2;
    const P = (p) => [c[0] + p[0], c[1] + p[1]];
    const walls = new PathMob(D.walls.map(P), { stroke: K.text, width: w, z: 6, join: 'miter' });
    // the camera: a small box with its lens toward the room
    const cm = D.cam, cb = [[-0.22, -0.32], [0.22, -0.32], [0.22, -0.02], [-0.22, -0.02]].map((q) => P([cm[0] + q[0], cm[1] + q[1]]));
    const lens = [[-0.1, -0.02], [-0.16, 0.14], [0.16, 0.14], [0.1, -0.02]].map((q) => P([cm[0] + q[0], cm[1] + q[1]]));
    const camera = [new PathMob(cb, { closed: true, stroke: K.text, width: 1.6, z: 7, join: 'miter' }), new PathMob(lens, { closed: true, stroke: K.text, width: 1.6, z: 7, join: 'miter' })];
    // the camera's sight lines to the two back corners; in the built plan each runs on to the farther of its two corners
    // (the built one or the one the room seems to have), and the seemed back wall stays as a faint ghost
    const eye = P([cm[0], cm[1] + 0.14]);
    const far = (i) => { const q = D.walls[i], s = W.SEEN.walls[i]; return dist(eye, P(s)) > dist(eye, P(q)) ? s : q; };
    const sight = [1, 2].map((i) => Line(eye, P(far(i)), { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 }));
    const ghost = kind === 'built' ? new PathMob(W.SEEN.walls.slice(1, 3).map(P), { stroke: K.dim, width: 1.5, z: 5 }) : null;
    // a person in each back corner (gray dots), a little inside the room
    const inward = (q, r) => { const m = [(D.walls[1][0] + D.walls[2][0]) / 2, (D.walls[0][1] + D.walls[1][1]) / 2]; return P([q[0] + (m[0] - q[0]) * r, q[1] + (m[1] - q[1]) * r]); };
    const people = [inward(D.walls[1], 0.14), inward(D.walls[2], 0.14)];
    return { walls, camera, sight, ghost, people, eye, mobs: [walls, ...camera, ...sight, ghost].filter(Boolean), P };
  };

  // ---------------------------------------------------------------- the back wall, face-on
  // o.off shifts it; the floor and ceiling edges are pink, the upright edges white; two windows, mapped onto the slanted wall
  F.wallY = (x, top) => { const yf = -2.6 + (x + 3.5) * 1.2 / 7; return top ? -yf : yf; };
  F.wall = (ctx, off = [0, 0], k = 1) => {
    const P = (p) => [off[0] + k * p[0], off[1] + k * p[1]];
    const w = ctx.narrow ? 1.8 : 2.2;
    const [p, q, r, s] = W.WALL.map(P);
    const floor = Line(p, q, { stroke: K.pink, width: w, z: 6 }), ceiling = Line(s, r, { stroke: K.pink, width: w, z: 6 });
    const left = Line(p, s, { stroke: K.text, width: w, z: 6 }), right = Line(q, r, { stroke: K.text, width: w, z: 6 });
    // a window of the photo (x, y on a 4-tall wall) lands where the real wall's height at x puts it
    const map = ([x, y]) => P([x, y * F.wallY(x, true) / 2]);
    const windows = W.ROOM.windows.map((pts) => new PathMob(pts.map(map), { closed: true, stroke: K.text, width: w * 0.8, z: 6, join: 'miter' }));
    return { p, q, r, s, floor, ceiling, left, right, windows, P, mobs: [floor, ceiling, left, right, ...windows] };
  };

  // ---------------------------------------------------------------- the teaser's face of gray squares
  // a coarse grid; each square's gray comes from where it sits in a simple face (hair, face, eyes, mouth, shoulders)
  F.FACE = { cols: 13, rows: 15, cell: 0.5 };
  F.faceGray = (u, v) => {
    const inFace = (u / 0.6) ** 2 + ((v - 0.05) / 0.78) ** 2 < 1;
    const inHead = (u / 0.7) ** 2 + ((v - 0.12) / 0.86) ** 2 < 1;
    if (v < -0.82) return Math.abs(u) < 0.95 ? 0.32 : 0.5;
    if (!inHead) return 0.5;
    if (!inFace || v > 0.62) return 0.22;                       // hair around the face
    if (Math.hypot(u - 0.27, v - 0.2) < 0.13 || Math.hypot(u + 0.27, v - 0.2) < 0.13) return 0.2;  // eyes
    if (Math.abs(v + 0.42) < 0.07 && Math.abs(u) < 0.26) return 0.3;  // mouth
    if (Math.abs(u) < 0.07 && v > -0.2 && v < 0.12) return 0.62;      // nose
    return 0.8 - 0.12 * Math.abs(u);
  };
  F.face = (c = [0, 0]) => {
    const { cols, rows, cell } = F.FACE, out = [];
    for (let j = 0; j < rows; j++) {
      const row = [];
      for (let i = 0; i < cols; i++) {
        const u = (i + 0.5 - cols / 2) / (cols / 2), v = -((j + 0.5 - rows / 2) / (rows / 2));
        const g = Math.round(255 * (0.15 + 0.75 * Math.round(F.faceGray(u, v) * 5) / 5)).toString(16).padStart(2, '0');
        const x = c[0] + (i - cols / 2) * cell, y = c[1] + (rows / 2 - j - 1) * cell, m = 0.03;
        row.push(new PathMob([[x + m, y + m], [x + cell - m, y + m], [x + cell - m, y + cell - m], [x + m, y + cell - m]], { closed: true, stroke: 'none', width: 0, z: 5, style: { fill: `#${g}${g}${g}`, fillOpacity: 1 } }));
      }
      out.push(row);
    }
    return out;
  };

  // ---------------------------------------------------------------- the five small marked figures (HUD px)
  // kind: 'def' (arrowheads on both pairs), 'sides' (ticks on both pairs), 'pe' (one pair with arrowheads and ticks),
  // 'angles' (equal arcs on both pairs of opposite angles), 'diag' (diagonals with ticks on their halves).
  // (cx, cy) its center in px, w its width in px. Returns stroke mobs in HUD space.
  F.MINI = [[-0.5, -0.28], [0.26, -0.28], [0.5, 0.28], [-0.26, 0.28]];
  F.mini = (kind, cx, cy, w) => {
    const H = (p) => [cx + w * p[0], cy - w * p[1]];
    const [A, B, C, D] = F.MINI.map(H);
    const sw = 1.8, out = [];
    const line = (pts, color, o = {}) => { const m = new PathMob(pts, Object.assign({ space: 'hud', stroke: color, width: sw, z: 32, join: 'round' }, o)); out.push(m); return m; };
    line([A, B, C, D], K.text, { closed: true, join: 'miter' });
    const s = Math.max(5, w * 0.07);
    const dir = (p, q) => { const L = dist(p, q); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
    const arrow = (p, q, n, color) => {
      const u = dir(p, q), nn = [-u[1], u[0]], m = F.lerpPt(p, q, 0.5);
      for (let i = 0; i < n; i++) {
        const t = [m[0] + u[0] * (s * 0.5 + (i - (n - 1) / 2) * s * 0.8), m[1] + u[1] * (s * 0.5 + (i - (n - 1) / 2) * s * 0.8)];
        line([[t[0] - u[0] * s + nn[0] * s * 0.6, t[1] - u[1] * s + nn[1] * s * 0.6], t, [t[0] - u[0] * s - nn[0] * s * 0.6, t[1] - u[1] * s - nn[1] * s * 0.6]], color);
      }
    };
    const tick = (p, q, n, color, at = 0.5) => {
      const u = dir(p, q), nn = [-u[1], u[0]], m = F.lerpPt(p, q, at);
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * s * 0.7, c = [m[0] + u[0] * o, m[1] + u[1] * o];
        line([[c[0] - nn[0] * s * 0.8, c[1] - nn[1] * s * 0.8], [c[0] + nn[0] * s * 0.8, c[1] + nn[1] * s * 0.8]], color);
      }
    };
    const arc = (v, a, b, r, color) => {
      const h1 = Math.atan2(a[1] - v[1], a[0] - v[0]), h2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
      let d = h2 - h1;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      const pts = [];
      for (let i = 0; i <= 16; i++) { const t = h1 + d * i / 16; pts.push([v[0] + r * Math.cos(t), v[1] + r * Math.sin(t)]); }
      line(pts, color);
    };
    if (kind === 'def') { arrow(A, B, 1, K.gold); arrow(D, C, 1, K.gold); arrow(A, D, 2, K.pink); arrow(B, C, 2, K.pink); }
    if (kind === 'sides') { tick(A, B, 1, K.gold); tick(D, C, 1, K.gold); tick(A, D, 2, K.pink); tick(B, C, 2, K.pink); }
    if (kind === 'pe') { arrow(A, B, 1, K.gold); arrow(D, C, 1, K.gold); tick(A, B, 1, K.gold, 0.3); tick(D, C, 1, K.gold, 0.3); }
    if (kind === 'angles') {
      const r = Math.max(7, w * 0.11);
      arc(A, B, D, r, K.teal); arc(C, D, B, r, K.teal);
      arc(B, C, A, r - 2, K.lav); arc(B, C, A, r + 2, K.lav); arc(D, A, C, r - 2, K.lav); arc(D, A, C, r + 2, K.lav);
    }
    if (kind === 'diag') {
      const Em = F.lerpPt(A, C, 0.5);
      line([A, C], K.violet); line([B, D], K.text, { width: 1.5 });
      tick(A, Em, 1, K.violet); tick(Em, C, 1, K.violet); tick(B, Em, 2, K.text); tick(Em, D, 2, K.text);
    }
    return out;
  };
  F.showMini = (mobs) => LaggedStart([Create(mobs[0], { runTime: 0.6 }), AnimGroup(mobs.slice(1).map((m) => FadeIn(m, { runTime: 0.4 })))], { lagRatio: 0.7 });

  root.FIG = F;
})(window);
