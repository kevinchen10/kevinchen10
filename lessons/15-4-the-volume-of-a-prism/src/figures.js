// Figures for "The Volume of a Prism": the colors, the worlds (3D coordinates, z up, x right, y away from the viewer at
// yaw 0) and the lesson's own numbers: the telephone booth and its cubic feet, the box that does not split into whole cubes,
// the leaning prism and its three segments, the deck of cards, the two prisms cut by one plane, the cube, the cubic foot of
// the your-turn problem and the pyramid of the teaser. Pure numbers are also exported for Node (module.exports) so the tests
// can pin them.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', light: '#BBBBBB',
    pink: '#EE8FC6',   // volume: unit cubes, filled solids, cards, V
    teal: '#5CD0B3',   // a base and its area B, every cross section
    gold: '#F0AC5F',   // the altitude and its length h
    guess: '#FFFF00', truth: '#58C4DD',
  };
  const round = (x, dp = 2) => Math.round(x * 10 ** dp) / 10 ** dp;

  // ---------------------------------------------------------------- the telephone booth: 3 by 3 feet, 7 feet high
  const BOOTH = { corner: [0, 0, 0], dims: [3, 3, 7], people: 22, unit: [5.6, 0, 2.5] };
  BOOTH.layer = BOOTH.dims[0] * BOOTH.dims[1];                 // 9 cubes cover the floor
  BOOTH.V = BOOTH.layer * BOOTH.dims[2];                        // 63 cubic feet
  BOOTH.share = BOOTH.V / BOOTH.people;                         // about 2.86 cubic feet each

  // ---------------------------------------------------------------- a box that does not split into whole cubes
  const PART = { dims: [2.5, 2, 1.5] };
  PART.whole = Math.floor(PART.dims[0]) * Math.floor(PART.dims[1]) * Math.floor(PART.dims[2]);   // 4 whole cubes
  PART.V = PART.dims[0] * PART.dims[1] * PART.dims[2];                                            // 7.5
  PART.wholeN = PART.dims.map((x) => Math.floor(x));                                              // the block of whole cubes, 2 by 2 by 1
  // the parts of cubes: the slab beyond the whole cubes along x, and the slab above them ([corner, dims] each)
  PART.rest = [[[2, 0, 0], [0.5, 2, 1.5]], [[0, 0, 1], [2, 2, 0.5]]];

  // ---------------------------------------------------------------- the leaning prism: base 4 by 3, top slid by (2.5, 0, 5)
  // three segments run down the front face from its top left corner T: the lateral edge to (0, 0, 0), the altitude straight
  // down, and the face's diagonal to (4, 0, 0)
  const OBL = { base: [[0, 0, 0], [4, 0, 0], [4, 3, 0], [0, 3, 0]], vec: [2.5, 0, 5] };
  OBL.h = OBL.vec[2];
  OBL.B = 4 * 3;
  const T = [2.5, 0, 5];
  OBL.items = {
    alt: [T, [2.5, 0, 0]],
    edge: [T, [0, 0, 0]],
    diag: [T, [4, 0, 0]],
  };
  const len = (s) => Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1], s[1][2] - s[0][2]);
  OBL.lengths = { alt: len(OBL.items.alt), edge: len(OBL.items.edge), diag: len(OBL.items.diag) };   // 5, 5.59, 5.22
  // a second altitude, out beyond the base: it joins the two planes, not the two faces
  OBL.alt2 = [[5.6, 1.5, 5], [5.6, 1.5, 0]];
  OBL.patch = { a: [-1.2, 7.6], b: [-0.8, 3.8] };

  // ---------------------------------------------------------------- the deck: 20 cards, each a slab 4 by 3 by 0.25
  const DECK = { n: 20, base: OBL.base, h: 5, lean: 2.5, spots: { lean: 1.5, straight: 0 }, leanAt: 1.2, straightAt: 0.1 };
  DECK.thick = DECK.h / DECK.n;                                 // 0.25
  DECK.card = 4 * 3 * DECK.thick;                               // 3 for each card
  DECK.B = 12; DECK.V = DECK.n * DECK.card;                     // 60 = B h

  // ---------------------------------------------------------------- two prisms with equal cross sections
  // left: a right prism on the square (0, 0)-(3, 3); right: an oblique prism on the right triangle with legs 3 and 6, its top
  // slid by (1.5, 0.5, 5). Both bases have area 9, both altitudes are 5.
  const TWO = {
    h: 5,
    square: [[0, 0, 0], [3, 0, 0], [3, 3, 0], [0, 3, 0]], squareVec: [0, 0, 5],
    tri: [[5.5, 0, 0], [8.5, 0, 0], [5.5, 6, 0]], triVec: [1.5, 0.5, 5],
    patch: { x: [-0.5, 10.5], y: [-0.5, 6.5] },
    cut: { min: 0.2, max: 4.8, start: 2.5, low: 0.8, high: 4.2, lowAt: 1.2, highAt: 3.8 },
  };
  TWO.area = 9;
  TWO.V = TWO.area * TWO.h;                                     // 45 each
  const triArea = (P) => Math.abs((P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1])) / 2;
  // the centers of the two cross sections at height z (where their area labels sit)
  TWO.sqCenter = (z) => [1.5, 1.5, z];
  // the far corner of the triangular prism's top face, its highest point in the view (its volume's label sits above it)
  TWO.triTop = [5.5 + TWO.triVec[0], 6 + TWO.triVec[1], TWO.h];
  TWO.triCenter = (z) => [(5.5 + 8.5 + 5.5) / 3 + TWO.triVec[0] * z / TWO.h, 2 + TWO.triVec[1] * z / TWO.h, z];

  // ---------------------------------------------------------------- the cube
  const CUBE = { corner: [0, 0, 0], e: 3 };
  CUBE.V = CUBE.e ** 3;

  // ---------------------------------------------------------------- your turn: one cubic foot, 12 inches on each edge
  const FOOT = { inches: 12 };
  FOOT.square = FOOT.inches ** 2;                               // 144 square inches on a face
  FOOT.cubic = FOOT.inches ** 3;                                // 1,728 cubic inches

  // ---------------------------------------------------------------- the teaser: a square pyramid
  const PYR = { base: [[-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]], apex: [0, 0, 2.55] };

  const FIG = { K, round, BOOTH, PART, OBL, DECK, TWO, triArea, CUBE, FOOT, PYR };
  if (typeof module !== 'undefined' && module.exports) { module.exports = FIG; return; }
  root.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
