// "Tangents": colors, the world coordinates every beat shares, the pure maths of the turning line, and the one drawing
// of this lesson alone: the weight whirled on a rope (a white dot with a gray ring, its gold rope, and the white trail it
// leaves, which closes into its circle). World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const { PathMob, Dot, Anim } = root.E || {};
  const RAD = Math.PI / 180;
  const F = {};
  const K = F.K = {
    text: '#FFFFFF', muted: '#888888',
    gold: '#F0AC5F',     // the radius to the point of contact (the rope, OA, OD, DN) and its length r
    teal: '#5CD0B3',     // a tangent line, the flight along it, BD in the your turn
  };
  const polar = F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.norm = (d) => ((d % 360) + 360) % 360;
  F.degOf = (p, c = [0, 0]) => F.norm(Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD);
  F.gap = (a, b) => { const d = Math.abs(F.norm(a) - F.norm(b)) % 360; return d > 180 ? 360 - d : d; };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // the foot of the perpendicular from p to the line through a at heading h
  F.foot = (p, a, h) => { const u = [Math.cos(h * RAD), Math.sin(h * RAD)], t = (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]; return [a[0] + t * u[0], a[1] + t * u[1]]; };

  // ------------------------------------------------------------ the turning line through A (circle O, r = 3, A at the bottom)
  // The line through A at heading t (degrees, -60..60) meets the circle again at A + 6 sin t (cos t, sin t): the chord
  // from A has length 2r sin t. At t = 0 that second point merges with A. The angle between the ray toward the handle
  // (heading t) and the ray from A to O (heading 90) is 90 - t.
  F.second = (t) => { const k = 6 * Math.sin(t * RAD); return [k * Math.cos(t * RAD), -3 + k * Math.sin(t * RAD)]; };
  F.angleWithOA = (t) => 90 - t;
  F.pointsOn = (t) => (Math.abs(t) < 1e-9 ? 1 : 2);

  // ------------------------------------------------------------ the world
  const A = [0, -3], PH = 30;
  const C = F.foot([0, 0], A, PH);
  const D = [2 * C[0] - A[0], 2 * C[1] - A[1]];
  F.W = {
    R: 3,
    // the hook: O at the center, the weight on a rope of length 3, one turn every 1.6 s, let go at P (0, 3)
    HOOK: { BOX: [-6.6, -3.8, 4, 5.4], BOX_N: [-6.6, -3.8, 3.4, 5.4], P: [0, 3], TURN: 1.6,
      PATH1: { r: 3.15, from: 90, to: 160 }, PATH2: [[0, 3], [0, 5]], PATH3: [[0, 3], [-6, 3]], AWAY: [-8.2, 3] },
    MEET: { BOX: [-4.6, -3.8, 4.6, 4.8], YS: [4.2, 1.5, 3] },          // the level lines: 0, 2 and 1 points
    WORDS: { WIDE: [-4.6, -3.8, 10.2, 4.8], NARROW: [-4.6, -8, 4.6, 4.8] },
    // the turning line, the proofs and the dragged point of contact: A at the bottom of circle O
    // (its box is tall so the handle fits at -60°; it starts at -30°, so the second crossing shows on the far side of A)
    TURN: { BOX: [-4.6, -5.6, 4.6, 3.8], A, HR: 2.4, FROM: -60, TO: 60, START: -30, SNAP: 5 },
    // the two proofs need no handle room: a tighter box, with a row above the circle for the gray "suppose" note
    PROOF: { A, H: PH, C, D, BOX: [-3.6, -4.1, 3.6, 3.95], NOTE: [0, 3.55] },
    CONTACT: { START: 270, GAP: 40 },
    CONV: { B: [1.8, -3] },
    // your turn, 1 unit = 5 of the problem's units: BD = 15 is 3 units, BN = 17 is 3.4, DN = 8 is 1.6
    YT: { N: [0, 0], R: 1.6, D: [0, -1.6], B: [3, -1.6], SCALE: 5, BOX: [-2.4, -2.6, 4.2, 2.2] },
    TEASE: { BOX: [-4.6, -3, 4.6, 3.4], C: [0, -1.5], R: 3.6 },
  };

  // ------------------------------------------------------------ the whirled weight
  // S.wAng holds the weight's angle (degrees, counterclockwise from +x; it only grows). The trail is the arc the weight has
  // swept, at most a whole circle. spin() keeps it turning in real time while it is on stage (never while the scene replays
  // instantly, or when the learner asked for reduced motion).
  F.whirl = (ctx, S) => {
    if (!PathMob) return null;
    const R = F.W.R, st = {};
    const at = () => polar([0, 0], R, S.wAng);
    const arcPts = (a0, a1, r = R) => { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)); return Array.from({ length: n + 1 }, (_, i) => polar([0, 0], r, a0 + (a1 - a0) * i / n)); };
    st.trail = new PathMob(arcPts(0, 0.01), { stroke: K.text, width: ctx.narrow ? 1.8 : 2, z: 5 });
    st.trail.addUpdater((m) => { const s = Math.min(360, Math.max(0.01, S.wAng)); m.pts = arcPts(0, s); m.closed = s >= 360; });
    st.rope = new PathMob([[0, 0], at()], { stroke: K.gold, width: 3, z: 9 });
    st.rope.addUpdater((m) => { if (!S.flying) m.pts = [[0, 0], at()]; });
    st.weight = new Dot(at(), { r: 7, style: { fill: K.text, stroke: K.muted, width: 3 }, z: 15 });
    st.weight.addUpdater((m) => { m.p = S.flying ? S.flyAt : at(); });
    st.mobs = [st.trail, st.rope, st.weight];
    st.arcPts = arcPts;
    // the first turn: the weight goes once around from (3, 0) at a steady speed, its trail drawing the circle behind it
    st.firstTurn = () => new Anim({ runTime: F.W.HOOK.TURN, rateFunc: E.rate.linear }, {
      begin: () => { S.wAng = 0; },
      update: (a) => { S.wAng = 360 * a; },
      finish: () => { S.wAng = 360; },
    });
    st.spin = () => {
      if (ctx.reduced || ctx.rebuilding) return;
      const tok = (S.spinTok = {});
      let last = performance.now();
      const loop = (now) => {
        if (S.spinTok !== tok || !st.weight.scene) return;
        S.wAng += (now - last) / 1000 * 360 / F.W.HOOK.TURN;
        last = now;
        ctx.scene.requestRender();
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    };
    st.stopSpin = () => { S.spinTok = null; };
    // slow down and stop at the top: from going full speed, it coasts to the next spot at 90° (mod 360) that is at least
    // half a turn ahead, slowing evenly
    st.stopAtTop = () => {
      let from = 0, to = 0;
      return new Anim({ runTime: 2.6, rateFunc: (a) => 1 - (1 - a) * (1 - a) }, {
        begin: () => {
          st.stopSpin();
          from = S.wAng;
          to = 90 + 360 * Math.ceil((from + 180 - 90) / 360);
        },
        update: (a) => { S.wAng = from + (to - from) * a; },
        finish: () => { st.stopSpin(); S.wAng = 450; },
      });
    };
    return st;
  };

  // ------------------------------------------------------------ a small gray note on the HUD, under the figure
  F.note = (ctx, s) => {
    const ui = ctx.uiScale, i = ctx.insets, size = ctx.narrow ? 13 : 14;
    const width = Math.min(ctx.size.w - i.left - i.right - 16 * ui, 620 * ui);
    const h = (W.measure(s, { size: size * ui, width }).h || size * ui * 1.3);
    const lab = E.Text(s, { space: 'hud', at: [ctx.size.w / 2, ctx.size.h - i.bottom - 6 * ui - h / 2], width, size, color: K.muted, z: 30 });
    return { lab, inset: { bottom: Math.ceil(h + 14 * ui) } };
  };

  root.FIG = F;
  if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
