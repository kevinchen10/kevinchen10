// What a learner does in "Sectors and Arcs", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat,
// and the world box of each figure that the captions must not cover.
import { createRequire } from 'node:module';

const FIG = createRequire(import.meta.url)('./src/figures.js');
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const box = (b) => [[b[0], b[1]], [b[2], b[3]]];
const at = (deg, r = FIG.PIZZA.R) => FIG.polar([0, 0], r, deg);
const PIZZA = ['pizza', 'slice', 'slice-q', 'sector', 'arc-m', 'pizza-area', 'slice-area', 'fraction', 'sector-theorem', 'rest', 'rest-q',
  'crust', 'circumference', 'crust-a', 'm-vs-l', 'arc-theorem', 'resolve'];
const LIVE = ['any-angle', 'arc-drag']; // these reach lower, to the counter under the circle
const DOGS = ['bulldog', 'your-turn', 'reach-big', 'reach-corners', 'your-turn-sum'];
const wait = (h, ms = 400) => h.page.waitForTimeout(ms);

export default {
  figure: (id) => {
    if (PIZZA.includes(id)) return box(FIG.PIZZA.box); // the phone's tighter box lies inside it
    if (LIVE.includes(id)) return box(FIG.LIVE.box);
    if (id === 'crust-q') return box(FIG.CRUST.boxLine);
    if (id === 'bulldog' || id === 'your-turn') return box(FIG.DOG.near);
    if (DOGS.includes(id)) return box(FIG.DOG.box);
    if (id === 'teaser') return box(FIG.TEASER.box);
    return null;
  },
  act: {
    'slice-q': pick('sixth', 'sixtieth'),
    // B starts at 120° (the arc measures 60°): a thinner slice (30°), then round past half (120°, then 240°)
    'any-angle': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('any-angle: Continue is open before any drag');
        await h.drag(at(120), at(90));
        await wait(h);
        if (!/slices tried: 1 of 2/.test(await h.screenText())) h.problem('any-angle: the counter should read 1 of 2 after a thinner slice');
        if (!(await h.locked())) h.problem('any-angle: Continue opened after one slice');
        await h.drag(at(90), at(180));
        await wait(h, 250);
        await h.drag(at(180), at(300));
        await wait(h);
        if (!/slices tried: 2 of 2/.test(await h.screenText())) h.problem('any-angle: the counter should read 2 of 2');
        if (await h.locked()) h.problem('any-angle: Continue still locked after both slices');
      },
    },
    'rest-q': pick('a120', 'a300'),
    'crust-q': { right: (h) => h.tapWorld(FIG.CRUST.x(12.5)), wrong: (h) => h.tapWorld(FIG.CRUST.x(60)) },
    // B turns from 120° to 180° (the arc measures 120°); A slides in from radius 12 inches to 8, so ℓ ends at 16.76, not the
    // starting 12.57
    'arc-drag': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('arc-drag: Continue is open before any drag');
        await h.drag(at(120), at(180));
        await wait(h);
        if (!/dots moved: 1 of 2/.test(await h.screenText())) h.problem('arc-drag: the counter should read 1 of 2 after B');
        if (!(await h.locked())) h.problem('arc-drag: Continue opened after one dot');
        await h.drag(at(60), at(60, 8 * FIG.PIZZA.scale));
        await wait(h);
        if (!/dots moved: 2 of 2/.test(await h.screenText())) h.problem('arc-drag: the counter should read 2 of 2');
        if (await h.locked()) h.problem('arc-drag: Continue still locked after both dots');
      },
    },
    'your-turn': pick('a557', 'a530'),
  },
};
