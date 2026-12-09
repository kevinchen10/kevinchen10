// The numbers of "Properties of Inequality" and the little bit of order arithmetic the beats rely on.
// Pure: loads in the page (window.ORD) and in Node (require) for the unit tests.
(function (root) {
  const ORD = {};
  // the five customers along the bar, left to right (world units, feet on the floor): the little man (fourth) stands just
  // left of a taller man, c; a is the man on the little man's left
  ORD.HEIGHTS = [6.6, 6.0, 5.4, 3.9, 4.8];
  ORD.IDS = ['k1', 'k2', 'k3', 'k4', 'k5'];
  ORD.LITTLE = 3;
  // where they stand: a wide stage keeps the bartender's whole bar, a phone squeezes the row and the bar together so the
  // narrow stage can draw them larger
  ORD.xs = (narrow) => (narrow ? [-4, -2, 0, 2, 4] : [-8, -4.5, -1, 2.5, 6]);
  ORD.bartender = (narrow) => (narrow ? -6.1 : -11.4);
  ORD.counter = (narrow) => (narrow ? [-7.3, 5.1] : [-13, 10]);
  ORD.box = (narrow) => (narrow ? [-7.7, 0, 5.6, 7.4] : [-13.4, 0, 10.4, 7.4]);

  // strictly decreasing, left to right: the order the bartender wants
  ORD.descending = (hs) => hs.every((h, i) => i === 0 || hs[i - 1] > h);
  // the places where the row goes up instead of down: i where hs[i] < hs[i + 1]
  ORD.rises = (hs) => hs.slice(0, -1).map((h, i) => (h < hs[i + 1] ? i : -1)).filter((i) => i >= 0);
  // which index ends up where after the fix: the two men of the only rise trade places (slot[i] = who stands in place i)
  ORD.fixedSlots = (hs) => {
    const ids = hs.map((_, i) => i), r = ORD.rises(hs);
    if (r.length === 1) { const k = r[0]; [ids[k], ids[k + 1]] = [ids[k + 1], ids[k]]; }
    return ids;
  };
  ORD.fixed = (hs) => ORD.fixedSlots(hs).map((i) => hs[i]);

  // three men a, b, c: the two pictures with a > b and c > b, and the staircase with a > b and b > c
  ORD.TWO_TALLER = [{ a: 5.6, b: 3.6, c: 4.8 }, { a: 4.8, b: 3.6, c: 5.6 }];
  ORD.CHAIN = { a: 5.6, b: 4.6, c: 3.6 };
  // the staircase keeps changing in the confession, always a > b > c
  ORD.CHAIN_MOVES = [{ a: 6.3, b: 4.0, c: 2.4 }, { a: 4.9, b: 4.3, c: 3.2 }, { a: 6.0, b: 3.1, c: 2.9 }, { a: 5.6, b: 4.6, c: 3.6 }];

  // bars: a and b, the blocks c and d (world units)
  ORD.BARS = { a: 5, b: 3.4, c: 1.4, d: 0.8 };

  // "whole greater than its part": from whole = p + q, each part that the OTHER part, being positive, lets the whole beat
  ORD.wholePart = (whole, p, q) => {
    if (Math.abs(p + q - whole) > 1e-9) throw new Error('not a sum');
    const out = [];
    if (q > 0) out.push({ beats: p, because: q });
    if (p > 0) out.push({ beats: q, because: p });
    return out;
  };
  ORD.EXAMPLE = { whole: 12, p: 3, q: 9 };
  // the multiplication example: x > 4, both sides times 2
  ORD.TIMES = { lo: 4, k: 2 };
  ORD.YOUR_TURN = { whole: 7, p: -4, q: 11 };

  if (typeof module !== 'undefined' && module.exports) module.exports = ORD;
  else root.ORD = ORD;
})(typeof window !== 'undefined' ? window : globalThis);
