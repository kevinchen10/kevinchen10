// What a learner does in "Some Consequences of the Parallel Postulate", for lessons/shared/check.mjs: the taps on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the boxes (world units) the captions must not cover: the core of each figure (the phone's view, which a laptop frames too)
const CITY = [[-3, -0.5], [3, 7.4]], WHOLE = [[-4, -4.4], [4, 4.4]], VERT = [[-3.4, -2], [3.4, 2]], CROSS = [[-3.4, -3], [3.4, 3.2]];
const CHIN = [[-1.4, -0.8], [6.6, 3.6]], COAST = [[-3.4, -2], [3.4, 2.5]];
const FIGURE = {
  eratosthenes: WHOLE, 'two-cities': CITY, 'noon-syene': CITY, 'noon-alex': CITY, 'parallel-rays': CITY, 'transversal-t': CITY,
  'center-guess': CITY, confess: CITY, vertical: VERT, 'converse-trap': VERT,
  'setup-proof': CROSS, suppose: CROSS, 'draw-l3': CROSS, 'l3-parallel': CROSS, 'which-rule': CROSS, conclude: CROSS, property: CROSS,
  'cor-setup': CROSS, 'alt-guess': CROSS, 'alt-name': CROSS, 'same-side-guess': CROSS, 'same-side-name': CROSS, 'perp-turn': CROSS, 'perp-property': CROSS,
  'chin-setup': CHIN, 'chin-x': CHIN, 'your-turn': CHIN, 'chin-angles': CHIN,
  'to-scale': WHOLE, fraction: WHOLE, resolve: [[-4, -5.4], [4, 4.4]], teaser: COAST,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'center-guess': pick('d7', 'd172'),
    'converse-trap': pick('false', 'true'),
    'which-rule': pick('pp', 'prot'),
    'alt-guess': pick('vert', 'lp'),
    'same-side-guess': pick('supp', 'eq'),
    'your-turn': pick('x12', 'x23'),
    'chin-parallel': pick('no', 'yes'),
    fraction: pick('f48', 'f36'),
  },
};
