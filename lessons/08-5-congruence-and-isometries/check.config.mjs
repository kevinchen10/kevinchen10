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
const TRI = [[-5.6, -3.6], [5, 1.8]], FEW = [[-5.6, -5], [4.1, 1.8]], ANG = [[-4.5, -1.2], [3.2, 3.6]], YT = [[-5.5, -0.8], [5, 0.8]];
const FACE = [[-2.6, -3], [2.6, 3.2]];
const FIGURE = {
  horses: CARD_A, riders: CARD_A, 'which-move': CARD_A, 'half-turn': CARD_A, confess: CARD_A, definition: CARD_A, 'why-definition': CARD_A,
  kinds: KINDS, 'name-moves': PENT, 'a-to-d': PENT, composites: PENT,
  triangles: TRI, need: TRI, idea: TRI, first: TRI, second: TRI, 'd-stays': TRI, 'on-mirror': TRI, third: TRI, composite: TRI,
  fewer: FEW, 'move-def': TRI, angles: ANG, 'your-turn': YT, 'your-turn-why': YT, 'your-turn-why-2': YT, resolve: CARD_A, teaser: FACE,
};

// the explore: D to (2.6, −3.2), then F turned 25° about the new D
const D1 = [2.6, -3.2];
const F1 = FIG.add(FIG.TRI.F, FIG.sub(D1, FIG.TRI.D));
const F2 = FIG.polar(D1, FIG.dist(FIG.TRI.D, FIG.TRI.F), FIG.heading(FIG.TRI.D, FIG.TRI.F) + 25);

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
        await h.drag(FIG.TRI.D, D1);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '1') h.problem(`move-def: the counter should read 1, it reads ${await counter()}`);
        if (!(await h.locked())) h.problem('move-def: Continue opened after one drag');
        await h.drag(F1, F2);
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
