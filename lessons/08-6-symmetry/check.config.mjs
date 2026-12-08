// What a learner does in "Symmetry", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat, and
// the world box of each figure that the captions must not cover.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// sorting: each card is dealt in turn and dropped on a bin by a real drag
const sort = (bins) => async (h) => {
  for (const [card, bin] of bins) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(500); }
};
const RIGHT_SORT = [['M', 'vert'], ['U', 'vert'], ['E', 'horiz'], ['D', 'horiz'], ['N', 'turn'], ['S', 'turn']];

// the core of each picture (world units), by beat: the part shown on every screen size. The faces sit in a row on a
// laptop and in two rows on a phone: the core is the real face's middle, which both layouts show
const FACE = [[-1.6, 0.8], [1.6, 2.6]];
const ISO = [[-2.5, -1.5], [2.5, 1.8]], SEG = [[-2.5, -0.5], [2.5, 0.5]], EQ = [[-2.2, -1.27], [2.2, 2.54]];
const PAR = [[-3, -1.5], [3, 1.5]], PENT = [[-2.5, -2.1], [2.5, 2.6]], ABZ = [[-3.8, -1.2], [3.8, 1.2]], SORT = [[-2.6, -1.2], [2.6, 1.2]];
const KAL = [[-2.4, -2.4], [2.4, 2.4]], YT = [[-1.5, -1.2], [1.5, 1.4]], MAP = [[-5, -1.6], [5, 2.4]];
const FIGURE = {
  face: FACE, halves: FACE, composites: FACE, 'why-differ': FACE, coincide: FACE, definition: FACE, 'fold-test': FACE,
  isosceles: ISO, 'isosceles-why': ISO, 'isosceles-swap': ISO, 'isosceles-drag': ISO, segment: SEG, equilateral: EQ,
  parallelogram: PAR, 'center-guess': PAR, 'half-turn': PAR, 'rotation-symmetry': PAR, 'parallelogram-drag': PAR,
  'pentagon-turn': PENT, pentagon: PENT, letters: ABZ, 'letters-sort': SORT, kaleidoscope: KAL, 'kaleidoscope-lines': KAL,
  'kaleidoscope-why': KAL, 'your-turn': null, 'your-turn-why': YT, resolve: FACE, takeaway: null, teaser: MAP,
};

export default {
  figure: (id) => (id in FIGURE ? FIGURE[id] : null),
  act: {
    halves: pick('diff', 'same'),
    isosceles: { right: (h) => h.tapWorld([0, 0.6]), wrong: (h) => h.tapWorld([1.375, -1.005]) },
    'isosceles-drag': {
      right: async (h) => {
        const counter = async () => (await h.screenText()).match(/moved: (\d) of 2/)?.[1];
        await h.drag([0, 1.8], [0, 2.8]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '1') h.problem(`isosceles-drag: the counter should read 1, it reads ${await counter()}`);
        if (!(await h.locked())) h.problem('isosceles-drag: Continue opened after one drag');
        await h.drag([2.5, -1.5], [3.4, -1.5]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '2') h.problem(`isosceles-drag: the counter should read 2, it reads ${await counter()}`);
        if (await h.locked()) h.problem('isosceles-drag: Continue still locked after both drags');
        const t = await h.screenText();
        const m = t.match(/CA = (\d+\.\d+)\s+CB = (\d+\.\d+)/);
        if (!m || m[1] !== m[2]) h.problem(`isosceles-drag: the readouts should match, they read ${m && m[0]}`);
      },
    },
    segment: pick('two', 'one'),
    parallelogram: pick('none', 'diag'),
    'center-guess': { right: (h) => h.tapWorld([0, 0]), wrong: (h) => h.tapWorld([1.2, 0]) },
    'parallelogram-drag': {
      right: async (h) => {
        await h.drag([1.5, -1.5], [2.6, -1.2]);
        await h.page.waitForTimeout(300);
        if (!/moved: 1 of 1/.test(await h.screenText())) h.problem('parallelogram-drag: the counter should read 1 of 1');
        if (await h.locked()) h.problem('parallelogram-drag: Continue still locked after the drag');
      },
    },
    'pentagon-turn': pick('a72', 'a108'),
    'letters-sort': { right: sort(RIGHT_SORT), wrong: sort([['M', 'vert'], ['U', 'vert'], ['E', 'horiz'], ['D', 'horiz'], ['N', 'vert'], ['S', 'turn']]) },
    'kaleidoscope-lines': pick('three', 'six'),
    'your-turn': pick('equi', 'iso'),
  },
};
