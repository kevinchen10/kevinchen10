// What a learner does in "Definitions", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
// Drag the white dot from circle a into the ring of b, then outside both, reading the two yes/no readouts and the lock after each move.
const walk = async (h) => {
  const read = async () => (await h.screenText()).replace(/\s+/g, ' ');
  const steps = [['b', 'no', 'yes', false], ['out', 'no', 'no', true]];
  for (const [to, inA, inB, open] of steps) {
    await h.dragSel('[data-drag="pt"]', `[data-region-anchor="${to}"]`);
    await h.page.waitForTimeout(500);
    const t = await read();
    if (!t.includes(`inside circle a: ${inA}`)) h.problem(`point-test: the teal readout should read ${inA}: ${t}`);
    if (!t.includes(`inside circle b: ${inB}`)) h.problem(`point-test: the gold readout should read ${inB}: ${t}`);
    if (open && (await h.locked())) h.problem('point-test: Continue still locked after the dot was in a, in the ring and outside');
    if (!open && !(await h.locked())) h.problem('point-test: Continue opened before the dot had been outside both circles');
  }
};

export default {
  // the drawing's world box that the captions must not cover (null where the picture is made of screen-space parts)
  // the three friends (their ground line, heads and the puck's path), the duck on its water line, and the letter diagram
  figure: (id) => {
    const friends = [[0.1, 0], [13.9, 5.9]], duck = [[-2.0, -1.9], [2.0, 1.6]], letters = [[-4.06, -3.36], [4.06, 3.36]];
    return ({ duck: friends, reactions: friends, 'two-meanings': friends, context: friends, 'why-define': friends, resolve: friends,
      'duck-bird': duck, definition: duck, 'same-meaning': duck,
      letters, 'point-test': letters, 'only-arrow': letters, 'a-if-b': letters, 'if-arrow': letters, iff: letters, 'iff-short': letters, 'double-arrow': letters, 'duck-iff': letters }[id] || null);
  },
  act: {
    'flip-guess': {
      right: (h) => h.clickSel('[data-opt="must"]'),
      wrong: (h) => h.clickSel('[data-opt="might-not"]'),
    },
    'point-test': { right: walk },
    birthday: {
      right: (h) => h.clickSel('[data-opt="different"]'),
      wrong: (h) => h.clickSel('[data-opt="same"]'),
    },
    'your-turn': {
      right: (h) => h.clickSel('[data-opt="may-refuse"]'),
      wrong: (h) => h.clickSel('[data-opt="must"]'),
    },
  },
};
