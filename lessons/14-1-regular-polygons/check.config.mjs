// What a learner does in "Regular Polygons", for lessons/shared/check.mjs: the taps and slides on each guess and explore
// beat, and the world box of each figure that the captions must not cover.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the core of each picture (world units), by beat
const HEX = [[-3, -3], [3, 3]], TRI = [[-2, -1.6], [2, 1.86]], PENT = [[-3.1, -2.6], [3.1, 3.2]], MORPH = [[-3.5, -3.1], [3.5, 3.5]];
const FIGURE = {
  flakes: null, hexagon: HEX, 'circle-q': HEX, 'sides-angles': HEX, convex: HEX, regular: HEX, triangles: TRI,
  'four-q': null, rectangle: null, family: null, 'more-sides': MORPH, need: PENT, 'three-corners': null, idea: PENT,
  'circle-abc': PENT, isosceles: PENT, subtract: PENT, 'three-four': PENT, sas: PENT, od: PENT, 'e-too': PENT, theorem: PENT,
  'center-radius': PENT, apothem: PENT, 'apothem-q': PENT, central: PENT, 'central-equal': PENT, 'central-q': PENT,
  'central-n': PENT, 'central-rule': PENT, 'your-turn': null, 'your-turn-why': [[-2, -1], [2, 1]], resolve: HEX,
  'resolve-side': HEX, 'side-radius': HEX, takeaway: null, teaser: null,
};

export default {
  figure: (id) => (id in FIGURE ? FIGURE[id] : null),
  act: {
    'circle-q': pick('all', 'some'),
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
