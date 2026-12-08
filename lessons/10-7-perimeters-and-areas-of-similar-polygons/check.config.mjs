// What a learner does in "Perimeters and Areas of Similar Polygons", for lessons/shared/check.mjs: the taps on each guess beat and
// the three drags of the explore (B to k = 2, F to reshape, B to k = 3; world points, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). check.mjs gives figure() no viewport,
// and a phone stacks the side-by-side figures, so each box is a part both layouts share.
const DIAMONDS = [[-4, -1.5], [4, 1.5]];
const SQUARES = [[0, 0], [6, 3]];
const GROW = [[0, 0], [6, 1.2]];
const PROOF = [[-2.4, -1.5], [2.4, 3.6]];
const PENT = [[0.6, 0], [3, 2.6]];
const TRAP = [[-1.5, -2], [7.6, 2.5]];
const RECT = [[0, -1], [2, 0]];                    // LING: HURD moves above it on a phone
const TRI = [[-2.6, -3.4], [4.6, 4.9]];
const TEASE = [[0, 0], [4, 3]];
const WORLD = {
  diamonds: DIAMONDS, run: DIAMONDS, 'ratio-sides': DIAMONDS, 'squares-similar': DIAMONDS, 'area-guess': DIAMONDS,
  simplest: SQUARES, 'scale-setup': GROW, 'scale-explore': GROW, 'perimeter-theorem': GROW,
  'perim-setup': PROOF, 'perim-times': PROOF, 'perim-add': PROOF, 'perim-factor': PROOF, 'perim-sub': PROOF, 'area-theorem': PROOF,
  'area-need': PROOF, 'area-idea': PROOF, 'area-divide': PROOF, 'area-cancel': PROOF, 'area-swap': PROOF, 'area-sq': PROOF,
  confess: PENT, trap: TRAP, 'trap-perim': TRAP, 'your-turn': TRAP, 'your-turn-why': TRAP, 'your-turn-up': TRAP,
  'double-area': RECT, 'pythagoras-guess': TRI, 'pythagoras-why': TRI, resolve: DIAMONDS, 'resolve-square': DIAMONDS,
  takeaway: null, teaser: TEASE,
};

export default {
  figure: (id) => (id in WORLD ? WORLD[id] : null),
  act: {
    'area-guess': pick('a225', 'a15'),
    'scale-explore': {
      right: async (h) => {
        const steps = [[[3, 0], [4, 0]], [[0.6, 1.2], [1.4, 1.0]], [[4, 0], [6, 0]]];
        for (let k = 0; k < steps.length; k++) {
          await h.drag(steps[k][0], steps[k][1]);
          await h.page.waitForTimeout(400);
          if (k < steps.length - 1 && !(await h.locked())) h.problem('scale-explore: Continue opened before all three tasks');
        }
        const t = await h.screenText();
        if (!/● k = 2 or 3\s+● one more k\s+● reshape/.test(t)) h.problem('scale-explore: the checklist should be full');
      },
    },
    'area-idea': pick('same', 'eq'),
    'your-turn': pick('a675', 'a270'),
    'double-area': pick('sr2', 's2'),
    'pythagoras-guess': pick('yes', 'sq'),
  },
};
