// What a learner does in "The Side-Splitter Theorem", for lessons/shared/check.mjs: the taps on each guess beat and the drags
// on the explore beat (world points: the white dot at D from two fifths of the way down AB to a fifth, then to four fifths,
// then the dot at A sideways).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text).
const VALLEY = [[-7, -4.3], [7, 3.7]];
const PRISM = [[-11.5, -1], [9.2, 12.8]];
const DAM = [[-12.6, -1], [7, 11.5]];
const SWF = [[-3.6, -0.6], [3.6, 5]];
const ABC = [[-4.6, -2.2], [4.8, 5]];
const ABC_X = [[-4.6, -2.2], [4.8, 5.4]];
const ABC_B = [[-5.5, -2.2], [5.7, 5]];
const IDEA = [[-2.6, -0.7], [3.6, 3.5]];
const WNE = [[-3.8, -0.6], [5.8, 6.8]];
const WORLD = {
  johnstown: VALLEY, safe: PRISM, section: DAM, level: DAM, contact: DAM, numbers: DAM, 'ym-guess': DAM,
  simplest: SWF, midpoints: SWF, midsegment: SWF, pieces: SWF, 'midsegment-ratio': SWF,
  general: ABC_X, 'other-cuts': ABC_X, theorem: ABC_X, need: ABC, 'areas-might': IDEA, 'shared-altitude': IDEA, 'idea-guess': IDEA,
  'draw-be': ABC, 'ratio-1': ABC, 'draw-dc': ABC, 'ratio-2': ABC, 'bridge-need': ABC, 'bridge-guess': ABC_B, substitute: ABC, chain: ABC,
  'corollary-guess': ABC, corollary: ABC, wne: WNE, 'your-turn': WNE, 'your-turn-why': WNE,
  resolve: DAM, 'resolve-solve': DAM, 'guess-back': DAM,
};

export default {
  figure: (id) => WORLD[id] || null,
  act: {
    'ym-guess': pick('y200', 'y180'),
    'midsegment-ratio': pick('r1', 'r12'),
    // D near A, D near B, then A moved: Continue opens after the third, and not before
    'other-cuts': {
      right: async (h) => {
        const steps = [[[-2.08, 2.0], [-1.44, 3.2]], [[-1.44, 3.2], [-3.36, -0.4]], [[-0.8, 4.4], [1.6, 4.4]]];
        const left = ['D near B, move A', 'move A', 'all three done'];
        for (let k = 0; k < steps.length; k++) {
          await h.drag(...steps[k]);
          await h.page.waitForTimeout(400);
          const t = await h.screenText();
          if (!t.includes(left[k])) h.problem(`other-cuts: the counter should read "${left[k]}"`);
          if (k < 2 && !(await h.locked())) h.problem('other-cuts: Continue opened before all three tries');
        }
      },
    },
    'idea-guess': pick('ratio', 'same'),
    'bridge-guess': pick('equal', 'deb'),
    'corollary-guess': pick('yes', 'mid'),
    'your-turn': pick('n16', 'n9'),
  },
};
