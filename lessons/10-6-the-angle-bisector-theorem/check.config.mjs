// What a learner does in "The Angle Bisector Theorem", for lessons/shared/check.mjs: the taps on each guess beat and the three
// drags of the nose B in the explore (model points; a phone turns the plane a quarter turn, (x, y) -> (y, -x), so the drags are
// turned the same way there). The third drag ends where AB = BC, so both ratios read 1.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). check.mjs gives figure() no viewport,
// and a phone turns the plane figures, so each box is the part both layouts share.
const CONTEST = [[-7, -4], [7, 4]];
const SYM = [[-4, -4], [4, 4]];
const PLANE = [[-4, -3.8], [3.6, 3.6]];
const AON = [[-0.6, -0.6], [6.6, 7.4]];
const OER = [[-0.6, -0.6], [9.6, 6.3]];
const TEASER = [[-3.4, -3.4], [3.4, 3.6]];
const WORLD = {
  contest: CONTEST, symmetric: SYM, lopsided: PLANE, flat: PLANE, 'edges-guess': PLANE, bisects: PLANE, 'drag-apex': PLANE, theorem: PLANE, name: PLANE,
  'similar-try': PLANE, 'need-parallel': PLANE, idea: PLANE, extend: PLANE, split: PLANE, 'isosceles-guess': PLANE, corr: PLANE, alt: PLANE,
  'angles-chain': PLANE, 'iso-sides': PLANE, substitute: PLANE,
  aon: AON, 'aon-guess': AON, 'aon-second': AON, 'aon-parts': AON,
  'your-turn': OER, 'your-turn-why': OER, 'oer-kind': OER,
  resolve: PLANE, midpoint: SYM, takeaway: null, teaser: TEASER,
};

const STEPS = [[[-4, 0], [-6, 1]], [[-6, 1], [-2, -1.5]], [[-2, -1.5], [-4, -1.183]]];
const turn = (p, narrow) => (narrow ? [p[1], -p[0]] : p);

export default {
  figure: (id) => (id in WORLD ? WORLD[id] : null),
  act: {
    'edges-guess': pick('r78', 'equal'),
    'drag-apex': {
      right: async (h) => {
        const narrow = await h.page.evaluate(() => window.scene.size.w < 700);
        for (let k = 0; k < STEPS.length; k++) {
          await h.drag(turn(STEPS[k][0], narrow), turn(STEPS[k][1], narrow));
          await h.page.waitForTimeout(400);
          const t = await h.screenText();
          if (!t.includes(`tries: ${k + 1} of 3`)) h.problem(`drag-apex: the counter should read "tries: ${k + 1} of 3"`);
          if (k < STEPS.length - 1 && !(await h.locked())) h.problem('drag-apex: Continue opened before the third try');
        }
      },
    },
    'similar-try': pick('no', 'aa'),
    'isosceles-guess': pick('iso', 'equi'),
    'aon-guess': pick('a40', 'a225'),
    'your-turn': pick('r30', 'r45'),
  },
};
