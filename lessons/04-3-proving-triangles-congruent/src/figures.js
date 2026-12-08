// The numbers of "Proving Triangles Congruent": the six names of side-angle-side, the two worked figures (two triangles
// sharing AB, two triangles meeting at the midpoint G), the congruent triangles CHI and MES with their algebra, and the
// canyon of the teaser.
// Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.FIG).
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const add = (p, q) => [clean(p[0] + q[0]), clean(p[1] + q[1])];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const angleAt = (v, p, q) => {
    const a = sub(p, v), b = sub(q, v);
    const c = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))));
    return Math.acos(c) / RAD;
  };
  F.dist = dist; F.angleAt = angleAt;
  const shiftAll = (t, d) => { const o = {}; for (const k in t) o[k] = add(t[k], d); return o; };
  F.shiftAll = shiftAll;

  // ---------------------------------------------------------------- the six names (letters; s = a side word, a = an angle word)
  // each: the letters, the language, and its three words; the letter roles follow the words: side, angle, side
  F.NAMES = [
    { id: 'de', letters: ['S', 'W', 'S'], lang: 'German', words: ['Seite', 'Winkel', 'Seite'] },
    { id: 'it', letters: ['L', 'A', 'L'], lang: 'Italian', words: ['lato', 'angolo', 'lato'] },
    { id: 'tr', letters: ['K', 'A', 'K'], lang: 'Turkish', words: ['kenar', 'açı', 'kenar'] },
    { id: 'el', letters: ['Π', 'Γ', 'Π'], lang: 'Greek', words: ['πλευρά', 'γωνία', 'πλευρά'] },
  ];
  F.FRENCH = { right: ['C', 'A', 'C'], other: ['A', 'C', 'A'], words: ['côté', 'angle', 'côté'] };
  F.abbr = (letters) => letters.map((l) => l + '.').join('');

  // ---------------------------------------------------------------- the first figure: △ABC and △ABD share AB; AB bisects ∠CAD
  F.EX1 = { A: [0, 3], B: [0, -2.5], C: [-3, -0.5], D: [3, -0.5] };

  // ---------------------------------------------------------------- the second figure: HF and IE cross at G, the midpoint of HF
  F.EX2 = { G: [0, 0], H: [-4, 1.5], F: [4, -1.5], I: [-1.5, -3], E: [1.5, 3] };

  // ---------------------------------------------------------------- your turn: △CHI ≅ △MES (MES is CHI turned 180°)
  // CI : CH : HI = 21 : 11 : 15.1 and ∡H = 106°, with CI along the x-axis; M ↔ C, E ↔ H, S ↔ I.
  // A phone's stage is narrow (so the scale is small) and tall: the triangles stand far apart, so the side labels in the gap
  // between CI and MS (one above MS, one under CI) have room even when they grow to "2·9 + 3 = 21" and "30 − 9 = 21".
  const CHI0 = { C: [-3.15, 0], H: [-0.76, 2.28], I: [3.15, 0] };
  const MES0 = { M: [3.15, 0], E: [0.76, -2.28], S: [-3.15, 0] };
  F.YT = (narrow) => (narrow
    ? { chi: shiftAll(CHI0, [0, 2.3]), mes: shiftAll(MES0, [0, -2.3]) }
    : { chi: shiftAll(CHI0, [-3.85, -1.14]), mes: shiftAll(MES0, [3.85, 1.14]) });
  F.CI = { a: 2, b: 3 };   // CI = 2x + 3
  F.MS = { a: -1, b: 30 }; // MS = 30 − x
  F.ANG_H = { a: -5, b: 36 };  // ∡H = (36 − 5y)°
  F.ANG_E = { a: 3, b: 148 };  // ∡E = (3y + 148)°
  // the x with a·x + b = c·x + d
  F.solve = (p, q) => clean((q.b - p.b) / (p.a - q.a));
  F.at = (p, x) => clean(p.a * x + p.b);

  // ---------------------------------------------------------------- the teaser: a canyon, two riders on this side, a drive-in screen beyond
  F.CANYON = {
    near: [[-7, -0.6], [-5.2, -0.4], [-4.4, -0.9], [-3.1, -0.7], [-2.2, -1.3], [-1.6, -1.0]],
    nearDrop: [[-1.6, -1.0], [-1.9, -2.2], [-1.3, -3.0], [-1.7, -4.2]],
    far: [[1.4, 0.6], [2.4, 0.9], [3.3, 0.5], [4.6, 0.8], [5.8, 0.6], [7, 0.9]],
    farDrop: [[1.4, 0.6], [1.8, -0.6], [1.2, -1.8], [1.6, -3.0], [1.2, -4.2]],
    // on a narrow stage the walls run deeper, so the picture fills the taller stage
    nearDeep: [[-1.3, -5.4], [-1.8, -6.6], [-1.4, -7.8]],
    farDeep: [[1.6, -5.4], [1.1, -6.6], [1.5, -7.8]],
    deepY: -7.8,
    riders: [[-5.2, -0.4], [-3.3, -0.73]],
    s: 0.6, // the riders' size
    screen: { x: 4.6, y: 0.8, w: 2.4, h: 1.4, post: 0.9 },
    // a phone's stage is tall and narrow: the same scene drawn closer in, so it can be drawn larger; the near rim runs
    // further out over a narrower canyon, so two riders large enough to read stand on it side by side
    narrow: {
      halfW: 4.4,
      near: [[-4.4, -0.55], [-3.5, -0.45], [-2.7, -0.6], [-1.8, -0.75], [-1.0, -1.0]],
      nearDrop: [[-1.0, -1.0], [-1.3, -2.2], [-0.7, -3.0], [-1.1, -4.2]],
      nearDeep: [[-0.7, -5.4], [-1.2, -6.6], [-0.8, -7.8]],
      far: [[1.4, 0.6], [2.2, 0.85], [3.0, 0.55], [3.8, 0.75], [4.4, 0.6]],
      riders: [[-3.44, -0.5], [-1.45, -0.9]],
      s: 0.68,
      screen: { x: 3.0, y: 0.6, w: 1.8, h: 1.1, post: 0.8 },
    },
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
