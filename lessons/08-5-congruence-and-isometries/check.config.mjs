// What a learner does in "Congruence and Isometries", for lessons/shared/check.mjs: the taps and drags on each guess and
// explore beat, and the world box of each figure that the captions must not cover.
import { createRequire } from 'node:module';
const FIG = createRequire(import.meta.url)('./src/figures.js');

const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// sorting: each card is dealt in turn and dropped on a bin by a real drag
const sort = (bins) => async (h) => {
  for (const [card, bin] of bins) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(500); }
};

// the core of each picture (world units), by beat: the part shown on every screen size
const CARD_A = [[-4.5, -4.2], [4.5, 4.2]], PENT = [[-10.8, -1], [-1.6, 1.1]], KINDS = [[-2.2, -1], [1.2, 1]];
// the triangles (and the quadrilaterals) sit side by side on a laptop and stacked on a phone: the core is the middle part
// that both layouts fill
const TRI = [[-2.2, -3.6], [1.4, 1.6]], QUAD = [[-3.6, 1.6], [2.4, 6]], ANG = [[-4.5, -1.2], [3.2, 3.6]], YT = [[-5.5, -0.8], [5, 0.8]];
const FACE = [[-2.6, -3], [2.6, 3.2]];
const FIGURE = {
  horses: CARD_A, riders: CARD_A, 'which-move': CARD_A, 'half-turn': CARD_A, confess: CARD_A, definition: CARD_A, 'why-definition': CARD_A,
  kinds: KINDS, 'name-moves': PENT, 'a-to-d': PENT, composites: PENT,
  triangles: TRI, need: TRI, idea: TRI, first: TRI, second: TRI, 'd-stays': TRI, 'on-mirror': TRI, third: TRI, composite: TRI,
  'move-def': TRI, fewer: QUAD, 'fewer-2': QUAD, center: QUAD, angles: ANG, 'your-turn': YT, 'your-turn-why': YT, 'your-turn-why-2': YT, resolve: CARD_A, teaser: FACE,
};

// the explore: D slid (to (2.6, −3.2) on a laptop, 0.6 left and 0.4 up on a phone), then F turned 25° about the new D
const dragPlan = (T, D1) => ({
  D: T.D, D1, F1: FIG.add(T.F, FIG.sub(D1, T.D)), F2: FIG.polar(D1, FIG.dist(T.D, T.F), FIG.heading(T.D, T.F) + 25),
});
const PLAN = { wide: dragPlan(FIG.TRI, [2.6, -3.2]), narrow: dragPlan(FIG.TRI.narrow, FIG.add(FIG.TRI.narrow.D, [-0.6, 0.4])) };

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'which-move': pick('turn', 'slide'),
    'name-moves': { right: sort([['ab', 'refl'], ['bc', 'trans'], ['cd', 'rot']]), wrong: sort([['ab', 'trans'], ['bc', 'refl'], ['cd', 'rot']]) },
    'a-to-d': pick('yes', 'no'),
    idea: pick('pb', 'ad'),
    'move-def': {
      right: async (h) => {
        const counter = async () => (await h.screenText()).match(/moved: (\d) of 2/)?.[1];
        const P = (await h.page.evaluate(() => window.scene.size.w < 700)) ? PLAN.narrow : PLAN.wide;
        await h.drag(P.D, P.D1);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '1') h.problem(`move-def: the counter should read 1, it reads ${await counter()}`);
        if (!(await h.locked())) h.problem('move-def: Continue opened after one drag');
        await h.drag(P.F1, P.F2);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '2') h.problem(`move-def: the counter should read 2, it reads ${await counter()}`);
        if (await h.locked()) h.problem('move-def: Continue still locked after both drags');
        if (!/mirrors used: 3/.test(await h.screenText())) h.problem('move-def: the readout should say mirrors used: 3');
      },
    },
    angles: pick('yes', 'no'),
    'your-turn': { right: sort([['pts', 't'], ['segs', 'f'], ['lines', 't']]), wrong: sort([['pts', 't'], ['segs', 't'], ['lines', 't']]) },
  },
};
