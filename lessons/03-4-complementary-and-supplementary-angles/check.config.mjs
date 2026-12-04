// What a learner does in "Complementary and Supplementary Angles", for lessons/shared/check.mjs: the taps and drags on each guess beat.
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('./src/ramp.js');

const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const drags = (cards) => async (h) => { for (const [card, bin] of cards) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(600); } };

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    // the guess at the top of the ramp: 67 is right, 30 is far off (taps 2.2 out from C)
    wall: { right: (h) => h.tapWorld(R.guessPoint(67)), wrong: (h) => h.tapWorld(R.guessPoint(30)) },
    supplement: pick('d157', 'd67'),
    kinds: {
      right: drags([['c1', 'obtuse'], ['c2', 'acute'], ['c3', 'right']]),
      wrong: drags([['c1', 'acute'], ['c2', 'obtuse'], ['c3', 'obtuse']]),
    },
    chain: pick('equal', 'comp'),
    theorem5: pick('sub', 'subst'),
    three: pick('no', 'yes'),
    'your-turn': pick('d60', 'd90'),
  },
};
