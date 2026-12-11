// What a learner does in "Constructions", for lessons/shared/check.mjs: the taps and drags on each guess and explore
// beat, and the world box of each figure that the captions must not cover. The handle C is dragged in world
// coordinates from where it sits.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const box = (b) => [[b[0], b[1]], [b[2], b[3]]];
const EUC = box([-4.5, -3, 4.5, 3]), MOVES = box([-9.9, -1.7, 9.9, 1.5]);
const RT = box([-6.6, -3.0, 4.5, 2.2]), TWO = box([-4.2, -2.6, 4.2, 2.8]), SHAPES = box([-6.6, -2.95, 6.6, 0.95]);
const YT = box([-4.0, -3.5, 4.0, 3.1]), NAP = box([-4.9, -6.0, 5.3, 3.4]), END = box([-10.2, -4.4, 10.2, 4.0]), HEX = box([-2.4, -2.8, 2.4, 2.6]);
const FIGURE = {
  euclid: EUC, 'two-tools': EUC, moves: MOVES,
  'two-task': TWO, 'two-sketch': TWO, 'two-steps': TWO, 'two-arcs': TWO, 'count-guess': TWO, 'two-shapes': SHAPES,
  'another-way': YT, 'another-c': YT, 'your-turn': YT, 'your-turn-why': YT, 'your-turn-trap': YT,
  napoleon: NAP, 'napoleon-build': NAP, 'center-need': NAP, 'center-idea': NAP, 'center-do': NAP, 'notice-guess': NAP, 'napoleon-drag': NAP,
  'hook-resolved': END, teaser: HEX,
};
// the readout rows, as text shown ({ s1: '4.05', spots: 'spots:1of3', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
const wait = (h) => h.page.waitForTimeout(400);

export default {
  figure: (id) => (['quote', 'takeaway'].includes(id) ? null : FIGURE[id] || RT),
  act: {
    'where-a': opt('fromb', 'fromc'),
    'count-guess': opt('two', 'four'),
    'your-turn': opt('semi', 'perp'),
    'center-idea': opt('any', 'cen'),
    'notice-guess': opt('equi', 'sim'),
    'napoleon-drag': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('napoleon-drag: Continue open before any drag');
        let r = await rows(h);
        if (!(r.s1 === '4.05' && r.s2 === '4.05' && r.s3 === '4.05')) h.problem(`napoleon-drag: the start should read 4.05 three times (${r.s1}, ${r.s2}, ${r.s3})`);
        const want = [['4.61', '1of3'], ['4.47', '2of3'], ['4.01', '3of3']];
        const path = [[1.2, 1.2], [-0.8, 2.2], [0.4, 2.0], [-1.6, 1.0]];
        for (let i = 0; i < 3; i++) {
          await h.drag(path[i], path[i + 1]);
          await wait(h);
          r = await rows(h);
          const [side, spots] = want[i];
          if (!(r.s1 === side && r.s2 === side && r.s3 === side && r.spots === spots)) h.problem(`napoleon-drag: at C (${path[i + 1]}) the sides should all read ${side} with ${spots} (${r.s1}, ${r.s2}, ${r.s3}, ${r.spots})`);
          if (i < 2 && !(await h.locked())) h.problem(`napoleon-drag: Continue open after ${i + 1} spots`);
        }
        if (await h.locked()) h.problem('napoleon-drag: Continue still locked after three spots');
      },
    },
  },
};
