// The numbers and shapes of "Ratio and Proportion": the street photo, the real car and its model (side and top views),
// the bars of the live proportion, the rolling circle, and the lesson's arithmetic. Pure maths; it loads in Node
// (module.exports) for the tests and in the lesson page (window.RATIO). World units, y up.
(function (root) {
  const clean = (v) => Math.round(v * 1e9) / 1e9;
  const R = {};

  // ---------------------------------------------------------------- the lesson's numbers
  R.CAR = { width: 200, length: 560 };       // centimeters, seen from above
  R.MODEL = { width: 10 };                   // centimeters; its length is found in the lesson
  R.SCALE = R.CAR.width / R.MODEL.width;     // 20
  R.MODEL.length = R.CAR.length / R.SCALE;   // 28
  // three more matching lengths (car, model), centimeters: wheelbase, windshield width, hood length
  R.PAIRS = [
    { id: 'wheelbase', car: 340, model: 17 },
    { id: 'windshield', car: 160, model: 8 },
    { id: 'hood', car: 120, model: 6 },
  ];
  R.ratio = (a, b) => { if (b === 0) throw new Error('a ratio needs a second number other than 0'); return a / b; };
  // a/b = c/d exactly, by the Means-Extremes Property (whole numbers, so no rounding)
  R.isProportion = (a, b, c, d) => a * d === b * c;
  R.products = (a, b, c, d) => ({ extremes: a * d, means: b * c });
  R.geometricMean = (a, c) => Math.sqrt(a * c);
  R.solveFourth = (a, b, c) => (b * c) / a;   // a/b = c/x  ->  x = b c / a
  R.EXAMPLE = [7, 11, 21, 33];                // the proportion whose means and extremes are named
  R.PI_FRACS = [[22, 7], [355, 113]];
  R.GEO = [4, 25];                            // the geometric mean between them is 10

  // ---------------------------------------------------------------- the street photo
  R.PHOTO = {
    box: [-6, -4.7, 6, 4.1],
    band: [[-1.7, -4.4], [1.7, -4.4], [0.35, 3.6], [-0.35, 3.6]],
    curbs: [-4.4, 3.6],                       // the near and far edges of the street
    stripes: [-1.8, 0.3, 1.6],                // thin lines across the band
    arrows: [-3.75, 2.15],                    // where the band's width is marked, just in front of each car
    nearCar: { x: -1.6, y: -3.3, w: 3.2 },    // the white car (the model), its bottom-left corner
    farCar: { x: -1.6, y: 2.5, w: 3.2 },      // the gray car (the real one)
  };
  // the band's width at height y (it narrows toward the far curb)
  R.bandWidth = (y) => {
    const [a, b, c] = R.PHOTO.band;
    const t = (y - a[1]) / (c[1] - a[1]);
    return clean((b[0] - a[0]) + t * ((c[0] - (-c[0])) - (b[0] - a[0])));
  };
  R.bandEdges = (y) => { const w = R.bandWidth(y) / 2; return [[-w, y], [w, y]]; };

  // ---------------------------------------------------------------- a car seen from the side
  // A sedan's side view in a box `w` long (length 3.5 times its height), bottom-left corner at (x, y), facing right.
  R.SIDE_ASPECT = 3.5;
  const SIDE_BODY = [[0.01, 0.17], [0, 0.42], [0.06, 0.5], [0.25, 0.55], [0.36, 0.92], [0.42, 0.98], [0.66, 0.98], [0.75, 0.6],
    [0.96, 0.54], [1, 0.42], [0.99, 0.17]];
  const SIDE_WINDOWS = [[[0.39, 0.6], [0.43, 0.88], [0.53, 0.88], [0.53, 0.6]], [[0.56, 0.6], [0.56, 0.88], [0.65, 0.88], [0.71, 0.6]]];
  const SIDE_WHEELS = [0.2, 0.8];
  const WHEEL_R = 0.14;  // in units of the height
  R.carSide = ({ x, y, w }) => {
    const h = w / R.SIDE_ASPECT;
    const P = (p) => [clean(x + p[0] * w), clean(y + p[1] * h)];
    return {
      h,
      body: SIDE_BODY.map(P),
      windows: SIDE_WINDOWS.map((q) => q.map(P)),
      wheels: SIDE_WHEELS.map((u) => ({ c: [clean(x + u * w), clean(y + WHEEL_R * h)], r: clean(WHEEL_R * h) })),
      box: [x, y, clean(x + w), clean(y + h)],
    };
  };
  // true sizes on one ground line (1 unit = 100 cm): the real car 5.6 long, the model 0.28 long beside it
  R.TRUE = { real: { x: 0, y: 0, w: 5.6 }, model: { x: 6.0, y: 0, w: 0.28 }, box: [-0.5, -0.6, 7, 2.2], ground: [-0.5, 7] };

  // ---------------------------------------------------------------- a car seen from above (1 unit = 100 cm)
  // The real car is the rounded rectangle (0, 0)-(5.6, 2), its front (the hood) on the right. The model is the same drawing
  // scaled by s about the car's center (2.8, 1): s = 1 is the car, s = 1/20 the model, which sits in the middle of the roof.
  R.TOP = { L: 5.6, W: 2 };
  R.CENTER = [2.8, 1];
  R.homo = (p, s) => [clean(R.CENTER[0] + (p[0] - R.CENTER[0]) * s), clean(R.CENTER[1] + (p[1] - R.CENTER[1]) * s)];
  const roundRect = (x0, y0, x1, y1, r, n = 6) => {
    const pts = [];
    const corner = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = (a0 + 90 * i / n) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    corner(x1 - r, y0 + r, -90); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, 90); corner(x0 + r, y0 + r, 180);
    return pts;
  };
  const TOP_BODY = roundRect(0, 0, 5.6, 2, 0.4);
  const TOP_WINDSHIELD = [[4.4, 0.2], [4.4, 1.8], [3.85, 1.68], [3.85, 0.32]];
  const TOP_ROOF = [[3.85, 0.32], [3.85, 1.68], [1.95, 1.68], [1.95, 0.32]];
  const TOP_REAR = [[1.95, 0.32], [1.95, 1.68], [1.45, 1.55], [1.45, 0.45]];
  const WHEEL_X = [1.1, 4.5];
  const TOP_WHEELS = WHEEL_X.flatMap((c) => [[[c - 0.36, -0.1], [c + 0.36, -0.1], [c + 0.36, 0.14], [c - 0.36, 0.14]],
    [[c - 0.36, 1.86], [c + 0.36, 1.86], [c + 0.36, 2.1], [c - 0.36, 2.1]]]);
  // the measured features: [from, to] in car units, and the side a dimension line goes (a unit normal)
  R.FEATURES = {
    length: { seg: [[0, 2], [5.6, 2]], n: [0, 1] },
    width: { seg: [[5.6, 0], [5.6, 2]], n: [1, 0] },
    mlength: { seg: [[0, 0], [5.6, 0]], n: [0, -1] },   // the model's length and width are marked on the other two sides
    mwidth: { seg: [[0, 0], [0, 2]], n: [-1, 0] },
    // lab: where the gold length is written, a fraction t along the segment, on the side n
    wheelbase: { seg: [[WHEEL_X[0], 0.2], [WHEEL_X[1], 0.2]], lab: { t: 0, n: [-1, 0] } }, // low, so the car's line passes under the model and its labels; its length is written behind its start
    windshield: { seg: [[4.4, 0.2], [4.4, 1.8]], lab: { t: 0.25, n: [1, 0] } },
    hood: { seg: [[4.4, 1.0], [5.6, 1.0]], lab: { t: 0.5, n: [0, 1] } },
  };
  const S = (s) => (p) => R.homo(p, s);
  R.carTop = (s = 1) => ({
    body: TOP_BODY.map(S(s)), windshield: TOP_WINDSHIELD.map(S(s)), roof: TOP_ROOF.map(S(s)), rear: TOP_REAR.map(S(s)),
    wheels: TOP_WHEELS.map((q) => q.map(S(s))),
  });
  R.feature = (id, s = 1) => R.FEATURES[id].seg.map(S(s));
  R.MODEL_S = 1 / R.SCALE;
  R.ZOOM_BOX = [2.61, 0.92, 2.99, 1.08];
  // the live enlargement: the model's far corner rides the half-diagonal from the center to the car's corner (5.6, 2);
  // its param t is the scale, and k = 20 t is a whole number from 1 to 20
  R.DIAG = [R.CENTER, [5.6, 2]];
  R.kOf = (t) => Math.round(20 * t);

  // ---------------------------------------------------------------- the live proportion a/4 = c/6
  R.BARS = { track: [[1, 2], [6, 2]], snapT: 1 / 10, start: [2, 2], b: 4, d: 6, ya: 2, yb: 1.4, yc: -0.6, yd: -1.2, box: [-0.6, -2, 10, 3] };
  R.aOf = (p) => clean(p[0]);
  R.cOf = (a) => clean(1.5 * a);

  // ---------------------------------------------------------------- the rolling circle
  R.PI_ROLL = { c0: [-3, 0.5], r: 0.5, box: [-4, -0.9, 1.2, 1.6] };
  // after rolling a distance d to the right: the center, and the rim point that started at the bottom
  R.roll = (d) => {
    const { c0, r } = R.PI_ROLL, th = d / r, c = [c0[0] + d, c0[1]];
    return { c, mark: [clean(c[0] - r * Math.sin(th)), clean(c[1] - r * Math.cos(th))], contact: [c[0], 0] };
  };

  // ---------------------------------------------------------------- the dam of the teaser (1 unit = 20 m)
  R.DAM = { D: [0, 10.5], A: [5.809, 0], M: [-10.712, 0], water: 7, box: [-12.5, -1, 7.5, 11.5] };

  root.RATIO = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
