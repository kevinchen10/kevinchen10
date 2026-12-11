// What a learner does in "Arguments with Two Premises", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// Drag the white dot in the teal circle far up and to the right: teal pushes gold, gold stops at pink's edge. The readout must
// still say teal is inside pink, and Continue must be open afterwards (it is locked before).
const tryBreak = async (h) => {
  if (!(await h.locked())) h.problem('try-break: Continue should be locked before the dot is dragged');
  await h.dragSel('[data-drag="pt"]', '#next');
  await h.page.waitForTimeout(500);
  const t = (await h.screenText()).replace(/\s+/g, ' ');
  if (!t.includes('teal inside pink: yes')) h.problem(`try-break: the readout should still say teal is inside pink: ${t.slice(0, 200)}`);
  if (await h.locked()) h.problem('try-break: Continue still locked after gold was pushed against pink’s edge');
};

export default {
  // the drawing's world box that the captions must not cover (null where the picture is made of screen-space parts)
  figure: (id) => ({
    garden: [[0.1, -0.8], [13.9, 5.9]], ground: [[0.1, -0.8], [13.9, 5.9]], 'lily-argument': [[0.1, -0.8], [13.9, 5.9]], link: [[0.1, -0.8], [13.9, 5.9]],
    circles: [[-2.9, -2.9], [2.9, 3.4]], combine: [[-2.9, -2.9], [2.9, 3.4]], 'drop-middle': [[-2.9, -2.9], [2.9, 3.4]], 'try-break': [[-2.9, -2.9], [2.9, 3.4]],
    map: [[-4.7, -3.0], [4.7, 3.6]], whangamata: [[-4.7, -3.0], [4.7, 3.6]],
    confess: [[-5, -3.3], [5, 4]], 'still-valid': [[-5, -3.3], [5, 4]], 'true-premises': [[-5, -3.3], [5, 4]],
    spaulding: [[-4.4, 0], [4.4, 3.2]], 'your-turn': [[-4.4, 0], [4.4, 3.2]],
    bread: [[-5.1, -0.8], [5.1, 2.3]], breadcrumbs: [[-5.1, -0.8], [5.1, 2.3]],
    resolve: [[0, -0.8], [14.2, 4.8]],
  }[id] || null),
  act: {
    'follows-guess': pick('must', 'not-necessarily'),
    'try-break': { right: tryBreak },
    'who-guess': pick('flip', 'none'),
    'who-idea': pick('contra', 'converse'),
    'your-turn': pick('o3', 'o1'),
    breadcrumbs: pick('two-meanings', 'false-premise'),
  },
};
