// What a learner does in "Rotations", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat,
// and the world box of each figure that the captions must not cover.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the core of each picture (world units), by beat
const TORT = [[-2, -3.4], [2, 3.4]], TRI = [[-1.6, -2.9], [5, 5.7]], CIRC = [[-5.6, -5.6], [5.6, 5.6]];
const DRAG = [[-4, -3.4], [5.2, 5.8]], WHY = [[-1.6, -1.2], [4.7, 4.5]], ORDER = [[-5, -3.5], [5, 5.7]];
const YT = [[-3.6, -2.9], [3.6, 2.9]], TEASE = [[-1.8, -3.3], [7.4, 3.3]];
const FIGURE = {
  tortoises: TORT, 'which-move': TORT, pinned: TORT, 'pin-guess': TORT, pin: TORT, 'turn-tracing': TORT, 'rotation-image': TORT,
  crossing: TORT, 'two-folds': TORT, definition: TORT, resolve: TORT,
  triangles: TRI, 'same-angle': TRI, 'center-magnitude': TRI, circles: CIRC, 'guess-angle': TRI, 'turn-mirror': DRAG,
  'why-need': WHY, 'why-idea': WHY, halves: WHY, 'halves-2': WHY, sum: WHY, swap: WHY, double: WHY, 'two-x': WHY,
  isometry: TRI, order: ORDER, 'your-turn': YT, 'your-turn-why': YT, teaser: TEASE,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'which-move': pick('turn', 'fold'),
    // tap halfway between the tortoises, or the top tortoise's own middle
    'pin-guess': { right: (h) => h.tapWorld([0, 0]), wrong: (h) => h.tapWorld([0, 2.4]) },
    'turn-tracing': {
      right: async (h) => {
        await h.drag([1.888, 2.331], [-2.298, 1.928]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('turn-tracing: Continue opened after a turn of only 89°');
        if (!/89[°∘]/.test((await h.screenText()).replace(/\s+/g, ''))) h.problem('turn-tracing: the pink arc should read 89° after the first drag');
        await h.drag([-2.298, 1.928], [-1.888, -2.331]);
        await h.page.waitForTimeout(300);
        if (await h.locked()) h.problem('turn-tracing: Continue still locked with the tracing on the bottom tortoise');
      },
    },
    crossing: pick('turn', 'slide'),
    'guess-angle': pick('a120', 'a60'),
    'turn-mirror': {
      right: async (h) => {
        const counter = async () => (await h.screenText()).match(/moved: (\d) of 2/)?.[1];
        await h.drag([2.5, 4.33], [3.83, 3.214]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '1') h.problem(`turn-mirror: the counter should read 1, it reads ${await counter()}`);
        if (!(await h.locked())) h.problem('turn-mirror: Continue opened after one drag');
        const t = await h.screenText();
        if (!/x = 40°/.test(t) || !/∡APG = 80°/.test(t)) h.problem('turn-mirror: with ℓ₂ at 40° the readouts should say x = 40° and ∡APG = 80°');
        await h.drag([4.5, -1], [3.5, -1.5]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '2') h.problem(`turn-mirror: the counter should read 2, it reads ${await counter()}`);
        if (await h.locked()) h.problem('turn-mirror: Continue still locked after both drags');
        if (!/∡APG = 80°/.test(await h.screenText())) h.problem('turn-mirror: moving the triangle should keep ∡APG = 80°');
      },
    },
    'your-turn': pick('a180', 'a90'),
  },
};
