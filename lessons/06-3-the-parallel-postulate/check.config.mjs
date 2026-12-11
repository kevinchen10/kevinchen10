// What a learner does in "The Parallel Postulate", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const P = [0, 2];

// the boxes (world units) the captions must not cover: the core of each figure (the phone's view, which a laptop frames too)
const PZ = [[-3.4, -0.3], [3.4, 3.3]], TL = [[-3, -0.5], [3, 1.4]], CON = [[-2.6, -0.3], [3.4, 3.4]];
const TH = [[-3.4, -1.6], [3.4, 2]], YT = [[-3.4, -1.6], [3.4, 2.3]], EARTH = [[-2.2, -2.9], [2.2, 2]];
const FIGURE = {
  puzzle: PZ, 'parallel-word': PZ, 'guess-count': PZ, 'recall-perp': PZ, plan: PZ, 'need-parallel': PZ, 'why-parallel': PZ, 'step-perp': PZ, 'step-perp2': PZ,
  'at-least': PZ, 'second-line': PZ, 'tip-n': PZ, 'try-prove': PZ, confess: PZ,
  euclid: TL, history: TL, 'postulate-word': TL, postulate: PZ,
  'construct-need': CON, 'construct-idea': CON, 'construct-intro': CON, 'angle-1': CON, 'copy-arcs': CON, 'copy-gap': CON, 'copy-m': CON, 'copy-why': CON,
  'any-A': CON,
  'third-line': TH, 'third-guess': TH, 'third-suppose': TH, 'third-two': TH, 'third-contra': TH, 'third-anywhere': TH, 'third-theorem': TH,
  'your-turn': YT, resolve: PZ, 'other-geometries': PZ, teaser: EARTH,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'guess-count': pick('one', 'many'),
    'why-parallel': pick('two', 'look'),
    // drag the white handle on n (wherever it sits on this stage) round to 1 degree above m
    'tip-n': {
      right: async (h) => {
        const b = await h.page.locator('[data-turn="l1"]').first().boundingBox();
        if (!b) { h.problem('no turn handle on n'); return; }
        const fx = b.x + b.width / 2, fy = b.y + b.height / 2;
        const [tx, ty] = await h.page.evaluate(([f, p]) => {
          const w = window.scene.cam.toWorld(f), r = Math.hypot(w[0] - p[0], w[1] - p[1]);
          return window.scene.cam.toScreen([p[0] + r * Math.cos(Math.PI / 180), p[1] + r * Math.sin(Math.PI / 180)]);
        }, [[fx, fy], P]);
        await h.page.mouse.move(fx, fy);
        await h.page.mouse.down();
        await h.page.mouse.move((fx + tx) / 2, (fy + ty) / 2, { steps: 4 });
        await h.page.mouse.move(tx, ty, { steps: 6 });
        await h.page.mouse.up();
        const now = await h.page.locator('[data-turn="l1"]').first().getAttribute('aria-valuenow');
        if (now !== '1') h.problem(`n is at ${now} degrees after the drag, not 1`);
        if (!/114\.6/.test(await h.screenText())) h.problem('"114.6 units" is not on screen at 1 degree');
      },
    },
    'copy-why': pick('corr', 'post'),
    // slide A from its start (x = -1.2) to x = 2, a unit and more right of the spot under P
    'any-A': {
      right: async (h) => {
        await h.drag([-1.2, 0], [2, 0]);
        const now = await h.page.locator('[data-slider="A"]').first().getAttribute('aria-valuenow');
        if (now !== '2') h.problem(`A is at x = ${now} after the drag, not 2`);
        if (!/118\.6\s*[°∘]/.test(await h.screenText())) h.problem('"118.6°" is not on screen with A at x = 2');
      },
    },
    'third-guess': pick('yes', 'between'),
    'your-turn': pick('yes', 'no'),
  },
};
