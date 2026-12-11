// What a learner does in "The Ruler Postulate", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the dog's picture: the world box the captions must not cover (the beats with the ruler and the dog)
const HOOK = [[-0.9, -0.9], [12.9, 5.6]];
const HOOK_BEATS = new Set(['mouth', 'lips', 'point-numbers', 'how-wide', 'slide', 'coordinate', 'difference', 'why-subtract', 'resolve']);

// the explore beat: drag the ruler to three new places, and check the counter and the Continue lock after each
// (a phone lets the ruler slide right by 1 to 3 inches only, so all three places are rightward slides, and frames only the
// dog and the ruler, from x = 2.6, so every drag starts and ends on the band to the right of that)
const PLACES = [[[5, -0.45], [7, -0.45], 4, 7], [[7, -0.45], [6, -0.45], 5, 8], [[6, -0.45], [8, -0.45], 3, 6]];
const slide = {
  right: async (h) => {
    if (!/0 of 3 places tried/.test(await h.screenText())) h.problem('"0 of 3 places tried" not on screen');
    if ((await h.locked()) !== true) h.problem('Continue should be locked before any drag');
    for (let k = 0; k < PLACES.length; k++) {
      const [from, to, a, b] = PLACES[k];
      await h.drag(from, to);
      await h.page.waitForTimeout(300);
      const isLast = k === PLACES.length - 1;
      if ((await h.locked()) !== !isLast) h.problem(`after ${k + 1} place(s) Continue should be ${isLast ? 'open' : 'locked'}`);
      const text = await h.screenText();
      if (!new RegExp(`${k + 1} of 3 places tried`).test(text)) h.problem(`"${k + 1} of 3 places tried" not on screen`);
      const said = await h.page.evaluate(() => document.getElementById('caption').textContent + ' ' + document.getElementById('direction').textContent);
      if (!isLast && !new RegExp(`${a}`).test(said + text)) h.problem(`nothing shows the new coordinates ${a} and ${b}`);
      if (isLast && !/continue|arrow/i.test(said)) h.problem('nothing says you can continue');
      await h.check(`place ${k + 1}`);
    }
  },
};

export default {
  figure: (id) => (HOOK_BEATS.has(id) ? HOOK : null),
  act: {
    'how-wide': pick('three', 'nine'),
    slide,
    backwards: pick('p5', 'm5'),
    mantis: pick('no', 'yes'),
    'your-turn': pick('n30', 'n0'),
  },
};
