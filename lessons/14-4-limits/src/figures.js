// Line art and numbers for "Limits": the row of shrinking rectangles that stands in for the photograph of a boy between two
// mirrors, the number lines the sequences live on, and the polygons whose N = n sin(180°/n) settles down. Everything here is
// plain data and pure maths, so it also loads in Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: rectangles, terms, dots, names, N and π white; the gap between a term and
// the limit teal; a polygon's perimeter ρ pink; circles, notes, counters and targets gray.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', dark: '#4a4a4a', teal: '#5cd0b3', pink: '#ee8fc6', guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r4 = (v) => { const r = Math.round(v * 1e4) / 1e4; return Object.is(r, -0) ? 0 : r; };
  F.r4 = r4;

  // ---------------------------------------------------------------- the sequences of the lesson
  // the mirror heights 1, ½, ¼, …: the nth term is 1/2ⁿ⁻¹
  F.height = (n) => 1 / 2 ** (n - 1);
  // 1, ½, ⅓, ¼, …
  F.ones = (n) => 1 / n;
  // 3, 6, 9, 12, …
  F.grow = (n) => 3 * n;
  // 0.3, 0.33, 0.333, …: n threes after the point
  F.threes = (n) => Number('0.' + '3'.repeat(n));
  // the your turn: (5 − n)/(5n)
  F.yt = (n) => (5 - n) / (5 * n);
  // N = n sin(180°/n), from the perimeter formula ρ = 2Nr
  F.N = (n) => n * Math.sin(180 / n * RAD);

  // a decimal with at most `places` places, trailing zeros dropped, Unicode minus, never "−0"
  F.dec = (x, places = 10) => {
    let s = x.toFixed(places);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    if (/^-0$/.test(s)) s = '0';
    return s.replace('-', '−');
  };
  // a number to dp places, as a string with a Unicode minus
  F.fix = (x, dp) => { const s = (Math.round(x * 10 ** dp) / 10 ** dp).toFixed(dp); return s.replace('-', '−'); };

  // ---------------------------------------------------------------- the row of rectangles (our stand-in for the photograph)
  // rectangle k (k = 1, 2, 3, …) is 4/2ᵏ⁻¹ wide and 6/2ᵏ⁻¹ tall, standing on y = −3; each is followed by a gap half its own
  // width, so the row closes in on the point (6, −3): rectangle k starts at x = −6 + 12(1 − 1/2ᵏ⁻¹). On a phone the row
  // is scaled by 0.56 about the origin. The sizes are ours; every rectangle is a similar copy of the first, half as tall.
  const ROW_N = 24;
  const rowAt = (s) => {
    const P = (x, y) => [r4(x * s), r4(y * s)];
    const rects = [];
    for (let k = 1; k <= ROW_N; k++) {
      const w = 4 / 2 ** (k - 1), h = 6 / 2 ** (k - 1), x0 = -6 + 12 * (1 - 1 / 2 ** (k - 1));
      rects.push({ k, w: w * s, h: h * s, x0: x0 * s, cx: (x0 + w / 2) * s, pts: [P(x0, -3), P(x0 + w, -3), P(x0 + w, -3 + h), P(x0, -3 + h)] });
    }
    return { s, base: r4(-3 * s), end: [r4(6 * s), r4(-3 * s)], rects };
  };
  F.ROW = { n: ROW_N, wide: rowAt(1), narrow: rowAt(0.56) };
  // the frame of the whole row, and the two zooms into its end (rectangles 6 to 12, then 9 to 16)
  F.ROW.wide.box = [-6.4, -4.6, 6.4, 3.3];
  F.ROW.narrow.box = [-3.6, -2.75, 3.6, 2.1];
  // where the height labels sit: under the first five rectangles, in row 0 just under the base or row 1 lower down (the
  // drop from the base is in screen px, so the fractions never touch the rectangles at any zoom). A label moved sideways
  // to make room is joined to its rectangle by a gray leader line.
  F.ROW.wide.labels = F.ROW.wide.rects.slice(0, 5).map((r, i) => ({ x: i === 4 ? 5.95 : r.cx, cx: r.cx, row: 0 }));
  F.ROW.narrow.labels = F.ROW.narrow.rects.slice(0, 5).map((r, i) => {
    if (i < 3) return { x: r.cx, cx: r.cx, row: 0 };
    // the fourth and fifth are too close together on a phone: they sit lower, spread apart
    return { x: i === 3 ? 2.2 : 3.2, cx: r.cx, row: 1 };
  });
  F.ROW.wide.noteAt = [0, -4.0];
  F.ROW.narrow.noteAt = [0, -2.7];
  F.ROW.note = 'Our drawing stands in for a photo: a boy holds up a mirror facing a second one.';
  // a zoom box from rectangle a to the end of the row: a little room left of it, under the base and over its top
  F.zoomBox = (row, a) => {
    const ra = row.rects[a - 1];
    const x0 = ra.x0 - 0.3 * ra.w, x1 = row.end[0] + 0.15 * (row.end[0] - ra.x0);
    const y0 = row.base - 0.3 * ra.h, y1 = row.base + 1.2 * ra.h;
    return [x0, y0, x1, y1].map((v) => Math.round(v * 1e7) / 1e7);
  };
  // the row of terms that lifts off the rectangles: free space above rectangles 2 to 5 (above the whole row on a phone)
  F.ROW.wide.terms = { x0: -0.8, dx: 1.25, y: 1.6, box: 0.92 };
  F.ROW.narrow.terms = { x0: -2.9, dx: 1.16, y: 2.75, box: 0.84 };
  F.ROW.narrow.termsBox = [-3.6, -2.75, 3.6, 3.75];

  // ---------------------------------------------------------------- the number lines
  // values lo..hi are drawn from x = 0 to x = 10 on y = 0 (the term line) and on the sequence lines
  F.LINE = { x0: 0, x1: 10, y: 0 };
  F.LINE.box = [-0.9, -1.25, 10.9, 2.2];
  F.LINE.boxTall = [-0.9, -1.25, 10.9, 2.9];
  // the term line: one rectangle above the dot, 1.6 units tall for a term of 1, in the row's shape (width ⅔ of the height)
  F.TERM = { lift: 0.32, tall: 1.6, ratio: 4 / 6 };
  F.TERM.stops = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30];
  // the targets of “as small as we wish”: the first term under each, and the window the line zooms to (twice the target)
  F.TARGETS = [{ gap: 0.001, tex: '0.001', first: 11 }, { gap: 0.000001, tex: '0.000001', first: 21 }];
  F.TARGETS.forEach((t) => { t.hi = 2 * t.gap; });

  // ---------------------------------------------------------------- N for polygons with more and more sides
  F.CIRCLE = { r: 3.2, box: [-3.7, -3.7, 3.7, 3.7] };
  F.NSTOPS = [20, 60, 180, 540];
  F.NROW = (n) => ({ n, N: F.N(n) });
  F.SEVEN = 22 / 7;

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
