// What a learner does in "Two More Ways to Prove Triangles Congruent", for lessons/shared/check.mjs: the taps and drags on
// each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
const B = [5, 0];

// the boxes (world units) the captions must not cover: the core of each figure. Figures whose two triangles stack on a
// phone (AAS, AAA, the HL proof, the five-part triangles) are only checked through the camera (null).
const GLIDER = [[-3.8, -2.4], [3.8, 2.8]], SSA = [[0, 0], [5, 3.4]], RC = [[0, 0], [5, 2.94]], LH = [[-2.5, -1.2], [2.5, 2]];
const SAV = [[-3.6, -1], [3.6, 2.2]], IMT = [[-3, -2.78], [3, 2.78]];
const FIGURE = {
  glider: GLIDER, 'two-halves': GLIDER, 'sas-recall': GLIDER, 'asa-recall': GLIDER, 'sss-recall': GLIDER, resolve: GLIDER,
  'ssa-setup': SSA, 'ssa-explore': SSA, 'ssa-not': SSA, 'right-case': RC, 'legs-hyp': LH,
  'sav-guess': SAV, 'sav-table': null, 'imt-setup': IMT, 'imt-sum': IMT, 'imt-x': IMT, 'imt-sub': IMT, 'your-turn': IMT,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'aas-guess': pick('yes', 'no'),
    'aaa-guess': pick('no', 'yes'),
    // swing side BC from 70° to the first landing (92.5°), then on to the second (157.5°)
    'ssa-explore': {
      right: async (h) => {
        await h.drag(polar(B, 3.4, 70), polar(B, 3.4, 92.5));
        if (!(await h.locked())) h.problem('Continue unlocked after one landing');
        if (!/Is there another spot\?/.test(await h.screenText())) h.problem('the caption does not ask for another spot after the first landing');
        await h.drag(polar(B, 3.4, 92.5), polar(B, 3.4, 157.5));
        if (await h.locked()) h.problem('Continue still locked after both landings');
      },
    },
    'hl-guess': pick('yes', 'no'),
    'hl-proof-2': pick('sas', 'asa'),
    'sav-guess': pick('hyp', 'leg'),
    'five-guess': pick('no', 'yes'),
    'your-turn': pick('d112', 'd56'),
  },
};
