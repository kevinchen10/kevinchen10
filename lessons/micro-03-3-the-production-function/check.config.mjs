// What a learner does in "The Production Function", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held and
// judged at the end) and the three drags of the explore (world points on the marginal-product panel's workers axis: x = 1.25 times the
// number of workers, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only a table, a list or text). The flow and Malthus
// sketches are drawn in a 6 by 10 box on a narrow stage; this 10 by 6 box then covers its lower part, which is all the check needs.
const BOX = [[0, 0], [10, 6]];
const MACHINE = [[0, 0], [6.4, 5.4]];
const BOXES = {
  farm: BOX, 'hook-guess': BOX, inputs: BOX, 'fixed-variable': BOX, 'short-long': BOX,
  'tp-points': BOX, 'slope-guess': BOX, 'slope-is-mp': BOX, 'mp-curve': BOX, 'slope-explore': BOX, 'dim-name': BOX,
  'why-guess': BOX, 'acres-share': BOX, 'other-equal': BOX, 'land-guess': BOX, tp20: BOX, 'still-dim': BOX, malthus: BOX,
  'your-turn': MACHINE, resolve: BOX, teaser: BOX,
};

async function drags(h, steps, label) {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(steps[k][0], steps[k][1]);
    await h.page.waitForTimeout(400);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${label}: Continue opened after ${k + 1} of ${steps.length} drags`);
  }
  if (await h.locked()) h.problem(`${label}: Continue still locked after the drags`);
  if (!/spots: 3 of 3/.test(await h.screenText())) h.problem(`${label}: the counter should read 3 of 3`);
}

export default {
  figure: (id) => BOXES[id] || null,
  act: {
    'hook-guess': pick('less', 'double'),
    'mp-guess': pick('m11', 'm75'),
    'slope-guess': pick('flatter', 'steeper'),
    'slope-explore': {
      right: (h) => drags(h, [[[0.625, 0], [3.125, 0]], [[3.125, 0], [6.875, 0]], [[6.875, 0], [8.75, 0]]], 'slope-explore'),
    },
    'why-guess': pick('land', 'skill'),
    'land-guess': pick('up', 'same'),
    'your-turn': pick('m400', 'm700'),
  },
};
