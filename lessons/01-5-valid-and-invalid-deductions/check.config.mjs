// What a learner does in "Valid and Invalid Deductions", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const region = (right, wrong) => ({ right: (h) => h.clickSel(`[data-region-anchor="${right}"]`), wrong: (h) => h.clickSel(`[data-region-anchor="${wrong}"]`) });
// Drag the white dot from outside both circles into the ring of the color-blind circle, then into the guilty circle, reading the
// two readouts and the lock after each move.
const breakIt = async (h) => {
  const read = async () => (await h.screenText()).replace(/\s+/g, ' ');
  const steps = [['b', 'yes', 'no', false], ['a', 'yes', 'yes', true]];
  for (const [to, cb, g, open] of steps) {
    await h.dragSel('[data-drag="pt"]', `[data-region-anchor="${to}"]`);
    await h.page.waitForTimeout(500);
    const t = await read();
    if (!t.includes(`color-blind: ${cb}`)) h.problem(`break-it: the gold readout should read ${cb}: ${t}`);
    if (!t.includes(`guilty: ${g}`)) h.problem(`break-it: the teal readout should read ${g}: ${t}`);
    if (open && (await h.locked())) h.problem('break-it: Continue still locked after the dot was outside, between the circles and in guilty');
    if (!open && !(await h.locked())) h.problem('break-it: Continue opened before the dot had been in the guilty circle');
  }
};

export default {
  // the layouts differ between a phone and a laptop, so the screenshots are the check on overlaps
  figure: null,
  act: {
    'black-guess': { right: (h) => h.clickSel('[data-opt="not-necessarily"]'), wrong: (h) => h.clickSel('[data-opt="guilty"]') },
    'place-black': region('b', 'out'),
    'place-white': region('out', 'a'),
    'break-it': { right: breakIt },
    'your-turn': { right: (h) => h.clickSel('[data-opt="inverse"]'), wrong: (h) => h.clickSel('[data-opt="valid"]') },
  },
};
