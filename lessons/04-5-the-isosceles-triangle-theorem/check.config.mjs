// What a learner does in "The Isosceles Triangle Theorem", for lessons/shared/check.mjs: the taps on each guess beat and
// the drag on the explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'iso-mirror': opt('same', 'other'),
    'ask-angles': opt('df', 'de'),
    // drag E down two units: ED and EF stay equal (2.8), ∡D and ∡F stay equal (45°), and Continue opens
    'any-iso': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('Continue was open before any drag');
        await h.drag([0, 2.5], [0, 0.5]);
        await h.page.waitForTimeout(300);
        const t = (await h.screenText()).replace(/\s+/g, '');
        if ((t.match(/2\.8/g) || []).length < 2 || (t.match(/45/g) || []).length < 2) h.problem(`the readings after the drag: ${t.slice(0, 200)}`);
        if (await h.locked()) h.problem('Continue stayed locked after the drag');
      },
    },
    'pairs-guess': opt('sas', 'asa'),
    'equi-guess': opt('yes', 'sometimes'),
    'your-turn': opt('notopp', 'yes'),
  },
};
