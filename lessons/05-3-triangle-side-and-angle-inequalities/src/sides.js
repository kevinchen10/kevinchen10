// The numbers of "Triangle Side and Angle Inequalities" and the small bits of geometry the beats rely on.
// Pure: loads in the page (window.SIDES) and in Node (require) for the unit tests.
(function (root) {
  const SD = {};
  const RAD = Math.PI / 180;
  const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  SD.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  // the angle at v between the rays toward a and toward b, in degrees (0..180)
  SD.angleAt = (v, a, b) => {
    let d = Math.abs(heading(v, a) - heading(v, b)) % 360;
    if (d > 180) d = 360 - d;
    return d;
  };
  // a length as the readouts show it: one decimal, a trailing .0 dropped
  SD.fmtLen = (v) => { const r = Math.round(v * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1); };
  SD.fmtDeg = (v) => String(Math.round(v));

  // ---------------------------------------------------------------- the portrait seen from above
  // The picture's top edge is AB; the eye E stands in front of it (y < 0).
  SD.OVER = { A: [-3, 0], B: [3, 0], center: [0, -4], near: [2.4, -2.2], nearA: [-2.4, -2.2], bounds: [-5.5, -6, 5.5, -0.6] };
  // the triangle EAB for an eye at e: its two lines of sight and its angles at the picture's edges
  SD.over = (e) => {
    const { A, B } = SD.OVER;
    return { EA: SD.dist(e, A), EB: SD.dist(e, B), A: SD.angleAt(A, B, e), B: SD.angleAt(B, A, e), E: SD.angleAt(e, A, B) };
  };
  // which edge the eye is clearly closer to (by more than `by`): 'A', 'B' or null
  SD.closer = (e, by = 0.5) => { const o = SD.over(e); return o.EB - o.EA > by ? 'A' : o.EA - o.EB > by ? 'B' : null; };

  // ---------------------------------------------------------------- the proof figure
  // △ABC with BC > AC; D on CB with CD = CA.
  SD.PROOF = { A: [-3.5, 0], B: [4, 0], C: [-2, 3.4] };
  SD.along = (p, q, len) => { const d = SD.dist(p, q); return [p[0] + (q[0] - p[0]) * len / d, p[1] + (q[1] - p[1]) * len / d]; };
  SD.PROOF.D = SD.along(SD.PROOF.C, SD.PROOF.B, SD.dist(SD.PROOF.C, SD.PROOF.A));
  SD.proofAngles = () => {
    const { A, B, C, D } = SD.PROOF;
    return {
      CAB: SD.angleAt(A, C, B), B: SD.angleAt(B, A, C), C: SD.angleAt(C, A, B),
      a1: SD.angleAt(A, C, D), a2: SD.angleAt(D, C, A), a3: SD.angleAt(A, D, B), ADB: SD.angleAt(D, A, B),
    };
  };
  // the converse: C moves along y = 3.4; at x = 0.25 BC = AC, at x = 2.5 BC < AC (the mirror image of the proof figure)
  SD.CASES = { gt: -2, eq: 0.25, lt: 2.5, y: 3.4 };
  SD.caseC = (x) => [x, SD.CASES.y];

  // ---------------------------------------------------------------- triangle RUM (50°, 30°, 100°)
  SD.RUM = { R: [-3, 0], U: [3, 0], angles: { R: 50, U: 30, M: 100 } };
  // M: where the 50° ray from R meets the 30° ray from U
  SD.rumM = () => {
    const { R, U, angles } = SD.RUM, d = SD.dist(R, U);
    const rm = d * Math.sin(angles.U * RAD) / Math.sin(angles.M * RAD);   // law of sines: RM is opposite ∠U
    return [R[0] + rm * Math.cos(angles.R * RAD), R[1] + rm * Math.sin(angles.R * RAD)];
  };
  SD.RUM.M = SD.rumM();
  // the side opposite a vertex of a three-letter triangle name: the two other letters, in the name's order
  SD.opposite = (name, v) => name.split('').filter((x) => x !== v).join('');
  // the longest side of a triangle given its angles { X: deg }: the side opposite the largest angle
  SD.longest = (name, angles) => SD.opposite(name, Object.keys(angles).reduce((a, b) => (angles[b] > angles[a] ? b : a)));
  SD.shortest = (name, angles) => SD.opposite(name, Object.keys(angles).reduce((a, b) => (angles[b] < angles[a] ? b : a)));

  if (typeof module !== 'undefined' && module.exports) module.exports = SD;
  else root.SIDES = SD;
})(typeof window !== 'undefined' ? window : globalThis);
