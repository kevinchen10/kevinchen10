// What a learner taps and drags on each guess and explore beat, and the world box the captions must not cover.
const narrow = (h) => h.page.viewportSize().width < 700;
const opt = (id) => (h) => h.clickSel(`[data-opt="${id}"]`);
// four-turn: line CD turns about O; C starts at heading 70°, its tip 4.4 from O. Three places, the last one square to AB;
// after each the counter is checked, and Continue opens only after the third.
const at = (deg, r) => [r * Math.cos(deg * Math.PI / 180), r * Math.sin(deg * Math.PI / 180)];
const TURNS = [[70, 115, '∠AOC 65'], [115, 60, '∠AOC 120'], [60, 90, '∠AOC 90']];
const turns = async (h) => {
  for (let k = 0; k < TURNS.length; k++) {
    const [from, to, want] = TURNS[k];
    if (!(await h.locked())) h.problem(`Continue is open after only ${k} places`);
    await h.drag(at(from, 4.4), at(to, 3.6));
    await h.page.waitForTimeout(250);
    if (!(await h.screenText()).includes(`places ${k + 1} of 3`)) h.problem(`the counter does not say "places ${k + 1} of 3" (${want})`);
  }
  if (await h.locked()) h.problem('Continue is still locked after three places, one of them square');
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
    if (['cross-lines', 'four-why', 'four-linear', 'four-solve', 'four-vertical', 'four-turn', 'four-theorem', 'equal-right'].includes(id)) return FIGS['four-right'];
    if (['edges', 'gaps', 'crate', 'real', 'letters', 'slant', 'never-meet', 'one-plane', 'parallel', 'parallel-symbol', 'meet', 'perpendicular',
      'parallel-count', 'perp-edges', 'sorted', 'your-turn', 'which-plane', 'no-plane', 'one-plank', 'resolve'].includes(id)) return CUBE_BOX;
    return null;
  },
  act: {
    which: {
      right: (h) => h.tapWorld(narrow(h) ? [0, -6.6] : [7, 0]),
      wrong: (h) => h.tapWorld([0, 0]),
    },
    build: { right: opt('yes'), wrong: opt('no') },
    'four-right': { right: opt('n4'), wrong: opt('n1') },
    'four-turn': { right: turns },
    'parallel-count': { right: opt('n3'), wrong: opt('n1') },
    'your-turn': { right: opt('n4'), wrong: opt('n0') },
  },
};
