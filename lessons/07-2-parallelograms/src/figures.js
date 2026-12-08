// Line art and world constants for "Parallelograms": the octopus and its three shape cards, ▱ABCD with the shapes a drag
// passes through, ▱SLED, ▱STAG, ▱CART and the room of the teaser.
// Everything is stroke-only and white, 2 px, drawn on with Create; the cards are gray frames.
// World units, y up. Pure numbers live in FIG.W so the tests can read them.
(function (root) {
  const { PathMob, Line, Create, LaggedStart, AnimGroup } = E;
  const K = {
    text: '#ffffff', muted: '#888888', dim: '#555555', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3', lav: '#c08ce8', violet: '#8c93f5',
  };
  const F = { K };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.lerp = (a, b, t) => a + (b - a) * t;
  F.add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  F.lerpPt = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
  F.rot = (p, deg, c = [0, 0]) => {
    const a = deg * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1];
    return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
  };

  // ---------------------------------------------------------------- the world
  const W = {
    // the octopus and its three cards: wide in one row under the octopus; on a phone the same row, closer together
    OCT: {
      wide: { oct: [0, 2.15], k: 0.85, cards: [[-4.4, -1.4], [0, -1.4], [4.4, -1.4]], box: [-7.5, -3.5, 7.5, 4.6] },
      narrow: { oct: [0, 2.8], k: 1.05, cards: [[-3.9, -1.4], [0, -1.4], [3.9, -1.4]], box: [-5.9, -3.5, 5.9, 5.8] },
    },
    CARD: [3.6, 3.0],
    // the three shapes, relative to their card centers: A lies down, B is A turned a quarter turn, C is a dented hexagon
    // as wide and as low as A (the same shapes as the teaser of the lesson before)
    OCTO: {
      A: [[-1.2, -0.45], [0.7, -0.45], [1.2, 0.45], [-0.7, 0.45]],
      C: [[-1.2, -0.45], [0.5, -0.45], [1.2, 0], [0.5, 0.45], [-1.2, 0.45], [-0.6, 0]],
    },
    // the hook resolved: the three cards again, larger, so the marks on A and B can be read (a column on a phone)
    RESOLVE: {
      wide: { cards: [[-5.6, 0], [0, 0], [5.6, 0]], k: 1.4, box: [-8.3, -3.1, 8.3, 2.3] },
      narrow: { cards: [[0.5, 4.6], [0.5, 0], [0.5, -4.6]], k: 1.35, box: [-3.3, -6.8, 3.3, 6.8] },
    },
    // ▱ABCD: angles 67.6° and 112.4°; AB = DC = 5.0, AD = BC = 3.7; the diagonals AC = 7.2 and DB = 5.0 cross at E (0.2, 0.1)
    ABCD: { A: [-3, -1.6], B: [2, -1.6], C: [3.4, 1.8], D: [-1.6, 1.8] },
    ABCD_BOX: [-4.6, -2.6, 4.6, 2.8],
    ABCD_TIGHT: [-3.5, -1.9, 3.9, 2.1],
    BOUNDS: [-4.4, -2.6, 4.4, 2.8],
    // four shapes a drag might pass through (A stays; C = B + D − A), drawn faintly in the confession
    GHOSTS: [
      { B: [2.6, -2.2], D: [-2.4, 1.4] },
      { B: [1.2, -1.0], D: [-2.2, 2.2] },
      { B: [1.8, -2.2], D: [-0.8, 2.0] },
      { B: [2.2, -0.8], D: [-3.4, 1.6] },
    ],
    SLED: { S: [-2.8, -1.3], L: [2.2, -1.3], E: [3.2, 1.3], D: [-1.8, 1.3] },
    STAG: { S: [-2.6, -1.2], T: [2.4, -1.2], A: [3.2, 1.2], G: [-1.8, 1.2] },
    STAG_E: [0.3, 0],
    CART: { C: [-2, -1.3], A: [2.6, -1.3], R: [1.9, 1.31], T: [-2.7, 1.31] },
    // the teaser's room, seen from the doorway: the back wall, the corner lines, two windows; two people in the back corners
    ROOM: {
      back: [[-3.5, -2], [3.5, -2], [3.5, 2], [-3.5, 2]],
      corners: [[[-3.5, -2], [-6, -3.6]], [[3.5, -2], [6, -3.6]], [[3.5, 2], [6, 3.6]], [[-3.5, 2], [-6, 3.6]]],
      windows: [[[-2.1, 0], [-1, 0], [-1, 1.3], [-2.1, 1.3]], [[1, 0], [2.1, 0], [2.1, 1.3], [1, 1.3]]],
      // the people stand in the back corners, clear of the windows
      small: { feet: [-2.85, -2], h: 1.6 },
      big: { feet: [2.85, -2], h: 3.6 },
      box: [-6.2, -3.8, 6.2, 3.8],
    },
  };
  W.OCTO.B = W.OCTO.A.map(([x, y]) => [-y, x]);
  F.W = W;

  // a closed outline whose points follow a function
  F.live = (fn, o = {}) => {
    const m = new PathMob(fn(), Object.assign({ closed: true, stroke: K.text, width: 2, z: 6, join: 'miter' }, o));
    m.addUpdater(() => { m.pts = fn(); });
    return m;
  };

  // ---------------------------------------------------------------- the octopus
  F.octopus = (ctx, at = [0, 0], k = 1) => {
    const P = (x, y) => [at[0] + k * x, at[1] + k * y];
    const w = ctx.narrow ? 1.6 : 2;
    // the mantle: a rounded dome, a little wider at the top
    const mantle = [];
    for (let i = 0; i <= 48; i++) {
      const th = Math.PI * (-0.12 + 1.24 * i / 48);
      mantle.push(P(1.35 * Math.cos(th) * (1 + 0.06 * Math.sin(th)), 1.0 + 1.7 * Math.sin(th)));
    }
    const head = new PathMob(mantle, { stroke: K.text, width: w, z: 6 });
    const eye = (x) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const th = 2 * Math.PI * i / 24; pts.push(P(x + 0.26 * Math.cos(th), 0.75 + 0.2 * Math.sin(th))); }
      return [new PathMob(pts, { stroke: K.text, width: w * 0.8, z: 6 }), Line(P(x - 0.13, 0.75), P(x + 0.13, 0.75), { stroke: K.text, width: w * 1.3, z: 6 })];
    };
    const eyes = [...eye(-0.55), ...eye(0.55)];
    // eight arms, curling at their tips
    const arms = [];
    const n = 8;
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) / ((n - 1) / 2); // -1 .. 1
      const x0 = 1.15 * s, pts = [];
      for (let j = 0; j <= 30; j++) {
        const t = j / 30;
        const x = x0 + s * 1.6 * t + 0.22 * Math.sin(Math.PI * (2.2 * t + i * 0.5)) * t;
        const y = 0.55 - 0.2 * Math.abs(s) - 2.3 * t * (1 - 0.35 * Math.abs(s));
        pts.push(P(x, y));
      }
      const end = pts[pts.length - 1], dir = s >= 0 ? 1 : -1;
      for (let j = 1; j <= 10; j++) { const th = Math.PI * j / 10; pts.push([end[0] + dir * k * 0.18 * Math.sin(th), end[1] + k * 0.18 * (1 - Math.cos(th))]); }
      arms.push(new PathMob(pts, { stroke: K.text, width: w * 0.9, z: 6 }));
    }
    const mobs = [head, ...eyes, ...arms];
    return {
      head, eyes, arms, mobs,
      show: () => LaggedStart([Create(head, { runTime: 1 }), AnimGroup(eyes.map((m) => Create(m, { runTime: 0.5 }))), LaggedStart(arms.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.12 })], { lagRatio: 0.45 }),
    };
  };

  // ---------------------------------------------------------------- the teaser's room and a person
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
  F.room = (ctx) => {
    const R = W.ROOM, w = ctx.narrow ? 1.6 : 2;
    const back = new PathMob(R.back, { closed: true, stroke: K.text, width: w, z: 6, join: 'miter' });
    const corners = R.corners.map(([p, q]) => Line(p, q, { stroke: K.text, width: w, z: 6 }));
    const windows = R.windows.map((pts) => new PathMob(pts, { closed: true, stroke: K.text, width: w * 0.8, z: 6, join: 'miter' }));
    const frame = new PathMob([[-6, -3.6], [6, -3.6], [6, 3.6], [-6, 3.6]], { closed: true, stroke: K.muted, width: 1.5, z: 5, join: 'miter' });
    const small = F.person(R.small.feet, R.small.h), big = F.person(R.big.feet, R.big.h);
    return { back, corners, windows, frame, small, big, mobs: [frame, back, ...corners, ...windows, ...small.mobs, ...big.mobs] };
  };

  root.FIG = F;
})(window);
