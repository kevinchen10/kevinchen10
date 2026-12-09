// The numbers of "The Triangle Inequality Theorem" and the small bits of geometry the beats rely on.
// Pure: loads in the page (window.TRIP) and in Node (require) for the unit tests.
(function (root) {
  const TR = {};
  const RAD = Math.PI / 180;
  TR.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  TR.heading = heading;
  // the angle at v between the rays toward a and toward b, in degrees (0..180)
  TR.angleAt = (v, a, b) => { let d = Math.abs(heading(v, a) - heading(v, b)) % 360; if (d > 180) d = 360 - d; return d; };
  TR.along = (p, q, len) => { const d = TR.dist(p, q); return [p[0] + (q[0] - p[0]) * len / d, p[1] + (q[1] - p[1]) * len / d]; };
  // the point `len` beyond `at` on the ray from `from` through `at`
  TR.beyond = (from, at, len) => { const d = TR.dist(from, at); return [at[0] + (at[0] - from[0]) * len / d, at[1] + (at[1] - from[1]) * len / d]; };
  // a length as the readouts show it: one decimal, a trailing .0 dropped
  TR.fmt = (v) => { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };

  // ---------------------------------------------------------------- the frog's two jumps, seen from above (1 unit = 1 ft)
  // Start S; the first jump (4 ft) goes straight along +x to J; the second (6 ft) leaves J at heading `deg`
  // (0 = straight on, 180 = straight back) and ends at F. d is the distance from S to F.
  TR.S = [0, 0];
  TR.J = [4, 0];
  TR.JUMP1 = 4;
  TR.JUMP2 = 6;
  TR.F = (deg) => [TR.J[0] + TR.JUMP2 * Math.cos(deg * RAD), TR.J[1] + TR.JUMP2 * Math.sin(deg * RAD)];
  TR.d = (deg) => TR.dist(TR.S, TR.F(deg));
  // the heading that lands the frog exactly `d` ft from the start (law of cosines: d² = 4² + 6² + 2·4·6·cos θ)
  TR.headingFor = (d) => Math.acos((d * d - TR.JUMP1 ** 2 - TR.JUMP2 ** 2) / (2 * TR.JUMP1 * TR.JUMP2)) / RAD;
  // d as the readouts show it, for a second jump turned `deg` from straight on: one decimal, except that a small turn,
  // which lands within 0.05 ft of 10, shows two decimals truncated (9.99), so only straight on ever reads 10
  TR.fmtD = (deg) => {
    const d = TR.d(deg), s = TR.fmt(d);
    return Math.abs(deg) > 0.5 && s === '10' ? (Math.floor(d * 100) / 100).toFixed(2) : s;
  };
  TR.straightOn = (deg) => Math.abs(deg) <= 0.5;
  TR.FIRST = 40;                    // the first picture of the second jump
  TR.EIGHT = TR.headingFor(8);      // 75.52°: lands 8 ft away
  TR.MAX = TR.JUMP1 + TR.JUMP2;     // straight on: 10 ft
  TR.TURN_MAX = 150;                // the explore turns the second jump at most this far
  TR.TOP = [-3, -0.4, 12.8, 6.3];   // the world box of the top view (labels get screen room of their own)

  // ---------------------------------------------------------------- the proof figure: △ABC, D on ray AB beyond B with BD = BC
  const P = { A: [-4, 0], C: [4, 0], B: [-1.2, 2.8] };
  P.BC = TR.dist(P.B, P.C);
  P.D = TR.beyond(P.A, P.B, P.BC);
  TR.PROOF = P;
  TR.proofNumbers = () => ({
    AB: TR.dist(P.A, P.B), BC: P.BC, BD: TR.dist(P.B, P.D), AC: TR.dist(P.A, P.C), AD: TR.dist(P.A, P.D),
    a3: TR.angleAt(P.C, P.A, P.B), a1: TR.angleAt(P.C, P.B, P.D), a2: TR.angleAt(P.D, P.B, P.C), ACD: TR.angleAt(P.C, P.A, P.D),
  });
  // the same steps at the other two corners: lay CB along AC beyond C (AC + CB > AB), and AC along BA beyond A (BA + AC > BC)
  TR.CORNERS = {
    C: { at: 'C', from: 'A', other: 'B', D: TR.beyond(P.A, P.C, P.BC) },
    A: { at: 'A', from: 'B', other: 'C', D: TR.beyond(P.B, P.A, TR.dist(P.A, P.C)) },
  };

  // ---------------------------------------------------------------- three lengths that make no triangle (1 unit = 1 cm)
  TR.KEN = { P: [-4, 0], Q: [4, 0], base: 8, rP: 2, rQ: 5, names: { P: 'K', Q: 'E', X: 'N' } };
  // the quick test: add the two shortest and compare with the longest
  TR.test = (a, b, c) => { const s = [a, b, c].sort((x, y) => x - y); return { short: s[0] + s[1], long: s[2], ok: s[0] + s[1] > s[2] }; };

  // ---------------------------------------------------------------- triangle RUM from the previous lesson: 50°, 30°, 100°
  TR.RUM = { R: [-3, 0], U: [3, 0], M: [-1.04, 2.33] };

  root.TRIP = TR;
  if (typeof module !== 'undefined' && module.exports) module.exports = TR;
})(typeof window !== 'undefined' ? window : globalThis);
