// What a learner does in "Some Consequences of the Parallel Postulate", for lessons/shared/check.mjs: the taps on each guess beat
// and the drag on the explore beat. (chin-parallel is a narrated reveal: nothing to tap.)
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the boxes (world units) the captions must not cover: the core of each figure (the phone's view, which a laptop frames too)
const CITY = [[-3, -0.5], [3, 7.4]], WHOLE = [[-4, -4.4], [4, 4.4]], VERT = [[-3.4, -2], [3.4, 2]], CROSS = [[-3.4, -3], [3.4, 3.2]];
const CHIN = [[-1.4, -0.8], [6.6, 3.6]], COAST = [[-3.4, -2], [3.4, 2.5]];
const FIGURE = {
  eratosthenes: WHOLE, 'two-cities': CITY, 'noon-syene': CITY, 'noon-alex': CITY, 'parallel-rays': CITY, 'center-need': CITY, 'center-idea': CITY, 'transversal-t': CITY,
  'center-guess': CITY, confess: CITY, vertical: VERT, 'converse-trap': VERT,
  'setup-proof': CROSS, suppose: CROSS, 'l3-idea': CROSS, 'draw-l3': CROSS, 'l3-parallel': CROSS, 'which-rule': CROSS, conclude: CROSS, property: CROSS,
  'cor-setup': CROSS, 'alt-guess': CROSS, 'alt-name': CROSS, 'same-side-guess': CROSS, 'same-side-name': CROSS, 'turn-m': CROSS, 'perp-turn': CROSS, 'perp-property': CROSS,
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
    // slide the white dot where m crosses a from its start (x = 0.746) to x = −0.746, right above m's crossing with r: m upright
    'turn-m': {
      right: async (h) => {
        await h.drag([0.746, 1.6], [-0.746, 1.6]);
        const now = await h.page.locator('[data-slider="m"]').first().getAttribute('aria-valuenow');
        if (now !== '-0.7') h.problem(`the dot is at x = ${now} after the drag, not -0.7 (m upright)`);
        const t = await h.screenText();
        if (!/∡\s*4\s*=\s*90\s*[°∘]/.test(t.replace(/\s+/g, ' '))) h.problem('"∡4 = 90°" is not on screen with m upright');
      },
    },
    'your-turn': pick('x12', 'x23'),
    fraction: pick('f48', 'f36'),
  },
};
