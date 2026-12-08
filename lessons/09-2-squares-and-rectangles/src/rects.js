// World constants and pure helpers for "Squares and Rectangles" (window.RECTS; also require() in Node for the tests).
// World units, y up. On the court 1 unit = 1 yard; elsewhere 1 unit = 1 unit of length, except the √6 square (1 unit = 1.5)
// and the boxing ring (1 unit = 5 feet).
(function (root) {
  const R = {};
  const rect = (x0, y0, w, h) => [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
  R.rect = rect;
  R.box = (pts, pad = 0) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  R.join = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  R.perimeter = (b, h) => 2 * b + 2 * h;
  R.area = (b, h) => b * h;

  // ------------------------------------------------------------ the basketball court, 28 by 15 yards
  const C = (R.COURT = { x0: -14, y0: -7.5, W: 28, H: 15, circle: 2, laneDepth: 6.3, laneHalf: 2 });
  R.COURT_BOX = [-15, -8.5, 15, 8.5];
  R.court = () => {
    const x1 = C.x0 + C.W;
    return {
      outline: rect(C.x0, C.y0, C.W, C.H),
      center: [[0, C.y0], [0, C.y0 + C.H]],
      circle: Array.from({ length: 49 }, (_, i) => [C.circle * Math.cos(i * Math.PI / 24), C.circle * Math.sin(i * Math.PI / 24)]),
      laneL: [[C.x0, -C.laneHalf], [C.x0 + C.laneDepth, -C.laneHalf], [C.x0 + C.laneDepth, C.laneHalf], [C.x0, C.laneHalf]],
      laneR: [[x1, -C.laneHalf], [x1 - C.laneDepth, -C.laneHalf], [x1 - C.laneDepth, C.laneHalf], [x1, C.laneHalf]],
    };
  };
  R.YARD = rect(C.x0, C.y0, 1, 1); // the square yard in the court's bottom-left corner
  R.YARD_BOX = [-15.6, -8.6, -11.4, -5.4];
  // the hook's numbers
  R.COURT_AREA = C.W * C.H; // 420 square yards
  R.COURT_PERIM = R.perimeter(C.W, C.H); // 86 yards
  R.FEET = { W: 3 * C.W, H: 3 * C.H }; // 84 by 45 feet
  R.SQFT = R.FEET.W * R.FEET.H; // 3,780 square feet

  // ------------------------------------------------------------ the small squares and rectangles
  R.THREE = rect(-1.5, -1.5, 3, 3);
  R.SMALL = rect(-4, -2.5, 8, 5); // 8 by 5
  R.HALF = rect(-3.75, -3.75, 7.5, 7.5); // 7.5 by 7.5, its grid from the bottom-left corner
  R.FIVE = rect(-2.5, -2.5, 5, 5);
  R.SQ = rect(-2, -2, 4, 4); // the square with side s
  // whole, half and quarter unit squares in an s-by-s square counted from one corner (s a whole number or a whole and a half)
  R.pieces = (s) => {
    const n = Math.floor(s + 1e-9), f = s - n;
    if (f < 1e-9) return { whole: n * n, half: 0, quarter: 0, total: n * n };
    if (Math.abs(f - 0.5) > 1e-9) throw new Error('RECTS.pieces: whole or half sides only');
    return { whole: n * n, half: 2 * n, quarter: 1, total: n * n + n + 0.25 };
  };

  // ------------------------------------------------------------ the √6 square: 1 unit of length = 1.5 world units
  R.ROOT6 = { k: 1.5, s: Math.sqrt(6) };
  R.ROOT6.half = R.ROOT6.k * R.ROOT6.s / 2;
  R.ROOT6.pts = rect(-R.ROOT6.half, -R.ROOT6.half, 2 * R.ROOT6.half, 2 * R.ROOT6.half);
  // the strips left over beside the 2-by-2 whole squares (world points): right, top, and the corner
  R.root6Strips = () => {
    const h = R.ROOT6.half, k = R.ROOT6.k, a = -h + 2 * k; // a: where the whole squares end
    return { right: [[a, -h], [h, -h], [h, a], [a, a]], top: [[-h, a], [a, a], [a, h], [-h, h]], corner: [[a, a], [h, a], [h, h], [a, h]], width: R.ROOT6.s - 2 };
  };

  // ------------------------------------------------------------ the drag-rect explore: fixed corner, a whole-number b and h
  R.DRAG = { O: [-6, -3.5], P0: [2, 1.5], bounds: [-5, -2.5, 6, 3.5], box: [-6.5, -4, 6.5, 4] };
  R.dragSize = (P) => ({ b: Math.round((P[0] - R.DRAG.O[0]) * 1e9) / 1e9, h: Math.round((P[1] - R.DRAG.O[1]) * 1e9) / 1e9 });

  // ------------------------------------------------------------ the perimeter rectangle: corner (-5, -3), b + h = 10
  R.PER = { O: [-5, -3], P0: [1, 1], sum: 10, bMin: 1, bMax: 9, step: 0.5, box: [-5.6, -3.6, 5.2, 6.6] };
  // the corner P for a base b: on the line x + y = 2 (so b + h = 10)
  R.perCorner = (b) => [R.PER.O[0] + b, R.PER.O[1] + (R.PER.sum - b)];
  // a dragged point onto that line, its base clamped to [1, 9] and rounded to 0.5
  R.perSnap = (q) => {
    const P = R.PER, x = q[0] - P.O[0], y = q[1] - P.O[1];
    let b = (x - y + P.sum) / 2; // the foot of q on b + h = 10, in (b, h) coordinates
    b = Math.min(P.bMax, Math.max(P.bMin, b));
    b = Math.round(b / P.step) * P.step;
    return R.perCorner(b);
  };
  R.perSize = (Q) => ({ b: Math.round((Q[0] - R.PER.O[0]) * 1e9) / 1e9, h: Math.round((Q[1] - R.PER.O[1]) * 1e9) / 1e9 });
  // the three rectangles compared after the explore, side by side (or stacked on a phone), bottoms or lefts aligned
  R.GHOSTS = [{ id: 'g64', b: 6, h: 4 }, { id: 'g82', b: 8, h: 2 }, { id: 'g55', b: 5, h: 5 }];
  R.ghostLayout = (narrow) => {
    const out = [];
    if (!narrow) {
      let x = -11.5;
      for (const g of R.GHOSTS) { out.push(Object.assign({}, g, { pts: rect(x, -2.5, g.b, g.h) })); x += g.b + 2; }
    } else {
      let y = 7.5;
      for (const g of R.GHOSTS) { y -= g.h; out.push(Object.assign({}, g, { pts: rect(-g.b / 2, y, g.b, g.h) })); y -= 2.6; }
    }
    return out;
  };

  // ------------------------------------------------------------ the boxing ring: a square of 400 square feet, side 20 feet at 0.2
  R.RING = { side: 20, k: 0.2, area: 400 };
  R.RING.pts = rect(-2, -2, 4, 4);
  R.RING.posts = [[-2, -2], [2, -2], [2, 2], [-2, 2]];

  // ------------------------------------------------------------ the teaser: a rectangle and its two halves, a mast and a hull
  R.SAIL = { rect: rect(-2, -3, 4, 6), low: [[-2, -3], [2, -3], [-2, 3]], high: [[2, -3], [2, 3], [-2, 3]],
    mast: [[-2, -3.6], [-2, 3.8]], hull: [[-4.2, -3.6], [4.6, -3.6], [3.6, -4.8], [-3.4, -4.8]] };

  root.RECTS = R;
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
