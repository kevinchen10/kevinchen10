// What a learner does in "Indirect Proof", for lessons/shared/check.mjs: the taps on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const door = (id) => (h) => h.clickSel(`[data-door="${id}"]`);

export default {
  // the drawing's world box that the captions must not cover (null where the picture is made of screen-space parts)
  figure: (id) => {
    const doors = [[-0.4, -0.35], [12.4, 5.3]], cards = [[-6.2, -3.55], [6.2, 4.05]], tailor = [[-5.6, -0.3], [5.6, 3.5]];
    return {
      doors, signs: doors, rule: doors, lamps: doors, 'door-guess': doors, 'try-rooms': doors, 'sign-b': doors, 'sign-a': doors, resolve: doors,
      hand: cards, 'hand-count': cards, bridge: cards, 'bridge-why': cards,
      tailor, 'tailor-joke': tailor, parts: tailor, assume: tailor, 'tailor-stop': tailor,
      'resolve-guess': doors,
    }[id] || null;
  },
  act: {
    'door-guess': { right: door('B'), wrong: door('A') },
    'try-rooms': {
      right: async (h) => {
        await door('A')(h);
        await h.page.waitForTimeout(300);
        if (await h.locked()) { /* still one door to try */ } else h.problem('Continue opened after only one door was tried');
        await door('B')(h);
        await h.page.waitForTimeout(1800);
        if (await h.locked()) h.problem('Continue should open once both doors are tried');
      },
    },
    bridge: pick('yes', 'maybe'),
    assume: pick('not-pants', 'not-want'),
    'your-turn': pick('packers', 'bears'),
  },
};
