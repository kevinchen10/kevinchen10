// Line art and numbers for "Slope" (window.FIG): our stand-in sketch of the steep-climbing airplane with its runway and dashed
// path, the column that spells out its name, a gray arrow along a line, and every coordinate the lesson uses. All new drawings:
// white strokes for what the geometry uses, gray for scenery and notes; the quantity colors are passed in by the lesson.
// World units are plane units, y up (the plane's point (x, y) is [x, y]); in the hook 1 unit is 1 meter.
(function (root) {
  const E = root.E || {};
  const { Poly, Line, Create, FadeIn, AnimGroup, LaggedStart, Succession, Write } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', teal: '#5CD0B3', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the world: every coordinate the lesson uses
  F.W = {
    // the hook, in meters: the runway, the climb along y = 0.8x, the 15 m across and 12 m up
    hookBox: [-8.8, -2.4, 17.6, 13.2], hookBoxN: [-4.5, -2.4, 16.5, 13.2],
    top: [15, 12], climbEnd: [11, 8.8],
    // the climb on a grid: the path is the ray from O through (15, 12)
    climbBox: [-2.6, -2, 17.6, 14.6], pathEnd: [16.5, 13.2],
    // the track the two dots ride on, from O along the path: x moves in steps of 1.25, y in steps of 1
    segA: [0, 0], segB: [16.25, 13], snapT: 1 / 13,
    U0: [5, 4], V0: [15, 12],
    // the two slope triangles: (0, 0) to (5, 4), and (5, 4) to (15, 12)
    O: [0, 0], c1: [5, 0], c2: [15, 4],
    // segments AB (uphill) and CD (downhill), side by side on one plane
    A: [-3, -1], B: [1, 2], C: [-6, 4], D: [-1, 2],
    abPlane: { x: [-7, 6], y: [-3, 5] }, abBox: [-7.6, -3.6, 6.6, 5.6],
    // on a phone each beat frames only what it uses: AB alone (closer in the guesses, before the wider tags and coordinates
    // arrive), CD alone, or both (sign)
    abBoxG: [-4.4, -2.2, 2.4, 3.2], cdBoxG: [-7, 0.8, 0.4, 4.8], abPlaneN: { x: [-7, 2.6], y: [-2.5, 5] }, flatBoxN: [-6.2, -0.8, 2.9, 4.4],
    abBoxN: [-5.2, -2.4, 3, 3.4], cdBoxN: [-7.6, 0.6, 0.8, 5.2], signBoxN: [-7, -2.2, 2.4, 5],
    // a horizontal line and a vertical line on the same plane
    H1: [-5, 3], H2: [2, 3], V1: [3, -2], V2: [3, 4],
    // the line turned about O: its dot rides a circle of radius 3.5
    stPlane: { x: [-5, 5], y: [-4, 4.5] }, stBox: [-5.6, -4.6, 5.6, 5.1], stR: 3.5, stFrom: -88, stTo: 88, st0: 30,
    // your turn: side ST of triangle RST; R joins in the teaser
    R: [8, 4], S: [-6, 2], T: [-4, -2], ytPlane: { x: [-7, 9], y: [-3, 5] }, ytBox: [-7.6, -3.6, 9.6, 5.6], ytBoxN: [-8.8, -3.6, 9.6, 5.6], ytPlaneS: { x: [-9, 2], y: [-3, 4] }, ytBoxS: [-8.8, -3.2, 1.2, 3.6],
  };
  // the point of the track at parameter k (k = 0 … 13): x = 1.25k, y = k
  F.track = (k) => [F.W.segA[0] + 1.25 * k, F.W.segA[1] + k];

  // ---------------------------------------------------------------- the hook: a gray runway, our white outline of an
  // airplane (body, one wing, tail fin) that rolls a little way and climbs along the dashed path y = 0.8x, and a gray note
  // naming the original as a photograph. extend() carries the dashed path on to (15, 12) and adds gray 15 m and 12 m marks.
  F.airplane = (ctx) => {
    const u = ctx.uiScale, sz = ctx.narrow ? 12 : 14;
    const ang = Math.atan(0.8);
    const body = [[1.6, 0], [1.2, 0.22], [-1.2, 0.22], [-1.6, 0.9], [-1.85, 0.9], [-1.6, 0.05], [-1.5, -0.18], [1.2, -0.18]];
    const wing = [[0.35, 0], [-0.25, -0.95], [-0.6, -0.95], [-0.25, 0]];
    // t from 0 to 1: rolls from (−4, 0) to (0, 0) for the first fifth, then climbs to (11, 8.8), tilting up as it lifts off
    const S = { t: 0 };
    const pose = () => {
      const t = S.t;
      if (t <= 0.2) return { c: [-4 + 20 * t, 0], a: 0 };
      const s = (t - 0.2) / 0.8, tilt = Math.min(1, s * 6);
      return { c: [11 * s, 8.8 * s], a: ang * tilt };
    };
    const place = (pts) => () => {
      const { c, a } = pose(), ca = Math.cos(a), sa = Math.sin(a);
      const cx = c[0], cy = c[1] + 0.35;
      return pts.map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca]);
    };
    const mk = (pts) => {
      const at = place(pts);
      const m = Poly(at(), { closed: true, stroke: K.text, width: 2, z: 8 });
      m.addUpdater(() => { m.pts = at(); });
      return m;
    };
    const runway = Poly([[-8, 0], [1, 0], [1, -0.35], [-8, -0.35]], { closed: true, stroke: K.muted, width: 1.5, fill: K.muted, fillOpacity: 0.15, z: 4 });
    const path = Line([0, 0.35], [11, 9.15], { stroke: K.text, width: 1.5, dash: '6 6', z: 5 });
    const plane = [mk(body), mk(wing)];
    // on a phone the note wraps onto two lines, clear of the Continue zone
    const note = E.Text('our sketch; the original is a photograph of a VSTOL plane', Object.assign({ at: [ctx.narrow ? -4.3 : -8, -0.35], align: 'left', size: sz, color: K.muted, dy: 22 * u, z: 22 }, ctx.narrow ? { width: 190, valign: 'top', dy: 10 * u } : {}));
    // the rest of the path, and the 15 m and 12 m it covers
    const more = Line([11, 9.15], [15, 12.35], { stroke: K.text, width: 1.5, dash: '6 6', z: 5 });
    const across = Line([0, 0], [15, 0], { stroke: K.muted, width: 1.2, dash: '4 4', z: 5 });
    const up = Line([15, 0], [15, 12], { stroke: K.muted, width: 1.2, dash: '4 4', z: 5 });
    const ls = ctx.narrow ? 13 : 15;
    const lab15 = E.Text('15 m', { at: [7.5, 0], size: ls, color: K.muted, dy: -14 * u, z: 22 });
    const lab12 = E.Text('12 m', { at: [15, 6], size: ls, color: K.muted, align: 'left', dx: 8 * u, z: 22 });
    const A = { S, runway, path, plane, note, more, dims: [across, up, lab15, lab12] };
    A.mobs = [runway, path, ...plane, note, more, ...A.dims];
    A.show = () => Succession([AnimGroup([Create(runway, { runTime: 0.8 }), FadeIn(note, { runTime: 0.8 })]),
      AnimGroup(plane.map((m) => Create(m, { runTime: 0.7 }))),
      E.tween(S, { t: 0.2 }, { runTime: 0.9 }),
      AnimGroup([Create(path, { runTime: 2 }), E.tween(S, { t: 1 }, { runTime: 2 })])]);
    A.extend = () => Succession([Create(more, { runTime: 0.6 }),
      LaggedStart([Create(across, { runTime: 0.6 }), Create(up, { runTime: 0.6 })], { lagRatio: 0.5 }),
      AnimGroup([FadeIn(lab15, { runTime: 0.5 }), FadeIn(lab12, { runTime: 0.5 })])]);
    return A;
  };

  // ---------------------------------------------------------------- the name, spelled out: a HUD column at the top left of
  // the stage, each bold capital of V S T O L writing first, then the rest of its word. inset() is the room it takes (left of
  // the figure on a wide stage, above it on a narrow one).
  F.vstol = (ctx) => {
    const u = ctx.uiScale, n = ctx.narrow;
    const big = n ? 19 : 22, small = n ? 16 : 18, step = (n ? 24 : 29) * u;
    const rows = [['V', 'ertical'], ['S', 'hort'], ['T', 'ake'], ['O', 'ff and'], ['L', 'anding']];
    const x0 = ctx.insets.left + (n ? 18 : 22) * u, y0 = ctx.insets.top + (n ? 14 : 22) * u;
    const letters = [], rests = [];
    let widest = 0;
    rows.forEach(([c, rest], i) => {
      const y = y0 + i * step;
      const w = root.W.measure(`\\mathbf{${c}}`, { tex: true, size: big * u }).w;
      const rw = root.W.measure(rest, { size: small * u }).w;
      widest = Math.max(widest, w + rw);
      letters.push(new E.Label(`\\mathbf{${c}}`, { space: 'hud', at: [x0, y], align: 'left', valign: 'top', size: big, color: K.text, z: 30 }));
      rests.push(E.Text(rest, { space: 'hud', at: [x0 + w, y + (big - small) * 0.55 * u], align: 'left', valign: 'top', size: small, color: K.text, z: 30 }));
    });
    const V = { letters, rests, mobs: [...letters, ...rests] };
    V.show = () => Succession([LaggedStart(letters.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.4 }),
      LaggedStart(rests.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.35 })]);
    V.inset = () => (n ? { top: Math.round((n ? 14 : 22) * u + rows.length * step + 6 * u) } : { left: Math.round((22 * u + widest + 16 * u)) });
    return V;
  };

  // ---------------------------------------------------------------- a gray arrow beside a line, from p to q (shifted off the
  // line by `off` px to its left, so it never covers it): a stroke and a chevron at q
  F.arrow = (ctx, p, q, o = {}) => {
    const color = o.color || K.muted, off = o.off ?? 14, width = o.width ?? 1.8;
    const shift = (pt) => () => {
      const s = ctx.scene.cam.s, k = (off * ctx.uiScale) / s;
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      return [pt[0] - (dy / L) * k, pt[1] + (dx / L) * k];
    };
    const a = shift(p), b = shift(q);
    const line = Line(a(), b(), { stroke: color, width, z: 7 });
    line.addUpdater(() => { line.pts = [a(), b()]; });
    const head = root.W.chevron(b, [q[0] - p[0], q[1] - p[1]], { stroke: color, width, z: 7, len: 10 });
    // the word sits at the middle of the arrow, or (wordAt 'head') starts just past its head
    const head0 = o.wordAt === 'head';
    const wordAt = () => { const m = a(), n2 = b(); return head0 ? n2 : [(m[0] + n2[0]) / 2, (m[1] + n2[1]) / 2]; };
    const word = o.word ? E.Text(o.word, { at: wordAt, align: head0 ? 'left' : undefined, size: ctx.narrow ? 13 : 15, color, dx: (o.wordDx || 0) * ctx.uiScale, dy: (o.wordDy ?? -14) * ctx.uiScale, z: 22 }) : null;
    const R = { line, head, word, mobs: [line, head, word].filter(Boolean) };
    R.show = () => Succession([Create(line, { runTime: 0.7 }), AnimGroup([FadeIn(head, { runTime: 0.25 }), ...(word ? [FadeIn(word, { runTime: 0.4 })] : [])])]);
    return R;
  };

  // ---------------------------------------------------------------- numbers
  // a slope's steepness from the angle (degrees) of the turned line; the sign tells uphill (+) from downhill (−)
  F.mOfDeg = (deg) => Math.tan(deg * Math.PI / 180);

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
