// What a learner does in "The Circumference and Area of a Circle", for lessons/shared/check.mjs: the taps and slides on each
// guess and explore beat, and the world box of each figure that the captions must not cover.
import { createRequire } from 'node:module';

const FIG = createRequire(import.meta.url)('./src/figures.js');
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the orbit and the polygons are laid out differently on a phone, so the first guess notes the width
let narrow = false;
const noteWidth = (fn) => async (h) => { narrow = await h.page.evaluate(() => window.scene.size.w < 700); return fn(h); };
const OL = () => (narrow ? FIG.ORBIT.narrow : FIG.ORBIT.wide);
const box = (b) => [[b[0], b[1]], [b[2], b[3]]];
const mile = (v) => (h) => h.tapWorld(FIG.ORBIT.x(OL(), v));
const ORBIT = ['orbit'], LINE = ['orbit-q', 'resolve'];
const POLY = ['polygons', 'perimeters-q', 'circ-def', 'area-polys', 'area-def'];
const CIRCLE = ['need', 'idea', 'recall', 'table', 'pi-limit', 'c-2pir', 'c-theorem', 'c-over-2r', 'c-over-d', 'every-circle',
  'area-recall', 'area-q', 'pir2', 'area-theorem'];
const FIXED = { pool: FIG.POOL.fig.box, 'pool-q': FIG.POOL.fig.box, 'radius-3': FIG.R3.box, 'radius-3-area': FIG.R3.box, teaser: FIG.PIZZA.box };
const NSTOPS = [6, 12, 24, 100, 1000, 10000];

export default {
  figure: (id) => {
    if (ORBIT.includes(id)) return box(OL().box);
    if (LINE.includes(id)) return box(OL().boxLine);
    if (POLY.includes(id)) return box(narrow ? FIG.POLYS.narrow.box : FIG.POLYS.wide.box);
    if (CIRCLE.includes(id)) return box(FIG.TC.box);
    if (id in FIXED) return box(FIXED[id]);
    if (id === 'your-turn-why') return box(narrow ? FIG.YTFIG.narrow.box : FIG.YTFIG.wide.box);
    return null;
  },
  act: {
    'orbit-q': { right: noteWidth(mile(580)), wrong: noteWidth(mile(186)) },
    idea: pick('polys', 'string'),
    'perimeters-q': pick('around', 'none'),
    table: {
      right: async (h) => {
        if (!(await h.locked())) h.problem('table: Continue is open before the slide');
        for (const [k, v] of NSTOPS.entries()) {
          await h.clickSel(`[data-stop="${v}"]`);
          await h.page.waitForTimeout(500);
          if (!new RegExp(`rows: ${k + 2} of 7`).test(await h.screenText())) h.problem(`table: the counter should read ${k + 2} of 7`);
          if (k < NSTOPS.length - 1 && !(await h.locked())) h.problem(`table: Continue opened after ${k + 1} stops`);
        }
        if (await h.locked()) h.problem('table: Continue still locked after all seven rows');
      },
    },
    'pool-q': pick('three', 'p314'),
    'area-q': pick('pi', 'twopi'),
    'your-turn': pick('r916', 'r34'),
  },
};
