// What a learner does in "The S.A.S. Similarity Theorem", for lessons/shared/check.mjs: the taps on each guess beat and the drags
// on the two explore beats (world points). sas-explore: the white dot at D from ED = 4 to ED = 3 (both ratios 1.5: equal), then the
// dot at F from EF = 4.5 to EF = 6 (2 against 1.5: unequal). card-explore: the pinhole from 3 inches to 1.5, then to 4.5.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). check.mjs gives figure() no viewport,
// and a phone stacks the triangles, so each box is the part both layouts share.
const BOX = [[-3.5, -2], [7.5, 4]];
const CAMERA = [[-1, -2], [7, 3.2]];
const EXPLORE = [[-2.6, -2.2], [6.6, 4.4]];
const DEF = [[-2.6, -2.2], [2.6, 3.9]];
const OBTUSE = [[-3.2, -1.6], [4.8, 2.9]];
const CROSS = [[-4.2, -2.2], [3, 1.8]];
const PLANE = [[-5, -4], [4, 3.6]];
const WORLD = {
  'pinhole-box': BOX, 'upside-down': BOX,
  card: CAMERA, 'move-guess': CAMERA, 'two-triangles': CAMERA, vertical: CAMERA, 'one-pair': CAMERA,
  'sas-setup': EXPLORE, 'sas-explore': EXPLORE, including: EXPLORE, theorem: EXPLORE, 'sas-compare': null,
  'proof-need': DEF, 'proof-recall': DEF, 'proof-idea': DEF, construct: DEF, split: DEF, given: DEF, cancel: DEF, congruent: DEF, 'second-angle': DEF, 'proof-done': DEF,
  upright: CAMERA, 'camera-similar': CAMERA, 'altitudes-show': CAMERA, distances: CAMERA, 'altitude-guess': CAMERA, 'alt-sweep': CAMERA, 'alt-theorem': CAMERA,
  'alt-proof': DEF, 'alt-ratio': DEF, confess: OBTUSE,
  'your-turn': CROSS, 'your-turn-why': CROSS,
  'card-explore': CAMERA, resolve: CAMERA, 'guess-back': CAMERA,
  teaser: PLANE,
};

// drag in turn; after each drag the gray counter reads `left[k]`, and Continue stays locked until the last
const drags = (beat, steps, left) => async (h) => {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(...steps[k]);
    await h.page.waitForTimeout(400);
    const t = await h.screenText();
    if (!t.includes(left[k])) h.problem(`${beat}: the counter should read "${left[k]}"`);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${beat}: Continue opened before the last try`);
  }
};

export default {
  figure: (id) => WORLD[id] || null,
  act: {
    'move-guess': pick('grows', 'shrinks'),
    'sas-explore': {
      right: drags('sas-explore', [[[-1.132, 2.259], [-1.474, 1.32]], [[2, -1.5], [3.5, -1.5]]],
        ['ratios equal: seen · unequal: not yet', 'ratios equal: seen · unequal: seen']),
    },
    'proof-idea': pick('par', 'gf'),
    'altitude-guess': pick('third', 'eq'),
    'your-turn': pick('i', 'n'),
    'card-explore': {
      right: drags('card-explore', [[[3, 1], [1.5, 1]], [[1.5, 1], [4.5, 1]]],
        ['near the candle: done · near the wall: not yet', 'near the candle: done · near the wall: done']),
    },
  },
};
