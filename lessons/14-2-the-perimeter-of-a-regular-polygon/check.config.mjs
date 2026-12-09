// What a learner does in "The Perimeter of a Regular Polygon", for lessons/shared/check.mjs: the taps and slides on each
// guess and explore beat, and the world box of each figure that the captions must not cover.
import { createRequire } from 'node:module';

const FIG = createRequire(import.meta.url)('./src/figures.js');
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the core of each picture (world units). The your-turn polygons sit elsewhere on a phone, so the first guess notes the width.
let narrow = false;
const noteWidth = (fn) => async (h) => { narrow = await h.page.evaluate(() => window.scene.size.w < 700); return fn(h); };
const TURTLE = [[-4.2, -4.3], [4.2, 3.6]], HOOK = [[-3, 2.4], [-1.5, 3.8]], PENT = [[-3.6, -3.5], [3.6, 3.9]], ZOOM = [[-2.4, -3.4], [2.4, 0.4]];
const PLINE = [[-4.2, -5.6], [4.2, 3.9]], HEX = [[-3.4, -3.6], [3.4, 3.8]], NGON = [[-3.4, -3.4], [3.4, 3.4]], NET = [[-3.3, -1.6], [3.3, 1.6]];
const yt = () => {
  const L = FIG.YT[narrow ? 'narrow' : 'wide'];
  const ps = FIG.YT.items.flatMap((it, i) => { const c = L.centers[i], r = it.r * FIG.YT.scale; return [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]]; });
  return [[Math.min(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1]))], [Math.max(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[1]))]];
};
const FIGURE = {
  turtle: HOOK, 'pentagon-run': TURTLE, turns: TURTLE, 'distance-q': TURTLE, 'rho-ns': TURTLE,
  'radius-pent': PENT, 'radius-q': PLINE, need: PENT, idea: PENT, 'apothem-cut': PENT, congruent: PENT, 'half-angle': PENT,
  'sine-q': ZOOM, sine: ZOOM, 'times-r': ZOOM, 'times-2': ZOOM, substitute: PENT, regroup: PENT, 'name-N': PENT, theorem: PENT,
  hexagon: HEX, 'hexagon-check': HEX, 'turtle-plug': PLINE, resolve: PLINE, doubling: NGON, 'doubling-q': NGON,
  takeaway: null, teaser: NET,
};
const walk = (v) => (h) => h.tapWorld(FIG.LINE.x(v));
const STOPS = [10, 20, 40];

export default {
  figure: (id) => (id === 'your-turn' || id === 'your-turn-why' ? yt() : id in FIGURE ? FIGURE[id] : null),
  act: {
    'distance-q': { right: noteWidth(pick('d50', 'd10').right), wrong: noteWidth(pick('d50', 'd10').wrong) },
    'radius-q': { right: walk(60), wrong: walk(50) },
    idea: pick('apothem', 'diag'),
    'sine-q': pick('sin', 'cos'),
    doubling: {
      right: async (h) => {
        if (!(await h.locked())) h.problem('doubling: Continue is open before the slide');
        for (const [k, v] of STOPS.entries()) {
          await h.clickSel(`[data-stop="${v}"]`);
          await h.page.waitForTimeout(400);
          if (!new RegExp(`rows: ${k + 2} of 4`).test(await h.screenText())) h.problem(`doubling: the counter should read ${k + 2} of 4`);
          if (k < 2 && !(await h.locked())) h.problem(`doubling: Continue opened after ${k + 1} stops`);
        }
        if (await h.locked()) h.problem('doubling: Continue still locked after all four rows');
      },
    },
    'doubling-q': pick('smaller', 'doubles'),
    'your-turn': pick('c', 'b'),
  },
};
