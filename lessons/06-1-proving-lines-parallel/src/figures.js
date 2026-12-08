// Line art and world constants for "Proving Lines Parallel": the two lines across flat land (with a person between them),
// the crossing of two lines by a transversal, the transversal quiz, the four lines y, a, c, k, the takeaway icons and the
// leaning bell tower of the teaser. Everything is stroke-only and new: white 2 px line art, muted gray for idle marks.
// Colors: the transversal lavender, corresponding pairs gold, alternate interior pairs pink, same-side interior pairs periwinkle.
(function (root) {
  const { PathMob, Dot, Line, Arc } = E;
  const RAD = Math.PI / 180;
  const K = { white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd', lav: '#c08ce8', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5' };
  const F = { K, RAD };
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  F.polar = polar;
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.tc = tc;

  // ---------------------------------------------------------------- the crossing (world units, y up)
  // A on l1 (y = 1.6), B on l2 (y = -1.6); the transversal t heads 65 degrees, so the parallel lines make 65 and 115 degrees
  F.A = [0.746, 1.6];
  F.B = [-0.746, -1.6];
  F.T = 65;
  // a laptop shows the plan's 13-unit box; a phone a 7.2-unit one, so the two crossings stay far enough apart to tap. On a phone
  // the box reaches lower, so t's name (at its lower end) sits well below B and its angle numbers
  F.box = (narrow) => (narrow ? [-3.6, -4.2, 3.6, 3.4] : [-6.5, -3.4, 6.5, 3.4]);
  // the supposed meeting point of the proof, with l2 turned to 30 degrees: C = (4.797, 1.6); on a phone the box slides right to hold it
  F.H_SUPPOSED = 30;
  F.C = [-0.746 + 3.2 / Math.tan(30 * RAD), 1.6];
  F.proofBox = (narrow) => (narrow ? [-2.4, -4.2, 5.6, 3.4] : [-6.5, -3.4, 6.5, 3.4]);
  // how far from B the two lines meet when l2 heads h degrees (l1 is level): the drawing's "C: n units from B"
  F.meetUnits = (h) => 3.2 / Math.sin(Math.abs(h) * RAD);

  // ---------------------------------------------------------------- the transversal quiz: lines m and n, candidates a, b, c
  const meet = (p, hp, q, hq) => {
    const u = [Math.cos(hp * RAD), Math.sin(hp * RAD)], v = [Math.cos(hq * RAD), Math.sin(hq * RAD)];
    const c = u[0] * v[1] - u[1] * v[0];
    if (Math.abs(c) < 1e-12) return null;
    const t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / c;
    return [p[0] + t * u[0], p[1] + t * u[1]];
  };
  F.meet = meet;
  // A phone gets the same picture stretched: x by 0.55 and y by 1.5. Stretching keeps which lines cross and which never meet,
  // and turns the wide, flat quiz into a tall one that fills a phone's stage.
  F.quiz = (narrow) => {
    const sx = narrow ? 0.55 : 1, sy = narrow ? 1.5 : 1;
    const P = (p) => [p[0] * sx, p[1] * sy];
    const H = (h) => Math.atan2(sy * Math.sin(h * RAD), sx * Math.cos(h * RAD)) / RAD;
    const ln = (p, h) => ({ p: P(p), h: H(h) });
    const m = { p: [-5, -1.2], h: 14 }, n = { p: [-5, 1.8], h: -10 };
    const X = meet(m.p, m.h, n.p, n.h);
    // c has n's heading, so it never meets n; it crosses m at x = -4.5, well inside the picture
    const cAt = [-4.5, -1.2 + Math.tan(14 * RAD) * 0.5];
    return {
      m: ln(m.p, m.h), n: ln(n.p, n.h), X: P(X),
      a: ln([-2.6, 0], 80),
      b: ln(X, 100),
      c: ln(cAt, -10),
      box: narrow ? [-6.5 * sx, -3 * sy, 6.5 * sx, 3 * sy] : [-6.5, -3, 6.5, 3],
      // tap points for the walkthrough: on a, away from the others; on b, near its top end
      tapA: P([-2.6, 0]),
      tapB: P([X[0] + (2.3 - X[1]) / Math.tan(100 * RAD), 2.3]),
    };
  };
  F.QUIZ = F.quiz(false);

  // ---------------------------------------------------------------- the four lines y, a, c, k
  F.FOUR = (() => {
    const L = { y: { p: [0, 2.2], h: 4 }, a: { p: [0, -1.2], h: -3 }, c: { p: [-2.2, 0.5], h: 70 }, k: { p: [2.2, 0.5], h: 62 } };
    const at = (u, v) => meet(L[u].p, L[u].h, L[v].p, L[v].h);
    // each angle lies below its level line and right of its slanted line: from the slanted line's lower half round to the level line's right half
    const ang = (lvl, sl) => ({ V: at(lvl, sl), from: L[sl].h + 180, to: L[lvl].h + 360 });
    return { L, at, angles: { 1: ang('y', 'c'), 2: ang('a', 'c'), 3: ang('a', 'k') }, box: [-6, -3.2, 6, 3.6], narrowBox: [-4.4, -4.4, 4.4, 4.8] };
  })();

  // ---------------------------------------------------------------- the land: two lines run to the horizon
  F.LAND = { horizon: 3, vp: [0, 3], feet: [-3, 3], bottom: -3.4, person: [0, -2.4], height: 1.3, box: [-7, -3.6, 7, 3.6], narrowBox: [-4.4, -3.6, 4.4, 3.6] };
  // a mob whose points are kept as a base copy, so the whole drawing can be squeezed sideways (the turn-around)
  const based = (m) => { m.base = m.pts.map((p) => p.slice()); return m; };
  F.land = (ctx) => {
    const Ld = F.LAND, w = ctx.narrow ? 1.8 : 2;
    const horizon = based(Line([-7.6, Ld.horizon], [7.6, Ld.horizon], { stroke: K.white, width: w, z: 3 }));
    // ground hatching: short level strokes in rows that crowd together toward the horizon
    const hatch = [];
    for (let r = 1; r <= 7; r++) {
      const f = Math.pow(r / 7.4, 1.6), y = Ld.horizon - 6.5 * f, half = 0.08 + 0.32 * f, lineX = 3 * (Ld.horizon - y) / 6.4;
      for (let j = -6; j <= 6; j++) {
        const x = (j * 1.25 + (r % 2) * 0.62) * (0.25 + 1.2 * f);
        if (Math.abs(x) > 7.3) continue;
        if (Math.abs(Math.abs(x) - lineX) < half + 0.25) continue; // keep clear of the two lines
        if (Math.abs(x) < 0.7 && y < -1 && y > -3.2) continue;      // and of the person
        hatch.push(based(Line([x - half, y], [x + half, y], { stroke: K.muted, width: 1, z: 2 })));
      }
    }
    const left = based(Line([-Ld.feet[1], Ld.bottom], Ld.vp, { stroke: K.white, width: ctx.narrow ? 2.2 : 2.6, z: 5 }));
    const right = based(Line([Ld.feet[1], Ld.bottom], Ld.vp, { stroke: K.white, width: ctx.narrow ? 2.2 : 2.6, z: 5 }));
    const person = F.person(ctx, Ld.person, Ld.height);
    const all = [horizon, ...hatch, left, right];
    return {
      horizon, hatch, left, right, person, all,
      squeeze(sx) { for (const m of all) m.pts = m.base.map((p) => [p[0] * sx, p[1]]); person.sx = sx; person.update(); },
      mobs: [...all, ...person.mobs],
    };
  };

  // a person, seen from behind (no face) or from the front (two eyes and a smile); feet at `at`, `h` tall
  F.person = (ctx, at, h) => {
    const w = ctx.narrow ? 1.6 : 2;
    const circle = (cx, cy, r, n = 18) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos(2 * Math.PI * i / n), cy + r * Math.sin(2 * Math.PI * i / n)]);
    // local shapes, in units of the height
    const shapes = [
      { pts: circle(0, 0.88, 0.09), closed: true },                 // head
      { pts: [[0, 0.79], [0, 0.42]] },                              // body
      { pts: [[-0.17, 0.46], [0, 0.72], [0.17, 0.46]] },            // arms
      { pts: [[-0.12, 0], [0, 0.42], [0.12, 0]] },                  // legs
    ];
    const face = [
      { pts: circle(-0.032, 0.9, 0.008, 6), closed: true, dot: true },
      { pts: circle(0.032, 0.9, 0.008, 6), closed: true, dot: true },
      { pts: Array.from({ length: 7 }, (_, i) => { const a = (200 + 140 * i / 6) * RAD; return [0.04 * Math.cos(a), 0.86 + 0.035 * Math.sin(a)]; }) },
    ];
    const P = { at: at.slice(), h, sx: 1, k: 1, front: false };
    const mk = (s, extra) => new PathMob(s.pts, Object.assign({ stroke: K.white, width: w, z: 8, closed: !!s.closed }, extra));
    const body = shapes.map((s) => mk(s));
    const faceM = face.map((s) => mk(s, { width: s.dot ? 2.4 : 1.4 }));
    for (const m of faceM) m.style.opacity = 0;
    const place = (m, s) => { m.pts = s.pts.map((p) => [P.at[0] + p[0] * P.h * P.k * P.sx, P.at[1] + p[1] * P.h * P.k]); };
    P.update = () => { body.forEach((m, i) => place(m, shapes[i])); faceM.forEach((m, i) => place(m, face[i])); };
    P.setFront = (f) => { P.front = f; for (const m of faceM) m.style.opacity = f ? 1 : 0; };
    P.update();
    P.body = body; P.face = faceM;
    P.mobs = [...body, ...faceM];
    return P;
  };

  // ---------------------------------------------------------------- the takeaway icons (hud px, inside box [x, y, w, h])
  // two level lines and a lavender transversal; marks at the crossings: corresponding, alternate, same-side, or right angles
  F.icon = (box, kind) => {
    const [x, y, w, h] = box, y1 = y + 5, y2 = y + h - 5, cx = x + w / 2;
    const tilt = kind === 'perp' ? 90 : 65, run = (y2 - y1) / 2 / Math.tan(tilt * RAD);
    const P1 = [cx + run, y1], P2 = [cx - run, y2];
    const s = { space: 'hud', width: 1.6, z: 31 };
    const out = [
      new PathMob([[x, y1], [x + w, y1]], Object.assign({ stroke: K.white }, s)),
      new PathMob([[x, y2], [x + w, y2]], Object.assign({ stroke: K.white }, s)),
      new PathMob([[P1[0] + 4 * Math.cos(tilt * RAD), y1 - 4 * Math.sin(tilt * RAD)], [P2[0] - 4 * Math.cos(tilt * RAD), y2 + 4 * Math.sin(tilt * RAD)]], Object.assign({ stroke: K.lav }, s)),
    ];
    // a small arc at crossing P (screen y down) from heading d0 to d1 (degrees, counterclockwise as seen)
    const arc = (P, d0, d1, color) => new PathMob(Array.from({ length: 9 }, (_, i) => { const a = (d0 + (d1 - d0) * i / 8) * RAD; return [P[0] + 7 * Math.cos(a), P[1] - 7 * Math.sin(a)]; }), Object.assign({}, s, { stroke: color, width: 2 }));
    const T = tilt;
    if (kind === 'corr') out.push(arc(P1, 0, T, K.gold), arc(P2, 0, T, K.gold));
    if (kind === 'alt') out.push(arc(P1, 180, 180 + T, K.pink), arc(P2, 0, T, K.pink));
    if (kind === 'same') out.push(arc(P1, 180 + T, 360, K.peri), arc(P2, 0, T, K.peri));
    if (kind === 'perp') {
      const sq = (P) => new PathMob([[P[0] + 6, P[1]], [P[0] + 6, P[1] - 6], [P[0], P[1] - 6]], Object.assign({}, s, { stroke: K.white, width: 1.4 }));
      out.push(sq(P1), sq(P2));
    }
    if (kind === 'cross') out.push(new Dot(P1, { space: 'hud', r: 2.6, z: 32 }), new Dot(P2, { space: 'hud', r: 2.6, z: 32 }));
    return out;
  };

  // ---------------------------------------------------------------- the leaning bell tower (teaser)
  // local units: base 1.6 wide, 5.6 tall, six stories of arches, a narrower belfry on top; it leans about its base center
  F.tower = (ctx, at, scale) => {
    const w = ctx.narrow ? 1.4 : 1.8;
    const parts = [];
    const add = (pts, o = {}) => parts.push({ pts, o });
    const R = 0.8, H = 5.2;
    add([[-R, 0], [-R, H], [R, H], [R, 0]]);
    for (let k = 1; k <= 6; k++) add([[-R, k * H / 7], [R, k * H / 7]], { width: 1.2 });
    // arches: three per story, as small half rounds over thin columns
    for (let k = 0; k < 6; k++) {
      const y0 = k * H / 7 + (k === 0 ? 0.1 : 0.08), top = (k + 1) * H / 7 - 0.12;
      for (let j = -1; j <= 1; j++) {
        const cx = j * 0.5, r = 0.17;
        add([[cx - r, y0], [cx - r, top - r], ...Array.from({ length: 7 }, (_, i) => { const a = (180 - 180 * i / 6) * RAD; return [cx + r * Math.cos(a), top - r + r * Math.sin(a)]; }), [cx + r, y0]], { width: 1 });
      }
    }
    add([[-0.55, H], [-0.55, H + 0.75], [0.55, H + 0.75], [0.55, H]]);
    add([[-0.6, H + 0.75], [0.6, H + 0.75]], { width: 1.2 });
    const T = { lean: 4, at: at.slice(), s: scale };
    const mobs = parts.map((p) => {
      const m = new PathMob(p.pts, { stroke: K.white, width: p.o.width ? p.o.width * w / 1.8 : w, z: 6 });
      m.local = p.pts;
      return m;
    });
    T.update = () => {
      const a = -T.lean * RAD, c = Math.cos(a), s = Math.sin(a);
      for (const m of mobs) m.pts = m.local.map(([u, v]) => [T.at[0] + T.s * (u * c - v * s), T.at[1] + T.s * (u * s + v * c)]);
    };
    T.update();
    T.mobs = mobs;
    T.top = () => { const a = -T.lean * RAD; return [T.at[0] - T.s * (H + 0.75) * Math.sin(a), T.at[1] + T.s * (H + 0.75) * Math.cos(a)]; };
    return T;
  };

  F.Arc = Arc;
  root.FIG = F;
})(window);
