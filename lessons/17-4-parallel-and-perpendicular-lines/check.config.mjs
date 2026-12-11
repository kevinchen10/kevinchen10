// What a learner does in "Parallel and Perpendicular Lines", for lessons/shared/check.mjs: the taps on each guess beat and the
// drags of the two explores (world points are plane coordinates, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). Where a phone frames less than a
// laptop, the box is the part both show.
const RUN = [[-5, -4.8], [14.6, 17]];
const PAR = [[-6.6, -5.6], [6.6, 5.6]];
const PROOF = [[-5.6, -1.2], [5, 5.2]];
const PERP = [[-6.6, -6.6], [6.6, 6.6]];
const PP = [[-5.6, -1.6], [3.6, 7.6]];
const YS = [[-2.6, -5.6], [19.6, 6.6]];
const YT = [[-2.6, -28.6], [19.6, 6.6]];
const BOXES = {
  runner: RUN, grid: RUN, 'ab-cd': RUN, 'cd-de': RUN, puzzle: RUN, resolve: RUN,
  direction: PAR, 'par-explore': PAR,
  'need-par': PROOF, 'idea-par': PROOF, triangles: PROOF, corr: PROOF, 'asa-guess': PROOF, divide: PROOF, 'm-equal': PROOF, 'card-par': PROOF,
  'perp-explore': PERP, 'product-guess': PERP,
  'need-perp': PP, 'idea-perp': PP, cut: PP, altitude: PP, 'which-result': PP, 'mean-eq': PP, 'read-m1': PP, 'read-m2': PP, m1: PP, 'm2-solve': PP, 'm2-flip': PP, 'sub-m2': PP, product: PP, 'card-perp': PP,
  nonvertical: [[-5, -3.5], [5, 3.5]],
  'your-turn': YS, 'your-turn-why': YT,
  teaser: [[-4, -4], [58, 49]],
};

async function drags(h, steps, label, after) {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(steps[k][0], steps[k][1]);
    await h.page.waitForTimeout(400);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${label}: Continue opened after ${k + 1} of ${steps.length} drags`);
  }
  if (await h.locked()) h.problem(`${label}: Continue still locked after the drags`);
  if (after) await after();
}

export default {
  figure: (id) => BOXES[id] || null,
  act: {
    'ab-cd': pick('both', 'flip'),
    'cd-de': pick('m54', 'm45'),
    // the dot starts at 40° on the circle of radius 3 about (−2, 1); the drags go to 80°, −30° and 10°
    'par-explore': {
      right: (h) => drags(h, [[[0.298, 2.928], [-1.479, 3.954]], [[-1.479, 3.954], [0.598, -0.5]], [[0.598, -0.5], [0.954, 1.521]]], 'par-explore', async () => {
        if (!/positions tried: 3 of 3\s+● one going downhill/.test(await h.screenText())) h.problem('par-explore: the counter should read 3 of 3 with the downhill mark filled');
      }),
    },
    'idea-par': pick('tri', 'meet'),
    'asa-guess': pick('asa', 'sim'),
    'perp-explore': {
      right: (h) => drags(h, [[[5, 4], [2, 1]], [[2, 1], [3, -2]], [[3, -2], [1, 3]]], 'perp-explore', async () => {
        if (!/different slopes tried: 3 of 3/.test(await h.screenText())) h.problem('perp-explore: the counter should read 3 of 3');
      }),
    },
    'product-guess': pick('m1', 'p1'),
    'which-result': pick('alt', 'pyth'),
    'your-turn': pick('m27', 'p23'),
  },
};
