// What a learner does in "The Exterior Angle Theorem", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const drags = (cards) => async (h) => { for (const [card, bin] of cards) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(600); } };
// drag the flying object along its path (world points), checking the counter and the lock after each drag
const fly = (id, steps, need) => async (h) => {
  const counter = async () => (await h.screenText()).match(/tried: (\d) of \d/)?.[1];
  for (const [from, to, n] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    if ((await counter()) !== n) h.problem(`${id}: the counter should read ${n}, it reads ${await counter()}`);
    if (n !== need && !(await h.locked())) h.problem(`${id}: Continue opened too early`);
    if (n === need && (await h.locked())) h.problem(`${id}: Continue still locked after every place`);
  }
};

// drag the white dot at C (world points), checking the kind label, the comparisons and the lock after each drag.
// C snaps onto a right angle near one, so a step may end exactly on one (on the circle with diameter AB, or above A or B).
const reshape = (steps) => async (h) => {
  for (const [from, to, kind, open] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    const t = await h.page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, ''); }).join('|'));
    const now = t.match(/(acute|right|obtuse)triangle/)?.[1];
    if (now !== kind) h.problem(`reshape: the label should read ${kind} triangle, it reads ${now}`);
    if (!t.includes('∡CBD>∡A') || !t.includes('∡CBD>∡C')) h.problem(`reshape: a comparison broke: ${t}`);
    if (open && (await h.locked())) h.problem('reshape: Continue still locked after all three kinds');
    if (!open && !(await h.locked())) h.problem('reshape: Continue opened before all three kinds');
  }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    always: pick('yes', 'catch'),
    fly: { right: fly('fly', [[[-5, 5], [0, 5], '2'], [[0, 5], [6, 5], '3']], '3') },
    'per-vertex': pick('n2', 'n1'),
    'all-six': pick('n6', 'n3'),
    'fly-c': { right: fly('fly-c', [[[1, 5], [-6, 5], '1'], [[-6, 5], [6, 5], '2']], '2') },
    'which-move': pick('spin', 'slide'),
    sas: pick('sas', 'asa'),
    'whole-guess': pick('whole', 'trans'),
    'other-guess': pick('cn', 'an'),
    // right: down onto the circle on AB (a right angle at C), then inside it (obtuse at C); wrong: a drag that stays acute
    // keeps Continue locked, then a right angle at C (still locked: two kinds), then on past B (obtuse at B)
    reshape: {
      right: reshape([[[-0.6, 3.6], [-0.6, 2.5], 'right', false], [[-0.6, 2.5], [-0.6, 1.6], 'obtuse', true]]),
      wrong: reshape([[[-0.6, 3.6], [0.2, 3.2], 'acute', false], [[0.2, 3.2], [0.2, 2.4], 'right', false], [[0.2, 2.4], [3.2, 2], 'obtuse', true]]),
    },
    'true-false': {
      right: drags([['c1', 't'], ['c2', 'f'], ['c3', 'f'], ['c4', 't']]),
      wrong: drags([['c1', 'f'], ['c2', 't'], ['c3', 't'], ['c4', 'f']]),
    },
    'jud-x': pick('x36', 'x22'),
    'your-turn': pick('less', 'eq76'),
  },
};
