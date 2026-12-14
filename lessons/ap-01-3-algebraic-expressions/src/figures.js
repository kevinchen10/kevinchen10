// Shapes and numbers for "Algebraic Expressions" (window.FIG): the colors, the mowed field of the hook and its four strips, the
// area pictures of the products and the factorings (with the value x is drawn at), the algebra tiles, the corner cut, and every
// world box the lesson frames. World units are feet in the field and 1 = 1 in the area pictures, y up. The quantity colors:
// white the first polynomial, tile labels, the field's outline and settled results; lavender the second polynomial and the
// field's unmowed inner square; violet (periwinkle) every exponent; gold the across side of an area picture and its factor;
// pink the up side and its factor (the common factor); blue the truth at its reveal; gray notes, struck candidates and the
// corners counted twice.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- boxes: [x0, y0, x1, y1]
  F.pts = (b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];
  F.area = (b) => (b[2] - b[0]) * (b[3] - b[1]);
  F.center = (b) => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  F.shift = (b, dx, dy) => [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy];
  // the corners of box a on its way to box b at t ∈ [0, 1]: its center slides while it turns `turn` degrees counterclockwise
  // (a quarter turn swaps its width and height, so b must be a turned copy of a)
  F.slide = (a, b, turn, t) => {
    const ca = F.center(a), cb = F.center(b), w = (a[2] - a[0]) / 2, h = (a[3] - a[1]) / 2;
    const c = [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t], th = (turn * t * Math.PI) / 180;
    const cs = Math.cos(th), sn = Math.sin(th);
    return [[-w, -h], [w, -h], [w, h], [-w, h]].map(([x, y]) => [c[0] + x * cs - y * sn, c[1] + x * sn + y * cs]);
  };
  // do two boxes overlap (more than along an edge)?
  F.overlap = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1e-9 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1e-9;

  // ---------------------------------------------------------------- the field (feet): a 50 ft square, a 5 ft strip mowed round it
  F.field = { side: 50, strip: 5 };
  F.inner = () => { const s = F.field.side, w = F.field.strip; return [w, w, s - w, s - w]; };
  F.mowed = () => { const s = F.field.side, w = F.field.strip; return s * s - (s - 2 * w) ** 2; }; // 900
  F.tempting = () => 4 * F.field.side * F.field.strip; // four 5 × 50 strips: 1000
  // the strip's four pieces, mowed in turn along the edge (counterclockwise from the lower left), never overlapping (each corner
  // belongs to one piece): [x0, y0, x1, y1] at progress p ∈ [0, 4] (piece k is mowed while k ≤ p ≤ k + 1)
  F.strip = (p) => {
    const s = F.field.side, w = F.field.strip;
    const out = [];
    for (let k = 0; k < 4; k++) {
      const t = Math.max(0, Math.min(1, p - k));
      if (t <= 0) break;
      if (k === 0) out.push([0, 0, s * t, w]);
      else if (k === 1) out.push([s - w, w, s, w + (s - w) * t]);
      else if (k === 2) out.push([(s - w) * (1 - t), s - w, s - w, s]);
      else out.push([0, s - w - (s - 2 * w) * t, w, s - w]);
    }
    return out;
  };
  // where the mower is at progress p (the middle of the strip's leading edge) and which way it heads (unit vector)
  F.mowerAt = (p) => {
    const s = F.field.side, h = F.field.strip / 2, k = Math.min(3, Math.floor(p)), t = Math.max(0, Math.min(1, p - k));
    if (k === 0) return { p: [t * (s - h), h], d: [1, 0] };
    if (k === 1) return { p: [s - h, h + t * (s - 2 * h)], d: [0, 1] };
    if (k === 2) return { p: [s - h - t * (s - 2 * h), s - h], d: [-1, 0] };
    return { p: [h, s - h - t * (s - 2 * h)], d: [0, -1] };
  };
  // our mower, seen from above: a 4 ft box ahead of its handle, which trails 4 ft behind (world points)
  F.mower = (p) => {
    const { p: c, d } = F.mowerAt(p), n = [-d[1], d[0]], at = (a, b) => [c[0] + d[0] * a + n[0] * b, c[1] + d[1] * a + n[1] * b];
    return { box: [at(-1.6, -1.8), at(1.6, -1.8), at(1.6, 1.8), at(-1.6, 1.8)], handle: [at(-1.6, -1.2), at(-5, -1.2), at(-5, 1.2), at(-1.6, 1.2)] };
  };
  // the strip as four 5 × 45 pieces in a pinwheel, and the way each moves out (2 ft)
  F.pinwheel = () => {
    const s = F.field.side, w = F.field.strip;
    return [[0, 0, s - w, w], [s - w, 0, s, s - w], [w, s - w, s, s], [0, w, w, s]];
  };
  F.pinOut = [[0, -2], [2, 0], [0, 2], [-2, 0]];
  // where each piece's label sits: just inside the inner square, beside its piece
  F.pinLabel = () => {
    const s = F.field.side, w = F.field.strip;
    return [[(s - w) / 2, w + 3.4], [s - w - 7.5, (s - w) / 2], [(s + w) / 2, s - w - 3.4], [w + 7.5, (s + w) / 2]];
  };
  // four-strips: where each moved piece's label goes. The two lying pieces hold theirs at their centers; a standing piece is too
  // narrow for an upright label, so its label sits past its free end (the right one below, the left one above), set off a
  // little sideways so it clears the lying piece's end
  F.stripLabel = () => {
    const s = F.field.side, w = F.field.strip, o = F.pinOut;
    return [[(s - w) / 2 + o[0][0], w / 2 + o[0][1]], [s - w / 2 + o[1][0] + 2, 0], [(s + w) / 2 + o[2][0], s - w / 2 + o[2][1]], [w / 2 + o[3][0] - 2, s]];
  };
  // the free end of each standing piece once it has moved out (the right one's bottom, the left one's top): its label's leader
  F.pinEnd = (k) => { const b = F.pinwheel()[k], o = F.pinOut[k]; return k === 1 ? [(b[0] + b[2]) / 2 + o[0], b[1] + o[1]] : [(b[0] + b[2]) / 2 + o[0], b[3] + o[1]]; };
  F.corners = () => { const s = F.field.side, w = F.field.strip; return [[0, 0, w, w], [s - w, 0, s, w], [s - w, s - w, s, s], [0, s - w, w, s]]; };

  // ---------------------------------------------------------------- the area pictures (1 unit = 1; x drawn at the value given)
  // (2x + 3)(x + 4), x drawn as 2.5: tile (i, j) is across part i times up part j
  F.product = {
    x: 2.5,
    across: [{ tex: '2x', len: 5 }, { tex: '3', len: 3 }],
    up: [{ tex: 'x', len: 2.5 }, { tex: '4', len: 4 }],
    tiles: [['2x^2', '8x'], ['3x', '12']], // tiles[i][j]
  };
  F.prod = (x) => (2 * x + 3) * (x + 4);
  F.expd = (x) => 2 * x * x + 11 * x + 12;
  // the explore's slider: x from 0.5 to 4 under the picture
  F.slider = { x0: 0.5, x1: 4, y: -2.2, snap: 0.1, start: 2.5, need: 3 };
  // (2x + 5)², x drawn as 2
  F.square = {
    x: 2,
    across: [{ tex: '2x', len: 4 }, { tex: '5', len: 5 }],
    up: [{ tex: '2x', len: 4 }, { tex: '5', len: 5 }],
    tiles: [['4x^2', '10x'], ['10x', '25']],
  };
  // 5x² + 15x = 5x(x + 3), x drawn as 1.5
  F.common = {
    x: 1.5,
    across: [{ tex: 'x', len: 1.5 }, { tex: '3', len: 3 }],
    up: [{ tex: '5x', len: 7.5 }],
    tiles: [['5x^2'], ['15x']],
  };
  // (x + 3)(x − 3) = x² − 9, x drawn as 7: the square, the 3 × 3 corner cut from it, the two pieces of the L-shape, and where the
  // upper piece goes after a quarter turn (the rectangle (0, 0)–(10, 4): x + 3 across, x − 3 up)
  F.cut = {
    x: 7, c: 3,
    square: [0, 0, 7, 7], corner: [4, 4, 7, 7],
    low: [0, 0, 7, 4], high: [0, 4, 4, 7], highTo: [7, 0, 10, 4],
    rect: [0, 0, 10, 4],
  };
  // x² + 8x + 15 as algebra tiles, x drawn as 3: one x² tile, eight x-strips and fifteen units, first in a row, then in the
  // rectangle (0, 0)–(8, 6), x + 5 across and x + 3 up. turn 90 lays a standing strip down.
  F.tiles = (() => {
    const big = { from: [0, -1, 3, 2], to: [0, 3, 3, 6], turn: 0 };
    const strips = Array.from({ length: 8 }, (_, k) => {
      const from = [3.6 + 1.2 * k, -1, 4.6 + 1.2 * k, 2];
      // the three on the left lie down at the bottom left; the five on the right stand at the top right
      return k < 3 ? { from, to: [0, k, 3, k + 1], turn: 90 } : { from, to: [3 + (k - 3), 3, 4 + (k - 3), 6], turn: 0 };
    });
    const units = Array.from({ length: 15 }, (_, k) => {
      const c = k % 5, r = Math.floor(k / 5);
      return { from: [13.8 + 1.15 * c, -1 + 1.05 * r, 14.8 + 1.15 * c, 1.05 * r], to: [3 + c, r, 4 + c, r + 1], turn: 0 };
    });
    return { x: 3, big, strips, units, rect: [0, 0, 8, 6], across: [[0, 3, 'x'], [3, 8, '5']], up: [[0, 3, '3'], [3, 6, 'x']] };
  })();

  // ---------------------------------------------------------------- polynomials (coefficients, lowest power first)
  F.poly = {
    add: (a, b) => Array.from({ length: Math.max(a.length, b.length) }, (_, k) => (a[k] || 0) + (b[k] || 0)),
    neg: (a) => a.map((c) => -c),
    mul: (a, b) => { const out = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { out[i + j] += x * y; })); return out; },
    at: (a, x) => a.reduce((s, c, k) => s + c * x ** k, 0),
    trim: (a) => { const o = a.slice(); while (o.length > 1 && o[o.length - 1] === 0) o.pop(); return o; },
  };
  F.P = { first: [1, -3, 4, 1], second: [0, 5, -1, 2] }; // x³ + 4x² − 3x + 1 and 2x³ − x² + 5x

  // ---------------------------------------------------------------- world boxes
  F.W = {
    field: [-9, -9, 58, 56],
    strips: [-10, -11, 60, 60], // four-strips: room for the standing pieces' labels past their ends
    product: [-2, -2, 10, 8.4],
    anyx: [-2, -3, 13, 9],
    square: [-2, -2, 11, 11],
    cut: [-2, -2, 12, 9],
    common: [-2.4, -1.6, 6.6, 9.2],
    tiles: [-1, -1.6, 20, 7],
    tilesEnd: [-1.8, -1.8, 9.4, 7],
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
