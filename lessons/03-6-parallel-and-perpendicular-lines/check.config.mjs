// What a learner taps and drags on each guess beat, and the world box the captions must not cover.
const narrow = (h) => h.page.viewportSize().width < 700;
const opt = (id) => (h) => h.clickSel(`[data-opt="${id}"]`);
const deal = (bins) => async (h) => {
  const cards = ['c1', 'c2', 'c3', 'c4'];
  for (let i = 0; i < cards.length; i++) {
    await h.dragSel(`[data-card="${cards[i]}"]`, `[data-bin="${bins[i]}"]`);
    await h.page.waitForTimeout(700);
  }
};
const FIGS = {
  cube: [[-5.8, -3.2], [7.4, 4.4]],
  build: [[-3.6, -3.2], [4.8, 4.4]],
  'four-right': [[-4.6, -4.6], [4.6, 4.6]],
};
const CUBE_BOX = [[-3.6, -3.2], [4.8, 4.4]];
export default {
  figure: (id) => {
    if (id === 'quote' || id === 'teaser') return null;
    if (FIGS[id]) return FIGS[id];
    if (['cross-lines', 'four-theorem', 'equal-right'].includes(id)) return FIGS['four-right'];
    if (['edges', 'gaps', 'crate', 'real', 'letters', 'slant', 'never-meet', 'one-plane', 'parallel', 'parallel-symbol', 'meet', 'perpendicular',
      'parallel-count', 'confess', 'space', 'sorted', 'your-turn', 'no-plane', 'resolve'].includes(id)) return CUBE_BOX;
    return null;
  },
  act: {
    which: {
      right: (h) => h.tapWorld(narrow(h) ? [0, -6.6] : [7, 0]),
      wrong: (h) => h.tapWorld([0, 0]),
    },
    build: { right: opt('yes'), wrong: opt('no') },
    'four-right': { right: opt('n4'), wrong: opt('n1') },
    'parallel-count': { right: opt('n3'), wrong: opt('n1') },
    'plane-cards': { right: deal(['true', 'false', 'true', 'false']), wrong: deal(['true', 'true', 'true', 'true']) },
    'your-turn': { right: opt('n4'), wrong: opt('n0') },
  },
};
