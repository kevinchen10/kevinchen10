// What a learner does in "Long-Run Outcomes in Perfect Competition", for lessons/shared/check.mjs: the taps on each guess beat
// (the opening question is held and judged in "resolve"), the drag of the yellow price line, and the stepper's two keys. World
// points of the farm panel: one world unit per $4 of price (y = P / 4), so $18 is 4.5, $14 is 3.5 and $10 is 2.5.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

const AX = [[0, 0], [10, 6]];               // the two panels with their axis names
const NONE = null;                          // a sketch, a card or a list: no panel
const BOXES = {
  'one-farm-supply': AX, 'industry-supply': AX, 'market-eq': AX, 'firm-profit': AX, 'entry-guess': AX, 'shift-guess': AX, 'stop-guess': AX,
  stepper: AX, 'lr-eq': AX, 'firm-shrinks': AX, 'back-to-hook': AX, 'demand-shift': AX, 'entry-again': AX, lrs: AX, resolve: AX, flatter: AX,
  'same-mc': AX, 'min-atc': AX, efficient: AX, 'your-turn-why': AX,
  'demand-up': NONE, 'hook-guess': NONE, 'run-lengths': NONE, 'hundred-guess': NONE, 'cost-slopes': NONE, grapes: NONE, 'your-turn': NONE, takeaway: NONE, teaser: NONE,
};

export default {
  figure: (id) => (id in BOXES ? BOXES[id] : null),
  act: {
    'hook-guess': pick('back', 'stays'),
    'hundred-guess': pick('q500', 'q1800'),
    'entry-guess': pick('enter', 'keep'),
    'shift-guess': pick('right', 'none'),
    'stop-guess': {
      right: (h) => h.drag([0, 4.5], [0, 3.5]),
      wrong: (h) => h.drag([0, 4.5], [0, 2.5]),
    },
    stepper: {
      right: async (h) => {
        await h.clickSel('[data-step="1"]');
        await h.page.waitForTimeout(2500);
        await h.clickSel('[data-step="1"]');
        await h.page.waitForTimeout(2500);
        if (await h.locked()) h.problem('stepper: Continue still locked after 167 and 250 farms');
      },
    },
    'your-turn': pick('same', 'lower'),
  },
};
