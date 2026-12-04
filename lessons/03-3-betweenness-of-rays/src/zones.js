// The time zones seen from above the North Pole: which way each hour's ray points, and which of three rays is between the others.
// Hours run from midnight (0) round the clock; the rays are fixed in the sky, the date line's ray turns with the Earth.
// Headings are degrees counterclockwise from +x (y up): midnight at the top (90), then 15 degrees more for every hour.
(function (root) {
  const AN = typeof window !== 'undefined' ? window.AN : require('../../shared/src/angles.js');

  const hourHeading = (h) => AN.norm(90 + 15 * h);

  // the three headings' roles: the ray that is between the other two, or null when no half-rotation holds all three
  // returns { mid: index 0..2, base, coords } (coords are the coordinates in that half-rotation) or null
  function middleOf(headings) {
    const half = AN.halfRotation(headings);
    if (!half) return null;
    const order = [0, 1, 2].sort((i, j) => half.coords[i] - half.coords[j]);
    return { mid: order[1], base: half.base, coords: half.coords };
  }

  // which of three named rays is between the others, by name; { who, base, coords } or { who: null }
  // rays: { name: heading }; names keep their order
  function between(rays) {
    const names = Object.keys(rays), m = middleOf(names.map((n) => rays[n]));
    if (!m) return { who: null };
    return { who: names[m.mid], base: m.base, coords: Object.fromEntries(names.map((n, i) => [n, m.coords[i]])) };
  }

  // a half-turn (a half disk) holds a heading when it lies in [start, start + 180]
  const holds = (start, heading) => AN.norm(heading - start) <= 180 + 1e-9;

  root.ZN = { hourHeading, middleOf, between, holds };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ZN;
})(typeof window !== 'undefined' ? window : globalThis);
