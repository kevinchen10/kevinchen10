// "Circles, Radii, and Chords": colors, the world coordinates every beat shares, and the two drawings of this lesson
// alone: the walking ants (our own stand-in, short gray dashes on rings, never a copy of the museum drawing) and the
// pebble's ripples. World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const { PathMob, Dot, Create, FadeIn, FadeOut, LaggedStart, AnimGroup, Anim, Text } = E;
  const RAD = Math.PI / 180;
  const F = {};
  const K = F.K = {
    text: '#FFFFFF', muted: '#888888',
    gold: '#F0AC5F',     // a radius and its length r
    pink: '#EE8FC6',     // the chord in focus and its halves
    lav: '#C08CE8',      // the line through the center
    violet: '#8C93F5',   // a diameter and its length d (captions say "violet")
  };
  const polar = F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.P3 = (deg) => polar([0, 0], 3, deg);                     // the point of circle O (r = 3) in that direction
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.norm = (d) => ((d % 360) + 360) % 360;
  F.degOf = (p, c = [0, 0]) => F.norm(Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD);
  F.gap = (a, b) => { const d = Math.abs(F.norm(a) - F.norm(b)) % 360; return d > 180 ? 360 - d : d; };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // the chord AB of circle O (r = 3) whose ends lie at angles a and b: its length, 6 sin(half the arc between them)
  F.chordLen = (a, b) => 6 * Math.sin(F.gap(a, b) / 2 * RAD);
  // the distance from point p to the line through q at heading h
  F.lineDist = (p, q, h) => Math.abs((p[0] - q[0]) * Math.sin(h * RAD) - (p[1] - q[1]) * Math.cos(h * RAD));
  // the perpendicular bisector of the chord from angle a to angle b passes through its midpoint at heading (a + b) / 2
  F.bisHeading = (a, b) => (a + b) / 2;

  // ------------------------------------------------------------ the world
  F.W = {
    ANT_BOX: [-4, -3.8, 4, 3.8],
    BOX: [-4.2, -3.8, 4.2, 3.8],             // circle O, r = 3, and every chord figure
    R: 3,
    RINGS: [[1.0, 10], [1.7, 13], [2.4, 15], [3.1, 18]], // the ants' rings: radius and how many ants walk on it
    ANT_SPEED: 0.25,                         // units per second, counterclockwise
    P0: 40,                                  // drag-p: P starts at 40°
    CHORD: { A: 200, B: 100, DIAM: 20 },     // chord, through-center: B is dragged until AB passes through O
    LEVEL: { A: 150, B: 30 },                // the level chord at y = 1.5, C (0, 1.5)
    FLAT: { A: 180, B: 0, TURN: 50 },        // confess: the chord slides into a diameter, the line turns to 50°
    BIS: { A: 190, B: 280, ARC: 2.6, GHOST: 80 }, // the chord whose perpendicular bisector is built; the "suppose" line
    RIPPLES: { SPEED: 1.125, LAG: 0.6, N: 5 },
    // your turn, 1 unit = 0.6 of the problem's units: HU = 5 is 3 units, HM = 3 is 1.8
    YT: { H: [0, 0], R: [0, 3], A: [0, -3], B: [-2.4, -1.8], U: [2.4, -1.8], M: [0, -1.8], BOX: [-4, -3.8, 4, 3.8] },
  };

  // ------------------------------------------------------------ the ants: gray dashes walking on four rings
  // Each dash is 0.22 long and lies along its ring. They walk counterclockwise while they are on stage (never while the
  // scene replays instantly or the learner asked for reduced motion: then they stand still). A few loose dashes sit off
  // the rings, the way some ants in a real mill wander at its edge.
  const LOOSE = [[3.75, 52, 20], [3.6, 128, 75], [0.4, 230, 10], [3.75, 300, 140], [2.05, 345, 60], [1.35, 165, 120]];
  F.ants = (ctx) => {
    const st = { t0: null, raf: null };
    const t = () => (st.t0 == null ? 0 : (performance.now() - st.t0) / 1000);
    const w = ctx.narrow ? 2.2 : 2.6;
    const rings = F.W.RINGS.map(([r, n], k) => Array.from({ length: n }, (_, i) => {
      const phase = 360 * i / n + 23 * k, half = 0.11 / r / RAD;
      const m = new PathMob([[0, 0], [0, 0]], { stroke: K.muted, width: w, cap: 'round', z: 4 });
      m.addUpdater(() => {
        const a = phase + F.W.ANT_SPEED * t() / r / RAD;
        m.pts = [polar([0, 0], r, a - half), polar([0, 0], r, a + half)];
      });
      return m;
    }));
    const loose = LOOSE.map(([r, deg, h]) => {
      const c = polar([0, 0], r, deg), u = [0.11 * Math.cos(h * RAD), 0.11 * Math.sin(h * RAD)];
      return new PathMob([[c[0] - u[0], c[1] - u[1]], [c[0] + u[0], c[1] + u[1]]], { stroke: K.muted, width: w, cap: 'round', z: 4 });
    });
    st.rings = rings;
    st.mobs = [...rings.flat(), ...loose];
    st.show = () => LaggedStart([...rings.map((ring) => LaggedStart(ring.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.15 })),
      LaggedStart(loose.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 })], { lagRatio: 0.35 });
    st.hide = () => AnimGroup(st.mobs.filter((m) => m.scene).map((m) => FadeOut(m, { runTime: 0.6 })));
    st.spin = () => {
      if (ctx.reduced || st.raf != null) return;
      if (st.t0 == null) st.t0 = performance.now();
      const loop = () => {
        if (!st.mobs[0].scene) { st.raf = null; return; }
        ctx.scene.requestRender();
        st.raf = requestAnimationFrame(loop);
      };
      st.raf = requestAnimationFrame(loop);
    };
    return st;
  };

  // ------------------------------------------------------------ the pebble's ripples
  // A gray drop falls on the center; five white rings spread from it one after another, 0.6 s apart, all at the same
  // speed, fading as they grow. They come to rest at radii 3.4, 2.725, 2.05, 1.375 and 0.7.
  const circlePts = (r, n = 96) => Array.from({ length: n }, (_, i) => polar([0, 0], Math.max(r, 1e-3), 360 * i / n));
  F.ripples = (ctx) => {
    const R = F.W.RIPPLES, st = { t: 0 };
    const radius = (k) => Math.max(0, R.SPEED * (st.t - R.LAG * k));
    const rings = Array.from({ length: R.N }, (_, k) => {
      const m = new PathMob(circlePts(0.001), { closed: true, stroke: K.text, width: ctx.narrow ? 1.6 : 2, z: 5 });
      m.addUpdater(() => { const r = radius(k); m.pts = circlePts(r); m.style.opacity = r <= 0 ? 0 : 1 - 0.55 * Math.min(1, r / 3.4); });
      return m;
    });
    const drop = new Dot([0, 3.4], { r: 6, style: { fill: K.muted, stroke: 'none' }, z: 6 });
    st.mobs = [...rings, drop];
    const T = 3.4 / R.SPEED;
    st.play = () => new E.Succession([
      new Anim({ runTime: 0.6 }, {
        begin: (sc) => { (sc || ctx.scene).add(drop); drop.style.opacity = 1; },
        update: (a) => { drop.p = [0, 3.4 * (1 - a * a)]; },
        finish: () => { drop.p = [0, 0]; },
      }),
      new Anim({ runTime: T, rateFunc: E.rate.linear }, {
        begin: (sc) => { (sc || ctx.scene).add(...rings); },
        update: (a) => { st.t = T * a; drop.style.opacity = Math.max(0, 1 - 4 * a); },
        finish: () => { st.t = T; drop.style.opacity = 0; if (drop.scene) drop.scene.remove(drop); },
      }),
    ]);
    st.hide = () => AnimGroup(rings.filter((m) => m.scene).map((m) => FadeOut(m, { runTime: 0.7 })));
    return st;
  };

  // ------------------------------------------------------------ a small gray note on the HUD, under the figure
  F.note = (ctx, s) => {
    const ui = ctx.uiScale, i = ctx.insets, size = ctx.narrow ? 13 : 14;
    const width = Math.min(ctx.size.w - i.left - i.right - 16 * ui, 620 * ui);
    const h = (W.measure(s, { size: size * ui, width }).h || size * ui * 1.3);
    const lab = Text(s, { space: 'hud', at: [ctx.size.w / 2, ctx.size.h - i.bottom - 6 * ui - h / 2], width, size, color: K.muted, z: 30 });
    return { lab, inset: { bottom: Math.ceil(h + 14 * ui) } };
  };

  root.FIG = F;
})(window);
