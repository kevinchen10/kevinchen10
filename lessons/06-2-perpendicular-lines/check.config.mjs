// What a learner does in "Perpendicular Lines", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
const polar = (r, deg) => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];

// the boxes (world units) the captions must not cover: the core of each figure
const TOWER = [[-1, -0.1], [1, 4.6]], FAN = [[-2.3, 0], [2.3, 4.4]], WHEEL = [[-1.3, -2.8], [1.3, 2.8]];
const OFF = [[-3, -0.1], [3, 3.2]], PROOF = [[-3.2, -3.1], [4, 3.1]], ON = [[-3, -0.2], [3, 2.8]], OFFC = [[-2, -2.1], [3, 2.8]];
const YT = [[-4, -1.6], [4.2, 2.6]];
const FIGURE = {
  tower: TOWER, rope: TOWER, 'ground-line': FAN, positions: FAN, 'perp-word': FAN, 'how-many': FAN, 'turn-tower': FAN, protractor: FAN, 'why-one': FAN, 'theorem-on': FAN,
  wheel: WHEEL, spokes: WHEEL, 'off-line': OFF, 'off-guess': OFF, 'slide-foot': OFF, 'two-halves': OFF,
  aim: PROOF, idea: PROOF, mirror: PROOF, 'line-ap': PROOF, 'copy-angle': PROOF, 'copy-length': PROOF, 'draw-pq': PROOF, 'two-triangles': PROOF, sas: PROOF, 'equal-at-d': PROOF, 'right-at-d': PROOF,
  'suppose-two': PROOF, 'no-more': PROOF, 'contradiction-p': PROOF, 'theorem-off': PROOF,
  tools: ON, 'con-idea': ON, 'on-arc1': ON, 'on-arc2': ON, 'on-why': ON, 'off-arc1': OFFC, 'off-arc2': OFFC, 'your-turn': YT, resolve: FAN, teaser: OFF,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'how-many': pick('one', 'many'),
    // drag the white handle at the top of the tower (95 degrees) round to upright
    'turn-tower': {
      right: async (h) => {
        await h.drag(polar(4.4, 95), polar(4.4, 90));
        const now = await h.page.locator('[data-ray="tw"]').first().getAttribute('aria-valuenow');
        if (now !== '90') h.problem(`the tower reads ${now} after the drag, not 90`);
        if (!/90\s*[°∘]/.test(await h.screenText())) h.problem('"90°" is not on screen after the drag');
      },
    },
    spokes: pick('inf', 'eight'),
    'off-guess': pick('one', 'two'),
    // slide F from its start (x = -3) to right under P (x = 0.6)
    'slide-foot': {
      right: async (h) => {
        await h.drag([-3, 0], [0.6, 0]);
        const now = await h.page.locator('[data-slider="F"]').first().getAttribute('aria-valuenow');
        if (now !== '0.6') h.problem(`F is at x = ${now} after the drag, not 0.6`);
      },
    },
    sas: pick('sas', 'asa'),
    'no-more': pick('par', 'perp'),
    'on-why': pick('eq', 'look'),
    'your-turn': pick('par', 'perp'),
  },
};
