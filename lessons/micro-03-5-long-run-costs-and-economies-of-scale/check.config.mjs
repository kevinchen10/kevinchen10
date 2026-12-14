// What a learner does in "Long-Run Costs and Economies of Scale", for lessons/shared/check.mjs: the taps and drags on each guess
// beat (the opening question is held and judged at the end) and the three drags of the explore. World points: the two-kitchens
// axes read one world unit per case; the family axes put 12 cases across 10 world units (x = 10 Q / 12) and 20 dollars of
// cost per world unit above their break (y = (cost - 260) / 20), so A is (2.5, 1.45) and B (2.5, 4.45).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const tap = (right, wrong) => ({ right: (h) => h.tapWorld(right), wrong: (h) => h.tapWorld(wrong) });
const drag = (right, wrong) => ({ right: (h) => h.drag(right[0], right[1]), wrong: (h) => h.drag(wrong[0], wrong[1]) });

// The world box of the picture on stage in each beat (null where the stage holds only a card, a table or a list).
const KIT = [[0.4, 1.0], [9.6, 3.8]];       // the salsa kitchen
const AX = [[0, 0], [10, 6]];               // either graph, with its axis names
const CITY = [[0.3, 0.3], [9.8, 5.5]];
const DBL = [[0.3, 0.9], [9.7, 4.8]];
const ECO = [[0.3, 0.7], [9.7, 5.0]];
const OFF = [[0.7, 0.6], [9.3, 5.3]];
const CAR = [[0.5, 0.4], [9.0, 3.9]];
const CARDS = [[1.0, 1.6], [9.4, 5.3]];
const BOXES = {
  'salsa-offer': KIT, 'hook-guess': KIT, 'long-run': KIT, 'more-fc': KIT, 'less-vc': KIT, 'at3-guess': KIT, 'at9-guess': KIT, 'why-flip': KIT,
  'two-curves': AX, 'cross-drag': AX, 'best-of-two': AX, 'many-sizes': AX, family: AX, 'lowest-at-3': AX, lratc: AX, touch: AX, 'not-bottom': AX,
  'touch-explore': AX, 'b-tap': AX, 'b-to-a': AX, 'y-to-x': AX, surge: AX, 'econ-drag': AX, 'scale-names': AX, resolve: AX,
  'snow-guess': CITY, 'returns-guess': DBL, 'returns-names': null, 'why-economies': ECO, 'why-diseconomies': OFF,
  brakes: CAR, 'sunk-guess': CAR, 'sunk-name': null, 'your-turn': null, 'your-turn-why': null, takeaway: null, teaser: CARDS,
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
  figure: (id) => (id in BOXES ? BOXES[id] : null),
  act: {
    'hook-guess': pick('depends', 'yes'),
    'at3-guess': pick('k108', 'k216'),
    'at9-guess': pick('k216', 'k108'),
    'cross-drag': drag([[1, 0], [4.25, 0]], [[1, 0], [6, 0]]),
    'lowest-at-3': tap([2.5, 1.45], [2.5, 4.45]),
    'touch-explore': {
      right: (h) => drags(h, [[[3.333, 0], [5, 0]], [[5, 0], [7.5, 0]], [[7.5, 0], [2.5, 0]]], 'touch-explore', async () => {
        if (!/outputs: 3 of 3/.test(await h.screenText())) h.problem('touch-explore: the counter should read 3 of 3');
      }),
    },
    'b-tap': tap([2.5, 4.45], [2.5, 1.45]),
    'b-to-a': pick('smaller', 'keep'),
    'snow-guess': pick('plows', 'drivers'),
    'econ-drag': drag([[1.667, 0], [5, 0]], [[1.667, 0], [2.5, 0]]),
    'returns-guess': pick('falls', 'same'),
    'sunk-guess': pick('fix', 'replace'),
    'your-turn': pick('c2', 'c3'),
  },
};
