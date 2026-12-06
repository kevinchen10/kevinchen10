// What a learner does in "Proving Lines Parallel", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
// the transversal quiz: the page's own FIG.quiz gives the tap points for this stage (a phone gets a stretched copy). The walkthrough
// taps line a away from the other lines, and line b near its top end.
const tapQuiz = (key) => async (h) => h.tapWorld(await h.page.evaluate((k) => window.FIG.quiz(window.scene.size.w < 700)[k], key));
const B = [-0.746, -1.6];

const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const angle = (right, wrong) => ({ right: (h) => h.clickSel(`[data-angle="${right}"]`), wrong: (h) => h.clickSel(`[data-angle="${wrong}"]`) });

// the boxes (world units) the captions must not cover: the smaller (phone) box of each figure, which a laptop frames too
const LAND = [[-4.4, -3.6], [4.4, 3.6]], CROSS = [[-3.6, -4.2], [3.6, 3.4]], PROOF = [[-2.4, -4.2], [5.6, 3.4]];
const QUIZ = [[-3.5, -3], [3.5, 3]], FOUR = [[-4.4, -3.2], [4.4, 3.6]], TOWER = [[-4, -0.6], [4, 7.2]];
const FIGURE = {
  horizon: LAND, behind: LAND, 'which-transversal': QUIZ,
  'must-meet': PROOF, 'meet-at-c': PROOF, triangle: PROOF, exterior: PROOF, remote: PROOF, bigger: PROOF, contradiction: PROOF, theorem: PROOF,
  'alt-test': PROOF, 'alt-name': PROOF, 'same-side-test': PROOF, 'same-side-name': PROOF, 'two-perp': PROOF,
  'four-lines': FOUR, 'three-lines': FOUR, 'four-lines-answer': FOUR, 'your-turn': FOUR, resolve: LAND, teaser: TOWER,
};
const NONE = new Set(['quote', 'takeaway']);

export default {
  figure: (id) => (NONE.has(id) ? null : FIGURE[id] || CROSS),
  act: {
    walk: pick('no', 'yes'),
    'which-transversal': { right: tapQuiz('tapA'), wrong: tapQuiz('tapB') },
    'find-corresponding': angle(7, 6),
    'alternate-pair': angle(5, 6),
    predict: pick('never', 'near'),
    // drag the white handle on l2 (wherever it sits on this stage) round to level: ∡6 = 65°
    'turn-l2': {
      right: async (h) => {
        const b = await h.page.locator('[data-turn="l2"]').first().boundingBox();
        if (!b) { h.problem('no turn handle'); return; }
        const [tx, ty] = await h.page.evaluate((q) => window.scene.cam.toScreen(q), [B[0] + 3, B[1]]);
        const fx = b.x + b.width / 2, fy = b.y + b.height / 2;
        await h.page.mouse.move(fx, fy);
        await h.page.mouse.down();
        await h.page.mouse.move((fx + tx) / 2, (fy + ty) / 2, { steps: 4 });
        await h.page.mouse.move(tx, ty, { steps: 6 });
        await h.page.mouse.up();
        const now = await h.page.locator('[data-turn="l2"]').first().getAttribute('aria-valuenow');
        if (now !== '0') h.problem(`l2 heading after the drag is ${now}, not 0`);
        if (!/never meet/.test(await h.screenText())) h.problem('"never meet" is not on screen at 65°');
      },
    },
    bigger: pick('two', 'same'),
    'alt-test': angle(2, 1),
    'same-side-test': pick('supp', 'vert'),
    'your-turn': pick('ck', 'ya'),
  },
};
