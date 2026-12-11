// Line art and numbers for "Sectors and Arcs": the pizza and its slice, the live sector and the live arc, the number line of
// the crust guess, the bulldog tied to the shed, and the line above a plane of the teaser. Everything here is plain data and
// pure maths, so it also loads in Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: the pizza, the crust ring, the shed, the dog, points and π white; a radius r
// and the rope gold; a central angle and an arc's measure m lavender; a length around (the crust, the circumference c, an
// arc's length ℓ) pink; an area α and a sector's region violet (periwinkle). Notes and counters gray.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', gold: '#f0ac5f', lav: '#c08ce8', pink: '#ee8fc6', peri: '#8c93f5',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  F.RAD = RAD;

  // ---------------------------------------------------------------- the lesson's numbers
  // a sector whose arc measures m° (radius r) has area (m/360)πr²; its arc has length (m/360)·2πr
  F.sectorArea = (m, r) => (m / 360) * Math.PI * r * r;
  F.arcLength = (m, r) => (m / 360) * 2 * Math.PI * r;
  // the same, as a multiple of π (the coefficient the lesson writes in front of π)
  F.sectorPi = (m, r) => (m / 360) * r * r;
  F.arcPi = (m, r) => (m / 360) * 2 * r;
  // a number to dp places, as a string, trailing zeros dropped ("168.75", "24", "75.4")
  F.num = (x, dp = 2) => { const v = Math.round(x * 10 ** dp) / 10 ** dp; return String(Object.is(v, -0) ? 0 : v); };
  F.fix = (x, dp) => (Math.round(x * 10 ** dp) / 10 ** dp).toFixed(dp);

  // ---------------------------------------------------------------- the pizza
  // radius 12 inches, drawn 3.6 world units (0.3 units per inch); the crust ring at 3.3; the slice runs from A at 60° to B
  // at 120° and lifts 0.5 straight up (along its middle, 90°) when it is cut out
  F.PIZZA = {
    inches: 12, R: 3.6, crust: 3.3, a0: 60, a1: 120, pull: 0.5,
    box: [-5, -4.6, 5, 4.6], boxNarrow: [-4.4, -4.4, 4.4, 4.8],
  };
  F.PIZZA.scale = F.PIZZA.R / F.PIZZA.inches;
  F.PIZZA.m = F.PIZZA.a1 - F.PIZZA.a0;                                      // 60°
  F.PIZZA.areaPi = F.PIZZA.inches ** 2;                                      // 144 (π in²)
  F.PIZZA.slicePi = F.sectorPi(F.PIZZA.m, F.PIZZA.inches);                   // 24
  F.PIZZA.restPi = F.sectorPi(360 - F.PIZZA.m, F.PIZZA.inches);              // 120
  F.PIZZA.circPi = 2 * F.PIZZA.inches;                                       // 24 (π in)
  F.PIZZA.crustPi = F.arcPi(F.PIZZA.m, F.PIZZA.inches);                      // 4
  F.PIZZA.sliceArea = F.sectorArea(F.PIZZA.m, F.PIZZA.inches);               // ≈ 75.4
  F.PIZZA.crustLen = F.arcLength(F.PIZZA.m, F.PIZZA.inches);                 // ≈ 12.57

  // ---------------------------------------------------------------- the crust guess: a number line of inches under the pizza
  F.CRUST = {
    span: [0, 80], truth: F.PIZZA.crustLen, tol: 2, near: 5, tempting: 60,
    line: { y: -4.75, at: -4, unit: 0.1 }, boxLine: [-5, -6.2, 5, 4.6],
  };
  F.CRUST.x = (v) => [F.CRUST.line.at + F.CRUST.line.unit * v, F.CRUST.line.y];

  // ---------------------------------------------------------------- the live sector and the live arc
  // edge OA stays at 60°; B goes around, so the arc measures m from 10° to 350° in steps of 5°.
  // The live arc's radius runs from 4 to 12 inches in steps of 0.5 (A slides along its 60° radius).
  F.LIVE = { a0: 60, mMin: 10, mMax: 350, snap: 5, rMin: 4, rMax: 12, rSnap: 0.5 };
  // the gray counter sits well under the circle, so B's name never lands on it when B is near the bottom; the box reaches it
  F.LIVE.countY = -F.PIZZA.R - 1.4;
  F.LIVE.box = [-5, -5.4, 5, 4.6];
  F.LIVE.boxNarrow = [-4.4, -5.4, 4.4, 4.8];
  // the arc measure for a pointer at heading h (degrees), kept off the closed wedge around A and continuous with prev:
  // a heading in that wedge sticks to the end the slice was nearer
  F.LIVE.mFrom = (h, prev) => {
    const L = F.LIVE;
    let m = (((h - L.a0) % 360) + 360) % 360;
    m = Math.round(m / L.snap) * L.snap;
    if (m < L.mMin || m > L.mMax) m = prev > 180 ? L.mMax : L.mMin;
    return m;
  };
  F.LIVE.rFrom = (d) => {
    const L = F.LIVE, inches = d / F.PIZZA.scale;
    return Math.min(L.rMax, Math.max(L.rMin, Math.round(inches / L.rSnap) * L.rSnap));
  };

  // ---------------------------------------------------------------- the bulldog and the shed (1 foot = 1 unit)
  // the shed fills x 0…12, y 0…10; the rope (15 ft) is tied at its corner T = (0, 0); the dog rests at the rope's end, 225°
  F.DOG = { shed: [12, 10], rope: 15, T: [0, 0], rest: 225, box: [-16.5, -16.5, 16.5, 16.5], near: [-14, -14, 14, 12] };
  // what the dog can reach: three sectors (center, radius, from, to); their arcs measure 270°, 90° and 90°
  F.DOG.parts = [
    { id: 'big', c: [0, 0], r: 15, d0: 90, d1: 360 },
    { id: 'long', c: [12, 0], r: 3, d0: 0, d1: 90 },
    { id: 'wide', c: [0, 10], r: 5, d0: 0, d1: 90 },
  ];
  F.DOG.parts.forEach((p) => { p.m = p.d1 - p.d0; p.pi = F.sectorPi(p.m, p.r); });
  F.DOG.totalPi = F.DOG.parts.reduce((s, p) => s + p.pi, 0);              // 177.25
  F.DOG.total = F.DOG.totalPi * Math.PI;                                    // ≈ 556.8
  F.DOG.answer = Math.round(F.DOG.total);                                   // 557
  F.DOG.bigOnly = Math.round(F.DOG.parts[0].pi * Math.PI);                  // 530, the tempting three quarters
  F.DOG.whole = Math.round(Math.PI * F.DOG.rope ** 2);                      // 707, the whole circle

  // ---------------------------------------------------------------- the teaser: a line above a plane
  F.TEASER = {
    plane: [[-4, -2.6], [2.6, -2.6], [4.2, -0.6], [-2.4, -0.6]],
    line: [[-4, 1.6], [4, 2.2]],
    box: [-5, -3.6, 5, 3.6], note: [0, -2.95],
    note_text: 'Our sketch stands in for a detail of M. C. Escher’s print “Ascending and Descending”',
  };

  // ---------------------------------------------------------------- helpers
  // points on a circle, counterclockwise from deg0 to deg1
  F.arcPts = (c, r, deg0, deg1, k = 96) => Array.from({ length: k + 1 }, (_, i) => {
    const a = (deg0 + (deg1 - deg0) * i / k) * RAD;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  // a sector as a closed outline: the center, then the arc
  F.sectorPts = (c, r, deg0, deg1, k) => [c, ...F.arcPts(c, r, deg0, deg1, k || Math.max(8, Math.ceil(Math.abs(deg1 - deg0) / 3)))];

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
