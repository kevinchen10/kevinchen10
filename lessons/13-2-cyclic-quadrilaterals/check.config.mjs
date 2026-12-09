// What a learner does in "Cyclic Quadrilaterals", for lessons/shared/check.mjs: the taps and drags on each guess and
// explore beat, and the world box of each figure that the captions must not cover. Handles are dragged in world
// coordinates from where they sit.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const box = (b) => [[b[0], b[1]], [b[2], b[3]]];
const STICK = box([-4.2, -3.9, 4.2, 4.5]), MAIN = box([-3.6, -3.4, 3.6, 3.6]), MARS = box([-3.6, -2.0, 3.6, 2.4]), ECHO = box([-3.9, -1.8, 1.4, 2.2]), TEASE = box([-3.2, -2.0, 3.2, 2.8]);
const FIGURE = {
  vitruvian: STICK, pose: STICK, 'hook-q': STICK, 'pose-resolved': STICK,
  'mars-need': MARS, mars: MARS, 'mars-base': MARS, 'mars-swap': MARS, 'your-turn': ECHO, 'your-turn-why': ECHO, teaser: TEASE,
};
// the readout rows, as text shown ({ A: '95°', place: 'D is: outside', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
const wait = (h) => h.page.waitForTimeout(300);
// outside, on (it snaps), inside
const threePlaces = (beat) => async (h) => {
  await h.drag([-2.2, 3.4], [-3.0, 2.8]);
  await wait(h);
  if ((await rows(h)).place !== 'outside') h.problem(`${beat}: at (−3.0, 2.8) D should read outside`);
  if (!(await h.locked())) h.problem(`${beat}: Continue open after one place`);
  await h.drag([-3.0, 2.8], [-1.45, 2.65]);
  await wait(h);
  if ((await rows(h)).place !== 'onthecircle') h.problem(`${beat}: near the circle D should snap on, reads ${(await rows(h)).place}`);
  if (beat === 'free-d' && (await rows(h)).sum !== '180°') h.problem(`free-d: on the circle the sum should read 180°, reads ${(await rows(h)).sum}`);
  await h.drag([-1.5, 2.598], [-1.0, 1.2]);
  await wait(h);
  if ((await rows(h)).place !== 'inside') h.problem(`${beat}: at (−1.0, 1.2) D should read inside`);
};

export default {
  figure: (id) => (['quote', 'takeaway'].includes(id) ? null : FIGURE[id] || MAIN),
  act: {
    'hook-q': opt('yes', 'some'),
    'four-guess': opt('some', 'always'),
    'drag-d': { right: threePlaces('drag-d') },
    'sum-guess': opt('same', 'wobbles'),
    'slide-d': {
      right: async (h) => {
        const r0 = await rows(h);
        if (r0.A !== '95°' || r0.C !== '85°' || r0.sum !== '180°') h.problem(`slide-d: at the start the readout should be 95°, 85°, 180°, reads ${r0.A}, ${r0.C}, ${r0.sum}`);
        await h.drag([-1.5, 2.598], [1.5, 2.598]);
        await wait(h);
        const r1 = await rows(h);
        if (r1.A !== '65°' || r1.C !== '115°' || r1.sum !== '180°') h.problem(`slide-d: at 60° the readout should be 65°, 115°, 180°, reads ${r1.A}, ${r1.C}, ${r1.sum}`);
        await h.drag([1.5, 2.598], [-0.521, 2.954]);
        await wait(h);
        if (!(await h.locked())) h.problem('slide-d: Continue open after two spots');
        await h.drag([-0.521, 2.954], [-2.819, 1.026]);
        await wait(h);
      },
    },
    'proof-idea': opt('insc', 'radii'),
    zeus: opt('n95', 'n190'),
    'free-d': { right: threePlaces('free-d') },
    'your-turn': opt('no', 'yesc'),
  },
};
