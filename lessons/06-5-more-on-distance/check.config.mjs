// What a learner does in "More on Distance", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the boxes (world units) the captions must not cover: the core of each figure (the phone's view, which a laptop frames too)
const COAST = [[-2.5, -1.2], [4.2, 4.0]], SHORE = [[-2.4, -0.4], [4.2, 3.9]], TRI = [[-0.3, -0.4], [4.4, 3.4]], ISLAND = [[0, 0], [12, 10.4]];
const COR = [[-0.5, -0.5], [4.5, 3.4]], PAR = [[-3.2, -0.4], [3.2, 2.9]], MN = [[-3.2, -3.3], [3.2, 2.4]], MARK = [[-2, -0.2], [2, 1.8]];
const FIGURE = {
  ship: COAST, 'ship-s': COAST, 'how-far': COAST, 'shortest-idea': COAST, 'shortest-shore': COAST, 'straight-shore': SHORE, 'shortest-guess': SHORE, 'slide-explore': SHORE,
  'name-perp': SHORE, 'triangle-sab': SHORE, 'exterior-name': SHORE, 'remote-b': SHORE, 'exterior-b': SHORE, 'longer-side': SHORE,
  shortest: SHORE, 'shortest-thm': SHORE, 'proof-table': TRI, 'definition-point': SHORE, confess: ISLAND, 'cor-figure': COR, 'which-segment': COR, 'cor-others': COR,
  'two-lines': PAR, 'slide-gap': PAR, 'why-gap': PAR, 'ab-cd-parallel': PAR, 'alt-pairs': PAR, 'alt-lines': PAR, asa: PAR, 'equal-sides': PAR, 'equal-perps': PAR, 'definition-lines': PAR,
  'mn-setup': MN, 'mn-relation': MN, 'your-turn': MN, resolve: COAST, 'limit-line': COAST, teaser: MARK,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    // tap line ℓ straight under S (A), or 2.8 units to its left
    'shortest-guess': { right: (h) => h.tapWorld([0.8, 0]), wrong: (h) => h.tapWorld([-2, 0]) },
    // drag B from (4, 0) onto A, then away to x = -2
    'slide-explore': {
      right: async (h) => {
        await h.drag([4, 0], [0.8, 0]);
        let now = await h.page.locator('[data-slider="B"]').first().getAttribute('aria-valuenow');
        if (now !== '0.8') h.problem(`B is at x = ${now} after the first drag, not 0.8`);
        if (!(await h.locked())) h.problem('Continue unlocked before B left A again');
        await h.drag([0.8, 0], [-2, 0]);
        now = await h.page.locator('[data-slider="B"]').first().getAttribute('aria-valuenow');
        if (now !== '-2') h.problem(`B is at x = ${now} after the second drag, not -2`);
        if (!/4\.1/.test(await h.screenText())) h.problem('SB does not read 4.1… with B at x = -2');
      },
    },
    'exterior-b': pick('gt', 'eq'),
    'longer-side': pick('sb', 'sa'),
    // tap the middle of ON, or a point of OR
    'which-segment': { right: (h) => h.tapWorld([0.72, 0.96]), wrong: (h) => h.tapWorld([2.6, 0]) },
    // slide the gold segment 4.2 units along ℓ₁
    'slide-gap': {
      right: async (h) => {
        await h.drag([-2, 2.5], [2.2, 2.5]);
        const now = await h.page.locator('[data-slider="gap"]').first().getAttribute('aria-valuenow');
        if (now !== '2.2') h.problem(`the segment is at x = ${now} after the drag, not 2.2`);
        if (!/2\.5/.test(await h.screenText())) h.problem('"2.5" is not on screen after the drag');
      },
    },
    asa: pick('asa', 'sas'),
    'mn-relation': pick('par', 'meet'),
    'your-turn': pick('c5', 'c1'),
  },
};
