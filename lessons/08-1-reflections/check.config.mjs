// What a learner does in "Reflections", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat,
// and the world box of each figure that the captions must not cover.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the core of each picture (world units), by beat
const WOOD = [[-10.6, -0.6], [10.6, 7.4]], PLANE = [[-4.6, -3], [4.6, 3]], CON = [[-3.4, -1.6], [3.4, 2.8]], TWO = [[-4.2, -1.4], [4.2, 2.4]];
const RAM = [[-3.2, -2.5], [3.2, 4]], CLOCK = [[-5.6, -2.6], [5.6, 2.6]];
const FIGURE = {
  woodcut: WOOD, windmill: WOOD, pairs: WOOD, mirror: WOOD, image: WOOD, segments: WOOD, 'perp-bisector': WOOD, resolve: WOOD,
  toward: PLANE, merge: PLANE, definition: PLANE, fold: PLANE,
  need: CON, idea: CON, 'arc-1': CON, 'arcs-2': CON, 'why-c': CON, 'c-is-p': CON, steps: CON,
  'two-points': TWO, 'drag-two': TWO, theorem: TWO, confess: TWO, 'proof-need': TWO, 'trick-idea': TWO, 'point-d': TWO, 'sas-need': TWO, 'mark-c': TWO,
  'sas-1': TWO, complements: TWO, 'sas-2': TWO,
  ram: RAM, 'ram-slide': RAM, clock: CLOCK, 'clock-why': CLOCK,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    // tap the night view at the twin, or where a slid copy would put it
    windmill: { right: (h) => h.tapWorld([7.2, 3.4]), wrong: (h) => h.tapWorld([3.8, 3.4]) },
    segments: pick('both', 'half'),
    toward: {
      right: async (h) => {
        await h.drag([-4, 0.6], [-1.5, 0.6]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('toward: Continue opened before P reached the mirror');
        await h.drag([-1.5, 0.6], [0, 0.6]);
        await h.page.waitForTimeout(300);
        if (await h.locked()) h.problem('toward: Continue still locked with P on the mirror');
      },
    },
    idea: pick('two', 'one'),
    'two-points': pick('equal', 'depends'),
    'drag-two': {
      right: async (h) => {
        const counter = async () => (await h.screenText()).match(/moved: (\d) of 2/)?.[1];
        await h.drag([-4, 2.2], [-2, 3]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '1') h.problem(`drag-two: the counter should read 1, it reads ${await counter()}`);
        if (!(await h.locked())) h.problem('drag-two: Continue opened after one drag');
        await h.drag([-2.4, -1.2], [3, -2]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '2') h.problem(`drag-two: the counter should read 2, it reads ${await counter()}`);
        if (await h.locked()) h.problem('drag-two: Continue still locked after both drags');
      },
    },
    ram: pick('always', 'depends'),
    'ram-slide': {
      right: async (h) => {
        await h.drag([0, 3.5], [0, 2.5]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('ram-slide: Continue opened after a short slide');
        await h.drag([0, 2.5], [0, 4.3]);
        await h.page.waitForTimeout(300);
        if (await h.locked()) h.problem('ram-slide: Continue still locked after a long slide');
      },
    },
    clock: pick('t1140', 't1240'),
  },
};
