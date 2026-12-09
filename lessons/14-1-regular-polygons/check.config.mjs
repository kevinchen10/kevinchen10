// What a learner does in "Regular Polygons", for lessons/shared/check.mjs: the taps and slides on each guess and explore
// beat, and the world box of each figure that the captions must not cover.
import { createRequire } from 'node:module';

const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the core of each picture (world units), by beat. Some pictures sit elsewhere on a phone (a stage under 700 px wide), so the
// first guess (circle-q, before any of them) notes the stage width for the rest of the walk.
const FIG = createRequire(import.meta.url)('./src/figures.js');
let narrow = false;
const noteWidth = (fn) => async (h) => { narrow = await h.page.evaluate(() => window.scene.size.w < 700); return fn(h); };
const bounds = (...sets) => { const ps = sets.flat(); return [[Math.min(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1]))], [Math.max(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[1]))]]; };
const around = (cs, r) => cs.flatMap((c) => [[c[0] - r, c[1] - r], [c[0] + r, c[1] + r]]);
const HEX = [[-3, -3], [3, 3]], TRI = [[-2, -1.6], [2, 1.86]], PENT = [[-3.1, -2.6], [3.1, 3.2]], MORPH = [[-3.5, -3.1], [3.5, 3.5]];
const Q = () => FIG.QUAD[narrow ? 'narrow' : 'wide'];
const BY = {
  'four-q': () => bounds(Q().square0, Q().rhombus),
  rectangle: () => bounds(Q().rhombus, Q().rect, Q().square),
  family: () => bounds(around(FIG.FAMILY[narrow ? 'narrow' : 'wide'].centers, FIG.FAMILY.r)),
  'three-corners': () => bounds(PENT, FIG.NEED[narrow ? 'narrow' : 'wide'].rh),
  'your-turn': () => [[-FIG.YT.r, -FIG.YT.r], [FIG.YT.r, FIG.YT.r]],
};
const FIGURE = {
  flakes: null, hexagon: HEX, 'circle-q': HEX, 'sides-angles': HEX, convex: HEX, regular: HEX, triangles: TRI,
  'more-sides': MORPH, need: PENT, idea: PENT, 'two-triangles': PENT,
  'circle-abc': PENT, isosceles: PENT, subtract: PENT, 'three-four': PENT, sas: PENT, od: PENT, 'e-too': PENT, theorem: PENT,
  'center-radius': PENT, apothem: PENT, 'apothem-q': PENT, central: PENT, 'central-equal': PENT, 'central-q': PENT,
  'central-n': PENT, 'central-rule': PENT, 'your-turn-why': [[-2, -1], [2, 1]], resolve: HEX,
  'resolve-side': HEX, 'side-radius': HEX, takeaway: null, teaser: null,
};

export default {
  figure: (id) => (BY[id] ? BY[id]() : id in FIGURE ? FIGURE[id] : null),
  act: {
    'circle-q': { right: noteWidth(pick('all', 'some').right), wrong: noteWidth(pick('all', 'some').wrong) },
    'sides-angles': pick('both', 'sides'),
    'four-q': pick('no', 'yes'),
    'more-sides': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('more-sides: Continue is open before the slide');
        await h.clickSel('[data-stop="12"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('more-sides: Continue opened before 24 sides');
        await h.clickSel('[data-stop="24"]');
        await h.page.waitForTimeout(400);
        if (!/24 sides reached/.test(await h.screenText())) h.problem('more-sides: the counter should say 24 sides reached');
        if (await h.locked()) h.problem('more-sides: Continue still locked at 24 sides');
      },
    },
    idea: pick('od', 'look'),
    sas: pick('sas', 'sss'),
    'apothem-q': pick('mid', 'depends'),
    'central-q': pick('a72', 'a108'),
    'central-n': {
      right: async (h) => {
        for (const [v, k] of [[4, 1], [6, 2], [10, 3]]) {
          await h.clickSel(`[data-stop="${v}"]`);
          await h.page.waitForTimeout(400);
          if (!new RegExp(`stops: ${k} of 3`).test(await h.screenText())) h.problem(`central-n: the counter should read ${k} of 3`);
          if (k < 3 && !(await h.locked())) h.problem(`central-n: Continue opened after ${k} stops`);
        }
        if (await h.locked()) h.problem('central-n: Continue still locked after three stops');
      },
    },
    'your-turn': pick('false', 'true'),
  },
};
