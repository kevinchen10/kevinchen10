// The numbers of "The Exterior Angle Theorem" and the little bit of angle arithmetic the beats rely on.
// Pure: loads in the page (window.EXT) and in Node (require) for the unit tests.
(function (root) {
  const EXT = {};
  const RAD = Math.PI / 180;
  const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  // the angle at v between the rays toward a and toward b, in degrees (0..180)
  EXT.angleAt = (v, a, b) => {
    let d = Math.abs(heading(v, a) - heading(v, b)) % 360;
    if (d > 180) d = 360 - d;
    return d;
  };
  EXT.round = (d) => Math.round(d);

  // ---------------------------------------------------------------- the sky: two watchers and a flying object
  // The watchers stand at A and B on the ground (y = 0); the object C flies along y = H; D is on the ground beyond B.
  EXT.SKY = { A: [-3, 0], B: [3, 0], D: [6.5, 0], H: 5, stops: [6, 1, -5], start: 6 };
  // ∠1 at A (between ray AB and ray AC), ∠2 at B (between ray BD and ray BC), ∠C at the object, for the object at x
  EXT.sky = (x) => {
    const { A, B, D, H } = EXT.SKY, C = [x, H];
    return { a1: EXT.angleAt(A, B, C), a2: EXT.angleAt(B, D, C), c: EXT.angleAt(C, A, B), abc: EXT.angleAt(B, A, C) };
  };
  // the three places of the explore: left of A, between the watchers, right of B
  EXT.region = (x) => (x < EXT.SKY.A[0] ? 'left' : x > EXT.SKY.B[0] ? 'right' : 'between');

  // ---------------------------------------------------------------- the proof figure
  EXT.PROOF = {
    A: [-4.5, 0], B: [1.5, 0], D: [5.5, 0], C: [-2, 4.4], M: [-0.25, 2.2], P: [4, 4.4],
    N: [-1.5, 0], Q: [-1, -4.4], E: [3.68, -2.74],
  };
  EXT.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  // the point past m on ray pm with m in the middle: the "go on the same distance again" step
  EXT.double = (p, m) => [2 * m[0] - p[0], 2 * m[1] - p[1]];
  // a half turn about m
  EXT.halfTurn = (p, m) => [2 * m[0] - p[0], 2 * m[1] - p[1]];
  EXT.proofAngles = () => {
    const { A, B, C, D, M, P, E, Q } = EXT.PROOF;
    return {
      C: EXT.angleAt(C, A, B), A: EXT.angleAt(A, B, C), ABC: EXT.angleAt(B, A, C),
      CBD: EXT.angleAt(B, C, D), CBP: EXT.angleAt(B, C, P), PBD: EXT.angleAt(B, P, D),
      AMC: EXT.angleAt(M, A, C), PMB: EXT.angleAt(M, P, B), ABE: EXT.angleAt(B, A, E), ABQ: EXT.angleAt(B, A, Q),
    };
  };

  // ---------------------------------------------------------------- three kinds of triangle
  EXT.KINDS = [
    { id: 'acute', name: 'acute', pts: [[-2, 0], [2, 0], [0.4, 3]] },
    { id: 'right', name: 'right', pts: [[-2, 0], [2, 0], [-2, 3]] },
    { id: 'obtuse', name: 'obtuse', pts: [[-2.5, 0], [2.5, 0], [-1.6, 1.6]] },
  ];
  EXT.EXTEND = 1.4;
  // the interior angles of a triangle, in the order of its points
  EXT.interior = (pts) => pts.map((v, i) => EXT.angleAt(v, pts[(i + 1) % 3], pts[(i + 2) % 3]));
  // its six exterior angles: two at each corner, each 180° minus the interior angle there
  EXT.exterior = (pts) => EXT.interior(pts).flatMap((a) => [180 - a, 180 - a]);

  // ---------------------------------------------------------------- one triangle to reshape: A and B fixed, C dragged in a box
  // AB is extended past B to D. The box keeps C above AB with every angle at least 7°, so the triangle stays a real one.
  EXT.RESHAPE = { A: [-3, 0], B: [2, 0], D: [5, 0], C: [-0.6, 3.6], box: [-5.5, 1, 4, 4.0] };
  // the kind of a triangle from its three angles, read in whole degrees as the readouts show them
  EXT.kindOf = (angles) => { const m = Math.round(Math.max(...angles)); return m === 90 ? 'right' : m > 90 ? 'obtuse' : 'acute'; };
  EXT.reshape = (C) => {
    const { A, B, D } = EXT.RESHAPE;
    const a = EXT.angleAt(A, B, C), abc = EXT.angleAt(B, A, C), c = EXT.angleAt(C, A, B);
    return { a, abc, c, cbd: EXT.angleAt(B, C, D), kind: EXT.kindOf([a, abc, c]) };
  };

  // ---------------------------------------------------------------- triangle JUD
  EXT.JUD = { U: [-4, 0], D: [2, 0], E: [5.5, 0], J: [0.98, 4.08] };
  // (3x − 4) + (x + 40) = 180: a linear pair
  EXT.judX = () => (180 - (-4) - 40) / (3 + 1);
  EXT.jde = (x) => 3 * x - 4;
  EXT.jdu = (x) => x + 40;
  // J slid t units from D along ray DJ: the angle at U changes, the exterior angle at D does not
  EXT.judAt = (t) => {
    const { U, D, E, J } = EXT.JUD, L = Math.hypot(J[0] - D[0], J[1] - D[1]);
    const Jt = [D[0] + (J[0] - D[0]) * t / L, D[1] + (J[1] - D[1]) * t / L];
    return { J: Jt, U: EXT.angleAt(U, D, Jt), JDE: EXT.angleAt(D, Jt, E), JDU: EXT.angleAt(D, Jt, U) };
  };
  EXT.DJ = Math.hypot(EXT.JUD.J[0] - EXT.JUD.D[0], EXT.JUD.J[1] - EXT.JUD.D[1]);
  EXT.SLIDE = [0.6, 14];

  if (typeof module !== 'undefined' && module.exports) module.exports = EXT;
  else root.EXT = EXT;
})(typeof window !== 'undefined' ? window : globalThis);
