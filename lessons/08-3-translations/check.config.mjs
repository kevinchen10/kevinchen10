// What a learner does in "Translations", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat,
// and the world box of each figure that the captions must not cover.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the core of each picture (world units), by beat
const SHOP = [[-9, -2.4], [13, 2.6]], WIDE = [[-17, -2.4], [13, 2.6]], TRI = [[-4.6, -1.5], [9.9, 1.7]], DRAG = [[-4.6, -2.4], [12.8, 2.4]];
// the count frames the track AG (on a phone △GHI steps aside then)
const COUNT = [[-4.6, -1.5], [7.6, 1.7]], RESOLVE = [[-17, -3.9], [13, 2.6]]; // the resolve's words sit below the floor
const ORDER = [[-16.6, -1.5], [16.6, 1.7]], BOTH = [[-16.6, -1.5], [9.9, 1.7]], DOG = [[-4.2, -2.2], [3.4, 2.1]], TORT = [[-1.9, -1.8], [1.9, 1.9]];
const FIGURE = {
  barber: SHOP, images: SHOP, 'same-way': SHOP, flips: SHOP, tracing: SHOP, 'slide-2': SHOP, 'slide-1': SHOP, translation: SHOP,
  'two-mirrors': SHOP, composite: SHOP, definition: SHOP, three: SHOP, four: WIDE, resolve: RESOLVE,
  triangles: TRI, tracks: TRI, magnitude: TRI, 'guess-2d': TRI, drag: DRAG, 'why-need': COUNT, 'why-idea': COUNT, 'through-d': COUNT, pieces: COUNT,
  'pieces-2': COUNT, cancel: COUNT, 'two-d': COUNT, isometry: TRI, order: ORDER, 'order-why': BOTH, bulldogs: DOG, teaser: TORT,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    // tap image 2 (faces right, like the man) or image 1 (faces him)
    'same-way': { right: (h) => h.tapWorld([-7.8, 0]), wrong: (h) => h.tapWorld([3.8, 0]) },
    'slide-2': {
      right: async (h) => {
        await h.drag([0.2, 0.3], [-4, 0.3]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('slide-2: Continue opened before the tracing reached image 2');
        await h.drag([-4, 0.3], [-7.7, 0.3]);
        await h.page.waitForTimeout(300);
        if (await h.locked()) h.problem('slide-2: Continue still locked with the tracing on image 2');
      },
    },
    tracks: pick('par-eq', 'par-diff'),
    'guess-2d': pick('2d', 'dep'),
    drag: {
      right: async (h) => {
        const counter = async () => (await h.screenText()).match(/moved: (\d) of 2/)?.[1];
        await h.drag([-4.5, 1.6], [-3.5, 1.2]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '1') h.problem(`drag: the counter should read 1, it reads ${await counter()}`);
        if (!(await h.locked())) h.problem('drag: Continue opened after one drag');
        const t = await h.screenText();
        if (!/d = 6\b/.test(t) || !/AG = 12\b/.test(t)) h.problem('drag: after moving the triangle the readouts should still say d = 6 and AG = 12');
        await h.drag([6, -2.4], [5, -2.4]);
        await h.page.waitForTimeout(300);
        if ((await counter()) !== '2') h.problem(`drag: the counter should read 2, it reads ${await counter()}`);
        if (await h.locked()) h.problem('drag: Continue still locked after both drags');
        const u = await h.screenText();
        if (!/d = 5\b/.test(u) || !/AG = 10\b/.test(u)) h.problem('drag: with ℓ₂ at 5 the readouts should say d = 5 and AG = 10');
      },
    },
    bulldogs: pick('half', 'full'),
    order: pick('left', 'same'),
    three: pick('refl', 'trans'),
  },
};
