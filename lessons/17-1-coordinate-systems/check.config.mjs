// What a learner does in "Coordinate Systems", for lessons/shared/check.mjs: the taps on each guess beat, the tap on the grid for
// B, and the drags of the two explores (world points are plane coordinates, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text).
const MAP = [[-6, -5], [6, 5]];
const PLANE = [[-6, -6], [6, 6]];
const TEASE = [[-3, 0], [18.6, 12.6]];
const LINE = [[-6, -0.8], [6, 4.4]]; // the number line with the faint spot (the view closes in on it)
const LINE_DIM = [[-6, -1.8], [6, 4.4]]; // the same, with the gray words under the line
// spot-above: the map fades away, leaving the line and the spot above it
const LINE_BEATS = { 'line-dist': LINE, abs: LINE, 'abs-step': LINE, 'one-dim': LINE_DIM, 'spot-above': LINE };
const MAP_BEATS = ['map', 'how-many', 'ruler', 'enough', 'slide-spot', 'need-second'];

async function drags(h, steps, label) {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(steps[k][0], steps[k][1]);
    await h.page.waitForTimeout(400);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${label}: Continue opened after ${k + 1} of ${steps.length} drags`);
  }
  if (await h.locked()) h.problem(`${label}: Continue still locked after the drags`);
}

export default {
  figure: (id) => (id === 'takeaway' || id === 'quote' ? null : id === 'teaser' ? TEASE : LINE_BEATS[id] || (MAP_BEATS.includes(id) ? MAP : PLANE)),
  act: {
    'how-many': pick('n2', 'n1'),
    'line-dist': pick('d5', 'd1'),
    enough: pick('no', 'yes'),
    'slide-spot': {
      right: async (h) => {
        await drags(h, [[[3, 4], [3, 1]], [[3, 1], [3, -3]], [[3, -3], [3, 2.5]]], 'slide-spot');
        if (!/heights: 3 of 3\s+● one below the line/.test(await h.screenText())) h.problem('slide-spot: the counter should read 3 of 3 with one below');
      },
    },
    'need-second': pick('perp', 'same'),
    'drop-y': pick('y4', 'y3'),
    order: pick('diff', 'same'),
    'plot-b': { right: (h) => h.tapWorld([-5, 2]), wrong: (h) => h.tapWorld([2, -5]) },
    'which-quadrant': pick('q2', 'q1'),
    signs: {
      right: async (h) => {
        await drags(h, [[[2, 3], [-3, 4]], [[-3, 4], [-3, -2]], [[-3, -2], [2, -3]], [[2, -3], [4, 1]]], 'signs');
        if (!/quadrants: 4 of 4/.test(await h.screenText())) h.problem('signs: the counter should read 4 of 4');
      },
    },
    'your-turn': pick('xaxis', 'yaxis'),
  },
};
