// What a learner does in "Properties of Isometries", for lessons/shared/check.mjs: the taps and drags on each guess and
// explore beat, and the world box of each figure that the captions must not cover.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// sorting: each card is dealt in turn and dropped on a bin by a real drag
const sort = (bins) => async (h) => {
  for (const [card, bin] of bins) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(500); }
};
const KEY = [['len', 'kept'], ['straight', 'kept'], ['angle', 'kept'], ['reads', 'changed'], ['place', 'changed']];

// the core of each picture (world units), by beat
const LET = [[-2.2, -2.7], [6.5, 5.9]], LETR = [[-2.2, -3.55], [6.5, 5.9]], SQ = [[-4.5, -2.5], [5.5, 1.5]], LINE = [[-3.4, -2.2], [6.8, 3]], PF = [[-4, -2.4], [0, 2.4]];
const TRI = [[-4, -0.8], [4, 2.6]], ANG = [[-4.6, -1.4], [4.6, 1.6]], RUL = [[-4, -1.9], [4, 1.4]], YT = [[-3.6, -3.2], [3.6, 3.2]], SHOP = [[-9, -2.2], [5, 2]];
const FIGURE = {
  lettering: LET, 'kept-changed': LET, pairs: LET, transformation: LET, 'reflection-iso': LET, keeps: LET, resolve: LETR,
  square: SQ, stretch: SQ, isometry: SQ, 'line-guess': LINE, 'line-drag': LINE,
  goal: PF, idea: PF, suppose: PF, facts: PF, substitute: PF, contradiction: PF, 'middle-q': PF, 'sub-2': PF, 'cancel-2': PF, zero: PF, confess: PF, theorem2: PF,
  triangle: TRI, theorem4: TRI, 'angle-need': ANG, 'angle-idea': ANG, 'angle-do': ANG, theorem3: ANG,
  'ruler-need': RUL, 'ruler-idea': RUL, 'ruler-1': RUL, 'ruler-2': RUL, 'your-turn': YT, 'your-turn-why': YT, teaser: SHOP,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'kept-changed': { right: sort(KEY), wrong: sort([['len', 'changed'], ...KEY.slice(1)]) },
    stretch: pick('yes', 'no'),
    'line-guess': pick('between', 'not'),
    'line-drag': {
      right: async (h) => {
        const counter = async () => (await h.screenText()).match(/moved: (\d) of 2/)?.[1];
        await h.drag([-2, -2], [-1, -2]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '1') h.problem(`line-drag: the counter should read 1, it reads ${await counter()}`);
        if (!(await h.locked())) h.problem('line-drag: Continue opened after one drag');
        await h.drag([0.6, 3.4], [1.4, 3.6]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '2') h.problem(`line-drag: the counter should read 2, it reads ${await counter()}`);
        if (await h.locked()) h.problem('line-drag: Continue still locked after both drags');
      },
    },
    idea: pick('tri', 'betw'),
    triangle: pick('sss', 'cant'),
    'ruler-idea': pick('xb2', 'ab2'),
    'your-turn': pick('yes', 'no'),
  },
};
