// What a learner does in "The Area of a Regular Polygon", for lessons/shared/check.mjs: the taps on each guess beat, and
// the world box of each figure that the captions must not cover.
import { createRequire } from 'node:module';

const FIG = createRequire(import.meta.url)('./src/figures.js');
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the core of each picture (world units). The windows sit elsewhere on a phone, so the first guess notes the width.
let narrow = false;
const noteWidth = (fn) => async (h) => { narrow = await h.page.evaluate(() => window.scene.size.w < 700); return fn(h); };
const NET = [[-6.6, -1.8], [1.1, 1.8]], NETQ = [[-6.6, -3.8], [1.1, 1.8]], PENT = [[-3.6, -3.5], [3.6, 3.9]], PLINE = [[-4.2, -5.4], [4.2, 3.9]];
const ZOOM = [[-2.4, -3.4], [2.4, 0.4]], SQUARE = [[-2.6, -2.6], [2.6, 2.6]], NGON = [[-3.4, -3.4], [3.4, 3.4]];
const shrink = (r, d) => [[r[0] + d, r[1] + d], [r[2] - d, r[3] - d]];
const win = (id) => {
  const L = FIG.WIN[narrow ? 'narrow' : 'wide'];
  if (id === 'window' || id === 'window-how' || id === 'window-half') return shrink(L.sqBox, 0.7);
  const hx = L.hex.c;
  if (id === 'your-turn') return shrink(L.box, 0.7);
  return [[hx[0] - 2.6, hx[1] - 2.6], [hx[0] + 2.6, hx[1] + 2.6]];
};
const FIGURE = {
  map: NET, icosahedron: NET, 'map-q': NETQ, 'map-a': NETQ, known: null, 'pent-q': PLINE, need: PENT, idea: PENT, slices: PENT,
  'one-slice': PENT, 'n-slices': PENT, 'rho-h': PENT, 'need-r': PENT, 'right-tri': PENT, 'h-q': ZOOM, 'h-r': ZOOM, substitute: PENT,
  simplify: PENT, 'name-M': PENT, theorem: NGON, 'pent-plug': PLINE, 'pent-a': PLINE, square: SQUARE, 'square-r': SQUARE, 'square-check': SQUARE,
  'doubling-q': NGON, resolve: (() => { const t = FIG.MAP.tris[FIG.MAP.face]; return [[t[0][0], t[0][1] - 0.3], [t[1][0], t[2][1]]]; })(), 'resolve-a': NETQ,
  takeaway: null, teaser: [[-3.5, -2.3], [3.5, 2.3]],
};
const line = (L) => (v) => (h) => h.tapWorld(L.x(v));

export default {
  figure: (id) => (['window', 'window-how', 'window-half', 'your-turn', 'your-turn-why', 'your-turn-ratio'].includes(id) ? win(id) : id in FIGURE ? FIGURE[id] : null),
  act: {
    'map-q': { right: noteWidth(line(FIG.MLINE)(870)), wrong: noteWidth(line(FIG.MLINE)(200)) },
    'pent-q': { right: line(FIG.PLINE)(240), wrong: line(FIG.PLINE)(100) },
    idea: pick('center', 'corner'),
    'h-q': pick('cos', 'sin'),
    'doubling-q': pick('smaller', 'equal'),
    'your-turn': pick('threeq', 'half'),
  },
};
